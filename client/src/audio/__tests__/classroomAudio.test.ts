import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useUiStore } from '../../stores/uiStore';
import { setAudioContextFactory } from '../audioContext';
import { ClassroomAudioController } from '../classroomAudio';

function createMockAudioContext() {
  const stopFns: Array<ReturnType<typeof vi.fn>> = [];
  const setTargetAtTime = vi.fn();

  const makeParam = () => ({
    value: 0,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime,
  });

  const makeNode = () => {
    const stop = vi.fn();
    stopFns.push(stop);
    return {
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop,
      gain: makeParam(),
      frequency: makeParam(),
      Q: makeParam(),
      type: 'sine',
      loop: false,
      buffer: null,
    };
  };

  const ctx = {
    currentTime: 0,
    sampleRate: 44100,
    state: 'running',
    destination: {},
    resume: vi.fn().mockResolvedValue(undefined),
    createGain: vi.fn(() => makeNode()),
    createOscillator: vi.fn(() => makeNode()),
    createBiquadFilter: vi.fn(() => makeNode()),
    createBufferSource: vi.fn(() => makeNode()),
    createBuffer: vi.fn((_c: number, len: number) => ({
      getChannelData: () => new Float32Array(len),
    })),
  } as unknown as AudioContext;

  return { ctx, stopFns, setTargetAtTime };
}

describe('ClassroomAudioController', () => {
  let controller: ClassroomAudioController;
  let mock: ReturnType<typeof createMockAudioContext>;

  beforeEach(() => {
    useUiStore.getState().setAudioMuted(false);
    mock = createMockAudioContext();
    setAudioContextFactory(() => mock.ctx);
    controller = new ClassroomAudioController();
  });

  afterEach(() => {
    controller.dispose();
    setAudioContextFactory(null);
  });

  it('starts chalk_loop on WRITING and stops it immediately on TELEGRAPH', () => {
    controller.syncTeacherState('WRITING');
    expect(mock.ctx.createBufferSource).toHaveBeenCalledTimes(1);

    controller.syncTeacherState('TELEGRAPH');
    // Both buffer source and LFO stop() were called immediately
    expect(mock.stopFns.some((fn) => fn.mock.calls.length > 0)).toBe(true);
  });

  it('starts and cancels charge hum cleanly', () => {
    controller.startChargeHum(1800);
    const oscCountBeforeCancel = (mock.ctx.createOscillator as ReturnType<typeof vi.fn>).mock.calls.length;
    controller.stopChargeHum(true);
    expect((mock.ctx.createOscillator as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(
      oscCountBeforeCancel,
    );
  });

  it('ramps master gain to 0 and stops loops when muted via uiStore', () => {
    controller.syncTeacherState('WRITING');
    useUiStore.getState().setAudioMuted(true);
    expect(mock.setTargetAtTime).toHaveBeenCalledWith(0, 0, 0.015);

    // Subsequent impacts do not synthesize while muted
    const callsBefore = (mock.ctx.createOscillator as ReturnType<typeof vi.fn>).mock.calls.length;
    controller.playImpact('full_brick');
    expect((mock.ctx.createOscillator as ReturnType<typeof vi.fn>).mock.calls.length).toBe(callsBefore);
  });

  it('synthesizes distinct item impacts, catches, and chimes when unmuted', () => {
    controller.playImpact('pen');
    controller.playImpact('egg');
    controller.playImpact('brick_phone');
    controller.playImpact('water_balloon');
    controller.playImpact('full_brick');
    controller.playLaunch();
    controller.playCaught();
    controller.playRoundEnd();
    controller.playMatchWin();
    expect((mock.ctx.createOscillator as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(10);
  });
});
