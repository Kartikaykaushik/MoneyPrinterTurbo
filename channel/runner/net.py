"""HTTP clients: OmniRoute (LLM gateway) and youtube-automation-agent (stage 8). Stdlib only."""
from __future__ import annotations

import json
import re
import urllib.error
import urllib.request

from .core import Config, Permanent, QuotaExceeded, Waiting


def _post(url: str, body: dict, headers: dict, timeout: float) -> dict:
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", **headers})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode() or "{}")
    except urllib.error.HTTPError as exc:
        text = exc.read().decode(errors="replace")[:2000]
        if "quotaExceeded" in text:
            raise QuotaExceeded(text) from exc
        if exc.code in (400, 401, 403, 404, 409, 422):
            raise Permanent(f"HTTP {exc.code} from {url}: {text}") from exc
        raise RuntimeError(f"HTTP {exc.code} from {url}: {text}") from exc


# ----------------------------------------------------------------- OmniRoute

def llm_quality(cfg: Config, system: str, user: str) -> str:
    """One chat completion on the yt-quality combo (Claude) through OmniRoute."""
    c = cfg["llm"]
    base = cfg.env.get(c["base_url_env"], "http://127.0.0.1:20128/v1").rstrip("/")
    key = cfg.env.get(c["quality_key_env"])
    if not key:
        raise Waiting(f"set {c['quality_key_env']} in channel/config/.env (OmniRoute key for yt-quality)")
    model = cfg.env.get(c["quality_model_env"], "yt-quality")
    out = _post(f"{base}/chat/completions",
                {"model": model, "temperature": 0.7, "max_tokens": 8000,
                 "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}]},
                {"Authorization": f"Bearer {key}"}, c.get("timeout_seconds", 600))
    try:
        return out["choices"][0]["message"]["content"]
    except (KeyError, IndexError) as exc:
        raise RuntimeError(f"unexpected OmniRoute reply: {str(out)[:300]}") from exc


def json_block(text: str) -> dict:
    """First JSON object in an LLM reply (fenced or bare)."""
    m = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.S) or re.search(r"(\{.*\})", text, re.S)
    if not m:
        raise RuntimeError("LLM reply has no JSON object")
    return json.loads(m.group(1))


# ----------------------------------------------------------------------- YAA

class Yaa:
    def __init__(self, cfg: Config):
        y = cfg["yaa"]
        self.base = cfg.env.get(y["base_url_env"], y["default_base_url"]).rstrip("/")
        self.key = cfg.env.get(y["api_key_env"], "")

    def post(self, path: str, body: dict) -> dict:
        try:
            return _post(f"{self.base}{path}", body, {"x-api-key": self.key} if self.key else {}, 120)
        except urllib.error.URLError as exc:
            raise RuntimeError(f"youtube-automation-agent not reachable at {self.base} ({exc.reason}); start it with `npm start`") from exc

    def import_folder(self, folder: str) -> dict:
        return self.post("/api/content/import", {"folder": folder})["result"]

    def approve(self, production_id: str, body: dict) -> dict:
        return self.post(f"/api/content/{production_id}/approve", body)["result"]
