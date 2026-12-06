/* Skyport Tycoon native bridge for the Android and iOS (Capacitor) builds.
 * Connects the game to Google Play Billing or the App Store (cordova-plugin-purchase v13) and
 * rewarded ads (@capacitor-community/admob), and handles the back button,
 * external links and saving when the app is paused.
 * In a normal browser this file does nothing, and the game stays in preview mode.
 * Plugin APIs change between major versions: check each plugin's README for the version you install.
 */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var P = C.Plugins;
  var IOS = C.getPlatform && C.getPlatform() === 'ios';

  /* ---- fill these in ---- */
  // Product IDs must match the in-app products you create in Play Console and App Store Connect (same IDs on both).
  var SKU_MAP = { pass: 'airline_pass', starter: 'starter_pack', g80: 'gems_80', g500: 'gems_500', g1200: 'gems_1200', g3000: 'gems_3000' };
  var NON_CONSUMABLE = { pass: true, starter: true };
  // Your AdMob rewarded ad units: one for the Android app, one for the iOS app (AdMob makes a separate app for each).
  // Until you create the iOS ad unit, iOS uses Google's sample test unit, which shows test ads only.
  var REWARDED_AD_ID_ANDROID = 'ca-app-pub-4211552204137638/8564685952';
  var REWARDED_AD_ID_IOS = 'ca-app-pub-3940256099942544/1712485313';
  var REWARDED_AD_ID = IOS ? REWARDED_AD_ID_IOS : REWARDED_AD_ID_ANDROID;
  var ADS_TESTING = false; // true only while testing with Google's test ads

  var game = function () { return window.SkyportGame; };
  var skuFor = function (id) { for (var k in SKU_MAP) if (SKU_MAP[k] === id) return k; return null; };

  /* ---------- Google Play Billing / App Store ---------- */
  var deviceReady = new Promise(function (r) { document.addEventListener('deviceready', r, { once: true }); });
  var pending = {}; // sku -> resolve() for purchases started in this session
  var storeReady = null;
  // Delivery order: give the item and save the game first, then tell Google the purchase is complete.
  // Each transaction ID is remembered in the save, so a purchase is never delivered twice,
  // and anything not yet confirmed is delivered again on the next launch instead of being lost.
  function deliver(t) {
    var g = game(), id = t.transactionId;
    (t.products || []).forEach(function (p) {
      var sku = skuFor(p.id); if (!sku) return;
      if (g && !t.isAcknowledged && !g.txDone(id)) {
        if (sku === 'pass' && g.hasPass()) { /* already active */ }
        else g.grant(sku);                 // grant() saves the game
        g.markTx(id);
      }
      if (pending[sku]) { var res = pending[sku]; delete pending[sku]; res('granted'); }
    });
  }
  function initStore() {
    if (storeReady) return storeReady;
    storeReady = deviceReady.then(function () {
      var CP = window.CdvPurchase;
      if (!CP) { console.warn('cordova-plugin-purchase not found'); return false; }
      var store = CP.store, PT = CP.ProductType, PL = CP.Platform, PLAT = IOS ? PL.APPLE_APPSTORE : PL.GOOGLE_PLAY;
      store.register(Object.keys(SKU_MAP).map(function (k) {
        return { id: SKU_MAP[k], platform: PLAT, type: NON_CONSUMABLE[k] ? PT.NON_CONSUMABLE : PT.CONSUMABLE };
      }));
      // Local verification. For stronger fraud protection, add receipt validation on a server.
      store.when()
        .approved(function (t) { deliver(t); t.verify(); })
        .verified(function (r) { r.finish(); });
      return store.initialize([PLAT]).then(function () {
        var g = game();
        // Paid one-time items are always confirmed by the store for this account, never by the save file.
        if (g && store.owned(SKU_MAP.pass) && !g.hasPass()) g.grant('pass');
        if (g && store.owned(SKU_MAP.starter)) g.markStarterOwned();
        return true;
      });
    }).catch(function (e) { console.warn('Billing init failed', e); return false; });
    return storeReady;
  }

  function purchase(sku) {
    return initStore().then(function (ok) {
      if (!ok) return false;
      var store = window.CdvPurchase.store, prod = store.get(SKU_MAP[sku]);
      var offer = prod && prod.getOffer();
      if (!offer) return false;
      return new Promise(function (resolve) {
        pending[sku] = resolve;
        offer.order().then(function (err) { if (err && pending[sku]) { delete pending[sku]; resolve(false); } });
      });
    });
  }

  function restore() {
    return initStore().then(function (ok) {
      if (!ok) return [];
      var store = window.CdvPurchase.store;
      return Promise.resolve(store.restorePurchases()).then(function () {
        return Object.keys(NON_CONSUMABLE).filter(function (k) { return store.owned(SKU_MAP[k]); });
      });
    });
  }

  function getPrices() {
    return initStore().then(function (ok) {
      var out = {}; if (!ok) return out;
      var store = window.CdvPurchase.store;
      Object.keys(SKU_MAP).forEach(function (k) {
        var p = store.get(SKU_MAP[k]), o = p && p.getOffer(), ph = o && o.pricingPhases && o.pricingPhases[0];
        if (ph && ph.price) out[k] = ph.price; // localized, e.g. "€4,99"
      });
      return out;
    });
  }

  /* ---------- Rewarded ads (AdMob) ---------- */
  var adsReady = null, canRequestAds = false;
  // Consent comes first: the UMP form is shown where required (EEA, UK, Switzerland),
  // and the Mobile Ads SDK is only initialized once ads may be requested.
  function initAds() {
    if (adsReady) return adsReady;
    var A = P.AdMob;
    if (!A) return (adsReady = Promise.resolve(false));
    adsReady = A.requestConsentInfo()
      .then(function (info) {
        if (info && info.isConsentFormAvailable && info.status === 'REQUIRED') return A.showConsentForm();
        return info;
      })
      .then(function () { return A.requestConsentInfo(); })
      .then(function (info) {
        // iOS: ask for App Tracking Transparency permission once, after the consent form.
        if (!IOS || !A.requestTrackingAuthorization) return info;
        return Promise.resolve(A.trackingAuthorizationStatus ? A.trackingAuthorizationStatus() : { status: 'notDetermined' })
          .then(function (s) { if (s && s.status === 'notDetermined') return A.requestTrackingAuthorization(); })
          .catch(function () {})
          .then(function () { return info; });
      })
      .then(function (info) {
        window.SkyportNative.adPrivacyRequired = !!(info && info.privacyOptionsRequirementStatus === 'REQUIRED');
        canRequestAds = !(info && info.canRequestAds === false);
        if (!canRequestAds) return false;
        return A.initialize({ initializeForTesting: ADS_TESTING }).then(function () { return true; });
      })
      .catch(function (e) { console.warn('AdMob init failed', e); return false; });
    return adsReady;
  }

  // Lets players change or withdraw ad consent at any time (required where the consent form applies).
  function showAdPrivacyOptions() {
    var A = P.AdMob;
    if (!A || !A.showPrivacyOptionsForm) return Promise.resolve(false);
    return A.showPrivacyOptionsForm()
      .then(function () { return A.requestConsentInfo(); })
      .then(function (info) {
        var allowed = !(info && info.canRequestAds === false);
        if (allowed && !canRequestAds) { canRequestAds = true; adsReady = null; initAds(); }
        canRequestAds = allowed;
        return true;
      })
      .catch(function () { return false; });
  }

  function showRewarded(placement) {
    return initAds().then(function (ok) {
      if (!ok || !canRequestAds) return false;
      var A = P.AdMob, rewarded = false, handles = [];
      return new Promise(function (resolve) {
        var done = function () { handles.forEach(function (h) { h && h.remove && h.remove(); }); resolve(rewarded); };
        Promise.all([
          A.addListener('onRewardedVideoAdReward', function () { rewarded = true; }),
          A.addListener('onRewardedVideoAdDismissed', done),
          A.addListener('onRewardedVideoAdFailedToLoad', done),
          A.addListener('onRewardedVideoAdFailedToShow', done)
        ]).then(function (hs) {
          handles = hs;
          return A.prepareRewardVideoAd({ adId: REWARDED_AD_ID, isTesting: ADS_TESTING });
        }).then(function () { return A.showRewardVideoAd(); })
          .catch(function () { done(); });
      });
    });
  }

  /* ---------- app behaviour ---------- */
  if (P.App) {
    if (!IOS) P.App.addListener('backButton', function () {
      if (!(game() && game().back())) P.App.minimizeApp();
    });
    // save, and schedule the daily gift and full-earnings reminders (if the player turned them on)
    P.App.addListener('pause', function () { var g = game(); if (g) { if (g.pause) g.pause(); else g.save(); } });
    P.App.addListener('resume', function () { var g = game(); if (g && g.resume) g.resume(); });
  }
  // Open links (Discord, privacy policy) in the browser instead of inside the game.
  var openOrig = window.open;
  window.open = function (url, target) {
    if (/^https?:/i.test(url || '') && P.Browser) { P.Browser.open({ url: url }); return null; }
    return openOrig.call(window, url, target);
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="http"]');
    if (a && P.Browser) { e.preventDefault(); P.Browser.open({ url: a.href }); }
  }, true);

  /* ---------- hand the bridge to the game ---------- */
  window.SkyportNative = { purchase: purchase, showRewarded: showRewarded, restore: restore, getPrices: getPrices,
    showAdPrivacyOptions: showAdPrivacyOptions, adPrivacyRequired: false };
  initStore(); initAds();
})();
