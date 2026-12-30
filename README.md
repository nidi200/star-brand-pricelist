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

## iOS app (IPA)
An iOS build is available from GitHub Actions > "Build iOS IPA" > Run workflow.
It creates a signed IPA for App Store Connect/TestFlight. Before running it, add
these repository actions secrets under Settings > Secrets and variables > Actions:

- `IOS_DISTRIBUTION_CERTIFICATE_P12_BASE64`: base64-encoded Apple Distribution `.p12` certificate.
- `IOS_DISTRIBUTION_CERTIFICATE_PASSWORD`: password for that `.p12` file.
- `IOS_PROVISIONING_PROFILE_BASE64`: base64-encoded App Store provisioning profile for `com.gstar.pricelist`.
- `IOS_TEAM_ID`: your Apple Developer Team ID.

Download the `G-Star-Price-List-ipa` workflow artifact after the build completes.
Apple signing credentials are required; do not commit them to the repository.
