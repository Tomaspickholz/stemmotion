# Instructions for Codex

## Product intent

StemMotion is not primarily a stem separator. It is a design environment where sound layers become control signals for image, typography, effects and interaction.

## MVP principles

1. Preserve immediate visual feedback.
2. Keep project state serializable as JSON.
3. Separate media processing from the web request lifecycle.
4. Prefer small, testable changes.
5. Do not add authentication, billing or collaboration before the editor loop works.

## Current task order

1. Convert `apps/web` into a typed React/Next.js application without changing the interaction model.
2. Implement a shared project schema.
3. Add waveform visualization and synchronized playback.
4. Implement upload and processing job endpoints in FastAPI.
5. Add a local worker pipeline using FFmpeg.
6. Integrate Demucs behind an optional GPU worker.
7. Render a project to MP4 using the same serialized rules used by preview.

## Definition of done for each change

- The project runs locally from documented commands.
- No secret is committed.
- New state is represented in the project JSON schema.
- User-visible failures have clear messages.
- Processing jobs are retry-safe.
- Add or update tests when logic changes.

## Key domain model

A project contains:

- source video metadata;
- stems and audio asset references;
- time-series analysis for each stem;
- mappings from a source signal to a visual target;
- export settings.

Example mapping:

```json
{
  "source": "bass.energy",
  "range": [0, 1],
  "target": "video.scale",
  "output": [1, 1.08],
  "smoothing": 0.2
}
```
