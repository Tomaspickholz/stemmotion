"use client";

import { useProjectStore } from "@/lib/store/useProjectStore";
import { Select } from "@/components/ui/Select";
import { Slider } from "@/components/ui/Slider";
import { Button } from "@/components/ui/Button";
import {
  STEM_IDS,
  SOURCE_PROPERTIES,
  TARGET_PROPERTIES,
  STEM_META,
  type Mapping,
  type StemId,
  type SourceProperty,
  type TargetProperty,
} from "@stemmotion/project-schema";

interface MappingEditorProps {
  mapping: Mapping;
}

const SOURCE_PROPERTY_LABELS: Record<SourceProperty, string> = {
  energy: "Energy",
  transient: "Transient / Beat",
  presence: "Presence",
};

const TARGET_PROPERTY_LABELS: Record<TargetProperty, string> = {
  scale: "Scale",
  blur: "Blur",
  brightness: "Brightness",
  saturation: "Saturation",
  contrast: "Contrast",
  translateX: "Translate X",
  translateY: "Translate Y",
  rotation: "Rotation",
};

export function MappingEditor({ mapping }: MappingEditorProps) {
  const updateMapping = useProjectStore((s) => s.updateMapping);
  const deleteMapping = useProjectStore((s) => s.deleteMapping);
  const setSelectedMapping = useProjectStore((s) => s.setSelectedMapping);

  const update = <K extends keyof Omit<Mapping, "id">>(
    key: K,
    value: Mapping[K]
  ) => updateMapping(mapping.id, { [key]: value } as Partial<Omit<Mapping, "id">>);

  const handleDelete = () => {
    deleteMapping(mapping.id);
    setSelectedMapping(null);
  };

  return (
    <div className="space-y-4 p-4">
      {/* Enable / disable */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
          Mapping
        </h3>
        <button
          role="switch"
          aria-checked={mapping.enabled}
          onClick={() => update("enabled", !mapping.enabled)}
          className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
          style={{ backgroundColor: mapping.enabled ? "#7c6af7" : "#3f3f46" }}
          aria-label="Enable mapping"
        >
          <span
            className="inline-block h-4 w-4 rounded-full bg-white shadow transition-transform"
            style={{ transform: `translateX(${mapping.enabled ? "18px" : "2px"})` }}
          />
        </button>
      </div>

      {/* Source */}
      <section aria-label="Source signal">
        <p className="text-[10px] uppercase tracking-widest text-zinc-600 font-medium mb-2">
          Source
        </p>
        <div className="space-y-2">
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Stem</label>
            <Select
              value={mapping.sourceStemId}
              onChange={(e) => update("sourceStemId", e.target.value as StemId)}
              options={STEM_IDS.map((id) => ({
                value: id,
                label: STEM_META[id].name,
              }))}
              aria-label="Source stem"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Property</label>
            <Select
              value={mapping.sourceProperty}
              onChange={(e) => update("sourceProperty", e.target.value as SourceProperty)}
              options={SOURCE_PROPERTIES.map((p) => ({
                value: p,
                label: SOURCE_PROPERTY_LABELS[p],
              }))}
              aria-label="Source property"
            />
          </div>
        </div>
      </section>

      {/* Target */}
      <section aria-label="Target visual property">
        <p className="text-[10px] uppercase tracking-widest text-zinc-600 font-medium mb-2">
          Target
        </p>
        <div>
          <label className="text-xs text-zinc-400 block mb-1">Property</label>
          <Select
            value={mapping.targetProperty}
            onChange={(e) => update("targetProperty", e.target.value as TargetProperty)}
            options={TARGET_PROPERTIES.map((p) => ({
              value: p,
              label: TARGET_PROPERTY_LABELS[p],
            }))}
            aria-label="Target property"
          />
        </div>
      </section>

      {/* Parameters */}
      <section aria-label="Mapping parameters">
        <p className="text-[10px] uppercase tracking-widest text-zinc-600 font-medium mb-3">
          Parameters
        </p>
        <div className="space-y-3">
          <Slider
            label="Intensity"
            min={0}
            max={2}
            step={0.01}
            value={mapping.intensity}
            onChange={(e) => update("intensity", Number(e.target.value))}
            valueDisplay={mapping.intensity.toFixed(2)}
            aria-label="Mapping intensity"
          />
          <Slider
            label="Threshold"
            min={0}
            max={1}
            step={0.01}
            value={mapping.threshold}
            onChange={(e) => update("threshold", Number(e.target.value))}
            valueDisplay={mapping.threshold.toFixed(2)}
            aria-label="Mapping threshold"
          />
          <Slider
            label="Smoothing"
            min={0}
            max={0.99}
            step={0.01}
            value={mapping.smoothing}
            onChange={(e) => update("smoothing", Number(e.target.value))}
            valueDisplay={mapping.smoothing.toFixed(2)}
            aria-label="Mapping smoothing"
          />
        </div>
      </section>

      {/* Invert */}
      <div className="flex items-center justify-between">
        <label
          htmlFor={`invert-${mapping.id}`}
          className="text-xs text-zinc-400"
        >
          Invert signal
        </label>
        <input
          id={`invert-${mapping.id}`}
          type="checkbox"
          checked={mapping.invert}
          onChange={(e) => update("invert", e.target.checked)}
          className="w-4 h-4 rounded accent-accent cursor-pointer"
          aria-label="Invert signal"
        />
      </div>

      {/* Delete */}
      <Button
        variant="danger"
        size="sm"
        onClick={handleDelete}
        className="w-full mt-2"
        aria-label="Delete this mapping"
      >
        Delete mapping
      </Button>
    </div>
  );
}
