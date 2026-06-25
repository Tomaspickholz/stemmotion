# Instructions for Codex and AI coding agents

## Product intent

StemMotion is not primarily a stem separator. It is a design environment where sound layers become control signals for image, typography, effects and interaction. Every feature decision should be measured against this value proposition.

## Coding conventions

- **Language**: TypeScript strict mode everywhere. No `any` unless explicitly justified.
- **Framework**: Next.js 14 App Router. All client interactivity uses `"use client"` components.
- **State**: Zustand store in `apps/web/src/lib/store/useProjectStore.ts`. Do not add a second state system.
- **Style**: Tailwind CSS v3. Custom design tokens are defined in `tailwind.config.ts`.
- **Schema**: Zod schemas live in `packages/project-schema/src/index.ts`. All project JSON must be validated against `ProjectSchema` before use.
- **Tests**: Vitest. Keep tests co-located in `__tests__/` next to the module under test. No DOM tests — pure logic only in the test suite.
- **Commits**: conventional commits (`feat:`, `fix:`, `refactor:`, `docs:`).

## Project boundaries

| Directory | Purpose | Can import from |
|-----------|---------|-----------------|
| `packages/project-schema` | Zod schemas and domain types | `zod` only |
| `apps/web/src/lib/` | Pure domain logic (analysis, mapping, schema, store) | `@stemmotion/project-schema`, `zustand`, `uuid` |
| `apps/web/src/hooks/` | React hooks | `apps/web/src/lib/`, React |
| `apps/web/src/components/` | UI components | hooks, lib, `@stemmotion/project-schema` |
| `apps/web/src/app/` | Next.js pages and layout | components |
| `services/api` | FastAPI REST skeleton | nothing from `apps/web` |
| `services/worker` | FFmpeg/Demucs pipeline skeleton | nothing from `apps/web` |

## Architecture decisions

1. **Mock analysis is deterministic.** `generateAnalysis(stemId, duration)` always returns the same samples for the same inputs. No `Math.random()`. This makes tests reliable and prevents confusing the user with analysis that changes between loads.

2. **The mapping engine is a pure function.** `computeEffects(mappings, analysis, time, smoothedValues, volumes, active)` has no side effects other than mutating the `smoothedValues` object in-place (intentional, for performance inside the rAF loop). Tests cover all branches.

3. **CSS effects compose additively.** Multiple mappings targeting the same property add their deltas on top of the base value. The result is clamped per-property. Scale and filter properties stack; this is intentional and expected.

4. **Object URLs are cleaned up.** `setVideoFile` in the store revokes the previous object URL before creating a new one. Never bypass this.

5. **No auth / billing / collaboration in MVP.** Do not add these. They will be addressed after the core editor loop (capture → edit → export) is complete.

## Definition of done for each change

- The project builds (`npm run build` in `apps/web`).
- All tests pass (`npm test` in `apps/web`).
- No TypeScript errors in strict mode.
- No secret is committed.
- New state is represented in the project JSON schema.
- User-visible failures have clear messages.

## Task order for next milestones

1. Replace simulated stem energy with decoded audio analysis from the real video.
2. Connect `services/api` — upload endpoint, job queue, analysis result fetch.
3. Replace mock analysis in the store with API-provided data when available.
4. Implement MP4 export using FFmpeg and the same mapping schema as the preview.
5. Add keyboard shortcut system.
6. Add loop region to timeline.
