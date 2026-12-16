import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  ScrollView,
  Pressable,
  Linking,
  Alert,
} from 'react-native';
import { GameSettings } from '../engine/gameTypes';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import type { Palette } from '../theme/colors';
import { typography } from '../theme/typography';
import { ScreenHeader } from '../components/ScreenHeader';
import { ConfirmModal } from '../components/ConfirmModal';
import { hapticsService } from '../services/hapticsService';
import { soundService } from '../services/soundService';
import { getInstalledAppVersion } from '../services/appMetadata';

interface SettingsScreenProps {
  settings: GameSettings;
  onUpdateSetting: <K extends keyof GameSettings>(
    key: K,
    value: GameSettings[K],
  ) => void;
  onBack: () => void;
  onResetStats: () => void;
  onClearHistory: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSetting,
  onBack,
  onResetStats,
  onClearHistory,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [version, setVersion] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let active = true;
    getInstalledAppVersion().then(value => {
      if (active) setVersion(value);
    });
    return () => {
      active = false;
    };
  }, []);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);

  const handleToggleSound = (val: boolean) => {
    onUpdateSetting('soundEnabled', val);
    if (val) soundService.play('click');
  };

  const handleToggleHaptics = (val: boolean) => {
    onUpdateSetting('hapticsEnabled', val);
    if (val) hapticsService.trigger('medium');
  };

  const handleToggleAnimations = (val: boolean) => {
    onUpdateSetting('animationsEnabled', val);
    hapticsService.trigger('light');
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Settings" onBack={onBack} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Appearance</Text>
          <View style={styles.themeRow}>
            {(['system', 'light', 'dark'] as const).map(theme => (
              <Pressable
                key={theme}
                accessibilityRole="radio"
                accessibilityState={{ selected: settings.theme === theme }}
                onPress={() => onUpdateSetting('theme', theme)}
                style={[
                  styles.themeOption,
                  settings.theme === theme && styles.themeActive,
                ]}
              >
                <Text
                  style={[
                    styles.settingTitle,
                    settings.theme === theme && { color: colors.onAccent },
                  ]}
                >
                  {theme.charAt(0).toUpperCase() + theme.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        {/* Experience & Feedback */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Sound & feedback</Text>

          <View style={styles.settingsGroup}>
            {soundService.isAvailable() && (
              <>
                <View style={styles.settingRow}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingTitle}>Sound Effects</Text>
                    <Text style={styles.settingDesc}>
                      Play audio cues on moves and victories
                    </Text>
                  </View>
                  <Switch
                    accessibilityLabel="Sound effects"
                    value={settings.soundEnabled}
                    onValueChange={handleToggleSound}
                    trackColor={{
                      false: colors.cardBorder,
                      true: colors.primaryAccent,
                    }}
                    thumbColor={colors.primaryText}
                  />
                </View>

                <View style={styles.divider} />
              </>
            )}

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Haptic Feedback</Text>
                <Text style={styles.settingDesc}>
                  Vibrate on cell selection and game events
                </Text>
              </View>
              <Switch
                accessibilityLabel="Haptic feedback"
                value={settings.hapticsEnabled}
                onValueChange={handleToggleHaptics}
                trackColor={{
                  false: colors.cardBorder,
                  true: colors.primaryAccent,
                }}
                thumbColor={colors.primaryText}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Visual Animations</Text>
                <Text style={styles.settingDesc}>
                  Enable smooth symbols and winning effects
                </Text>
              </View>
              <Switch
                accessibilityLabel="Visual animations"
                value={settings.animationsEnabled}
                onValueChange={handleToggleAnimations}
                trackColor={{
                  false: colors.cardBorder,
                  true: colors.primaryAccent,
                }}
                thumbColor={colors.primaryText}
              />
            </View>
          </View>
        </View>

        {/* Data & Reset Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Data & storage</Text>

          <View style={styles.settingsGroup}>
            <Pressable
              onPress={() => {
                hapticsService.trigger('light');
                setShowResetModal(true);
              }}
              style={styles.actionRow}
            >
              <Text style={styles.actionTitle}>Reset All Statistics</Text>
              <Text style={styles.actionDanger}>Reset</Text>
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              onPress={() => {
                hapticsService.trigger('light');
                setShowClearModal(true);
              }}
              style={styles.actionRow}
            >
              <Text style={styles.actionTitle}>Clear Game History</Text>
              <Text style={styles.actionDanger}>Clear</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Players</Text>
          <View style={styles.settingsGroup}>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Player 1</Text>
              <Text style={styles.infoVal}>
                {settings.player1Name || 'Not set'}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Player 2</Text>
              <Text style={styles.infoVal}>
                {settings.player2Name || 'Not set'}
              </Text>
            </View>
            <View style={styles.divider} />
            <Pressable
              accessibilityRole="button"
              style={styles.actionRow}
              onPress={() => {
                onUpdateSetting('player1Name', '');
                onUpdateSetting('player2Name', '');
              }}
            >
              <Text style={styles.actionTitle}>Forget saved player names</Text>
              <Text style={styles.actionDanger}>Clear</Text>
            </Pressable>
          </View>
        </View>

        {/* About App */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>About</Text>
          <View style={styles.settingsGroup}>
            <View style={styles.appIdentity}>
              <View style={styles.appMark} accessible={false}>
                <Text style={styles.markX}>×</Text>
                <Text style={styles.markO}>○</Text>
              </View>
              <View style={styles.appIdentityText}>
                <Text style={styles.appName}>TicTacToe Neo</Text>
                <Text style={styles.settingDesc}>OpenCodeQuark</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>Installed version</Text>
              <Text style={styles.infoVal}>
                {version === undefined ? 'Loading…' : version ?? 'Unavailable'}
              </Text>
            </View>
            <View style={styles.divider} />
            <Pressable
              accessibilityRole="link"
              style={styles.actionRow}
              onPress={() => {
                Linking.openURL(
                  'https://github.com/OpenCodeQuark/org.opencodequark.tictactoe',
                ).catch(() =>
                  Alert.alert('Unable to open link', 'Please try again later.'),
                );
              }}
            >
              <Text style={styles.actionTitle}>Source and support</Text>
              <Text style={{ color: colors.primaryAccent }}>GitHub</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Confirmation Modals */}
      <ConfirmModal
        visible={showResetModal}
        title="Reset All Statistics?"
        message="This will permanently delete your win-loss ratios and streaks."
        confirmLabel="Reset"
        cancelLabel="Cancel"
        isDestructive={true}
        onConfirm={() => {
          setShowResetModal(false);
          onResetStats();
        }}
        onCancel={() => setShowResetModal(false)}
      />

      <ConfirmModal
        visible={showClearModal}
        title="Clear Game History?"
        message="This will delete your entire list of past played matches."
        confirmLabel="Clear"
        cancelLabel="Cancel"
        isDestructive={true}
        onConfirm={() => {
          setShowClearModal(false);
          onClearHistory();
        }}
        onCancel={() => setShowClearModal(false)}
      />
    </View>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      width: '100%',
      maxWidth: 680,
      alignSelf: 'center',
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 40,
    },
    section: {
      marginBottom: 24,
    },
    sectionHeader: {
      ...typography.h4,
      color: colors.primaryText,
      marginBottom: 10,
      fontSize: 16,
    },
    appIdentity: {
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    appMark: {
      width: 52,
      height: 52,
      borderRadius: 16,
      backgroundColor: '#17223A',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    markX: { color: '#48C9FF', fontSize: 30, fontWeight: '800' },
    markO: { color: '#FF79B8', fontSize: 26, fontWeight: '800' },
    appIdentityText: { flex: 1 },
    appName: { ...typography.h4, color: colors.primaryText },
    themeRow: { flexDirection: 'row', gap: 8 },
    themeOption: {
      flex: 1,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      backgroundColor: colors.cardBackground,
    },
    themeActive: {
      backgroundColor: colors.primaryAccent,
      borderColor: colors.primaryAccent,
    },
    settingsGroup: {
      backgroundColor: colors.cardBackground,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      overflow: 'hidden',
    },
    settingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 16,
    },
    settingInfo: {
      flex: 1,
      paddingRight: 16,
    },
    settingTitle: {
      ...typography.h4,
      fontSize: 15,
      color: colors.primaryText,
      marginBottom: 2,
    },
    settingDesc: {
      ...typography.bodySmall,
      color: colors.secondaryText,
      fontSize: 12,
    },
    divider: {
      height: 1,
      backgroundColor: colors.cardBorder,
      marginHorizontal: 16,
    },
    actionRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 16,
      paddingHorizontal: 16,
    },
    actionTitle: {
      ...typography.bodyMedium,
      flexShrink: 1,
      marginRight: 12,
      fontSize: 15,
      color: colors.primaryText,
      fontWeight: '600',
    },
    actionDanger: {
      ...typography.caption,
      fontSize: 12,
      color: colors.danger,
      fontWeight: '800',
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 16,
    },
    infoKey: {
      ...typography.bodyMedium,
      color: colors.secondaryText,
      fontSize: 14,
    },
    infoVal: {
      flexShrink: 1,
      textAlign: 'right',
      marginLeft: 14,
      ...typography.bodyMedium,
      color: colors.primaryText,
      fontWeight: '600',
      fontSize: 14,
    },
  });
