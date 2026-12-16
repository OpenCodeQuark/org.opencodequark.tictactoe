import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { useGame } from '../src/hooks/useGame';
import type { GameSetupParams } from '../src/engine/gameTypes';
import { normalizeSettings, DEFAULT_SETTINGS } from '../src/hooks/useSettings';

function mountGame(params: GameSetupParams, onEnd = jest.fn()) {
  let current: ReturnType<typeof useGame>;
  let root: ReactTestRenderer.ReactTestRenderer;
  function Harness() {
    current = useGame(params, onEnd);
    return null;
  }
  act(() => {
    root = ReactTestRenderer.create(<Harness />);
  });
  return {
    get game() {
      return current;
    },
    onEnd,
    unmount: () => act(() => root.unmount()),
  };
}

describe('Round lifecycle regression coverage', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('rejects a rapid second tap on the same cell', () => {
    const view = mountGame({ mode: 'pvp' });
    act(() => {
      view.game.makeMove(0);
      view.game.makeMove(0);
      view.game.makeMove(1);
    });
    expect(view.game.board.slice(0, 2)).toEqual(['X', 'O']);
    expect(view.game.totalMoves).toBe(2);
    view.unmount();
  });

  it('cancels an AI move when the human undoes before the timer fires', () => {
    const view = mountGame({ mode: 'ai', difficulty: 'hard' });
    act(() => view.game.makeMove(0));
    expect(view.game.isAIThinking).toBe(true);
    act(() => view.game.undo());
    act(() => jest.advanceTimersByTime(1000));
    expect(view.game.totalMoves).toBe(0);
    expect(view.game.currentTurn).toBe('X');
    view.unmount();
  });

  it('preserves the AI opening move when undoing with the AI starting first', () => {
    const view = mountGame({
      mode: 'ai',
      firstTurn: 'player2',
      difficulty: 'hard',
    });
    act(() => jest.advanceTimersByTime(1000));
    expect(view.game.totalMoves).toBe(1);
    const opening = [...view.game.board];
    const cell = opening.findIndex(value => value === null);
    act(() => view.game.makeMove(cell));
    act(() => jest.advanceTimersByTime(1000));
    expect(view.game.totalMoves).toBe(3);
    act(() => view.game.undo());
    expect(view.game.board).toEqual(opening);
    expect(view.game.currentTurn).toBe('X');
    view.unmount();
  });

  it('invalidates pending AI work on restart', () => {
    const view = mountGame({ mode: 'ai', difficulty: 'medium' });
    act(() => view.game.makeMove(4));
    act(() => view.game.restart());
    act(() => jest.advanceTimersByTime(1000));
    expect(view.game.totalMoves).toBe(0);
    expect(view.game.isAIThinking).toBe(false);
    view.unmount();
  });

  it('records each completed round exactly once and forbids undoing a recorded win', () => {
    const view = mountGame({ mode: 'pvp', player1Symbol: 'O' });
    act(() => [0, 3, 1, 4, 2, 5].forEach(index => view.game.makeMove(index)));
    expect(view.onEnd).toHaveBeenCalledTimes(1);
    expect(view.onEnd).toHaveBeenCalledWith('O', 5);
    expect(view.game.scores.player1).toBe(1);
    act(() => view.game.undo());
    expect(view.game.status).toBe('won');
    expect(view.game.totalMoves).toBe(5);
    act(() => view.game.restart());
    expect(view.game.scores.player1).toBe(1);
    view.unmount();
  });
});

describe('Settings migration', () => {
  it('migrates legacy themes without losing stored preferences', () => {
    expect(
      normalizeSettings({ theme: 'cyber-midnight', soundEnabled: false }),
    ).toEqual({
      ...DEFAULT_SETTINGS,
      theme: 'dark',
      soundEnabled: false,
    });
  });
  it('repairs invalid data and trims player names', () => {
    expect(
      normalizeSettings({
        theme: 'invalid',
        animationsEnabled: null,
        player1Name: ' Alice ',
      }),
    ).toEqual({ ...DEFAULT_SETTINGS, player1Name: 'Alice' });
  });
});
