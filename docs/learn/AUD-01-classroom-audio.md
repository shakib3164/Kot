# Learner Note — AUD-01: Procedural Web Audio Classroom SFX Engine

## 1. What Was Built
Implemented the zero-asset procedural Web Audio API sound engine in `client/src/audio/` (`audioContext.ts`, `synthVoices.ts`, `classroomAudio.ts`, `index.ts`), synthesizing the continuous `chalk_loop` (cutting off immediately on `TELEGRAPH`), pitch-rising `charge_hum`, `charge_cancel`, `throw_whoosh`, item-specific impacts, `caught_sting`, and school bell chimes—with `0 KB` audio file downloads.

## 2. Key Design & Engineering Decisions
- **Click-Free `15ms` Master Gain Ramp (`setTargetAtTime`):** Ramping `masterGain.gain` smoothly avoids audible speaker pops when toggling mute in Lobby or HUD.
- **Lazy Gesture Unlock + SSR Fallback:** `ensureAudioGraph` initializes `AudioContext` on first user interaction and returns `null` safely in headless/SSR environments without throwing.

## 3. Tricky Edge Cases & How We Solved Them
- **Immediate Chalk Cut on `TELEGRAPH`:** `ClassroomAudioController.syncTeacherState` invokes the `stopChalk()` closure synchronously the instant `state !== 'WRITING'`, giving players an unmistakable eyes-free audio cue before the teacher turns.
- **Mute Loop Cleanup:** Subscribing to `useUiStore` stops active `chalk_loop` and `charge_hum` oscillators immediately when `audioMuted` flips to `true`.

## 4. How Layers Connect
`client/src/audio/` imports only `@kot/shared` and `useUiStore` (zero React or `socket.io-client` imports), ready for `UI-01` and `UI-02` (`useClassroomAudioSync`).

## 5. Verification & Takeaway Rule
Verified `npm run check` (`typecheck`, `lint`, `42/42` Vitest tests including `classroomAudio.test.ts`, and `check:docs`) passes with `0` errors and `0` warnings. **Takeaway:** Procedural Web Audio synthesis delivers responsive gameplay audio cues at `0 KB` bandwidth cost on Render Free tier.
