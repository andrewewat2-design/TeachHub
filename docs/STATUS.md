# Implementation Status

**Last reviewed:** 2026-12-11  
**Status:** Prototype under engineering remediation

This file replaces the previous improvement summary, which made production-readiness claims that were not supported by the code and test evidence.

## Working foundations

- Next.js App Router application with student, trainer and management route groups.
- Shared UI component library and basic page layouts.
- Firebase client integration in selected workflows.
- Genkit flow definitions for academic assistance, lesson-note generation, timetable analysis and trainer analysis.
- Initial architecture documents for multi-tenant evolution, personal workspace/integrations, and integrity/provenance.
- Isolated Python SHA-256 and hash-chain reference implementation with unit tests.
- Provider-neutral Educational Agent Runtime core, generic Genkit transport adapter, policy filtering, curriculum/lesson prompt assembly and automated tests. These components are not yet registered in the live application flows.

## Demonstration-only or incomplete areas

- Some student dashboard information is hard-coded mock data.
- Finance operations mutate in-memory arrays; they are not durable accounting records.
- Student questions and portfolio actions use in-memory/mock stores.
- Several server actions do not yet enforce trusted identity, tenant context or role-specific permissions.
- Firebase rules do not provide adequate tenant isolation.
- The Engineering Design service returns placeholder specifications, images, schedules, simulation results, CAD data and exports.
- Several management dashboard cards are placeholders.
- The existing academic assistant and other AI flows still use the current Genkit integration directly; provider-independent model switching is not yet available in the user interface.
- The new runtime has no registered production adapter instance, persistent session store, trusted identity resolver or tenant authorization integration.

## Verified in CI — 11 December 2026

Latest CI run: https://github.com/andrewewat2-design/TeachHub/actions/runs/48765992614

- Locked dependency installation passed.
- TypeScript check passed.
- All 5 Jest suites passed: 27 tests total.
- Production build passed.

CodeQL run: https://github.com/andrewewat2-design/TeachHub/actions/runs/48765897204 — JavaScript/TypeScript and Python analysis jobs completed successfully. A successful workflow is not a statement that the repository has zero CodeQL alerts.

Dependency audit run: https://github.com/andrewewat2-design/TeachHub/actions/runs/48765992664:
- Full dependency tree: 98 findings (0 critical, 16 high, 82 moderate, 0 low).
- Production dependency tree: 77 findings (0 critical, 12 high, 65 moderate, 0 low).

The detailed evidence and release decision are in `docs/audits/FINAL_REMEDIATION_REPORT.md`.

## Not yet verified or complete

- Adequate test coverage across the whole application; the 27 passing tests do not prove coverage completeness.
- Tenant isolation and role authorization.
- Secure tenant-aware Firestore rules and Firebase server-session verification.
- Data migration, backups, restore and audit retention.
- Accessibility across all routes.
- PWA offline and update behaviour.
- Production deployment and operational monitoring.
- End-to-end provider switching with multiple approved providers.
- Application-wide AI privacy gateway and provider terms verification.
- Engineering Drawing lesson flow using video/PDF/drawing resource context.
- Firebase Emulator Suite authorization tests and dynamic penetration testing.

## Release rule

A visible page, button, AI response or generated file is not evidence that the underlying capability is implemented. A feature may be described as complete only after its real data path, authorization, failure handling, tests and user-visible limitations have been verified.

## Security remediation update — 2026-12-11

The maintenance branch includes removal of the student mock-auth fallback and trainer self-registration, reduced sensitive logging in selected actions, a typed minimisation boundary for the academic-question AI flow, bounded numerical-tool execution, the provider-neutral Educational Agent Runtime foundation, unit tests, CodeQL automation and Dependabot configuration.

**Not complete:** tenant-aware server-side authorization, secure Firestore rules, Firebase session verification, full AI provider gateway, remaining dependency remediation, emulator tests and dynamic penetration testing. The application remains unsuitable for real student, staff, assessment or financial data until these controls are implemented and verified.

The security assessment is at `docs/audits/SECURITY_ASSESSMENT.md`; the final remediation report is at `docs/audits/FINAL_REMEDIATION_REPORT.md`; the privacy baseline is at `docs/security/PRIVACY_AND_DATA_PROTECTION_BASELINE.md`; the controlled test plan is at `docs/security/PENETRATION_TEST_PLAN.md`. The Educational Agent Runtime design and implementation status are at `docs/architecture/EDUCATIONAL_AGENT_RUNTIME.md`.

The dependency migration now uses Next.js 15.5.29, Genkit 1.45.0, the supported Google GenAI plugin, Gemini 3.8 Flash, Zod 4.6.7 and the matching React Hook Form resolver. Provider-side interaction storage is explicitly disabled. This is not a complete provider privacy gateway.


## Architecture decision — multidisciplinary learning

Accepted architectural decision: TeachHub is a multidisciplinary learning ecosystem. The shared platform and Educational Agent Runtime must remain discipline-neutral; teaching methods, practical activities, specialist tools and competence assessment must be discipline-aware. Engineering Drawing is the first technical pilot, not the default template. At least one non-engineering pilot is required before claiming the shared architecture is reusable across disciplines.

Decision record: `docs/architecture/ADR-0001-MULTIDISCIPLINARY-LEARNING.md`.

This is an accepted architectural direction, not a claim that the discipline capability layer or non-engineering pilot has already been implemented.
