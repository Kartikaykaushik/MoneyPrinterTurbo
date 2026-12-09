# Video 1 upload sheet (YouTube Studio, manual)

Before you start: verify your phone number at youtube.com/verify (needed for custom thumbnails), and listen to
`t002_full_sunny_v2.mp4` once for mispronunciations.

1. YouTube Studio → **Create → Upload videos** → pick `t002_full_sunny_v2.mp4` from your YT Automation folder (the animated version you approved).
2. **Title:** copy `title` from `metadata.json`.
3. **Description:** copy `description` from `metadata.json` (chapters, sources and credits are already in it).
4. **Thumbnail:** Upload file → `thumb_a.png` (or `thumb_b.png` if you prefer it).
5. **Audience:** "No, it's not made for kids".
6. **Show more:**
   - Altered content: **No** (synthetic narration voice, but nothing realistic that imitates a real person, place or event).
   - Tags: paste the `tags` list, comma-separated.
   - Language: English · Caption certification: None · Category: Education.
7. **Video elements:** add an end screen with a Subscribe element over the last 12 s (the "Next up" card).
8. **Subtitles:** Add language English → Subtitles: **Add → Upload file → With timing** → `captions.srt`.
9. **Visibility:** choose **Schedule** → Fri 11 Dec 2026, 7:30 PM, time zone India (IST). It stays private until then,
   so you can still pull it.
10. Tell Claude when it's scheduled, with the video link, so it can log it in `logs/uploads.csv`.
