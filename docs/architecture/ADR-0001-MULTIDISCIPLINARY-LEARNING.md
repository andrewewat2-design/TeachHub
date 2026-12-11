# ADR-0001: Multidisciplinary, Discipline-Aware Learning Architecture

- **Status:** Accepted
- **Date:** 2026-12-11
- **Scope:** TeachHub platform architecture and Educational Agent Runtime

## Context

TeachHub began with an engineering-focused pilot, including Engineering Drawing. That pilot is useful for validating practical, visual and calculation-rich learning workflows, but it must not become the implicit model for every discipline.

A platform designed around engineering assumptions risks treating other disciplines as adaptations of engineering rather than as domains with their own ways of teaching, practising, assessing and demonstrating competence. A generic chatbot layered over a shared LMS would also be insufficient: different disciplines require different practical environments, tools, evidence and pedagogical methods.

TeachHub is intended to serve multiple disciplines and institutions, including low-resource learning environments. Its shared infrastructure must therefore be reusable without flattening meaningful disciplinary differences.

## Decision

TeachHub is a **multidisciplinary learning ecosystem**.

1. The shared platform and Educational Agent Runtime MUST be discipline-neutral. Core services must not assume that engineering is the default discipline.
2. Teaching methods, practical activities, specialist tools, domain knowledge and competence-assessment methods MUST be discipline-aware and configurable by discipline.
3. Engineering Drawing remains the first technical pilot. It is a validation case, not the reference template for all disciplines.
4. Before claiming the architecture is reusable across disciplines, validate the same shared runtime with at least one non-engineering pilot.
5. A discipline must be able to express its own learning outcomes, progression, practical work, assessment criteria and evidence without modifying or forking the platform core.
6. The Educational Agent Runtime remains responsible for maintaining learning context, curriculum alignment, teacher authority, student progression evidence and policy enforcement. The selected language model is replaceable and does not own this educational state.
7. Discipline-specific capabilities must operate within shared identity, authorization, privacy, accessibility, audit and data-governance controls.
8. The platform must support multiple disciplines equitably; no discipline is the default and no discipline's learning model should be imposed on another.

## Architectural consequences

- Introduce a **Discipline Capability Layer** between the shared Educational Agent Runtime and discipline-specific learning tools and methods.
- Define explicit, versioned discipline capability contracts rather than embedding discipline assumptions in shared flows.
- Keep shared primitives for curriculum, objectives, lessons, resources, activities, assessment records, portfolios and learning evidence.
- Allow disciplines to provide specialized activity types, tool adapters, rubrics, practical-work workflows and evidence schemas.
- Ensure AI model routing and provider selection remain separate from discipline policy and learning context.
- Build and evaluate pilots across materially different disciplines before generalizing the architecture.

## Pilot and validation strategy

- **Pilot 1 — Engineering Drawing:** validate visual resource context, construction sequence, calculations, manual practice, drawing critique and teacher-directed progression.
- **Pilot 2 — Non-engineering discipline:** select with educators and learners. The pilot must exercise different learning activities and evidence types, not merely rename engineering content.
- Compare both pilots against shared criteria: curriculum alignment, teacher control, student agency, quality of feedback, assessment validity, evidence capture, accessibility, privacy and low-bandwidth operation.

The non-engineering pilot is a required architecture validation gate. Its discipline and scope should be chosen through consultation rather than assumed in advance.

## Rejected alternatives

- **Engineering-first platform with discipline add-ons:** rejected because it makes engineering concepts and workflows the hidden default.
- **One generic chatbot for every subject:** rejected because question answering alone does not provide discipline-appropriate teaching, practice or assessment.
- **Separate platform implementation for each discipline:** rejected as the default because it duplicates core identity, privacy, curriculum, portfolio and evidence infrastructure and makes cross-discipline portability harder.

## Non-goals and safeguards

- This decision does not require every discipline to use the same pedagogy, practical tools or assessment format.
- It does not imply that all disciplines can be fully represented by one universal rubric or competence schema.
- It does not authorize AI to replace teacher judgement, supervised practice, professional accreditation or safety requirements.
- It does not claim that any discipline is already supported merely because a generic AI flow can answer its questions.

## Acceptance criteria

This decision is considered implemented only when:

- shared runtime contracts contain no mandatory engineering-specific assumptions;
- at least one engineering and one non-engineering pilot use the same shared runtime;
- each pilot can define its own learning activities, specialist tools and assessment/evidence structures;
- switching AI providers does not reset or transfer ownership of curriculum and learner context;
- automated tests cover discipline-specific extension points and shared invariants; and
- the documentation and product language no longer present engineering as TeachHub's default discipline.

## Review

Revisit this decision when pilot evidence shows that the capability contracts prevent a discipline from representing an essential teaching or assessment practice. Changes should be evidence-led and preserve the discipline-neutral core.
