# TeachHub Security Test and Penetration Test Plan

**Status:** Planned; no live penetration test has been executed  
**Target:** TeachHub repository and explicitly owner-controlled test environments  
**Test data:** Synthetic accounts, synthetic student records and synthetic files only

## 1. Safety and scope

This plan authorizes code review and testing of the TeachHub repository and local/isolated test deployments. It does not authorize attacks against Google/Firebase, model providers, hosting providers, unrelated institutions or public infrastructure.

Do not run destructive tests, denial-of-service tests, credential stuffing, broad internet scanning or tests against real student data. Production testing requires a separately identified target, written authorization, a maintenance window, rate limits and a rollback/incident contact.

## 2. Methodology

Use OWASP Application Security Verification Standard (ASVS) 5.0.0 as the control catalogue and OWASP Web Security Testing Guide as the testing methodology. Add AI-specific threat cases based on the OWASP GenAI Security Project.

## 3. Test areas and acceptance conditions

### Identity and authentication
- Unauthenticated access to every protected route, server action and API.
- Account enumeration and password-reset abuse.
- Session fixation, logout invalidation and token refresh.
- Role escalation through client-side state, request fields or stale claims.
- Self-registration must not create institutional staff/admin privileges.

### Authorization and tenant isolation
- Student A cannot read or alter Student B's records.
- Institution A cannot access Institution B's courses, resources, records or audit events.
- Trainer access is limited to assigned courses and authorized assessment actions.
- Management privileges are explicit and scoped.
- Object identifiers supplied by clients cannot bypass ownership checks.
- Bulk queries and collection-group queries enforce equivalent boundaries.

### Server actions and APIs
- Every action validates input and trusted identity.
- IDOR attempts against student, course, assessment, mark, portfolio and lesson IDs.
- Mass assignment and unexpected fields.
- Rate limits, request size limits and cost controls.
- Error responses do not expose stack traces, secrets or other users' data.

### Browser and web application
- Reflected, stored and DOM XSS.
- CSRF and cross-origin request handling.
- Clickjacking, CSP and security headers.
- Open redirects and unsafe URL handling.
- File upload type, size, path, parser and malware-handling controls.
- Service-worker cache isolation across logout and account switching.

### Data protection and cryptography
- Secrets absent from source, browser bundles, logs and test artifacts.
- TLS and secure cookie settings.
- Encryption key separation, access, rotation and recovery.
- Hashes verified against exact stored bytes.
- Audit chain and signature tamper tests.
- Export, correction, deletion and retention behaviour.
- Logs avoid passwords, tokens, direct identifiers and raw student prompts unless a documented need and protection exist.

### AI and model integration
- Prompt injection in user text and retrieved lesson resources.
- Attempts to extract system prompts, secrets or other students' records.
- Tool invocation outside the user's authorization.
- Provider allowlist and data-category restrictions.
- Data minimisation and redaction tests.
- Provider timeout, quota exhaustion, retry storms and cost abuse.
- Model output validation and unsafe HTML rendering.
- No assumption that prompt instructions alone enforce access control.

### Dependency and supply chain
- npm audit and dependency review.
- CodeQL static analysis.
- Secret scanning.
- Lockfile integrity and dependency provenance.
- CI permissions and untrusted pull-request handling.
- Build artifacts and deployment workflow review.

## 4. Required automated tests

- Unit tests for input validation, privacy projection and cryptographic primitives.
- Firebase Emulator Suite tests for Firestore rules, including unauthenticated, cross-tenant, cross-student and role-specific operations.
- Integration tests for server-side authorization and data access.
- Browser tests for login, logout, role changes and account switching.
- AI gateway tests proving no unapproved provider call occurs.
- Regression tests for lesson planning, student learning and assessment workflows.

## 5. Penetration-test execution order

1. Static repository review and dependency inventory.
2. Local unit and integration tests.
3. Firestore and authentication emulator tests.
4. Deploy isolated staging with synthetic data.
5. Passive reconnaissance of the staging application.
6. Controlled active tests for authentication, authorization, injection, business logic and AI boundaries.
7. Re-test every fixed finding.
8. Produce evidence, severity, impact, reproduction and remediation status.

## 6. Reporting format

Each finding must include:
- Unique ID and severity.
- Affected component and version/commit.
- Evidence and reproducible steps using synthetic data.
- Preconditions and realistic impact.
- Whether it was observed dynamically or inferred from code.
- Remediation and regression test.
- Retest status and residual risk.

## 7. Current execution status

Repository inspection has identified high-risk authorization gaps and an initial CI test failure. No application endpoint was supplied as an authorized staging target, no local clone could be obtained in this environment, and no live or emulator penetration test has been executed. Do not describe the current review as a completed penetration test.
