MKW Top 10 Studio for Windows 10 (64-bit)
===========================================

1. Extract the entire ZIP to a normal folder. Do not run it from inside the ZIP.
2. Open "MKW Top 10 Studio.exe".
3. If Windows SmartScreen appears, choose More info, then Run anyway. This is an
   unsigned community build, so Windows cannot identify a publisher.

The application is self-contained. It does not need Wine, curl, Node.js, npm,
Python, or a separate Electron installation. An internet connection is needed
to load MKWLeaderboards pages and download RKG ghosts.

Single leaderboard:
- Pick the country/continent, cup and category, then load the leaderboard.
- Download the ghosts, optionally choose a highlighted entry, and generate.
- Export creates a new folder containing top10.txt, leaderboard.json, and every
  downloaded RKG. Missing ghosts use the default Mii as on Linux.

All leaderboards:
- Pick the country/continent and the ISO region.
- Click "Export all 32 tracks and unique categories".
- Choose an output folder and leave the app open while it downloads.
- The resulting batch.json is compatible with the Windows Auto-TT-Recorder
  leaderboard-batch integration.

Output is always written below the folder you choose. Existing exports are not
overwritten.
