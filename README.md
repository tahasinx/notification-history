# Notification History

An Android notification inbox built with React Native and a small native Kotlin
listener. Notifications are stored in an app-private SQLite database on the
phone. The app does not upload or sync notification content.

## What it does

- Saves notifications posted by other apps after notification access is enabled.
- Shows the app, title, message, and time for each saved notification.
- Searches notification history and clears all saved entries on request.
- Keeps collecting while the app UI is closed, subject to Android's background
  service behavior.

Android does not let apps read notification history from before access was
granted. Notification access is optional and can be revoked at any time in
Android settings. Notifications can contain private information; review the
permission carefully before enabling it.

## Run on an Android phone

Install Node.js, a Java 17 JDK, and the Android SDK, then connect a phone with
USB debugging enabled or start an Android emulator.

```sh
npm install
npm start
```

In another terminal:

```sh
npm run android
```

Open **Notification History**, tap **Open Android settings**, enable access for
the app, and return to the inbox. Notification access can also be found under
**Settings → Notifications → Device & app notifications** (the exact path varies
by Android version and phone manufacturer).

The current workspace does not include Java or an Android SDK, so an APK cannot
be built here. A local Android development environment is required to install
the app on a physical phone.

## GitHub Actions

The Android workflow runs tests, lint, and type-checks, then builds a release APK
on pushes to `main`, pull requests, or manual dispatch. Download the
`notification-history-release-apk` artifact from a successful workflow run.
The current release build uses the default Android debug signing key for
personal testing; it is not signed for Google Play distribution.
