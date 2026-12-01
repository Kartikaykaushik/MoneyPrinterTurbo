# Topic backlog (Stage 2)

`topics.csv` holds the topic backlog for "Everyday things, explained". First built 2026-12-01: 36 topics, balanced across the three formats (Made / Moved / Priced).

## Columns

| Column | Meaning |
|---|---|
| `queue_order` | Production order for the 8 pilot videos (weeks 1–4, 2 per week). Formats alternate so no two consecutive videos share one. Blank = not queued yet. |
| `id` | Stable topic id (`T###`). The video folder slug uses it, e.g. `videos/2026-12-12_T002-cinema-popcorn/`. |
| `title_idea` | Working title, ≤ 60 chars. The final title is set at Stage 7. |
| `format` | Made / Moved / Priced (see `config/channel_profile.md`). |
| `angle` | What makes this video different from existing ones. |
| `search_demand` | H / M / L. **Estimate**: how broadly people search for or wonder about the subject. |
| `competition` | H / M / L. **Estimate**: how well existing videos already answer this exact angle. |
| `priority_score` | `2×demand + 2×gap + sourceability + stock_visuals` (each 1–3; competition L = gap 3). Max 18. |
| `priority` | P1 ≥ 14, P2 12–13, P3 ≤ 11. |
| `sourceability` | 3 = primary data exists (government stats, annual reports, standards). |
| `stock_visuals` | 3 = Pexels/Pixabay footage is plentiful for the subject; 1 = we'd rely mostly on our own diagrams. |
| `demand_competition_basis` | What the estimate rests on (web search spot checks, known incumbent videos). |
| `india_hook` | The Indian angle, where one exists. Items marked "verify" are unchecked. |
| `source_leads` | Where Stage 3 research should start. Leads, not verified sources. |
| `title_claim_to_verify` | `yes` when the working title contains a number that Stage 3 must confirm or change. |
| `status` | backlog → researching → scripted → approved → rendered → scheduled → published (or `rejected`). |
| `scored_by` / `radar_checked` | Who scored the row, and whether YouTube data has confirmed it yet. |

## How good are these scores?

YouTube, YouTube search suggestions and Google Trends are blocked from the cloud environment, so demand and
competition are judgement calls backed by web-search spot checks, not view counts. Every row says so
(`scored_by = claude-estimate-…`, `radar_checked = no`).

Once youtube-automation-agent runs on kk's computer with YouTube OAuth, its **Opportunity Radar** re-scores
these topics with real competitor-outlier and search-demand data. Rows it checks get `radar_checked = yes`,
and topics it surfaces get added here with `scored_by = radar`.

## Rules

- No two topics on the same product or the same core question. New candidates are checked against this file and published videos.
- Topics that would need medical, legal or investment advice, real people's likeness, or unverifiable news are not added.
- Stage 9 (analytics) re-ranks this file weekly.
