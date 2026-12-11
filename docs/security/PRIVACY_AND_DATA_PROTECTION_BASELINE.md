# TeachHub Privacy and Data Protection Baseline

**Status:** Engineering requirements; not a legal compliance certification  
**Applies to:** Hosted, institution-local and hybrid TeachHub deployments  
**Legal baselines:** Kenya Data Protection Act 2019 and EU GDPR where territorially applicable

## 1. Design objective

TeachHub must provide strong privacy and security without making ordinary learning workflows difficult. Security controls should operate in the background. Users should only be interrupted when a meaningful choice, additional permission or legally required notice is needed.

TeachHub adopts a stricter internal standard than minimum legal compliance in selected areas. This internal standard does not replace a lawful-basis assessment or a deployment-specific legal review.

## 2. Non-negotiable principles

1. Deny access by default; grant only the minimum access needed for a defined purpose.
2. Enforce identity, tenant membership and role permissions on trusted server-side boundaries.
3. Separate personal student work, private learning interactions and institutional academic records.
4. Do not expose student identity to an AI provider when the task can be completed without it.
5. Do not use identifiable student data to train or fine-tune models by default.
6. Do not give teachers, administrators, developers or providers automatic access to private student-assistant conversations.
7. Make access, disclosure, export, correction, retention and deletion auditable.
8. Preserve user experience through sensible defaults, clear explanations and progressive disclosure.
9. Apply equivalent security controls in hosted and institution-local deployments.
10. Never represent a hash as encryption, anonymisation, authentication or proof of truth.

## 3. Legal mapping

### Kenya
- Data Protection Act 2019: processing principles, lawful basis, transparency, data-subject rights, children's data, data protection by design/default, processor obligations, security safeguards, impact assessments and cross-border transfers.
- Applicable regulations and Office of the Data Protection Commissioner guidance.
- Controller and processor roles, registration obligations and the need for a DPIA must be assessed for each deployment.

### European Union
- GDPR Article 5: principles, including purpose limitation, data minimisation, accuracy, storage limitation, integrity and confidentiality, and accountability.
- Article 6: lawful bases for processing. Consent is not the default lawful basis for every educational operation.
- Article 8: conditions for children's consent where an information-society service is offered directly to a child and processing is based on consent. The applicable age threshold depends on the relevant Member State.
- Articles 12–22: transparent information and data-subject rights, subject to applicable conditions and exceptions.
- Article 25: data protection by design and by default.
- Article 28: processor requirements and contracts.
- Article 32: security of processing.
- Article 35: data protection impact assessments for likely high-risk processing.
- Articles 44–49: international transfers.

A service based in Kenya is not automatically subject to every GDPR provision merely because it follows GDPR principles. Territorial scope must be assessed under Article 3 for the actual service and deployment.

## 4. TeachHub's stronger internal defaults

| Area | Internal default |
|---|---|
| AI provider access | No identity or academic history unless strictly necessary for the specific task |
| Model training | No training or fine-tuning on identifiable student data by default |
| Private assistant conversations | Visible to the student; no routine teacher or administrator access |
| Institutional access | Based on documented educational, operational or safeguarding purposes |
| Data collection | Collect only fields required for the selected workflow |
| External providers | Allowlist, privacy/security review, processor terms, retention review and transfer assessment before activation |
| Retention | Purpose-specific schedules; no indefinite retention by convenience |
| Portfolio sharing | Student selects the evidence and credentials to share |
| Offline data | Encrypted local storage where feasible; avoid caching authenticated shared records |
| Developer access | No production student data in development, logs, test fixtures or issue reports |

These are platform defaults. Lawful safeguarding, assessment, legal retention and incident-response duties may require carefully scoped exceptions with documented authority and audit.

## 5. User experience requirements

- Sign-in, normal lesson access, ordinary assignment submission and progress saving should not trigger repeated privacy prompts.
- Explain a data use when it is not obvious, when an external provider is involved, or when the user must make a meaningful choice.
- Consent must not be used as a blanket substitute for determining a lawful basis.
- Privacy settings should use plain language and safe defaults.
- A denied operation should explain the next safe action without exposing another person's information.
- Do not make a user understand cryptographic algorithms or key management to complete ordinary learning.
- Account recovery and device replacement must be considered in key lifecycle design.

## 6. AI provider gateway requirements

Every model call must pass through a server-side policy boundary that:
- Accepts a task-specific, typed request rather than an unrestricted user/profile object.
- Applies data classification and field allowlists.
- Removes unnecessary direct identifiers where reliable.
- Enforces provider approval, model capability, institution policy and cost/rate limits.
- Records provider, model, purpose, data categories and policy decision without copying sensitive prompt contents into ordinary logs.
- Applies retention, deletion, subprocessor and international-transfer requirements.
- Supports provider disablement and local-model fallback where available.
- Fails closed when a provider is not approved for the requested data category.

A text-pattern filter is not a complete PII detector. High-risk workflows require structured inputs, explicit classification and stronger controls than regular-expression scanning.

## 7. Cryptographic controls

- TLS for network transport.
- Authenticated encryption such as AES-256-GCM for sensitive stored data, with managed key lifecycle.
- SHA-256 for integrity fingerprints of exact stored bytes and canonical records.
- HMAC-SHA-256 only for keyed matching or integrity use cases where shared-secret verification is appropriate.
- Digital signatures for independently verifiable institutional credentials and audit checkpoints.
- A mature identity provider for password authentication; never store plain SHA-256 password digests.
- Key separation, least privilege, rotation, recovery, revocation and documented incident procedures.

## 8. Student work and portable evidence

Original student work, institutional assessment records and issuer-verifiable credentials are distinct objects with distinct ownership, access and retention rules.

A student should be able to select and export appropriate portfolio evidence. An institution may issue a signed credential or assessment record without automatically owning every original project file or private learning conversation. A receiving institution should be able to verify a selected credential without receiving the student's complete academic history.

A digest alone does not prove authorship. Authorship and assessment provenance require trusted identity, submission events, timestamps, issuer signatures and a defensible process.

## 9. Required controls before real student data

- Tenant isolation and role authorization tested at every data access boundary.
- Server actions authenticate and authorize independently of client route guards.
- AI gateway and provider contracts reviewed.
- Data inventory, purpose, lawful basis, retention and transfer map documented.
- DPIA completed where required.
- Children's-data safeguards and guardian/learner notices reviewed.
- Backup, restore, deletion and incident-response procedures tested.
- Audit events protected against unauthorised alteration.
- No critical or high security findings left unresolved without documented risk acceptance.

## 10. Primary references

- EU GDPR official text: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/
- Kenya Data Protection Act 2019: https://kenyalaw.org/kl/fileadmin/pdfdownloads/Acts/2019/TheDataProtectionAct__No24of2019.pdf
- ODPC Kenya: https://www.odpc.go.ke/
- OWASP ASVS 5.0.0: https://asvs.owasp.org/
- OWASP Web Security Testing Guide: https://wstg.owasp.org/
- OWASP GenAI Security Project: https://genai.owasp.org/

## 11. Approval boundary

This document is an engineering baseline. It does not establish legal compliance, replace a controller/processor assessment, or substitute for advice from a qualified Kenyan and EU data-protection professional before deployment.
