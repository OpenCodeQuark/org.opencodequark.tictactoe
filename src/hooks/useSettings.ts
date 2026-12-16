import { useState, useEffect, useCallback, useRef } from 'react';
import { GameSettings } from '../engine/gameTypes';
import { storageService, STORAGE_KEYS } from '../services/storageService';
import { hapticsService } from '../services/hapticsService';
import { soundService } from '../services/soundService';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
  animationsEnabled: true,
  theme: 'system',
  player1Name: '',
  player2Name: '',
};

export function normalizeSettings(stored: unknown): GameSettings {
  const raw =
    stored && typeof stored === 'object'
      ? (stored as Record<string, unknown>)
      : {};
  return {
    soundEnabled:
      typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true,
    hapticsEnabled:
      typeof raw.hapticsEnabled === 'boolean' ? raw.hapticsEnabled : true,
    animationsEnabled:
      typeof raw.animationsEnabled === 'boolean' ? raw.animationsEnabled : true,
    theme:
      raw.theme === 'light' || raw.theme === 'system' || raw.theme === 'dark'
        ? raw.theme
        : raw.theme === 'cyber-midnight' || raw.theme === 'neon-pulse'
        ? 'dark'
        : 'system',
    player1Name:
      typeof raw.player1Name === 'string'
        ? raw.player1Name.trim().slice(0, 15)
        : '',
    player2Name:
      typeof raw.player2Name === 'string'
        ? raw.player2Name.trim().slice(0, 15)
        : '',
  };
}

export function useSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const latest = useRef(DEFAULT_SETTINGS);

  useEffect(() => {
    let mounted = true;
    storageService
      .getItem<unknown>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS)
      .then(stored => {
        if (!mounted) return;
        const next = normalizeSettings(stored);
        latest.current = next;
        setSettings(next);
        hapticsService.setEnabled(next.hapticsEnabled);
        soundService.setEnabled(next.soundEnabled);
        setLoaded(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const updateSetting = useCallback(
    <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
      const next = normalizeSettings({ ...latest.current, [key]: value });
      latest.current = next;
      setSettings(next);
      hapticsService.setEnabled(next.hapticsEnabled);
      soundService.setEnabled(next.soundEnabled);
      storageService.setItem(STORAGE_KEYS.SETTINGS, next);
    },
    [],
  );

  return { settings, loaded, updateSetting };
}
