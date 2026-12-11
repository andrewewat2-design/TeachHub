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

## Not yet verified

- Full production build on a clean environment for the latest runtime commit.
- Full test suite and meaningful coverage for the latest runtime commit.
- Dependency vulnerability status after remediation.
- Tenant isolation and role authorization.
- Data migration, backups, restore and audit retention.
- Accessibility across all routes.
- PWA offline and update behaviour.
- Production deployment and operational monitoring.
- End-to-end provider switching with multiple approved providers.
- Engineering Drawing lesson flow using video/PDF/drawing resource context.

## Release rule

A visible page, button, AI response or generated file is not evidence that the underlying capability is implemented. A feature may be described as complete only after its real data path, authorization, failure handling, tests and user-visible limitations have been verified.

## Security remediation update — 2026-12-11

An initial security remediation slice is being developed on the existing audit branch. It includes removal of the student mock-auth fallback and trainer self-registration, reduced sensitive logging in selected actions, a typed minimisation boundary for the academic-question AI flow, bounded numerical-tool execution, unit tests, CodeQL automation and Dependabot configuration.

**Previously verified in CI:** TypeScript check, all 17 then-existing unit tests, production build, and CodeQL scans for JavaScript/TypeScript and Python passed on 2026-12-11. Full npm audit reports 98 findings (0 critical, 16 high, 82 moderate); production-only audit reports 77 (0 critical, 12 high, 65 moderate). The latest runtime code has triggered a fresh CI run; its results are pending and must not be inferred from earlier runs.

**Not complete:** tenant-aware server-side authorization, secure Firestore rules, Firebase session verification, full AI provider gateway, remaining dependency remediation, emulator tests and dynamic penetration testing. The application remains unsuitable for real student, staff, assessment or financial data until these controls are implemented and verified.

The security assessment is at `docs/audits/SECURITY_ASSESSMENT.md`; the privacy baseline is at `docs/security/PRIVACY_AND_DATA_PROTECTION_BASELINE.md`; the controlled test plan is at `docs/security/PENETRATION_TEST_PLAN.md`. The Educational Agent Runtime design and implementation status are at `docs/architecture/EDUCATIONAL_AGENT_RUNTIME.md`.

The dependency migration now uses Next.js 15.5.29, Genkit 1.45.0, the supported Google GenAI plugin, Gemini 3.8 Flash, Zod 4.6.7 and the matching React Hook Form resolver. Provider-side interaction storage is explicitly disabled. This is not a complete provider privacy gateway.
