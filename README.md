# KING PERAJA 2026 — V17
GitHub Pages static website.

CHANGES
- Golden Ticket and Silver Ticket rotate automatically every three seconds within a single modal. Opens once per browser-tab session, can be reopened by Lucky Draw button, closed by button/Escape/backdrop, and manually navigated or paused.
- Participant page displays uppercase names only, with name search and 60-second auto-refresh.
- Live entry counts from organiser's U12 and OPEN Google Sheets tabs. S1 and S2 are classified using the existing participation code. Capacity 128 per session, remaining is capacity minus registered slots, clamped to zero. The code is read only to classify and calculate slots; it is not rendered or used as a search field. Multiple slots per registration may yield one displayed name. Unclassifiable rows or duplicate codes trigger a caution. No changes to any spreadsheet cells or access settings.
- The source Google Sheet remains viewable to those with its link; hiding codes in the front-end is not equivalent to restricting source access.
- Live browser test completed: both images loaded and automatic rotation, manual navigation, closing and reopening worked. Roster read from both tabs, each category switched correctly, list was one uppercase name column.
- Retains event schedule, assets, location, countdown, photobooth and other subpages.

GITHUB PAGES UPDATE
1. Extract this archive.
2. If the previous website works, upload/replace ONLY index.html, peserta.html, peserta.js, script.js and style.css in the same folder as index.html. Also upload assets/lucky-draw/silver-ticket.png inside the existing assets/lucky-draw folder (keep golden-ticket.png).
3. If a full install is required, upload contents of the archive, not its enclosing folder. Do not delete existing assets. If you have added Challonge URLs to data.js, retain your existing data.js rather than overwriting it.
4. Commit changes and let GitHub Pages deploy. Open the website and test the Lucky Draw button and Peserta menu. Camera requires HTTPS and user permission.
