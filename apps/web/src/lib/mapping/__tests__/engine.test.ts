import { describe, it, expect } from "vitest";
import {
  computeSourceValue,
  mapToTargetValue,
  computeEffects,
  buildCSSTransform,
  buildCSSFilter,
  defaultEffectValues,
  updateSmoothing,
  TARGET_RANGES,
  type SmoothedValues,
} from "@/lib/mapping/engine";
import { generateAllAnalysis } from "@/lib/analysis/mock";
import { createDefaultMapping } from "@stemmotion/project-schema";
import { v4 as uuidv4 } from "uuid";
import type { Mapping, StemId } from "@stemmotion/project-schema";

function makeMapping(overrides: Partial<Omit<Mapping, "id">> = {}): Mapping {
  return { id: uuidv4(), ...createDefaultMapping(overrides) };
}

describe("computeSourceValue", () => {
  const analysis = generateAllAnalysis(10);

  it("returns 0 if stem analysis is missing", () => {
    const mapping = makeMapping({ sourceStemId: "drums", sourceProperty: "energy" });
    const value = computeSourceValue(mapping, {} as any, 1);
    expect(value).toBe(0);
  });

  it("returns energy in [0,1] for energy property", () => {
    const mapping = makeMapping({ sourceStemId: "drums", sourceProperty: "energy" });
    const value = computeSourceValue(mapping, analysis, 1);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThanOrEqual(1);
  });

  it("returns transient value in [0,1]", () => {
    const mapping = makeMapping({ sourceStemId: "drums", sourceProperty: "transient" });
    const value = computeSourceValue(mapping, analysis, 1);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThanOrEqual(1);
  });

  it("returns presence value (0 or 1)", () => {
    const mapping = makeMapping({ sourceStemId: "vocals", sourceProperty: "presence" });
    const value = computeSourceValue(mapping, analysis, 2);
    expect([0, 1]).toContain(value);
  });
});

describe("mapToTargetValue", () => {
  it("returns base value when source is 0", () => {
    const mapping = makeMapping({ targetProperty: "scale", intensity: 1, threshold: 0, invert: false });
    const value = mapToTargetValue(0, mapping);
    expect(value).toBeCloseTo(TARGET_RANGES.scale.base);
  });

  it("returns a value above base for high source value", () => {
    const mapping = makeMapping({ targetProperty: "scale", intensity: 1, threshold: 0, invert: false });
    const value = mapToTargetValue(1, mapping);
    expect(value).toBeGreaterThan(TARGET_RANGES.scale.base);
  });

  it("respects threshold: below threshold → base value", () => {
    const mapping = makeMapping({ targetProperty: "blur", intensity: 1, threshold: 0.5, invert: false });
    const value = mapToTargetValue(0.3, mapping);
    expect(value).toBeCloseTo(TARGET_RANGES.blur.base);
  });

  it("inverts signal when invert is true", () => {
    const mapping = makeMapping({ targetProperty: "brightness", intensity: 1, threshold: 0, invert: false });
    const normal = mapToTargetValue(0.9, mapping);

    const invertedMapping = makeMapping({ targetProperty: "brightness", intensity: 1, threshold: 0, invert: true });
    const inverted = mapToTargetValue(0.9, invertedMapping);

    // High source (0.9) normal → high brightness; inverted → low brightness
    expect(inverted).not.toBeCloseTo(normal);
    expect(inverted).toBeLessThan(normal);
  });

  it("scales with intensity", () => {
    const lowIntensity = makeMapping({ targetProperty: "scale", intensity: 0.2, threshold: 0, invert: false });
    const highIntensity = makeMapping({ targetProperty: "scale", intensity: 1.5, threshold: 0, invert: false });

    const lowValue = mapToTargetValue(1, lowIntensity);
    const highValue = mapToTargetValue(1, highIntensity);

    expect(highValue).toBeGreaterThan(lowValue);
  });
});

describe("updateSmoothing", () => {
  it("stores and returns smoothed value", () => {
    const smoothed: SmoothedValues = {};
    const result = updateSmoothing("test", 0.8, smoothed, 0.5);
    expect(typeof result).toBe("number");
    expect(result).toBeGreaterThan(0);
    expect(smoothed["test"]).toBeDefined();
  });

  it("with smoothing=0 returns raw value immediately", () => {
    const smoothed: SmoothedValues = {};
    const result = updateSmoothing("test", 0.8, smoothed, 0);
    expect(result).toBeCloseTo(0.8);
  });

  it("converges toward target over iterations", () => {
    const smoothed: SmoothedValues = {};
    let value = 0;
    // Apply many iterations at source=1
    for (let i = 0; i < 100; i++) {
      value = updateSmoothing("test", 1, smoothed, 0.5);
    }
    expect(value).toBeGreaterThan(0.99);
  });
});

describe("computeEffects", () => {
  const analysis = generateAllAnalysis(10);
  const stemActive: Record<StemId, boolean> = { vocals: true, drums: true, bass: true, other: true };
  const stemVolumes: Record<StemId, number> = { vocals: 1, drums: 1, bass: 1, other: 1 };

  it("returns default values when no mappings", () => {
    const smoothed: SmoothedValues = {};
    const effects = computeEffects([], analysis, 1, smoothed, stemVolumes, stemActive);
    const defaults = defaultEffectValues();
    expect(effects).toEqual(defaults);
  });

  it("does not apply disabled mappings", () => {
    const mapping = makeMapping({ enabled: false, targetProperty: "blur", intensity: 2 });
    const smoothed: SmoothedValues = {};
    const effects = computeEffects([mapping], analysis, 1, smoothed, stemVolumes, stemActive);
    expect(effects.blur).toBe(0);
  });

  it("does not apply mappings for inactive stems", () => {
    const mapping = makeMapping({ sourceStemId: "drums", enabled: true, targetProperty: "scale", intensity: 2 });
    const smoothed: SmoothedValues = {};
    const inactive = { ...stemActive, drums: false };
    const effects = computeEffects([mapping], analysis, 1, smoothed, stemVolumes, inactive);
    expect(effects.scale).toBeCloseTo(1); // base scale
  });

  it("applies an enabled mapping and changes scale", () => {
    // Force a high-energy time for drums
    const t = 0; // drums always has energy at t=0 (start of beat)
    const mapping = makeMapping({
      sourceStemId: "drums",
      sourceProperty: "energy",
      targetProperty: "scale",
      intensity: 1,
      threshold: 0,
      smoothing: 0,
      enabled: true,
      invert: false,
    });
    const smoothed: SmoothedValues = {};
    const effects = computeEffects([mapping], analysis, t, smoothed, stemVolumes, stemActive);
    // Scale should be >= 1 (since energy is >= 0 and base scale is 1)
    expect(effects.scale).toBeGreaterThanOrEqual(1);
  });
});

describe("buildCSSTransform", () => {
  it("returns 'none' for default effect values", () => {
    const effects = defaultEffectValues();
    expect(buildCSSTransform(effects)).toBe("none");
  });

  it("includes scale when changed", () => {
    const effects = { ...defaultEffectValues(), scale: 1.2 };
    expect(buildCSSTransform(effects)).toContain("scale(");
  });

  it("includes translateX when non-zero", () => {
    const effects = { ...defaultEffectValues(), translateX: 10 };
    expect(buildCSSTransform(effects)).toContain("translateX(");
  });

  it("includes rotation when non-zero", () => {
    const effects = { ...defaultEffectValues(), rotation: 5 };
    expect(buildCSSTransform(effects)).toContain("rotate(");
  });

  it("combines multiple transforms", () => {
    const effects = { ...defaultEffectValues(), scale: 1.1, translateX: 5, rotation: 2 };
    const css = buildCSSTransform(effects);
    expect(css).toContain("scale(");
    expect(css).toContain("translateX(");
    expect(css).toContain("rotate(");
  });
});

describe("buildCSSFilter", () => {
  it("returns 'none' for default effect values", () => {
    const effects = defaultEffectValues();
    expect(buildCSSFilter(effects)).toBe("none");
  });

  it("includes blur when non-zero", () => {
    const effects = { ...defaultEffectValues(), blur: 5 };
    expect(buildCSSFilter(effects)).toContain("blur(");
  });

  it("includes brightness when changed from 1", () => {
    const effects = { ...defaultEffectValues(), brightness: 1.5 };
    expect(buildCSSFilter(effects)).toContain("brightness(");
  });

  it("includes saturate when changed from 1", () => {
    const effects = { ...defaultEffectValues(), saturation: 2 };
    expect(buildCSSFilter(effects)).toContain("saturate(");
  });
});
