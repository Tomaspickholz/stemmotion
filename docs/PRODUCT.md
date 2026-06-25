# StemMotion — Product Definition

## Problem

Motion designers, VJs, and audiovisual artists want to create work where sound drives image. Today this requires either expensive specialist software (After Effects + AudioWave), complex programming environments (TouchDesigner, Max/MSP), or hand-keyed animation that breaks the creative flow.

There is no browser-based, design-friendly tool that lets a non-programmer map audio stems to visual properties with immediate, interactive feedback.

## Audience

Primary users for the MVP:
- **Audiovisual designers** — want to synchronize video effects to music without writing code.
- **Motion designers** — already work in timeline-based tools; StemMotion extends that to audio-reactivity.
- **Digital artists and VJs** — perform live with visuals; need fast, intuitive stem-to-effect routing.
- **Design students** — exploring the intersection of sound and image in coursework or portfolio projects.

Secondary users:
- Musicians producing music videos who want auto-reactive effects.
- Educators teaching audiovisual relationships in design or media programs.

## Value proposition

StemMotion turns each audio stem into a control signal. A designer selects a stem (vocals, drums, bass, or other), chooses what to listen to (energy, transient hits, or presence), and maps that signal to a visual property (scale, blur, saturation, etc.) with simple threshold, intensity, and smoothing controls. The result plays back in real time in the browser with no rendering wait.

The core insight: **sound as a design material**, not just a soundtrack.

## MVP scope (v0.1)

- [x] Upload and play a local video file.
- [x] Display four audio stem tracks with simulated analysis.
- [x] Per-stem mute, solo, and volume controls.
- [x] Waveform / energy visualization per stem synchronized to playback.
- [x] Reactive mapping editor: source stem + property → target visual property.
- [x] Visual properties: scale, blur, brightness, saturation, contrast, translateX, translateY, rotation.
- [x] Real-time effect preview at 60 fps via `requestAnimationFrame`.
- [x] Intensity, threshold, smoothing, and invert parameters per mapping.
- [x] Multiple simultaneous mappings.
- [x] Save and load project state as versioned JSON.
- [x] Keyboard shortcut: Space to play/pause.

## Non-goals for v0.1

- Real stem separation (Demucs). Analysis is simulated and deterministic.
- Video export / rendering to MP4.
- Authentication, user accounts, cloud storage.
- Multiplayer or collaboration.
- Mobile layout.
- Timeline keyframes or automation curves.

## Future possibilities

- **Real stem separation** via Demucs in a backend worker.
- **Export to MP4** using FFmpeg to apply the same effects to the rendered video.
- **Typography effects** — map audio to font weight, size, color, or letter-spacing.
- **Multi-layer**: apply effects to image layers in addition to the video.
- **Keyframe automation**: mix reactive and keyframed property changes.
- **Live mode**: use microphone input or live audio stream as the source.
- **Preset library**: share and discover reactive mapping presets.
