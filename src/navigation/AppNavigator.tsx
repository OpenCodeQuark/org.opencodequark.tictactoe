import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, BackHandler } from 'react-native';
import {
  RootScreen,
  GameMode,
  GameSetupParams,
  PlayerSymbol,
} from '../engine/gameTypes';
import { useTheme } from '../theme/ThemeContext';
import { SplashScreen } from '../screens/SplashScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { GameSetupScreen } from '../screens/GameSetupScreen';
import { GameScreen } from '../screens/GameScreen';
import { GameHistoryScreen } from '../screens/GameHistoryScreen';
import { StatisticsScreen } from '../screens/StatisticsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { useGameStats } from '../hooks/useGameStats';
import { useGameHistory } from '../hooks/useGameHistory';
import { useSettings } from '../hooks/useSettings';

export const AppNavigator: React.FC<{
  preferences: ReturnType<typeof useSettings>;
}> = ({ preferences }) => {
  const { colors } = useTheme();
  const [currentScreen, setCurrentScreen] = useState<RootScreen>('Splash');
  const [setupMode, setSetupMode] = useState<GameMode>('pvp');
  const [activeGameParams, setActiveGameParams] =
    useState<GameSetupParams | null>(null);

  const {
    stats,
    loaded: statsLoaded,
    recordGameResult,
    resetStats,
  } = useGameStats();
  const {
    history,
    loaded: historyLoaded,
    addHistoryItem,
    clearHistory,
  } = useGameHistory();
  const { settings, updateSetting } = preferences;

  // Hardware Back Button Handler
  useEffect(() => {
    if (currentScreen === 'Game') return;
    const onBackPress = () => {
      if (currentScreen === 'Home' || currentScreen === 'Splash') {
        return false; // Exit app
      }
      setCurrentScreen('Home');
      return true;
    };

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );
    return () => subscription.remove();
  }, [currentScreen]);

  const handleSelectMode = useCallback((mode: GameMode) => {
    setSetupMode(mode);
    setCurrentScreen('GameSetup');
  }, []);

  const handleStartGame = useCallback(
    (params: GameSetupParams) => {
      setActiveGameParams(params);
      if (params.player1Name) updateSetting('player1Name', params.player1Name);
      if (params.mode === 'pvp' && params.player2Name)
        updateSetting('player2Name', params.player2Name);
      setCurrentScreen('Game');
    },
    [updateSetting],
  );

  const handleRecordHistory = useCallback(
    (winner: PlayerSymbol | 'draw', movesCount: number) => {
      if (!activeGameParams) return;

      const p1Name = activeGameParams.player1Name || 'Player 1';
      const p2Name =
        activeGameParams.player2Name ||
        (activeGameParams.mode === 'ai' ? 'AI' : 'Player 2');
      const p1Symbol = activeGameParams.player1Symbol || 'X';

      // Record to history list
      addHistoryItem({
        mode: activeGameParams.mode,
        playerXName: p1Symbol === 'X' ? p1Name : p2Name,
        playerOName: p1Symbol === 'O' ? p1Name : p2Name,
        winner,
        difficulty: activeGameParams.difficulty,
        totalMoves: movesCount,
      });

      // Record to stats overview
      recordGameResult(
        winner,
        activeGameParams.mode,
        activeGameParams.difficulty,
        p1Symbol,
      );
    },
    [activeGameParams, addHistoryItem, recordGameResult],
  );

  const finishSplash = useCallback(() => setCurrentScreen('Home'), []);
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {currentScreen === 'Splash' && statsLoaded && historyLoaded && (
        <SplashScreen onFinish={finishSplash} />
      )}

      {currentScreen === 'Home' && (
        <HomeScreen
          stats={stats}
          playerName={settings.player1Name}
          onSelectMode={handleSelectMode}
          onOpenHistory={() => setCurrentScreen('History')}
          onOpenStats={() => setCurrentScreen('Statistics')}
          onOpenSettings={() => setCurrentScreen('Settings')}
        />
      )}

      {currentScreen === 'GameSetup' && (
        <GameSetupScreen
          mode={setupMode}
          defaultPlayer1Name={settings.player1Name}
          defaultPlayer2Name={settings.player2Name}
          onBack={() => setCurrentScreen('Home')}
          onStartGame={handleStartGame}
        />
      )}

      {currentScreen === 'Game' && activeGameParams && (
        <GameScreen
          params={activeGameParams}
          onExit={() => setCurrentScreen('Home')}
          onRecordHistory={handleRecordHistory}
        />
      )}

      {currentScreen === 'History' && (
        <GameHistoryScreen
          history={history}
          onBack={() => setCurrentScreen('Home')}
          onClearHistory={clearHistory}
        />
      )}

      {currentScreen === 'Statistics' && (
        <StatisticsScreen
          stats={stats}
          onBack={() => setCurrentScreen('Home')}
          onResetStats={resetStats}
        />
      )}

      {currentScreen === 'Settings' && (
        <SettingsScreen
          settings={settings}
          onUpdateSetting={updateSetting}
          onBack={() => setCurrentScreen('Home')}
          onResetStats={resetStats}
          onClearHistory={clearHistory}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
