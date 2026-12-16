# TicTacToe Neo

A local, offline tic-tac-toe game by OpenCodeQuark, built with React Native.

## Features

- Two-player pass-and-play, or solo play against three AI difficulty levels.
- Custom player names, X/O selection and starting-player choice; local player names remembered between sessions.
- System, light and dark appearance; configurable animation and haptic feedback, and Android sound effects.
- Undo, restart, rematch, match history and session scores, plus lifetime statistics on this device.
- Hard mode uses minimax; results are stored locally, without requiring an account.

## Development

Requires Node.js 22.11+ and the React Native platform prerequisites. Android CI uses Java 17 and Android SDK 36.

```sh
npm ci
npm run lint
npx tsc --noEmit
npm test -- --watch=false --runInBand
npm start
```

Use `npm run android` to run on a connected Android device or emulator. For iOS, install the platform prerequisites and CocoaPods, then run `npm run ios`. Android sound requires the bundled native module.

## Android release

Current target: **1.0.8 (versionCode 8)**. The application ID remains unchanged, allowing updates to existing installations using the same signing certificate.

Changes go to `dev` first. Confirm that both Code quality and Android build verification succeed on the exact commit before opening a PR to `main`. Main merges trigger the signed Android release workflow.

See [Android release instructions](docs/android-releases.md) for signing and version details. Never commit production keystores or credentials.
