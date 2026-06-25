"use client";

import { useRef, useCallback } from "react";
import { useProjectStore } from "@/lib/store/useProjectStore";
import { useAnimationLoop } from "@/hooks/useAnimationLoop";

export function VideoStage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoUrl = useProjectStore((s) => s.videoUrl);
  const setDuration = useProjectStore((s) => s.setDuration);
  const setPlaying = useProjectStore((s) => s.setPlaying);
  const setVideoFile = useProjectStore((s) => s.setVideoFile);

  useAnimationLoop({ videoRef });

  const handleLoadedMetadata = useCallback(() => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  }, [setDuration]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith("video/")) {
        setVideoFile(file);
      }
    },
    [setVideoFile]
  );

  return (
    <div
      className="relative w-full h-full bg-black rounded-lg overflow-hidden border border-border flex items-center justify-center"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      {videoUrl ? (
        <video
          ref={videoRef}
          src={videoUrl}
          data-stemmotion="true"
          className="w-full h-full object-contain will-change-transform"
          style={{ transition: "transform 0.016s linear, filter 0.016s linear" }}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          loop
          playsInline
          aria-label="Video preview"
        />
      ) : (
        <DropZone />
      )}
    </div>
  );
}

function DropZone() {
  const setVideoFile = useProjectStore((s) => s.setVideoFile);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setVideoFile(file);
  };

  return (
    <label className="flex flex-col items-center justify-center gap-3 cursor-pointer w-full h-full text-zinc-500 hover:text-zinc-300 transition-colors group">
      <div className="w-16 h-16 rounded-2xl border-2 border-dashed border-current flex items-center justify-center group-hover:border-accent transition-colors">
        <svg
          className="w-8 h-8"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M15 10l4.553-2.069A1 1 0 0121 8.82V15.18a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"
          />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-zinc-300 group-hover:text-white">
          Drop video here
        </p>
        <p className="text-xs text-zinc-600 mt-1">or click to browse</p>
      </div>
      <input
        type="file"
        accept="video/*"
        className="sr-only"
        onChange={handleFileChange}
        aria-label="Upload video file"
      />
    </label>
  );
}
