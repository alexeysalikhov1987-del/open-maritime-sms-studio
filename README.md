# Open Maritime SMS Studio

**An offline-first, open-source workbench for maritime safety management system (SMS) metadata.** v0.2.0 development preview.

Build a candidate document register for a new fleet, review an existing one, and trace what might need to change when a topic or document is revised. The project focuses on **explainable checks and explicit dependencies**, not AI-generated operating procedures.

![Fictional register with review findings](docs/preview.png)

## Try it in one minute

1. Download this repository or its source ZIP; open `index.html` directly in a modern desktop browser. No server, account, API key, installer or network requests are needed.
2. The initial register is **fictional** and contains intentional problems. Open **Findings** and observe a duplicate document code, missing owner, missing record, missing link and overdue review date.
3. Select **Change impact**, choose `ISM-8`, and follow the direct and indirect dependency paths. The affected documents show their declared owner and evidence references.
4. Choose **New / build**, describe your fleet and select relevant operations. Generate a draft skeleton; fill in your own metadata. **EN / RU** switches the interface language.
5. Download a JSON workspace, CSV register or printable HTML report. Re-import JSON for a full-fidelity workspace; CSV imports use the current profile. Nothing is saved automatically when you close the tab.

## Compare versions (new in v0.2)

**Five-minute fictional pilot:** download the exact tested ZIP linked in [pilot issue #1](https://github.com/alexeysalikhov1987-del/open-maritime-sms-studio/issues/1), extract it, open `index.html` and click **Try fictional review**. No file picker. The built-in example opens both previously packaged fictional snapshots in the read-only review view. Find the changed record and its old/new revision, inspect one downstream dependency, then export the review handoff. Choose **Return to my comparison** to restore your own view; your current workspace and loaded baseline remain untouched. Report your time and any confusing step in [pilot issue #1](https://github.com/alexeysalikhov1987-del/open-maritime-sms-studio/issues/1). No employer data, endorsements or stars are requested.

Open **Compare versions**, load an earlier exported JSON workspace, and review differences against the current workspace. To try it immediately, use [the fictional earlier version](examples/fictional-fleet-earlier.json) with the default fictional fleet. Added, missing and edited records are identified by stable internal ID, with old/new field values. The tool follows dependency paths separately in each snapshot, including active documents that still reference a removed record. A change in vessel scope, jurisdiction or selected topics warns that the active register needs a broader review.

No data is merged or overwritten. Identical IDs must refer to the same records; separately generated registers may require manual identity reconciliation. This is metadata comparison, not analysis of procedure text, regulatory changes or approvals. Export comparison JSON for human review.

### Share a change-review handoff

For a ship/shore document-control review, select **Export review handoff** after loading the two versions. The single JSON package contains both metadata snapshots, changed IDs and field names, responsible roles, candidate dependency paths and an explicit **pending human review** status. Send it only through approved company channels; it contains the complete metadata (including notes), is not encrypted, and must not be posted to a public issue.

The recipient opens **Compare versions → Open review handoff** in the same version of the app. It recomputes comparison data from the included snapshots, rejects an inconsistent summary and shows the old/new values in a read-only view. Their own current workspace and baseline are untouched; the toolbar exports still refer to their own workspace. **Return to my comparison** closes the handoff. A matching summary is not a digital signature, proof of authorship, current revision, approval or regulatory compliance. Handoffs are limited to 8 MB.

Try it using the included fictional earlier/current versions, send the resulting file to a separate browser session, and check that the receiving workspace is unchanged.

### Two workflows

| New SMS | Existing SMS |
| --- | --- |
| Set company, flag, vessel, operating area and review scope | Import your own permitted document metadata from CSV/JSON |
| Generate a **draft** topic-linked register | Find metadata issues and unlinked topics |
| Assign document owners, evidence and revisions | Edit records and trace change impact |
| Export the project and hand it to qualified reviewers | Export findings and a candidate impact list |

Optional operation topics are prompts for specialist review, not regulatory applicability decisions. Profile changes can be previewed and applied **without deleting existing documents**. A change to flag, vessel type, area or scope triggers conservative review of the entire active register. A change to a selected operational topic traces explicit links.

## What it does and does not do

- Broad ISM section pointers + optional operating topics; **not** a complete/legal or up-to-date normative library.
- Deterministic metadata checks: duplicate external codes, exact-title overlap candidates, dangling/archived/self links and cyclic dependencies, missing owners/evidence/revisions, unlinked topics, overdue review dates and missing review metadata. Internal IDs must be unique.
- Reverse dependency traversal is cycle-safe; it cannot infer a missing relationship. Findings are review suggestions, not audit findings, risk scores or certification.
- An imported `current` or `reviewed` status is a user's declaration, not a verified approval. This tool never authorizes work or approves procedures.
- No corporate content, production operational instructions, cloud services, AI models, telemetry or paid dependencies are bundled.

## Run and develop

```sh
node --test tests/core.test.cjs
node build.cjs
node cli.cjs demo > example.json
node cli.cjs check example.json
node cli.cjs compare examples/fictional-fleet-earlier.json examples/fictional-fleet.json
node cli.cjs handoff examples/fictional-fleet-earlier.json examples/fictional-fleet.json > handoff.json
node cli.cjs review-handoff handoff.json
node cli.cjs impact example.json ISM-8
node cli.cjs report example.json > review.html
```

Node 18+ is needed only for tests, CLI and rebuilding. The standalone HTML contains the source engine and app, with no dependencies. The optional browser smoke test uses a locally installed Chromium and Python Playwright; run `CHROMIUM_PATH=/path/to/chromium python3 tests/browser_smoke.py`.

See [data contract](docs/data-contract.md), [source and scope](docs/sources.md), [Russian guide](docs/README.ru.md) and [roadmap](docs/roadmap.md). The included [fictional example](examples/fictional-fleet.json) is safe for demonstrations.

## Import a CSV with different column names

Open **Import JSON / CSV**, choose the CSV, select the file separator (comma or semicolon), and explicitly map the stable internal ID, document code and title columns. Optional columns can be mapped to revision, status, owner, dates, notes, topic IDs or dependency IDs. Exact standard field names are preselected; other headers are never guessed. Review the validated preview, ignored-column count, and candidate findings before choosing **Replace workspace**. Duplicate or blank internal IDs are rejected; duplicate external codes remain separate records and are flagged. If stable IDs do not exist, reconcile them outside the app before importing, and use the same IDs in later versions. The current profile is retained. The importer supports comma- or semicolon-delimited CSV with quoting and an optional UTF-8 BOM, up to 2 MB, 100 columns and 2,000 data rows. For semicolon-delimited files, quote fields containing semicolons (including list fields). Choosing another separator resets the mapping and preview. It does not merge records automatically.

For a fictional two-export test, import [earlier](examples/fictional-mapped-earlier.csv), map Record Key/Reference/Label/Version to ID/code/title/revision and export JSON. Import [current](examples/fictional-mapped-current.csv), map Stable Key/Doc Ref/Title/Revision, then compare against the earlier JSON. Expected changes: A12 revision 1 → 2, C99 absent, D44 added; B73 unchanged despite the repeated external code. No approved procedure or compliance conclusion is implied.

## Help shape the product

Try the [independent fictional-data pilot](https://github.com/alexeysalikhov1987-del/open-maritime-sms-studio/issues/1) using the exact tested ZIP linked in that issue (not the moving main branch). We welcome reproducible failures and honest feedback: which steps worked, what took time, and what would make this worth using. See the [product roadmap](docs/product-roadmap.md) and [contribution guidance](CONTRIBUTING.md).

## Safety, privacy and contributions

No normative text is redistributed. Original metadata workflow and software are MIT-licensed; no rights are claimed over referenced standards. Do not contribute corporate documents or identifiable vessel/crew data. Verify applicability, editions and approvals with the relevant authority and qualified company personnel. No endorsement by IMO, flag administrations or classification societies is implied.

Bug reports and feedback about the fictional example, import formats, missing metadata checks and accessibility are welcome. Do not post confidential information in public issues.

**License:** MIT.
