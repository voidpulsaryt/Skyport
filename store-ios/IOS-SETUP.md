# Putting Skyport Tycoon on the App Store

You don't need a Mac. GitHub builds the iOS app for you (workflow: .github/workflows/build-ios.yml), signs it and uploads it to TestFlight. You do the account setup once.

## 1. Apple Developer Program
Join at https://developer.apple.com/programs/ (paid yearly membership). Note your Team ID: Membership details.

## 2. Create the app in App Store Connect
App Store Connect, Apps, +, New App:
- Platform: iOS
- Name: Skyport Tycoon: Airport Idle
- Bundle ID: register `app.skyport.tycoon` first under Certificates, Identifiers & Profiles, Identifiers (In-App Purchase is on by default)
- SKU: skyport-tycoon

## 3. API key for the cloud build
App Store Connect, Users and Access, Integrations, App Store Connect API, Team Keys, +:
- Access: Admin (needed so the build can create its own signing certificate)
- Download the .p8 file (you can only download it once). Note the Key ID and the Issuer ID.

## 4. GitHub secrets
In the repository: Settings, Secrets and variables, Actions, New repository secret:

| Secret | Value |
| --- | --- |
| APPLE_TEAM_ID | your 10-character Team ID |
| ASC_KEY_ID | the API key's Key ID |
| ASC_ISSUER_ID | the Issuer ID shown above the keys list |
| ASC_KEY_P8 | the whole contents of the .p8 file (open it in a text editor and paste everything) |

## 5. AdMob for iOS
In AdMob, Apps, Add app, iOS, then create a Rewarded ad unit. Then:
- release.config.json: `ios.admobAppId` = the iOS app ID (has a ~)
- www/skyport-native.js: `REWARDED_AD_ID_IOS` = the iOS rewarded ad unit ID (has a /)
Until you do this the iOS app shows Google's test ads, which is fine for TestFlight but not for release.

## 6. In-app purchases
App Store Connect, your app, Monetization, In-App Purchases: create the six products in store-ios/listing.md with exactly those product IDs. You also need the Paid Apps agreement signed (Business section) before purchases work, even in TestFlight.

## 7. Build
Push to the android-build branch, or open Actions, Build iOS, Run workflow. The run:
- always builds an unsigned Simulator copy (proves the project compiles)
- with the secrets set, signs the app, uploads it to App Store Connect, and keeps the .ipa as a download
Each run gets a new build number automatically (101, 102, ...).

## 8. TestFlight and release
The build appears in App Store Connect, TestFlight after Apple processes it. Install TestFlight on your iPhone to test. Then fill in the listing from store-ios/listing.md, add the screenshots from app-store-ios, choose the build, and Submit for Review.

## 9. Privacy and support pages
Apple needs a public privacy policy URL and a support URL. Copy store-ios/privacy.html and store-ios/support.html to the main branch (GitHub Pages serves main), so they appear at:
- https://voidpulsaryt.github.io/Skyport/privacy.html
- https://voidpulsaryt.github.io/Skyport/support.html
