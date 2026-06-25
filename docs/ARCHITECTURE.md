# StemMotion — Architecture

## Frontend architecture (`apps/web`)

### Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14, App Router, React 18 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v3 with custom design tokens |
| State | Zustand v4 |
| Schema validation | Zod v3 |
| Unique IDs | uuid v10 |
| Tests | Vitest v1 |

### Directory structure

```
src/
  app/
    layout.tsx        Root layout with fonts and metadata
    page.tsx          Editor page (composes all panels)
    globals.css       Tailwind directives, scrollbar styles, range inputs
  components/
    editor/
      Header.tsx          Project name, save/load/upload actions
      VideoStage.tsx      Video element + drop zone
      PlaybackControls.tsx  Seek bar, play/pause, time display
      Timeline.tsx          Stem track list container
      StemTrack.tsx         Per-stem row: mute/solo/volume/waveform/level
      WaveformCanvas.tsx    Canvas-based waveform with animated playhead
      MappingPanel.tsx      Mapping list + inline editor
      MappingEditor.tsx     Form for one mapping's parameters
    ui/
      Button.tsx   Variants: default, ghost, active, danger
      Slider.tsx   Labeled range input
      Select.tsx   Dark-themed select element
  hooks/
    useAnimationLoop.ts   rAF loop: reads video.currentTime, applies CSS effects
  lib/
    analysis/
      mock.ts       Deterministic stem energy profiles, sampleEnergy, sampleTransient
    mapping/
      engine.ts     computeEffects, buildCSSTransform, buildCSSFilter
    schema/
      (re-exports from @stemmotion/project-schema)
    store/
      useProjectStore.ts  Zustand store: project state, analysis data, video URL
    utils.ts        cn(), formatTime(), clamp()
```

### Animation loop

```
requestAnimationFrame → useAnimationLoop
  ↓ reads video.currentTime
  ↓ computeEffects(mappings, analysis, time, smoothedValues, volumes, active)
      ↓ per mapping: sampleEnergy/Transient/Presence → exponential smoothing → mapToTargetValue
  ↓ buildCSSTransform + buildCSSFilter → apply to video.style
  ↓ setCurrentTime(t) → triggers WaveformCanvas playhead re-render
```

Smoothing state is stored in a plain `Record<string, number>` object (`smoothedValues`) that is mutated in-place inside the rAF loop — intentionally avoiding React state updates at 60 fps.

### Project schema

```typescript
{
  version: 1,
  name: string,
  video: { name: string, duration: number },
  stems: [{
    id: "vocals" | "drums" | "bass" | "other",
    name: string, volume: number, muted: boolean, solo: boolean
  }],
  mappings: [{
    id: uuid,
    sourceStemId: StemId,
    sourceProperty: "energy" | "transient" | "presence",
    targetProperty: "scale" | "blur" | "brightness" | "saturation" |
                    "contrast" | "translateX" | "translateY" | "rotation",
    threshold: number,    // 0–1, source must exceed this to activate
    intensity: number,    // 0–2, scales the output range
    smoothing: number,    // 0–0.99, exponential moving average factor
    invert: boolean,
    enabled: boolean
  }]
}
```

### Audio analysis (mock)

Until the real Demucs pipeline is connected, `generateAnalysis(stemId, duration)` produces `duration * 30` deterministic energy samples per stem using stem-specific mathematical profiles:

- **Drums**: sharp transients at 120 BPM with hi-hat off-beats. Transient markers recorded for every rise > 0.4.
- **Bass**: slow sinusoidal swells locked to beat subdivisions.
- **Vocals**: phrase-level arcs with mid-frequency detail and a breath gap every 4 s.
- **Other**: ambient, slowly varying background texture.

No `Math.random()` is used. The same `(stemId, duration)` pair always produces the same array.

## Future integration: backend

### Planned pipeline

```
Video upload (browser)
  → POST /api/jobs        (services/api — FastAPI)
  → S3-compatible storage (pre-signed URL)
  → Redis job queue
  → Worker picks up job   (services/worker)
      → FFmpeg: extract audio, normalize
      → Demucs: separate into 4 stems
      → librosa / Essentia: compute energy[], beats[], transients[]
      → Write analysis JSON to storage
  → API exposes analysis URL to editor
  → Editor replaces mock analysis with real data
```

### Key constraint

The mapping schema is shared between browser preview and FFmpeg export. A mapping that produces `scale(1.08)` in the browser must produce exactly the same transform on the rendered frame at the same timestamp. Any divergence is a defect.

### Export strategy

1. Worker replays mappings frame-by-frame using the same `computeEffects` logic (compiled to Node or Python).
2. Each frame is composited via FFmpeg `scale`, `eq`, `gblur`, and `rotate` filters.
3. Audio stems are mixed back at their saved volume levels.
4. Output is written as H.264/AAC MP4.

## API skeleton (`services/api`)

FastAPI application with placeholder endpoints:
- `POST /api/projects` — create project record
- `POST /api/jobs` — queue analysis job
- `GET /api/jobs/{id}` — poll job status
- `GET /api/projects/{id}/analysis` — fetch analysis JSON

## Worker skeleton (`services/worker`)

Python pipeline stub:
- `extract_audio(video_path)` — FFmpeg WAV extraction
- `separate_stems(audio_path)` — Demucs inference
- `analyze_stem(stem_path)` — librosa energy + beat analysis
- `write_analysis(project_id, analysis)` — write to storage
