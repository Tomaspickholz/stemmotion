"use client";

import { useEffect, useRef } from "react";
import type { StemAnalysis } from "@stemmotion/project-schema";
import { useProjectStore } from "@/lib/store/useProjectStore";

interface WaveformCanvasProps {
  analysis: StemAnalysis;
  color: string;
  currentTime: number;
  duration: number;
}

export function WaveformCanvas({ analysis, color, currentTime, duration }: WaveformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);

  // Draw the static waveform background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    const samples = analysis.energySamples;
    if (samples.length === 0) return;

    const barCount = Math.min(samples.length, Math.floor(width / 3));
    const step = samples.length / barCount;
    const barWidth = width / barCount - 1;
    const midY = height / 2;

    ctx.fillStyle = color + "55"; // with alpha

    for (let i = 0; i < barCount; i++) {
      const sampleIndex = Math.floor(i * step);
      const energy = samples[Math.min(sampleIndex, samples.length - 1)];
      const barH = Math.max(2, energy * midY * 1.8);
      const x = i * (barWidth + 1);

      ctx.globalAlpha = 0.4 + energy * 0.6;
      ctx.fillRect(x, midY - barH / 2, barWidth, barH);
    }
    ctx.globalAlpha = 1;
  }, [analysis, color]);

  // Animate the playhead
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;

      // Clear only playhead region (redraw is handled by the static effect)
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);

      // Redraw waveform inline
      const samples = analysis.energySamples;
      const barCount = Math.min(samples.length, Math.floor(width / 3));
      const step = samples.length / barCount;
      const barWidth = width / barCount - 1;
      const midY = height / 2;

      if (samples.length > 0) {
        for (let i = 0; i < barCount; i++) {
          const sampleIndex = Math.floor(i * step);
          const energy = samples[Math.min(sampleIndex, samples.length - 1)];
          const barH = Math.max(2, energy * midY * 1.8);
          const x = i * (barWidth + 1);
          const progress = i / barCount;
          const playProgress = duration > 0 ? currentTime / duration : 0;

          ctx.globalAlpha = progress <= playProgress ? 0.85 : 0.3;
          ctx.fillStyle = color;
          ctx.fillRect(x, midY - barH / 2, barWidth, barH);
        }
        ctx.globalAlpha = 1;
      }

      // Playhead line
      if (duration > 0) {
        const playX = (currentTime / duration) * width;
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = 0.8;
        ctx.fillRect(playX - 1, 0, 2, height);
        ctx.globalAlpha = 1;
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current);
    };
  }, [analysis, color, currentTime, duration]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      aria-label={`Waveform for ${analysis.stemId} stem`}
    />
  );
}
