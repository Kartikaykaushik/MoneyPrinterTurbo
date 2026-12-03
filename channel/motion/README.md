# Channel motion graphics (Remotion)

Animated scenes plus the **Tik** mascot (a living price tag, original character) for the channel's videos.
`src/Hook.tsx` is the first test: video 1's opening 39 s.

```bash
cd channel/motion
npm ci
# optional: put the narration and audio here (all git-ignored)
cp ../videos/2026-12-11_T002-cinema-popcorn/voice.mp3 public/voice.mp3
#   (no background music: kk found it distracting, 2026-12-03)
#   public/sfx/{whoosh,pop,ding,thud,print,stamp}.mp3   CC0 sound effects
npx remotion render src/index.ts T002Hook out/t002_hook_sample.mp4 --props='{"theme":"sunny"}'   # themes: sunny, ocean, candy, night
npx remotion render src/index.ts T002Full out/t002_full_sunny.mp4 --props='{"theme":"sunny"}'   # whole video, 7:26
```

With `public/voice.mp3` present, Tik's mouth follows the voice's loudness; without it, it moves while captions are on.
Missing music or sound-effect files are skipped.

Timing is caption-driven: `data/cues.tsv` / `src/cues.json` hold all caption lines, and `at('phrase')` in
`src/timing.ts` returns when a phrase is spoken, so every scene and reveal lands on its words (a typo fails the build).

Fonts: Inter (Rasmus Andersson), SIL Open Font License 1.1.
