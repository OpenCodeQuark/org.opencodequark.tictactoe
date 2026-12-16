import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  BackHandler,
} from 'react-native';
import { GameSetupParams, PlayerSymbol } from '../engine/gameTypes';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import type { Palette } from '../theme/colors';
import { typography } from '../theme/typography';
import { ScreenHeader } from '../components/ScreenHeader';
import { PlayerCard } from '../components/PlayerCard';
import { GameBoard } from '../components/GameBoard';
import { GameButton } from '../components/GameButton';
import { GameResultModal } from '../components/GameResultModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { useGame } from '../hooks/useGame';
import { hapticsService } from '../services/hapticsService';

interface GameScreenProps {
  params: GameSetupParams;
  onExit: () => void;
  onRecordHistory: (winner: PlayerSymbol | 'draw', movesCount: number) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  params,
  onExit,
  onRecordHistory,
}) => {
  const { colors, animationsEnabled } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);

  const {
    board,
    currentTurn,
    status,
    winInfo,
    scores,
    isAIThinking,
    canUndo,
    totalMoves,
    makeMove,
    undo,
    restart,
    rematch,
    player1,
    player2,
  } = useGame(params, onRecordHistory);

  useEffect(() => {
    setShowResultModal(false);
    if (status !== 'won' && status !== 'draw') return;
    const timer = setTimeout(
      () => setShowResultModal(true),
      animationsEnabled ? 650 : 0,
    );
    return () => clearTimeout(timer);
  }, [status, animationsEnabled]);

  const handleBackRequest = useCallback(() => {
    if (status === 'playing' && totalMoves > 0) {
      setShowExitModal(true);
    } else {
      onExit();
    }
  }, [status, totalMoves, onExit]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        handleBackRequest();
        return true;
      },
    );
    return () => subscription.remove();
  }, [handleBackRequest]);

  const handleRematchFromModal = () => {
    setShowResultModal(false);
    rematch();
  };

  const handleHomeFromModal = () => {
    setShowResultModal(false);
    onExit();
  };

  // Status message text
  let statusText = '';
  let statusColor = colors.secondaryText;

  if (status === 'playing') {
    if (params.mode === 'ai' && currentTurn === player2.symbol) {
      statusText = 'AI is calculating move...';
      statusColor = colors.secondaryAccent;
    } else {
      const activeName =
        currentTurn === player1.symbol ? player1.name : player2.name;
      statusText = `${activeName}'s Turn (${currentTurn})`;
      statusColor = currentTurn === 'X' ? colors.playerX : colors.playerO;
    }
  } else if (status === 'won') {
    const winnerName =
      winInfo?.winner === player1.symbol ? player1.name : player2.name;
    statusText = `${winnerName} Won!`;
    statusColor = winInfo?.winner === 'X' ? colors.playerX : colors.playerO;
  } else if (status === 'draw') {
    statusText = "It's a Draw!";
    statusColor = colors.warning;
  }

  const difficultyTag =
    params.mode === 'ai' ? params.difficulty?.toUpperCase() : 'PVP';

  return (
    <View style={styles.container}>
      {/* Header */}
      <ScreenHeader
        title={params.mode === 'ai' ? 'Vs Computer' : 'Friend Match'}
        subtitle={`MODE: ${difficultyTag}`}
        onBack={handleBackRequest}
        rightAction={
          <Pressable
            onPress={() => {
              hapticsService.trigger('medium');
              restart();
            }}
            style={styles.headerRestartBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.headerRestartText}>RESET</Text>
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        {/* Player Information Row */}
        <View style={styles.playersRow}>
          <PlayerCard
            name={player1.name}
            symbol={player1.symbol}
            score={scores.player1}
            isTurn={status === 'playing' && currentTurn === player1.symbol}
          />

          <View style={styles.vsBadge}>
            <Text style={styles.vsText}>VS</Text>
          </View>

          <PlayerCard
            name={player2.name}
            symbol={player2.symbol}
            score={scores.player2}
            isTurn={status === 'playing' && currentTurn === player2.symbol}
            isAI={player2.isAI}
            isThinking={isAIThinking}
          />
        </View>

        {/* Dynamic Status Banner */}
        <View style={styles.statusBanner} accessibilityLiveRegion="polite">
          <Text style={[styles.statusText, { color: statusColor }]}>
            {statusText}
          </Text>
        </View>

        {/* Central 3x3 Game Board */}
        <View style={styles.boardWrapper}>
          <GameBoard
            board={board}
            winInfo={winInfo}
            onCellPress={makeMove}
            disabled={status !== 'playing' || isAIThinking}
          />
        </View>

        {/* Bottom Game Action Controls */}
        <View style={styles.controlsSection}>
          <View style={styles.controlsRow}>
            <View style={styles.leftControl}>
              <GameButton
                title="Undo"
                variant="secondary"
                size="sm"
                disabled={!canUndo}
                onPress={undo}
              />
            </View>

            <View style={styles.middleControl}>
              <GameButton
                title="Restart"
                variant="outline"
                size="sm"
                onPress={restart}
              />
            </View>

            <View style={styles.rightControl}>
              <GameButton
                title="Exit"
                variant="ghost"
                size="sm"
                onPress={handleBackRequest}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Result Celebration Modal */}
      <GameResultModal
        visible={showResultModal && status !== 'playing'}
        winner={
          status === 'won'
            ? winInfo?.winner ?? null
            : status === 'draw'
            ? 'draw'
            : null
        }
        mode={params.mode}
        player1Name={player1.name}
        player2Name={player2.name}
        player1Symbol={player1.symbol}
        scores={scores}
        onRematch={handleRematchFromModal}
        onHome={handleHomeFromModal}
      />

      {/* Exit Match Confirmation Modal */}
      <ConfirmModal
        visible={showExitModal}
        title="Leave Match?"
        message="An active game is in progress. Are you sure you want to abandon this match?"
        confirmLabel="Leave"
        cancelLabel="Stay"
        isDestructive={true}
        onConfirm={() => {
          setShowExitModal(false);
          onExit();
        }}
        onCancel={() => setShowExitModal(false)}
      />
    </View>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    leftControl: { flex: 1, marginRight: 6 },
    middleControl: { flex: 1, marginHorizontal: 6 },
    rightControl: { flex: 1, marginLeft: 6 },
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      flexGrow: 1,
      gap: 12,
      width: '100%',
      maxWidth: 620,
      alignSelf: 'center',
      paddingHorizontal: 16,
      justifyContent: 'space-between',
      paddingBottom: 24,
    },
    headerRestartBtn: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.cardBorder,
    },
    headerRestartText: {
      ...typography.caption,
      fontSize: 10,
      color: colors.secondaryText,
      fontWeight: '800',
    },
    playersRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 12,
    },
    vsBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.cardBackgroundElevated,
      borderWidth: 1,
      borderColor: colors.cardBorderHighlight,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2,
      marginHorizontal: -4,
    },
    vsText: {
      ...typography.caption,
      fontSize: 9,
      color: colors.mutedText,
      fontWeight: '900',
    },
    statusBanner: {
      backgroundColor: colors.cardBackground,
      borderRadius: 12,
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 10,
    },
    statusText: {
      ...typography.h4,
      fontSize: 14,
      fontWeight: '700',
      letterSpacing: 0.3,
    },
    boardWrapper: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    controlsSection: {
      paddingTop: 8,
    },
    controlsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
  });
