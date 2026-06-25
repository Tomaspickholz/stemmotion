"use client";

import { useEffect, useRef, useCallback } from "react";
import { useProjectStore, selectStemActive, selectStemVolumes } from "@/lib/store/useProjectStore";
import {
  computeEffects,
  buildCSSTransform,
  buildCSSFilter,
  type EffectValues,
} from "@/lib/mapping/engine";
import type { StemId } from "@stemmotion/project-schema";

interface UseAnimationLoopOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onEffects?: (effects: EffectValues) => void;
}

export function useAnimationLoop({ videoRef, onEffects }: UseAnimationLoopOptions) {
  const rafRef = useRef<number | null>(null);

  const getState = useProjectStore.getState;

  const tick = useCallback(() => {
    const video = videoRef.current;
    const {
      project,
      analysis,
      smoothedValues,
      setCurrentTime,
      setPlaying,
    } = getState();

    if (video) {
      const t = video.currentTime;
      setCurrentTime(t);

      const stemActive = selectStemActive(project.stems);
      const stemVolumes = selectStemVolumes(project.stems);

      const effects = computeEffects(
        project.mappings,
        analysis as Record<StemId, import("@stemmotion/project-schema").StemAnalysis>,
        t,
        smoothedValues,
        stemVolumes,
        stemActive
      );

      if (video) {
        const transform = buildCSSTransform(effects);
        const filter = buildCSSFilter(effects);
        if (video.style.transform !== transform) video.style.transform = transform;
        if (video.style.filter !== filter) video.style.filter = filter;
      }

      onEffects?.(effects);

      // Sync isPlaying state
      if (!video.paused !== getState().isPlaying) {
        setPlaying(!video.paused);
      }
    }

    rafRef.current = requestAnimationFrame(tick);
  }, [videoRef, getState, onEffects]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [tick]);
}
