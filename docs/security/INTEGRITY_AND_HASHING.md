# TeachHub Integrity, Hashing and Audit Design

**Status:** Proposed security baseline  
**Purpose:** Use cryptographic hashes to detect unauthorised changes to records, files, learning artifacts and audit history.

## 1. What hashes do and do not do

A cryptographic hash such as SHA-256 maps bytes to a fixed-length digest. If the bytes change, the digest should change with overwhelming probability.

Hashes can support:
- File and artifact integrity checks.
- Reproducible provenance manifests.
- Detection of changed audit events.
- Content-addressed storage and duplicate detection.
- Verification that an exported record matches a previously recorded version.

Hashes do not:
- Encrypt confidential data.
- Authenticate a user by themselves.
- Prove that the original information was true.
- Prevent a privileged attacker from changing both data and its hash.
- Replace access control, backups, signatures or secure key management.

## 2. Passwords and authentication

Do not store passwords as plain SHA-256 hashes.

Preferred approach: delegate authentication to a mature identity provider using secure password storage and modern session controls. If TeachHub ever operates password authentication itself, use a password-hashing function designed for passwords, such as Argon2id, with a unique salt and parameters reviewed against current security guidance.

Never create a custom password hashing scheme. Never log passwords, authentication tokens, recovery codes or provider secrets.

## 3. Hashing educational files and artifacts

For each uploaded or generated artifact, record:
- Tenant and owner.
- Artifact ID and version.
- Media type and byte length.
- SHA-256 digest of the exact stored bytes.
- Creation time and source workflow.
- Optional parent artifact IDs and tool/model version.
- Retention and visibility classification.

Compute the digest server-side from the exact bytes accepted by storage. Verify it when retrieving, exporting or transferring the artifact. Do not trust a digest supplied only by the browser.

Example Python implementation:

```python
from hashlib import sha256
from pathlib import Path

def sha256_file(path: str) -> str:
    digest = sha256()
    with Path(path).open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()
```

## 4. Canonical event records and hash chain

For high-value audit events, create an append-only event record containing at least:
- Event schema version.
- Event ID.
- Tenant ID.
- Actor identity and trusted membership reference.
- Action and target record.
- Server-assigned UTC timestamp.
- Relevant before/after version references or change summary.
- Previous event hash within the defined chain.
- Hash algorithm identifier.

Canonicalise the event payload before hashing. Define stable UTF-8 encoding, key ordering, number representation, timestamp format and treatment of null values. Hash the canonical payload plus the previous event hash.

Conceptual construction:

```text
event_hash = SHA256(
  "TEACHHUB-AUDIT-V1\n" +
  previous_event_hash +
  "\n" +
  canonical_event_payload
)
```

Use a separate chain per tenant or a clearly defined partition. A chain detects alteration or removal within the chain when a trusted later checkpoint is available. It does not prevent a privileged attacker from rewriting an entire unanchored chain.

## 5. Stronger tamper evidence

Periodically create signed checkpoints over audit-chain heads.

Preferred design:
- Sign checkpoints using Ed25519 or another reviewed digital-signature scheme.
- Keep private signing keys in a managed KMS/HSM or a tightly controlled signing service.
- Store public verification keys and key IDs separately.
- Retain signed checkpoints in a separate, restricted or write-once location.
- Record key rotation and revocation events.
- Verify checkpoints during audit and export.

HMAC can authenticate records between trusted services that share a secret, but it does not provide public verifiability because every verifier holding the secret can also create a valid MAC. Use digital signatures when independent verification is required.

## 6. What should be hashed

Prioritise:
1. Academic submissions and portfolio artifacts.
2. Published course resources and curriculum versions.
3. Assessment rubrics and released results.
4. Financial and reconciliation events.
5. Privileged permission changes.
6. AI-generated outputs retained as academic evidence.
7. Migration manifests and exports.

Do not indiscriminately hash every transient UI event. Hashing should support a defined integrity or audit requirement.

## 7. Privacy and data minimisation

Do not put raw personal data, student names, email addresses, phone numbers, medical details or confidential content into public hash registries.

A plain hash of predictable personal data can be guessed through dictionary attacks. Keep hashes inside access-controlled records; use keyed constructions or random identifiers where linkability and guessing are concerns.

A hash is not anonymisation. Retention, deletion and legal obligations still apply.

## 8. Migration provenance

For each migration batch, produce a manifest containing:
- Source system and export identifier.
- Target schema and migration version.
- Record counts by entity and tenant.
- Per-file and per-batch SHA-256 digests.
- Rejected or transformed record counts.
- Start/end timestamps.
- Tool version and operator/service identity.
- Verification results.

Never store Firebase credentials or secrets in the manifest.

## 9. Required tests

- Same bytes produce the same digest.
- A one-byte change produces a different digest.
- Large files are hashed incrementally.
- Canonical event serialization is deterministic.
- Event chain verification detects modified, reordered or missing events.
- Signature verification fails after payload alteration.
- Key rotation preserves verification of old checkpoints.
- Tenant-scoped users cannot read another tenant's hashes or artifacts.
- Migration counts and digests reconcile before cutover.

## 10. Implementation rule

Introduce a small, versioned integrity module with tests. Do not retrofit hashes into every database record until ownership, canonicalisation, retention and verification workflows are defined. Hashing should be a platform capability, not decorative fields added to tables.
