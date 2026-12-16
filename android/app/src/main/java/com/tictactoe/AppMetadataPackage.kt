package com.tictactoe

import android.os.Build
import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class AppMetadataModule(private val context: ReactApplicationContext) :
  ReactContextBaseJavaModule(context) {
  override fun getName(): String = "AppMetadata"

  @ReactMethod
  @Suppress("DEPRECATION")
  fun getInfo(promise: Promise) {
    try {
      val info = context.packageManager.getPackageInfo(context.packageName, 0)
      val result = Arguments.createMap()
      result.putString("versionName", info.versionName)
      val versionCode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
        info.longVersionCode
      } else {
        info.versionCode.toLong()
      }
      result.putString("versionCode", versionCode.toString())
      promise.resolve(result)
    } catch (error: Exception) {
      promise.reject("APP_METADATA_UNAVAILABLE", error)
    }
  }
}

class AppMetadataPackage : BaseReactPackage() {
  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
    if (name == "AppMetadata") AppMetadataModule(reactContext) else null

  override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
    mapOf("AppMetadata" to ReactModuleInfo(
      "AppMetadata", AppMetadataModule::class.java.name, false, false, false, false
    ))
  }
}
