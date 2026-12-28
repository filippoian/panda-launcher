package com.filippo.applauncher

import android.app.Notification
import android.app.PendingIntent
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.content.ActivityNotFoundException
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.hardware.usb.UsbManager
import android.media.AudioManager
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.util.Base64
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.ByteArrayOutputStream

class AppLauncherModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val audio: AudioManager
    get() = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager

  @Volatile private var lastLocation: Location? = null
  private var listeningSpeed = false

  // Tutti i metodi sono ridefiniti: prima di Android 11 non hanno un'implementazione predefinita.
  private val speedListener = object : LocationListener {
    override fun onLocationChanged(location: Location) { lastLocation = location }
    override fun onProviderEnabled(provider: String) {}
    override fun onProviderDisabled(provider: String) { lastLocation = null }
    @Deprecated("Richiesto dalle versioni precedenti ad Android 11")
    override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
  }

  private val sound = SoundEffects()

  private val receivers = mutableListOf<BroadcastReceiver>()

  override fun definition() = ModuleDefinition {
    Name("AppLauncher")

    Events("onScreenOff", "onAppsChanged", "onNotices", "onDevices")

    OnCreate {
      MediaAccessService.onChange = { sendEvent("onNotices", emptyMap<String, Any>()) }
      listen("onScreenOff", IntentFilter(Intent.ACTION_SCREEN_OFF))
      listen("onDevices", IntentFilter().apply {
        addAction(BluetoothDevice.ACTION_ACL_CONNECTED)
        addAction(BluetoothDevice.ACTION_ACL_DISCONNECTED)
      })
      listen("onAppsChanged", IntentFilter().apply {
        addAction(Intent.ACTION_PACKAGE_ADDED)
        addAction(Intent.ACTION_PACKAGE_REMOVED)
        addDataScheme("package")
      })
    }

    OnDestroy {
      MediaAccessService.onChange = null
      sound.release()
      stopSpeed()
      receivers.forEach { appContext.reactContext?.unregisterReceiver(it) }
      receivers.clear()
    }

    // La barra della radio si nasconde; scorrendo dal bordo ricompare per qualche secondo.
    AsyncFunction("hideSystemBars") {
      appContext.currentActivity?.window?.let { window ->
        WindowCompat.getInsetsController(window, window.decorView).apply {
          systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
          hide(WindowInsetsCompat.Type.systemBars())
        }
      }
      Unit
    }.runOnQueue(Queues.MAIN)

    AsyncFunction("getApps") {
      val pm = context.packageManager
      val query = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
      val activities = pm.queryIntentActivities(query, 0)
        .filter { it.activityInfo.packageName != context.packageName }
      val perPackage = activities.groupingBy { it.activityInfo.packageName }.eachCount()
      activities
        .map {
          val name = it.activityInfo.packageName
          mapOf(
            // Un'app con più icone (CarPlay, Android Auto...) le distingue con "pacchetto/attività".
            "packageName" to if (perPackage[name] == 1) name else "$name/${it.activityInfo.name}",
            "label" to it.loadLabel(pm).toString(),
            "icon" to encodeIcon(it.loadIcon(pm))
          )
        }
        .sortedBy { it.getValue("label").lowercase() }
    }

    Function("openApp") { id: String ->
      val intent = if ('/' in id) {
        Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
          .setComponent(ComponentName(id.substringBefore('/'), id.substringAfter('/')))
      } else {
        context.packageManager.getLaunchIntentForPackage(id)
      }
      intent != null && start(intent)
    }

    Function("navigateTo") { address: String ->
      val q = Uri.encode(address)
      start(Intent(Intent.ACTION_VIEW, Uri.parse("google.navigation:q=$q"))) ||
        start(Intent(Intent.ACTION_VIEW, Uri.parse("geo:0,0?q=$q")))
    }

    Function("openSettings") { page: String ->
      val action = when (page) {
        "home" -> Settings.ACTION_HOME_SETTINGS
        "media" -> "android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS"
        "bluetooth" -> Settings.ACTION_BLUETOOTH_SETTINGS
        "wifi" -> Settings.ACTION_WIFI_SETTINGS
        else -> Settings.ACTION_SETTINGS
      }
      start(Intent(action)) || start(Intent(Settings.ACTION_SETTINGS))
    }

    Function("hasMediaAccess") { hasMediaAccess() }

    // La copertina viene inviata solo quando cambia brano, per non pesare sulla radio.
    AsyncFunction("getMedia") { knownTrack: String ->
      val controller = activeController()
      val meta = controller?.metadata
      if (controller == null || meta == null) {
        null
      } else {
        val title = meta.getString(MediaMetadata.METADATA_KEY_TITLE) ?: ""
        val artist = meta.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: ""
        val track = "${controller.packageName}|$title|$artist"
        val art = if (track == knownTrack) null else
          meta.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART) ?: meta.getBitmap(MediaMetadata.METADATA_KEY_ART)
        mapOf(
          "track" to track,
          "packageName" to controller.packageName,
          "title" to title,
          "artist" to artist,
          "playing" to (controller.playbackState?.state == PlaybackState.STATE_PLAYING),
          "position" to position(controller.playbackState).toDouble(),
          "duration" to meta.getLong(MediaMetadata.METADATA_KEY_DURATION).toDouble(),
          "art" to art?.let { encodeArt(it) }
        )
      }
    }

    AsyncFunction("mediaCommand") { command: String ->
      val controller = activeController()
      if (controller != null) {
        when (command) {
          "next" -> controller.transportControls.skipToNext()
          "previous" -> controller.transportControls.skipToPrevious()
          "pause" -> controller.transportControls.pause()
          else -> controller.transportControls.play()
        }
      }
      controller != null
    }

    Function("getVolume") {
      audio.getStreamVolume(AudioManager.STREAM_MUSIC).toDouble() /
        audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
    }

    Function("changeVolume") { up: Boolean ->
      val direction = if (up) AudioManager.ADJUST_RAISE else AudioManager.ADJUST_LOWER
      audio.adjustStreamVolume(AudioManager.STREAM_MUSIC, direction, 0)
      audio.getStreamVolume(AudioManager.STREAM_MUSIC).toDouble() /
        audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
    }

    AsyncFunction("setEqualizer") { on: Boolean, gains: List<Double>, bass: Double ->
      gains.size == 5 && sound.apply(on, gains, bass)
    }

    AsyncFunction("getNotices") {
      MediaAccessService.visible().map {
        val extras = it.notification.extras
        mapOf(
          "key" to it.key,
          "packageName" to it.packageName,
          "title" to extras.getCharSequence(Notification.EXTRA_TITLE).toString(),
          "text" to (extras.getCharSequence(Notification.EXTRA_TEXT)?.toString() ?: ""),
          "time" to it.postTime.toDouble()
        )
      }
    }

    Function("openNotice") { key: String ->
      val item = MediaAccessService.find(key)
      try {
        item?.notification?.contentIntent?.send()
        if (item != null && item.notification.flags and Notification.FLAG_AUTO_CANCEL != 0) MediaAccessService.dismiss(key)
        item?.notification?.contentIntent != null
      } catch (e: PendingIntent.CanceledException) {
        false
      }
    }

    Function("dismissNotice") { key: String? -> MediaAccessService.dismiss(key) }

    AsyncFunction("getDevices") { bluetoothDevices() + wifiDevice() + usbDevices() }

    Function("startSpeed") { startSpeed() }

    Function("stopSpeed") { stopSpeed() }

    Function("getSpeed") {
      val location = lastLocation
      val fresh = location != null &&
        SystemClock.elapsedRealtimeNanos() - location.elapsedRealtimeNanos < 5_000_000_000L
      if (location != null && fresh && location.hasSpeed()) location.speed * 3.6 else null
    }

    // Tempo passato in standby: cresce solo mentre la radio "dorme" a quadro spento.
    Function("sleptMs") { (SystemClock.elapsedRealtime() - SystemClock.uptimeMillis()).toDouble() }

    Function("deviceInfo") {
      mapOf("sdk" to Build.VERSION.SDK_INT, "abis" to Build.SUPPORTED_ABIS.joinToString())
    }
  }

  private fun listen(event: String, filter: IntentFilter) {
    val receiver = object : BroadcastReceiver() {
      override fun onReceive(c: Context?, i: Intent?) {
        sendEvent(event, emptyMap<String, Any>())
      }
    }
    context.registerReceiver(receiver, filter)
    receivers.add(receiver)
  }

  private fun device(type: String, id: String, name: String, connected: Boolean) =
    mapOf("type" to type, "id" to id, "name" to name, "connected" to connected)

  private fun bluetoothDevices(): List<Map<String, Any>> = try {
    val adapter = (context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager)?.adapter
    adapter?.bondedDevices.orEmpty()
      .map { device("bluetooth", it.address, it.name ?: it.address, isConnected(it)) }
      .sortedByDescending { it["connected"] as Boolean }
  } catch (e: SecurityException) {
    emptyList()
  }

  // Android non espone lo stato in modo pubblico: se il metodo manca, risulta non connesso.
  private fun isConnected(device: BluetoothDevice): Boolean = try {
    BluetoothDevice::class.java.getMethod("isConnected").invoke(device) as? Boolean ?: false
  } catch (e: ReflectiveOperationException) {
    false
  }

  private fun wifiDevice(): List<Map<String, Any>> {
    val manager = context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
    val connected = manager.getNetworkCapabilities(manager.activeNetwork)
      ?.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) == true
    return listOf(device("wifi", "wifi", "Wi-Fi", connected))
  }

  private fun usbDevices(): List<Map<String, Any>> {
    val manager = context.getSystemService(Context.USB_SERVICE) as? UsbManager
    return manager?.deviceList?.values.orEmpty().map {
      device("usb", it.deviceName, it.productName ?: "Dispositivo USB", true)
    }
  }

  private fun startSpeed(): Boolean {
    if (listeningSpeed) return true
    val manager = context.getSystemService(Context.LOCATION_SERVICE) as LocationManager
    return try {
      manager.requestLocationUpdates(LocationManager.GPS_PROVIDER, 500L, 0f, speedListener, Looper.getMainLooper())
      listeningSpeed = true
      true
    } catch (e: SecurityException) {
      false
    } catch (e: IllegalArgumentException) {
      false // la radio non ha un ricevitore GPS
    }
  }

  private fun stopSpeed() {
    if (!listeningSpeed) return
    val manager = appContext.reactContext?.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
    manager?.removeUpdates(speedListener)
    listeningSpeed = false
    lastLocation = null
  }

  private fun start(intent: Intent): Boolean = try {
    context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
    true
  } catch (e: ActivityNotFoundException) {
    false
  } catch (e: SecurityException) {
    false
  }

  private fun hasMediaAccess(): Boolean =
    Settings.Secure.getString(context.contentResolver, "enabled_notification_listeners")
      ?.split(":")
      ?.any { ComponentName.unflattenFromString(it)?.packageName == context.packageName } == true

  private fun activeController(): MediaController? {
    if (!hasMediaAccess()) return null
    val manager = context.getSystemService(Context.MEDIA_SESSION_SERVICE) as MediaSessionManager
    val sessions = try {
      manager.getActiveSessions(ComponentName(context, MediaAccessService::class.java))
    } catch (e: SecurityException) {
      return null
    }
    return sessions.firstOrNull { it.playbackState?.state == PlaybackState.STATE_PLAYING } ?: sessions.firstOrNull()
  }

  private fun position(state: PlaybackState?): Long {
    if (state == null) return 0
    if (state.state != PlaybackState.STATE_PLAYING) return state.position
    val elapsed = SystemClock.elapsedRealtime() - state.lastPositionUpdateTime
    return state.position + (elapsed * state.playbackSpeed).toLong()
  }

  private fun encodeIcon(drawable: Drawable): String {
    val bitmap = Bitmap.createBitmap(112, 112, Bitmap.Config.ARGB_8888)
    drawable.setBounds(0, 0, 112, 112)
    drawable.draw(Canvas(bitmap))
    return encode(bitmap, Bitmap.CompressFormat.PNG, "png")
  }

  private fun encodeArt(bitmap: Bitmap): String =
    encode(Bitmap.createScaledBitmap(bitmap, 280, 280, true), Bitmap.CompressFormat.JPEG, "jpeg")

  private fun encode(bitmap: Bitmap, format: Bitmap.CompressFormat, mime: String): String {
    val out = ByteArrayOutputStream()
    bitmap.compress(format, 85, out)
    return "data:image/$mime;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
  }
}
