# Skyport Tycoon: Android release kit

This folder turns the game into an Android app with Capacitor 8 (targets Android 16 / API 36, which Google Play requires for new apps since August 31, 2026).

```
www/index.html          the game, with fonts bundled so it works offline
www/skyport-native.js    connects the game to Google Play Billing, AdMob, the back button and links
www/fonts/              Overpass and Lilita One (SIL Open Font License, licence files included)
assets/                 1024px icon and splash images used to generate the Android launcher icons
scripts/                configure-android.mjs: applies release.config.json to the Android project
.github/workflows/      cloud build (debug APK, signed AAB and APK) and a one-time upload-key maker
store/                  listing text, icon, feature graphic and 5 phone screenshots
```

## 1. Fill in your details

| Where | What to change |
|---|---|
| `release.config.json` | `appId`: your own reverse-domain ID, e.g. `app.skyport.tycoon`. It can never change after release. |
| `www/index.html`, search `DEV_NAME` | Your name or studio, and `CONTACT_EMAIL` |
| `www/index.html`, search `PRIVACY_URL` | Public web address of your privacy policy |
| `www/skyport-native.js`, top | `REWARDED_AD_ID` (your AdMob rewarded unit), `ADS_TESTING = false`, product IDs in `SKU_MAP` if you name them differently |
| `release.config.json` | App ID, app name, version, AdMob app ID |

## 2. Build the app

### Option A: build in the cloud with GitHub (no Android Studio needed)

1. Create a **private** repository on github.com and upload everything in this folder, including the hidden `.github` folder.
2. Edit `release.config.json`: your app ID, your AdMob **app** ID (the one with `~`), and the version. The AdMob ID in it now is Google's sample ID for testing only.
3. **Make your upload key once:** Actions tab → *Make upload key* → Run workflow. When it finishes, download the `upload-key` artifact and save all three files somewhere safe (a password manager plus a backup). Then delete that workflow run.
4. Settings → Secrets and variables → Actions → New repository secret, four times:

   | Secret name | Value |
   |---|---|
   | `KEYSTORE_BASE64` | the contents of `KEYSTORE_BASE64.txt` |
   | `KEYSTORE_PASSWORD` | from `secrets.txt` |
   | `KEY_ALIAS` | `upload` |
   | `KEY_PASSWORD` | from `secrets.txt` |

5. Actions tab → *Build Android* → Run workflow. After about 10 minutes, open the run and download:
   - **skyport-debug-apk**: an APK to install on your own phone for testing (always built).
   - **skyport-release**: `app-release.aab` for Google Play, plus a signed `app-release.apk` (built once the secrets exist).

For each new version, raise `versionCode` in `release.config.json` and run *Build Android* again.

### Option B: build on your computer with Android Studio

Needs Node 22+, Android Studio Otter (2025.2.1) or newer, and JDK 21.

```
npm install
node scripts/configure-android.mjs pre
npx cap add android
npx @capacitor/assets generate --android --iconBackgroundColor "#0b2a96" --splashBackgroundColor "#0b2a96"
npx cap sync android
node scripts/configure-android.mjs post
npx cap open android
```

The configure script adds the AdMob app ID, the billing and vibration permissions, landscape mode and the version number for you. Then use Build → Generate Signed App Bundle → Android App Bundle (`.aab`).

If `CdvPurchase` is undefined on a device, add `<script src="cordova.js"></script>` above `skyport-native.js` in `www/index.html` and sync again.

## 3. Set up Play Console

**In-app products** (Monetize → Products → In-app products). IDs must match `SKU_MAP`:

| Product ID | Type in the game | Suggested price |
|---|---|---|
| `airline_pass` | One-time, keeps forever | $4.99 |
| `starter_pack` | One-time offer | $1.99 |
| `gems_80` | Consumable | $0.99 |
| `gems_500` | Consumable | $4.99 |
| `gems_1200` | Consumable | $9.99 |
| `gems_3000` | Consumable | $19.99 |

The shop shows Play's localized prices automatically once products are live.

**AdMob**: create the app and one rewarded ad unit, then set up the GDPR consent message in AdMob → Privacy & messaging. The bridge already shows it to users who need it.

**Store listing**: copy everything from `store/listing.md` and upload the graphics.

**App content** (Policy → App content):
- Privacy policy: your public URL.
- Ads: yes, the app contains ads.
- Target audience: 13 and older. Choosing younger ages brings Families policy rules for ads.
- Content rating: answer the IARC questionnaire. Say yes to in-app purchases and to purchases of **random items** (crew hires use gems that can be bought). The odds are shown in the game, as Play requires.
- Data safety: no data is collected by your own code, but the AdMob SDK collects data. Declare what Google lists for AdMob at https://developers.google.com/admob/android/privacy/play-data-disclosure (typically device or other IDs, approximate location from IP, app interactions and diagnostics, used for advertising, analytics and fraud prevention, encrypted in transit). Purchases are handled by Google Play.

## 4. Testing and launch

1. Upload the `.aab` to **Internal testing** first and try every purchase with a licence-test account (Play Console → Settings → License testing). Check: rewarded ads, each gem pack, the Airline Pass, Restore purchases after reinstalling, the back button, offline earnings and dark mode.
2. New personal developer accounts must run a **closed test with at least 12 testers for 14 days in a row** before production. Recruit a few extra testers in your Discord.
3. Promote to **Production** and submit for review.

## Before every update

- Raise `versionCode`.
- If you change how saves work, never change the save key in `index.html` unless you mean to wipe everyone's progress.
- Update the privacy policy if you add analytics, crash reporting, cloud saves or another ad network.
