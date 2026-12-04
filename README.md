# Slap Roulette — Stick-Man Indian Celeb Slap Game

A lightweight React + Vite party game where you draft **6 celebrities** from **20 Indian celebs** (3 you admire and 3 you despise), roll a 6-sided dice, and let the secret weighted algorithm decide which stick-man celebrity gets slapped!

## Run Locally

```bash
npm install
npm run dev
```

## Replacing Dummy Celebrity Faces (Normal & Angry/Slap)

Each of the 20 celebrities has **two** face images in `public/faces/`:
1. `<celeb-id>-normal.png` — shown normally (idle, nervous, cheering, selection screen)
2. `<celeb-id>-slap.png` — shown in the slap pose and popping slap modal

Overwrite either file in `public/faces/` keeping the exact filename (see `public/faces/README.md` for all 20 IDs) and refresh the browser.

## Replacing Celebrity Audio Clips (3 Tiers per Celeb)

Each celebrity supports **three** reaction audio clips in `public/audio/` (see `public/audio/README.md`):
1. `<celeb-id>.mp3` — default slap reaction
2. `<celeb-id>-consecutive.mp3` — played when slapped multiple consecutive rounds in a row
3. `<celeb-id>-black.mp3` — played when slapped after their face has already turned **Blackened**

Drop `.mp3` files into `public/audio/` with matching names — any missing `.mp3` automatically falls back to its `.wav` placeholder clip.
