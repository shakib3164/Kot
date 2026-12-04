import type { ItemId } from '@kot/shared';
import type { AudioGraph } from './audioContext';

export function startChalkLoop(graph: AudioGraph): () => void {
  const { ctx, masterGain, noiseBuffer } = graph;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 2400;
  filter.Q.value = 2.2;

  const gain = ctx.createGain();
  gain.gain.value = 0.06;

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 6;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.03;

  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  source.start();
  lfo.start();

  return () => {
    try {
      source.stop();
      lfo.stop();
      source.disconnect();
      lfo.disconnect();
      gain.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
  };
}

export function playTelegraphTick(graph: AudioGraph): void {
  const { ctx, masterGain } = graph;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(680, now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.055);
}

export function startChargeHum(graph: AudioGraph, durationMs: number): () => void {
  const { ctx, masterGain } = graph;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.linearRampToValueAtTime(520, now + durationMs / 1000);

  gain.gain.setValueAtTime(0.01, now);
  gain.gain.linearRampToValueAtTime(0.1, now + 0.12);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);

  return () => {
    try {
      osc.stop();
      osc.disconnect();
      gain.disconnect();
    } catch {
      // Ignore already-stopped nodes
    }
  };
}

export function playChargeCancel(graph: AudioGraph): void {
  const { ctx, masterGain } = graph;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(300, now);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.075);
}

export function playThrowWhoosh(graph: AudioGraph): void {
  const { ctx, masterGain, noiseBuffer } = graph;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(420, now);
  filter.frequency.exponentialRampToValueAtTime(1400, now + 0.08);
  filter.frequency.exponentialRampToValueAtTime(500, now + 0.15);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  src.start(now);
  src.stop(now + 0.17);
}

export function playItemImpact(graph: AudioGraph, itemId: ItemId): void {
  const { ctx, masterGain } = graph;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  if (itemId === 'brick_phone' || itemId === 'geometry_box') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(745, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
  } else if (itemId === 'full_brick' || itemId === 'brick_chunk' || itemId === 'shoe') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.18);
    gain.gain.setValueAtTime(0.28, now);
  } else if (itemId === 'egg' || itemId === 'water_balloon') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(860, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.16);
    gain.gain.setValueAtTime(0.18, now);
  } else {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.09);
    gain.gain.setValueAtTime(0.18, now);
  }

  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.2);
}

export function playCaughtSting(graph: AudioGraph): void {
  const { ctx, masterGain } = graph;
  const now = ctx.currentTime;
  for (const [idx, freq] of [520, 390].entries()) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now + idx * 0.11);
    gain.gain.setValueAtTime(0.14, now + idx * 0.11);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.15);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now + idx * 0.11);
    osc.stop(now + idx * 0.11 + 0.16);
  }
}

export function playBellChime(graph: AudioGraph, notes: readonly number[]): void {
  const { ctx, masterGain } = graph;
  const now = ctx.currentTime;
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.09);
    gain.gain.setValueAtTime(0.14, now + idx * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.28);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now + idx * 0.09);
    osc.stop(now + idx * 0.09 + 0.3);
  });
}
