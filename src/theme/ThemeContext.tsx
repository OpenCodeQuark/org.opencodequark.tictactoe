import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';
import { colors, lightColors, Palette } from './colors';
import type { GameSettings } from '../engine/gameTypes';

const ThemeContext = createContext({
  colors,
  isDark: true,
  animationsEnabled: true,
});

export function ThemeProvider({
  settings,
  children,
}: React.PropsWithChildren<{ settings: GameSettings }>) {
  const scheme = useColorScheme();
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(value => {
        if (mounted) setReduceMotion(value);
      })
      .catch(() => {});
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );
    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);
  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' && scheme !== 'light');
  const value = useMemo(
    () => ({
      colors: isDark ? colors : lightColors,
      isDark,
      animationsEnabled: settings.animationsEnabled && !reduceMotion,
    }),
    [isDark, settings.animationsEnabled, reduceMotion],
  );
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

export function useThemedStyles<T>(factory: (palette: Palette) => T): T {
  const { colors: palette } = useTheme();
  return useMemo(() => factory(palette), [factory, palette]);
}
