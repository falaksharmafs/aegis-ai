from typing import Optional

import google.generativeai as genai
import httpx

from config import settings

_configured = False


def _ensure_configured() -> bool:
    global _configured
    if not settings.GEMINI_API_KEY:
        return False
    if not _configured:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        _configured = True
    return True


def generate_text(prompt: str) -> Optional[str]:
    """Returns None (never raises) on missing key or any API failure, so
    callers can fall back to deterministic logic without special-casing."""
    if not _ensure_configured():
        return None
    try:
        model = genai.GenerativeModel(settings.GEMINI_MODEL)
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception:
        return None


def analyze_image(image_url: str, prompt: str) -> Optional[str]:
    if not _ensure_configured():
        return None
    try:
        image_bytes = httpx.get(image_url, timeout=10.0).content
        model = genai.GenerativeModel(settings.GEMINI_MODEL)
        response = model.generate_content([prompt, {"mime_type": "image/jpeg", "data": image_bytes}])
        return response.text.strip()
    except Exception:
        return None
