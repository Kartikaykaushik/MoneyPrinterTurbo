"""Parsing helpers shared by the runner stages and the policy gate (stdlib only)."""
from __future__ import annotations

import hashlib
import re
import unicodedata
from pathlib import Path

CLAIM_TAG = re.compile(r"\[(C\d+[a-z]?(?:\s*,\s*C\d+[a-z]?)*)\]")
URL = re.compile(r"https?://[^\s)>\]|]+")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sha256_files(paths: list[Path]) -> str:
    """One hash over several files (missing files count as empty, so a new file changes the hash)."""
    h = hashlib.sha256()
    for p in paths:
        h.update(p.name.encode())
        h.update(sha256_file(p).encode() if p.exists() else b"-")
    return h.hexdigest()


def slugify(text: str, max_words: int = 4) -> str:
    stop = {"a", "an", "the", "of", "to", "in", "on", "for", "and", "or", "is", "are", "why", "how",
            "what", "does", "do", "your", "you", "its", "it", "inside", "really", "from", "with", "than"}
    ascii_text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()
    ascii_text = re.sub(r"(?<=\d),(?=\d)", "", ascii_text)
    words = [w for w in re.findall(r"[a-z0-9]+", ascii_text) if w not in stop]
    return "-".join(words[:max_words]) or "video"


# ---------------------------------------------------------------- script.md

def script_sections(script_md: str) -> list[str]:
    """Level-2 headings of the script, without numbering or timings."""
    out = []
    for line in script_md.splitlines():
        if line.startswith("## "):
            title = re.sub(r"^\d+\.\s*", "", line[3:]).strip()
            title = re.sub(r"\s*\(\d+:\d+.*?\)\s*$", "", title)
            if title.lower() != "production notes":
                out.append(title)
    return out


def vo_paragraphs(script_md: str, keep_tags: bool = False) -> list[str]:
    """Spoken lines: every paragraph after a **VO:** label, up to the next bullet, heading or bold label."""
    paras: list[str] = []
    cur: list[str] = []
    in_vo = False

    def flush():
        if cur:
            paras.append(" ".join(cur).strip())
            cur.clear()

    for raw in script_md.splitlines():
        line = raw.strip()
        if line.startswith("**VO:**"):
            flush()
            in_vo = True
            rest = line[len("**VO:**"):].strip()
            if rest:
                cur.append(rest)
            continue
        if not in_vo:
            continue
        if line.startswith(("- ", "* ", "#", "**", "---", "|")):
            flush()
            in_vo = False
        elif not line:
            flush()
        else:
            cur.append(line)
    flush()
    if not keep_tags:
        paras = [re.sub(r"\s+", " ", CLAIM_TAG.sub("", p)).strip() for p in paras]
        paras = [re.sub(r"\s+([.,?!])", r"\1", p) for p in paras]
    return [p for p in paras if p]


def narration(script_md: str) -> str:
    return "\n\n".join(vo_paragraphs(script_md)) + "\n"


def script_seconds(script_md: str, wpm: float = 172, tail: float = 6) -> float:
    """Expected length of the finished video: spoken words at the voice's measured pace, plus the end screen."""
    return len(narration(script_md).split()) / wpm * 60 + tail


def script_claim_ids(script_md: str) -> set[str]:
    ids: set[str] = set()
    for m in CLAIM_TAG.finditer(script_md):
        ids.update(x.strip() for x in m.group(1).split(","))
    return ids


# -------------------------------------------------------------- research.md

def research_claims(research_md: str) -> dict[str, dict]:
    """Claim rows `| C1 | claim | source | ...` → {id: {text, urls, sourced, derived}}.
    A claim is sourced when its row has a link, says "same", names a source linked elsewhere in the file,
    or is marked derived ("our calculation"). Rows under a "Not used" heading are ignored."""
    link_titles = [t.lower() for t, _ in re.findall(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", research_md)]
    claims: dict[str, dict] = {}
    skipping = False
    for line in research_md.splitlines():
        if line.startswith("## "):
            skipping = bool(re.search(r"not used|rejected|unverified", line, re.I))
        m = re.match(r"^\|\s*(C\d+[a-z]?)\s*\|(.*)$", line.strip())
        if not m or skipping:
            continue
        cells = [c.strip() for c in m.group(2).split("|")]
        row = " | ".join(cells)
        urls = URL.findall(row)
        derived = bool(re.search(r"derived|our calculation", row, re.I))
        src = re.sub(r"\(.*?\)", "", cells[1] if len(cells) > 1 else "").strip().lower()
        named = bool(src) and any(src in t or t in src for t in link_titles)
        same = bool(re.search(r"\bsame\b", src))
        claims[m.group(1)] = {
            "text": cells[0] if cells else "",
            "urls": urls,
            "derived": derived,
            "sourced": bool(urls) or same or named or derived,
        }
    return claims


def research_sources(research_md: str) -> list[dict]:
    """Markdown links in research.md as [{title, url}], de-duplicated, in order."""
    seen, out = set(), []
    for title, url in re.findall(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", research_md):
        if url not in seen:
            seen.add(url)
            out.append({"title": title, "url": url})
    return out


# --------------------------------------------------------------------- srt

def srt_cues(srt: str) -> list[tuple[float, float, str]]:
    out = []
    for block in re.split(r"\n\s*\n", srt.strip()):
        lines = block.strip().splitlines()
        idx = next((i for i, ln in enumerate(lines) if "-->" in ln), None)
        if idx is None:
            continue
        a, b = [x.strip() for x in lines[idx].split("-->")]
        out.append((_srt_time(a), _srt_time(b.split()[0]), " ".join(lines[idx + 1:]).strip()))
    return out


def _srt_time(s: str) -> float:
    h, m, sec = s.replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + float(sec)


def stamp(sec: float) -> str:
    sec = int(sec)
    if sec >= 3600:
        return f"{sec // 3600}:{sec % 3600 // 60:02d}:{sec % 60:02d}"
    return f"{sec // 60}:{sec % 60:02d}"


def chapters_from_captions(spec: list[dict], cues: list[tuple[float, float, str]]) -> list[dict]:
    """spec: [{"anchor", "title"}]; the first chapter starts at 0:00, the others at the caption that
    begins with (or else contains) the anchor. Raises ValueError on a missing anchor or a chapter < 10 s."""
    def norm(s: str) -> str:
        return re.sub(r"[^a-z0-9 ]", "", s.lower())

    out = []
    for i, ch in enumerate(spec):
        t = 0.0
        if i:
            a = norm(ch["anchor"])
            hit = [c[0] for c in cues if norm(c[2]).startswith(a)] or [c[0] for c in cues if a in norm(c[2])]
            if not hit:
                raise ValueError(f"chapter anchor not found in captions: {ch['anchor']!r}")
            t = hit[0]
        out.append({"start": stamp(t), "seconds": round(t, 2), "title": ch["title"]})
    for a, b in zip(out, out[1:]):
        if b["seconds"] - a["seconds"] < 10:
            raise ValueError(f"chapter shorter than 10 s (YouTube minimum): {a['title']!r}")
    return out


def retime_metadata(meta: dict, spec: list[dict], cues: list[tuple[float, float, str]]) -> dict:
    """metadata.json with its chapters (and the description's Chapters block) re-timed from real captions."""
    chapters = chapters_from_captions(spec, cues)
    block = "Chapters\n" + "\n".join(f"{c['start']} {c['title']}" for c in chapters)
    desc, n = re.subn(r"Chapters\n(?:(?:\d+:)?\d{1,2}:\d{2} .*\n?)+", lambda _m: block + "\n", meta.get("description", ""))
    if n != 1:
        raise ValueError("no Chapters block in the description")
    out = {k: v for k, v in meta.items() if k != "_note"}
    out["description"], out["chapters"] = desc.strip(), chapters
    return out


def description_chapters(description: str) -> list[tuple[str, str]]:
    return re.findall(r"^\s*((?:\d+:)?\d{1,2}:\d{2})\s+(.+?)\s*$", description, re.M)


# ------------------------------------------------------------- similarity

def words(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", unicodedata.normalize("NFKD", text).lower())


def shingles(text: str, n: int) -> set[tuple[str, ...]]:
    w = words(text)
    return {tuple(w[i:i + n]) for i in range(max(0, len(w) - n + 1))}


def containment(a: set, b: set) -> float:
    """Share of a's shingles that also appear in b."""
    return len(a & b) / len(a) if a else 0.0


def jaccard(a: set, b: set) -> float:
    return len(a & b) / len(a | b) if (a or b) else 0.0
