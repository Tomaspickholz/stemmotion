"use client";

import { Header } from "@/components/editor/Header";
import { VideoStage } from "@/components/editor/VideoStage";
import { PlaybackControls } from "@/components/editor/PlaybackControls";
import { Timeline } from "@/components/editor/Timeline";
import { MappingPanel } from "@/components/editor/MappingPanel";

export default function EditorPage() {
  return (
    <div className="flex flex-col h-full bg-surface overflow-hidden">
      {/* Top bar */}
      <Header />

      {/* Main editor area */}
      <div className="flex flex-1 min-h-0">
        {/* Left / center: video + timeline */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Video panel */}
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 p-4 min-h-0">
              <VideoStage />
            </div>
            <PlaybackControls />
          </div>

          {/* Timeline */}
          <div className="shrink-0 max-h-[280px] overflow-y-auto">
            <Timeline />
          </div>
        </div>

        {/* Right sidebar: mapping panel */}
        <MappingPanel />
      </div>
    </div>
  );
}
