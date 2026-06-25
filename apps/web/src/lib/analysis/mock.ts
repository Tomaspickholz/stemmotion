import type { StemId, StemAnalysis } from "@stemmotion/project-schema";

const SAMPLE_RATE = 30; // 30 samples per second

// Deterministic pseudo-random based on seed
function seededSin(x: number, seed: number): number {
  return (Math.sin(x * 127.1 + seed * 311.7) * 43758.5453) % 1;
}

function fract(x: number): number {
  return x - Math.floor(x);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Stem-specific energy profiles — all deterministic, no Math.random()
const PROFILES: Record<StemId, (t: number) => number> = {
  drums: (t) => {
    // Sharp transient pulses at ~120 BPM (2 per second)
    const bpm = 120;
    const beatPeriod = 60 / bpm;
    const phase = (t % beatPeriod) / beatPeriod;

    // Main beat on-beat
    const onBeat = Math.exp(-phase * 18) * 0.9;

    // Off-beat hi-hat at 0.5
    const phase2 = ((t + beatPeriod / 2) % beatPeriod) / beatPeriod;
    const hihat = Math.exp(-phase2 * 30) * 0.35;

    // Slight variation using deterministic noise
    const variation = 0.12 * Math.abs(seededSin(Math.floor(t * 4), 1));

    return Math.min(1, onBeat + hihat + variation);
  },

  bass: (t) => {
    // Slow, sustained waves with harmonic variation
    const fundamental = 0.5 + 0.45 * Math.sin(t * 0.8);
    const harmonic = 0.2 * Math.sin(t * 2.4 + 0.9);
    const slow = 0.15 * Math.sin(t * 0.15 + 1.2);

    // Lock to beat feel — swell every 2 beats at 120 BPM
    const beatPeriod = 60 / 120;
    const swell = smoothstep(0, 0.4, (t % (beatPeriod * 2)) / (beatPeriod * 2));

    return Math.min(1, Math.max(0, fundamental + harmonic + slow) * (0.5 + 0.5 * swell));
  },

  vocals: (t) => {
    // Phrase-level presence with mid-frequency detail
    const phrase = 0.5 + 0.4 * Math.sin(t * 0.25 + 0.3);
    const detail1 = 0.25 * Math.sin(t * 1.8 + 0.5);
    const detail2 = 0.15 * Math.sin(t * 3.2 + 1.1);
    const breathGap = t % 4 < 0.3 ? 0 : 1; // brief silence every 4s (breath)

    return Math.min(1, Math.max(0, (phrase + detail1 + detail2) * breathGap));
  },

  other: (t) => {
    // Ambient, slowly varying background texture
    const slow1 = 0.4 + 0.3 * Math.sin(t * 0.12 + 0.7);
    const slow2 = 0.2 * Math.sin(t * 0.31 + 2.1);
    const texture = 0.1 * fract(seededSin(Math.floor(t * 2), 5));

    return Math.min(1, Math.max(0, slow1 + slow2 + texture));
  },
};

export function generateAnalysis(stemId: StemId, duration: number): StemAnalysis {
  if (duration <= 0) {
    return { stemId, sampleRate: SAMPLE_RATE, energySamples: [], transientMarkers: [] };
  }

  const totalSamples = Math.ceil(duration * SAMPLE_RATE);
  const energySamples: number[] = [];
  const transientMarkers: number[] = [];
  const profile = PROFILES[stemId];

  let prev = 0;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const raw = profile(t);
    energySamples.push(raw);

    // Mark transients: sharp upward spikes (energy rise > 0.4 in one frame)
    if (stemId === "drums" && raw - prev > 0.4) {
      transientMarkers.push(t);
    }
    prev = raw;
  }

  return { stemId, sampleRate: SAMPLE_RATE, energySamples, transientMarkers };
}

export function sampleEnergy(analysis: StemAnalysis, time: number): number {
  if (analysis.energySamples.length === 0) return 0;
  const index = Math.floor(time * analysis.sampleRate);
  const clamped = Math.max(0, Math.min(index, analysis.energySamples.length - 1));
  return analysis.energySamples[clamped];
}

export function sampleTransient(analysis: StemAnalysis, time: number, windowMs = 80): number {
  const windowSec = windowMs / 1000;
  const hasNearby = analysis.transientMarkers.some(
    (t) => Math.abs(t - time) <= windowSec
  );
  if (!hasNearby) return 0;
  // Return decaying value based on distance to nearest transient
  const nearest = analysis.transientMarkers.reduce((closest, t) =>
    Math.abs(t - time) < Math.abs(closest - time) ? t : closest,
    analysis.transientMarkers[0] ?? 0
  );
  const dist = Math.abs(time - nearest);
  return Math.exp(-dist * 60);
}

export function samplePresence(analysis: StemAnalysis, time: number, threshold = 0.15): number {
  return sampleEnergy(analysis, time) > threshold ? 1 : 0;
}

export function generateAllAnalysis(
  duration: number
): Record<StemId, StemAnalysis> {
  return {
    vocals: generateAnalysis("vocals", duration),
    drums: generateAnalysis("drums", duration),
    bass: generateAnalysis("bass", duration),
    other: generateAnalysis("other", duration),
  };
}
