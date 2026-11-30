// Applies release.config.json to the Capacitor iOS project.
//   node scripts/configure-ios.mjs pre    -> before "npx cap add ios" (app ID and name)
//   node scripts/configure-ios.mjs post   -> after "npx cap sync ios" (Info.plist and version)
import fs from 'node:fs';
const cfg = JSON.parse(fs.readFileSync('release.config.json', 'utf8'));
const ios = cfg.ios || {};
const stage = process.argv[2];

if (stage === 'pre') {
  const cap = JSON.parse(fs.readFileSync('capacitor.config.json', 'utf8'));
  cap.appId = ios.bundleId || cfg.appId; cap.appName = cfg.appName;
  cap.ios = { ...(cap.ios || {}), contentInset: 'never', backgroundColor: '#0b2a96', scrollEnabled: false };
  fs.writeFileSync('capacitor.config.json', JSON.stringify(cap, null, 2) + '\n');
  console.log('capacitor.config.json ->', cap.appId);
}

if (stage === 'post') {
  const pl = 'ios/App/App/Info.plist';
  let x = fs.readFileSync(pl, 'utf8');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // remove a key and its value (string, bool, or array) so it can be written fresh
  const drop = (key) => {
    x = x.replace(new RegExp(`\\s*<key>${key}</key>\\s*(<string>[^<]*</string>|<true/>|<false/>|<array>[\\s\\S]*?</array>)`), '');
  };
  const landscape = '<array>\n\t\t<string>UIInterfaceOrientationLandscapeLeft</string>\n\t\t<string>UIInterfaceOrientationLandscapeRight</string>\n\t</array>';
  const set = {
    GADApplicationIdentifier: `<string>${esc(ios.admobAppId)}</string>`,
    NSUserTrackingUsageDescription: `<string>${esc(ios.trackingText)}</string>`,
    // Google's own SKAdNetwork ID, needed for ad attribution
    SKAdNetworkItems: '<array>\n\t\t<dict>\n\t\t\t<key>SKAdNetworkIdentifier</key>\n\t\t\t<string>cstr6suwn9.skadnetwork</string>\n\t\t</dict>\n\t</array>',
    UISupportedInterfaceOrientations: landscape,
    'UISupportedInterfaceOrientations~ipad': landscape,
    UIRequiresFullScreen: '<true/>',
    UIStatusBarHidden: '<true/>',
    UIViewControllerBasedStatusBarAppearance: '<false/>',
    // the game only uses standard HTTPS, so no export compliance paperwork is needed
    ITSAppUsesNonExemptEncryption: '<false/>',
  };
  for (const k of Object.keys(set)) drop(k.replace('~', '\\~'));
  const add = Object.entries(set).map(([k, v]) => `\t<key>${k}</key>\n\t${v}`).join('\n');
  x = x.replace(/<\/dict>\s*<\/plist>\s*$/, `${add}\n</dict>\n</plist>\n`);
  fs.writeFileSync(pl, x);

  const pj = 'ios/App/App.xcodeproj/project.pbxproj';
  let p = fs.readFileSync(pj, 'utf8');
  p = p.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${cfg.versionName};`)
       .replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${process.env.IOS_BUILD_NUMBER || ios.buildNumber || 1};`)
       .replace(/PRODUCT_BUNDLE_IDENTIFIER = [^;]+;/g, `PRODUCT_BUNDLE_IDENTIFIER = ${ios.bundleId || cfg.appId};`);
  fs.writeFileSync(pj, p);
  console.log(`Info.plist patched, version ${cfg.versionName} (${process.env.IOS_BUILD_NUMBER || ios.buildNumber || 1})`);
}
