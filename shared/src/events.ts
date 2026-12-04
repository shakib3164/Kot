import type {
  BenchRow,
  ErrorCode,
  ItemId,
  ItemTier,
  LanguageCode,
  MatchSnapshot,
  MatchSummaryPayload,
  RoomSettings,
  RoomSnapshot,
  RoundSummaryPayload,
  TeacherState,
} from './types.js';

export type EmptyPayload = Record<string, never>;

export interface RoomCreatePayload {
  readonly playerName: string;
  readonly lang: LanguageCode;
  readonly settings?: Partial<RoomSettings>;
}

export interface RoomJoinPayload {
  readonly roomCode: string;
  readonly playerName: string;
  readonly lang: LanguageCode;
  readonly sessionToken?: string;
}

export interface RoomJoinAck {
  readonly ok: boolean;
  readonly roomCode?: string;
  readonly playerId?: string;
  readonly sessionToken?: string;
  readonly serverNowMs?: number;
  readonly error?: ErrorCode;
}

export interface SimpleAck {
  readonly ok: boolean;
  readonly error?: ErrorCode;
}

export interface ClientTimestampPayload {
  readonly clientSentMs: number;
}

export interface ClockPongPayload {
  readonly clientSentMs: number;
  readonly serverNowMs: number;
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
  readonly row: BenchRow;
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
  readonly penaltyPoints: 1;
  readonly updatedScores: Readonly<Record<string, number>>;
  readonly scoldBubbleKey: string;
  readonly serverNowMs: number;
}

export interface RoomErrorPayload {
  readonly code: ErrorCode;
  readonly messageKey: string;
}

export interface ClientToServerEvents {
  'room:create': (payload: RoomCreatePayload, ack: (res: RoomJoinAck) => void) => void;
  'room:join': (payload: RoomJoinPayload, ack: (res: RoomJoinAck) => void) => void;
  'room:leave': (payload: EmptyPayload) => void;
  'room:updateSettings': (payload: RoomSettings) => void;
  'room:startMatch': (payload: EmptyPayload, ack: (res: SimpleAck) => void) => void;
  'throw:chargeStart': (payload: ClientTimestampPayload) => void;
  'throw:chargeCancel': (payload: ClientTimestampPayload) => void;
  'round:next': (payload: EmptyPayload) => void;
  'match:playAgain': (payload: EmptyPayload) => void;
  'clock:ping': (payload: ClientTimestampPayload, ack: (res: ClockPongPayload) => void) => void;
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
