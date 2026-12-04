import type { MatchSnapshot, StudentPoseState } from '@kot/shared';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThrowControlDock, TopHudBar } from '../features/hud';
import * as socketClient from '../services/socket/socketClient';
import { useGameStore } from '../stores/gameStore';
import { useUiStore } from '../stores/uiStore';

function makeMatch(poseState: StudentPoseState, rageActive = false): MatchSnapshot {
  return {
    roomCode: 'KOT42',
    roundNumber: 2,
    targetScore: 10,
    rageActive,
    serverNowMs: 5000,
    projectiles: [],
    teacher: {
      state: 'WRITING',
      stateStartedAtMs: 4000,
      stateEndsAtMs: null,
      rageActive,
      bubbleKey: null,
    },
    players: [
      {
        id: 'p1',
        name: 'Shakib',
        isHost: true,
        isBot: false,
        connected: true,
        seatIndex: 0,
        row: 3,
        xNorm: 0.5,
        score: rageActive ? 7 : 2,
        poseState,
        nextItemId: 'egg',
        chargeStartedAtMs: null,
        requiredChargeMs: 2200,
        followThroughEndsAtMs: null,
        throwsLanded: 1,
        rareHits: 1,
        caughtCount: 0,
      },
    ],
  };
}

describe('UI-02 Throw Input & HUD', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useUiStore.setState({ lang: 'en', audioMuted: true });
    useGameStore.getState().setIdentity('p1', 'tok1');
    useGameStore.getState().setMatch(makeMatch('IDLE'));
  });

  afterEach(() => {
    cleanup();
  });

  it('emits chargeStart on pointerDown/Space and chargeCancel on release or window blur', () => {
    const startSpy = vi.spyOn(socketClient, 'emitChargeStart').mockImplementation(() => {});
    const cancelSpy = vi.spyOn(socketClient, 'emitChargeCancel').mockImplementation(() => {});

    render(<ThrowControlDock />);
    const btn = screen.getByRole('button', { name: 'HOLD TO THROW' });

    fireEvent.pointerDown(btn);
    expect(startSpy).toHaveBeenCalledTimes(1);

    fireEvent.pointerUp(btn);
    expect(cancelSpy).toHaveBeenCalledTimes(1);

    // Space key ignores key-repeat and cancels on window.blur
    fireEvent.keyDown(window, { code: 'Space', repeat: false });
    fireEvent.keyDown(window, { code: 'Space', repeat: true });
    expect(startSpy).toHaveBeenCalledTimes(2);

    fireEvent(window, new Event('blur'));
    expect(cancelSpy).toHaveBeenCalledTimes(2);
  });

  it('locks Throw button when local student is CAUGHT', () => {
    useGameStore.getState().setMatch(makeMatch('CAUGHT'));
    render(<ThrowControlDock />);

    const btn = screen.getByRole('button', { name: 'Caught! Wait for next round' }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
  });

  it('displays Round, Goal, Teacher state, Rage Mode badge, and Fullscreen toggle in TopHudBar', () => {
    const requestFsSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(document.documentElement, 'requestFullscreen', {
      configurable: true,
      value: requestFsSpy,
    });

    useGameStore.getState().setMatch(makeMatch('IDLE', true));
    render(<TopHudBar />);

    expect(screen.getByText('Round 2')).toBeDefined();
    expect(screen.getByText('Goal: 10')).toBeDefined();
    expect(screen.getByText('WRITING (SAFE)')).toBeDefined();
    expect(screen.getByText('RAGE MODE')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Enter Fullscreen' }));
    expect(requestFsSpy).toHaveBeenCalledTimes(1);
  });
});
