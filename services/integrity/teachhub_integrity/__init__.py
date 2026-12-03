"""TeachHub integrity primitives (stdlib-only reference implementation)."""

from .hashing import canonical_json_bytes, hash_audit_event, hash_bytes, verify_audit_chain

__all__ = ["canonical_json_bytes", "hash_audit_event", "hash_bytes", "verify_audit_chain"]
