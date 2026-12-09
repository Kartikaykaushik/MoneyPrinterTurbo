# Pipeline runner

One command runs stages 2–8 for the next N topics in `channel/backlog/topics.csv`:

```sh
channel/run.sh                                # next 3 topics (wrapper for python channel/run.py)
python channel/run.py --next 5 | --topic T003 T007 | --dry-run
python channel/run.py status                  # where every topic stands (writes nothing)
python channel/run.py approve script T003     # checkpoint: approve script.md as it is now
python channel/run.py approve metadata T003   # checkpoint: approve title + both thumbnails
python channel/run.py check T003              # policy gate only, prints the report
```

Run it on the Mac from the repo root (`/Users/kartikaykaushik/Claude/YT Automation/moneyprinterturbo`) with
`channel/run.sh …` (same arguments as run.py): it runs `uv run python channel/run.py` with temp files and the
npm/uv/pip caches in `YT Automation/_cache`, because Claude may only use its own folder on the Mac. Commands the
runner starts get the same settings. Stdlib only; Pillow (thumbnail similarity) comes from MPT's environment.

## What each stage does

| Stage | Output in `videos/<date>_<id>-<slug>/` | How it's produced | Stops when |
|---|---|---|---|
| 2 plan | folder + `topic.json` (row snapshot, publish slot) | next free Tue/Fri 19:30 IST slot ≥ 4 days out | — |
| 3 research | `research.md` (claim table `\| C1 \| … \|` with sources) | `commands.research` if set; else a Claude research thread | file missing, < 5 claims, or a claim without a source |
| 4 script | `script.md` | drafted from research.md on `yt-quality` via OmniRoute (told the earlier hooks and structures to avoid) | waits for `script.approved` |
| 5 voice | `voice.mp3`, `captions.srt`, `narration.txt` | MPT `cli.py --stop-at subtitle`, no music | — |
| 6 visuals | `final.mp4`, `assets_licenses.md` | Remotion composition `<id>Full` in `channel/motion` | the composition doesn't exist yet (scene design is creative work) |
| 7 thumbnails | `thumb_a.png`, `thumb_b.png` | Remotion stills `<id>ThumbA/B`, or files dropped in by hand | stills don't exist yet |
| 7 metadata | `metadata.json`, `chapters.json` | `yt-quality` draft; chapters timed from captions; only research.md links kept | waits for `metadata.approved` |
| gate | `policy_report.md` | [POLICY.md](POLICY.md) checks | any check fails |
| 8 upload | `topic.json` → `upload`, `topics.csv` status `scheduled` | youtube-automation-agent: `POST /api/content/import`, then approve (private + publishAt) | agent offline, claims not yet verified in its Evidence Desk, quota |
| cleanup | — | drafts and intermediates moved to the bin | — |

**Idempotent.** A stage is skipped when its outputs exist and its inputs haven't changed since it ran
(hashes in `topic.json → built`). Outputs you make by hand count as done. Change `script.md` after approval and
the approval goes stale, so the runner asks again; delete an output to rebuild it.

**Checkpoints.** `approve` writes a marker holding the hash of what you approved. An empty marker made by hand
(`touch script.approved`) is accepted too. A video waiting on you never blocks the others: the runner moves on.

**Never instant-public.** The agent uploads a day ahead as private with `publishAt` and defers to the next quota
day on `quotaExceeded` (its fork PR #1). A publish slot that's too close (< 26 h) moves to the next free slot.
Until the Google Cloud project passes YouTube's API audit, API uploads stay private even after `publishAt`.

**Retries and logs.** Each stage retries 3× with backoff (20 s, 40 s); waits and gate failures aren't retried.
`logs/runner.log` has every event, `logs/errors.log` failures and blocks, `logs/runner_status.md` the latest
summary, `logs/bin_manifest.csv` every file moved to the bin. One runner at a time (`logs/.runner.lock`).

**Cleanup.** After a video is scheduled, the upload staging folder, `narration.txt`, command logs, `review/`,
`sample/`, earlier `.mp4` cuts, unreferenced `*_rN` revisions, MPT's task copy and `motion/public/voice.mp3`
go to the Mac's Trash (else `YT Automation/_bin`). Deliverables, sources, approvals and licence notes stay. Edit the lists
under `cleanup` in `config/runner.json`.

## Setup on the Mac

1. `channel/config/.env`: `OMNIROUTE_BASE_URL`, `OMNIROUTE_API_KEY_QUALITY`, `LLM_COMBO_QUALITY=yt-quality`,
   `YAA_BASE_URL`, `YAA_API_KEY` (see `.env.example`).
2. youtube-automation-agent's own `.env`: `IMPORT_ROOT` = this repo's `channel/videos`,
   `UPLOAD_LOG_PATH` = `channel/logs/uploads.csv`, `DEFAULT_PRIVACY_STATUS=private`; start it with `npm start`.
3. `channel/motion`: `npm ci` once.
4. `config/runner.json`: schedule days, voice, theme, excluded topics (T002 is uploaded by hand).

## Known limits

- Research (stage 3) and scene design (stage 6) are done by a Claude thread or by hand; the runner says so
  and waits. `commands.research` can point at any command that writes `research.md`.
- Each animated video has its own `channel/motion/src/<ID>/cues.json`; the visuals step rewrites it from
  `captions.srt` before rendering. Metadata written by hand before the voice exists (with `chapters.json`) gets
  its chapters re-timed from the real captions once, at the metadata step.

## Tests

`python channel/runner/tests/runner_test.py` runs the whole flow against fake MPT, Remotion, OmniRoute and agent
in a temp folder, plus a gate that must block a bad title, another channel's name in tags and a missing
disclosure flag.
