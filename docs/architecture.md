# Architecture

QEP is a local Node.js and TypeScript CLI. Its catalog maps suite IDs to source package identities, fixed npm arguments and workload requirements.

| Suite | Source package identity | Catalog command |
| --- | --- | --- |
| `dgi-backend-unit` | `delivery-geo-intelligence` | `npm run test:backend:unit` |
| `dgi-frontend-unit` | `delivery-geo-intelligence` | `npm run test:frontend` |
| `clu-unit` | `@shaobangzhu/clu-ui` | `npm test` |

1. `plan` and default `run` check the source repository root, full HEAD SHA, clean index and working tree, package name, script and runtime compatibility. The plan exposes the executable and arguments separately and uses a run ID placeholder for local paths. Script and install eligibility are checked during execution.
2. `workspace` validates the pinned tree and provisions `.local/runs/<runId>/workspace/` from an exact, depth-one local Git transfer. QEP uses a detached HEAD, removes the workspace remote and rechecks provenance and source state.
3. `run --execute` acquires a lock for the QEP installation and provisions a new checkout. It checks the suite script, optionally installs dependencies and rechecks the snapshot before spawning the catalog command. The Linux runner uses a process group for cancellation, timeouts and descendant cleanup.
4. Reserved executions write `summary.json` beside the workspace. Run Summary v0 reports suite, package identity, SHA, runtime, timing, terminal phase, status, child exit code and failure category. Output is consumed in memory. A pass requires a zero child exit and positive aggregate evidence from Node TAP, Jest, Vitest or the audited DGI backend's Node spec reporter.
5. After execution, `adapt-dgi --run-id` verifies the selected DGI run's summary, manifest, audited records and optional JUnit counts. It prints a single [Contract v1](result-contract-v1.md) result.
6. `results collect` normalizes supported DGI and CLU local evidence and writes a result/manifest pair; `results verify` reconstructs and verifies it. `results import-ci` retains verified owner-captured evidence for `dgi-integration`, `dgi-e2e`, `clu-stories` and `clu-visual`. Those four suites execute in their source repositories' CI workflows.
7. `report plan`, `report build` and `report verify` operate on explicitly selected Run IDs. The [Allure 3 pipeline](allure3-architecture.md) reconciles cases and counts, preserves accepted history and produces a private static report.
8. `site promote --publish` promotes a verified report as an immutable local release. A separate [read-only Nginx container](infra-04.5.2-report-hosting.md) serves the selected HTML over loopback; Remote-SSH forwarding provides remote viewing.

The [consumer gate](consumer-gate-architecture.md) builds a reviewed CLU package and compares it with the published dependency in two DGI workspaces at the same source revision. Its frontend compatibility evidence is separate from the report's selected suite results.

The QEP workflow runs build, typecheck, lint, adapter and contract fixtures, standard tests, synthetic consumer fixtures and an Allure generator fixture on Ubuntu. Real-source acceptance is recorded separately. [Version 1 evidence and seven-suite report](portfolio-evidence.md) · [Acceptance history](README.md#acceptance-history)
