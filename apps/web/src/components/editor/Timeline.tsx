"use client";

import { useProjectStore, selectStemActive } from "@/lib/store/useProjectStore";
import { StemTrack } from "./StemTrack";
import type { StemId } from "@stemmotion/project-schema";

export function Timeline() {
  const stems = useProjectStore((s) => s.project.stems);
  const analysis = useProjectStore((s) => s.analysis);
  const currentTime = useProjectStore((s) => s.currentTime);
  const duration = useProjectStore((s) => s.duration);

  const stemActive = selectStemActive(stems);

  return (
    <div className="bg-surface-1 border-t border-border" role="region" aria-label="Stem timeline">
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 h-9 border-b border-border"
        style={{ gridTemplateColumns: "120px 52px 52px 1fr 80px 52px" }}
      >
        <div
          className="grid w-full text-[10px] uppercase tracking-widest text-zinc-600 font-medium"
          style={{ gridTemplateColumns: "120px 52px 52px 1fr 80px 52px" }}
        >
          <span>Stem</span>
          <span>Mute</span>
          <span>Solo</span>
          <span className="pl-1">Waveform</span>
          <span>Volume</span>
          <span className="text-right">Level</span>
        </div>
      </div>

      {/* Stem tracks */}
      <div>
        {stems.map((stem: import("@stemmotion/project-schema").Stem) => (
          <StemTrack
            key={stem.id}
            stem={stem}
            analysis={analysis[stem.id as StemId]}
            currentTime={currentTime}
            duration={duration}
            isActive={stemActive[stem.id as StemId]}
          />
        ))}
      </div>
    </div>
  );
}
