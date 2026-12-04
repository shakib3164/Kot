export interface AudioGraph {
  readonly ctx: AudioContext;
  readonly masterGain: GainNode;
  readonly noiseBuffer: AudioBuffer;
}

type AudioContextFactory = () => AudioContext | null;

let customFactory: AudioContextFactory | null = null;
let graphInstance: AudioGraph | null = null;

export function setAudioContextFactory(factory: AudioContextFactory | null): void {
  customFactory = factory;
  graphInstance = null;
}

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * 1.0));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function defaultCreateContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  return Ctor ? new Ctor() : null;
}

export function ensureAudioGraph(muted: boolean): AudioGraph | null {
  if (!graphInstance) {
    const ctx = customFactory ? customFactory() : defaultCreateContext();
    if (!ctx) return null;
    const masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 0.8;
    masterGain.connect(ctx.destination);
    graphInstance = {
      ctx,
      masterGain,
      noiseBuffer: createNoiseBuffer(ctx),
    };
  }

  if (graphInstance.ctx.state === 'suspended') {
    void graphInstance.ctx.resume().catch(() => {});
  }
  return graphInstance;
}

export function getAudioGraph(): AudioGraph | null {
  return graphInstance;
}

export function setMasterMuted(muted: boolean): void {
  if (!graphInstance) return;
  const { ctx, masterGain } = graphInstance;
  masterGain.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.015);
}
