# Verification — portable review handoff (v0.2 development)

The goal is to transfer a review of two metadata snapshots to another person, not to exchange approved SMS procedures. No company or vessel data was used.

## Reproduce

```sh
node --test tests/core.test.cjs
node build.cjs
node cli.cjs handoff examples/fictional-fleet-earlier.json examples/fictional-fleet.json > handoff.json
node cli.cjs review-handoff handoff.json
CHROMIUM_PATH=/path/to/chromium python3 tests/browser_smoke.py
```

Tests cover stable IDs, added/missing/changed records, independently computed dependency paths, declared responsible roles and fixed pending-human-review status; snapshot roundtrip, summary mismatch and forged approval rejection, duplicate IDs, object key order, 8 MB limit, CLI roundtrip. In Chromium, export a handoff for the two differently headed fictional CSV imports, open in a fresh receiving session, compare the recomputed result with the original, reject a deliberately altered summary without closing the existing view, switch EN/RU at mobile width 390 px, return to the original comparison, and compare the receiver's workspace exports byte for byte before, during and after reviewing. The regular JSON/CSV/impact/compare workflow remains in the same smoke test. All requests are local.

This is a repeatable synthetic in-house verification, not an independent trial, digital signature, encryption or proof of authentic current revisions. An adversary who changes snapshots and recomputes the summary can produce a consistent package; the reviewer must verify provenance and authorisation separately. No compliance or operational approval is implied.
