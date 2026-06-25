"use client";

import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import {
  ProjectSchema,
  createDefaultProject,
  createDefaultMapping,
  type Project,
  type Stem,
  type Mapping,
  type StemId,
  type StemAnalysis,
} from "@stemmotion/project-schema";
import { generateAllAnalysis } from "@/lib/analysis/mock";
import type { SmoothedValues } from "@/lib/mapping/engine";

interface ProjectState {
  project: Project;
  videoFile: File | null;
  videoUrl: string | null;

  // Runtime playback state
  isPlaying: boolean;
  currentTime: number;
  duration: number;

  // Analysis data (generated deterministically from duration)
  analysis: Record<StemId, StemAnalysis>;

  // Smoothing state (mutated in-place for performance in rAF loop)
  smoothedValues: SmoothedValues;

  // UI state
  selectedMappingId: string | null;
}

interface ProjectActions {
  // Video
  setVideoFile: (file: File) => void;
  clearVideo: () => void;
  setDuration: (duration: number) => void;

  // Playback
  setPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;

  // Stem controls
  setStemVolume: (stemId: StemId, volume: number) => void;
  setStemMuted: (stemId: StemId, muted: boolean) => void;
  setStemSolo: (stemId: StemId, solo: boolean) => void;

  // Mappings
  addMapping: (overrides?: Partial<Omit<Mapping, "id">>) => void;
  updateMapping: (id: string, updates: Partial<Omit<Mapping, "id">>) => void;
  deleteMapping: (id: string) => void;
  setSelectedMapping: (id: string | null) => void;

  // Project persistence
  getProjectJSON: () => string;
  loadProjectJSON: (json: string) => void;
  setProjectName: (name: string) => void;
}

export type ProjectStore = ProjectState & ProjectActions;

export const useProjectStore = create<ProjectStore>((set, get) => ({
  // ── Initial state ───────────────────────────────────────────────────────
  project: createDefaultProject(),
  videoFile: null,
  videoUrl: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  analysis: {
    vocals: { stemId: "vocals", sampleRate: 30, energySamples: [], transientMarkers: [] },
    drums:  { stemId: "drums",  sampleRate: 30, energySamples: [], transientMarkers: [] },
    bass:   { stemId: "bass",   sampleRate: 30, energySamples: [], transientMarkers: [] },
    other:  { stemId: "other",  sampleRate: 30, energySamples: [], transientMarkers: [] },
  },
  smoothedValues: {},
  selectedMappingId: null,

  // ── Video ───────────────────────────────────────────────────────────────
  setVideoFile: (file) => {
    const prev = get().videoUrl;
    if (prev) URL.revokeObjectURL(prev);
    const url = URL.createObjectURL(file);
    set((s) => ({
      videoFile: file,
      videoUrl: url,
      project: {
        ...s.project,
        video: { name: file.name, duration: 0 },
      },
    }));
  },

  clearVideo: () => {
    const prev = get().videoUrl;
    if (prev) URL.revokeObjectURL(prev);
    set({ videoFile: null, videoUrl: null, currentTime: 0, duration: 0 });
  },

  setDuration: (duration) => {
    const analysis = generateAllAnalysis(duration);
    set((s) => ({
      duration,
      analysis,
      project: {
        ...s.project,
        video: { ...s.project.video, duration },
      },
    }));
  },

  // ── Playback ─────────────────────────────────────────────────────────────
  setPlaying: (playing) => set({ isPlaying: playing }),
  setCurrentTime: (time) => set({ currentTime: time }),

  // ── Stems ────────────────────────────────────────────────────────────────
  setStemVolume: (stemId, volume) =>
    set((s) => ({
      project: {
        ...s.project,
        stems: s.project.stems.map((stem) =>
          stem.id === stemId ? { ...stem, volume } : stem
        ),
      },
    })),

  setStemMuted: (stemId, muted) =>
    set((s) => ({
      project: {
        ...s.project,
        stems: s.project.stems.map((stem) =>
          stem.id === stemId ? { ...stem, muted } : stem
        ),
      },
    })),

  setStemSolo: (stemId, solo) =>
    set((s) => ({
      project: {
        ...s.project,
        stems: s.project.stems.map((stem) =>
          stem.id === stemId ? { ...stem, solo } : stem
        ),
      },
    })),

  // ── Mappings ─────────────────────────────────────────────────────────────
  addMapping: (overrides = {}) => {
    const id = uuidv4();
    const mapping: Mapping = { id, ...createDefaultMapping(overrides) };
    set((s) => ({
      project: {
        ...s.project,
        mappings: [...s.project.mappings, mapping],
      },
      selectedMappingId: id,
    }));
  },

  updateMapping: (id, updates) =>
    set((s) => ({
      project: {
        ...s.project,
        mappings: s.project.mappings.map((m) =>
          m.id === id ? { ...m, ...updates } : m
        ),
      },
    })),

  deleteMapping: (id) =>
    set((s) => ({
      project: {
        ...s.project,
        mappings: s.project.mappings.filter((m) => m.id !== id),
      },
      selectedMappingId:
        s.selectedMappingId === id ? null : s.selectedMappingId,
    })),

  setSelectedMapping: (id) => set({ selectedMappingId: id }),

  // ── Persistence ──────────────────────────────────────────────────────────
  getProjectJSON: () => {
    return JSON.stringify(get().project, null, 2);
  },

  loadProjectJSON: (json) => {
    try {
      const raw = JSON.parse(json);
      const result = ProjectSchema.safeParse(raw);
      if (!result.success) {
        console.error("Invalid project JSON:", result.error.format());
        alert("Invalid project file. Could not load.");
        return;
      }
      const analysis = generateAllAnalysis(result.data.video.duration);
      set({
        project: result.data,
        analysis,
        duration: result.data.video.duration,
        currentTime: 0,
        smoothedValues: {},
        selectedMappingId: null,
      });
    } catch {
      alert("Could not parse project file.");
    }
  },

  setProjectName: (name) =>
    set((s) => ({ project: { ...s.project, name } })),
}));

// ── Derived selectors ───────────────────────────────────────────────────────
export function selectStemById(
  stems: Stem[],
  id: StemId
): Stem | undefined {
  return stems.find((s) => s.id === id);
}

export function selectStemActive(stems: Stem[]): Record<StemId, boolean> {
  const anySolo = stems.some((s) => s.solo);
  const result = {} as Record<StemId, boolean>;
  for (const stem of stems) {
    result[stem.id] = !stem.muted && (!anySolo || stem.solo);
  }
  return result;
}

export function selectStemVolumes(stems: Stem[]): Record<StemId, number> {
  const result = {} as Record<StemId, number>;
  for (const stem of stems) {
    result[stem.id] = stem.volume;
  }
  return result;
}
