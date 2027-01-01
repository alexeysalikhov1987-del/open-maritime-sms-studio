# CSV mapping development verification

Tested 2027-01-01 on a Linux development environment, using fictional metadata only. This is a development preview, not maritime regulatory validation.

- `node --test tests/core.test.cjs`: 27 passed, including explicit mapping across different column labels and row order, preservation of stable IDs and duplicate external codes, rejection of missing/duplicate/invalid IDs, malformed widths and reused columns, and retention of optional dependency lists.
- `node build.cjs`: standalone HTML generated from sources; `node cli.cjs compare examples/fictional-fleet-earlier.json examples/fictional-fleet.json` reported one revision difference.
- `CHROMIUM_PATH=/tmp/chromium python tests/browser_smoke.py`: passed JSON and mapped CSV import, invalid input rejection, preview invalidation on a changed column, export and re-import/comparison, EN and RU, 390px mobile viewport with the mapping dialog, and zero HTTP(S) requests from the page. Chromium is a development-test dependency, not shipped with the app.
- The fictional mapped earlier/current exports produced exactly one revision change (A12), one removed record (C99) and one added record (D44). The other record, B73, remained unchanged despite sharing an external code with A12.

The wizard does not infer a column mapping from unfamiliar labels, invent stable IDs, merge by external code, or certify compliance. CSV is limited to comma-delimited input, 2 MB, 100 columns and 2,000 data rows; unfamiliar status/date formats require correction before import. Safari, iOS and real third-party pilot use are not yet tested. No corporate documents, paid APIs, telemetric services or user data were used.
