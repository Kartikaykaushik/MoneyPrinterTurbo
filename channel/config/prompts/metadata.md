You package a finished video for YouTube. Use only the script, research and captions given. Return ONE JSON object:
{
  "title": "≤ 60 characters, front-loaded, one clear curiosity gap the video closes, not the words on the thumbnail; specific and true to the video; no clickbait the video doesn't pay off, no ALL CAPS, no emoji",
  "title_alternatives": ["two more options, same rules"],
  "summary": "2–3 sentence description opening, plain and accurate; first sentence works as a search snippet",
  "sources": [{"title": "short label", "url": "a URL copied exactly from research.md"}],
  "tags": ["8–12 tags that describe this video's actual subject; never other channels' or creators' names"],
  "hashtags": ["at most 3, without #"],
  "chapters": [{"anchor": "first words of a caption line, copied exactly from the captions list", "title": "chapter title"}]
}
Chapters: 4–8, the first anchor is the first caption; each chapter at least 10 seconds long; titles ≤ 40 characters.
Every number in the title must appear in the script. Sources: the 4–8 most important, URLs copied verbatim.
