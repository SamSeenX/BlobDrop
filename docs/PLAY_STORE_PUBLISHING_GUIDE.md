# Google Play Store Publishing Guide: BlobDrop: 4096

This guide provides step-by-step instructions and ready-to-paste text for publishing **BlobDrop: 4096** on Google Play Console.

---

## 1. Pre-Flight Verification Checklist

- **Package Name (`applicationId`)**: `com.samseen.blobdrop` (verified match in `android/app/build.gradle`, `capacitor.config.json`, and the web Play Store banner `https://play.google.com/store/apps/details?id=com.samseen.blobdrop`).
- **Release Bundle (`.aab`)**: `android/app/build/outputs/bundle/release/app-release.aab`
- **Version**: `versionCode 1`, `versionName "1.22.2"`
- **Target SDK**: `targetSdkVersion 36` (meets Google Play's latest API requirement)
- **AdMob App ID**: `ca-app-pub-1715219312791477~1321158125`
- **AdMob Native Ad Unit**: `ca-app-pub-1715219312791477/8133978489`
- **Live Website**: `https://blob.samseen.dev/`
- **Privacy Policy URL**: `https://blob.samseen.dev/privacy.html`
- **Support Email**: `i@samseen.dev`

> **Important Keystore Backup**: Your upload keystore was generated at `android/app/blobdrop-upload.jks` with credentials in `android/keystore.properties` (both are gitignored for security). Back up both files in a secure password manager or cloud vault so you can sign future app updates.

---

## 2. Step 1: Create the App in Play Console

1. Open [Google Play Console](https://play.google.com/console) and click **Create app**.
2. Fill in **App details**:
   - **App name**: `BlobDrop: 4096`
   - **Default language**: `English (United States)`
   - **App or game**: Select **Game**
   - **Free or paid**: Select **Free**
3. Check the **Developer Program Policies** and **US export laws** declarations, then click **Create app**.

---

## 3. Step 2: Complete "App content" (Dashboard -> Policy -> App content)

Google Play Console groups all compliance declarations under **Policy and programs -> App content**. Complete each section in order:

### A. Privacy Policy
- **Privacy Policy URL** (copy-paste):
```text
https://blob.samseen.dev/privacy.html
```

### B. App Access
- Select: **All functionality in my app is available without any access restrictions** (no login or paywall required).

### C. Ads
- Select: **Yes, my app contains ads** (Google AdMob native ads are displayed inside modals).

### D. Content Rating (IARC Questionnaire)
- **Email address**: `i@samseen.dev`
- **Category**: Select **Game** (Casual / Puzzle).
- Answer **No** to violence, fear, sexuality, gambling, profanity, controlled substances, and user-generated content/chat.
- Submit to generate your **Everyone / PEGI 3** rating.

### E. Target Audience and Content
- **Target age groups**: Select **13-15**, **16-17**, and **18 and over** (do NOT select under 13 unless you want strict Families Policy compliance and child-directed AdMob tagging).
- **Appeal to children**: Select **No** (it is a clean geometric number puzzle game for general audiences, not specifically designed for children under 13).

### F. News Apps
- Select: **No, my app is not a news app**.

### G. COVID-19 Contact Tracing and Status Apps
- Select: **My app is not a publicly available COVID-19 contact tracing or status app**.

### H. Data Safety (Updated Play Console Requirements)
Because the Android build includes the Google Mobile Ads SDK (AdMob), declare SDK data collection accurately:
1. **Does your app collect or share any of the required user data types?** -> Select **Yes**.
2. **Is all of the user data collected by your app encrypted in transit?** -> Select **Yes**.
3. **Do you provide a way for users to request that their data is deleted?** -> Select **No** (no user accounts or developer-hosted personal data exist, only ephemeral AdMob SDK signals).
4. **Data types collected / shared** (select these for Google AdMob):
   - **Location**: Approximate location (Collected: Yes, Shared: Yes, Ephemeral: Yes, Optional/Required: Required, Purpose: Advertising or marketing).
   - **App activity**: App interactions (Collected: Yes, Shared: Yes, Purpose: Analytics, Advertising or marketing).
   - **App info and performance**: Crash logs & Diagnostics (Collected: Yes, Shared: No or Yes, Purpose: Analytics).
   - **Device or other IDs**: Device or other IDs (Collected: Yes, Shared: Yes, Purpose: Advertising or marketing).

### I. Advertising ID
- **Does your app use advertising ID?** -> Select **Yes**.
- **Why does your app need to use advertising ID?** -> Check **Advertising or marketing** and **Analytics**.

### J. Government Apps & Financial Features
- **Government apps**: Select **No**.
- **Financial features**: Select **My app doesn't provide any financial features**.

---

## 4. Step 3: Set Up Your Store Listing (Grow -> Store presence -> Main store listing)

Copy and paste the following text into each field:

### App Name (Max 30 characters)
```text
BlobDrop: 4096
```

### Short Description (Max 80 characters)
```text
Drop, aim, and merge neon blobs to reach 4096 in this tactile physics puzzle!
```

### Full Description (Max 4000 characters)
```text
Drop matching numbers, watch them merge, and master the physics stack in BlobDrop: 4096!

Aim carefully, bounce blobs off the walls, and trigger satisfying chain reactions as matching numbers collide and evolve from 2 all the way to 4096 and beyond. Every drop matters as the container fills up, so plan your angles and keep your blobs below the danger line!

KEY FEATURES:
• Tactile Physics Gameplay: Realistic weight, bounce, and ricochet aiming trajectories make every shot count.
• Chain Merge Combos: Link consecutive merges together for massive score multipliers and explosive visual effects.
• Dual Visual Themes: Switch anytime between Cozy Pastel and Cyberpunk Neon modes to match your mood.
• Smooth 120fps & Haptics: Feel every drop, bounce, and merge with crisp tactile feedback and custom synth audio.
• Auto-Save & Offline Play: Your active board and high score are saved automatically on your device so you can pick up right where you left off, anytime, anywhere.
• Milestone Celebrations: Unlock new tiers from 128 to 4096 and beat your personal best.

Can you reach the legendary 4096 blob without overflowing? Download BlobDrop: 4096 now and test your aim!
```

### Store Settings (Grow -> Store presence -> Store settings)
- **App category**: `Game` -> `Puzzle`
- **Tags**: `Puzzle`, `Physics`, `Merge`, `Casual`, `Offline`
- **Contact email**: `i@samseen.dev`
- **Website**: `https://blob.samseen.dev/`

### Required Graphics Assets
Prepare and upload these in Play Console:
- **App icon**: `512 x 512` PNG (you can use `public/icon-512.png` directly).
- **Feature graphic**: `1024 x 500` PNG or JPEG.
- **Phone screenshots**: At least 2 screenshots (`16:9` or `9:16`, min `320px`, max `3840px`, captured in Pastel and Dark modes).
- **Tablet screenshots** (7-inch and 10-inch): Recommended for broader device listing quality.

---

## 5. Step 4: Upload `.aab` and Publish

> **Note for Personal Developer Accounts**: If your Play Console account is a newer personal account (created after Nov 2023), Google Play requires running a **Closed Testing** track with at least 12 opted-in testers for 14 continuous days before unlocking **Production** access. Organization accounts can publish directly to **Production**.

1. Go to **Release -> Production** (or **Testing -> Closed testing** if required by your account).
2. Click **Create new release**.
3. Under **App integrity / Play App Signing**, click **Continue** to let Google manage the app signing key (recommended).
4. Upload `android/app/build/outputs/bundle/release/app-release.aab`.
5. **Release name**:
```text
1.22.2 (1)
```
6. **Release notes (`en-US`)**:
```text
Initial release of BlobDrop: 4096!
• Smooth physics merge puzzle gameplay up to 4096 and beyond
• Cozy Pastel and Cyberpunk Neon themes
• Tactile haptics, sound effects, and automatic offline progress saving
```
7. Click **Next**, resolve any warnings if shown, and click **Save -> Go to Publishing overview -> Send changes for review**.

---

## 6. Post-Publish Tip: Link `app-ads.txt` for AdMob

Once your app is live on Google Play, link your store listing inside your AdMob console and host an `app-ads.txt` file at `https://blob.samseen.dev/app-ads.txt` containing your AdMob publisher line (`pub-1715219312791477`) so advertisers can verify your inventory and maximize fill rates.
