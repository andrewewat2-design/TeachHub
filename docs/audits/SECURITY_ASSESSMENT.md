# TeachHub Security Assessment — Initial Evidence Report

**Assessment date:** 2026-12-11  
**Repository:** andrewewat2-design/TeachHub  
**Review branch:** maintenance/full-repository-audit  
**Commit reviewed:** d12aace4d7d398cab2412dc4fb4199c3ed3c77bd  
**Assessment type:** Source review, configuration review and CI evidence review  
**Status:** Partial; dynamic penetration testing not performed

## 1. Executive summary

The repository is a prototype and must not process real student, staff, assessment or financial records yet. The audit branch has already documented major architectural risks. This assessment independently rechecked selected files and inspected the latest available CI run.

The most important risks are:
1. Firestore rules grant every authenticated user broad read/write access to sensitive collections.
2. Several server actions do not authenticate or authorize the caller before accepting caller-controlled record identifiers or data.
3. Student route layout contains a mock-auth fallback when Firebase Auth is unavailable.
4. AI requests are not yet routed through a central provider privacy gateway.
5. Logs in selected server actions include user-submitted records or question content.
6. The configured Gemini 2.0 Flash model is retired.
7. The existing CI run passes TypeScript checking but fails before build because the Jest configuration/test import is broken.

## 2. Verified findings

### TH-SEC-001 — Broad authenticated Firestore access
**Severity:** Critical  
**Type:** Authorization / tenant isolation  
**Evidence:** firestore.rules

The rules contain a default-deny wildcard, followed by collection-specific grants that allow any authenticated user to read and write all documents in students, courses, enrollments, assessments, studentMarks, lessonPlans and studentQuestions. Matching Firestore allow expressions are permissive: a false wildcard does not override a true collection-specific grant.

**Impact:** An authenticated user may be able to read or modify records belonging to other students or institutions. There are no tenant, ownership or role checks in these grants.

**Status:** Open; migration and data-model mapping required before safely replacing rules. Do not use real student data.

### TH-SEC-002 — Server actions lack trusted authorization
**Severity:** Critical  
**Type:** IDOR / broken access control  
**Evidence:** selected actions in src/app/student/academic-record, src/app/trainer/class-lists, src/app/trainer/assessments and src/app/trainer/lesson-plans.

Examples include caller-supplied studentId, courseId and assessment IDs used for data access or mutation without a trusted server-side identity and membership check. The lesson-plan actions fetch all plans and accept arbitrary IDs for update/delete. The class-list mark-saving action accepts student and assessment IDs from the caller.

**Impact:** A caller may attempt unauthorized record access or modification. Client-side route guards do not provide server-side authorization.

**Status:** Open; requires a central server-only identity, tenant and authorization/data-access boundary.

### TH-SEC-003 — Mock authentication fallback
**Severity:** Critical  
**Type:** Authentication  
**Evidence:** src/app/student/layout.tsx, as documented in the audit branch.

When Firebase Auth is unavailable, the student layout installs a hard-coded mock user and continues into the student portal.

**Impact:** A configuration failure can be presented as a successful authenticated session. This is unsuitable for production.

**Status:** Open; remove from production execution paths or isolate behind an explicit non-production demo flag. Server actions must reject unauthenticated callers.

### TH-SEC-004 — No central AI privacy gateway
**Severity:** High  
**Type:** Sensitive information disclosure / AI governance  
**Evidence:** src/ai/genkit.ts and src/ai/flows.

The application invokes Genkit flows without a common provider policy boundary for data classification, minimisation, provider approval, retention and audit. The academic question flow currently accepts only question and optional course/topic, which limits its structured context, but free text can still contain personal information.

**Impact:** Other AI flows may eventually send lesson or student information without consistent minimisation and provider policy enforcement.

**Status:** Partially addressed in this branch by an initial typed minimisation boundary for the academic-question flow only. This is not a complete DLP system or a provider-contract enforcement layer.

### TH-SEC-005 — Sensitive content in logs
**Severity:** High  
**Type:** Privacy / information exposure  
**Evidence:** src/app/trainer/lesson-plans/actions.ts and src/app/trainer/student-questions/actions.ts.

Selected actions log complete lesson-plan or student-question payloads, which may contain personal or confidential educational content.

**Impact:** Logs can become an unnecessary secondary store of student and institutional information.

**Status:** Open; remove raw payload logging, define structured redacted audit events and control log retention/access.

### TH-SEC-006 — Retired AI model
**Severity:** High  
**Type:** Availability / dependency lifecycle  
**Evidence:** src/ai/genkit.ts configures googleai/gemini-2.0-flash.

Google's current model lifecycle documentation lists Gemini 2.0 Flash as shut down on 1 June 2026. Current stable model options include Gemini 3.8 Flash and Gemini 4 Hydrogen, subject to provider, capability, region, pricing and policy review.

**Impact:** AI calls using the retired model may fail. Updating the model string alone is not a complete Genkit/plugin migration.

**Status:** Open; coordinated SDK/model migration and integration tests required.

### TH-SEC-007 — CI test suite fails before production build
**Severity:** High  
**Type:** Build/test reliability  
**Evidence:** https://github.com/andrewewat2-design/TeachHub/actions/runs/47093422464

The observed run:
- npm ci succeeded.
- TypeScript check succeeded.
- Jest failed before running tests because the lucide-react ESM entry was not transformed.
- Jest reported unknown option moduleNameMapping; the correct option is moduleNameMapper.
- Production build was skipped because the test step failed.

The same npm ci output reported 88 dependency vulnerabilities: 7 low, 36 moderate, 38 high and 7 critical. These are install-time audit counts from 3 December 2026 and require a fresh audit after dependency updates; they are not a verified current vulnerability inventory.

**Status:** Jest configuration and test isolation fixes are included and verified. The 11 December CI run passed all 17 tests and the production build. Dependency vulnerabilities remain unresolved.

### TH-SEC-008 — Monte Carlo input and resource controls need hardening
**Severity:** Medium  
**Type:** Input validation / resource exhaustion / numerical correctness  
**Evidence:** src/ai/tools/monteCarloTool.ts.

The implementation uses mathjs compile rather than the previously reported new Function, so the old arbitrary-JavaScript claim is stale. However, the tool accepts broad expression syntax, allows up to one million simulations, does not validate finite ordered bounds, and estimates positive area using a bounding box that does not correctly represent signed integrals.

**Status:** Hardened in this branch using a restricted expression token allowlist, finite bounds, a 100,000-sample ceiling and sample-mean signed integration. Unit tests added; execution still awaits CI.

## 3. CI evidence

Observed run: https://github.com/andrewewat2-design/TeachHub/actions/runs/47093422464

- Dependency install: passed.
- TypeScript: passed.
- Jest: failed before any test executed.
- Production build: skipped.
- Runtime integration: not tested.

## 4. Testing performed

- Reviewed the repository tree and selected source/configuration files through GitHub.
- Inspected the current audit branch and existing draft pull requests.
- Inspected the latest available CI job steps and failure logs.
- Added unit tests for AI request minimisation and Monte Carlo expression validation/numerical behaviour.
- No local clone was possible in this execution environment.
- No Firebase emulator was run.
- No live endpoint, staging environment or production deployment was available for dynamic testing.
- No penetration test against a running application has been performed.

## 5. Required next actions

1. Implement trusted server-side authentication, tenant membership and authorization for every server action.
2. Design and test tenant-aware Firestore rules against the actual data model before deployment.
3. Remove mock authentication from production execution paths.
4. Remove raw prompt and record logging.
5. Complete provider-neutral AI privacy gateway across every flow.
6. Migrate Genkit and the model configuration together.
7. Regenerate the dependency lockfile through a controlled upgrade and resolve critical/high dependency findings.
8. Run Firebase Emulator Suite tests and controlled staging penetration tests.
9. Complete data inventory, lawful-basis assessment, retention schedule, DPIA where required and international-transfer review.
10. Reassess release readiness only from successful test evidence.

## 6. Conclusion

This is a partial source-based security assessment, not a certification or completed penetration test. The current authorization gaps are release blockers for real student data. The code changes in this branch are an initial remediation slice; they do not make TeachHub production-ready.


## 7. Remediation work added in this review

The following changes have been added to the audit branch after the initial assessment:

- Removed the mock authenticated-user fallback from the student portal layout. If Firebase Auth is unavailable, the portal now returns the user to sign-in rather than installing a synthetic identity.
- Removed self-registration from the trainer login page. Trainer accounts should be provisioned by the institution; this is not a substitute for the still-required server-side role/membership enforcement.
- Removed raw student-question, lesson-plan, assessment and student-registry payload logging from selected actions. Selected error responses now avoid forwarding raw internal exception messages to the browser.
- Added an initial strict, typed data-minimisation boundary to the academic-question flow. It rejects unexpected identity/profile fields, caps text size and detects email addresses in the supplied text. It is not a complete PII detector and does not yet cover every Genkit flow.
- Restricted the Monte Carlo tool to a small mathematical token allowlist, finite ordered bounds and at most 100,000 samples. Replaced the positive-area-only estimator with signed sample-mean integration.
- Added a timeout, bounded input and generic provider failure messages to the Wolfram Alpha tool.
- Repaired the Jest option typo and isolated the Lucide ESM icon in the existing component test.
- Added CodeQL automation, Dependabot update configuration, a privacy baseline, an Educational Agent Runtime specification and a scoped penetration-test plan.

### Current retest status

- CI run 48758416207 completed successfully: npm ci, TypeScript check, all 3 Jest suites (17 tests), and the production build passed.
- CodeQL run 48758416466 completed successfully for JavaScript/TypeScript and Python. A successful scan run does not by itself mean there are zero code-scanning alerts.
- The first prompt serialization and CodeQL workflow expression defects were corrected and retested successfully.
- The npm install audit summary in the successful CI run reported 111 vulnerabilities: 6 low, 60 moderate, 38 high and 7 critical. This is a summary only; exact advisory-level remediation remains open.
- Firestore emulator tests, server-action authorization tests and dynamic penetration tests remain unexecuted.

### Residual release blockers

The Firestore rules still grant broad access to authenticated users. Several legacy server actions still use caller-supplied IDs and the Firebase client SDK without trusted server-side identity, tenant membership and role checks. The management portal also lacks a complete trusted authorization boundary. These have not been fixed by the changes above. Do not deploy this branch with real student or institutional data.

## 8. Research references

- Firebase documents that overlapping Firestore allow rules are permissive: if any matching allow condition is true, the request is allowed. https://firebase.google.com/docs/firestore/security/rules-structure
- OWASP ASVS 5.0.0 is the current stable application security verification standard. https://asvs.owasp.org/
- OWASP WSTG provides a testing methodology covering identity, authentication, authorization, input validation, cryptography, business logic and dynamic testing. https://wstg.owasp.org/
- Google currently lists Gemini 3.8 Flash and Gemini 4 Hydrogen among stable models; Gemini 2.0 Flash is retired. https://firebase.google.com/docs/ai-logic/models
- OWASP LLM02:2025 covers sensitive information disclosure in LLM applications. https://genai.owasp.org/


### Final verification snapshot — 2026-12-11

- CI: https://github.com/andrewewat2-design/TeachHub/actions/runs/48758416207 — passed install, TypeScript, 3 test suites / 17 tests, and production build.
- CodeQL: https://github.com/andrewewat2-design/TeachHub/actions/runs/48758416466 — JavaScript/TypeScript and Python jobs completed successfully.
- Dependency audit summary during npm ci: 111 vulnerabilities (6 low, 60 moderate, 38 high, 7 critical). No dependency upgrade was made in this remediation slice.
- Dynamic security testing remains unperformed because there is no supplied staging endpoint and no emulator environment was run.


## 9. Dependency and AI provider migration

The branch now contains a coordinated dependency migration:
- Next.js upgraded from 15.3.3 to 15.5.29.
- Genkit upgraded to 1.45.0 and the deprecated Google AI plugin replaced with @genkit-ai/google-genai 1.45.0.
- Gemini 2.0 Flash replaced with Gemini 3.8 Flash.
- Provider-side interaction storage explicitly disabled with store=false.
- Unused @genkit-ai/next adapter removed after confirming there are no repository imports.
- Zod upgraded to 4.6.7, React Hook Form resolver upgraded to 7.0.13, and affected forms updated to distinguish input and output types.
- MathJS, KaTeX and ESLint testing-library dependencies updated; npm's non-breaking audit fixes were applied to the lockfile.

The migration passed TypeScript, all 17 unit tests and the production build in CI run:
https://github.com/andrewewat2-design/TeachHub/actions/runs/48761758478

### Remaining dependency exposure

The updated npm audit reports 98 total dependency findings (0 critical, 16 high, 82 moderate) across all dependencies. The production-only audit reports 77 (0 critical, 12 high, 65 moderate). The remaining high findings include:
- Firebase / @grpc/grpc-js: the available fix requires Firebase 13.5.0, a major upgrade not included in this pass.
- Genkit core and its internal Zod 3 dependency: no safe upstream fix was available in the current compatible package set.
- PostCSS: npm reports the available fix through a Next.js 16 major upgrade.
- serialize-javascript: inherited through existing PWA build tooling, with no safe automatic fix reported.

Zod 4 is used by application forms and the custom privacy boundary, but Genkit still brings its own Zod 3 dependency. Do not describe the dependency tree as vulnerability-free.

The dependency-review GitHub Action was tested but could not run because the repository dependency graph is not enabled. It was removed to avoid leaving a permanently failing check. The npm audit workflow remains and now reports full and production-only dependency exposure separately.

## 10. Final verification snapshot

- CI run 48761758478: dependency lockfile refresh, npm ci, TypeScript check, all 17 unit tests and production build passed.
- CodeQL run 48761758492: JavaScript/TypeScript and Python analysis jobs completed successfully.
- Dependency audit run 48762320337: generated full and production-only reports. Full dependency tree: 98 findings (0 critical, 16 high, 82 moderate). Production dependency tree: 77 findings (0 critical, 12 high, 65 moderate).
- No Firebase Emulator Suite tests or live/staging penetration tests have been executed.
- No real student data, production endpoint or institution infrastructure was accessed.

## 11. Release decision

**Not approved for real student or institutional data.** Critical Firestore authorization and server-action authorization findings remain open. The branch is a verified remediation slice and architecture package, not a production security sign-off.
