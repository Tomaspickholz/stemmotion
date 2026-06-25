import type { Mapping, TargetProperty, StemId } from "@stemmotion/project-schema";
import type { StemAnalysis } from "@stemmotion/project-schema";
import {
  sampleEnergy,
  sampleTransient,
  samplePresence,
} from "@/lib/analysis/mock";

// ─── CSS value ranges for each target property ─────────────────────────────
export const TARGET_RANGES: Record<TargetProperty, { base: number; min: number; max: number; unit: string }> = {
  scale:      { base: 1,   min: 0.8,  max: 1.3,  unit: "" },
  blur:       { base: 0,   min: 0,    max: 20,   unit: "px" },
  brightness: { base: 1,   min: 0.5,  max: 2.0,  unit: "" },
  saturation: { base: 1,   min: 0,    max: 4,    unit: "" },
  contrast:   { base: 1,   min: 0.5,  max: 2.0,  unit: "" },
  translateX: { base: 0,   min: -40,  max: 40,   unit: "px" },
  translateY: { base: 0,   min: -40,  max: 40,   unit: "px" },
  rotation:   { base: 0,   min: -15,  max: 15,   unit: "deg" },
};

export interface EffectValues {
  scale: number;
  blur: number;
  brightness: number;
  saturation: number;
  contrast: number;
  translateX: number;
  translateY: number;
  rotation: number;
}

export function defaultEffectValues(): EffectValues {
  return {
    scale: 1,
    blur: 0,
    brightness: 1,
    saturation: 1,
    contrast: 1,
    translateX: 0,
    translateY: 0,
    rotation: 0,
  };
}

// ─── Smoothing state per mapping ───────────────────────────────────────────
export type SmoothedValues = Record<string, number>;

// ─── Get raw source signal value [0..1] for a mapping at the given time ───
export function computeSourceValue(
  mapping: Mapping,
  analysis: Record<StemId, StemAnalysis>,
  time: number
): number {
  const stemAnalysis = analysis[mapping.sourceStemId as StemId];
  if (!stemAnalysis) return 0;

  switch (mapping.sourceProperty) {
    case "energy":
      return sampleEnergy(stemAnalysis, time);
    case "transient":
      return sampleTransient(stemAnalysis, time);
    case "presence":
      return samplePresence(stemAnalysis, time);
    default:
      return 0;
  }
}

// ─── Update exponential moving average and return smoothed value ───────────
export function updateSmoothing(
  id: string,
  rawValue: number,
  smoothedValues: SmoothedValues,
  smoothing: number
): number {
  const prev = smoothedValues[id] ?? rawValue;
  const alpha = 1 - smoothing;
  const next = prev * smoothing + rawValue * alpha;
  smoothedValues[id] = next;
  return next;
}

// ─── Map smoothed [0..1] value → CSS property value ───────────────────────
export function mapToTargetValue(
  smoothed: number,
  mapping: Mapping
): number {
  const range = TARGET_RANGES[mapping.targetProperty];
  let normalized = smoothed;

  // Apply threshold: below threshold → 0
  if (normalized < mapping.threshold) normalized = 0;

  // Apply intensity
  normalized = normalized * mapping.intensity;

  // Clamp to [0, 1]
  normalized = Math.max(0, Math.min(1, normalized));

  // Invert
  if (mapping.invert) normalized = 1 - normalized;

  // Scale to target range
  return range.base + normalized * (range.max - range.base);
}

// ─── Combine all active mappings into a single EffectValues object ─────────
export function computeEffects(
  mappings: Mapping[],
  analysis: Record<StemId, StemAnalysis>,
  time: number,
  smoothedValues: SmoothedValues,
  stemVolumes: Record<StemId, number>,
  stemActive: Record<StemId, boolean>
): EffectValues {
  const effects = defaultEffectValues();

  for (const mapping of mappings) {
    if (!mapping.enabled) continue;
    if (!stemActive[mapping.sourceStemId]) continue;

    const volume = stemVolumes[mapping.sourceStemId] ?? 1;
    const raw = computeSourceValue(mapping, analysis, time) * volume;
    const smoothed = updateSmoothing(mapping.id, raw, smoothedValues, mapping.smoothing);
    const value = mapToTargetValue(smoothed, mapping);
    const range = TARGET_RANGES[mapping.targetProperty];

    // For additive properties (translate, rotation), add delta from base
    // For multiplicative properties (scale, brightness, etc.) multiply
    switch (mapping.targetProperty) {
      case "scale":
      case "brightness":
      case "saturation":
      case "contrast":
        // Multiplicative: compose by adding delta from 1
        effects[mapping.targetProperty] += value - range.base;
        break;
      case "blur":
      case "translateX":
      case "translateY":
      case "rotation":
        // Additive: sum contributions
        effects[mapping.targetProperty] += value - range.base;
        break;
    }
  }

  // Clamp to valid ranges
  effects.scale = Math.max(0.1, effects.scale);
  effects.blur = Math.max(0, effects.blur);
  effects.brightness = Math.max(0, effects.brightness);
  effects.saturation = Math.max(0, effects.saturation);
  effects.contrast = Math.max(0, effects.contrast);

  return effects;
}

// ─── Build CSS strings from effect values ─────────────────────────────────
export function buildCSSTransform(effects: EffectValues): string {
  const parts: string[] = [];
  if (effects.scale !== 1) parts.push(`scale(${effects.scale.toFixed(4)})`);
  if (effects.translateX !== 0) parts.push(`translateX(${effects.translateX.toFixed(2)}px)`);
  if (effects.translateY !== 0) parts.push(`translateY(${effects.translateY.toFixed(2)}px)`);
  if (effects.rotation !== 0) parts.push(`rotate(${effects.rotation.toFixed(2)}deg)`);
  return parts.length > 0 ? parts.join(" ") : "none";
}

export function buildCSSFilter(effects: EffectValues): string {
  const parts: string[] = [];
  if (effects.blur > 0) parts.push(`blur(${effects.blur.toFixed(2)}px)`);
  if (effects.brightness !== 1) parts.push(`brightness(${effects.brightness.toFixed(3)})`);
  if (effects.saturation !== 1) parts.push(`saturate(${effects.saturation.toFixed(3)})`);
  if (effects.contrast !== 1) parts.push(`contrast(${effects.contrast.toFixed(3)})`);
  return parts.length > 0 ? parts.join(" ") : "none";
}
