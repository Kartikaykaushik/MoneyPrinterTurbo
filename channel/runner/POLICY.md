# Policy and monetization gate

`channel/runner/policy.py` runs before every upload. A ❌ blocks the upload; a ⚠️ is written to the video's
`policy_report.md` for a person to read. Word lists live under `policy` in `channel/config/runner.json`.
Policies checked 2026-12-09; YouTube changes them, so re-read the sources below every few months.

## What YouTube says (and what the gate does about it)

**Inauthentic content (YPP)** (`inauthentic`). Formerly "repetitious content", renamed July 2025 and clarified
July 2026: channels with too much generic, repetitive or template-based content (easy to mass-produce with AI or
templates, little variation between videos), off-putting content, or AI personas discussing sensitive topics
(finance, legal, health) can't earn ad revenue. A series is fine when "each video has a distinct storyline,
focus, or concept"; image slideshows or scrolling text with little value are not. The rule applies to the whole
channel.

| Check | Fails when |
|---|---|
| distinct_script | > 12 % of the narration's 6-word phrases appear in an earlier video (warn > 5 %) |
| distinct_hook | the opening reuses > 35 % of an earlier hook's wording |
| distinct_title | ≥ 60 % word overlap with an earlier title |
| distinct_structure | identical section list to an earlier video (warn at 70 % same headings) |
| distinct_thumbnail | thumbnail nearly identical to an earlier one (perceptual hash distance ≤ 6/64; warn ≤ 12) |
| editorial_input | the script has no human approval |
| format_variety ⚠️ | a third Made/Moved/Priced video of the same format in a row |
| ai_persona_sensitive ⚠️ | advice-like phrasing (investment, medical, legal) from the AI narrator |

**Reused content (YPP)** (`copyright`). Others' material without significant original commentary isn't
monetized; plus the project rule: only licensed, royalty-free or our own assets, with a note per video.

| Check | Fails when |
|---|---|
| asset_licenses | `assets_licenses.md` missing, or says unknown / TBD / unclear, or names MPT's bundled songs |
| music_licence | music is listed without a licence |

**Altered or synthetic content disclosure** (`disclosure`). Required for realistic content: a real person
saying or doing something they didn't, altered footage of real events or places, realistic scenes that didn't
happen, AI music as the focus. Not required for clearly unrealistic animation, AI help with scripts,
thumbnails or infographics, captions, or one's own cloned voice. Our default (synthetic narrator that imitates
no one, original cartoon animation) is `false`, with the reason stored in `synthetic_media_note`.

| Check | Fails when |
|---|---|
| disclosure_set | `contains_synthetic_media` isn't true/false, or has no reason |
| disclosure_consistent | licence notes or scenes mention realistic AI footage/photos (Sora, Veo, Kling, MuAPI clips…) but the flag is false |
| no_clones | a voice clone, deepfake, face swap or lip-sync is mentioned (project ban) |

**Spam, deceptive practices: misleading metadata** (`spam`). Titles, thumbnails, descriptions or tags that
trick viewers about the content, or excessive or unrelated tags, are not allowed.

| Check | Fails when |
|---|---|
| title_numbers_true | a number in the title isn't in the script or research |
| tags_no_other_channels | another creator's or channel's name is in the tags or title |
| tags_limit | tags exceed YouTube's 500 characters |
| hashtags | > 15 hashtags (warn > 5; YouTube ignores them all past 60) |
| title_caps, title_matches_video, tags_relevant, description_links ⚠️ | shouting caps, title words the video never covers, tags unrelated to the content, links not from research.md |

**Advertiser-friendly guidelines** (`ads`). Apply to the video, thumbnail, title, description and tags. Strong
profanity in a title or thumbnail means no ads; moderate profanity there means limited ads; plus topics such as
violence, shocking content, drugs, firearms, sensitive events. (YouTube relaxed some controversial-topic rules
in January 2026, but the categories stand.)

| Check | Fails when |
|---|---|
| profanity_strong | strong profanity anywhere in narration or metadata |
| profanity_title | moderate profanity in title or tags |
| ad_sensitive_terms ⚠️ | words from the sensitive list appear; a person reads the context |

The thumbnail image itself isn't read by the gate: its text and imagery are covered by your title + thumbnail
approval.

## Project rules the gate also enforces

`facts`: every `[C#]` tag in the script exists in research.md and has a source; every spoken number first
appears in a tagged paragraph (`numbers_tagged`); derived figures say "our calculation" (⚠️); the description
links at least one research source. `house`: title 1–60 characters, description ≤ 5,000, ≥ 3 chapters from
0:00 each ≥ 10 s and matching `metadata.chapters`, made-for-kids set, privacy `private`, publish time in the
future, three 16:9 thumbnails ≥ 1280 wide and ≤ 2 MB, captions present, the video file present, under 5 min with the end screen (❌), hook
≤ 40 words with a first sentence ≤ 12 and no stock opener (❌), no "last year" wording (⚠️), three different
thumbnail ideas of ≤ 4 words (⚠️). The reasons are in `channel/config/virality.md` (kk, 2027-01-01).

## Channel structure rule (kk, 2026-12-09)

Every video from video 2 on opens with a short intro of what it explains, and has a Tik segment after the first
quarter and before halfway that promotes the channel and our other videos and asks viewers to subscribe.
The script prompt asks for both; the gate checks them:

| Check | Fails when |
|---|---|
| intro | no `## … Intro` section among the first three sections, or it runs over 80 words |
| tik_promo | no section before the outro asks viewers to subscribe, or that section (preferably headed "Tik's break") starts before 20 % or after 55 % of the narration |
| tik_promo_videos ⚠️ | the break doesn't point to the channel or our other videos |

## Sources (read 2026-12-08/09)

- YouTube channel monetization policies (inauthentic and reused content): https://support.google.com/youtube/answer/1311392
- July 2026 clarification of inauthentic content (TechCrunch, 2026-07-20): https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/
- Disclosing altered or synthetic content: https://support.google.com/youtube/answer/14328491
- Advertiser-friendly content guidelines: https://support.google.com/youtube/answer/6162278
- January 2026 update on controversial topics (Tubefilter): https://www.tubefilter.com/2026/01/15/youtube-sensitive-content-ad-monetization-guidelines-update/
- Spam, deceptive practices and scams policies: https://support.google.com/youtube/answer/2801973
