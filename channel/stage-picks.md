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

## Third repo: Open Generative AI (added 2026-12-01)

`kartikaykaushik/open-generative-ai` (fork of Anil-matcha/Open-Generative-AI, MIT)
is a Next.js / Electron **GUI studio** in front of the MuAPI gateway: 600+
image, video, audio, lip-sync and "influencer" models, pay-per-generation with
one MuAPI key kept in browser localStorage. The desktop app can also run some
image models locally (sd.cpp) or video models on your own GPU (Wan2GP). The repo
has **no SKILL.md and no CLI**; headless access is MuAPI's own
`muapi-cli` / MCP server (`https://api.muapi.ai/mcp`), which live in other
repos.

| # | Stage | Verdict | Why |
|---|---|---|---|
| 6 | Visuals | **Adds, doesn't win** | Best for a few hand-made hero shots: text- or image-to-video (Seedance, Kling, Veo, Hailuo) for the hook and key beats, saved as files and passed to MPT with `--video-source local`. MPT already calls MuAPI for automated clips (`--video-source muapi`), but its default is 480p; raise `muapi_resolution` for 1080p output. |
| 6 | Background music | **Adds, fills a gap** | Text-to-music (Suno, MiniMax Music) can replace MPT's bundled songs, whose license is unclear. Check each model's commercial-use terms before publishing and record them in `assets_licenses.md`. |
| 7 | Thumbnails | **Adds (manual)** | Stronger base art than YAA's designer, including models good at rendering text (Ideogram 3/4, Nano Banana 2, Seedream 5). Make `thumb_a.png` / `thumb_b.png` here at your thumbnail checkpoint and drop them in the video folder; the import route picks them up and YAA's feed simulator checks legibility. YAA stays the automated fallback. |
| 1–5, 8, 9 | — | No coverage | |

**Do not use:** Lip Sync, AI Influencer, Body Swap/Recast, or the "spicy" model
modes. They conflict with the faceless-channel, no-deepfake and
monetization rules. Any realistic AI footage it produces needs
`containsSyntheticMedia: true` in `metadata.json`.

## LLM layer: OmniRoute + FreeLLMAPI (added 2026-12-01)

For credit savings every LLM call goes through a local **OmniRoute** gateway.
**FreeLLMAPI** is plugged into it as the free-tier pool. Bulk, low-stakes calls
(MPT search terms; the agent's radar, comments and SEO drafts) use the free
`yt-cheap` combo. Research, scripts, final metadata and the weekly report use
`yt-quality` (Claude, compression off, no free fallback). Neither repo wins a
stage. Setup, rules and registry rows: [llm-routing.md](llm-routing.md).
The agent needs youtube-automation-agent PR #3 (`AI_TEXT_PROVIDER`) so an
`OPENAI_API_KEY` kept for images doesn't take over text.

## Registry row

| Repo | Skill | Stage(s) | Inputs → Outputs | Keys needed | Notes |
|------|-------|----------|------------------|-------------|-------|
| kartikaykaushik/youtube-automation-agent | `youtube-automation-agent` (`skills/youtube-automation-agent/SKILL.md`) + MCP server `mcp/server.js` + dashboard/API | 2, 7, 8, 9 (picked); 3 (fact-check gate only); 4–6 (available, not picked) | topic / URL / approved opportunity → SQLite production with script, scenes, narration, MP4, `.srt`/`.ass`, 2 thumbnails, SEO metadata → scheduled YouTube upload → analytics snapshots and learnings | One text provider (`OPENROUTER_API_KEY` for Claude, or `GEMINI_API_KEY` / `OPENAI_API_KEY`); `PEXELS_API_KEY` / `PIXABAY_API_KEY`; TTS `ELEVENLABS_API_KEY` + `ELEVENLABS_VOICE_ID` or `EDGE_TTS_VOICE`; images via `OPENAI_API_KEY` or billed `GEMINI_API_KEY`; YouTube OAuth Desktop client at `config/credentials.json`; `DEFAULT_PRIVACY_STATUS=private`; `API_KEY` if the dashboard is exposed beyond localhost | Node 18.17+, Playwright Chromium. Scheduler uses server local time (run it in IST). Text via OmniRoute (`AI_TEXT_PROVIDER=local_llm`, fork PR #3). Telemetry is off unless configured. Fork PR #1: uploads a day early as private + `publishAt`, defers on `quotaExceeded`, logs to `UPLOAD_LOG_PATH`. Fork PR #2: `POST /api/content/import` for MPT folders under `IMPORT_ROOT`. |
| kartikaykaushik/open-generative-ai | none (GUI app; headless use via MuAPI's separate `muapi-cli` / MCP) | 6 (hero AI clips, music), 7 (thumbnail art); manual, human-in-the-loop | prompt / reference images → images, short video clips, music files saved locally, then dropped into `channel/videos/<slug>/` (`thumb_a/b.png`) or passed to MPT as local materials | `MUAPI_API_KEY` (entered in the app UI, stored in browser localStorage; same key MPT's `muapi` source uses) | Pay per generation via MuAPI. Desktop app can run some models locally. No SKILL.md. Avoid lip-sync, influencer, body-swap and "spicy" modes. Check music/model commercial terms per asset. |
