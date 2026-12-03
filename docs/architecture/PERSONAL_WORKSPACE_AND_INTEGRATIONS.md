# TeachHub Personal Workspace and Integration Registry

**Status:** Proposed foundational architecture  
**Scope:** Student-owned workspaces, external tool connections, project continuity and controlled institutional participation.

## 1. Design principle

> A student's intellectual journey must not be confined to an institution's portal. TeachHub should provide a trusted bridge between the student's imagination, external tools, collaborators and formal education.

TeachHub is a bridge and continuity layer, not a closed environment that replaces every tool a student may use.

A student must be able to begin creating independently, connect work to an institution when they choose, and retain appropriate access to their personal work when institutional membership changes.

## 2. Separate personal and institutional identity

Model two connected but distinct identity contexts:

### Personal identity
Represents the continuing person-owned workspace:
- Personal projects and working files.
- Connections to external tools and selected repositories.
- Personal notes, drafts and creative work.
- Collaborator relationships initiated by the student.
- Portfolio export and portability preferences.

### Institutional identity
Represents a person's relationship with an institution:
- Membership, enrolment, roles and permissions.
- Courses, trainers, assignments and formal submissions.
- Assessment, feedback, results and recognised achievements.
- Institution-owned records, resources and retention obligations.

A person may have multiple institutional memberships while retaining one personal workspace. Institutional roles must never be inferred from personal profile data or selected by the user at login.

The personal workspace should not disappear when a student graduates, transfers or an institution stops using TeachHub. Institutional access, formal records and retention remain governed by the relevant institution's policies and applicable obligations.

## 3. Student-chosen connection

A student can create or maintain work outside TeachHub and connect it to their educational journey at a time of their choosing.

Examples:
- Connect a selected GitHub repository when beginning a software project.
- Connect a supported CAD workspace for a mechanical or construction design.
- Import drawings, documents, images, datasets or other files from a device.
- Connect research, business, agricultural or creative tools as appropriate to the discipline.
- Disconnect an integration later without silently erasing already retained academic records or provenance evidence.

The system should not require an assignment to exist before a student can create a project. A student may later ask a trainer for guidance, connect the project to a course, collaborate with peers or submit a specific version for assessment.

## 4. Three distinct connection modes

These modes must not be conflated:

### Import
A student selects a file and uploads a copy into TeachHub.

- TeachHub stores the imported bytes and computes its own content hash.
- The import records the time, actor and source information supplied or verified.
- Importing a file does not prove authorship, original creation time or contribution history.

### Live integration
The student authorises a connector to interact with a selected external account or resource.

- Use provider-supported OAuth and narrowly scoped permissions.
- Allow selection of specific repositories, projects or folders where supported.
- Use webhooks or provider APIs only within documented permissions and limits.
- Support disconnect and token revocation.
- Do not request or store the student's external account password.
- A live connection does not automatically prove that the student authored every item or commit.

### Verified provenance
TeachHub records integrity and verification evidence for a specific artifact or version.

- Hash the exact bytes or canonical manifest being referenced.
- Record source, version, relevant timestamps, actor context and verification method.
- Where available, preserve provider identifiers and signed attestations.
- Distinguish a verified file match from verified identity, authorship or institutional endorsement.
- Cryptographic evidence must not be described as proof of facts it cannot establish.

A project may use one or more of these modes. The interface must clearly show which evidence exists and which claims remain unverified.

## 5. Student-controlled visibility and participation

A project should support explicit states such as:
1. **Private workspace** — visible only to the student and authorised platform operations.
2. **Shared with selected collaborators** — access granted to named people for defined purposes.
3. **Connected to learning** — associated with a course, learning outcome or trainer-guided activity.
4. **Submitted for assessment** — a specific immutable submission snapshot is delivered under institutional assessment rules.
5. **Approved portfolio evidence** — an authorised reviewer has verified a defined claim or achievement.
6. **Publicly shareable** — the student has chosen to publish the selected material, subject to institutional and legal restrictions.

These are not merely labels. Each state requires explicit permissions, visibility rules, audit events and transition semantics. Formal submissions may be governed by institutional deadlines and policies even when the underlying personal project remains student-owned.

## 6. Assessment snapshots and feedback

When a student submits work formally:
- Capture the exact submitted artifact/version and its manifest.
- Record the submitting identity, institutional membership, course/assessment context and server-assigned submission time.
- Preserve the submitted snapshot even if the student's working copy later changes.
- Link assessor feedback and decisions to that exact submission version.
- Record resubmissions as new versions rather than silently replacing prior evidence.

The personal project may continue evolving. The assessment record must remain clear about what was actually reviewed.

## 7. Integration Registry

Create a platform-level Integration Registry rather than hard-coding one-off connections into individual pages.

Each connector should declare:
- Provider and supported resource types.
- Authentication method and requested scopes.
- Supported read/write operations.
- Webhook and synchronisation behaviour.
- Rate limits and failure handling.
- Data collected, stored and retained.
- Disconnect, revocation and deletion behaviour.
- Provenance capabilities and known limitations.
- Tenant and personal-workspace permission boundaries.

Initial connector candidates can include GitHub and file import. CAD and other specialist tools should be added according to actual student and institutional demand. Use standard protocols and provider-specific adapters; do not promise unsupported integrations.

## 8. Core platform records

Proposed domain concepts:
- PersonalWorkspace
- WorkspaceMembership
- ExternalConnection
- ExternalResource
- IntegrationSync
- Project
- ProjectArtifact
- ArtifactVersion
- ProvenanceRecord
- VisibilityGrant
- AssessmentSubmissionSnapshot
- PortfolioEvidence

These are conceptual boundaries, not a final database schema. Define ownership, tenant relationships, deletion semantics and access checks before implementation.

A personal workspace may contain student-owned records that are not institution-owned. Any institutional copy, submission or assessment record must have explicit ownership and retention semantics. Cross-tenant access must remain denied unless a documented, authorised sharing workflow permits it.

## 9. Privacy, security and portability

- Personal connections are private by default.
- Use least-privilege OAuth scopes and protect refresh tokens as secrets.
- Never expose provider credentials to browser code or AI model prompts.
- Provide clear connection status, permission review and disconnect controls.
- Log security-relevant connection and access events without logging secrets.
- Apply tenant isolation to institution-owned data and explicit grants to collaboration.
- Provide export of personal projects, files and portfolio evidence in documented formats where feasible.
- Explain what cannot be exported, including provider-controlled content or institutionally retained records.
- Disconnecting a provider stops future access; it does not automatically erase lawful assessment records or previously captured evidence.

## 10. Relationship to the wider TeachHub architecture

The Personal Workspace and Integration Registry connect:
- Institutional identity and academic workflows.
- Learning resources and course activities.
- TeachHub Project Studio and discipline-specific agents.
- External creation tools and collaborators.
- Student Intellectual Portfolio.
- Integrity, provenance and audit services.

The student should be able to move between independent creation, guided learning, collaboration and formal assessment without losing the distinction between personal work, submitted work, verified learning and recognised achievement.

## 11. Delivery sequence

1. Define personal versus institutional ownership and identity boundaries.
2. Design workspace, project and artifact metadata with tenant-isolation tests.
3. Implement file import, artifact versioning and export.
4. Add explicit visibility grants and selected-collaborator sharing.
5. Implement one narrowly scoped live integration, initially GitHub if validated by user demand.
6. Add immutable assessment snapshots and feedback links.
7. Add provenance verification and portfolio evidence workflows.
8. Expand connectors to CAD and other disciplines based on real requirements.

Do not introduce public blockchain, wallets or cryptocurrency as prerequisites for workspace use. Cryptographic integrity should work independently; any external anchoring is an optional later verification layer.

## 12. Acceptance criteria

- A student can create a private project without an assignment or course.
- A student can import a file and see that import is not represented as authorship proof.
- A student can connect and disconnect an authorised external integration.
- A student can share a project with selected collaborators without making it public.
- A student can submit a specific version while continuing to edit their working copy.
- Assessors can identify exactly which snapshot they reviewed.
- Institutional users cannot access another institution's private records through workspace or integration APIs.
- A student's personal workspace and exportable portfolio are not automatically erased when institutional membership ends.
- The interface distinguishes personal work, imported content, provider-linked content, verified provenance, assessed evidence and recognised achievement.
