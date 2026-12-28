# KING PERAJA 2026

GitHub Pages static website. Upload the contents (not the containing directory). To retain existing /peraja%20web/ URL, upload inside the existing peraja web directory. To publish from root, place index.html, all sibling HTML/JS/CSS and assets directly at repository root. Do not remove assets. Camera requires HTTPS and user permission.

V15 — SENARAI PESERTA
- peserta.html reads the organiser's existing OPEN and U12 Google Sheets tabs, using Google Visualization read-only query (B=name, D=participation code).
- No Google Sheets cells or sharing settings are changed. Website only renders the name and participation code in uppercase.
- U12 code prefix S1 / S2 determines session; OPEN uses OPEN tab. Multiple recognised code entries in a cell are shown individually.
- Search, manual refresh, automatic refetch every minute while visible, last successful fetch time, error state. No locally embedded real participant names.
- For GitHub Pages, upload these four files to the same folder as the existing website: peserta.html, peserta.js, script.js, style.css. Full package contains existing assets, too. Retain your existing data.js if you have since filled in the Challonge URLs.
- Confirm publication consent for under-12 participants and that participation codes may be published.
- Google Sheet must remain viewable without login. If the source structure or sharing changes, check the two required columns. Live endpoint could not be verified in this environment; test after uploading.
