# LLM routing for credit savings: OmniRoute + FreeLLMAPI

Added 2026-12-01. Repos:

- **OmniRoute**: `kartikaykaushik/omniroute` (fork of cheaper-inference/OmniRoute, MIT). A local
  OpenAI- and Anthropic-compatible gateway on `http://127.0.0.1:20128` with named **combos**
  (fallback chains with 22 strategies), per-API-key **budgets** (daily/weekly/monthly), a cost
  and usage log, a response cache, and optional prompt compression.
- **FreeLLMAPI**: `kartikaykaushik/freellmapi` (fork of tashfeenahmed/freellmapi, MIT). A local
  OpenAI-compatible router over the free tiers of ~87 providers on `http://127.0.0.1:3001/v1`, with
  one unified key, models `auto` / `auto:fast` / `auto:smart`, per-key rate tracking and a
  self-updating free-model catalog.

Neither does a pipeline stage on its own. Together they are the LLM layer under the stages.

## Layout

```
MoneyPrinterTurbo (search terms)      ─┐                       ┌─ yt-cheap ──► fl/auto:smart (FreeLLMAPI → free tiers)
youtube-automation-agent (radar,      ─┼─► OmniRoute :20128 ───┤               └► OmniRoute's own free-tier connections
  comments, SEO drafts, learnings)     │   budgets, cost log   │
Claude runner (research, script,      ─┘   cache               └─ yt-quality ─► Anthropic API (your key)
  final metadata, weekly report)                                                 compression OFF, no free fallback
```

**One front door.** Every LLM call goes to OmniRoute, so spend is capped and logged in one place.
FreeLLMAPI is plugged in as one upstream provider (prefix `fl`), because its free-tier catalog
tracking is broader than OmniRoute's.

## Which calls go where

| Caller | Stage | Combo | Why |
|---|---|---|---|
| MPT: stock-footage search terms | 6 | `yt-cheap` | One short call per video; a weak answer only changes which clips are fetched, and you spot-check the render. |
| Agent: Opportunity Radar summaries, comment clustering | 2, 9 | `yt-cheap` | Volume is high, and the scores themselves come from YouTube data, not the LLM. |
| Agent: SEO tags, description drafts, title variants | 7 | `yt-cheap` | You approve title and thumbnail; the final description is rebuilt by the runner. |
| Runner: `research.md` | 3 | `yt-quality` | Factual claims must trace to sources. Free models hallucinate more and vary by hour. |
| Runner: `script.md` | 4 | `yt-quality` | Monetization depends on distinct, high-quality scripts. |
| Runner: final `metadata.json` (title, description, chapters) | 7 | `yt-quality` | Goes on the public page. |
| Runner: `weekly_report.md` narrative | 9 | `yt-quality` | Once a week; must not invent numbers. |

The agent uses one text provider for everything, so all of its text goes to `yt-cheap`. That is
fine because we did not pick it for research or scripts.

## Where the savings come from

1. **Free tiers for bulk calls.** `yt-cheap` serves everything above that isn't research, script
   or final metadata. With no paid target in it, it costs nothing; when every free pool is
   exhausted it fails, and the agent and MPT retry on the next run.
2. **Budgets.** Separate OmniRoute keys for the cheap path and the Claude runner, each with a
   monthly cap (Dashboard → Costs → Budget, or `POST /api/usage/budget`). Proposed defaults:
   runner key US$25/month, cheap key US$0 (raise it only if you add a paid fallback).
3. **Cost log.** Every request is logged with tokens and cost by key, provider and model
   (Dashboard → Usage, or `omniroute cost`). Stage 9 can read it.
4. **Prompt caching on Claude.** The runner keeps a fixed prefix (channel profile, style guide,
   script template) and marks it for caching. Check on the first run that cache-read tokens show
   in OmniRoute's usage log; if the gateway drops them, point only the runner at Anthropic directly.
5. **Idempotent stages.** The runner skips stages whose output exists, so reruns cost nothing.

Not covered: YouTube API quota, TTS, stock footage and MuAPI generations are billed separately
and don't go through this layer.

## Setup on your computer (once)

Both run locally and must not be exposed to the internet.

1. **FreeLLMAPI**: install the desktop app or Docker build (see its README). Open
   `http://localhost:3001`, add free provider keys on **Keys**, and copy the unified key into
   `.env` as `FREELLMAPI_API_KEY`.
2. **OmniRoute**: `npm install -g omniroute` (Node 22.22.2+), run `omniroute`, open
   `http://localhost:20128` and set a dashboard password.
   - **Providers → Add OpenAI Compatible**: name `FreeLLMAPI`, prefix `fl`, API type Chat
     Completions, base URL `http://127.0.0.1:3001/v1`. Open the node → **Add Connection** →
     paste the FreeLLMAPI unified key.
   - Connect **Anthropic** with your Anthropic API key.
   - Optionally connect other free tiers directly in OmniRoute.
   - **Combos**:
     - `yt-cheap`: strategy `fill-first`, targets `fl/auto:smart`, then any OmniRoute free-tier
       models you connected. Compression: Lite or Standard.
     - `yt-quality`: strategy `priority`, target your Claude model. **Compression: Off** (lossy
       compression can drop source details and quotes). No free-tier fallback, because a silent
       downgrade would weaken research and scripts.
   - **API Keys**: create two keys and put them in `.env` as `OMNIROUTE_API_KEY_CHEAP` and
     `OMNIROUTE_API_KEY_QUALITY`. Set a budget on each.
3. **Point the tools at it** (already the defaults in `config/.env.example`):
   - MPT: `MPT_LLM_PROVIDER=openai`, `MPT_LLM_BASE_URL=$OMNIROUTE_BASE_URL`,
     `MPT_LLM_MODEL_NAME=yt-cheap`. Leave `MPT_LLM_API_KEY` empty and
     `render_mpt_config.py` reuses `OMNIROUTE_API_KEY_CHEAP`.
   - Agent: `AI_TEXT_PROVIDER=local_llm`, `LOCAL_LLM_BASE_URL=http://127.0.0.1:20128/v1`,
     `LOCAL_LLM_MODEL=yt-cheap`, `LOCAL_LLM_API_KEY` = the cheap key. Needs
     youtube-automation-agent PR #3; without it an `OPENAI_API_KEY` kept for images takes over text.
   - Runner: Anthropic SDK with base URL `http://127.0.0.1:20128`, key
     `OMNIROUTE_API_KEY_QUALITY`, model `yt-quality`.

Free quotas mostly reset at UTC midnight (05:30 IST). Schedule batch runs after that.

## Rules

- **API keys only.** OmniRoute can also log in to consumer subscriptions (Claude Pro/Max,
  ChatGPT web, Codex or Claude Code OAuth, other web sessions). Don't connect those for this
  pipeline: automated use through them breaks those services' terms and can get the account
  banned. Keep OmniRoute's default that skips providers marked `tos: avoid`.
- **Free tiers are best-effort.** FreeLLMAPI says it is for personal experimentation, not
  production, and each provider's own terms still apply. Only connect providers whose terms allow
  this use. Some free tiers log or train on prompts, so send them nothing private (keys, unpublished
  scripts you care about, personal data).
- **No facts from the cheap path.** Every factual claim still comes from `research.md` sources
  (`yt-quality`), and the Evidence Desk still blocks approval without them.
- **Check the gateway when output looks off.** FreeLLMAPI adds an `X-Routed-Via` header and
  OmniRoute adds `X-OmniRoute-Compression` and a request log showing which model answered.

## Registry rows

| Repo | Skill | Stage(s) | Inputs → Outputs | Keys needed | Notes |
|------|-------|----------|------------------|-------------|-------|
| kartikaykaushik/omniroute | 40+ generated API/CLI skills under `skills/` (`omni-combos-routing`, `omni-budget`, `cli-cost-usage`, `omni-cache`, `omni-compression`, `omni-providers`, …) + CLI `omniroute` + MCP server | All LLM calls (2–4, 6, 7, 9); no stage of its own | OpenAI / Anthropic-format request with a combo name as the model → routed reply + per-key cost/usage log | `OMNIROUTE_API_KEY_CHEAP`, `OMNIROUTE_API_KEY_QUALITY` (created in its dashboard); upstream provider keys (Anthropic, free tiers) are stored encrypted inside OmniRoute, not in `.env` | Local gateway on :20128, Node 22.22.2+. Combos `yt-cheap` (free, fill-first) and `yt-quality` (Claude, compression off). Monthly budgets per key. API-key providers only; never consumer-subscription OAuth. |
| kartikaykaushik/freellmapi | none in repo (CLI `npx freellmapi`, MCP at `/mcp`) | Free-tier pool behind OmniRoute's `yt-cheap` | OpenAI-format request, model `auto:smart` → reply from whichever free provider has quota | `FREELLMAPI_API_KEY` (unified key); free-tier provider keys are stored encrypted inside FreeLLMAPI | Local on :3001. Personal/experimental use only per its README; provider terms apply. Quotas reset at UTC midnight. Low-stakes calls only. |
