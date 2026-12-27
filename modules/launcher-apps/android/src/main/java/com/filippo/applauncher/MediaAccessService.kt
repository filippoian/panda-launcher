package com.filippo.applauncher

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

/**
 * Lo stesso permesso di Android serve sia per comandare i player sia per leggere le notifiche.
 * Le notifiche restano sulla radio: vengono solo mostrate nel launcher.
 */
class MediaAccessService : NotificationListenerService() {
  override fun onListenerConnected() {
    instance = this
    onChange?.invoke()
  }

  override fun onListenerDisconnected() {
    instance = null
    onChange?.invoke()
  }

  override fun onDestroy() {
    if (instance === this) instance = null
    super.onDestroy()
  }

  override fun onNotificationPosted(sbn: StatusBarNotification?) { onChange?.invoke() }

  override fun onNotificationRemoved(sbn: StatusBarNotification?) { onChange?.invoke() }

  companion object {
    @Volatile private var instance: MediaAccessService? = null
    @Volatile var onChange: (() -> Unit)? = null

    fun find(key: String): StatusBarNotification? = visible().firstOrNull { it.key == key }

    fun visible(): List<StatusBarNotification> {
      val all = try {
        instance?.activeNotifications
      } catch (e: SecurityException) {
        null
      } ?: return emptyList()
      return all
        .filter { it.isClearable && it.notification.flags and Notification.FLAG_GROUP_SUMMARY == 0 }
        .filter { !it.notification.extras.getCharSequence(Notification.EXTRA_TITLE).isNullOrBlank() }
        .sortedByDescending { it.postTime }
    }

    fun dismiss(key: String?) {
      val service = instance ?: return
      if (key != null) service.cancelNotification(key) else visible().forEach { service.cancelNotification(it.key) }
    }
  }
}
