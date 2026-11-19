# NeuvoPay — Android App & Google Play Store Release Guide

NeuvoPay is configured as a **modern offline-first Progressive Web App (PWA)** backed by **`@serwist/next`** and **Firestore Multi-Tab IndexedDB Persistence**, ready to package as a signed **Google Play Android App Bundle (`.aab`)** using **Trusted Web Activity (TWA)** via `@bubblewrap/cli`.

This architecture supports **Android 10 (API 29) through Android 15/16+ and future Android releases** with zero browser address bar, ~3 MB binary size, automatic Chrome engine updates, instant web feature updates, full offline read/write support, and working server-side Gemini AI & Google Sign-In.

---

## Step 1: Deploy NeuvoPay Over HTTPS

Deploy this Next.js application to Firebase App Hosting (using `apphosting.yaml`), Google Cloud Run, or Vercel on your production HTTPS domain (for example `https://studio--fiscal-flow-rv9c0.us-central1.hosted.app`), and configure the following environment variables:

```env
GEMINI_API_KEY=your_server_side_gemini_key
NEXT_PUBLIC_APP_URL=https://studio--fiscal-flow-rv9c0.us-central1.hosted.app
ANDROID_PACKAGE_NAME=com.rubaiyatit.neuvopay
ANDROID_SHA256_CERT_FINGERPRINTS=YOUR_PLAY_APP_SIGNING_SHA256,YOUR_UPLOAD_KEY_SHA256
```

Verify these live endpoints before building the Android bundle:
- `https://<your-domain>/manifest.webmanifest` → returns valid JSON with 192px, 512px, and maskable 512px PNG icons
- `https://<your-domain>/.well-known/assetlinks.json` → returns Digital Asset Links JSON
- `https://<your-domain>/privacy-policy` → live Privacy Policy page
- `https://<your-domain>/terms` → live Terms of Service page
- `https://<your-domain>/delete-account` → live Account Deletion guide

---

## Step 2: Generate the Signed Android App Bundle (`.aab`)

1. Install Bubblewrap CLI on your local build machine (Node.js 18+ required; Bubblewrap downloads JDK 17 and Android SDK automatically if not present):
   ```bash
   npm install -g @bubblewrap/cli
   ```

2. Update `host`, `iconUrl`, `maskableIconUrl`, `webManifestUrl`, and `fullScopeUrl` inside `android-twa/twa-manifest.json` with your production HTTPS domain, or initialize directly from your live manifest:
   ```bash
   cd android-twa
   bubblewrap init --manifest=https://<your-domain>/manifest.webmanifest
   ```
   When prompted:
   - **Package ID**: `com.rubaiyatit.neuvopay` (must match `ANDROID_PACKAGE_NAME`)
   - **Minimum SDK**: `29` (Android 10)
   - **Target SDK**: Latest required by Google Play (API 35+)
   - **Signing Key**: Create a new upload keystore (`android.keystore`) and store its password safely!

3. Build the release `.aab` and `.apk`:
   ```bash
   bubblewrap build
   ```
   Output files generated:
   - `app-release-bundle.aab` → Upload this to **Google Play Console**
   - `app-release-signed.apk` → Sideload directly on Android 10–16 devices for local testing

---

## Step 3: Verify Digital Asset Links (Removes Browser URL Bar)

1. Extract the SHA-256 fingerprint from your upload keystore:
   ```bash
   keytool -list -v -keystore android-twa/android.keystore -alias neuvopay-upload | grep SHA256
   ```
2. After uploading your first `.aab` to **Google Play Console → Setup → App signing**, copy the **App signing key certificate SHA-256 fingerprint**.
3. Set `ANDROID_SHA256_CERT_FINGERPRINTS` on your production server to both fingerprints (comma-separated):
   ```env
   ANDROID_SHA256_CERT_FINGERPRINTS=PLAY_APP_SIGNING_SHA256,UPLOAD_KEY_SHA256
   ```
4. Confirm `https://<your-domain>/.well-known/assetlinks.json` displays both fingerprints. Android will now launch NeuvoPay 100% full-screen with zero browser chrome.

---

## Step 4: Google Play Console Compliance Checklist

- **App Category**: Finance
- **Privacy Policy URL**: `https://<your-domain>/privacy-policy`
- **Account Deletion URL (Data Safety)**: `https://<your-domain>/delete-account` (in-app deletion is already wired inside **Settings → Delete Account & Data**)
- **Data Safety Disclosures**:
  - Data collected: Name, Email address, Optional phone number, User-entered financial ledger entries (income, expenses, loans, credit purchases, savings goals).
  - Purpose: App functionality & account management.
  - Data shared with third parties for ads: **No**.
  - Data encrypted in transit: **Yes (HTTPS / TLS)**.
  - Users can request data & account deletion: **Yes** (instant in-app deletion).
- **Financial Features Declaration**:
  - Select **"My app doesn't provide any financial features"** for lending/banking/crypto, OR declare strictly **Personal budget & expense tracking** (NeuvoPay does not issue loans, access live bank accounts, or provide official credit bureau scores).
- **Store Listing Graphics**:
  - App Icon (`512×512` PNG): `public/icons/pwa-512x512.png`
  - Adaptive Maskable Icon: `public/icons/pwa-maskable-512x512.png`
  - Feature Graphic (`1024×500`): Export from `public/images/neuvopay-hero.jpg` cropped to `1024×500`.
  - Phone Screenshots: Capture 4–6 screenshots from Android Chrome DevTools (1080×1920) showing Dashboard, Expenses, Savings Goals, Credit Score Coach, and Financial Blueprint.
- **Firebase Auth Domain**: Ensure your production domain is added under **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works seamlessly inside TWA.
