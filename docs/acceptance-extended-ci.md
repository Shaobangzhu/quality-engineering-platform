# QEP extended test evidence acceptance

> **Milestone update — December 1, 2026:** [PR #36](https://github.com/Shaobangzhu/quality-engineering-platform/pull/36) merged, and the owner confirmed version 1 complete. The [portfolio evidence page](portfolio-evidence.md) records the later owner-provided 763-case screenshot. The acceptance capture below preserves its original pre-merge and pre-promotion observations, including the 511-case release that was active during those checks.

**Historical pre-merge status: READY FOR FINAL MERGE.** The seven inputs, 763-case private report, independent report verification, byte-preserving reuse, browser acceptance, historical protection checks and clean-install CI workflow passed.

## A. Existing unit evidence

Verified the three retained QEP unit results with `qe results verify`. The results supplied 511 passed cases. Their source revisions were DGI `6abac9135a7a164039b42bab501a048b10ec0a82` and CLU `8bda12f627e6234ed122fef29b48bd5ee2e2706d`.

## B. Four imported suite results

The owner-retained GitHub metadata establishes the provenance of both attempt-1 push runs. DGI used workflow `CI` (394385587) and Quality gate job `142432243435`. CLU used `CLU CI` (412394651) and Quality gate job `138915258844`. Both workflows are `.github/workflows/ci.yml` at the reviewed SHAs above.

| Suite | GitHub run / attempt | Required job / test step |
| --- | --- | --- |
| `dgi-integration` | 46585637594 / 1 | 142430737087 / 8 |
| `dgi-e2e` | 46585637594 / 1 | 142431359082 / 10 |
| `clu-stories` | 45527591508 / 1 | 138914664730 / 4 |
| `clu-visual` | 45527591508 / 1 | 138914664548 / 4 |

| Artifact | ID | Original archive SHA-256 |
| --- | ---: | --- |
| `allure-integration` | 15456553834 | `030ec7f4726ae5cf28f46f6bfb599f67f3d267f808d7fe3f224103f03440f43c` |
| `integration` | 15456404233 | `7352e3515b72a9910419959211db33e80018b93f4c003df60fdb942f60736c99` |
| `allure-e2e` | 15456738909 | `51744dbb0760e91ac60aa5ab344d9bbddebf05c6904739c3b0434e0231e1062d` |
| `e2e-chromium` | 15457212922 | `c86ef2f51165cc37be169354b50c65f929debe881fe49154d612146706aea5db` |
| `clu-component-a11y` | 14982937262 | `d1925d6f209b5ec46626aeb4f3344412745b56b0c8ba9facf4d9b45eb55e5fe9` |
| `clu-visual-diffs` | 14983666485 | `e2b8adff98ca602975ac79fe80ba55762c32a8c2a14373eb93e42985ff1edbe2` |

A separate native-format reader reproduced the imported counts directly from the ZIP members and recomputed all six archive digests. DGI integration matched 48 Node JUnit testcases plus seven executed parent tests to 55 distinct Allure history IDs. DGI E2E matched 25 Chromium cases across Allure, JUnit and JSON, each with one passed attempt at retry zero. CLU Storybook returned 166 cases. CLU visual returned three cases per project. DGI provided numeric producer exit zero. CLU provided successful fail-closed wrapper step evidence. Reimport retained the same UUIDs, receipts, file digests and filesystem metadata.

| Imported suite | Manifest SHA-256 | Receipt SHA-256 |
| --- | --- | --- |
| `dgi-integration` | `a85be089e55268aa8e7a352c14ff0c79626b2d3f3ea5c540a2ffe4d631aa30f4` | `9e8e52df7ae769273a5c3e0ec21294b80fc1aa574d783473ce66a280600daf0c` |
| `dgi-e2e` | `a4ca45be3d8c77154f5a1d87f1ee5e4be41b0f2290d9dc63f4977f89a3dbd0b5` | `44d43849265cc056949e468fe35dc42a0b3298a8be128b1b4080a64d5f835721` |
| `clu-stories` | `7092e4b8c194bda43e9bddb4902f8c061748abdccbe36ea05242832818039e41` | `007fe4b47a5f10990b2770e40cfc15095e54a861d17191eaac0ac7533ff9d8b7` |
| `clu-visual` | `3bd956ba751091c52dd3855af1da210b6c8ebf8ea6f8afd90bbc29492e3db637` | `ce81142158e525887706285f9d8a325ec3711ce181a40d1a830fb462669324b5` |

## C. Seven-suite aggregate counts

The verified plan selected each suite and QEP UUID once. Independent checks reconciled result and manifest digests and verified unique logical IDs within each run.

| Suite | QEP UUID | Passed |
| --- | --- | ---: |
| `dgi-backend-unit` | `80cc18a0-9718-45c0-9875-3266c42c3348` | 171 |
| `dgi-frontend-unit` | `7d86c90e-c1d6-4a8a-b46f-ed867cd25ffd` | 257 |
| `clu-unit` | `01ca49e4-dc10-4317-8362-99ec59dcf372` | 83 |
| `dgi-integration` | `396fb733-00b3-4680-9f8a-4681fa6fac29` | 55 |
| `dgi-e2e` | `5d72ecb1-6861-4e98-a7b7-9a3ae8e38072` | 25 |
| `clu-stories` | `2a01c39e-ce44-4174-91fd-a7cea149e39c` | 166 |
| `clu-visual` | `02d2094e-eb32-492d-8073-fbbf4d0fd15a` | 6 |

**763 passed.** Failed, broken, skipped and unknown counts were zero. The report ID is `a8946c9f1d1252c5f6b9eb37357916a7c99731f24298e392bfbd8f62ae2ce398`.

## D. Report ID and integrity

Pre-build checks verified the plan ID from the seven sorted UUIDs, normalized manifest digests and four import receipt digests. The saved plan JSON has SHA-256 `4a6dd672fea8a68fd88bff0bacb29aca0ec37945469b9867358fb30243ad0ab2`.

The private report used Allure 3.33.0 and policy `qep-audited-ci-pass-v1`. Its 4,821-byte manifest has SHA-256 `1afe4a377e1c54c632059f115b6ee5b322b9b216ea2059e01ad0ab860b1c3413`. Independent verification reconstructed all 763 case identities from the seven retained results, matched the report case index and embedded case records, and confirmed empty global attachment and error inventories.

| Manifested file | Bytes | SHA-256 |
| --- | ---: | --- |
| `index.html` | 5,035,225 | `4ce14b71ec72e9d8b7c1fa0bbfb07ffb0a881e63f9e9f5cb5918971967abb253` |
| `summary.json` | 9,192 | `0c7c1e404f7c99c8ea9a6e2f014ad345235300c4f4a0504cd93239948e916331` |
| `test-results.json` | 111,408 | `fd7a524a1fcc2a423ee2bb24e9b59eab658856064f8f235f914cdaa1ed788ce4` |
| `history.jsonl` | 355,897 | `d39d9ed86b4b20d1dd270bc7001f34c6c5c686c0a7949469440984d6ac93a35c` |

## E. Allure history and reuse

The build added exactly one launch. Its history receipt is `{"acceptedLaunches":3,"previousReportId":"865501f01c5812ad9dbb8d1d6c57e5bb8f858e23c5f40eac2a5aaabe7954226f"}`. A second build with the same selectors returned `reused`. All five report files retained the same inode, mode, size, timestamps and SHA-256, and the accepted launch count remained three.

## F. Browser acceptance

The existing isolated Chromium installation (156.0.8078.4) rendered the new private HTML over loopback. It showed 763 passes and exact suite counts of 171, 257, 83, 55, 25, 166 and 6. The Results tree contained seven suite sections. Global Attachments and Global Errors were zero. The only HTTP request was loopback `GET /`. The harness recorded zero off-origin requests, failed requests, page errors or console errors. [Existing Chromium smoke procedure](acceptance-04.4.md#chromium-observations)

## G. Historical protection

The two historical reports verified independently at their existing IDs. History entry 1 is `4a01f5da12c7404e80d4b1317eb312685e16f9cc85387f665d29828e264df6ee` (529 passes). Entry 2 is `865501f01c5812ad9dbb8d1d6c57e5bb8f858e23c5f40eac2a5aaabe7954226f` (511 passes), which remains active. Site verification and the loopback hosting smoke matched its 3,618,422-byte HTML at SHA-256 `942a4b4827d246d391f76dd79085227fb71af7d24bd2e7c175e4e1abaf934d3d`.

The private protection inventory covers historical report files and history records, selected native and normalized unit evidence, the original CI capture, site receipts and releases, the live symlink, and DGI and CLU checkout identities and Git index state. The pre-import, post-import and post-build protected inventories had identical SHA-256 `053436169f63faa904d1db882db964efea16a03cba16b785fd47d06c838efe19`. Only the new report directory and its single third history launch were added. The live symlink still targets the accepted 511-case release `865501f01c5812ad9dbb8d1d6c57e5bb8f858e23c5f40eac2a5aaabe7954226f`.

## H. Final diff review

The QEP build, typecheck, lint and 264-test regression run passed. The targeted Contract v1 and adapter fixtures passed all 33 tests. The 47 synthetic consumer fixtures passed, and the standalone Allure 3.33.0 generator fixture exited 0. `git diff --check` passed. The final run used umask `022` after umask `077` changed an existing site fixture directory from its expected `0755` to `0700`.

A disposable QEP copy completed `npm ci --ignore-scripts`, installing 256 packages from the unchanged lockfile. It then passed every command in the QEP CI workflow with the counts above. Package and lockfile digests were identical before and after validation. npm reported six moderate and one critical advisory during installation. The workflow does not run `npm audit`, and no package version or lockfile was changed in response. Hosted post-merge CI remains owner-managed.

The feature adds reporting-only suite lookup, offline CI verification, the CLU wrapper result variant, receipt-aware report selection and synthetic tests. Local runner, workspace and consumer execution policies retain their existing checks. Imports have their own private storage and use audited producer or verified wrapper exits. The tracked diff and new source files contain code, synthetic fixtures and documentation. Original evidence, receipts and report output are under ignored local storage.

## I. Post-merge owner commands

Run from the QEP repository at the merged revision. Confirm the private report has passed build, verification and reuse checks before approving deployment. The report verification and ID check gate promotion in the block below.

```bash
set -euo pipefail
npm run build
report_id=a8946c9f1d1252c5f6b9eb37357916a7c99731f24298e392bfbd8f62ae2ce398
selectors=(
  --run-id 80cc18a0-9718-45c0-9875-3266c42c3348
  --run-id 7d86c90e-c1d6-4a8a-b46f-ed867cd25ffd
  --run-id 01ca49e4-dc10-4317-8362-99ec59dcf372
  --run-id 396fb733-00b3-4680-9f8a-4681fa6fac29
  --run-id 5d72ecb1-6861-4e98-a7b7-9a3ae8e38072
  --run-id 2a01c39e-ce44-4174-91fd-a7cea149e39c
  --run-id 02d2094e-eb32-492d-8073-fbbf4d0fd15a
)
node dist/cli.js report verify "${selectors[@]}" |
  jq -e --arg id "$report_id" '.status == "verified" and .reportId == $id and .counts.passed == 763'
node dist/cli.js site plan "${selectors[@]}"
node dist/cli.js site promote "${selectors[@]}" --publish
node dist/cli.js site verify "${selectors[@]}"
node scripts/hosting-smoke.js --report-id "$report_id" "${selectors[@]}"
```
