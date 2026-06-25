import { describe, it, expect } from "vitest";
import {
  generateAnalysis,
  generateAllAnalysis,
  sampleEnergy,
  sampleTransient,
  samplePresence,
} from "@/lib/analysis/mock";
import type { StemId } from "@stemmotion/project-schema";

const STEM_IDS: StemId[] = ["vocals", "drums", "bass", "other"];

describe("generateAnalysis", () => {
  it("returns empty analysis for duration 0", () => {
    const result = generateAnalysis("drums", 0);
    expect(result.energySamples).toHaveLength(0);
    expect(result.transientMarkers).toHaveLength(0);
  });

  it("generates the correct number of samples for 1s", () => {
    const result = generateAnalysis("drums", 1);
    expect(result.energySamples).toHaveLength(30); // 30 Hz sample rate
  });

  it("generates the correct number of samples for 10s", () => {
    const result = generateAnalysis("bass", 10);
    expect(result.energySamples).toHaveLength(300);
  });

  it("all energy values are between 0 and 1", () => {
    for (const id of STEM_IDS) {
      const result = generateAnalysis(id, 5);
      for (const e of result.energySamples) {
        expect(e).toBeGreaterThanOrEqual(0);
        expect(e).toBeLessThanOrEqual(1);
      }
    }
  });

  it("is deterministic (same output for same input)", () => {
    const a = generateAnalysis("drums", 3);
    const b = generateAnalysis("drums", 3);
    expect(a.energySamples).toEqual(b.energySamples);
    expect(a.transientMarkers).toEqual(b.transientMarkers);
  });

  it("produces different profiles for different stems", () => {
    const drums = generateAnalysis("drums", 4);
    const bass = generateAnalysis("bass", 4);
    expect(drums.energySamples).not.toEqual(bass.energySamples);
  });

  it("drums analysis has transient markers", () => {
    const drums = generateAnalysis("drums", 4);
    expect(drums.transientMarkers.length).toBeGreaterThan(0);
  });

  it("non-drums stems have no transient markers", () => {
    for (const id of (["vocals", "bass", "other"] as StemId[])) {
      const result = generateAnalysis(id, 4);
      expect(result.transientMarkers).toHaveLength(0);
    }
  });
});

describe("sampleEnergy", () => {
  it("returns 0 for empty analysis", () => {
    const analysis = generateAnalysis("drums", 0);
    expect(sampleEnergy(analysis, 5)).toBe(0);
  });

  it("returns a value in [0,1] for valid time", () => {
    const analysis = generateAnalysis("drums", 5);
    const value = sampleEnergy(analysis, 2.5);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThanOrEqual(1);
  });

  it("clamps to last sample for time beyond duration", () => {
    const analysis = generateAnalysis("vocals", 2);
    // Should not throw — just clamp
    expect(() => sampleEnergy(analysis, 100)).not.toThrow();
    const value = sampleEnergy(analysis, 100);
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThanOrEqual(1);
  });
});

describe("generateAllAnalysis", () => {
  it("generates all four stems", () => {
    const result = generateAllAnalysis(5);
    expect(Object.keys(result)).toEqual(expect.arrayContaining(["vocals", "drums", "bass", "other"]));
  });

  it("all stems have the correct number of samples", () => {
    const result = generateAllAnalysis(2);
    for (const stem of Object.values(result)) {
      expect(stem.energySamples).toHaveLength(60);
    }
  });
});

describe("sampleTransient", () => {
  it("returns > 0 at a transient position for drums", () => {
    const analysis = generateAnalysis("drums", 4);
    if (analysis.transientMarkers.length > 0) {
      const t = analysis.transientMarkers[0];
      const value = sampleTransient(analysis, t);
      expect(value).toBeGreaterThan(0);
    }
  });

  it("returns ~0 far from any transient", () => {
    const analysis = generateAnalysis("drums", 4);
    // Use a time far between transients
    const value = sampleTransient(analysis, 0.45, 20);
    expect(value).toBeLessThan(0.01);
  });
});

describe("samplePresence", () => {
  it("returns 1 when energy is above threshold", () => {
    const analysis = generateAnalysis("drums", 4);
    // Find a time with high energy
    const highEnergyTime = analysis.energySamples.findIndex((e) => e > 0.5) / analysis.sampleRate;
    if (highEnergyTime >= 0) {
      expect(samplePresence(analysis, highEnergyTime, 0.15)).toBe(1);
    }
  });

  it("returns 0 when energy is below threshold", () => {
    const analysis = generateAnalysis("other", 10);
    // At time 0, other energy tends to be low; use a high threshold
    const value = samplePresence(analysis, 100, 0.99);
    expect(value).toBe(0);
  });
});
