import { NativeModules } from 'react-native';

export interface InstalledAppInfo {
  versionName: string;
  versionCode: string;
}

export function formatAppVersion(info: unknown): string | null {
  if (!info || typeof info !== 'object') return null;
  const { versionName, versionCode } = info as Partial<InstalledAppInfo>;
  if (
    typeof versionName !== 'string' ||
    !versionName.trim() ||
    typeof versionCode !== 'string' ||
    !/^\d+$/.test(versionCode)
  ) {
    return null;
  }
  return `${versionName} (${versionCode})`;
}

export async function getInstalledAppVersion(): Promise<string | null> {
  try {
    return formatAppVersion(await NativeModules.AppMetadata?.getInfo?.());
  } catch {
    return null;
  }
}
