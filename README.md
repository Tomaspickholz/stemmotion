# StemMotion

StemMotion is an audiovisual design tool. Upload a video, simulate four audio stem tracks (vocals, drums, bass, other), and map each stem's energy to real-time visual effects on the video — scale, blur, brightness, saturation, contrast, translation, and rotation.

## Prerequisites

- Node.js 18+
- npm 9+

## Installation

```bash
cd apps/web
npm install
```

## Development

```bash
cd apps/web
npm run dev
# → http://localhost:3000
```

## Build

```bash
cd apps/web
npm run build
npm run start
```

## Tests

```bash
cd apps/web
npm test          # single run
npm run test:watch  # watch mode
```

52 tests across three suites:
- `src/lib/schema/__tests__/project.test.ts` — Zod schema validation and serialization
- `src/lib/analysis/__tests__/mock.test.ts` — deterministic mock audio analysis
- `src/lib/mapping/__tests__/engine.test.ts` — mapping engine calculations and CSS generation

## Lint

```bash
cd apps/web
npm run lint
```

## Editor workflow

1. Open the app and drop or browse to a local video file.
2. The four stem tracks (Vocals, Drums, Bass, Other) appear in the timeline with simulated waveforms.
3. Use **Mute** / **Solo** and the volume slider on each stem to control signal strength.
4. Click **+ Add** in the Mappings panel to create a reactive mapping.
5. Choose a source stem, source property (energy / transient / presence), and target visual property.
6. Tune intensity, threshold, smoothing, and invert to taste.
7. Press Play — the video plays and visual effects respond to the audio simulation in real time.
8. Click **Save** to download the project as a `.stemmotion.json` file.
9. Click **Open** to reload a saved project.

## Architecture overview

```
apps/web/               Next.js 14 + React 18 + Tailwind + Zustand
packages/project-schema Zod schemas shared between app and future API
services/api            FastAPI skeleton (not yet connected)
services/worker         FFmpeg + Demucs worker skeleton (not yet connected)
docs/                   Product and architecture documentation
```

## Current limitations

- Audio analysis is simulated. No real stem separation runs in the browser yet.
- No video export. The rendered effects are preview-only.
- No backend. Project state is serialized to local JSON only.
- Waveform canvas rescales on resize but does not auto-detect window resize.
- Only desktop widths (1280 px+) are fully tested.

## Next milestones

1. Connect `services/api` for video upload and Demucs processing.
2. Replace mock analysis with real per-stem energy / beat JSON from the worker.
3. Implement MP4 export using the same mapping schema as the preview.
4. Add keyboard shortcuts for play/pause, loop region, and mapping toggle.
