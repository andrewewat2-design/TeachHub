# TeachHub Platform Evolution

**Status:** Proposed architecture baseline  
**Branch:** `architecture/polyglot-platform-foundation`  
**Decision:** Preserve the current Next.js portal while moving platform capabilities into independently deployable services.

## 1. Product direction

TeachHub is evolving from a college portal into shared educational infrastructure with two complementary surfaces:

- **TeachHub Institutional:** institution administration, academic operations, governance, identity, records and reporting.
- **TeachHub Learning Environment:** research, learning, creation, collaboration, assessment, competency evidence and portfolios.

The platform must support multiple institutions without allowing one institution to access another institution's records. Model A (a shared multi-tenant deployment) is the initial deployment target. Dedicated and self-hosted editions remain future deployment options built from the same software.

## 2. Preserve Next.js; stop making it do everything

The current Next.js application remains the portal and presentation layer. It is not to be rewritten merely to change frameworks.

Responsibilities retained by Next.js:
- Student, trainer and management user interfaces.
- Navigation, accessible responsive layouts and portal composition.
- Browser-facing request orchestration.
- Presentation of learning resources, results, simulations and AI responses.

Responsibilities moved behind service boundaries:
- Institutional domain operations and authorisation.
- AI model routing, retrieval, quotas and cost accounting.
- Long-running and resource-intensive work.
- Scientific computing, simulation, data analysis and specialised discipline tools.
- File processing and integrity verification.

Next.js can call these services. The goal is to remove unsuitable workload responsibilities from the web application, not to claim that the framework cannot call external libraries or APIs.

## 3. Initial polyglot architecture

### TypeScript / Next.js
Existing web portal. Keep it thin and use typed API contracts.

### Python / FastAPI
Primary computational and orchestration service:
- Scientific and statistical computing.
- Mathematics and numerical methods.
- Research and data analysis workflows.
- AI orchestration and retrieval integrations.
- Engineering computation and simulation adapters.
- Background task submission and status APIs.

Python is the first additional runtime because the educational, scientific and AI ecosystem is broad. Do not introduce more languages until a measured requirement justifies them.

### Background workers
Long-running jobs must not run inside ordinary web request handlers. Use a queue-backed worker process with:
- Job IDs and states.
- Timeouts and resource limits.
- Cancellation where safe.
- Retry policies appropriate to the task.
- Idempotency keys.
- Progress events and durable results.

A lightweight queue can be selected after deployment constraints and expected load are measured. Do not add Redis, Kubernetes or GPU infrastructure merely for architectural fashion.

### Shared data services
Use a relational database as the authoritative store for institution, membership, programme, course, assessment, submission, finance and audit records. PostgreSQL is the proposed default because it supports relational constraints, transactions and row-level security.

Use object storage for uploaded learning resources and generated artifacts. Keep metadata, ownership, retention and content hashes in the relational database.

## 4. Model A: shared multi-tenant deployment

The first deployment should run one shared TeachHub application and shared service fleet for multiple institutions.

Every institution-owned record must carry an immutable `tenant_id` (or be reachable only through an explicitly tenant-scoped parent). Every request must establish a trusted tenant context from the authenticated membership, never from an untrusted browser-supplied tenant ID alone.

Required controls:
- Tenant context derived and verified server-side.
- Database-level tenant isolation, preferably PostgreSQL row-level security plus application checks.
- Composite uniqueness and foreign-key constraints that include tenant ownership where appropriate.
- Tenant-scoped object-storage paths and signed access.
- Tenant-scoped caches, queues, search indexes and AI retrieval filters.
- Automated cross-tenant denial tests.
- Separate audit events for privileged cross-tenant administration.
- No shared public AI context between institutions unless content is explicitly published for that purpose.

Shared hosting reduces duplicated infrastructure, but does not make infrastructure or AI inference free. Measure total cost per active student, institution and successful learning task.

## 5. Core domain model

Initial entities to design and migrate toward:

- Organisation: Institution, Campus, Faculty, Department.
- Identity: User, Membership, Role, Permission, Session.
- Academics: AcademicYear, Semester, Programme, Course, CourseOffering, Enrolment.
- Learning: Curriculum, Lesson, LearningResource, Activity, Project.
- Assessment: Assessment, Rubric, Submission, Feedback, Result.
- Competency: Competency, Evidence, Portfolio, Achievement.
- Operations: Invoice, Payment, Budget, Reconciliation.
- Platform: AIRequest, ModelProvider, UsageRecord, Job, Artifact, AuditEvent.

A person can have multiple memberships and roles, including across institutions. Do not encode role as a user-editable login choice. Permissions are granted through trusted membership records and checked server-side.

## 6. Disciplinary capability packs

A common learning foundation should support discipline-specific methods rather than treating every course as engineering.

Each capability pack declares:
- Discipline and programme alignment.
- Learning outcomes and prerequisite knowledge.
- Accepted investigation and practice methods.
- Tools and data sources.
- Practical activities and safety boundaries.
- Assessment methods and rubrics.
- Evidence required for competency.
- AI assistance policy and human review requirements.

Initial coverage should include engineering, health sciences, agriculture, business, law, education, humanities, natural sciences, social sciences, arts/design, hospitality and technical trades.

## 7. AI gateway

All AI features should eventually call a central gateway that performs:
- User, institution and course authorisation.
- Task classification and model routing.
- Retrieval from approved institutional knowledge.
- Provider credential isolation.
- Per-institution, department and user budgets.
- Usage, latency, quality and cost logging.
- Caching of safe, versioned, reusable outputs.
- Human-review requirements for high-impact decisions.

The gateway must distinguish external provider charges from local compute, electricity, storage, maintenance and operations. Model routing should be based on evaluated task quality, not model size alone.

## 8. Migration away from Firebase

Firebase is treated as a legacy dependency pending confirmation of the retirement date and services in scope.

Do not simply loosen or delete Firestore rules while any client or service can still reach the project. A safe retirement sequence is:

1. Inventory all Firebase products, collections, rules, indexes, storage paths, auth flows, triggers, scheduled functions, secrets and production consumers.
2. Confirm the intended replacement for each dependency.
3. Define target schemas and identity mapping.
4. Export and preserve required records and metadata.
5. Build migration tooling with deterministic, repeatable transformations.
6. Verify record counts, ownership, relationships and content hashes.
7. Run a controlled read-only comparison or staged cutover.
8. Switch application traffic only after acceptance tests pass.
9. Make legacy Firebase access deny-by-default and disable client access.
10. Retire Firebase resources and remove obsolete SDKs, credentials and deployment configuration after data retention obligations are met.

If Firestore is no longer used and has no remaining consumers, its rules can be replaced with a deny-all policy before final project retirement. Do not leave permissive rules as a shortcut.

## 9. Delivery sequence

### Phase 0 — Stabilise and establish truth
- Inventory runtime dependencies and real versus mock features.
- Identify every Firebase dependency and its data owner.
- Remove unsafe role selection and establish server-side authorisation design.
- Separate demo data from production paths.
- Add acceptance tests and CI checks.
- Record known gaps honestly in feature status.

### Phase 1 — Platform foundation
- Tenant-aware identity and membership model.
- PostgreSQL schema and migrations.
- API contracts and service boundary.
- Audit event model and integrity hashes.
- File/object ownership model.
- Tenant-isolation test suite.

### Phase 2 — Academic workflows and disciplines
- Course and curriculum ownership.
- Lesson/resource lifecycle.
- Assignments, submissions, rubrics and feedback.
- Competency evidence and portfolios.
- Disciplinary capability pack contract.

### Phase 3 — AI and computational services
- Central AI gateway and cost ledger.
- Python computation service.
- Background jobs and artifact handling.
- Retrieval over institution-approved knowledge.
- Model evaluation and routing policies.

### Phase 4 — Shared institutional adoption
- Tenant onboarding and configuration.
- Import/export and migration tooling.
- Operational dashboards and cost reporting.
- Backup, restore, retention and incident procedures.
- Deployment automation and documented service-level targets.

## 10. Architecture decision rules

- Preserve working code unless a measured requirement justifies replacement.
- No production feature may be labelled complete while it returns fixed mock data.
- No AI-generated result is authoritative merely because a model produced it.
- No user-selected role is an authorisation grant.
- No institution may access another institution's private data.
- No hash is described as encryption or proof that source data is truthful.
- No local model is assumed cheaper until total cost and quality are measured.
- No heavy computation runs in a short-lived web request handler.
- Prefer simple deployable services over premature microservices.
