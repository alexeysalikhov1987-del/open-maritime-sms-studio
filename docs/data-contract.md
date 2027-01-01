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

No auto-persistence: download a JSON workspace to retain edits. No authentication, collaboration, encryption-at-rest, revision history or operational approval workflow is offered in this preview. Use only metadata you are authorized to process and keep exported files secure.
