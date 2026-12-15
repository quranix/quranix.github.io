# Quranix Google Account and Cloud Sync

## Current implementation stage

Quranix uses the same Google Cloud project for the website and Android APK. The web and Android OAuth client IDs are different client registrations under that one project. Both clients request the narrow Google Drive `drive.appdata` scope and use the hidden `appDataFolder` for the same Quranix backup file.

The initial implementation provides:
- Google Account sign-in on the website through Google Identity Services.
- Native Android sign-in through Credential Manager (Java).
- Separate, user-triggered Google Drive authorization.
- Manual Cloud Backup upload and Restore.
- Optional automatic Cloud Backup: while Quranix is open, it checks for local backup-data changes and uploads an updated snapshot to the same Drive file after a short debounce. If offline, it retries after the app returns online.
- Local JSON Backup/Restore remains available and offline use is unchanged.

Automatic upload is not background sync: it does not run after the app is fully closed, and it does not merge changes across devices. Cross-device conflict resolution remains a separate future feature.

## Google Cloud Console setup

1. Create or select one Google Cloud project for Quranix.
2. Enable the **Google Drive API**.
3. Configure the Google Auth Platform branding and OAuth consent screen.
4. Create a **Web application** OAuth client:
   - Authorized JavaScript origin: `https://quranix.github.io`
   - Add any development origin only if it is actually used.
5. Create an **Android** OAuth client:
   - Package name: `com.dipu.quranix`
   - Add the SHA-1 signing certificate fingerprint for the APK being tested/released.
6. Add the Web application client ID (the public value ending in `.apps.googleusercontent.com`) to both:
   - `js/cloud-sync.js` → the `GOOGLE-CLOUD-CONFIG` block → `webClientId`
   - `android/app/src/main/res/values/strings.xml` → `qx_google_web_client_id`
7. Configure the OAuth consent screen to include the `https://www.googleapis.com/auth/drive.appdata` scope and publish/verify the app as required by Google's current policy.

**Never put an OAuth client secret in the website, JavaScript, Android resources, or this repository.** The Web client ID is public; a client secret is not.

The Android Credential Manager sign-in uses the Web client ID as its server client ID. The Android package/SHA-1 OAuth client registration is still required for the native application identity.

## Storage and privacy

- Cloud data is stored in Google Drive's hidden application data folder, not in the user's visible My Drive files.
- Quranix requests `drive.appdata`, not broad access to all Drive files.
- Manual upload and Restore are explicit user actions. Optional automatic upload must be enabled by the user in the Cloud Backup controls.
- Local Quranix data remains available when signed out or offline.
- Downloaded audio, translations, tafsir, hadith packages, service-worker caches, and Android DownloadManager IDs are not included in this JSON cloud backup.

## Important limitation

Google Drive access tokens are short-lived. The app requests a new token through Google's authorization flow when the user initiates a cloud action. The website currently uses the browser token model; it does not have a server or long-lived refresh-token store.

Automatic upload currently updates one snapshot file; it is not a two-way sync protocol. Before enabling automatic cross-device sync, implement a versioned snapshot protocol with last-synced state and conflict resolution. Never silently overwrite newer data from another device.
