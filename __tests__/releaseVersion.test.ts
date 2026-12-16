/// <reference types="node" />
import { readFileSync } from 'fs';

const read = (path: string) => readFileSync(path, 'utf8');

test('Android release version agrees across the app and both workflows', () => {
  const pkg = JSON.parse(read('package.json'));
  const lock = JSON.parse(read('package-lock.json'));
  const gradle = read('android/app/build.gradle');
  const code = gradle.match(
    /versionCode = Integer\.parseInt\(System\.getenv\("ANDROID_VERSION_CODE"\) \?: "(\d+)"\)/,
  )?.[1];
  const version = gradle.match(
    /versionName = System\.getenv\("ANDROID_VERSION_NAME"\) \?: "([^"]+)"/,
  )?.[1];
  expect(Number(code)).toBeGreaterThan(7);
  expect(version).toBe(pkg.version);
  expect(lock.version).toBe(version);
  expect(lock.packages[''].version).toBe(version);
  expect(read('src/screens/SettingsScreen.tsx')).toContain(
    'getInstalledAppVersion',
  );
  expect(read('src/screens/SettingsScreen.tsx')).not.toContain(
    `${version} (${code})`,
  );
  for (const workflow of ['android-release', 'android-build-verification']) {
    const source = read(`.github/workflows/${workflow}.yml`);
    expect(source).toContain(`ANDROID_VERSION_NAME: ${version}`);
    expect(source).toContain(`ANDROID_VERSION_CODE: ${code}`);
  }
});
