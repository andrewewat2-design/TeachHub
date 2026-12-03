# Next.js Boundaries and Polyglot Runtime

## 1. Why the current framework became a constraint

Next.js is a web framework, not a complete execution environment for every discipline-specific workload.

It remains suitable for:
- Responsive student, trainer and management portals.
- Server-rendered and interactive interfaces.
- Authentication integration and browser sessions.
- Short request/response operations.
- Calling external APIs and displaying results.

It is a poor default home for:
- Long-running simulations and numerical jobs.
- CPU/GPU-intensive scientific workloads.
- Persistent worker processes.
- Large file conversion and CAD processing pipelines.
- Hardware, instrument and laboratory integrations.
- Stateful real-time collaboration infrastructure.
- Offline model hosting and model lifecycle management.

These are architectural boundaries, not claims that JavaScript or Next.js cannot perform computation. The web application should submit work to an execution service and present progress and results.

## 2. Initial runtime choices

### TypeScript / Next.js — portal
Keep the current portal. Add typed API clients and avoid direct access from browser components to privileged infrastructure.

### Python / FastAPI — computation and orchestration
Use Python for the first dedicated service because of its scientific and educational ecosystem:
- NumPy, SciPy and SymPy for numerical methods and symbolic mathematics.
- pandas and scikit-learn for data analysis and selected machine-learning workflows.
- Jupyter-compatible execution environments for controlled educational notebooks.
- Domain-specific libraries where their licences and maintenance status are acceptable.
- Model/provider adapters and retrieval pipelines.

Do not expose arbitrary Python execution to students or trainers. Any notebook or code execution feature must run in isolated, resource-limited sandboxes with network, filesystem, CPU, memory and time restrictions.

### Worker process — durable execution
The API validates and queues jobs; workers execute them. A job has an explicit lifecycle such as queued, running, succeeded, failed, cancelled or expired. Results are stored as versioned artifacts with provenance and hashes.

### Optional future runtimes
- WebAssembly for safe client-side tools and selected portable computation.
- Rust for a measured need involving low-level performance, safe native components or portable command-line tools.
- Dedicated GPU/model serving only when benchmarks justify the hardware and operating cost.

Do not introduce Rust, Kubernetes, a service mesh or GPU hosting in the initial migration without evidence.

## 3. Capabilities this unlocks

| Discipline | Example capability | Execution pattern |
|---|---|---|
| Mathematics | Symbolic algebra, differential equations, transforms | Python service / validated math engine |
| Statistics | Sampling, regression, Monte Carlo, inference | Isolated Python worker |
| Engineering | Numerical analysis, design validation, CAD conversion | Python worker plus specialised CAD tools |
| Natural sciences | Experiment analysis and modelling | Python worker |
| Agriculture | Field data analysis and crop monitoring workflows | Python service plus validated data sources |
| Business | Financial models and scenario analysis | Python worker with explicit assumptions |
| Social sciences | Survey analysis and qualitative coding assistance | Python service with human review |
| Law | Source-grounded case research and argument mapping | Retrieval service; jurisdiction-aware review |
| Health education | Supervised case simulations and evidence review | Restricted educational workflow, not clinical decision-making |
| Education | Lesson simulation, assessment analytics and teaching practice | Shared workflow services |

## 4. API and job contract

The portal should submit a typed request containing:
- Authenticated actor (derived server-side).
- Course/project context and tenant (verified server-side).
- Capability identifier and version.
- Validated input schema.
- Idempotency key.
- Requested resource class within policy.

The service returns a job ID and status URL. The portal polls or subscribes for progress. Results are returned as structured data and/or artifact references, not arbitrary executable code.

Every job must enforce:
- Per-tenant and per-user quotas.
- Input validation and output-size limits.
- CPU, memory and wall-clock limits.
- Network egress policy.
- Cancellation and expiry.
- Audit logging and integrity metadata.

## 5. Do not confuse capability with interface

A page labelled "CAD", "Simulation", "AI Research" or "Clinical Case" is not a working capability.

A capability is complete only when it has:
1. A defined educational purpose and learning outcome.
2. A validated input/output contract.
3. A real execution implementation.
4. Error handling and resource limits.
5. Tests using representative cases.
6. Provenance and version information.
7. A visible distinction between generated, simulated and verified results.
8. A human-review path where the discipline requires it.

## 6. Build order

1. Define API contracts and tenant-aware identity.
2. Build one small Python service for deterministic mathematics and statistics.
3. Add durable job execution and artifact storage.
4. Port one existing high-value capability (for example, Monte Carlo integration) with numerical tests.
5. Add the AI gateway as a separate concern from deterministic computation.
6. Add disciplinary capability packs incrementally, each with a testable acceptance contract.
