# Channel pipeline on top of MoneyPrinterTurbo

This folder adapts MoneyPrinterTurbo (MPT) to the YouTube Automation project's
nine-stage pipeline. MPT's own code under `app/`, `webui/` and `cli.py` stays
untouched so upstream updates from `harry0703/MoneyPrinterTurbo` merge cleanly.
Everything channel-specific lives here.

> **Two repos now.** `kartikaykaushik/youtube-automation-agent` is also attached.
> Per-stage winners are in [stage-picks.md](stage-picks.md): MPT renders
> (stages 5–6); the agent owns topics, thumbnails/metadata, upload and analytics
> (2, 7–9). Where the tables below disagree, stage-picks.md wins.
>
> **LLM calls go through OmniRoute** (with FreeLLMAPI as its free-tier pool) to
> save credits. See [llm-routing.md](llm-routing.md).

## What MPT is

MPT is a topic-to-MP4 generator: LLM script → search terms → TTS voiceover →
subtitles → stock or AI footage → FFmpeg edit → `final-N.mp4`. It runs as a
WebUI, an HTTP API, a desktop app, or a headless CLI (`cli.py`). The CLI is the
right entry point for this pipeline: it accepts a finished script
(`--video-script`), can stop after any internal stage (`--stop-at`), takes a
fixed task id (`--task-id <uuid>`), supports JSON/JSONL batch manifests, and
prints one JSON result object on stdout.

Internal stage order: `script → terms → audio → subtitle → materials → video`.
Outputs land in `$MPT_HOME/storage/tasks/<task-id>/`:

| MPT file | What it is |
|---|---|
| `script.json` | script, search terms, params, and `material_sources` (provider, source page, creator, asset id per clip) |
| `audio.mp3` | voiceover |
| `subtitle.srt` | captions (Edge TTS timestamps, or Whisper transcription) |
| `combined-1.mp4` | footage edit before voice/subtitles/music |
| `final-1.mp4` | finished video (1920×1080 for 16:9, 1080×1920 for 9:16) |

## Skill registry row

The repo ships one skill: `docs/skill/SKILL.md` (`moneyprinterturbo-video`,
v1.3.2) with helper `docs/skill/mpt_agent.py`.

| Repo | Skill | Stage(s) | Inputs → Outputs | Keys needed | Notes |
|------|-------|----------|------------------|-------------|-------|
| kartikaykaushik/moneyprinterturbo | `moneyprinterturbo-video` (`docs/skill/SKILL.md`) + `cli.py` | 5, 6 (full); 4, 7 (partial, not recommended); 8 (via Upload-Post, **do not use**) | topic or finished script (+ optional own audio / local media) → `audio.mp3`, `subtitle.srt`, `final-1.mp4`, `script.json` with per-clip sources | LLM key (only if MPT writes the script or terms), `PEXELS_API_KEYS` (default footage), optional TTS/AI-footage/music keys | Skill defaults are Chinese 9:16 and macOS/Windows only; call `cli.py` directly from the runner instead. Bundled background music has unclear licensing. |

## Stage mapping

| # | Stage | MPT coverage | Decision |
|---|---|---|---|
| 1 | Niche selection | None | **Gap.** Claude-driven research, outside MPT. |
| 2 | Topic backlog | None | **Gap.** Needs trend/competitor research (YouTube Data API search, Google Trends). |
| 3 | Research & fact-check | None. MPT's script prompt has no sources. | **Gap.** Claude writes `research.md` with links. |
| 4 | Script | Partial. `llm.generate_script` writes 1–10 short narration paragraphs with no hook structure, cues, or citations. | **Overlap, use ours.** Claude writes `script.md` from `research.md`. The runner strips cues and passes the narration to MPT with `--video-script`, and passes B-roll cues as `--video-terms`. |
| 5 | Voiceover | Full. Edge TTS (free), Azure, ElevenLabs, Gemini, MiniMax, Fish Audio, Kokoro/Chatterbox (self-hosted), or your own recording via `--custom-audio-file`. Captions from TTS timestamps or Whisper. | **Use MPT.** `--stop-at subtitle` gives `audio.mp3` + `subtitle.srt` → copied to `voice.mp3` + `captions.srt`. |
| 6 | Visuals & edit | Full. Pexels/Pixabay/Coverr stock, local files, or AI clips/images (Seedance, WaveSpeed, OFox, MuAPI, useapi, OpenAI image, local SDXL). Transitions, clip length, fit mode, subtitles styling, music. `app/services/video_project.py` re-renders single scenes. | **Use MPT**, with the guardrail settings below. `final-1.mp4` → `final.mp4`; `material_sources` → `assets_licenses.md`. |
| 7 | Thumbnail & metadata | Partial. `llm.generate_social_metadata` returns title/caption/hashtags tuned for Shorts. No thumbnail, chapters, or disclosure flag. | **Gap for thumbnails; overlap for metadata, use ours.** Claude builds `metadata.json` (chapters from SRT timestamps); thumbnails need a new step (image model + text overlay with Pillow). |
| 8 | Schedule & upload | Upload-Post (third-party SaaS) cross-posting. No `publishAt`; default privacy is `public`. | **Conflict, do not use.** Breaks the "always private + publishAt" rule. Build a YouTube Data API v3 uploader (`videos.insert` with `status.privacyStatus=private`, `status.publishAt`, `status.containsSyntheticMedia`, then `thumbnails.set`). `upload_post_enabled` is forced to `false` by the config bridge. |
| 9 | Analytics loop | None | **Gap.** YouTube Analytics API v2 (`reports.query`) → `weekly_report.md`. |

### Overlaps to settle once

- **Script writer (stage 4):** MPT LLM vs Claude with research. Pick Claude.
- **TTS (stage 5):** many providers. Default Edge TTS (free, `en-IN-PrabhatNeural` / `en-IN-NeerjaNeural` / `hi-IN-MadhurNeural` / `hi-IN-SwaraNeural`), upgrade to ElevenLabs if quality needs it. No voice cloning of real people.
- **Footage (stage 6):** stock vs AI clips. Default Pexels + Pixabay; AI clip providers all bill per clip and need explicit `--confirm-*-charge` flags, so they stay off unless you approve spend.
- **Publishing (stage 8):** Upload-Post vs YouTube API. Pick YouTube API.

### Guardrail risks found in MPT

1. **Background music licensing.** `resource/songs/` holds 29 `outputNNN.mp3`
   files, and MPT's own README says some come from YouTube videos and should be
   deleted if there are copyright issues. Never use `--bgm-type random` with the
   bundled songs. Use `--bgm-type none`, a track you hold a license for in
   `storage/bgm/` (`--bgm-file`), or generated music (Sonilo / ElevenLabs
   Video-to-Music) and record its license in the video folder.
2. **"Inauthentic content" look.** A stock montage + TTS + burned-in captions
   with default settings is the template pattern YouTube demonetizes. The
   runner must vary clip length, transitions, fit mode, subtitle style, and
   music per video, and use script-matched terms
   (`--match-materials-to-script`) rather than random order.
3. **Default font is Chinese** (`STHeitiMedium.ttc`). Use
   `BeVietnamPro-Bold.ttf` for English. No Devanagari font is bundled; add an
   OFL font such as Noto Sans Devanagari if the channel goes Hindi.
4. **Skill defaults** are Chinese 9:16 Shorts and the helper only supports
   macOS/Windows. The runner should call `cli.py` directly with explicit
   options.
5. **Cross-posting runs inside the `video` stage** when `upload_post_*` is
   enabled. The config bridge forces it off.

## How it fits the `/channel/` layout

```
channel/
  config/
    .env.example         variable names only (copy to .env, git-ignored)
    .env                 real values, never committed
  tools/
    render_mpt_config.py builds $MPT_HOME/config.toml from .env
  backlog/topics.csv
  videos/YYYY-MM-DD_slug/
    research.md  script.md                 stages 3–4 (Claude)
    voice.mp3  captions.srt                stage 5 (MPT audio.mp3, subtitle.srt)
    final.mp4                              stage 6 (MPT final-1.mp4)
    assets_licenses.md                     stage 6 (from script.json material_sources)
    mpt_task.json                          copy of MPT script.json for re-runs
    thumb_a.png  thumb_b.png  metadata.json  stage 7
  logs/uploads.csv  logs/errors.log
  reports/weekly_YYYY-WW.md
  .mpt/                  MPT_HOME: config.toml + storage/ (git-ignored)
```

`MPT_HOME=channel/.mpt` keeps MPT's config and task storage out of the repo
root. Media files under `channel/videos/` are git-ignored; the text files
(research, script, metadata, licenses) are committed so every decision has
history.

## Runner design (proposed, not built yet)

`channel/run.py --next N` runs stages 2–8 for the next N rows of
`topics.csv` with `status` not `done`:

1. **Idempotency.** Each stage declares its output file(s). If they exist and
   are newer than their inputs, skip. The MPT task id is
   `uuid5(NAMESPACE_URL, "channel/" + slug)`, so a re-run of a video always
   reuses the same `storage/tasks/<id>/` directory.
2. **Checkpoints.** Stage 4 stops at `script.md` until `script.approved`
   exists in the folder; stage 7 stops until `metadata.approved` exists.
   The runner moves on to the next topic instead of blocking.
3. **Stages 5–6 call MPT once:**
   ```
   MPT_HOME=channel/.mpt uv run python cli.py \
     --task-id <uuid> --video-script "<narration>" --video-terms "<b-roll cues>" \
     --video-language en-US --video-aspect 16:9 --voice-name en-IN-PrabhatNeural-Male \
     --bgm-type none --font-name BeVietnamPro-Bold.ttf \
     --match-materials-to-script --video-source pexels --stop-at video
   ```
   then copies `audio.mp3`, `subtitle.srt`, `final-1.mp4`, `script.json`
   into the video folder and writes `assets_licenses.md`. Exit code 1 means
   retry once; still failing goes to `logs/errors.log`.
4. **Retries.** Network stages retry 3 times with exponential backoff.
   `quotaExceeded` from YouTube is not retried; the video is queued for the
   next day (quota resets at midnight Pacific, 13:30 IST).
5. **Logging.** One line per stage per video in `logs/errors.log` on failure;
   one row per upload in `logs/uploads.csv`.

## Setup

```sh
cp channel/config/.env.example channel/config/.env   # fill in values
uv sync
uv run python channel/tools/render_mpt_config.py      # writes channel/.mpt/config.toml
MPT_HOME=channel/.mpt uv run python cli.py --video-script "Test line." --stop-at subtitle
```

## Stage 6 without stock-video APIs: `tools/compose_video.py`

When no Pexels/Pixabay key is available, MPT is used for the voiceover and captions only
(`--stop-at subtitle`), and `tools/compose_video.py` builds the picture: each scene in the video
folder's `scenes.json` is an original chart/card or a photo fetched from Openverse (CC0, Public Domain
Mark or CC BY only), shown from the moment its anchor phrase is spoken (timed from `captions.srt`)
with a slow zoom or pan. It writes `final.mp4`, `scene_timings.json`, `assets_licenses.md` and
`review/contact_sheet.jpg`.

```sh
cp <mpt task dir>/audio.mp3 channel/videos/<folder>/voice.mp3
cp <mpt task dir>/subtitle.srt channel/videos/<folder>/captions.srt
uv run python channel/tools/compose_video.py channel/videos/<folder>            # full 1080p
uv run python channel/tools/compose_video.py channel/videos/<folder> --preview  # quick 540p check
```
