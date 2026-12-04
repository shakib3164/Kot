import type { MatchSummaryPayload, RoomSnapshot, RoundSummaryPayload } from '@kot/shared';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MatchSummaryModal, RoundEndModal } from '../features/summary';
import * as socketClient from '../services/socket/socketClient';
import { useGameStore } from '../stores/gameStore';
import { useUiStore } from '../stores/uiStore';

function makeRoom(phase: RoomSnapshot['phase'], hostId = 'p1'): RoomSnapshot {
  return {
    roomCode: 'KOT42',
    phase,
    hostId,
    settings: { targetScore: 10, rareItemsEnabled: true, difficulty: 'normal', botCount: 0 },
    seats: [],
    players: [],
    serverNowMs: 1000,
  };
}

const ROUND_SUMMARY: RoundSummaryPayload = {
  roundNumber: 3,
  throwsLanded: [
    { playerId: 'p1', playerName: 'Shakib', itemId: 'egg', tier: 'rare', pointsAwarded: 2 },
  ],
  caughtPlayers: [
    { playerId: 'p2', playerName: 'Rafi', penaltyApplied: 1, newScore: 2 },
    { playerId: 'p3', playerName: 'Nadia', penaltyApplied: 0, newScore: 0 },
  ],
  pointsDeltaByPlayer: { p1: 2, p2: -1, p3: 0 },
  standings: [
    { playerId: 'p1', playerName: 'Shakib', isBot: false, score: 6, throwsLanded: 4, rareHits: 2, caughtCount: 0 },
    { playerId: 'p2', playerName: 'Rafi', isBot: false, score: 2, throwsLanded: 2, rareHits: 0, caughtCount: 1 },
    { playerId: 'p3', playerName: 'Nadia', isBot: false, score: 0, throwsLanded: 0, rareHits: 0, caughtCount: 1 },
  ],
  rageActive: false,
  autoAdvanceAtMs: Date.now() + 5000,
  serverNowMs: Date.now(),
};

const MATCH_SUMMARY: MatchSummaryPayload = {
  winnerId: 'p1',
  winnerName: 'Shakib',
  targetScore: 10,
  roundCount: 5,
  podium: [
    { rank: 1, playerId: 'p1', playerName: 'Shakib', isBot: false, score: 10, throwsLanded: 7 },
    { rank: 2, playerId: 'p2', playerName: 'Rafi', isBot: false, score: 6, throwsLanded: 5 },
    { rank: 3, playerId: 'p3', playerName: 'Nadia', isBot: false, score: 3, throwsLanded: 2 },
  ],
  awards: [
    { key: 'award.topBackbencher', playerId: 'p1', playerName: 'Shakib', value: 10 },
    { key: 'award.mostScolded', playerId: 'p2', playerName: 'Rafi', value: 3 },
    { key: 'award.heavyArtillery', playerId: 'p1', playerName: 'Shakib', value: 2 },
  ],
  standings: ROUND_SUMMARY.standings,
  serverNowMs: Date.now(),
};

describe('UI-03 RoundEndModal & MatchSummaryModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useUiStore.setState({ lang: 'en', audioMuted: true });
    useGameStore.getState().resetRoomState();
  });

  afterEach(() => {
    cleanup();
  });

  it('shows only current player point update (gained/lost/neutral) instead of all-player standings', () => {
    const nextSpy = vi.spyOn(socketClient, 'emitNextRound').mockImplementation(() => {});
    useGameStore.getState().setIdentity('p1', 'tok1');
    useGameStore.getState().setRoom(makeRoom('IN_MATCH', 'p1'));
    useGameStore.getState().setRoundSummary(ROUND_SUMMARY);

    const { rerender } = render(<RoundEndModal />);
    expect(screen.getByText('Round 3 Complete')).toBeDefined();
    expect(screen.queryByText('Caught & Scolded (-1 pt)')).toBeNull();
    expect(screen.queryByText('Throws Landed')).toBeNull();
    expect(screen.queryByText('Live Standings')).toBeNull();
    expect(screen.getByText('You gained +2 pts!')).toBeDefined();
    expect(screen.getByText('Total: 6 pts')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Next Round Now' }));
    expect(nextSpy).toHaveBeenCalledTimes(1);

    // Guest view (p2) hides Next Round Now and highlights lost point
    act(() => {
      useGameStore.getState().setIdentity('p2', 'tok2');
    });
    rerender(<RoundEndModal />);
    expect(screen.queryByRole('button', { name: 'Next Round Now' })).toBeNull();
    expect(screen.getByText('You lost 1 pts!')).toBeDefined();
    expect(screen.getByText('Total: 2 pts')).toBeDefined();
    expect(screen.queryByText('Total: 6 pts')).toBeNull();

    // Neutral view (p3) shows no point change
    act(() => {
      useGameStore.getState().setIdentity('p3', 'tok3');
    });
    rerender(<RoundEndModal />);
    expect(screen.getByText('No point change this round')).toBeDefined();
    expect(screen.getByText('Total: 0 pts')).toBeDefined();
  });

  it('renders podium, Bangla awards, and Host Play Again in MatchSummaryModal', () => {
    const playAgainSpy = vi.spyOn(socketClient, 'emitPlayAgain').mockImplementation(() => {});
    useUiStore.setState({ lang: 'bn' });
    useGameStore.getState().setIdentity('p1', 'tok1');
    useGameStore.getState().setRoom(makeRoom('MATCH_END', 'p1'));
    useGameStore.getState().setMatchSummary(MATCH_SUMMARY);

    render(<MatchSummaryModal />);
    expect(screen.getByText('Shakib ক্লাসের সেরা ব্যাকবেঞ্চার!')).toBeDefined();
    expect(screen.getByText('সেরা ব্যাকবেঞ্চার')).toBeDefined();
    expect(screen.getByText('সবচেয়ে বেশি কট')).toBeDefined();
    expect(screen.getByText('ভারী গোলন্দাজ')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'আবার খেলো' }));
    expect(playAgainSpy).toHaveBeenCalledTimes(1);
  });
});
