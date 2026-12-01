# INFRA-04.7 — Legacy Allure and Cloudflare Publication Retirement

**Technical retirement acceptance PASS.** Documentation closure passed on December 1, 2026. [PR #34](https://github.com/Shaobangzhu/quality-engineering-platform/pull/34) · [Post-merge CI](https://github.com/Shaobangzhu/quality-engineering-platform/actions/runs/46590238910)

## A. Objective and final architecture

DGI retired standalone Allure HTML generation, its publication-specific history, and the Wrangler and Cloudflare Pages publication path. DGI produces audited raw Allure evidence and JUnit. QEP normalizes and verifies selected suite evidence, generates unified Allure 3 reports, retains accepted report history, and promotes verified HTML into immutable releases. Read-only Nginx serves the active release on Ubuntu loopback, with MacBook access through VS Code Remote-SSH port forwarding. DGI hosted CI runs and enforces its own quality gate independently of QEP and report hosting. [Allure 3 runbook](allure3-runbook.md) · [Hosting runbook](hosting-04.5-runbook.md)

## B. Implementation and review references

| Role | Revision or review |
| --- | --- |
| Accepted QEP implementation | `1b820bad91cf3ff96f1d9c62361ecc54074449d3`, [QEP PR #33](https://github.com/Shaobangzhu/quality-engineering-platform/pull/33) |
| Accepted INFRA-04.7 DGI execution | `be48b7f51898f9108b608d03f13077d73a5ea0eb`, [DGI PR #25](https://github.com/Shaobangzhu/delivery-geo-intelligence/pull/25) |
| Accepted CLU execution | `8bda12f627e6234ed122fef29b48bd5ee2e2706d` |
| Later security-patched DGI main | `6abac9135a7a164039b42bab501a048b10ec0a82`, [DGI PR #26](https://github.com/Shaobangzhu/delivery-geo-intelligence/pull/26) |

At documentation review, QEP was on `docs/infra-04.7-final-acceptance` at the accepted implementation SHA. The original DGI checkout was clean on local `main` at the accepted execution SHA, three commits behind its local `origin/main` reference at the patched SHA. The original CLU checkout was clean on `master` at the accepted CLU SHA. Git cleanliness refers to tracked and unignored state.

## C. Real-source execution acceptance

| Execution phase | Passed |
| --- | ---: |
| Standard DGI backend | 171 |
| Standard DGI frontend | 257 |
| Consumer CLU producer | 83 |
| Consumer DGI baseline | 257 |
| Consumer DGI candidate | 257 |
| **Total passing executions across five phases** | **1,025** |

The frontend cases recur across the standard run and both consumer phases, so the total counts executions. The owner recorded CLI and child exits of 0 for both standard runs. Independent verification reconciled the audited evidence, Run Summary v0, and collected Contract v1 result and manifest. Repeat collection preserved the issued bytes and digests for both runs.

| Standard run | Run ID | ResultV1 SHA-256 | ManifestV1 SHA-256 |
| --- | --- | --- | --- |
| DGI backend | `96219be8-f128-4507-a01e-58a5e75493a3` | `1bc6eca5e5328a7db34edead5c3898f399fd6a4f97c3b647f062f9c3916e1112` | `c6cd3999ad701f55deed687fdafea804ee5c7ee1e81e10959f3266235461abed` |
| DGI frontend | `445b7c17-2e04-4145-9a06-ada9e6c9c5ab` | `c3c2dfd5359ce712ed7c2cda86ddcb2079f99e1da518ebf2f75361a2800bbfed` | `8b85d1b34671f1c257014174c79ccd851995340683336f8dcbfce6e3a57e177e` |

## D. Consumer gate acceptance

Evaluation `66ddb77d-837c-4d99-b974-25fc4fb028af` recorded `PASS`. The original run and independent verifier both exited 0, and the verifier returned `verified: true` against trusted manifest SHA-256 `47fed58dfaceb08d3381e8f22a3df6c78df2267ba134de67d5171be9576ab246`.

The CLU package build and archive verification passed. Both DGI phases passed frontend typecheck and the quality build. Verification confirmed the installed candidate came from the exact approved archive and shared React `19.3.0` with the DGI frontend. The `@shaobangzhu/clu-ui` archive was version `0.1.0-rc.2`, 17,311 bytes, SHA-256 `c3b279fa03c2432a55b3820a7816d003581b3617eba179ef1452bef8e5b6d5d5`.

The four audited frontend case lists (historical and current baseline and candidate) matched on identity and outcome. The standard frontend result also matched after projection into the consumer contract. All five comparisons yielded case digest `7bead6270b6f35a5de6d3ba5a96735a49f46927c2a0b94b8be795762ea640e9d`.

## E. Historical consumer compatibility

The INFRA-04.6 evaluation `74186ed1-d0ea-499f-84e0-9c6a8a2a5100` used DGI `29deef59cd840e9bfc0fe98cf51dc72a5aa0b337` and trusted manifest SHA-256 `426661fe64c24e9401045f0f51f91933d772123a3e958ae70a95a4dc21d6260a`. Both the historical and INFRA-04.7 evaluations independently verified `PASS`. Previously reviewed evidence remains eligible for verification with its original selectors and trusted issuance digests. New execution authorization is governed by the separate reviewed execution policy. [INFRA-04.6 acceptance](acceptance-04.6.md) · [DGI SHA registration](infra-04.7.3b-dgi-sha-registration.md)

## F. Hosted CI acceptance

- DGI PR #25 and accepted main each passed 12 of 12 jobs. The consolidated audited evidence covered 991 test executions with `partial=false`. All six dependencies of the Quality gate passed, including checks, integration, coverage, security, E2E, and evidence reporting. Unit and coverage batches can include the same logical cases. [DGI PR #25 CI](https://github.com/Shaobangzhu/delivery-geo-intelligence/actions/runs/46500267592) · [DGI accepted main CI](https://github.com/Shaobangzhu/delivery-geo-intelligence/actions/runs/46500970416)
- QEP PR #33 and accepted main passed. The standard suite passed 256 tests, the Contract and adapter fixture step passed 33, the consumer fixture step passed 47, and the standalone Allure generator fixture passed. These are per-step results with overlapping coverage. [QEP PR #33 CI](https://github.com/Shaobangzhu/quality-engineering-platform/actions/runs/46513852312) · [QEP accepted main CI](https://github.com/Shaobangzhu/quality-engineering-platform/actions/runs/46524884253)
- The later security-patched DGI main separately passed all 12 hosted jobs after PR #26. Its QEP registration and real-source acceptance are pending. [DGI PR #26 post-merge CI](https://github.com/Shaobangzhu/delivery-geo-intelligence/actions/runs/46585637594)

## G. Backend case-count reconciliation

The backend changed from 189 passing cases to 171, with 167 shared identities, 22 historical-only identities and four current-only identities. The historical-only cases comprise 18 retired reporting cases, three refactored cases with replacement identities, and one redundant CI gate case consolidated into a retained gate check. The four current-only cases comprise the three replacements and one new evidence-validation case. The moved metadata case retained its identity. The review found no unexplained loss of application test coverage.

## H. Unified report acceptance

| Selected input | Run ID | Passed |
| --- | --- | ---: |
| DGI backend | `96219be8-f128-4507-a01e-58a5e75493a3` | 171 |
| DGI frontend | `445b7c17-2e04-4145-9a06-ada9e6c9c5ab` | 257 |
| CLU unit | `01ca49e4-dc10-4317-8362-99ec59dcf372` | 83 |

The report reused the historical standard CLU run at the unchanged approved CLU revision. All 511 selected executions passed, with 0 failed, broken, skipped or unknown. Verification counted 511 distinct logical case identities and 511 distinct execution identities.

| Report field | Accepted value |
| --- | --- |
| Generator | Allure 3.33.0 |
| Manifest schema | 2 |
| Report ID | `865501f01c5812ad9dbb8d1d6c57e5bb8f858e23c5f40eac2a5aaabe7954226f` |
| Manifest SHA-256 | `6ae518cd4c5e9e8df344090b329bb1f99106b39241e81af55af39dd04459ecd9` |
| HTML SHA-256 | `942a4b4827d246d391f76dd79085227fb71af7d24bd2e7c175e4e1abaf934d3d` |
| HTML size | 3,618,422 bytes |

Report verification, privacy inspection and byte-preserving reuse passed. [Read-only protection procedure](consumer-gate-runbook.md#read-only-047-active-report-and-serving-check)

## I. Historical report and history continuity

The 529-pass report `4a01f5da12c7404e80d4b1317eb312685e16f9cc85387f665d29828e264df6ee` retains HTML SHA-256 `d54c2d237e6c121e364729ea1b941bdfe8e6d1a394e76c8a474c0706ae630ad6`. Its input Run IDs are `af9dbaab-a9ba-40d3-b285-3762d8a2b558`, `4f258528-22f4-4b99-9f38-5c65d282da5b`, and `01ca49e4-dc10-4317-8362-99ec59dcf372`.

The historical history receipt records `acceptedLaunches: 1` and `previousReportId: null`. The 511-case report records `acceptedLaunches: 2` and names the 529-case report as `previousReportId`. Both reports and their accepted history entries remained intact. Repeat generation reused the verified report and left the sequence at two entries. [Historical report check](consumer-gate-runbook.md#read-only-045-report-and-serving-check)

## J. Hosting and MacBook acceptance

The 511-case release was active at acceptance and the 529-case release was retained. Nginx served on loopback port 7300 with read-only report and configuration mounts, a read-only container root filesystem, a nonprivileged runtime, a dedicated network, dropped capabilities, and `no-new-privileges`. The container had no Docker socket mount.

Promotion receipt `995d108a-288d-44e2-bb03-8a7919d0e5a3.json` records `2026-12-01T00:28:28.482Z` (November 30, 2026, Pacific time). Ubuntu HTTP responses for `/` and `/index.html` matched the accepted HTML bytes.

The owner's MacBook browser screenshot showed 511 passing cases, a 100% pass rate, 83 CLU cases, 171 DGI backend cases, 257 DGI frontend cases, four new cases, zero global attachments and zero global errors. The owner's MacBook terminal digest matched the accepted report. MacBook acceptance relies on those owner-supplied records, which were provided outside the reviewed Ubuntu evidence directories.

During promotion, lifecycle snapshots for five selected database containers were identical. The check covered container lifecycle state only.

## K. Failed attempts and operational findings

Two promotion attempts stopped before promotion authorization. The first used an invalid placeholder path for build evidence. The second encountered Docker socket permission denial. The original active report remained intact. The owner restored approved Docker access before the successful promotion. Docker group membership grants privileged access to the Docker daemon.

The earlier consumer preparation review confirmed existing native behavior. The gate may continue to gather diagnostics after an ordinary frontend failure. Overall `PASS` still requires a successful producer, baseline and candidate. The gate may clean disposable scratch after confirming safe process cleanup and directory ownership. When cleanup is unsafe, it retains the scratch and locks for inspection. The reconciliation changed the owner preparation procedure and required no source changes.

## L. Cloudflare external resource retirement

The owner confirmed INFRA-04.7.6 complete on November 30, 2026. The owner attested to the following administrative scope.

- Retirement of the dedicated `quality-report-production` environment.
- Retirement of unused Cloudflare publication secrets and legacy publication variables.
- Retirement of the dedicated `dgi-quality-report` Pages project and legacy public report access.
- Retirement of dedicated publication tokens or review of shared use.

This record relies on the owner attestation for the private GitHub and Cloudflare settings. The reviewed implementation and hosted CI substantiate retirement of the workflow itself. [DGI PR #25](https://github.com/Shaobangzhu/delivery-geo-intelligence/pull/25) · [DGI PR #26](https://github.com/Shaobangzhu/delivery-geo-intelligence/pull/26)

## M. Rollback and protection

The retained 529-case release remains eligible for activation. A read-only plan with the historical Run IDs returned `status: planned` and `operation: activate`. Acceptance stopped at planning and left the 511-case release active. Preserve the accepted reports, history entries, original source records and sealed evidence. Retained private logs, inventories and verification output stay Git-ignored. [Historical report and rollback readiness](consumer-gate-runbook.md#read-only-045-report-and-serving-check)

## N. Security maintenance follow-up

**Closed in INFRA-04.8.** The hold and checklist below record the 04.7 decision. The owner subsequently accepted the patched revision for routine authorized execution. [Maintenance acceptance](acceptance-04.8.md)

The accepted QEP execution pin, DGI `be48b7f51898f9108b608d03f13077d73a5ea0eb`, contains React Router `7.18.4`, which falls within the affected dependency ranges of both advisories. GHSA-2rq8-3rm6-2w8f applies under specific server-side routing conditions in Framework or certain RSC modes. GHSA-qhgm-jj2j-75wj applies in Framework mode when the affected decoder processes attacker-influenced data. The reviewed DGI entry point uses declarative `BrowserRouter`. Application-level exploitability has not been established for DGI. [GHSA-2rq8-3rm6-2w8f](https://github.com/advisories/GHSA-2rq8-3rm6-2w8f) · [GHSA-qhgm-jj2j-75wj](https://github.com/advisories/GHSA-qhgm-jj2j-75wj)

DGI PR #26 combined documentation cleanup with a targeted React Router security update. The patched DGI main revision `6abac9135a7a164039b42bab501a048b10ec0a82` resolves both `react-router` and `react-router-dom` to `7.18.5` and passed all 12 hosted DGI CI jobs. QEP registration and real-source validation of that revision are pending. [DGI PR #26](https://github.com/Shaobangzhu/delivery-geo-intelligence/pull/26) · [DGI PR #26 post-merge CI](https://github.com/Shaobangzhu/delivery-geo-intelligence/actions/runs/46585637594)

**Operational hold.** As a precaution, pause all new real DGI standard and consumer executions at the superseded pin until the owner accepts the maintenance work. The hold is an operator procedure. The existing CLI selectors still pin the accepted SHA, and historical results, reports and sealed evaluations remain eligible for read-only verification. [Standard runbook](runbook.md#plan-provision-and-execute) · [Consumer gate runbook](consumer-gate-runbook.md)

Complete these steps in a separately reviewed security maintenance task before lifting the hold.

1. Review the exact intended DGI revision. The currently known patched SHA is `6abac9135a7a164039b42bab501a048b10ec0a82`. If DGI main advances, the owner must review the exact intended SHA before registration. A branch HEAD alone provides no approval.
2. Register that exact reviewed SHA in both the standard and consumer QEP execution policies.
3. Validate the standard DGI backend unit suite at that SHA.
4. Validate the standard DGI frontend unit suite at that SHA.
5. Validate the CLU-to-DGI consumer gate at that SHA, including the published baseline and the exact candidate archive.
6. Independently verify the new execution evidence.
7. Confirm historical evidence remains verifiable.
8. Preserve the accepted reports and verify hosting integrity.
9. Obtain explicit owner acceptance before lifting the operational hold.

## O. Final acceptance status

| Milestone | Disposition |
| --- | --- |
| INFRA-04.7.0R | PASS |
| INFRA-04.7.1 | PASS, owner confirmed |
| INFRA-04.7.2 | MERGED and accepted |
| INFRA-04.7.3 | PASS |
| INFRA-04.7.4 | PASS |
| INFRA-04.7.5 | PASS |
| INFRA-04.7.6 | Owner confirmed complete |
| Technical retirement | PASS |
| Documentation closure (INFRA-04.7.7C) | Merged at `a703b830dc1f4073a104974cb3b2a9e4c09370fe`, post-merge `validate` passed |

The security maintenance follow-up is separate from the completed technical retirement acceptance.
