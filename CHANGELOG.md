# Changelog

## 0.2.0 development preview

- Clarify the pinned pilot download in the English and Russian guides and document the existing explicit CSV separator in Russian; no application changes.
- One-click fictional change-review pilot using the existing example snapshots; no import, no workspace or baseline replacement, bilingual labels and browser checks.

- Portable change-review handoff containing both metadata snapshots and derived impact summary, pending-human-review status, local consistency verification, read-only receiver view, and CLI roundtrip. No silent replacement or approval.

- Explicit comma/semicolon selector for local Excel CSV exports, including UTF-8 BOM and quoted punctuation; changing the separator invalidates the preview without modifying the workspace.
- Explicit CSV column mapping and validated preview before replacing the workspace; stable IDs required, duplicate external codes remain separate, no guessed identity or automatic merge.
- Two fictional different-header CSV examples, EN/RU controls and regression tests.

- Compare two validated metadata snapshots by internal ID, showing added, missing and changed records, old/new values and profile review warning.
- Follow separate earlier/current dependency graphs, including broken references to removed roots.
- Read-only comparison workspace, JSON result export, CLI compare command, fictional earlier fixture, bilingual UI and tests.

## 0.1.0 preview

Initial offline proof of concept: candidate topic scaffold, metadata checks, dependency impact, profile-change preview, bilingual interface, fictional examples, local JSON/CSV and HTML reporting and Node CLI. Not a verified regulatory framework.
