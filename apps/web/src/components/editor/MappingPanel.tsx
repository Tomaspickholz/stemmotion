"use client";

import { useProjectStore } from "@/lib/store/useProjectStore";
import { MappingEditor } from "./MappingEditor";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  STEM_META,
  TARGET_PROPERTIES,
  type Mapping,
  type StemId,
  type TargetProperty,
} from "@stemmotion/project-schema";

const TARGET_LABELS: Record<TargetProperty, string> = {
  scale: "Scale",
  blur: "Blur",
  brightness: "Brightness",
  saturation: "Saturation",
  contrast: "Contrast",
  translateX: "Translate X",
  translateY: "Translate Y",
  rotation: "Rotation",
};

export function MappingPanel() {
  const mappings = useProjectStore((s) => s.project.mappings);
  const selectedId = useProjectStore((s) => s.selectedMappingId);
  const addMapping = useProjectStore((s) => s.addMapping);
  const setSelectedMapping = useProjectStore((s) => s.setSelectedMapping);

  const selectedMapping = mappings.find((m: Mapping) => m.id === selectedId);

  return (
    <aside
      className="flex flex-col bg-surface-1 border-l border-border w-72 shrink-0 overflow-y-auto"
      aria-label="Reactive mappings panel"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-12 border-b border-border shrink-0">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
          Mappings
        </h2>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => addMapping()}
          aria-label="Add new mapping"
        >
          + Add
        </Button>
      </div>

      {/* Mapping list */}
      <div className="border-b border-border shrink-0">
        {mappings.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <p className="text-xs text-zinc-600">No mappings yet.</p>
            <Button
              size="sm"
              variant="default"
              onClick={() => addMapping()}
              className="mt-3"
              aria-label="Create your first mapping"
            >
              Create mapping
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {mappings.map((mapping: Mapping) => (
              <MappingRow
                key={mapping.id}
                mapping={mapping}
                selected={mapping.id === selectedId}
                onSelect={() =>
                  setSelectedMapping(
                    mapping.id === selectedId ? null : mapping.id
                  )
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Editor */}
      {selectedMapping && (
        <div className="flex-1 overflow-y-auto">
          <MappingEditor mapping={selectedMapping} />
        </div>
      )}

      {!selectedMapping && mappings.length > 0 && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-xs text-zinc-600 text-center px-4">
            Select a mapping above to edit its parameters.
          </p>
        </div>
      )}
    </aside>
  );
}

function MappingRow({
  mapping,
  selected,
  onSelect,
}: {
  mapping: Mapping;
  selected: boolean;
  onSelect: () => void;
}) {
  const updateMapping = useProjectStore((s) => s.updateMapping);

  const stemColor = STEM_META[mapping.sourceStemId as StemId]?.color ?? "#7c6af7";
  const stemName = STEM_META[mapping.sourceStemId as StemId]?.name ?? mapping.sourceStemId;
  const targetLabel = TARGET_LABELS[mapping.targetProperty as TargetProperty];

  return (
    <button
      className={cn(
        "w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-surface-2 transition-colors",
        selected && "bg-surface-2"
      )}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`Mapping: ${stemName} ${mapping.sourceProperty} → ${targetLabel}`}
    >
      {/* Enabled indicator */}
      <button
        className="shrink-0 w-4 h-4 rounded border border-border flex items-center justify-center hover:border-accent transition-colors"
        style={{ backgroundColor: mapping.enabled ? stemColor + "33" : "transparent" }}
        onClick={(e) => {
          e.stopPropagation();
          updateMapping(mapping.id, { enabled: !mapping.enabled });
        }}
        aria-label={mapping.enabled ? "Disable mapping" : "Enable mapping"}
        aria-checked={mapping.enabled}
        role="checkbox"
      >
        {mapping.enabled && (
          <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: stemColor }} />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-zinc-200 truncate">
          <span style={{ color: stemColor }}>{stemName}</span>
          {" "}
          <span className="text-zinc-600">
            {mapping.sourceProperty}
          </span>
        </p>
        <p className="text-[10px] text-zinc-500 truncate">→ {targetLabel}</p>
      </div>

      <svg
        className={cn(
          "w-3.5 h-3.5 text-zinc-600 transition-transform shrink-0",
          selected && "rotate-90"
        )}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );
}
