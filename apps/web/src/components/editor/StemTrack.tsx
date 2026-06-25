"use client";

import { useCallback } from "react";
import { useProjectStore } from "@/lib/store/useProjectStore";
import { WaveformCanvas } from "./WaveformCanvas";
import { Button } from "@/components/ui/Button";
import { Slider } from "@/components/ui/Slider";
import { cn } from "@/lib/utils";
import { sampleEnergy } from "@/lib/analysis/mock";
import type { Stem, StemId, StemAnalysis } from "@stemmotion/project-schema";

interface StemTrackProps {
  stem: Stem;
  analysis: StemAnalysis;
  currentTime: number;
  duration: number;
  isActive: boolean;
}

export function StemTrack({ stem, analysis, currentTime, duration, isActive }: StemTrackProps) {
  const setStemMuted = useProjectStore((s) => s.setStemMuted);
  const setStemSolo = useProjectStore((s) => s.setStemSolo);
  const setStemVolume = useProjectStore((s) => s.setStemVolume);
  const hasSolo = useProjectStore((s) => s.project.stems.some((st: Stem) => st.solo));

  const energy = sampleEnergy(analysis, currentTime);

  const toggleMute = useCallback(() => {
    setStemMuted(stem.id as StemId, !stem.muted);
  }, [stem, setStemMuted]);

  const toggleSolo = useCallback(() => {
    setStemSolo(stem.id as StemId, !stem.solo);
  }, [stem, setStemSolo]);

  const handleVolume = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setStemVolume(stem.id as StemId, Number(e.target.value));
    },
    [stem.id, setStemVolume]
  );

  const dimmed = !isActive;
  const stemColor = stem.color ?? "#7c6af7";

  return (
    <div
      className={cn(
        "grid items-center gap-2 px-4 h-14 border-t border-border transition-opacity",
        dimmed && "opacity-40"
      )}
      style={{ gridTemplateColumns: "120px 52px 52px 1fr 80px 52px" }}
    >
      {/* Stem name + energy indicator */}
      <div className="flex items-center gap-2">
        <div
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: stemColor }}
          aria-hidden="true"
        />
        <span className="text-sm font-medium text-zinc-200 capitalize truncate">
          {stem.name}
        </span>
      </div>

      {/* Mute */}
      <Button
        size="sm"
        variant={stem.muted ? "active" : "ghost"}
        onClick={toggleMute}
        aria-label={stem.muted ? `Unmute ${stem.name}` : `Mute ${stem.name}`}
        aria-pressed={stem.muted}
        className="text-[10px] uppercase tracking-wide"
      >
        M
      </Button>

      {/* Solo */}
      <Button
        size="sm"
        variant={stem.solo ? "active" : "ghost"}
        onClick={toggleSolo}
        aria-label={stem.solo ? `Remove solo from ${stem.name}` : `Solo ${stem.name}`}
        aria-pressed={stem.solo}
        className="text-[10px] uppercase tracking-wide"
      >
        S
      </Button>

      {/* Waveform */}
      <div className="relative h-9 overflow-hidden rounded">
        <WaveformCanvas
          analysis={analysis}
          color={stemColor}
          currentTime={currentTime}
          duration={duration}
        />
      </div>

      {/* Volume */}
      <Slider
        min={0}
        max={1}
        step={0.01}
        value={stem.volume}
        onChange={handleVolume}
        aria-label={`${stem.name} volume`}
      />

      {/* Energy readout */}
      <div className="text-right">
        <EnergyMeter energy={energy * stem.volume * (isActive ? 1 : 0)} color={stemColor} />
      </div>
    </div>
  );
}

function EnergyMeter({ energy, color }: { energy: number; color: string }) {
  return (
    <div className="flex items-center gap-1 justify-end" aria-hidden="true">
      <div className="w-1 h-6 rounded-full bg-surface-3 overflow-hidden">
        <div
          className="w-full rounded-full transition-none"
          style={{
            height: `${Math.round(energy * 100)}%`,
            backgroundColor: color,
            marginTop: `${100 - Math.round(energy * 100)}%`,
          }}
        />
      </div>
      <span className="text-[10px] font-mono tabular-nums text-zinc-500 w-7 text-right">
        {energy.toFixed(2)}
      </span>
    </div>
  );
}
