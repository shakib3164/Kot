import type { RoomSnapshot } from '@kot/shared';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { HowToPlayModal, TutorialModal } from '../features/tutorial';
import { LandingPage } from '../pages/LandingPage';
import { WaitingRoomPage } from '../pages/WaitingRoomPage';
import { useGameStore } from '../stores/gameStore';
import { useUiStore } from '../stores/uiStore';

function installMockLocalStorage() {
  const store = new Map<string, string>();
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => {
        store.set(key, val);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
      clear: () => {
        store.clear();
      },
    },
  });
}

function makeRoom(hostId: string, playerCount: number): RoomSnapshot {
  return {
    roomCode: 'KOT42',
    phase: 'WAITING',
    hostId,
    settings: {
      targetScore: 10,
      rareItemsEnabled: true,
      difficulty: 'normal',
      botsEnabled: false,
    },
    seats: [],
    players: Array.from({ length: playerCount }, (_, idx) => ({
      id: `p${idx + 1}`,
      name: `Student ${idx + 1}`,
      isHost: `p${idx + 1}` === hostId,
      isBot: false,
      connected: true,
      seatIndex: idx,
      row: 3,
      xNorm: 0.5,
      score: 0,
      poseState: 'IDLE',
      nextItemId: 'pen',
      chargeStartedAtMs: null,
      requiredChargeMs: 1800,
      followThroughEndsAtMs: null,
      throwsLanded: 0,
      rareHits: 0,
      caughtCount: 0,
    })),
    serverNowMs: 1000,
  };
}

describe('UI-01 Lobby, Waiting Room, Tutorial & Help', () => {
  beforeEach(() => {
    installMockLocalStorage();
    useUiStore.setState({
      lang: 'en',
      audioMuted: false,
      tutorialOpen: false,
      tutorialSeen: false,
      helpOpen: false,
      playerName: '',
    });
    useGameStore.getState().resetRoomState();
  });

  afterEach(() => {
    cleanup();
  });

  it('walks through TutorialModal 4 cards, toggles Bangla, and marks kot_tutorial_seen on skip', () => {
    useUiStore.setState({ tutorialOpen: true });
    render(<TutorialModal />);

    expect(screen.getByText('1 / 4')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('2 / 4')).toBeDefined();

    // Live Bangla switch
    fireEvent.click(screen.getByRole('button', { name: 'EN / বাংলা' }));
    expect(useUiStore.getState().lang).toBe('bn');

    // Skip saves kot_tutorial_seen
    fireEvent.click(screen.getByRole('button', { name: 'এড়িয়ে যাও' }));
    expect(useUiStore.getState().tutorialOpen).toBe(false);
    expect(window.localStorage.getItem('kot_tutorial_seen')).toBe('1');
  });

  it('renders HowToPlayModal with items and replays tutorial', () => {
    useUiStore.setState({ helpOpen: true });
    render(<HowToPlayModal />);

    expect(screen.getByText('Full Brick')).toBeDefined();
    expect(screen.getByText('Crumpled Paper Ball')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Replay Story Tutorial' }));
    expect(useUiStore.getState().helpOpen).toBe(false);
    expect(useUiStore.getState().tutorialOpen).toBe(true);
  });

  it('shows validation error on LandingPage when creating room without a name', () => {
    useGameStore.getState().setConnectionState(true, false);
    render(<LandingPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Create Room' }));
    expect(screen.getByRole('alert').textContent).toContain('Please enter a student name');
  });

  it('disables Host settings for guests and disables Start Class when < 2 players', () => {
    useGameStore.getState().setIdentity('p1', 'tok1');
    useGameStore.getState().setRoom(makeRoom('p1', 1));

    const { rerender } = render(<WaitingRoomPage />);
    const startBtn = screen.getByRole('button', { name: 'Start Class!' }) as HTMLButtonElement;
    expect(startBtn.disabled).toBe(true);

    // Switch to guest view (p2) with 2 players
    act(() => {
      useGameStore.getState().setIdentity('p2', 'tok2');
      useGameStore.getState().setRoom(makeRoom('p1', 2));
    });
    rerender(<WaitingRoomPage />);

    expect(screen.getByText('Host Only')).toBeDefined();
    expect(screen.getByText('Waiting for Host to start class...')).toBeDefined();
  });
});
