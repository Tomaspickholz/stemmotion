import { describe, it, expect } from "vitest";
import {
  ProjectSchema,
  MappingSchema,
  StemSchema,
  createDefaultProject,
  createDefaultMapping,
} from "@stemmotion/project-schema";
import { v4 as uuidv4 } from "uuid";

describe("ProjectSchema", () => {
  it("validates a valid default project", () => {
    const project = createDefaultProject();
    const result = ProjectSchema.safeParse(project);
    expect(result.success).toBe(true);
  });

  it("rejects a project with wrong version", () => {
    const project = { ...createDefaultProject(), version: 2 };
    const result = ProjectSchema.safeParse(project);
    expect(result.success).toBe(false);
  });

  it("rejects a project with empty name", () => {
    const project = { ...createDefaultProject(), name: "" };
    const result = ProjectSchema.safeParse(project);
    expect(result.success).toBe(false);
  });

  it("rejects a stem with invalid volume", () => {
    const stem = { id: "drums", name: "Drums", volume: 1.5, muted: false, solo: false };
    const result = StemSchema.safeParse(stem);
    expect(result.success).toBe(false);
  });

  it("accepts a stem with volume at boundary (0 and 1)", () => {
    const stemZero = { id: "drums", name: "Drums", volume: 0, muted: false, solo: false };
    const stemOne = { id: "drums", name: "Drums", volume: 1, muted: false, solo: false };
    expect(StemSchema.safeParse(stemZero).success).toBe(true);
    expect(StemSchema.safeParse(stemOne).success).toBe(true);
  });

  it("validates a full project with mappings", () => {
    const project = createDefaultProject();
    const mappingBase = createDefaultMapping();
    project.mappings = [{ id: uuidv4(), ...mappingBase }];
    const result = ProjectSchema.safeParse(project);
    expect(result.success).toBe(true);
  });

  it("rejects a mapping with invalid UUID id", () => {
    const mapping = { id: "not-a-uuid", ...createDefaultMapping() };
    const result = MappingSchema.safeParse(mapping);
    expect(result.success).toBe(false);
  });

  it("rejects a mapping with intensity > 2", () => {
    const mapping = { id: uuidv4(), ...createDefaultMapping(), intensity: 3 };
    const result = MappingSchema.safeParse(mapping);
    expect(result.success).toBe(false);
  });

  it("rejects a mapping with smoothing >= 1", () => {
    const mapping = { id: uuidv4(), ...createDefaultMapping(), smoothing: 1 };
    const result = MappingSchema.safeParse(mapping);
    expect(result.success).toBe(false);
  });

  it("round-trips through JSON serialization", () => {
    const project = createDefaultProject();
    const json = JSON.stringify(project);
    const parsed = JSON.parse(json);
    const result = ProjectSchema.safeParse(parsed);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe(project.name);
      expect(result.data.stems).toHaveLength(4);
    }
  });
});
