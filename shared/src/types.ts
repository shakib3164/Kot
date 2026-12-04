import type { DIFFICULTY_OPTIONS, TARGET_SCORE_OPTIONS } from './constants.js';

export type Language = 'en' | 'bn';
export type TargetScore = (typeof TARGET_SCORE_OPTIONS)[number];
export type TeacherDifficulty = (typeof DIFFICULTY_OPTIONS)[number];

export type RoomPhase = 'WAITING' | 'IN_MATCH' | 'ROUND_END' | 'MATCH_END';
export type TeacherState = 'WRITING' | 'TELEGRAPH' | 'FAKEOUT' | 'WATCHING' | 'SCOLDING';
export type StudentState = 'IDLE' | 'CHARGING' | 'THROWING' | 'CAUGHT';
export type SeatRow = 1 | 2 | 3;

export type CommonItemId =
  | 'pen'
  | 'pencil'
  | 'eraser'
  | 'sharpener'
  | 'ruler'
  | 'chalk_piece'
  | 'paper_ball'
  | 'water_bottle'
  | 'rock';

export type RareItemId =
  | 'egg'
  | 'brick_phone'
  | 'calculator'
  | 'geometry_box'
  | 'brick_chunk'
  | 'full_brick'
  | 'water_balloon'
  | 'shoe';

export type ItemId = CommonItemId | RareItemId;
export type ItemTier = 'common' | 'rare';

export interface ItemDefinition {
  readonly id: ItemId;
  readonly tier: ItemTier;
  readonly points: 1 | 2;
  readonly chargeMs: 1800 | 2200;
  readonly audioProfile: 'common' | 'egg' | 'metal' | 'splash' | 'heavy';
}

export interface RoomSettings {
  readonly targetScore: TargetScore;
  readonly rareItemsEnabled: boolean;
  readonly difficulty: TeacherDifficulty;
  readonly botsEnabled: boolean;
}

export interface SeatAssignment {
  readonly playerId: string;
  readonly seatIndex: number;
  readonly row: SeatRow;
  readonly xNorm: number;
}

export interface PlayerPublicState {
  readonly id: string;
  readonly name: string;
  readonly isHost: boolean;
  readonly isBot: boolean;
  readonly connected: boolean;
  readonly seatIndex: number;
  readonly row: SeatRow;
  readonly xNorm: number;
  readonly score: number;
  readonly state: StudentState;
  readonly nextItemId: ItemId;
  readonly chargeStartedAtMs: number | null;
  readonly requiredChargeMs: number | null;
  readonly followThroughEndsAtMs: number | null;
  readonly throwsLanded: number;
  readonly rareHits: number;
  readonly caughtCount: number;
}

export interface TeacherPublicState {
  readonly state: TeacherState;
  readonly stateStartedAtMs: number;
  readonly stateEndsAtMs: number | null;
  readonly rageActive: boolean;
  readonly lastHitAtMs: number | null;
  readonly lastHitItemId: ItemId | null;
  readonly bubbleKey: string | null;
}

export interface ProjectileSnapshot {
  readonly projectileId: string;
  readonly throwerId: string;
  readonly seatIndex: number;
  readonly row: SeatRow;
  readonly xNorm: number;
  readonly itemId: ItemId;
  readonly tier: ItemTier;
  readonly launchedAtMs: number;
  readonly impactAtMs: number;
  readonly voided: boolean;
}

export interface RoomSnapshot {
  readonly roomCode: string;
  readonly phase: RoomPhase;
  readonly hostId: string;
  readonly settings: RoomSettings;
  readonly seats: readonly SeatAssignment[];
  readonly players: readonly PlayerPublicState[];
  readonly serverNowMs: number;
}

export interface MatchSnapshot {
  readonly roomCode: string;
  readonly phase: RoomPhase;
  readonly roundNumber: number;
  readonly targetScore: TargetScore;
  readonly teacher: TeacherPublicState;
  readonly players: readonly PlayerPublicState[];
  readonly projectiles: readonly ProjectileSnapshot[];
  readonly rageActive: boolean;
  readonly serverNowMs: number;
}

export interface RoundThrowRecord {
  readonly throwerId: string;
  readonly itemId: ItemId;
  readonly points: 1 | 2;
}

export interface RoundCaughtRecord {
  readonly playerId: string;
  readonly penaltyApplied: number;
  readonly newScore: number;
}

export interface StandingEntry {
  readonly playerId: string;
  readonly name: string;
  readonly isBot: boolean;
  readonly score: number;
  readonly throwsLanded: number;
  readonly rareHits: number;
  readonly caughtCount: number;
}

export interface RoundSummaryPayload {
  readonly roundNumber: number;
  readonly throwsLanded: readonly RoundThrowRecord[];
  readonly caughtPlayers: readonly RoundCaughtRecord[];
  readonly pointsDeltaByPlayer: Readonly<Record<string, number>>;
  readonly standings: readonly StandingEntry[];
  readonly rageActive: boolean;
  readonly autoAdvanceAtMs: number;
  readonly serverNowMs: number;
}

export type AwardId = 'topBackbencher' | 'mostScolded' | 'heavyArtillery' | 'sharpshooter';

export interface MatchAward {
  readonly awardId: AwardId;
  readonly playerId: string;
  readonly playerName: string;
  readonly value: number;
}

export interface MatchSummaryPayload {
  readonly winnerId: string;
  readonly targetScore: TargetScore;
  readonly roundCount: number;
  readonly podium: readonly StandingEntry[];
  readonly awards: readonly MatchAward[];
  readonly standings: readonly StandingEntry[];
  readonly serverNowMs: number;
}

export type ErrorCode =
  | 'INVALID_PAYLOAD'
  | 'ROOM_NOT_FOUND'
  | 'ROOM_FULL'
  | 'MATCH_ALREADY_STARTED'
  | 'NOT_HOST'
  | 'NOT_ENOUGH_PLAYERS'
  | 'INVALID_STATE';
