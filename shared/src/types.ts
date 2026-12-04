export type LanguageCode = 'en' | 'bn';

export type TargetScore = 5 | 10 | 15 | 20;

export type TeacherDifficulty = 'chill' | 'normal' | 'strict';

export type RoomPhase = 'WAITING' | 'IN_MATCH' | 'MATCH_END';

export type TeacherState =
  | 'WRITING'
  | 'TELEGRAPH'
  | 'FAKEOUT'
  | 'WATCHING'
  | 'SCOLDING'
  | 'ROUND_END';

export type StudentPoseState = 'IDLE' | 'CHARGING' | 'THROWING' | 'CAUGHT';

export type ItemTier = 'common' | 'rare';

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

export type BenchRow = 1 | 2 | 3;

export interface RoomSettings {
  readonly targetScore: TargetScore;
  readonly rareItemsEnabled: boolean;
  readonly difficulty: TeacherDifficulty;
  readonly botsEnabled: boolean;
}

export interface SeatAssignment {
  readonly playerId: string;
  readonly seatIndex: number;
  readonly row: BenchRow;
  readonly xNorm: number;
}

export interface PlayerPublicState {
  readonly id: string;
  readonly name: string;
  readonly isHost: boolean;
  readonly isBot: boolean;
  readonly connected: boolean;
  readonly seatIndex: number;
  readonly row: BenchRow;
  readonly xNorm: number;
  readonly score: number;
  readonly poseState: StudentPoseState;
  readonly nextItemId: ItemId;
  readonly chargeStartedAtMs: number | null;
  readonly requiredChargeMs: number;
  readonly followThroughEndsAtMs: number | null;
  readonly throwsLanded: number;
  readonly rareHits: number;
  readonly caughtCount: number;
}

export interface ActiveProjectile {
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

export interface TeacherSnapshot {
  readonly state: TeacherState;
  readonly stateStartedAtMs: number;
  readonly stateEndsAtMs: number | null;
  readonly rageActive: boolean;
  readonly bubbleKey: string | null;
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
  readonly roundNumber: number;
  readonly targetScore: TargetScore;
  readonly teacher: TeacherSnapshot;
  readonly players: readonly PlayerPublicState[];
  readonly projectiles: readonly ActiveProjectile[];
  readonly rageActive: boolean;
  readonly serverNowMs: number;
}

export interface RoundThrowRecord {
  readonly playerId: string;
  readonly playerName: string;
  readonly itemId: ItemId;
  readonly tier: ItemTier;
  readonly pointsAwarded: 1 | 2;
}

export interface RoundCaughtRecord {
  readonly playerId: string;
  readonly playerName: string;
  readonly penaltyApplied: number;
  readonly newScore: number;
}

export interface StandingEntry {
  readonly playerId: string;
  readonly playerName: string;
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

export type MatchAwardKey =
  | 'award.topBackbencher'
  | 'award.mostScolded'
  | 'award.heavyArtillery'
  | 'award.sharpshooter';

export interface MatchAward {
  readonly key: MatchAwardKey;
  readonly playerId: string;
  readonly playerName: string;
  readonly value: number;
}

export interface PodiumEntry {
  readonly rank: 1 | 2 | 3;
  readonly playerId: string;
  readonly playerName: string;
  readonly isBot: boolean;
  readonly score: number;
  readonly throwsLanded: number;
}

export interface MatchSummaryPayload {
  readonly winnerId: string;
  readonly winnerName: string;
  readonly targetScore: TargetScore;
  readonly roundCount: number;
  readonly podium: readonly PodiumEntry[];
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
