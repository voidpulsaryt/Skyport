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
  for (const perm of ['com.android.vending.BILLING', 'android.permission.VIBRATE', 'android.permission.INTERNET']) {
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
