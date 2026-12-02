# INFRA-04.8 final acceptance

> **Milestone update — December 1, 2026:** The owner confirmed version 1 complete with all implementation branches merged. The current [portfolio evidence page](portfolio-evidence.md) links the completed milestone and the later seven-suite report. This document retains the original final-review observations and owner closure instructions as historical evidence.

**Historical pre-merge status: READY FOR FINAL MERGE**, subject to the owner-managed GitHub settings and the final PR check at that review. The owner accepted the verified security maintenance results for DGI `6abac9135a7a164039b42bab501a048b10ec0a82` and confirmed the outstanding Docker checks. The operational hold is lifted for the two standard DGI unit suites and the CLU-to-DGI consumer gate at their registered revisions. Each execution and dependency install still requires the usual authorization.

## Milestone matrix

| Milestone | Delivery | Acceptance evidence |
| --- | --- | --- |
| 04.1 | Source baselines for DGI and CLU | Original identities carried into [04.2](acceptance-04.2.md). No separate 04.1 sign-off in this repository. |
| 04.2 | TypeScript unit orchestrator | Level A and B accepted, three real suites. [Record](acceptance-04.2.md#final-level-a-and-level-b-acceptance--2026-11-24) |
| 04.3 | Audited adapters and Contract v1 | Closed, three verified runs and 529 passing cases. [Record](acceptance-04.3.md#infra-043--final-acceptance-closure) |
| 04.4 | Unified Allure 3 reporting | Closed, 529 rendered cases verified. [Record](acceptance-04.4.md#infra-044--closed--pass) |
| 04.5 | Immutable releases and loopback hosting | Closed, Ubuntu and MacBook acceptance. [Record](acceptance-04.5.md) |
| 04.6 | CLU consumer compatibility | Accepted, published and candidate DGI phases passed the same 257 cases. [Record](acceptance-04.6.md) |
| 04.7 | Legacy publication retirement | Accepted, 511-case release active. Documentation merged in PR #34 and post-merge CI passed. [Record](acceptance-04.7.md) |
| 04.8 | Security maintenance and final quality gates | PASS. Owner accepted maintenance, database lifecycle integrity and Nginx hosting. GitHub settings, merge and post-merge CI remain owner closure steps. |

## Security maintenance

QEP started clean on `chore/infra-04.8-final-quality-gates` at `a703b830dc1f4073a104974cb3b2a9e4c09370fe`. GitHub confirms PR #34 merged into main at that SHA on December 1, 2026, and its push workflow succeeded. [PR #34](https://github.com/Shaobangzhu/quality-engineering-platform/pull/34) · [QEP CI](https://github.com/Shaobangzhu/quality-engineering-platform/actions/runs/46590238910)

The 04.7 DGI execution pin was `be48b7f51898f9108b608d03f13077d73a5ea0eb`. The current registered DGI revision is its direct merge child `6abac9135a7a164039b42bab501a048b10ec0a82`. CLU remains at `8bda12f627e6234ed122fef29b48bd5ee2e2706d`. The exact DGI diff changes nine Markdown files, the frontend router range and the root lockfile. React Router and React Router DOM move from 7.18.4 to 7.18.5. The dev dependency cross-spawn also moves from 7.0.6 to 7.1.0. All three changed entries use npm registry tarballs and SHA-512 integrity. The patched lock passed QEP's install policy preflight. The diff preserves the npm scripts, CI jobs, CLU registry pin, application and test code. DGI hosted CI passed all 12 jobs at the patched SHA. [DGI PR #26](https://github.com/Shaobangzhu/delivery-geo-intelligence/pull/26) · [DGI CI](https://github.com/Shaobangzhu/delivery-geo-intelligence/actions/runs/46585637594)

The registered QEP change was tested in an isolated copy of the starting tree. It advances the two execution pins and adds the 04.7 SHA to both evidence-verification lists. The 04.6 consumer-only SHA retains its original scope. Build, typecheck and lint passed. The first sandboxed test attempt failed in subprocess-dependent fixtures. The host retry passed 256 of 256 tests with zero skipped. The owner-approved patch applied cleanly to the baseline. The source, tests, scripts, workflow, package and toolchain configuration, and rebuilt CLI output matched the tested copy byte for byte. The final review reused that regression run.

## Patched real-source acceptance

Both standard suites ran once in private QEP workspaces, returned CLI and child exit 0, and produced complete Contract v1 results. Independent verification reproduced each collected manifest. Both installed trees contained react-router and react-router-dom 7.18.5 and cross-spawn 7.1.0.

| Suite | Run ID | Passed / total | Result SHA-256 | Manifest SHA-256 |
| --- | --- | ---: | --- | --- |
| DGI backend | `80cc18a0-9718-45c0-9875-3266c42c3348` | 171 / 171 | `ebaf4277f9f778e7c5a007dc5812e058c7b9501a6dac5297ab75b2c182972f8f` | `5d0c188ab28f5757453f6ed6c64d83b21d3bc0b2d56be8b6242d28d5829c7a1a` |
| DGI frontend | `7d86c90e-c1d6-4a8a-b46f-ed867cd25ffd` | 257 / 257 | `67e63e3d57984454d3dfc9dda14997b1f94a193773959a9a11a358ea058cb87b` | `b5eb125a0e0c922d9a32eef483b2d181f2586a0c455823fbacb6b1f1133bed99` |

Consumer evaluation `fc81e3d5-9d9b-44b3-955b-151114d67442` returned PASS, exit 0. A separate verifier process used both expected SHAs and the issuance digest retained from the run output, `4103288b178cb55db2f3d6bf9cd64c2130aa6382214c650945349d82ace41e2c`. It returned `verified: true` and PASS. CLU passed 83 tests, built and packed the candidate. The DGI baseline and candidate each passed typecheck, quality build and 257 tests. Their ordered case IDs and outcomes also matched the standard frontend result. The consumer case digest was `7bead6270b6f35a5de6d3ba5a96735a49f46927c2a0b94b8be795762ea640e9d`.

The baseline installed the registry-pinned `@shaobangzhu/clu-ui@0.1.0-rc.2`. The candidate installed the exact local archive (17,311 bytes, SHA-256 `efdcc00a31192c1e6c9646022fed41e9a25fdc2b1a2e324d17af7bd31822caf2`). Its installed SHA-512 integrity matched the archive receipt, its installed member inventory verified, and its exports resolved with shared React 19.3.0.

The read-only report plan selected the two fresh DGI Run IDs and the verified 83-case CLU run `01ca49e4-dc10-4317-8362-99ec59dcf372`. It returned `planned` for `73176d261a9bc9af7b962318f9f82802a0b8236816f480645270c874d1eaeb6d` with 511/511 passed. Execution stopped at planning. Both reviewed clean copies retained their selected HEADs and clean Git status. Both original checkouts matched their pre-run HEAD, status and index checksums.

## Historical evidence and hosting

The read-only verifiers passed at the recorded Run IDs and trusted digests on December 1. The 529-case report verified with one accepted launch and no predecessor. The 511-case report verified with two accepted launches and the 529-case predecessor. The retained release passed activation planning. The active release verified on disk and both loopback routes served SHA-256 `942a4b4827d246d391f76dd79085227fb71af7d24bd2e7c175e4e1abaf934d3d`. The original 04.6 and 04.7 consumer evaluations independently returned verified PASS at their original SHAs. The 04.7 closeout checksum inventories matched for all 920 protected file entries, 10 report-tree entries and four hosting entries. [Selectors, report IDs and trusted digests](acceptance-04.7.md) · [Read-only procedures](consumer-gate-runbook.md#read-only-047-active-report-and-serving-check)

**Owner Docker inspection — PASS.** The Ubuntu comparison returned `PASS: Five database snapshots match` against the accepted lifecycle snapshot (container IDs, names, states, start and finish times, and restart counts). The owner also reported `c102223cb502 qep-report-hosting-nginx-1 Up 13 hours 127.0.0.1:7300->8080/tcp`. The ID matches the retained Nginx container, and the loopback mapping matches the independently verified HTTP endpoint.

## GitHub merge gates

At final owner acceptance on December 1, 2026, the GitHub branch API returned `protected: false` for each default branch, with status-check enforcement off. The effective branch rules endpoints returned empty arrays. The check names below are the job names returned by GitHub.

| Repository and branch | Required check to select | Blocking coverage |
| --- | --- | --- |
| QEP main | `validate` | Build, typecheck, lint, Contract and adapter fixtures, full suite, consumer fixtures and standalone synthetic Allure generation. [1/1 passed](https://github.com/Shaobangzhu/quality-engineering-platform/actions/runs/46590238910) |
| DGI main | `Quality gate` | Requires success from checks, integration, coverage, security, E2E and reporting. [12/12 passed](https://github.com/Shaobangzhu/delivery-geo-intelligence/actions/runs/46585637594) |
| CLU master | `Quality gate` | Requires success from the checks matrix, component interactions and visual tests. [9/9 passed](https://github.com/Shaobangzhu/react-clu-component-lib/actions/runs/45527591508) |

For each repository, the owner can use Settings → Rules → Rulesets to create an active branch ruleset targeting the default branch. Require a pull request with zero required approvals, require the single GitHub Actions check above, and enable the deletion and force-push restrictions. Keep owner administrative access. Verify the effective rules and required check on the target branch. After the single QEP PR passes its check, the owner merges it and confirms the push workflow passes at the merge SHA.

## Routine workflow

DGI owns the application, raw audited evidence and hosted application checks. CLU owns the library, its package and component checks. QEP runs approved suites in private checkouts, normalizes evidence, compares a CLU archive with the published baseline, and assembles selected verified results into Allure 3. Read-only Nginx serves the explicitly promoted immutable release.

1. For an approved suite, plan the exact checkout and SHA, authorize the isolated install and run, then collect and verify by Run ID. [Unit runbook](runbook.md#plan-provision-and-execute)
2. For a CLU candidate, plan both selectors, authorize the producer and both consumer phases, retain the issuance digest, then verify the evaluation independently. [Consumer runbook](consumer-gate-runbook.md)
3. For a requested private report, select verified Run IDs and use the same selection with report plan, build and verify. [Allure runbook](allure3-runbook.md#owner-build-verify-and-retry)
4. When the owner requests promotion, use site plan, explicitly publish, and verify the release. [Promotion](allure3-runbook.md#0451-static-site-promotion)
5. On MacBook, connect to Ubuntu with VS Code Remote-SSH, forward remote port 7300, and open the forwarded local address. [MacBook access](hosting-04.5-runbook.md#mac-access-through-vs-code-remote-ssh)

Scope remains the approved unit profiles and the audited frontend consumer check. Disposable workspaces share the operator's OS permissions. Report selection and promotion are manual. Integration, E2E, coverage and visual jobs remain in the application repositories. Scheduling, automatic deployment and public hosting are outside this milestone.
