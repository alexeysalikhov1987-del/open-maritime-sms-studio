# v0.2.0 development preview — verification

Environment: Linux, Node v24.24.0
Local Chromium 158 / Python Playwright; all data synthetic.

## Engine

Command: node --test tests/core.test.cjs

✔ scaffold is draft and includes applicable topic suggestions (1.786097ms)
✔ unknown scope never claims compliance (1.414458ms)
✔ demo deliberately contains distinct findings (4.917567ms)
✔ impact traverses transitive dependencies, terminates on cycles (2.235974ms)
✔ impact flags scope change and does not silently delete (0.587734ms)
✔ validation rejects wrong schema or duplicate internal id (1.697503ms)
✔ external codes can repeat and are diagnosed (1.281618ms)
✔ unknown references retained for diagnosis (0.783459ms)
✔ valid JSON roundtrip (1.720027ms)
✔ CSV supports quoted commas and newlines (3.501056ms)
✔ CSV rejects malformed rows and quotes (0.321534ms)
✔ CSV neutralizes formula injection (0.315354ms)
✔ HTML export escapes untrusted content (1.178823ms)
✔ review metadata is not certification (0.348565ms)
✔ date validation catches calendar rollover (0.270416ms)
✔ document impact includes direct and indirectly linked nodes (2.643897ms)
✔ cyclic links are flagged without preventing review (0.672641ms)
✔ register comparison matches stable IDs rather than duplicate codes or row order (2.1409ms)
✔ comparison distinguishes added, removed and archived records (0.946764ms)
✔ comparison detects impact through old and new dependency paths (1.656662ms)
✔ comparison lists profile changes and ignores mere list ordering (1.558685ms)
✔ identical registers produce no changes or impact (0.7116ms)
✔ comparison rejects invalid baseline without modifying current register (0.77135ms)
✔ removed root still flags unchanged active references in the current register (0.324788ms)
ℹ tests 24
ℹ suites 0
ℹ pass 24
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 239.676659

## CLI and browser

CLI comparison: one changed ID; 15 candidate impact records — PASS
Browser smoke: build, edit, import, reject invalid input, export, impact, compare versions, RU, mobile, zero HTTP requests — PASS

Limitations: no independent user adoption, iOS/Safari test, procedure text comparison or regulatory validation.
