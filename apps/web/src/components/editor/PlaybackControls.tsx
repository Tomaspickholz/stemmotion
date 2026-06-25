"use client";

import { useCallback, useEffect, useRef } from "react";
import { useProjectStore } from "@/lib/store/useProjectStore";
import { Button } from "@/components/ui/Button";
import { formatTime } from "@/lib/utils";

// The video element lives in VideoStage; we control it via a shared ref approach.
// We use a global accessor so PlaybackControls can talk to the video without prop-drilling.
let globalVideoRef: HTMLVideoElement | null = null;

export function registerVideoElement(el: HTMLVideoElement | null) {
  globalVideoRef = el;
}

export function PlaybackControls() {
  const isPlaying = useProjectStore((s) => s.isPlaying);
  const currentTime = useProjectStore((s) => s.currentTime);
  const duration = useProjectStore((s) => s.duration);
  const videoUrl = useProjectStore((s) => s.videoUrl);
  const scrubRef = useRef(false);

  const togglePlay = useCallback(() => {
    const video = document.querySelector<HTMLVideoElement>("video[data-stemmotion]");
    if (!video) return;
    if (video.paused) video.play();
    else video.pause();
  }, []);

  const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const video = document.querySelector<HTMLVideoElement>("video[data-stemmotion]");
    if (!video) return;
    video.currentTime = Number(e.target.value);
  }, []);

  const skipBack = useCallback(() => {
    const video = document.querySelector<HTMLVideoElement>("video[data-stemmotion]");
    if (!video) return;
    video.currentTime = 0;
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [togglePlay]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex flex-col gap-2 px-4 py-3 border-t border-border bg-surface-1">
      {/* Seek bar */}
      <div className="relative h-1 rounded-full bg-surface-3 overflow-hidden cursor-pointer group">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.01}
          value={currentTime}
          onChange={handleSeek}
          disabled={!videoUrl}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          aria-label="Seek video"
        />
        <div
          className="h-full bg-accent transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls row */}
      <div className="flex items-center gap-3">
        <Button
          size="icon"
          variant="ghost"
          onClick={skipBack}
          disabled={!videoUrl}
          aria-label="Skip to start"
        >
          <SkipBackIcon />
        </Button>

        <Button
          size="icon"
          variant={isPlaying ? "active" : "default"}
          onClick={togglePlay}
          disabled={!videoUrl}
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </Button>

        <span className="text-xs font-mono text-zinc-400 tabular-nums ml-1">
          {formatTime(currentTime)}{" "}
          <span className="text-zinc-600">/ {formatTime(duration)}</span>
        </span>
      </div>
    </div>
  );
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
    </svg>
  );
}

function SkipBackIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
    </svg>
  );
}
