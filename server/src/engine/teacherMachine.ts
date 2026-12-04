import {
  DIFFICULTY_PRESETS,
  FAKEOUT_DURATION_MS,
  MAX_CONSECUTIVE_FAKEOUTS,
  ROUND_END_AUTO_MS,
  type TeacherDifficulty,
  type TeacherState,
} from '@kot/shared';
import { randomRangeMs, type RngFn } from './rng.js';

export interface InternalTeacherState {
  state: TeacherState;
  stateStartedAtMs: number;
  stateEndsAtMs: number;
  rageActive: boolean;
  bubbleKey: string | null;
  consecutiveFakeouts: number;
}

function getWindow(difficulty: TeacherDifficulty, rageActive: boolean) {
  const preset = DIFFICULTY_PRESETS[difficulty];
  return rageActive ? preset.rage : preset.normal;
}

export function createWritingState(
  nowMs: number,
  difficulty: TeacherDifficulty,
  rageActive: boolean,
  rng: RngFn,
  consecutiveFakeouts = 0,
): InternalTeacherState {
  const win = getWindow(difficulty, rageActive);
  const duration = randomRangeMs(win.writingMinMs, win.writingMaxMs, rng);
  return {
    state: 'WRITING',
    stateStartedAtMs: nowMs,
    stateEndsAtMs: nowMs + duration,
    rageActive,
    bubbleKey: null,
    consecutiveFakeouts,
  };
}

export interface TeacherStepResult {
  next: InternalTeacherState;
  changed: boolean;
  prevState: TeacherState;
  enteredWatching: boolean;
  enteredRoundEnd: boolean;
}

export function advanceTeacherState(
  teacher: InternalTeacherState,
  nowMs: number,
  difficulty: TeacherDifficulty,
  rng: RngFn,
): TeacherStepResult {
  if (nowMs < teacher.stateEndsAtMs) {
    return {
      next: teacher,
      changed: false,
      prevState: teacher.state,
      enteredWatching: false,
      enteredRoundEnd: false,
    };
  }

  const prevState = teacher.state;
  const win = getWindow(difficulty, teacher.rageActive);

  if (prevState === 'WRITING') {
    return {
      next: {
        ...teacher,
        state: 'TELEGRAPH',
        stateStartedAtMs: nowMs,
        stateEndsAtMs: nowMs + win.telegraphMs,
        bubbleKey: null,
      },
      changed: true,
      prevState,
      enteredWatching: false,
      enteredRoundEnd: false,
    };
  }

  if (prevState === 'TELEGRAPH') {
    const canFakeout = teacher.consecutiveFakeouts < MAX_CONSECUTIVE_FAKEOUTS;
    if (canFakeout && rng() < win.fakeoutChance) {
      const bubbleKey = rng() < 0.5 ? 'teacherBubbles.fakeout1' : 'teacherBubbles.fakeout2';
      return {
        next: {
          ...teacher,
          state: 'FAKEOUT',
          stateStartedAtMs: nowMs,
          stateEndsAtMs: nowMs + FAKEOUT_DURATION_MS,
          bubbleKey,
          consecutiveFakeouts: teacher.consecutiveFakeouts + 1,
        },
        changed: true,
        prevState,
        enteredWatching: false,
        enteredRoundEnd: false,
      };
    }

    const watchDuration = randomRangeMs(win.watchingMinMs, win.watchingMaxMs, rng);
    return {
      next: {
        ...teacher,
        state: 'WATCHING',
        stateStartedAtMs: nowMs,
        stateEndsAtMs: nowMs + watchDuration,
        bubbleKey: null,
        consecutiveFakeouts: 0,
      },
      changed: true,
      prevState,
      enteredWatching: true,
      enteredRoundEnd: false,
    };
  }

  if (prevState === 'FAKEOUT') {
    return {
      next: createWritingState(
        nowMs,
        difficulty,
        teacher.rageActive,
        rng,
        teacher.consecutiveFakeouts,
      ),
      changed: true,
      prevState,
      enteredWatching: false,
      enteredRoundEnd: false,
    };
  }

  if (prevState === 'WATCHING' || prevState === 'SCOLDING') {
    return {
      next: {
        ...teacher,
        state: 'ROUND_END',
        stateStartedAtMs: nowMs,
        stateEndsAtMs: nowMs + ROUND_END_AUTO_MS,
        bubbleKey: null,
      },
      changed: true,
      prevState,
      enteredWatching: false,
      enteredRoundEnd: true,
    };
  }

  return {
    next: teacher,
    changed: false,
    prevState,
    enteredWatching: false,
    enteredRoundEnd: false,
  };
}
