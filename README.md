# KING PERAJA 2026 — V18
GitHub Pages static website.

PATCH
- Three separate organiser tabs: U12 Sesi 1 (gid 1950531016), U12 Sesi 2 (gid 1720398925), and OPEN (gid 1051496094).
- Read-only Google Visualization queries select only B (name) and D (participation code). No organiser data, permissions, or email columns are changed or requested.
- One distinct valid code corresponds to one slot. S1, S2 and T prefixes are validated against the matching tab; duplicates, missing and malformed codes are flagged. Capacity 128 per session.
- Names only, uppercase. Auto refresh every 60 seconds while visible; manual refresh available.
- Keeps V17 (including the three-second Lucky Draw rotation, schedule, countdown, camera photobooth and all assets).

GITHUB PAGES UPDATE
Replace only peserta.js and peserta.html in the folder containing index.html. Keep all other files, especially your current data.js and Challonge links. Commit changes; after deployment, reload the participant page.
If starting from scratch, upload the contents of the complete archive, not its containing folder.

V19 UPDATE
- Added live horizontal capacity chart for all three sessions, showing registered slots, available slots and percentage occupied.
- White search input and white participant table, dark text; responsive layout.
- Replace peserta.html and peserta.js and add roster-capacity.css in the same directory as index.html. No other changes required.

V20 UPDATE
- Removed separate capacity chart panel. Each session card now has a live capacity bar directly below its existing registration count.
- Preserves V19 white search field and white name table.
- Replace peserta.html, peserta.js and roster-capacity.css. No other files need changes.

V21 PHOTOBOOTH UPDATE
- Mandatory orientation choice before opening camera or selecting a photo.
- Composited live camera on the existing frame canvas; camera view and captured image share crop and zoom. Capture/switch/stop controls below the frame.
- Preserves V20 participant page and the approved frame graphics.
- Replace photobooth.html and booth.js, and add booth-live.css. No other files need updating.
- Camera permission and actual hardware support depend on the user's browser/device; tests used an artificial moving stream only.

V30 — PERATURAN & NOTIS
- Added peraturan.html and peraturan.css with all nine revised sections, original notice image and full-size image link.
- All navigation menus, homepage shortcut & card, participant page reminder and competition schedule updated.
- Registration verification starts at 9.00 AM (U12 S1), 1.00 PM (U12 S2), 7.00 PM (OPEN). Match start times unchanged.
- Swiss round count and knockout/final point target not specified; not imposed.
- Upload all extracted V30 update ZIP contents to the existing repository root, respecting the assets/notis/ path. No deletion of existing assets. Google Sheets, participant scripts, camera, Lucky Draw, and Challonge targets unchanged.

V31: Refined Item 1 (attendance, stickers and participant numbers), Item 6 (recommended shoes) and organiser clarification note. Cumulative V30 update; upload extracted files to repository root.

V32 — ARENA GALLERY (LOCAL DEMO)
- Replaces homepage Photo Booth card and navigation entry with Arena Gallery. Photo Booth remains accessible at photobooth.html and through Gallery. Original camera/download code unchanged.
- Local-only IndexedDB prototype: up to three JPEG/PNG/WebP pictures (10 MiB each) or one MP4 (30 MiB, 30 seconds); optional caption 200 characters; image compression budget 500 KiB and thumbnail budget 150 KiB; 12 items per page; manual video playback.
- "Kongsi ke Arena Gallery (demo)" sends a local framed image draft to the gallery. Nothing is sent to a cloud service. This does NOT implement cross-user uploads, public moderation, or shared gallery; those require a configured storage and backend. Explicit demo notice remains visible.
- V32 is cumulative from V31; upload extracted files to repository root to preview the local demo only. No organiser sheets changed.
- Static QA: all local links valid; homepage adds 25 raw HTML bytes / 14 gzip bytes (same 9 initial resource references); gallery scripts/CSS not loaded by homepage. 9 validation unit tests and 4 image compression budget simulations using Sharp passed. Real browser/mobile loading times and IndexedDB/camera end-to-end were not tested because a working local browser was not available.

V33 — FOTO BERBINGKAI SAHAJA
- Arena Gallery accepts one official Photo Booth image and mandatory caption (1–200 characters). No unrestricted upload or video. Choose photo/camera and orientation in Photo Booth, then share from the completed frame preview. A new local demo database excludes prior unframed images and videos without deleting old data.
- Rules & Notice card action has black text on yellow background. Styles/scripts cache version bumped. No new homepage assets.
- Still a per-device demo; no cloud storage or shared public moderation. Validation is client-side, not a server security guarantee. Browser camera and IndexedDB end-to-end are untested. 12 validation unit cases passed; static checks passed.
- Cumulative update from V32, extract into existing GitHub repository root. Preserve all existing assets and organiser data.
