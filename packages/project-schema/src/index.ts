import { z } from "zod";

// ─── Stem IDs ──────────────────────────────────────────────────────────────
export const STEM_IDS = ["vocals", "drums", "bass", "other"] as const;
export type StemId = (typeof STEM_IDS)[number];

// ─── Source / Target enums ─────────────────────────────────────────────────
export const SOURCE_PROPERTIES = ["energy", "transient", "presence"] as const;
export type SourceProperty = (typeof SOURCE_PROPERTIES)[number];

export const TARGET_PROPERTIES = [
  "scale",
  "blur",
  "brightness",
  "saturation",
  "contrast",
  "translateX",
  "translateY",
  "rotation",
] as const;
export type TargetProperty = (typeof TARGET_PROPERTIES)[number];

// ─── Analysis data (not stored in project JSON, generated from video) ──────
export interface StemAnalysisPoint {
  time: number;
  energy: number;
  transient: boolean;
}

export interface StemAnalysis {
  stemId: StemId;
  sampleRate: number;
  energySamples: number[];
  transientMarkers: number[];
}

// ─── Zod schemas ───────────────────────────────────────────────────────────
export const StemSchema = z.object({
  id: z.enum(STEM_IDS),
  name: z.string().min(1),
  volume: z.number().min(0).max(1),
  muted: z.boolean(),
  solo: z.boolean(),
  color: z.string().optional(),
});
export type Stem = z.infer<typeof StemSchema>;

export const MappingSchema = z.object({
  id: z.string().uuid(),
  sourceStemId: z.enum(STEM_IDS),
  sourceProperty: z.enum(SOURCE_PROPERTIES),
  targetProperty: z.enum(TARGET_PROPERTIES),
  threshold: z.number().min(0).max(1),
  intensity: z.number().min(0).max(2),
  smoothing: z.number().min(0).max(0.99),
  invert: z.boolean(),
  enabled: z.boolean(),
});
export type Mapping = z.infer<typeof MappingSchema>;

export const VideoMetaSchema = z.object({
  name: z.string(),
  duration: z.number().min(0),
  width: z.number().optional(),
  height: z.number().optional(),
});
export type VideoMeta = z.infer<typeof VideoMetaSchema>;

export const ProjectSchema = z.object({
  version: z.literal(1),
  name: z.string().min(1),
  video: VideoMetaSchema,
  stems: z.array(StemSchema),
  mappings: z.array(MappingSchema),
});
export type Project = z.infer<typeof ProjectSchema>;

// ─── Default values ────────────────────────────────────────────────────────
export const STEM_META: Record<StemId, { name: string; color: string }> = {
  vocals: { name: "Vocals", color: "#f472b6" },
  drums: { name: "Drums", color: "#fb923c" },
  bass: { name: "Bass", color: "#34d399" },
  other: { name: "Other", color: "#60a5fa" },
};

export function createDefaultProject(): Project {
  return {
    version: 1,
    name: "Untitled project",
    video: { name: "", duration: 0 },
    stems: STEM_IDS.map((id) => ({
      id,
      name: STEM_META[id].name,
      color: STEM_META[id].color,
      volume: 1,
      muted: false,
      solo: false,
    })),
    mappings: [],
  };
}

export function createDefaultMapping(
  overrides: Partial<Omit<Mapping, "id">> = {}
): Omit<Mapping, "id"> {
  return {
    sourceStemId: "drums",
    sourceProperty: "energy",
    targetProperty: "scale",
    threshold: 0.1,
    intensity: 0.5,
    smoothing: 0.2,
    invert: false,
    enabled: true,
    ...overrides,
  };
}
