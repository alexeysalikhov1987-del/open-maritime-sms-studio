# Product roadmap and validation goals

**Mission:** reduce avoidable work in creating, maintaining and reviewing maritime safety-management document registers without replacing competent judgement or approved procedures.

## Who we are building for

- Fleet HSQE / document-control personnel who update a register and need to see gaps and affected records.
- Smaller maritime operators building a candidate register for their specialists to review.
- Shipboard officers who need an offline way to review exported metadata on poor connections.

These are hypotheses; the first preview has **no verified independent adoption**. We will test actual workflows before claiming product-market fit.

## Prioritised milestones

| Target | Outcome | Acceptance evidence |
| --- | --- | --- |
| 1 week | Import a permitted CSV even when column labels differ; map or assign stable IDs explicitly; preview issues before replacing anything. | Automated parser/validation tests, synthetic import fixture, EN/RU browser workflow; zero network requests. |
| 1 week | Make a first-time trial straightforward. Better get-started guidance, offline downloadable build, reproducible demo and pilot issue. | A new tester can open the app and find three intentional gaps in under 10 minutes. Record independent outcomes, including failures. |
| 2–3 weeks | Portable review handoff: compare snapshots, export candidate change/impact checklist, identify missing or archived links and unresolved scope. | Repeatable synthetic ship/shore scenario with no silent merge, no automatic approval; tested CLI and GUI exports. |
| 30 days | Validate demand for the tool with real users, not vanity metrics. | Aim for 5 independent completed trials, 3 actionable feedback items, 2 prospective operator/document-control interviews (with consent); targets, not current achievements. |
| Next milestone | Pilot-ready delivery for willing qualified operators. | Review current public legal/source packs with competent reviewers, define human review responsibilities, usability and data-handling protections. No live vessel operational use until approved by the operator. |

## Commercial direction (hypotheses)

Keep the offline core MIT-licensed. Explore optional paid deployment support, onboarding, integrations and review-pack maintenance only after interviews show demand and legal/rights constraints have been checked. Do not lock basic safety metadata functionality behind paid AI calls. Do not imply that templates alone create a compliant SMS or offer guaranteed regulatory approval.

Before asking a potential buyer to pay, learn what task they need solved, what currently takes time, which assurance and IT requirements apply, and whether a measured pilot improves their workflow. A positive comment or star is not evidence of willingness to pay.

## Quality gates

1. Use authored synthetic fixtures and openly referenced, verified sources only; do not import company procedure text.
2. Keep all core operations offline, with no surprise telemetry or paid dependencies.
3. Add regression tests and reproduce the relevant browser entry point before publishing.
4. Preserve public release history and distinguish development previews from stable releases.
5. Track defects, reproducible findings, independent trial completions and real feedback separately. Avoid artificial contributions and vanity metrics.
6. Fix safety/privacy or data-loss defects before new features. If source or legal applicability is uncertain, label it unresolved.
