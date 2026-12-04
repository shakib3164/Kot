import type {
  ErrorCode,
  ItemId,
  ItemTier,
  Language,
  MatchSnapshot,
  MatchSummaryPayload,
  RoomSettings,
  RoomSnapshot,
  RoundSummaryPayload,
  SeatRow,
  TeacherState,
} from './types.js';

export interface RoomActionAck {
  readonly ok: boolean;
  readonly roomCode?: string;
  readonly playerId?: string;
  readonly sessionToken?: string;
  readonly serverNowMs?: number;
  readonly error?: ErrorCode;
}

export interface SimpleActionAck {
  readonly ok: boolean;
  readonly error?: ErrorCode;
}

export interface ClockPingAck {
  readonly clientSentMs: number;
  readonly serverNowMs: number;
}

export interface RoomCreatePayload {
  readonly playerName: string;
  readonly lang: Language;
  readonly settings?: Partial<RoomSettings>;
}

export interface RoomJoinPayload {
  readonly roomCode: string;
  readonly playerName: string;
  readonly lang: Language;
  readonly sessionToken?: string;
}

export interface ThrowTimingPayload {
  readonly clientSentMs: number;
}

export interface ClockPingPayload {
  readonly clientSentMs: number;
}

export interface TeacherStateChangedPayload {
  readonly state: TeacherState;
  readonly prevState: TeacherState;
  readonly stateStartedAtMs: number;
  readonly stateEndsAtMs: number | null;
  readonly rageActive: boolean;
  readonly bubbleKey: string | null;
}

export interface ThrowLaunchedPayload {
  readonly projectileId: string;
  readonly throwerId: string;
  readonly seatIndex: number;
  readonly row: SeatRow;
  readonly xNorm: number;
  readonly itemId: ItemId;
  readonly tier: ItemTier;
  readonly launchedAtMs: number;
  readonly impactAtMs: number;
}

export interface ThrowImpactPayload {
  readonly projectileId: string;
  readonly throwerId: string;
  readonly itemId: ItemId;
  readonly pointsAwarded: 1 | 2;
  readonly newScore: number;
  readonly rageJustTriggered: boolean;
  readonly serverNowMs: number;
}

export interface PlayerCaughtPayload {
  readonly caughtPlayerIds: readonly string[];
  readonly penaltyPoints: 2;
  readonly updatedScores: Readonly<Record<string, number>>;
  readonly scoldBubbleKey: string;
  readonly serverNowMs: number;
}

export interface RoomErrorPayload {
  readonly code: ErrorCode;
  readonly messageKey: string;
}

export interface ClientToServerEvents {
  'room:create': (payload: RoomCreatePayload, ack?: (res: RoomActionAck) => void) => void;
  'room:join': (payload: RoomJoinPayload, ack?: (res: RoomActionAck) => void) => void;
  'room:leave': (payload: Record<string, never>) => void;
  'room:updateSettings': (payload: RoomSettings) => void;
  'room:startMatch': (
    payload: Record<string, never>,
    ack?: (res: SimpleActionAck) => void,
  ) => void;
  'throw:chargeStart': (payload: ThrowTimingPayload) => void;
  'throw:chargeCancel': (payload: ThrowTimingPayload) => void;
  'round:next': (payload: Record<string, never>) => void;
  'match:playAgain': (payload: Record<string, never>) => void;
  'clock:ping': (payload: ClockPingPayload, ack?: (res: ClockPingAck) => void) => void;
}

export interface ServerToClientEvents {
  'room:state': (payload: RoomSnapshot) => void;
  'match:snapshot': (payload: MatchSnapshot) => void;
  'teacher:stateChanged': (payload: TeacherStateChangedPayload) => void;
  'throw:launched': (payload: ThrowLaunchedPayload) => void;
  'throw:impact': (payload: ThrowImpactPayload) => void;
  'player:caught': (payload: PlayerCaughtPayload) => void;
  'round:ended': (payload: RoundSummaryPayload) => void;
  'match:ended': (payload: MatchSummaryPayload) => void;
  'room:error': (payload: RoomErrorPayload) => void;
}
