import type {
  MatchSnapshot,
  MatchSummaryPayload,
  PlayerCaughtPayload,
  RoomSnapshot,
  RoundSummaryPayload,
  TeacherStateChangedPayload,
  ThrowImpactPayload,
  ThrowLaunchedPayload,
} from '@kot/shared';
import { create } from 'zustand';

export interface GameStoreState {
  connected: boolean;
  connecting: boolean;
  playerId: string | null;
  sessionToken: string | null;
  room: RoomSnapshot | null;
  match: MatchSnapshot | null;
  roundSummary: RoundSummaryPayload | null;
  matchSummary: MatchSummaryPayload | null;
  lastTeacherChange: TeacherStateChangedPayload | null;
  lastLaunch: ThrowLaunchedPayload | null;
  lastImpact: ThrowImpactPayload | null;
  lastCatch: PlayerCaughtPayload | null;
  clockOffsetMs: number;
  lastErrorKey: string | null;

  setConnectionState: (connected: boolean, connecting: boolean) => void;
  setIdentity: (playerId: string | null, sessionToken: string | null) => void;
  setRoom: (room: RoomSnapshot | null) => void;
  setMatch: (match: MatchSnapshot | null) => void;
  setTeacherChange: (payload: TeacherStateChangedPayload) => void;
  setLastLaunch: (payload: ThrowLaunchedPayload) => void;
  setLastImpact: (payload: ThrowImpactPayload) => void;
  setLastCatch: (payload: PlayerCaughtPayload) => void;
  setRoundSummary: (summary: RoundSummaryPayload | null) => void;
  setMatchSummary: (summary: MatchSummaryPayload | null) => void;
  setClockOffsetMs: (offsetMs: number) => void;
  setErrorKey: (errorKey: string | null) => void;
  resetRoomState: () => void;
  getEstimatedServerNowMs: () => number;
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  connected: false,
  connecting: false,
  playerId: null,
  sessionToken: null,
  room: null,
  match: null,
  roundSummary: null,
  matchSummary: null,
  lastTeacherChange: null,
  lastLaunch: null,
  lastImpact: null,
  lastCatch: null,
  clockOffsetMs: 0,
  lastErrorKey: null,

  setConnectionState: (connected, connecting) => set({ connected, connecting }),

  setIdentity: (playerId, sessionToken) => set({ playerId, sessionToken }),

  setRoom: (room) =>
    set((prev) => ({
      room,
      match: room?.phase === 'WAITING' ? null : prev.match,
      roundSummary: room?.phase === 'WAITING' ? null : prev.roundSummary,
      matchSummary: room?.phase === 'WAITING' ? null : prev.matchSummary,
    })),

  setMatch: (match) =>
    set((prev) => ({
      match,
      roundSummary: match?.teacher.state === 'WRITING' ? null : prev.roundSummary,
    })),

  setTeacherChange: (payload) =>
    set((prev) => ({
      lastTeacherChange: payload,
      match: prev.match
        ? {
            ...prev.match,
            rageActive: payload.rageActive,
            teacher: {
              state: payload.state,
              stateStartedAtMs: payload.stateStartedAtMs,
              stateEndsAtMs: payload.stateEndsAtMs,
              rageActive: payload.rageActive,
              bubbleKey: payload.bubbleKey,
            },
          }
        : null,
    })),

  setLastLaunch: (payload) => set({ lastLaunch: payload }),

  setLastImpact: (payload) => set({ lastImpact: payload }),

  setLastCatch: (payload) => set({ lastCatch: payload }),

  setRoundSummary: (roundSummary) => set({ roundSummary }),

  setMatchSummary: (matchSummary) => set({ matchSummary }),

  setClockOffsetMs: (clockOffsetMs) => set({ clockOffsetMs }),

  setErrorKey: (lastErrorKey) => set({ lastErrorKey }),

  resetRoomState: () =>
    set({
      playerId: null,
      sessionToken: null,
      room: null,
      match: null,
      roundSummary: null,
      matchSummary: null,
      lastTeacherChange: null,
      lastLaunch: null,
      lastImpact: null,
      lastCatch: null,
      lastErrorKey: null,
    }),

  getEstimatedServerNowMs: () => Date.now() + get().clockOffsetMs,
}));
