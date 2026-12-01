# Stage picks: MoneyPrinterTurbo vs YouTube Automation Agent

Compared 2026-12-01:

- **MPT**: `kartikaykaushik/moneyprinterturbo` (Python, fork of harry0703/MoneyPrinterTurbo).
- **YAA**: `kartikaykaushik/youtube-automation-agent` (Node 18.17+, fork of darkzOGx/youtube-automation-agent, MIT).

YAA ships one skill, `skills/youtube-automation-agent/SKILL.md`, plus an MCP server
(`mcp/server.js`), a dashboard (`npm start`, port 3456), a CLI
(`npx youtube-automation-agent create ...`) and an HTTP API (`docs/api.md`).
Its state lives in SQLite and `data/videos/`, with human gates (fact review,
media rights, approval) that autonomy cannot skip.

## Per-stage winner

| # | Stage | Winner | Why | What's still missing |
|---|---|---|---|---|
| 1 | Niche selection | Neither (Claude) | Neither scores niches. YAA's Outlier Radar can supply demand and competition data once candidate competitor channels are listed. | Scoring against the project criteria → `niche_report.md`. |
| 2 | Topic backlog | **YAA** | Opportunity Radar: competitor outliers (2.5–10× channel median), YouTube search demand, comment-requested topics, transparent Demand / Fit / Freshness / Gap scores, approval gate. MPT has nothing here. | Export approved opportunities to `backlog/topics.csv`. Needs YouTube OAuth. |
| 3 | Research & fact-check | Neither does research; **YAA** for the check | YAA's Evidence Desk blocks approval until every factual claim links to a verified source. Neither repo searches the web for sources. | Claude writes `research.md` with links; claims are mirrored into the Evidence Desk. |
| 4 | Script | **YAA** over MPT, but Claude over both | YAA writes hook, sections, CTA and lists claims for review; MPT writes 1–10 plain paragraphs. Neither grounds the script in `research.md`. | Claude writes `script.md` from `research.md`. |
| 5 | Voiceover | **MPT** | Native Edge TTS (incl. `en-IN` / `hi-IN` voices), Azure, ElevenLabs, Gemini and more, with captions from TTS word timestamps or Whisper. YAA's TTS list is similar but Edge needs an external CLI. | Nothing major. Borrow YAA's rule that a video without good narration can't be approved. |
| 6 | Visuals & edit | **MPT** | Real stock **video** montage (Pexels, Pixabay, Coverr) matched to script terms, transitions, clip length/speed, many AI clip sources, scene re-render. YAA's default is a Chromium slideshow of images/gradients with Ken Burns motion; stock B-roll is an add-on. | Per-video variation rules; licensed music (see the MPT README in this folder). YAA's auto-ducked music mixing is worth copying. |
| 7 | Thumbnail & metadata | **YAA** | Two A/B thumbnail variants (AI image + Sharp text overlay), Feed Simulator mobile/desktop legibility check, SEO agent, metadata validator, synthetic-media toggle. MPT has no thumbnails and Shorts-style metadata only. | YAA's chapters are **estimated** (fixed 20 s intro, 60 s per section). Rebuild chapters from `captions.srt` timestamps. |
| 8 | Schedule & upload | **YAA** | `videos.insert` with `containsSyntheticMedia`, `selfDeclaredMadeForKids`, `thumbnails.set`, `captions.insert`, and reconciliation so an ambiguous upload is never duplicated. MPT's Upload-Post can't schedule and defaults public. | Upstream only uploads once the publish time has passed, so `publishAt` is never sent and the video stays private. Fixed in youtube-automation-agent PR #1 (uploads a day early as private + `publishAt`, defers on `quotaExceeded` to the Pacific-midnight reset, writes `uploads.csv`). Importing MPT videos is PR #2. |
| 9 | Analytics loop | **YAA** | YouTube Analytics API v2, 24 h / 7 d snapshots, per-scene retention, learning recommendations you approve, controlled title/thumbnail experiments, outcome/ROI view. | `weekly_report.md` and re-ranking `topics.csv`. |

**Overlaps resolved:** stage 4 (YAA script vs MPT script → Claude), stage 5 TTS
(both → MPT), stage 6 render (both → MPT), stage 8 publishing (Upload-Post vs
YouTube API → YAA).

**Gaps no repo fills:** niche scoring (1), web research with sources (3),
a research-grounded script (4), accurate chapters (7), quota-aware queueing (8),
and the weekly report file (9).

## How the two repos connect (decided 2026-12-01: combine both)

MPT renders the video (5–6); YAA owns review, thumbnails/metadata, publishing
and analytics (2, 7–9). The bridge lives in the YAA fork:

- **PR #2 `POST /api/content/import`** takes a `channel/videos/YYYY-MM-DD_slug/`
  folder (`metadata.json`, `final.mp4`, `voice.mp3`, `script.md`, optional
  `captions.srt`, `thumb_a/b.png`, `assets_licenses.md`) from under `IMPORT_ROOT`
  and creates a production that goes through Review Studio, the Evidence Desk and
  approval like any generated one.
- **PR #1 publishing queue** uploads approved videos `UPLOAD_LEAD_MINUTES` early
  (default one day) as private with `publishAt`, waits for the quota reset on
  `quotaExceeded`, and appends to `UPLOAD_LOG_PATH` (point it at
  `channel/logs/uploads.csv`).

`metadata.json` for an import: `title`, `description` (with chapters),
`tags`, `publishAt` (future ISO time, e.g. `2026-12-05T18:00:00+05:30`),
`containsSyntheticMedia` (required boolean), optional `topic`, `angle`, `slug`,
`categoryId`, `defaultLanguage`, `voiceProvider`, `durationSeconds`, `sources`
and `claims` (`claims[].sourceUrls` link to `sources[].url`; mark sources
`verified` and claims `supported` only once checked).

## Registry row

| Repo | Skill | Stage(s) | Inputs → Outputs | Keys needed | Notes |
|------|-------|----------|------------------|-------------|-------|
| kartikaykaushik/youtube-automation-agent | `youtube-automation-agent` (`skills/youtube-automation-agent/SKILL.md`) + MCP server `mcp/server.js` + dashboard/API | 2, 7, 8, 9 (picked); 3 (fact-check gate only); 4–6 (available, not picked) | topic / URL / approved opportunity → SQLite production with script, scenes, narration, MP4, `.srt`/`.ass`, 2 thumbnails, SEO metadata → scheduled YouTube upload → analytics snapshots and learnings | One text provider (`OPENROUTER_API_KEY` for Claude, or `GEMINI_API_KEY` / `OPENAI_API_KEY`); `PEXELS_API_KEY` / `PIXABAY_API_KEY`; TTS `ELEVENLABS_API_KEY` + `ELEVENLABS_VOICE_ID` or `EDGE_TTS_VOICE`; images via `OPENAI_API_KEY` or billed `GEMINI_API_KEY`; YouTube OAuth Desktop client at `config/credentials.json`; `DEFAULT_PRIVACY_STATUS=private`; `API_KEY` if the dashboard is exposed beyond localhost | Node 18.17+, Playwright Chromium. Scheduler uses server local time (run it in IST). Claude only through OpenRouter. Telemetry is off unless configured. Can't import an external MP4 yet (see above). |
