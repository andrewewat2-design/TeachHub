# Repository Engineering Audit

**Status:** In progress — preliminary inventory and targeted review  
**Review branch:** `maintenance/full-repository-audit`  
**Baseline:** `architecture/polyglot-platform-foundation` at PR #1 head before audit cleanup

This document records verified findings from the initial repository inventory and targeted source review. It is not a claim that every line has been reviewed or that the application is production-ready. Findings will be updated as each subsystem receives a complete review and tests.

## 1. Repository inventory

Initial branch inventory: 172 tracked files, 234 tree entries, approximately 1.61 MB of tracked content. The audit branch has removed:
- Six malformed placeholder-path files containing editor instructions or example text.
- One empty `.modified` artifact.
- Two deployment workflows containing placeholder cloud configuration and no matching infrastructure source.
- One obsolete quick-fix guide containing stale line references and unsafe suggestions.
- Two generated PWA service-worker files that should be produced by the build, not version-controlled.

The PWA plugin remains configured in `next.config.ts`; generated service-worker output is now intended to be ignored and regenerated during builds.

## 2. Critical security and correctness findings

### 2.1 Firestore authorization is not tenant-safe

**Evidence:** `firestore.rules`

A default-deny wildcard is followed by collection-specific rules that allow every authenticated user to read and write all documents in several collections. Firestore combines matching `allow` expressions permissively: a false wildcard does not override a true collection-specific rule.

**Risk:** Any authenticated account may be able to access or alter student, course, enrolment, assessment, mark, lesson-plan and student-question records. There is no institution/tenant boundary, ownership check, role check or document-level authorization in these grants.

**Action:** Replace broad grants only after mapping actual data consumers and defining tenant/membership authorization. Add emulator tests for unauthenticated access, cross-tenant access, student ownership, trainer/course assignment, and privileged roles. Do not deploy permissive interim rules.

### 2.2 Server actions lack a trusted authorization boundary

**Evidence:** `src/app/management/students/actions.ts`, `src/app/trainer/assessments/actions.ts`, `src/app/trainer/class-lists/actions.ts`, `src/app/trainer/lesson-plans/actions.ts`, `src/app/student/academic-record/actions.ts`, and related actions.

Several exported `'use server'` functions accept record IDs and data from callers without establishing a trusted server-side identity or verifying institutional membership and permissions. Some use the Firebase browser/client SDK from server actions rather than a deliberately designed server data-access boundary.

**Risk:** A client-side route guard is not authorization. Record identifiers supplied by a caller must never determine access. Server actions need authentication, membership/role checks, tenant scoping, schema validation and audit events before data access or mutation.

**Action:** Design a central server-only authorization/data-access layer before migrating actions. Do not patch each action with ad-hoc role checks.

### 2.3 Demo authentication can appear as a real session

**Evidence:** `src/app/student/layout.tsx`

When Firebase Auth is unavailable, the student layout installs a hard-coded mock user and continues into the student portal.

**Risk:** A configuration failure can look like successful authentication. This must never be possible in production or be mistaken for a real identity.

**Action:** Remove the production-capable mock-auth fallback. If a demo mode is retained, isolate it behind an explicit non-production build flag and display a persistent demo state. Server actions must still reject unauthenticated calls.

### 2.4 Self-service registration is presented inside privileged portals

**Evidence:** `src/app/student/login/page.tsx`, `src/app/trainer/login/page.tsx`, and shared registration validation.

Users can create Firebase accounts from student/trainer portal pages. Account creation does not itself establish approved institutional membership, role, course enrolment or staff appointment.

**Risk:** A login destination or client-selected role must not grant institutional authority.

**Action:** Separate account authentication from institution-issued membership and invitation/enrolment workflows. Derive roles from trusted server-side membership records.

### 2.5 Financial and academic operations contain in-memory demo stores

**Evidence:** `src/app/management/finance/actions.ts`, `src/app/management/finance/data.ts`, `src/app/trainer/student-questions/actions.ts`, `src/app/trainer/student-questions/data.ts`, `src/app/trainer/portfolios/actions.ts`.

Some actions mutate module-level arrays and return success-like responses. These mutations are not durable, can be lost between server instances/restarts, and do not provide transaction, authorization, audit or reconciliation guarantees.

**Risk:** Demo payment records, invoices, questions and portfolio evidence could be mistaken for persistent institutional records.

**Action:** Mark these workflows explicitly as demo-only until persistent, authorized, transactional storage and audit are implemented. Do not use them for real financial or academic records.

## 3. Engineering Design capability misrepresentation

**Evidence:** `src/app/student/engineering-design/services/geminiService.ts`, `securityService.ts`, `components/stlExporter.ts`, `EngineeringDesignApp.tsx`.

The current service returns fixed sample specifications, placeholder images, empty schedules, generic text, a hard-coded “Safe” simulation verdict, an empty GLTF-like object, a placeholder video URL and a sample Fusion 360 script. The STL exporter returns the literal text `Placeholder STL Content`, not a valid STL model. Security helpers only log messages.

**Risk:** The interface can imply that CAD, simulation, safety analysis, fabrication, cost estimation or exports have actually been performed when they have not. A hard-coded safety verdict is especially misleading.

**Action:** Disable or visibly label unimplemented capabilities. Never show a safety verdict, simulation result, valid CAD export, fabrication result or engineering verification without a real, tested implementation and its assumptions, inputs, tool versions, limitations and review status. Keep proposal/concept assistance distinct from verified engineering.

## 4. AI platform is no longer operational as configured

**Evidence:** `src/ai/genkit.ts`, `package.json`.

The configured model is `googleai/gemini-2.0-flash`. Google's model documentation lists Gemini 2.0 Flash as shut down on 1 June 2026. The project also pins Genkit and its Google AI plugin to the old 1.8.x generation, while current Genkit releases and plugin naming/API have moved on.

**Risk:** AI flows may fail at runtime even if TypeScript compiles. Updating only the model string is insufficient because the Genkit plugin/API and dependency lockfile also require a coordinated migration.

**Action:** Migrate Genkit and the Google GenAI plugin together, select a currently supported model after evaluating cost, quality and availability, then run flow contract tests. Treat AI outputs as assistance, not authoritative academic or engineering decisions.

## 5. Framework and dependency exposure

**Evidence:** `package.json` and `package-lock.json`.

- Next.js is pinned to 15.3.3. This version predates critical React Server Components security fixes and later 2026 security patches. Next.js 15.5.29 is listed as a patched 15.x release for the November 2026 advisories; Next.js 15 remains in maintenance security support through 31 January 2027.
- Firebase JS SDK is pinned to 11.9.1, while the official release notes list 13.4.0 in November 2026.
- Genkit dependencies are pinned to 1.8.x, while the current published Genkit line is 1.44.0.

**Action:** Upgrade with a generated, committed lockfile and a tested compatibility plan. Do not edit `package.json` alone, do not run blind `npm audit fix`, and do not jump major versions without build and regression coverage. Prioritise a patched Next.js 15 release before any deployment.

## 6. Documentation and build hygiene

- The original README still identifies the project as a Firebase Studio starter.
- The original security policy contains unrelated version numbers and no useful project-specific reporting process.
- The previous improvements summary described the platform as production-ready despite extensive mock workflows and unverified claims.
- The previous quick-fix guide used stale line numbers and suggested broad `any` casts and mutation of imported mock arrays.
- Generated PWA service-worker output was committed with stale build chunk hashes.
- The deployment workflows referred to fictitious cloud project/cluster/workspace values and had no corresponding Docker, Kubernetes or Terraform configuration.

## 7. Migration constraint requiring an owner decision

Firebase is still referenced by authentication, Firestore data access, indexes, rules, hosting configuration and environment validation. The intended retirement scope is not yet confirmed.

**No Firebase rules, data, authentication or deployment configuration should be deleted or weakened until the owner confirms whether the retirement covers Firebase Auth, Firestore, Storage, Hosting and related services, or only a subset.** Inventory and replacement planning can proceed without cutting off the current application.

## 8. Audit sequence

1. Finish a file-by-file inventory of application routes, server actions, data modules, shared components, AI flows, build configuration and generated assets.
2. Establish a reproducible CI baseline: install, typecheck, unit tests and production build.
3. Close critical authorization and data-integrity gaps.
4. Migrate the retired Gemini model and update Genkit/plugin dependencies.
5. Upgrade Next.js and other dependencies with a regenerated lockfile.
6. Replace or clearly disable mock financial, academic, portfolio and engineering operations.
7. Define tenant-aware identity, personal workspace and institutional membership boundaries.
8. Plan Firebase migration only after the retirement scope and target services are confirmed.
9. Add regression, security, tenant-isolation and accessibility tests.
10. Reassess release readiness from observed test results, not documentation claims.

## 9. Verification status

At the time of this preliminary report:
- Repository tree and selected files have been inspected through GitHub.
- Obvious placeholder artifacts and unusable deployment templates have been removed on the audit branch.
- No complete local clone/build/test run has been performed.
- No production database, Firebase project or live deployment has been modified.
- No code in `main` has been changed.
- This audit is ongoing; remaining findings must be verified before declaring the review complete.

## References

- Next.js security update: https://nextjs.org/blog/security-update-2025-12-11
- Next.js release security fixes: https://github.com/vercel/next.js/releases/tag/v15.5.29
- Next.js support policy: https://nextjs.org/support-policy
- Firebase JS SDK release notes: https://firebase.google.com/support/release-notes/js
- Gemini supported models and shutdown dates: https://firebase.google.com/docs/ai-logic/models
- Genkit package releases: https://www.npmjs.com/package/genkit


## 10. Owner-confirmed deployment and access requirements

The owner confirmed that target institutions have differing infrastructure: some have institutional servers and others do not. Campus Wi-Fi is a common access context in higher institutions, but Wi-Fi must not be treated as evidence that a local server exists. The owner also confirmed that students should access TeachHub from their own phones and other devices through a browser without mandatory application installation.

Architecture consequences:
- Support hosted, institution-local and, where justified, hybrid deployment profiles from one product and security model.
- Keep browser-first responsive access as the default; PWA installation is optional.
- Treat campus Wi-Fi as connectivity, not as hosting.
- Specify offline behaviour by workflow. Offline learning-resource access and drafts may be prioritised; authoritative academic and financial record writes require explicit conflict resolution, audit and security design.
- These are requirements, not implemented capabilities. Local deployment, offline synchronisation and device compatibility remain unverified until built and tested.



## 11. PWA installability review

The repository already had a Next PWA plugin, but the existing manifest referenced four Android PNG icon files under `public/icons/` that were not present at those paths. The plugin configuration did not define an explicit runtime-cache policy. The generated service-worker files had previously been removed from version control and ignored, as expected for build output.

On the audit branch:
- Added a provisional vector TeachHub icon and updated the manifest to reference it.
- Kept PWA registration disabled in development and generated by production build.
- Set Workbox runtime caching to an empty list so authenticated HTML/API responses are not runtime-cached by default. Static build assets may still be precached by the plugin.
- Added explicit Android/PWA acceptance checks and clarified that installation does not itself provide offline access to authenticated workflows.

**Not verified:** no clean production build, HTTPS deployment, Android Chrome install prompt, standalone launch, account-switching test or service-worker lifecycle test has yet been run. SVG icon support and installability must be checked on target Android/Chrome versions; if a target browser requires raster 192px/512px icons, add tested PNG assets before claiming full support.
