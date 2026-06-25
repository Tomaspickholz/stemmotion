# Architecture

## Components

### Web editor

- React/Next.js and TypeScript in the target implementation.
- Web Audio API for playback and local preview.
- Canvas/WebGL for visual processing.
- Project state stored as versioned JSON.

### API

- FastAPI.
- Creates projects and signed upload URLs.
- Creates processing and render jobs.
- Returns job progress and asset metadata.

### Worker

- FFmpeg extracts and normalizes audio.
- Demucs separates stems.
- librosa or Essentia calculates energy, beats and transients.
- Results are written to object storage and project metadata.

### Persistence

- PostgreSQL for project and job records.
- S3-compatible object storage for media.
- Redis-backed queue for processing jobs.

## Processing lifecycle

1. Client uploads source media directly to object storage.
2. API records the asset and queues an analysis job.
3. Worker extracts audio, creates stems and analysis JSON.
4. API exposes ready assets to the editor.
5. Render jobs replay the project mappings against source media.

## Important constraint

Preview and export must interpret the same mapping schema. Visual differences between browser preview and rendered output should be treated as defects.
