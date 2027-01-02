# One-click fictional review: verification, 2027-01-02

The aim is to reduce the first-time pilot to a single click after opening the standalone HTML. It uses the already published fictional snapshots; it never reads the user's workspace to generate the example.

- Red test: missing demoHandoff; green: 35/35 core tests, including exact fixture equality, repeatability, and validation on read.
- Actual Chromium browser smoke: start from a different imported workspace with a loaded baseline, open fictional review, export the handoff, confirm both snapshots match the packaged example, switch EN/RU at 390 px width, return to the original comparison. Workspace exports remain byte-identical before/during/after; original comparison output is unchanged. Existing CSV and malformed handoff tests pass.
- Single HTML copied to an otherwise empty temporary directory: opens, one click renders the expected 1 edited / 0 added / 0 removed records; no page errors or HTTP requests. Automated local render time 0.13 s (not representative of independent user time).
- Deterministic index.html SHA-256: bd1e1981cd9edda0ebca0b67f5cf30b5d2027ce46c30519ec91907994edaaeba.
- No new dependency, paid API, telemetry, employer data, or approval mechanism. Review status remains pending human review.

The optional five-minute pilot asks an independent reader to identify the changed revision and one downstream record, export the fictional package, and report elapsed time and usability feedback. Independent outcomes have not yet been received.
