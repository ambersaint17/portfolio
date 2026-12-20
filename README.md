# Amber Saint · Portfolio v2

Static site (no build step) + four small Vercel serverless functions. Light/dark themes, live GitHub graph, live Discord member counts, visitor counter, "Ask Claude" button, sponsor section and a dithered-globe footer. 

## Deploy (5 minutes)
1. Drag the contents of this folder into a new GitHub repo (or replace your current one) and commit.
2. Import the repo on [vercel.com/new](https://vercel.com/new). Framework preset: **Other**. No build command.
3. Add environment variables (Project → Settings → Environment Variables):

| Variable | Needed for | Notes |
|---|---|---|
| `CONTACT_WEBHOOK_URL` | Contact form | A Discord channel webhook URL (same as your old site) |
| `GITHUB_TOKEN` | GitHub graph (optional) | Token with no scopes; raises the rate limit |
| `KV_REST_API_URL` + `KV_REST_API_TOKEN` | Visitor counter | Easiest: Vercel → Storage → **Upstash Redis** → connect to the project. Without it the visitor numbers stay hidden |

4. Turn on **Vercel Web Analytics** and **Speed Insights** (Project → Analytics) if you want those too.

## Sponsorship
- Enable GitHub Sponsors at https://github.com/sponsors/ambersaint17 (Settings → Sponsorship). `.github/FUNDING.yml` then shows the Sponsor button on this repo.
- Put the same `FUNDING.yml` in your Tower repo (`-OPEN-Tower/.github/FUNDING.yml`) so people can sponsor from there too.
- Tiers shown on the site live in `js/data/site.js` (`tiers`). Make them match the tiers you create on GitHub.
- When someone sponsors, add `{ name: 'Their name', url: 'https://…' }` to `sponsors` in `js/data/site.js` and they appear on the wall.

## Editing content
- `js/data/site.js`: projects, reviews, sponsors, tiers, the Ask Claude prompt.
- `js/data/servers.js`: communities you lead/own (Discord invite codes give live member counts).
- `js/data/tower.js`: Tower modules shown in the tabs.
- `llms.txt`: what AI assistants read when someone presses Ask Claude. Keep it current.

## Local preview
`npm run dev` (Vercel CLI, runs the API too) or `npm run static` (pages only). `npm run check` verifies file references and script syntax.

Licence: MIT (see LICENSE). Fonts: SIL OFL (see assets/fonts).
