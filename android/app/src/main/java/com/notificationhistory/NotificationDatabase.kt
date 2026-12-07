package com.notificationhistory

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper

class NotificationDatabase(context: Context) :
    SQLiteOpenHelper(context, DATABASE_NAME, null, DATABASE_VERSION) {

  override fun onCreate(db: SQLiteDatabase) {
    db.execSQL(
        """
        CREATE TABLE notifications (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          package_name TEXT NOT NULL,
          app_name TEXT NOT NULL,
          title TEXT NOT NULL,
          body TEXT NOT NULL,
          posted_at INTEGER NOT NULL
        )
        """.trimIndent(),
    )
    db.execSQL("CREATE INDEX notifications_posted_at ON notifications(posted_at DESC)")
  }

  override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) = Unit

  fun insert(
      packageName: String,
      appName: String,
      title: String,
      body: String,
      postedAt: Long,
  ) {
    val values =
        ContentValues().apply {
          put("package_name", packageName)
          put("app_name", appName)
          put("title", title)
          put("body", body)
          put("posted_at", postedAt)
        }
    writableDatabase.insertOrThrow("notifications", null, values)
  }

  fun deleteAll() {
    writableDatabase.delete("notifications", null, null)
  }

  companion object {
    private const val DATABASE_NAME = "notification_history.db"
    private const val DATABASE_VERSION = 1
  }
}
