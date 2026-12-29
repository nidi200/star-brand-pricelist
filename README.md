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
