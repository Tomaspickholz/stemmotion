# StemMotion

StemMotion is an experimental audiovisual design tool. Upload a video, separate its audio into stems, and map audio behavior to visual effects and interaction.

## Current prototype

The repository starts with a browser-based interactive prototype and backend service skeletons.

- Load a local video in the browser.
- Simulate four stems: vocals, drums, bass and other.
- Mute, solo and adjust each stem.
- Map stem energy to scale, blur, saturation and brightness.
- Preview the result in real time.

The initial prototype uses simulated analysis so the product interaction can be validated before GPU processing is connected.

## Run the prototype

```bash
cd apps/web
python -m http.server 3000
```

Open `http://localhost:3000`.

## Architecture

- `apps/web`: interactive audiovisual editor prototype.
- `services/api`: FastAPI project API skeleton.
- `services/worker`: future FFmpeg, Demucs and analysis worker.
- `docs/PRODUCT.md`: product definition and scope.
- `docs/ARCHITECTURE.md`: technical plan.
- `AGENTS.md`: instructions for Codex and coding agents.

## Recommended next milestone

Replace simulated stem energy with decoded audio analysis, then connect the asynchronous processing API.
