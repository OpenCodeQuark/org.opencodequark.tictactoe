package com.tictactoe

import android.media.AudioManager
import android.media.ToneGenerator
import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class GameSoundModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  private var generator: ToneGenerator? = null

  override fun getName(): String = "GameSound"

  @ReactMethod
  @Synchronized
  fun play(effect: String) {
    try {
      val audio = generator ?: ToneGenerator(AudioManager.STREAM_MUSIC, 30).also { generator = it }
      val (tone, ms) = when (effect) {
        "win" -> ToneGenerator.TONE_PROP_ACK to 180
        "draw" -> ToneGenerator.TONE_PROP_PROMPT to 120
        "move_o" -> ToneGenerator.TONE_DTMF_3 to 65
        "move_x" -> ToneGenerator.TONE_DTMF_1 to 65
        else -> ToneGenerator.TONE_PROP_BEEP to 60
      }
      audio.startTone(tone, ms)
    } catch (_: RuntimeException) {
      // Audio hardware may be unavailable; gameplay must continue.
    }
  }

  @Synchronized
  override fun invalidate() {
    generator?.release()
    generator = null
    super.invalidate()
  }
}

class GameSoundPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
    if (name == "GameSound") GameSoundModule(reactContext) else null

  override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
    mapOf("GameSound" to ReactModuleInfo(
      "GameSound", GameSoundModule::class.java.name, false, false, false, false
    ))
  }
}
