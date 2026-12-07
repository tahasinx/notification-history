package com.notificationhistory

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import android.content.pm.PackageManager
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

class NotificationCaptureService : NotificationListenerService() {
  private lateinit var executor: ExecutorService

  override fun onCreate() {
    super.onCreate()
    executor = Executors.newSingleThreadExecutor()
  }

  override fun onNotificationPosted(sbn: StatusBarNotification) {
    if (sbn.packageName == packageName) {
      return
    }

    val extras = sbn.notification.extras
    val title = extras.getCharSequence(Notification.EXTRA_TITLE)?.toString().orEmpty()
    val body =
        extras.getCharSequence(Notification.EXTRA_BIG_TEXT)?.toString()
            ?.takeIf { it.isNotBlank() }
            ?: extras.getCharSequence(Notification.EXTRA_TEXT)?.toString()
                ?.takeIf { it.isNotBlank() }
            ?: extras.getCharSequenceArray(Notification.EXTRA_TEXT_LINES)
                ?.joinToString("\n")
                .orEmpty()

    executor.execute {
      val appName =
          try {
            val appInfo = packageManager.getApplicationInfo(sbn.packageName, 0)
            packageManager.getApplicationLabel(appInfo).toString()
          } catch (_: PackageManager.NameNotFoundException) {
            sbn.packageName
          }
      NotificationDatabase(applicationContext).use {
        it.insert(sbn.packageName, appName, title, body, sbn.postTime)
      }
    }
  }

  override fun onDestroy() {
    executor.shutdown()
    super.onDestroy()
  }
}
