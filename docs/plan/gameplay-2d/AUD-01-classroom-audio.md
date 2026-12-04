# AUD-01 — Procedural Web Audio Classroom SFX Engine

- **ID:** `AUD-01`
- **Slug:** `AUD-01-classroom-audio`
- **Wave:** `4`
- **Domain:** `gameplay-2d`
- **Depends:** `FND-02`, `FND-03`
- **Requires Decisions:** `PD-05`
- **Status:** `[ ]`

---

## 1. Objective

Implement the zero-asset procedural Web Audio API sound synthesizer (`client/src/audio/`) delivering tactile audio cues—especially continuous chalk scribbling that cuts dead on `TELEGRAPH`, rising charge hum, item-specific impact sounds, and teacher scolding stings—with automatic browser gesture unlock and persistent mute synchronization (`PD-05`).

---

## 2. Files Owned

- `client/src/audio/audioContext.ts`
- `client/src/audio/synthVoices.ts`
- `client/src/audio/classroomAudio.ts`
- `client/src/audio/index.ts`
- `client/src/audio/__tests__/classroomAudio.test.ts`

---

## 3. Subtasks

- [ ] Implement `audioContext.ts` managing lazy `AudioContext` creation/resumption on first `pointerdown`/`keydown` event, master `GainNode` mute ramping (click-free `15ms` gain ramp), and graceful no-op fallback in headless/SSR test environments.
- [ ] Implement `synthVoices.ts` synthesizing all cues specified in `docs/RENDERING_AND_AUDIO.md` Section 4:
  - Continuous `chalk_loop` (bandpass noise + rhythmic scribble envelope, stopping **immediately** when teacher leaves `WRITING`!)
  - `telegraph_tick`, continuous pitch-rising `charge_hum` (`0% -> 100%`), `charge_cancel`, and `throw_whoosh`
  - Distinct impacts: `impact_common`, `impact_egg` (wet crack/splat), `impact_metal` (`brick_phone` / `geometry_box`), `impact_splash` (`water_balloon`), `impact_heavy` (`full_brick` / `shoe`)
  - `caught_sting` + teacher scold murmur, `round_end` school bell, and `match_win` fanfare
- [ ] Implement `classroomAudio.ts` subscribing cleanly to `uiStore.audioMuted` and exposing semantic methods (`syncTeacherState`, `startChargeHum`, `stopChargeHum`, `playLaunch`, `playImpact(itemId)`, `playCaught`, `playRoundEnd`, `playMatchWin`).
- [ ] Write Vitest unit tests with a lightweight `AudioContext` mock verifying chalk-loop start/stop on `WRITING -> TELEGRAPH`, charge hum cancellation, and mute gating.

---

## 4. Acceptance Criteria

- Zero `.mp3`/`.wav`/`.ogg` files added (`0 KB` audio asset bandwidth).
- Chalk scribbling stops cleanly the exact millisecond `TELEGRAPH` arrives, providing an unmistakable eyes-free audio cue.
- Mute toggle in Lobby or HUD silences/restores audio immediately and persists across reloads.
