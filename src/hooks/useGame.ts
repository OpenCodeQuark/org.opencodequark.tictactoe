import { useState, useEffect, useCallback, useRef } from 'react';
import {
  BoardState,
  PlayerSymbol,
  GameStatus,
  WinInfo,
  GameSetupParams,
} from '../engine/gameTypes';
import {
  createInitialBoard,
  checkWinner,
  isBoardFull,
  isValidMove,
  getOpponentSymbol,
} from '../engine/gameLogic';
import { getAIMove } from '../engine/aiEngine';
import { hapticsService } from '../services/hapticsService';
import { soundService } from '../services/soundService';

interface MoveRecord {
  cellIndex: number;
  symbol: PlayerSymbol;
}
interface RoundState {
  board: BoardState;
  currentTurn: PlayerSymbol;
  status: GameStatus;
  winInfo: WinInfo | null;
  moves: MoveRecord[];
  scores: { player1: number; player2: number; draws: number };
}

const initialRound = (
  currentTurn: PlayerSymbol,
  scores = { player1: 0, player2: 0, draws: 0 },
): RoundState => ({
  board: createInitialBoard(),
  currentTurn,
  status: 'playing',
  winInfo: null,
  moves: [],
  scores,
});

export function useGame(
  params: GameSetupParams,
  onGameEnd?: (winner: PlayerSymbol | 'draw', totalMoves: number) => void,
) {
  const {
    mode,
    player1Name = 'Player 1',
    player2Name = mode === 'ai' ? 'AI Bot' : 'Player 2',
    player1Symbol = 'X',
    difficulty = 'medium',
    firstTurn = 'player1',
  } = params;
  const player2Symbol = getOpponentSymbol(player1Symbol);
  const getStartingSymbol = useCallback((): PlayerSymbol => {
    if (firstTurn === 'player1') return player1Symbol;
    if (firstTurn === 'player2') return player2Symbol;
    return Math.random() < 0.5 ? player1Symbol : player2Symbol;
  }, [firstTurn, player1Symbol, player2Symbol]);
  const [round, setRound] = useState(() => initialRound(getStartingSymbol()));
  const latest = useRef(round);
  const onEndRef = useRef(onGameEnd);
  useEffect(() => {
    onEndRef.current = onGameEnd;
  }, [onGameEnd]);

  const commit = useCallback((next: RoundState) => {
    // A second tap in the same render must see the first tap's board.
    latest.current = next;
    setRound(next);
  }, []);

  const applyMove = useCallback(
    (index: number, source: 'human' | 'ai') => {
      const previous = latest.current;
      const aiTurn = mode === 'ai' && previous.currentTurn === player2Symbol;
      if (
        previous.status !== 'playing' ||
        !isValidMove(previous.board, index) ||
        (source === 'ai') !== aiTurn
      )
        return;
      const symbol = previous.currentTurn;
      const board = [...previous.board];
      board[index] = symbol;
      const moves = [...previous.moves, { cellIndex: index, symbol }];
      const winInfo = checkWinner(board);
      const status = winInfo ? 'won' : isBoardFull(board) ? 'draw' : 'playing';
      const scores = { ...previous.scores };
      if (status === 'draw') scores.draws += 1;
      if (status === 'won')
        scores[symbol === player1Symbol ? 'player1' : 'player2'] += 1;

      commit({
        board,
        moves,
        status,
        winInfo,
        scores,
        currentTurn: status === 'playing' ? getOpponentSymbol(symbol) : symbol,
      });
      hapticsService.trigger('light');
      soundService.play(symbol === 'X' ? 'move_x' : 'move_o');
      if (status !== 'playing') {
        hapticsService.trigger(status === 'draw' ? 'warning' : 'success');
        soundService.play(status === 'draw' ? 'draw' : 'win');
        onEndRef.current?.(winInfo?.winner ?? 'draw', moves.length);
      }
    },
    [mode, player1Symbol, player2Symbol, commit],
  );

  const isAIThinking =
    mode === 'ai' &&
    round.status === 'playing' &&
    round.currentTurn === player2Symbol;
  useEffect(() => {
    if (!isAIThinking) return;
    const timer = setTimeout(() => {
      // Restart, undo or unmount invalidates an in-flight opponent turn.
      if (latest.current !== round) return;
      const move = getAIMove([...round.board], player2Symbol, difficulty);
      if (move !== -1) applyMove(move, 'ai');
    }, 350);
    return () => clearTimeout(timer);
  }, [round, isAIThinking, player2Symbol, difficulty, applyMove]);

  const makeMove = useCallback(
    (index: number) => applyMove(index, 'human'),
    [applyMove],
  );

  const undo = useCallback(() => {
    const previous = latest.current;
    if (previous.status !== 'playing' || previous.moves.length === 0) return;
    let index = previous.moves.length - 1;
    if (mode === 'ai') {
      while (index >= 0 && previous.moves[index].symbol !== player1Symbol)
        index--;
    }
    if (index < 0) return;
    const moves = previous.moves.slice(0, index);
    const board = createInitialBoard();
    moves.forEach(move => {
      board[move.cellIndex] = move.symbol;
    });
    commit({
      ...previous,
      board,
      moves,
      currentTurn: previous.moves[index].symbol,
    });
    hapticsService.trigger('medium');
  }, [mode, player1Symbol, commit]);

  const restart = useCallback(() => {
    commit(initialRound(getStartingSymbol(), latest.current.scores));
    hapticsService.trigger('medium');
    soundService.play('restart');
  }, [commit, getStartingSymbol]);

  const canUndo =
    round.status === 'playing' &&
    (mode === 'pvp'
      ? round.moves.length > 0
      : round.moves.some(move => move.symbol === player1Symbol));

  return {
    board: round.board,
    currentTurn: round.currentTurn,
    status: round.status,
    winInfo: round.winInfo,
    scores: round.scores,
    isAIThinking,
    canUndo,
    totalMoves: round.moves.length,
    makeMove,
    undo,
    restart,
    rematch: restart,
    player1: { name: player1Name, symbol: player1Symbol, isAI: false },
    player2: { name: player2Name, symbol: player2Symbol, isAI: mode === 'ai' },
  };
}
