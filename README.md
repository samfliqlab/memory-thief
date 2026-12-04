# The Memory Thief: Phase 2 Prototype

A mobile-first web build of Act One. It includes the pilot cinematic, three missions, a phone simulator, the memory shard gacha, the safe house, the speakeasy and a fake-door store. The build measures payment rate (from `buy_tap`) and return rate. **It takes no real payments.**

## Run it

```bash
npm install
npm run dev          # http://localhost:5173/memory-thief/
npm test             # Vitest: gacha, economy, engine, content and analytics
npm run typecheck
npm run build        # outputs to dist/
```

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. The workflow runs typecheck, tests and build before it deploys. Enable it once under **Settings → Pages → Source: GitHub Actions**.

## Debug panel

Add `?debug=1` to the URL. The panel lets you:

- jump to any mission or scene
- grant credits or soul
- skip timers
- compress pity (pity becomes 15/20)
- see the live analytics log
- reset the save

## Editing content

All story and tuning data is JSON in `content/`. It is checked against Zod schemas (`src/content/schema.ts`) at startup and in tests, so a typo fails loudly.

| File | What it holds |
|---|---|
| `config.json` | Wallet, prices, gacha rates and pity, multipliers, timers, analytics endpoint |
| `missions/m1-3.json` | Mission scripts: messages, choices, evidence, deductions, surges, image picks |
| `shards.json` | 36 memory shards (12 per guy) |
| `safehouse.json` | Room styles, outfits, invite scenes |
| `phone/*.json` | Contacts, seeded threads, idle messages |
| `speakeasy.json` | Speakeasy copy |
| `media-manifest.json` / `audio-manifest.json` | Image and audio prompts used by the generators |

`src/__tests__/content.test.ts` holds a table of every choice from the Act One script doc, with its interest, flags and bonuses. Update that table when the script changes.

## Generating media (Runware)

The images, voice shards, radio and podcast clips, and music beds are generated with Runware. The key is **never** stored in the repo: in the cloud environment the network proxy injects it. To run locally, set `RUNWARE_API_KEY`.

```bash
npm run gen:media -- --only B.1      # one shot; existing files are skipped unless --force
npm run gen:media -- --group shards
npm run gen:audio
```

The character references are in `art/refs/`. Raw outputs (`art/raw*`) are git-ignored.

The pilot and the three Super Rare videos come from R2. They are transcoded to 720x1280 and stored in `public/video/`.

## Analytics

`src/analytics/` holds console, HTTP (`sendBeacon`) and PostHog adapters. Set `analytics.endpoint` or `analytics.posthogKey` in `content/config.json` to turn one on. With neither set, events are logged to the console and the debug panel.

## Known gaps

- Pilot subtitle text comes from the supplied transcript; cue timing is interpolated inside each 30s block, so expect drift of about a second.
- Shard copy is flagged `draft: true`.
- The safe house invite scenes are placeholders.
