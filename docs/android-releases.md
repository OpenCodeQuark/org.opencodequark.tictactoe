# Android signing and release process

The original JKS file and passwords must never be committed. The GitHub workflow uses four Actions secrets: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`. The alias for the current upload key is `release`.

## GitHub

The workflow `.github/workflows/android-release.yml` triggers on every push to `main` (including merges) and optionally by manual dispatch on `main`. It runs lint, TypeScript and Jest checks, builds signed release APK and AAB, checks the APK signature and publishes a GitHub Release with APK, AAB and SHA256SUMS.txt. GitHub adds source ZIP and TAR archives automatically. A failing job must not publish a release.

Make sure the four secrets are available to this repository, Actions have permission to create releases, and any organization policies permit the actions used. Never run signing steps for untrusted pull requests.

The workflow uses the GitHub Actions run number as Android versionCode and `1.0.<run number>` as versionName. Before uploading to an existing Play listing, verify the generated versionCode is higher than the last published code and the applicationId is the exact registered identifier. The upload certificate must match Play Console's Upload Key Certificate.

## Local Linux build

Store the JKS outside the repository and set the following environment variables in your terminal without saving passwords to shell history:

```bash
export ANDROID_KEYSTORE_PATH="/absolute/path/to/release-key.jks"
read -rsp "Keystore password: " ANDROID_KEYSTORE_PASSWORD; echo
export ANDROID_KEYSTORE_PASSWORD
export ANDROID_KEY_ALIAS=release
read -rsp "Key password: " ANDROID_KEY_PASSWORD; echo
export ANDROID_KEY_PASSWORD
export ANDROID_VERSION_CODE=2 # must be greater than the last Play versionCode
export ANDROID_VERSION_NAME=1.0.2
npm ci
cd android
./gradlew :app:assembleRelease :app:bundleRelease
```

The resulting files are `android/app/build/outputs/apk/release/app-release.apk` and `android/app/build/outputs/bundle/release/app-release.aab`. Check their signing identity before Play upload. Local and CI builds use the same original JKS, not two newly generated keys. Unset passwords when finished.

## Release policy

Make changes on `dev`, review and merge to `main` to publish. Avoid direct pushes to `main` unless intentional. A GitHub Release does not upload to Google Play automatically. No signing file is stored in Git.

## Android 1.0.8 (8)

- Release target: Android versionName 1.0.8, versionCode 8 (previous release 1.0.7 / 7).
- The dev workflow builds signed APK and AAB, checks APK version metadata, validates both artifact signatures against the configured upload certificate, and computes SHA-256 sums. Dev does not publish a GitHub Release.
- A version bump must update the Android Gradle defaults, both workflow version variables, package.json/package-lock.json, and About screen. Never reuse or decrease the version code for a Play Store release.
- Before merging dev, confirm Code quality and Android build verification succeeded for the exact latest dev SHA.
- Android sound effects use a local native tone generator; the setting is hidden on platforms without that module.
- Manual device QA remains necessary for portrait/landscape, theme contrast and system appearance, audio/vibration, accessibility and actual gameplay.
