"""Versioned SHA-256 integrity helpers for TeachHub.

This module provides tamper-evident digests. It does not encrypt data,
authenticate users, or replace access control and secure key management.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import re
from collections.abc import Mapping, Sequence
from typing import Any

_HASH_RE = re.compile(r"^[0-9a-f]{64}$")
_DOMAIN = b"TEACHHUB-AUDIT-V1\n"


def hash_bytes(data: bytes) -> str:
    """Return the lowercase SHA-256 digest of exact byte content."""
    if not isinstance(data, bytes):
        raise TypeError("data must be bytes")
    return hashlib.sha256(data).hexdigest()


def canonical_json_bytes(value: Any) -> bytes:
    """Serialize JSON-compatible data deterministically for hashing."""
    try:
        encoded = json.dumps(value, sort_keys=True, separators=(",", ":"),
                             ensure_ascii=False, allow_nan=False)
    except (TypeError, ValueError) as exc:
        raise ValueError("value must contain only finite, JSON-compatible data") from exc
    return encoded.encode("utf-8")


def hash_audit_event(event: Mapping[str, Any], previous_hash: str | None = None) -> str:
    """Hash a canonical event with domain separation and its previous hash."""
    if previous_hash is None:
        previous_hash = "0" * 64
    if not isinstance(previous_hash, str) or not _HASH_RE.fullmatch(previous_hash):
        raise ValueError("previous_hash must be a lowercase SHA-256 hex digest")
    payload = canonical_json_bytes(dict(event))
    material = _DOMAIN + previous_hash.encode("ascii") + b"\n" + payload
    return hashlib.sha256(material).hexdigest()


def verify_audit_chain(events: Sequence[Mapping[str, Any]]) -> bool:
    """Verify ordered records containing event, previous_hash and event_hash.

    The first record must reference the all-zero genesis digest. This detects
    edits, reordering and missing links in the supplied sequence. It cannot
    detect truncation without a trusted, separately retained checkpoint.
    """
    expected_previous = "0" * 64
    for record in events:
        try:
            event = record["event"]
            previous_hash = record["previous_hash"]
            event_hash = record["event_hash"]
        except (KeyError, TypeError):
            return False
        if previous_hash != expected_previous:
            return False
        if not isinstance(event_hash, str) or not _HASH_RE.fullmatch(event_hash):
            return False
        try:
            calculated = hash_audit_event(event, previous_hash)
        except (TypeError, ValueError):
            return False
        if not hmac.compare_digest(calculated, event_hash):
            return False
        expected_previous = event_hash
    return True
