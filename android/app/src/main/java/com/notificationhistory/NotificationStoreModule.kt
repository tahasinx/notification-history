package com.notificationhistory

import android.content.ComponentName
import android.content.Intent
import android.provider.Settings
import android.provider.Settings.Secure
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Arguments
import com.facebook.react.uimanager.ViewManager

class NotificationStoreModule(
    private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

  override fun getName() = "NotificationStore"

  @ReactMethod
  fun getNotifications(promise: Promise) {
    try {
      val notifications = Arguments.createArray()
      NotificationDatabase(reactContext).use { database ->
        database.readableDatabase
            .query(
                "notifications",
                arrayOf("id", "package_name", "app_name", "title", "body", "posted_at"),
                null,
                null,
                null,
                null,
                "posted_at DESC, id DESC",
            )
            .use { cursor ->
              while (cursor.moveToNext()) {
                val item = Arguments.createMap()
                item.putDouble("id", cursor.getLong(0).toDouble())
                item.putString("packageName", cursor.getString(1))
                item.putString("appName", cursor.getString(2))
                item.putString("title", cursor.getString(3))
                item.putString("body", cursor.getString(4))
                item.putDouble("postedAt", cursor.getLong(5).toDouble())
                notifications.pushMap(item)
              }
            }
      }
      promise.resolve(notifications)
    } catch (error: Exception) {
      promise.reject("E_NOTIFICATION_READ", "Could not read notification history.", error)
    }
  }

  @ReactMethod
  fun hasListenerAccess(promise: Promise) {
    val enabledListeners =
        Secure.getString(
            reactContext.contentResolver,
            "enabled_notification_listeners",
        )
    val component = ComponentName(reactContext, NotificationCaptureService::class.java)
    promise.resolve(enabledListeners?.split(":")?.contains(component.flattenToString()) == true)
  }

  @ReactMethod
  fun openListenerSettings(promise: Promise) {
    try {
      val intent = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)
      val activity = currentActivity
      if (activity != null) {
        activity.startActivity(intent)
      } else {
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        reactContext.startActivity(intent)
      }
      promise.resolve(null)
    } catch (error: Exception) {
      promise.reject("E_NOTIFICATION_SETTINGS", "Could not open notification access settings.", error)
    }
  }

  @ReactMethod
  fun clearNotifications(promise: Promise) {
    try {
      NotificationDatabase(reactContext).use { it.deleteAll() }
      promise.resolve(null)
    } catch (error: Exception) {
      promise.reject("E_NOTIFICATION_CLEAR", "Could not clear notification history.", error)
    }
  }
}

class NotificationStorePackage : ReactPackage {
  override fun createNativeModules(
      reactContext: ReactApplicationContext,
  ) = listOf(NotificationStoreModule(reactContext))

  override fun createViewManagers(
      reactContext: ReactApplicationContext,
  ): List<ViewManager<*, *>> = emptyList()
}
