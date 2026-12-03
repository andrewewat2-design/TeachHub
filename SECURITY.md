# Security Policy

## Project status

TeachHub is an actively developed prototype. No release is currently designated as production-supported. Do not deploy this repository to process real student, staff, financial or assessment data until the security and authorization findings in [the repository audit](docs/audits/REPOSITORY_AUDIT.md) have been resolved and independently verified.

## Reporting a vulnerability

Please do not publish exploitable vulnerability details, credentials, personal data or proof-of-concept attacks in a public issue.

Use GitHub's private vulnerability reporting feature for this repository if it is enabled. If private reporting is unavailable, contact the repository maintainer through the GitHub profile and request a private reporting channel.

Include:
- A concise description and affected path or component.
- Reproduction steps that use synthetic data.
- The impact and any prerequisites.
- A suggested mitigation, if known.

Do not include real student records, access tokens, passwords, API keys or other secrets.

## Security expectations

- Authentication is not the same as institutional authorization.
- Every server action must authenticate the caller and authorize the requested action against trusted institutional membership and tenant context.
- Student and institutional data must remain isolated by tenant and explicit sharing grants.
- Hashes provide integrity evidence; they are not encryption, authentication or proof that a claim is true.
- Demo and mock workflows must be clearly identified and must not be used for real records.
- Secrets belong in managed environment configuration, never in source control.
