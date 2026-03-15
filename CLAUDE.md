# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start development server at localhost:3000
npm run build     # Production build
npm run start     # Run production build
npm run lint      # ESLint check
```

No automated tests exist yet. If adding tests, document the framework and add scripts to `package.json`. Prefer co-located test files (`ComponentName.test.tsx`).

## Architecture

**Site-Coral** is a digital hymnal for "Coro Adventista" — a Next.js App Router app where choir members study vocal parts via sheet music (PDF) and isolated audio tracks.

**Routes:**
- `/` → redirects to `/songs`
- `/songs` → song list
- `/songs/[slug]` → song detail with `SheetMusicViewer` + `AudioMixer`

**Data flow:** Static data in `src/data/songs.ts` → page components → audio/PDF rendering. No backend or API calls.

**Audio system (`AudioMixer.tsx`):** The most complex component (16KB). Uses Web Audio API with GainNodes for per-track volume/mute/solo. Supports two playback modes — local MP3s via Web Audio API and YouTube via IFrame API. Playback state is managed with refs (not state) for synchronous access inside audio callbacks. `YouTubeAudioPlayer.tsx` wraps the YouTube IFrame and syncs mute state with the main mixer.

**Key conventions:**
- `src/types/song.ts` defines `Song`, `VoicePart`, and `TrackKey` — use these when dealing with voice parts
- `cn()` from `src/lib/utils.ts` for merging Tailwind classes
- shadcn/ui components live in `src/components/ui/`
- PDFs go in `public/scores/`, audio files in `public/audio/`
- Song metadata (title, composer, slugs, file paths) is defined in `src/data/songs.ts`

**Styling:** Tailwind CSS 4 with shadcn/ui (base-nova). Custom CSS variables in `globals.css` including `paper-shadow` for card depth effects. Fonts: Crimson Text and EB Garamond via Google Fonts.

## Commit Style

Use Conventional Commits matching the existing history: `feat:`, `fix:`, `refactor:`. PRs should include screenshots for visual changes.
