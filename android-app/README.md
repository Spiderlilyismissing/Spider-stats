# Spider Stats for Android

A small native Android app (no extra libraries) that shows the Spider Stats website full screen.

- Opens `https://spiderlilyismissing.github.io/Spider-stats/`. The site's service worker keeps a copy on the phone, so after the first launch it opens instantly and works offline.
- Website updates reach the app automatically. A new APK is only needed when files in `android-app/` change.
- Back button goes back through pages; links to other sites open in the phone's browser.
- Backup and Restore in the match tracker use Android's own file picker.

## How it is built

`.github/workflows/android.yml` builds the APK on GitHub whenever `android-app/` changes on `main` (or when you run it by hand from the Actions tab) and attaches `spider-stats.apk` to the latest release. The download page links to it.

## Signing

Android only installs an update if it is signed with the same key as the installed app. The key is committed only in encrypted form, `signing/spider-stats.jks.enc`. To use it, add a repository secret:

Settings > Secrets and variables > Actions > New repository secret, name `SPIDER_SIGNING_PASSWORD`, value: the password you were given.

Without the secret the workflow still builds, but with a temporary key. An app installed from a temporary build has to be uninstalled before installing a permanently signed one (make a Backup first).
