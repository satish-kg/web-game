# Slap Roulette — Stick-Man Celeb Slap Game

A lightweight React + Vite party game where you draft **6 celebrities** from a pool of **20** (3 you admire and 3 you despise), roll a 6-sided dice, and let the secret weighted algorithm decide which stick-man celebrity gets slapped!

## Run Locally

```bash
npm install
npm run dev
```

## Replacing Dummy Celebrity Faces

All 20 placeholder celebrity face images live in `public/faces/<celeb-id>.png`.

To use real celebrity photos downloaded from the internet:
1. Save each photo into `public/faces/` using the matching filename (see `public/faces/README.md` for all 20 filenames).
2. Refresh the browser — every photo is automatically cropped into a circular stick-man head!
