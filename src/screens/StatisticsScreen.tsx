import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { GameStats, DifficultyStats } from '../engine/gameTypes';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import type { Palette } from '../theme/colors';
import { typography } from '../theme/typography';
import { ScreenHeader } from '../components/ScreenHeader';
import { StatCard } from '../components/StatCard';
import { ConfirmModal } from '../components/ConfirmModal';
import { hapticsService } from '../services/hapticsService';

interface StatisticsScreenProps {
  stats: GameStats;
  onBack: () => void;
  onResetStats: () => void;
}

export const StatisticsScreen: React.FC<StatisticsScreenProps> = ({
  stats,
  onBack,
  onResetStats,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const renderDifficultyRow = (
    label: string,
    diffStats: DifficultyStats,
    color: string,
  ) => {
    const rate =
      diffStats.games > 0
        ? Math.round((diffStats.wins / diffStats.games) * 100)
        : 0;

    return (
      <View style={styles.diffCard}>
        <View style={styles.diffHeader}>
          <Text style={[styles.diffTitle, { color }]}>{label}</Text>
          <Text style={styles.diffGames}>{diffStats.games} Played</Text>
        </View>

        <View style={styles.diffStatsRow}>
          <View style={styles.diffStatCol}>
            <Text style={styles.diffStatVal}>{diffStats.wins}</Text>
            <Text style={styles.diffStatLabel}>WINS</Text>
          </View>
          <View style={styles.diffStatCol}>
            <Text style={styles.diffStatVal}>{diffStats.losses}</Text>
            <Text style={styles.diffStatLabel}>LOSSES</Text>
          </View>
          <View style={styles.diffStatCol}>
            <Text style={styles.diffStatVal}>{diffStats.draws}</Text>
            <Text style={styles.diffStatLabel}>DRAWS</Text>
          </View>
          <View style={styles.diffStatCol}>
            <Text style={[styles.diffStatVal, { color }]}>{rate}%</Text>
            <Text style={styles.diffStatLabel}>WIN RATE</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Statistics"
        onBack={onBack}
        rightAction={
          stats.totalGames > 0 ? (
            <Pressable
              onPress={() => {
                hapticsService.trigger('light');
                setShowResetModal(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="Reset statistics"
              style={styles.resetBtn}
            >
              <Text style={styles.resetBtnText}>RESET</Text>
            </Pressable>
          ) : null
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Primary Highlights */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Overview</Text>
          <View style={styles.statGrid}>
            <StatCard
              label="TOTAL GAMES"
              value={stats.totalGames}
              accentColor={colors.primaryAccent}
            />
            <View style={styles.horizontalGap} />
            <StatCard
              label="WIN RATE"
              value={`${stats.winRate}%`}
              accentColor={colors.secondaryAccent}
            />
          </View>

          {stats.totalGames > 0 && (
            <View
              accessible
              accessibilityLabel={`${stats.wins} wins, ${stats.losses} losses, ${stats.draws} draws`}
              style={styles.outcomesTrack}
            >
              {[
                { value: stats.wins, color: colors.success },
                { value: stats.losses, color: colors.danger },
                { value: stats.draws, color: colors.warning },
              ]
                .filter(item => item.value > 0)
                .map(item => (
                  <View
                    key={item.color}
                    style={{ flex: item.value, backgroundColor: item.color }}
                  />
                ))}
            </View>
          )}
          {stats.totalGames === 0 && (
            <Text style={styles.emptyText}>
              Play a game to start tracking your results.
            </Text>
          )}
          <View style={[styles.statGrid, styles.rowGap]}>
            <StatCard
              label="WINS"
              value={stats.wins}
              accentColor={colors.success}
            />
            <View style={styles.horizontalGap} />
            <StatCard
              label="LOSSES"
              value={stats.losses}
              accentColor={colors.danger}
            />
            <View style={styles.horizontalGap} />
            <StatCard
              label="DRAWS"
              value={stats.draws}
              accentColor={colors.warning}
            />
          </View>
        </View>

        {/* Streaks */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Streaks</Text>
          <View style={styles.statGrid}>
            <StatCard
              label="CURRENT STREAK"
              value={stats.currentStreak}
              subValue="wins"
              accentColor={colors.primaryAccent}
            />
            <View style={styles.horizontalGap} />
            <StatCard
              label="BEST STREAK"
              value={stats.bestStreak}
              subValue="wins"
              accentColor={colors.warning}
            />
          </View>
        </View>

        {/* Modes Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Game modes</Text>
          <View style={styles.statGrid}>
            <StatCard
              label="VS FRIENDS (PVP)"
              value={stats.pvpGames}
              subValue="matches"
              accentColor={colors.primaryAccent}
            />
            <View style={styles.horizontalGap} />
            <StatCard
              label="VS AI (BOT)"
              value={stats.aiGames}
              subValue="matches"
              accentColor={colors.secondaryAccent}
            />
          </View>
        </View>

        {/* AI Difficulty Performance */}
        <View style={styles.section}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showDetails }}
            onPress={() => setShowDetails(value => !value)}
            style={styles.detailsButton}
          >
            <Text style={styles.sectionHeader}>AI difficulty breakdown</Text>
            <Text style={styles.detailsToggle}>
              {showDetails ? 'Hide −' : 'Show +'}
            </Text>
          </Pressable>
          {showDetails && (
            <>
              {renderDifficultyRow(
                'EASY DIFFICULTY',
                stats.easyStats,
                colors.success,
              )}
              <View style={styles.verticalGap} />
              {renderDifficultyRow(
                'MEDIUM DIFFICULTY',
                stats.mediumStats,
                colors.warning,
              )}
              <View style={styles.verticalGap} />
              {renderDifficultyRow(
                'HARD (UNBEATABLE)',
                stats.hardStats,
                colors.danger,
              )}
            </>
          )}
        </View>
      </ScrollView>

      {/* Reset Confirmation Modal */}
      <ConfirmModal
        visible={showResetModal}
        title="Reset All Statistics?"
        message="This will reset all your win counts, loss records, and streaks back to zero. This cannot be undone."
        confirmLabel="Reset Stats"
        cancelLabel="Cancel"
        isDestructive={true}
        onConfirm={() => {
          setShowResetModal(false);
          onResetStats();
        }}
        onCancel={() => setShowResetModal(false)}
      />
    </View>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    horizontalGap: { width: 10 },
    verticalGap: { height: 10 },
    rowGap: { marginTop: 10 },
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    resetBtn: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 8,
      borderRadius: 8,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.danger,
    },
    resetBtnText: {
      ...typography.caption,
      fontSize: 10,
      color: colors.danger,
      fontWeight: '800',
    },
    scrollContent: {
      width: '100%',
      maxWidth: 680,
      alignSelf: 'center',
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 36,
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
    outcomesTrack: {
      height: 10,
      borderRadius: 5,
      marginTop: 12,
      flexDirection: 'row',
      overflow: 'hidden',
      gap: 2,
    },
    emptyText: {
      ...typography.bodySmall,
      color: colors.secondaryText,
      marginTop: 12,
    },
    detailsButton: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      minHeight: 48,
      gap: 8,
    },
    detailsToggle: { ...typography.bodyMedium, color: colors.primaryAccent },
    statGrid: {
      flexDirection: 'row',
    },
    diffCard: {
      backgroundColor: colors.cardBackground,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    diffHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    diffTitle: {
      ...typography.caption,
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 0.5,
    },
    diffGames: {
      ...typography.caption,
      color: colors.secondaryText,
      fontSize: 10,
    },
    diffStatsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    diffStatCol: {
      alignItems: 'center',
      flex: 1,
    },
    diffStatVal: {
      ...typography.h4,
      fontSize: 16,
      color: colors.primaryText,
      marginBottom: 2,
    },
    diffStatLabel: {
      ...typography.caption,
      color: colors.mutedText,
      fontSize: 9,
    },
  });
