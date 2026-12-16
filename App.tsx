import React from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { useSettings } from './src/hooks/useSettings';

function AppContent({
  preferences,
}: {
  preferences: ReturnType<typeof useSettings>;
}) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {preferences.loaded && <AppNavigator preferences={preferences} />}
    </View>
  );
}

export default function App() {
  const preferences = useSettings();
  return (
    <SafeAreaProvider>
      <ThemeProvider settings={preferences.settings}>
        <AppContent preferences={preferences} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
const styles = StyleSheet.create({ container: { flex: 1 } });
