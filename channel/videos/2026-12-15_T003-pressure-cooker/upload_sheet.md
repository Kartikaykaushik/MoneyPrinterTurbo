# Video 2 upload sheet (YouTube Studio, manual)

Before you start: listen to `final.mp4` once for mispronunciations (Leh, rajma, Papin, kilograms of force).

1. YouTube Studio → **Create → Upload videos** → pick `final.mp4` from `YT Automation/upload_T003`.
2. **Title:** copy `title` from `metadata.json` (or one of `title_alternatives` if you prefer).
3. **Description:** copy `description` from `metadata.json`. Chapters, sources and credits are already in it; the
   chapter times are re-timed from the real captions after the voice render.
4. **Thumbnail:** Upload file → `thumb_a.png` (or `thumb_b.png` if you prefer it).
5. **Audience:** "No, it's not made for kids".
6. **Show more:**
   - Altered content: **No** (synthetic narration voice, clearly non-realistic animation, nothing that imitates a real
     person, place or event).
   - Tags: paste the `tags` list, comma-separated.
   - Language: English · Caption certification: None · Category: Education.
7. **Video elements:** end screen with a Subscribe element over the last 12 s (the "Next" card), and a **card**
   linking video 1 (popcorn) where Tik says "we have a whole video on that" (about 3:35).
8. **Subtitles:** Add language English → Subtitles: **Add → Upload file → With timing** → `captions.srt`.
9. **Visibility:** choose **Schedule** → Tue 15 Dec 2026, 7:30 PM, time zone India (IST). It stays private until then,
   so you can still pull it.
10. Tell Claude when it's scheduled, with the video link, so it can log it in `logs/uploads.csv`.
