import { NativeModules } from 'react-native';
import {
  formatAppVersion,
  getInstalledAppVersion,
} from '../src/services/appMetadata';

test.each([
  ['1.0.7', '7'],
  ['1.0.8', '8'],
  ['2.1.0', '300'],
])('uses the installed version %s (%s)', async (versionName, versionCode) => {
  NativeModules.AppMetadata = {
    getInfo: jest.fn().mockResolvedValue({ versionName, versionCode }),
  };
  await expect(getInstalledAppVersion()).resolves.toBe(
    `${versionName} (${versionCode})`,
  );
  delete NativeModules.AppMetadata;
});

test('missing or malformed metadata is not replaced by an invented version', async () => {
  NativeModules.AppMetadata = {
    getInfo: jest.fn().mockRejectedValue(new Error('Unavailable')),
  };
  await expect(getInstalledAppVersion()).resolves.toBeNull();
  delete NativeModules.AppMetadata;
  expect(formatAppVersion({ versionName: '1.2.3' })).toBeNull();
  expect(formatAppVersion({ versionName: '', versionCode: '8' })).toBeNull();
  await expect(getInstalledAppVersion()).resolves.toBeNull();
});
