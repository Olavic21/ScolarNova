"""Limitation simple des tentatives de connexion répétées (en mémoire, par clé)."""

from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
from threading import Lock

MAX_ATTEMPTS = 5
WINDOW_MINUTES = 5
_lock = Lock()
_failures: dict[str, deque[datetime]] = defaultdict(deque)


def is_blocked(key: str, max_attempts: int = MAX_ATTEMPTS) -> bool:
    now = datetime.now(timezone.utc)
    seuil = now - timedelta(minutes=WINDOW_MINUTES)
    with _lock:
        tentatives = _failures[key]
        while tentatives and tentatives[0] < seuil:
            tentatives.popleft()
        return len(tentatives) >= max_attempts


def register_failure(key: str) -> None:
    now = datetime.now(timezone.utc)
    seuil = now - timedelta(minutes=WINDOW_MINUTES)
    with _lock:
        tentatives = _failures[key]
        while tentatives and tentatives[0] < seuil:
            tentatives.popleft()
        tentatives.append(now)


def clear_failures(key: str) -> None:
    with _lock:
        _failures.pop(key, None)


def reset_all() -> None:
    with _lock:
        _failures.clear()
