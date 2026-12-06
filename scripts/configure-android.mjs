// Applies release.config.json to the Capacitor project.
//   node scripts/configure-android.mjs pre    -> before "npx cap add android" (app ID and name)
//   node scripts/configure-android.mjs post   -> after "npx cap sync android" (manifest and version)
import fs from 'node:fs';
const cfg = JSON.parse(fs.readFileSync('release.config.json', 'utf8'));
const stage = process.argv[2];

if (stage === 'pre') {
  const cap = JSON.parse(fs.readFileSync('capacitor.config.json', 'utf8'));
  cap.appId = cfg.appId; cap.appName = cfg.appName;
  fs.writeFileSync('capacitor.config.json', JSON.stringify(cap, null, 2) + '\n');
  console.log('capacitor.config.json ->', cfg.appId);
}

if (stage === 'post') {
  const mf = 'android/app/src/main/AndroidManifest.xml';
  let m = fs.readFileSync(mf, 'utf8');
  for (const perm of ['com.android.vending.BILLING', 'android.permission.VIBRATE', 'android.permission.INTERNET', 'android.permission.POST_NOTIFICATIONS']) {
    if (!m.includes(`"${perm}"`)) m = m.replace(/(\s*)<application/, `$1<uses-permission android:name="${perm}" />$1<application`);
  }
  if (!m.includes('com.google.android.gms.ads.APPLICATION_ID')) {
    m = m.replace(/<application([^>]*)>/, (a) => `${a}\n        <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${cfg.admobAppId}" />`);
  } else {
    m = m.replace(/(com\.google\.android\.gms\.ads\.APPLICATION_ID"\s+android:value=")[^"]*/, `$1${cfg.admobAppId}`);
  }
  // Skyport Tycoon 2 plays in landscape (either way up)
  if (m.includes('android:screenOrientation')) m = m.replace(/android:screenOrientation="[^"]*"/, 'android:screenOrientation="sensorLandscape"');
  else m = m.replace('<activity', '<activity\n            android:screenOrientation="sensorLandscape"');
  fs.writeFileSync(mf, m);

  // white plane for the status bar, used by the daily gift and earnings reminders
  fs.mkdirSync('android/app/src/main/res/drawable', { recursive: true });
  fs.writeFileSync('android/app/src/main/res/drawable/ic_stat_skyport.xml',
    '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">\n' +
    '  <path android:fillColor="#FFFFFFFF" android:pathData="M21.5,12c0,-0.9 -0.9,-1.5 -1.9,-1.5h-4.8L10.3,3H8.2l2.4,7.5H6.1L4.4,8H2.9l0.9,4 -0.9,4h1.5l1.7,-2.5h4.5L8.2,21h2.1l4.5,-7.5h4.8c1,0 1.9,-0.6 1.9,-1.5z"/>\n' +
    '</vector>\n');

  const bg = 'android/app/build.gradle';
  let g = fs.readFileSync(bg, 'utf8');
  g = g.replace(/versionCode(\s*=?\s*)\d+/, `versionCode$1${cfg.versionCode}`)
       .replace(/versionName(\s*=?\s*)"[^"]*"/, `versionName$1"${cfg.versionName}"`);
  // bundle native debug symbols (from the ads and billing libraries) into the release .aab,
  // so Play Console can show readable native crash reports without a manual upload
  if (!g.includes('debugSymbolLevel')) g = g.replace(/release\s*\{/, "release {\n            ndk { debugSymbolLevel 'SYMBOL_TABLE' }");
  // the NDK is needed to extract those symbols (installed by the workflow)
  if (!g.includes('ndkVersion')) g = g.replace(/android\s*\{/, "android {\n    ndkVersion '27.0.12077973'");
  fs.writeFileSync(bg, g);
  console.log(`Manifest patched, version ${cfg.versionName} (${cfg.versionCode})`);
}
