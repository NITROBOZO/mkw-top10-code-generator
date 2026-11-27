# MKW Top 10 Code Generator

MKW Top 10 Studio generates Mario Kart Wii Top 10 Gecko codes directly from
[MKWLeaderboards](https://mkwleaderboards.com/leaderboards). It can download a
single leaderboard or export every unique category across all 32 tracks for a
country, continent, or the worldwide rankings.

## Windows 10

Download the Windows ZIP from the latest GitHub release, extract the entire
archive, and open `MKW Top 10 Studio.exe`. The packaged application is
self-contained and does not require Wine, curl, Node.js, Python, or a separate
Electron installation.

The all-tracks export produces a `batch.json` compatible with the leaderboard
batch feature in the Windows and Linux Auto-TT-Recorder integration.

## Features

- Single Top 10 Gecko-code generation with an optional highlighted player
- Direct Chadsoft and MKWLeaderboards RKG downloads
- Default-Mii fallback when a ranking has no downloadable ghost
- Worldwide, continental, and country leaderboard filters
- All-32-track export with duplicate categories automatically omitted
- PAL, NTSC-U, NTSC-J, and NTSC-K code generation
- Native Windows and Linux path and network handling

## Build from source

Clone the repository and its TT-Rec-Tools submodule, then install dependencies:

```bash
git clone --recurse-submodules https://github.com/NITROBOZO/mkw-top10-code-generator.git
cd mkw-top10-code-generator
npm install
npm start
```

Create the Windows x64 ZIP with:

```bash
npm run dist:win
```

The generator code is based on the MIT-licensed
[TT-Rec-Tools customtop10](https://github.com/AtishaRibeiro/TT-Rec-Tools/tree/dev/customtop10)
by Atisha Ribeiro/WhatisLoaf. The exact submodule revision used by this project
is retained in Git.

More detailed usage and recording-integration notes are in [README.txt](README.txt).
