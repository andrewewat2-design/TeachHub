# TeachHub

TeachHub is an education-platform prototype being developed toward a modular digital environment for technical and vocational institutions, including institutions with limited infrastructure.

The intended platform combines institutional workflows, learning resources, student project creation, external tool integrations and portable evidence of student work. The architecture direction is documented in [Platform Evolution](docs/architecture/PLATFORM_EVOLUTION.md), [Personal Workspace and Integrations](docs/architecture/PERSONAL_WORKSPACE_AND_INTEGRATIONS.md), and [Integrity and Hashing](docs/security/INTEGRITY_AND_HASHING.md).

## Current implementation status

This repository is **not production-ready**.

The current Next.js application contains student, trainer and management interfaces. Some flows use Firebase client-side services, some use in-memory mock data, and several areas remain placeholders. In particular:

- Financial and portfolio demo actions must not be used as real institutional records.
- Student/trainer UI route guards are not a substitute for server-side authorization.
- Firestore rules require tenant-aware authorization review before real student data is used.
- The Engineering Design interface includes mocked outputs and placeholder CAD/simulation/export functions; it must not be treated as engineering-verified software.
- The configured Gemini 2.0 Flash model has been shut down; the Genkit integration requires migration.
- Firebase retirement scope has not yet been confirmed.

See [the repository audit](docs/audits/REPOSITORY_AUDIT.md) for verified findings and the ongoing remediation plan.

## Development

Requirements: Node.js 20 and npm.

```bash
npm ci
npm run dev
```

The development server is configured for port 9002.

Useful checks:

```bash
npm run typecheck
npm test -- --ci --runInBand
npm run build
```

Genkit development server:

```bash
npm run genkit:dev
```

The application requires environment configuration for Firebase and Google AI in the current implementation. Use local development credentials only; never commit `.env` files or production secrets.

## Safety and data use

Until the authorization, persistence, tenant isolation, audit and backup work is complete, use synthetic demonstration data only. Do not upload real student records, grades, identity documents, financial records or confidential institutional material.

Do not interpret AI-generated content as authoritative academic assessment, engineering validation, professional advice or an institutional decision.
