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

Timing is caption-driven: `at('phrase')` returns when a phrase is spoken, so every scene and reveal lands on its
words (a typo fails the build). Video 1 (T002) keeps its captions in `src/cues.json`.

## One folder per video (from T003 on)

`src/<ID>/` holds a video's `cues.json`, `scenes.tsx` (scenes, Tik moves, sound accents), `art.tsx`, `Video.tsx` and
`Thumbs.tsx`; `src/episode.tsx` is the shared shell (scenes, Tik, captions, voice, ducked effects). Register
`<ID>Full`, `<ID>ThumbA`, `<ID>ThumbB` in `src/Root.tsx`.

```bash
# before the voice exists: stand-in timings, to build and preview scenes silently
python3 scripts/cues.py estimate ../videos/<folder>/narration.txt src/T003/cues.json
# record the voice without MPT (Edge TTS, one request per paragraph): voice.mp3 + captions.srt
python3 ../tools/record_voice.py ../videos/<folder>
# after the voice render (the runner does this before every render)
python3 scripts/cues.py from-srt ../videos/<folder>/captions.srt src/T003/cues.json
npx remotion render src/index.ts T003Full out/t003.mp4 --props='{"theme":"sunny"}'
```

Anchor phrases must sit inside one clause of the script (no comma or full stop inside them), so they survive
any caption split.

Fonts: Inter (Rasmus Andersson), SIL Open Font License 1.1.
