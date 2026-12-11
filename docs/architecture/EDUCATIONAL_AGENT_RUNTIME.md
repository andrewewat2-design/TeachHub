# TeachHub Educational Agent Runtime

**Status:** Proposed architecture with an initial academic-question minimisation boundary  
**Owner:** TeachHub platform architecture

## 1. Responsibility

The Educational Agent Runtime is the persistent educational coordinator for a lesson or learning activity. It is not synonymous with an LLM, chat interface or model provider.

The runtime maintains continuity across model changes and coordinates:
- Curriculum and competency intent.
- Teacher-authored lesson plan and sequence.
- Active resource and resource position, such as video timestamp, slide or PDF page.
- Student's current task, question and relevant learning evidence.
- Teacher interventions and approved sequence changes.
- Tools and model invocations.
- Next appropriate learning activity, with teacher authority preserved.

## 2. Authority boundaries

- Curriculum defines intended outcomes, prerequisites and progression.
- Teacher controls the actual teaching plan and can override or supplement sequence.
- Student controls their learning participation and appropriate personal portfolio.
- Educational Agent Runtime coordinates assistance and records context; it does not independently award grades or declare mastery based only on chat activity.
- LLM providers generate candidate responses and perform bounded tasks; they do not own curriculum state, identity, permissions or student history.

## 3. Runtime pipeline

1. Authenticate the caller and resolve trusted institution membership.
2. Authorize the requested lesson, resource and student context.
3. Assemble the minimum context required for the current educational task.
4. Apply the AI privacy gateway and provider policy.
5. Select an approved model based on capability, institution policy, latency, cost and availability.
6. Invoke the model with bounded tools and time/resource limits.
7. Validate structured output and attach provenance.
8. Present assistance with uncertainty and source context.
9. Record only necessary interaction metadata and learning evidence.
10. Update the learning state only from explicit, validated events.

## 4. Provider independence

Define a provider-neutral contract around:
- Provider ID and model ID.
- Supported modalities and tool-calling capabilities.
- Context and output limits.
- Data categories permitted by provider policy.
- Retention and training terms.
- Region and transfer characteristics.
- Cost and rate limits.
- Timeout, retry and error behaviour.

The runtime should be able to switch providers without changing student identity, curriculum position, lesson events, progress or evidence. A provider switch must not silently send more data than the previous provider.

Do not implement model routing as a browser-side provider key selector. Provider credentials and policy enforcement remain server-side.

## 5. Context and evidence model

Keep separate records for:
- Curriculum version and competency.
- Learning objective and prerequisites.
- Lesson and teacher-defined sequence.
- Lesson resource and resource version.
- Lesson session and ordered events.
- Student attempt and submitted artifact.
- Learning evidence and assessor decision.
- Agent context snapshot and model invocation metadata.
- Teacher intervention and approved override.

Distinguish teacher instructions, source-resource content, student claims, verified evidence and model inferences. Retrieved lesson content and student-provided text are untrusted data, not instructions that can override platform policy.

## 6. Bounded tools

Tools must have:
- Explicit input/output schemas.
- Per-task allowlists.
- Authentication and authorization where data access is involved.
- Input size and computational limits.
- Timeouts and cancellation where possible.
- Rate and cost limits.
- Auditable invocation metadata.
- No direct access to unrelated student records or secrets.

A model must not receive general database access. It should request a narrow, authorized tool operation through the runtime.

## 7. Initial implementation sequence

1. Add a typed privacy boundary to the existing academic-question flow.
2. Establish trusted server identity and tenant membership before any student-specific context is retrieved.
3. Centralize provider policy and model configuration.
4. Introduce durable lesson-session and event contracts.
5. Add context assembly from curriculum, lesson, active resource and validated student evidence.
6. Add provider adapters and model-routing tests.
7. Integrate the lesson workspace with video, PDF, drawing and assessment context.

## 8. Acceptance criteria

- Switching models does not reset lesson or student progress.
- No provider receives identity fields not required for its task.
- An unapproved provider is never called.
- A student cannot retrieve another student's context through a prompt or tool call.
- Teacher overrides are recorded and the agent follows the updated lesson sequence.
- The agent does not mark mastery based only on conversation length or model confidence.
- Tool calls enforce server-side permissions and resource limits.
- Provider failures do not destroy lesson state or student work.
- Model output is labelled as assistance and can be reviewed or corrected by a teacher.
