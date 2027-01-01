# Data and semantics · schema 1

A JSON workspace has `schema: 1`, `profile`, and `documents`. See examples/fictional-fleet.json for a complete synthetic example.

Profile fields: name, flag, vessel, area (free text), scope (candidate / unknown / not-assessed), operations (array of dp, cargo, passenger, tow, ice). These are entered by the user, not evaluated as legal applicability.

Each record has the following fields:

| Field | Meaning |
|---|---|
| id | Unique stable internal key, ASCII letters, digits, dot, underscore, hyphen |
| code | Company's external document identifier |
| title | Document title |
| owner | Responsible role (not personal data) |
| record | Evidence reference, not the evidence itself |
| revision | User-supplied revision label |
| status | draft/current/reviewed/archived/unknown; user-declared |
| reviewDate / nextReview | YYYY-MM-DD or empty |
| reviewer | Reviewing role or identifier |
| requirements | Candidate topic ID array |
| dependsOn | Other internal document IDs this record relies upon |
| notes | Optional metadata notes, not operational instructions |

CSV accepts the same headers; id, code and title are mandatory. Lists are semicolon-separated. Missing optional scalar fields default to blank (status unknown). CSV export quotes cells and prefixes potentially formula-like values with an apostrophe; use JSON for fidelity. Maximum import size in UI is 2 MB and 2,000 document rows; validation rejects malformed files. Unknown topic and link references are preserved so findings can identify them. Archived entries are retained but excluded from active mapping checks.

Change impact starts at documents mapped to a selected topic (or a selected document) and walks reverse dependencies. Depth is shortest observed path, via identifies the predecessor; it is not a causal or regulatory conclusion. The explicit graph cannot prove that all relevant links exist. Check unmapped and broken-link findings separately. An unknown scope is an unresolved question, not non-applicability.

Version comparison reads two validated schema-1 JSON workspaces. It matches by exact stable internal ID; code/title changes are differences, not identity keys. The same ID must denote the same document in both workspaces. List order alone is not a change. Results include field-level old/new values, added/missing/changed records, profile changes, an explicit scope review warning, and shortest candidate reverse-dependency paths independently computed in each snapshot. A removed or archived root can still affect active records that refer to it. A blank path means no active record/path was found in that snapshot, not proof of no impact. Exported comparison JSON is not a merge or change approval; no input is mutated.

No auto-persistence: download a JSON workspace to retain edits. No authentication, collaboration, encryption-at-rest, revision history or operational approval workflow is offered in this preview. Use only metadata you are authorized to process and keep exported files secure.

## Portable review envelope

The schema-1 envelope has `kind: sms-change-review`, `schema: 1`, fixed `reviewStatus: pending-human-review`, two normalized workspaces `before` / `after`, and `summary` (profileChanges, scopeReviewRequired, changed IDs/kinds/field names, candidate impact including owner and each graph's path). Full old/new values remain in the workspaces and are recomputed by the existing comparison engine rather than duplicated. Opening recomputes and compares the summary structurally, rejects a different status or invalid snapshot, and does not replace the recipient's workspace/baseline. JSON field order is irrelevant; array order follows the deterministic engine. The export and import limit is 8,000,000 bytes. Consistency is neither authentication nor tamper-proof integrity: someone can alter both snapshots and recalculate the summary. No encryption or review-signature support; the package contains notes and must remain in approved channels. The pending status cannot be set to approved by the app.
