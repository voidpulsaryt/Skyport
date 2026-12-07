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
  // shrink the release build with R8 (set "minify": false in release.config.json to turn it off)
  if (cfg.minify !== false) {
    g = g.replace(/minifyEnabled\s+false/, 'minifyEnabled true\n            shrinkResources true');
    const pr = 'android/app/proguard-rules.pro';
    let rules = fs.existsSync(pr) ? fs.readFileSync(pr, 'utf8') : '';
    if (!rules.includes('# skyport keep rules')) rules += `
# skyport keep rules: plugins are found by reflection, so keep them whole
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin public class * { *; }
-keep class com.getcapacitor.community.** { *; }
-keep class org.apache.cordova.** { *; }
-keep class cc.fovea.** { *; }
-keep class com.capacitorjs.** { *; }
-keep class ${cfg.appId}.** { *; }
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,SourceFile,LineNumberTable
-dontwarn org.apache.cordova.**
-dontwarn com.getcapacitor.**
`;
    fs.writeFileSync(pr, rules);
  }
  fs.writeFileSync(bg, g);

  // the app must load the native bridge, or ads and purchases fall back to the browser preview
  const pub = 'android/app/src/main/assets/public/index.html';
  if (fs.existsSync(pub) && !fs.readFileSync(pub, 'utf8').includes('skyport-native.js')) {
    console.error('www/index.html does not load skyport-native.js: ads and purchases would not work');
    process.exit(1);
  }

  // full screen: hide the status and navigation bars (swipe to show them), and keep the game clear of camera cutouts
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]);
  const act = walk('android/app/src/main/java').find((f) => f.endsWith('/MainActivity.java'));
  const pkg = fs.readFileSync(act, 'utf8').match(/package\s+([\w.]+);/)[1];
  fs.writeFileSync(act, `package ${pkg};

import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        View content = findViewById(android.R.id.content);
        content.setBackgroundColor(0xFF111214);
        // pad the game by whatever the system still covers: camera cutouts, and the bars while they are shown
        ViewCompat.setOnApplyWindowInsetsListener(content, (v, insets) -> {
            Insets i = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            v.setPadding(i.left, i.top, i.right, i.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
        hideBars();
    }

    private void hideBars() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    @Override
    public void onResume() {
        super.onResume();
        hideBars();
    }
}
`);
  console.log('MainActivity: full screen with cutout padding');
  console.log(`Manifest patched, version ${cfg.versionName} (${cfg.versionCode})`);
}
