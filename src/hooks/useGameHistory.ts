import { useState, useEffect, useCallback } from 'react';
import { GameHistoryItem } from '../engine/gameTypes';
import { storageService, STORAGE_KEYS } from '../services/storageService';

const MAX_HISTORY_ITEMS = 50;

export function useGameHistory() {
  const [history, setHistory] = useState<GameHistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function loadHistory() {
      const stored = await storageService.getItem<GameHistoryItem[]>(
        STORAGE_KEYS.HISTORY,
        [],
      );
      setHistory(stored);
      setLoaded(true);
    }
    loadHistory();
  }, []);

  useEffect(() => {
    if (loaded) storageService.setItem(STORAGE_KEYS.HISTORY, history);
  }, [loaded, history]);

  const addHistoryItem = useCallback(
    async (
      item: Omit<GameHistoryItem, 'id' | 'timestamp' | 'dateFormatted'>,
    ) => {
      const now = new Date();
      const formattedDate = now.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const newItem: GameHistoryItem = {
        ...item,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        timestamp: Date.now(),
        dateFormatted: formattedDate,
      };

      setHistory(prev => {
        const next = [newItem, ...prev].slice(0, MAX_HISTORY_ITEMS);
        return next;
      });
    },
    [],
  );

  const clearHistory = useCallback(async () => {
    setHistory([]);
  }, []);

  const getFilteredHistory = useCallback(
    (filter: 'all' | 'pvp' | 'ai') => {
      if (filter === 'all') return history;
      return history.filter(item => item.mode === filter);
    },
    [history],
  );

  return {
    history,
    loaded,
    addHistoryItem,
    clearHistory,
    getFilteredHistory,
  };
}
