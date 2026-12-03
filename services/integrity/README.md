# TeachHub Integrity Primitives

A small, standard-library-only Python reference module for SHA-256 file digests, deterministic JSON serialization and a hash-linked audit-event sequence.

## Status

This is an isolated foundation prototype. It is not yet connected to TeachHub production requests, database writes, file storage or authentication. Do not represent records as protected until the calling service persists and verifies these values and the operational controls are implemented.

## Run tests

From this directory:

    PYTHONPATH=. python -m unittest discover -s tests -v

## Security boundaries

- SHA-256 is used for integrity digests, not password storage.
- Do not hash passwords with this module. Use a mature identity provider; if TeachHub later owns passwords, use a password-specific KDF such as Argon2id.
- A hash chain detects modification within the supplied sequence but cannot independently detect deletion of the chain tail.
- Production audit chains need signed, independently retained checkpoints and protected signing keys.
- Never put secrets or unnecessary personal or sensitive information in event payloads.
- Tenant authorisation and storage access controls remain mandatory.
