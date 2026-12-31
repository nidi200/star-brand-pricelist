# G Star Price List

Multi-user price list web app (Supabase + static site on Vercel).

- Live site: https://g-star-pricelist.vercel.app
- The repository root is the deployed site: `index.html`, `app.js` (loader) and the scripts it loads.
- Database and login run on Supabase. No secrets are stored here (the key in the code is the public "anon" key).

## Android app (APK)
`android-app/` wraps the live site in an Android app using Capacitor. To build:
GitHub > Actions > "Build Android APK" > Run workflow. When it finishes, download the
`G-Star-Price-List-apk` artifact, unzip it and install `G-Star-Price-List.apk`
(allow "install unknown apps" on the phone). The app opens the live site, so website
updates reach it without a new APK.

## iPhone / iPad
There is no APK for iOS. Open https://g-star-pricelist.vercel.app in **Safari**, tap Share >
**Add to Home Screen**. It then opens full screen like an app, with the G Star icon, and
always shows the latest rates. (A real App Store / TestFlight app needs a paid Apple Developer
account; `.github/workflows/Ios.yml` only builds a simulator test app, which cannot be installed on a phone.)

## Building app.js
`app.js` is a generated single-file bundle of all scripts (faster start-up). After editing any source script
(`app-orig.js`, `ui.js`, `ux.js`, `ann.js`, ...), run `node build.js` and commit the new `app.js`.
The list of files and patches lives in `loader.src.js`.
