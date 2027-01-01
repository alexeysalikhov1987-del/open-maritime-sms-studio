# Contributing to Open Maritime SMS Studio

Thanks for considering a contribution. This is an early, independent open-source tool for reviewing maritime SMS **metadata**, not an approved system or a regulatory authority.

## Try the pilot first

Use the fictional example and the [independent pilot](https://github.com/alexeysalikhov1987-del/open-maritime-sms-studio/issues/1). Report your browser, what worked, what did not, and your workflow need. Anonymous or pseudonymous public feedback is fine; never include employer documentation, vessel or crew identifiers, credentials, or operational instructions.

## Report a reproducible issue

- State the version or commit, operating system and browser (or Node version).
- Give the shortest reproduction using **fictional metadata**.
- Say what you expected versus what happened.
- If applicable, include a regression test or a tiny synthetic fixture.
- For suspected sensitive vulnerabilities, do not post exploit details or private data; use GitHub's private vulnerability reporting if enabled, or open a content-free issue requesting a private reporting channel.

## Develop and verify

```sh
node --test tests/core.test.cjs
node build.cjs
node cli.cjs compare examples/fictional-fleet-earlier.json examples/fictional-fleet.json
```

For browser-level changes, run the optional Chromium smoke test with Python Playwright. Keep the standalone HTML, CLI and documentation consistent. Preserve old fixtures, use stable internal IDs, avoid network dependencies in the offline application, and keep EN/RU labels aligned. Review any changes to safety-related language with a qualified maritime professional before treating them as guidance.

No private corpus, licensing claims over standards, fabricated reviews or usage metrics, or compliance/approval claims will be accepted. Contributions are provided under MIT; disclose third-party code and its license. Do not contribute confidential material or content you lack rights to share.
