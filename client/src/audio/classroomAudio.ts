import type { ItemId, TeacherState } from '@kot/shared';
import { useUiStore } from '../stores/uiStore';
import { ensureAudioGraph, setMasterMuted, type AudioGraph } from './audioContext';
import {
  playBellChime,
  playCaughtSting,
  playChargeCancel,
  playItemImpact,
  playTelegraphTick,
  playThrowWhoosh,
  startChalkLoop,
  startChargeHum,
} from './synthVoices';

export class ClassroomAudioController {
  private stopChalk: (() => void) | null = null;
  private stopCharge: (() => void) | null = null;
  private lastTeacherState: TeacherState | null = null;
  private unsubscribeMute: (() => void) | null = null;

  constructor() {
    this.unsubscribeMute = useUiStore.subscribe((state, prev) => {
      if (state.audioMuted !== prev.audioMuted) {
        setMasterMuted(state.audioMuted);
        if (state.audioMuted) {
          this.stopAllLoops();
        }
      }
    });
  }

  private getActiveGraph(): AudioGraph | null {
    const muted = useUiStore.getState().audioMuted;
    if (muted) return null;
    return ensureAudioGraph(false);
  }

  unlock(): void {
    const muted = useUiStore.getState().audioMuted;
    ensureAudioGraph(muted);
  }

  syncTeacherState(state: TeacherState | null): void {
    if (state === this.lastTeacherState) return;
    const prev = this.lastTeacherState;
    this.lastTeacherState = state;

    if (state !== 'WRITING' && this.stopChalk) {
      this.stopChalk();
      this.stopChalk = null;
    }

    const graph = this.getActiveGraph();
    if (!graph || !state) return;

    if (state === 'WRITING') {
      this.stopChalk = startChalkLoop(graph);
    } else if (state === 'TELEGRAPH' && prev === 'WRITING') {
      playTelegraphTick(graph);
    }
  }

  startChargeHum(durationMs: number): void {
    this.stopChargeHum(false);
    const graph = this.getActiveGraph();
    if (!graph) return;
    this.stopCharge = startChargeHum(graph, durationMs);
  }

  stopChargeHum(playCancelSfx: boolean): void {
    if (this.stopCharge) {
      this.stopCharge();
      this.stopCharge = null;
    }
    if (playCancelSfx) {
      const graph = this.getActiveGraph();
      if (graph) playChargeCancel(graph);
    }
  }

  playLaunch(): void {
    this.stopChargeHum(false);
    const graph = this.getActiveGraph();
    if (graph) playThrowWhoosh(graph);
  }

  playImpact(itemId: ItemId): void {
    const graph = this.getActiveGraph();
    if (graph) playItemImpact(graph, itemId);
  }

  playCaught(): void {
    this.stopChargeHum(false);
    const graph = this.getActiveGraph();
    if (graph) playCaughtSting(graph);
  }

  playRoundEnd(): void {
    this.syncTeacherState(null);
    const graph = this.getActiveGraph();
    if (graph) playBellChime(graph, [880, 1320]);
  }

  playMatchWin(): void {
    this.syncTeacherState(null);
    const graph = this.getActiveGraph();
    if (graph) playBellChime(graph, [523, 659, 784, 1046]);
  }

  stopAllLoops(): void {
    if (this.stopChalk) {
      this.stopChalk();
      this.stopChalk = null;
    }
    if (this.stopCharge) {
      this.stopCharge();
      this.stopCharge = null;
    }
  }

  dispose(): void {
    this.stopAllLoops();
    if (this.unsubscribeMute) {
      this.unsubscribeMute();
      this.unsubscribeMute = null;
    }
  }
}

export const classroomAudio = new ClassroomAudioController();
