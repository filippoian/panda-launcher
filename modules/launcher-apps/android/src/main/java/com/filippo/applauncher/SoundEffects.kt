package com.filippo.applauncher

import android.media.audiofx.BassBoost
import android.media.audiofx.Equalizer
import kotlin.math.ln

/** Equalizzatore sull'uscita generale (sessione 0). Alcune radio non lo permettono: in quel caso apply restituisce false. */
class SoundEffects {
  private var equalizer: Equalizer? = null
  private var bassBoost: BassBoost? = null

  @Synchronized
  fun apply(on: Boolean, gains: List<Double>, bass: Double): Boolean = try {
    if (!on) {
      release()
    } else {
      val eq = equalizer ?: Equalizer(PRIORITY, 0).also { equalizer = it }
      val (min, max) = eq.bandLevelRange.let { it[0].toInt() to it[1].toInt() }
      for (i in 0 until eq.numberOfBands) {
        val band = i.toShort()
        val level = (gainAt(eq.getCenterFreq(band) / 1000.0, gains) * 100).toInt().coerceIn(min, max)
        eq.setBandLevel(band, level.toShort())
      }
      eq.enabled = true
      applyBass(bass)
    }
    true
  } catch (e: RuntimeException) {
    release()
    false
  }

  @Synchronized
  fun release() {
    equalizer?.release()
    bassBoost?.release()
    equalizer = null
    bassBoost = null
  }

  // I bassi extra sono facoltativi: se mancano, l'equalizzatore resta comunque attivo.
  private fun applyBass(bass: Double) {
    try {
      val boost = bassBoost ?: BassBoost(PRIORITY, 0).also { bassBoost = it }
      boost.setStrength((bass * 1000).toInt().coerceIn(0, 1000).toShort())
      boost.enabled = bass > 0
    } catch (e: RuntimeException) {
      bassBoost?.release()
      bassBoost = null
    }
  }

  /** Le bande cambiano da radio a radio: si ricava il valore tra le nostre cinque, in scala logaritmica. */
  private fun gainAt(hz: Double, gains: List<Double>): Double {
    if (hz <= FREQUENCIES.first()) return gains.first()
    if (hz >= FREQUENCIES.last()) return gains.last()
    val i = FREQUENCIES.indexOfLast { it <= hz }
    val t = ln(hz / FREQUENCIES[i]) / ln(FREQUENCIES[i + 1] / FREQUENCIES[i])
    return gains[i] + (gains[i + 1] - gains[i]) * t
  }

  private companion object {
    const val PRIORITY = 100
    val FREQUENCIES = listOf(60.0, 230.0, 910.0, 3600.0, 14000.0)
  }
}
