# TTO House Cup

- `index.html`: the website (GitHub Pages)
- `apps-script/Code.gs`: stores the points in a Google Sheet

## Setup
1. New Google Sheet, then Extensions > Apps Script. Paste `apps-script/Code.gs`.
2. Run `setup`. Put a staff password in Settings B1 (optional logo link in B2).
3. Deploy > New deployment > Web app. Execute as: Me. Access: Anyone.
4. Paste the `/exec` link into `API_URL` in `index.html`.
5. GitHub: Settings > Pages > Deploy from a branch > `main` / root.

## Links
- Students: https://fahgorissen-hash.github.io/TTO-house-cup/
- Teachers: add `?teacher=1`
- One year: `?year=2`. One class: `?class=2HT`. Combine with `&`.

Never put the password in this repository: it is public.
