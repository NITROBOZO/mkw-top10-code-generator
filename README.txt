MKW Top 10 Studio — standalone Linux and Windows 10 application

On Linux, install the npm dependencies and run ./start.sh from this folder.
On Windows 10, extract the Windows ZIP and open MKW Top 10 Studio.exe; see
README-Windows.txt. The packaged app includes its own runtime and downloader.
Choose region, cup and category, then Load leaderboards. Select a track.
Download all ghosts, select a highlight, choose your game region and generate.
Export writes numbered RKG files, top10.txt and a leaderboard.json source manifest
into a new folder; existing exports are never overwritten.

The initial dropdowns mirror regions exposed by MKWLeaderboards. Paste a specific
leaderboard URL for other supported site routes or historical dates. Missing
ghost links use default Miis; names, times and flags still come from the table.
Downloaded ghosts supply their original Miis. Boards with fewer than ten entries are supported.
Player display names can be edited to fit the game's ten UTF-16 code unit limit.
RKG order follows the website, never download completion order.

Generator source: tt-rec-tools/customtop10, dev commit
6f79d0774b40ddc86232d0237dafb8f34aad269f, MIT license included in tt-rec-tools/LICENSE.
https://github.com/AtishaRibeiro/TT-Rec-Tools/tree/dev/customtop10
Rankings: https://mkwleaderboards.com/leaderboards
Ghost downloads: Chadsoft, MKWLeaderboards-hosted run files, and other direct
HTTPS .rkg links supplied by the leaderboard. HTTPS redirects are followed;
downloads must contain an RKGD header and enough data for the Mii fields.

Source checkouts use the local npm Electron dependency. Packaged Windows builds
are self-contained. The application does not change Auto-TT-Recorder.
The country/continent filter controls the globe position as well as the ranking
source. Grouped regions without an exact upstream globe coordinate use Belgium
as the fallback center; inspect the title/location before recording.

Bulk leaderboard recording
--------------------------
Select the desired region and the ISO game region, then click
"Export all tracks and categories" at the bottom of the window.
This automatically visits all 32 tracks, regardless of the selected cup, and
compares Non-shortcut and Unrestricted for each track, plus Alternative only
for Grumble Volcano (12) and N64 DK's Jungle Parkway (27). Identical ordered entries (ghost
links, player names, times, and flags) produce only one code/recording job.
Category priority is Non-shortcut, Unrestricted, then Alternative; duplicates
are linked to the retained category in report.json. Different tracks are never
deduplicated against each other. No highlight is generated. Ghost downloads are cached within
the session. Missing RKGs and failed downloads use default Miis and are listed
in report.json under defaultMiis. Up to 66 jobs are possible; empty boards do not create
jobs. batch.json is the Auto-TT-Recorder queue. Each job has an automatically
chosen bootstrap RKG used solely to prepare the old recorder's game save. If no
ghost is downloadable, a local placeholder is used with the correct track ID
and recalculated CRC. It is never displayed in the Top 10 or played as a race.

In Auto-TT-Recorder click "Record leaderboard batch (no races)", choose the
exported batch.json and matching MKW ISO/WBFS, and start. Each completed list
is held for 240 frames (about four seconds), closed with B, and recorded until
the list has finished its exit animation. Each clip is saved as a separate MKV beside
batch.json in a new recordings directory. The queue records the full list,
never a ghost-detail scene or a race. Stop batch cancels recording/encoding.
Each failed job gets a log and the queue continues; failures.json lists them.
The main recorder and batch window share a saved Recording GPU selection.
The legacy Dolphin uses Mesa Zink for Vulkan rendering. Batch output follows
the primary monitor resolution and aspect ratio. Clips stop in the clear gap
after the list vanishes and before the track selection menu returns.
The batch window's "No music" checkbox disables leaderboard background music
for every job while retaining menu and transition sound effects.
Completed clips are automatically merged in queue order without re-encoding
into all-leaderboards.mkv. If jobs failed, the merged file is instead called
leaderboards-partial.mkv. Original clips remain available.

Verification: bulk orchestration checked against saved HTML/RKG fixtures;
one PAL in-game leaderboard-only capture completed and encoded successfully.
Other game regions and a full live 96-board download/recording remain untested.
