"use client";

import { useCallback, useRef } from "react";
import { useProjectStore } from "@/lib/store/useProjectStore";
import { Button } from "@/components/ui/Button";

export function Header() {
  const projectName = useProjectStore((s) => s.project.name);
  const setProjectName = useProjectStore((s) => s.setProjectName);
  const setVideoFile = useProjectStore((s) => s.setVideoFile);
  const getProjectJSON = useProjectStore((s) => s.getProjectJSON);
  const loadProjectJSON = useProjectStore((s) => s.loadProjectJSON);
  const videoUrl = useProjectStore((s) => s.videoUrl);

  const loadInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleSave = useCallback(() => {
    const json = getProjectJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectName.replace(/\s+/g, "-").toLowerCase()}.stemmotion.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [getProjectJSON, projectName]);

  const handleLoad = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result;
      if (typeof text === "string") loadProjectJSON(text);
    };
    reader.readAsText(file);
    e.target.value = "";
  }, [loadProjectJSON]);

  const handleVideoChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) setVideoFile(file);
      e.target.value = "";
    },
    [setVideoFile]
  );

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-border bg-surface-1 shrink-0">
      {/* Brand + project name */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-accent flex items-center justify-center" aria-hidden="true">
            <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6Z" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-white">StemMotion</span>
          <span className="text-zinc-600 text-sm hidden sm:inline">—</span>
        </div>

        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          className="text-sm text-zinc-300 bg-transparent border-none outline-none focus:text-white w-40 truncate hidden sm:block"
          aria-label="Project name"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Replace video */}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => videoInputRef.current?.click()}
          aria-label="Upload or replace video"
        >
          <UploadIcon />
          {videoUrl ? "Replace video" : "Load video"}
        </Button>
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          className="sr-only"
          onChange={handleVideoChange}
          aria-label="Select video file"
        />

        {/* Load project */}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => loadInputRef.current?.click()}
          aria-label="Load project from JSON"
        >
          Open
        </Button>
        <input
          ref={loadInputRef}
          type="file"
          accept=".json,.stemmotion.json"
          className="sr-only"
          onChange={handleLoad}
          aria-label="Select project JSON file"
        />

        {/* Save project */}
        <Button size="sm" variant="default" onClick={handleSave} aria-label="Save project as JSON">
          Save
        </Button>
      </div>
    </header>
  );
}

function UploadIcon() {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
  );
}
