# Version 1 portfolio evidence

[Portfolio overview](../README.md) · [Documentation index](README.md) · [Detailed seven-suite acceptance](acceptance-extended-ci.md)

## Milestone and screenshot provenance

The project owner confirmed on December 1, 2026 that QEP version 1 was complete and all implementation branches had been merged. The reviewed default-branch implementation was [`7b063576a83af9777c7334965420647a2dc2487d`](https://github.com/Shaobangzhu/quality-engineering-platform/commit/7b063576a83af9777c7334965420647a2dc2487d), the merge of [PR #36](https://github.com/Shaobangzhu/quality-engineering-platform/pull/36) for extended test evidence. Version 1 describes that portfolio milestone; [`package.json`](../package.json) still declares `0.1.0`.

![Owner-provided QEP Allure report showing 763 passing cases in seven suites](assets/qep-allure-v1-2026-12-01.webp)

| Field | Record |
| --- | --- |
| Image source | Screenshot supplied by the project owner for this README update |
| Stored asset | [`qep-allure-v1-2026-12-01.webp`](assets/qep-allure-v1-2026-12-01.webp), preserved unchanged, including browser chrome |
| Displayed report time | December 1, 2026, 11:55:54 AM, GMT-08:00 / PST |
| Displayed viewer | Allure Report 3.33.0 at the owner's local `localhost:7300` address |
| Displayed result | 763 total, 763 passed; seven suite groups |
| Meaning of 100% | Pass rate for the selected result set; not code coverage |

This is a dated screenshot, not a live CI badge or a new test execution performed during the documentation update. The exact report contents and their source revisions are supported by the [retained acceptance record](acceptance-extended-ci.md#c-seven-suite-aggregate-counts). No publicly reachable interactive report is claimed. A reader can inspect the image and repository evidence without access to the owner's local server.

## What the report covers

| Suite | Passed | How QEP receives the evidence |
| --- | ---: | --- |
| `dgi-frontend-unit` | 257 | Local QEP execution and audited result collection |
| `dgi-backend-unit` | 171 | Local QEP execution and audited result collection |
| `clu-stories` | 166 | Reviewed GitHub CI capture imported offline |
| `clu-unit` | 83 | Local QEP execution and JUnit result collection |
| `dgi-integration` | 55 | Reviewed GitHub CI capture imported offline |
| `dgi-e2e` | 25 | Reviewed GitHub CI capture imported offline |
| `clu-visual` | 6 | Reviewed GitHub CI capture imported offline |
| **Total** | **763** | **511 local unit cases + 252 imported CI cases** |

The acceptance record reports zero failed, broken, skipped or unknown cases. It reconciles native result formats and preserves the QEP UUIDs, GitHub run/job/artifact IDs and cryptographic digests. The screenshot also shows “252 new tests,” matching the four imported suites' combined count. [Detailed reconciliation](acceptance-extended-ci.md#b-four-imported-suite-results)

### Source revisions and report identity

| Input | Reviewed revision |
| --- | --- |
| DGI | [`6abac9135a7a164039b42bab501a048b10ec0a82`](https://github.com/Shaobangzhu/delivery-geo-intelligence/commit/6abac9135a7a164039b42bab501a048b10ec0a82) |
| CLU | [`8bda12f627e6234ed122fef29b48bd5ee2e2706d`](https://github.com/Shaobangzhu/react-clu-component-lib/commit/8bda12f627e6234ed122fef29b48bd5ee2e2706d) |

The accepted seven-suite report ID is `a8946c9f1d1252c5f6b9eb37357916a7c99731f24298e392bfbd8f62ae2ce398`. The acceptance record binds this ID to the seven selected QEP runs and the 5,035,225-byte report HTML. The image does not independently expose that ID or attest to a fresh checksum verification. [Report identity and integrity](acceptance-extended-ci.md#d-report-id-and-integrity)

The four reporting-only suites still execute in the DGI and CLU GitHub workflows. QEP validates their owner-captured metadata and retained artifacts offline, normalizes them, and combines them with collected local results. QEP's own hosted CI uses synthetic fixtures to test the platform; its test count is separate from the 763 application/library cases. [Catalog](../src/suite-catalog.ts) · [QEP CI](../.github/workflows/ci.yml)

## Cross-repository compatibility evidence

The [final consumer acceptance](acceptance-04.8.md#patched-real-source-acceptance) records a passing evaluation at the source revisions above. CLU passed 83 unit tests and produced a verified package archive. The published baseline used `@shaobangzhu/clu-ui@0.1.0-rc.2`; the candidate used that archive. Both DGI phases passed frontend typecheck, the quality build and the same 257 test cases with matching case identities and outcomes.

That comparison verifies the frontend checks at the selected revisions. It is a separate compatibility evaluation; its repeated baseline/candidate cases are not additional cases in the seven-suite 763 total. [Consumer architecture and scope](consumer-gate-architecture.md)

## Historical records and current state

The detailed acceptance files retain their original pre-merge and pre-promotion observations, including a previously active 511-case report. The later owner-provided screenshot shows 763 cases in the local viewer after the completed milestone. This documentation update does not re-run source tests, regenerate reports or inspect the owner's Ubuntu host. For a fresh operational verification, follow the [report and hosting runbooks](allure3-runbook.md#extended-ci-evidence-and-ext2-acceptance) with the retained evidence and approved selectors.
