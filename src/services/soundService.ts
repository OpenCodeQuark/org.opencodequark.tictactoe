import { NativeModules, Platform } from 'react-native';

export type SoundEffect =
  | 'move_x'
  | 'move_o'
  | 'win'
  | 'draw'
  | 'click'
  | 'restart';

class SoundService {
  private enabled = true;
  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }
  public isAvailable(): boolean {
    return (
      Platform.OS === 'android' &&
      typeof NativeModules.GameSound?.play === 'function'
    );
  }
  public isEnabled(): boolean {
    return this.enabled;
  }
  public play(effect: SoundEffect): void {
    if (!this.enabled || !this.isAvailable()) return;
    try {
      NativeModules.GameSound.play(effect);
    } catch {
      // Sound is optional; unsupported devices still play normally.
    }
  }
}
export const soundService = new SoundService();
