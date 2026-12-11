# TeachHub — Remediation and Security Verification Report

**Assessment date:** 11 December 2026  
**Repository:** `andrewewat2-design/TeachHub`  
**Review branch:** `maintenance/full-repository-audit`  
**Verified branch commit:** `0004762863ab5a4329e9c36a3a0979dbe9e227b6`  
**Pull request:** [#2 — Repository-wide audit and cleanup (in progress)](https://github.com/andrewewat2-design/TeachHub/pull/2)  
**PR base:** `architecture/polyglot-platform-foundation`  
**Assessment type:** Source/configuration review, dependency audit, automated CI, CodeQL and scoped remediation  
**Decision:** **Not approved for real student, staff, assessment or financial data**

---

## 1. Executive summary

The maintenance branch now has a verified remediation slice and a tested provider-neutral Educational Agent Runtime foundation. The latest CI run passed dependency installation, TypeScript checking, all 27 unit tests and the production build. CodeQL completed successfully for JavaScript/TypeScript and Python. The dependency audit workflow completed and still reports high-severity dependency exposure.

These successes do **not** establish production readiness. The most serious risks remain authorization and tenant isolation:

1. Firestore rules allow any authenticated user to read and write several sensitive collections.
2. Several server actions use caller-supplied student, course and assessment identifiers without resolving trusted server-side identity, institution membership and role permissions.
3. Some trainer actions still use hard-coded trainer identities; other actions read or mutate whole collections or arbitrary record IDs.
4. The complete AI provider privacy gateway is not applied to every flow.
5. The dependency tree still contains high-severity advisories.
6. No Firebase Emulator Suite authorization tests or dynamic penetration test against a controlled running application have been performed.

The authorization findings are confirmed by source inspection. They are not evidence that an attacker successfully exploited the application or that a data breach occurred.

## 2. Scope and limitations

### In scope

- Repository source and configuration on the maintenance branch.
- Firestore security rules.
- Selected student, trainer and AI server actions/flows.
- AI runtime/provider architecture.
- Dependency inventory and GitHub Actions evidence.
- Unit tests, TypeScript check, production build and CodeQL workflow results.

### Not performed

- No production or staging endpoint was supplied as an authorized test target.
- No Firebase Emulator Suite environment was run.
- No live web-application penetration test was executed.
- No production database, real student record or institution infrastructure was accessed.
- No tests were run against Google, Firebase, hosting providers or unrelated systems.
- No legal compliance certification or independent privacy counsel review was performed.

This is a source-based security and engineering assessment with automated verification. It is **not** a completed penetration test, security certification or proof of absence of vulnerabilities.

## 3. Work completed

### 3.1 Earlier security and reliability remediation retained on this branch

- Removed the synthetic student authentication fallback.
- Removed trainer self-registration from the trainer login path.
- Reduced raw student, lesson-plan, assessment and registry payload logging in selected actions.
- Added a typed minimisation boundary to the academic-question flow. It limits accepted fields and detects email addresses in supplied text; it is not comprehensive PII detection or a full DLP system.
- Restricted Monte Carlo expressions and bounded sample counts and numerical inputs.
- Added timeout and bounded output handling to the Wolfram Alpha tool.
- Repaired the Jest configuration and added regression tests.
- Upgraded Next.js to 15.5.29 and Genkit to 1.45.0, replaced the deprecated Google AI plugin with `@genkit-ai/google-genai`, moved the configured model to Gemini 3.8 Flash, upgraded application Zod to 4.6.7 and regenerated the lockfile.
- Set Genkit Google provider interaction storage to `store: false`. This setting is not proof of zero provider retention or no training use.
- Added CI, CodeQL, Dependabot and full/production npm audit reporting.

### 3.2 Educational Agent Runtime implementation slice

New files:

- `src/ai/runtime/types.ts`
- `src/ai/runtime/educational-agent-runtime.ts`
- `src/ai/runtime/genkit-provider-adapter.ts`
- `src/ai/runtime/__tests__/educational-agent-runtime.test.ts`
- `src/ai/runtime/__tests__/genkit-provider-adapter.test.ts`

The runtime now defines:

- Provider-neutral model and adapter contracts.
- Educational task capabilities and data classifications.
- Model approval, enablement, input/output limits and cost metadata.
- Provider policy gates requiring reviewed terms, explicit no-training use and a known retention category.
- A privacy-gateway interface that must prepare/minimise context before model selection.
- Deterministic selection among eligible models; a preferred model that violates policy is rejected rather than silently bypassed.
- Lesson/curriculum/resource prompt assembly, including current lesson step and teacher override.
- A hard boundary that the runtime itself does not advance lessons, award marks or declare mastery based only on chat output.
- A Genkit adapter that passes the selected model ID on each request, allowing one adapter instance per configured Genkit provider plugin.

This adopts OpenCode's provider/model separation, model metadata and selection principles—not OpenCode's coding-agent behaviour or codebase. Genkit already supports per-request model selection and multiple provider plugins; TeachHub's own runtime remains responsible for curriculum context, teacher authority, privacy policy and student learning state.

References:
- OpenCode providers: https://opencode.ai/docs/providers/
- OpenCode models: https://opencode.ai/docs/models/
- Genkit JavaScript model generation: https://genkit.dev/docs/js/models/
- Genkit provider integrations: https://genkit.dev/docs/js/integrations/model-providers/

### 3.3 Runtime limitations — do not overstate implementation

The runtime core and generic Genkit adapter are implemented and tested, but:

- No runtime instance is registered in the running application.
- Existing academic-question and lesson-note flows have not yet been migrated to it.
- Google GenAI remains the only configured Genkit provider.
- The adapter tests use a fake Genkit client; they do not prove a live external provider call or a second provider integration.
- No provider has been approved by this code. Provider terms, training use, retention, region and contractual controls must be reviewed before adding a production model entry.
- No persistent lesson-session/event store, trusted identity resolver or tenant authorization is wired into the runtime.
- No institution model-selection UI, multimodal lesson-resource integration or Engineering Drawing workspace integration exists yet.

The result is a tested architectural foundation, not live multi-provider model switching.

## 4. Automated verification

### 4.1 Latest CI

<https://github.com/andrewewat2-design/TeachHub/actions/runs/48765992614>

<badge>Success</badge>

The run checked out the maintenance branch at the verified report commit and completed:

| Check | Result |
|---|---|
| Locked dependency installation (`npm ci`) | Passed |
| TypeScript (`npm run typecheck`) | Passed |
| Jest | **5 suites, 27 tests passed** |
| Production build (`npm run build`) | Passed |

Jest suites included:
- Educational Agent Runtime tests.
- Genkit provider adapter tests.
- Academic-question privacy gateway tests.
- Monte Carlo numerical core tests.
- Loading spinner component tests.

This verifies the tested code paths and build at that commit. It does not test database authorization, production provider terms, live model switching or application-wide workflows.

### 4.2 CodeQL

<https://github.com/andrewewat2-design/TeachHub/actions/runs/48765897204>

<badge>Success</badge>

JavaScript/TypeScript and Python analysis jobs completed successfully. A successful CodeQL workflow run is not a statement that there are zero alerts; findings must still be reviewed in the repository's security/code-scanning interface.

### 4.3 Dependency audit

<https://github.com/andrewewat2-design/TeachHub/actions/runs/48765992664>

<badge color="warning">High findings remain</badge>

| Dependency scope | Critical | High | Moderate | Low |
|---|---:|---:|---:|---:|
| Full dependency tree | 0 | 16 | 82 | 0 |
| Production dependency tree | 0 | 12 | 65 | 0 |

The latest audit workflow generated and uploaded full and production advisory reports. Remaining high findings include dependency paths involving Firebase/`@grpc`, Genkit internal dependencies, PostCSS and `serialize-javascript`. The available fixes include major-version changes or require upstream compatibility work; they have not been treated as resolved.

The reduction to zero critical findings is progress, but the remaining 12 production high findings are still material.

## 5. Confirmed source-level security findings

### TH-SEC-001 — Broad Firestore access

**Severity:** Critical  
**Evidence:** `firestore.rules`

The rules explicitly grant:

- `students`
- `courses`
- `enrollments`
- `assessments`
- `studentMarks`
- `lessonPlans`
- `studentQuestions`

the condition `request.auth != null` for both read and write operations.

The default wildcard deny does not neutralize these collection-specific grants: Firestore allow conditions are permissive when any matching allow condition evaluates true.

**Impact:** Any authenticated identity meeting these broad conditions can potentially read or modify records beyond its student, trainer or institution scope. This creates a cross-student and cross-institution exposure risk.

**Status:** Open. No successful exploit was demonstrated. Rules were not replaced blindly because the tenant/ownership model and expected workflows must first be mapped and tested.

### TH-SEC-002 — Server actions lack trusted authorization

**Severity:** Critical  
**Evidence:** Selected actions in:

- `src/app/student/academic-record/actions.ts`
- `src/app/trainer/class-lists/actions.ts`
- `src/app/trainer/assessments/actions.ts`
- `src/app/trainer/lesson-plans/actions.ts`

Examples confirmed in source:

- `getStudentAcademicRecord(studentId)` reads a student record using a caller-supplied ID.
- `saveMarks(entries, totalMarksMap)` accepts caller-supplied student and assessment IDs and writes mark documents.
- Trainer class-list code uses the fixed `trainerJane` identity rather than a trusted request identity.
- Assessment actions use `MOCK_TRAINER_ID`, retrieve the assessments collection, and expose update/delete operations without a central trusted trainer/course authorization boundary.
- Lesson-plan actions retrieve the lesson-plan collection and accept arbitrary IDs for update/delete.

**Impact:** Direct action invocation and manipulated IDs may permit unauthorized reads or writes. Client-side route checks are not a substitute for server-side authorization.

**Status:** Open. No successful exploit was demonstrated. A central server-only Firebase identity/session verifier, tenant membership resolver and role/ownership authorization layer is required before record access.

### TH-SEC-003 — Incomplete AI provider privacy gateway

**Severity:** High  
**Evidence:** `src/ai/genkit.ts` and `src/ai/flows/`

The academic-question flow has a typed minimisation boundary, but other AI flows still invoke Genkit directly. There is no universal gateway enforcing data classification, minimisation, approved provider, retention/training terms and provider-transfer audit for every flow.

The runtime foundation adds policy contracts but is not yet connected to the flows.

**Impact:** Future or existing AI flows may send educational or personal information to providers without consistent policy enforcement.

**Status:** Partially addressed architecturally; application-wide gateway remains open.

### TH-SEC-004 — Dependency exposure

**Severity:** High  
**Evidence:** Latest npm audit workflow.

The production dependency tree still reports 12 high-severity findings and 65 moderate findings. This is an inventory of advisory matches, not proof that every vulnerable code path is reachable in TeachHub. Each finding requires dependency-path and exploitability review, followed by safe upgrades and regression tests.

**Status:** Open.

### TH-SEC-005 — Demonstration and placeholder functionality

**Severity:** High for release integrity  
**Evidence:** Repository status and service implementations.

Some student, finance and portfolio data paths remain in-memory or mock-backed. Engineering Design includes placeholder CAD, drawing and simulation outputs. These features must not be represented to learners or institutions as durable or technically verified capabilities.

**Status:** Open; product capability and data-path work remains.

## 6. Penetration-test status

**No live or emulator-based penetration test was performed.**

The supplied environment had repository access and GitHub Actions, but no authorized staging URL or running Firebase Emulator Suite with synthetic accounts. Consequently, this work did not perform live IDOR attempts, cross-tenant requests, session manipulation, XSS probes, upload attacks or AI prompt-injection tests against a running service.

The current evidence consists of source inspection, automated tests, dependency inventory and CodeQL analysis. The scoped test plan remains at `docs/security/PENETRATION_TEST_PLAN.md`.

A controlled dynamic test should begin only after:
1. A dedicated staging deployment is identified and written authorization is recorded.
2. Synthetic Student A/Student B, Trainer A/Trainer B and Institution A/Institution B accounts exist.
3. Firebase rules and server actions have a defined expected authorization matrix.
4. Rate limits, test window, rollback and incident contacts are agreed.
5. Emulator tests pass before active staging tests.

## 7. Release decision and priority actions

**Do not merge or deploy this branch for real student, staff, assessment or financial data yet.**

Recommended order:

1. **Authorization foundation:** implement trusted server-side Firebase session verification, tenant membership and role/ownership checks; migrate every server action to that boundary.
2. **Firestore rules:** map ownership and institution relationships, then replace broad authenticated-user grants with least-privilege rules and emulator tests for unauthenticated, cross-student, cross-trainer and cross-institution access.
3. **AI privacy gateway:** route every model invocation through one server-side gateway; require approved provider metadata and task-specific minimisation; verify retention, training use, region, contracts and institution controls.
4. **Runtime integration:** register reviewed provider adapters and model catalog; migrate the academic tutoring vertical slice first, including Engineering Drawing video/PDF/drawing context, teacher sequence and student attempts.
5. **Dependency remediation:** address the remaining production high findings with controlled major upgrades where necessary; regenerate the lockfile and rerun CI, CodeQL and audit.
6. **Dynamic security testing:** run Firebase Emulator Suite tests and then an authorized staging penetration test with synthetic data.
7. **Operational readiness:** verify backups/restore, retention/deletion, logging controls, incident response, accessibility, offline behaviour and monitoring.

## 8. Repository state

- Work is committed to `maintenance/full-repository-audit`.
- Draft PR #2 remains open against `architecture/polyglot-platform-foundation`.
- No merge or production deployment was performed.
- No Firebase rules were changed in this pass.
- No live student or institutional data was accessed.

The verified code/test commit is `0004762863ab5a4329e9c36a3a0979dbe9e227b6`. This report is the current assessment of that maintenance branch and should be revised as the open authorization, privacy and dynamic-testing gates are completed.
