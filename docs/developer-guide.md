# QEP developer guide

[Documentation index](README.md) · [Portfolio overview](../README.md)

QEP is a local TypeScript CLI with a fixed suite catalog, source revision checks, disposable Git checkouts and retained evidence. Version 1 is the completed portfolio milestone. The private npm package remains version `0.1.0`; no npm release or semantic-version bump is implied.

## Prerequisites and local validation

Use Node.js `22.23.4` from [`.nvmrc`](../.nvmrc), npm `10.9.0` or later, and Linux with procfs for execution. Git must support `clone --revision` and `--no-lazy-fetch`. Report generation also requires Linux `/usr/bin/flock`.

```sh
nvm install
nvm use
npm ci --ignore-scripts
npm run build
npm run typecheck
npm run lint
npm test
git diff --check
node dist/cli.js help
```

[QEP CI](../.github/workflows/ci.yml) validates the QEP checkout with build, typecheck, lint, Contract v1 and adapter fixtures, standard tests, synthetic consumer fixtures and a standalone Allure generator fixture. These fixtures are separate from the real DGI and CLU evidence shown in the portfolio screenshot.

## CLI map

Commands below use the `qe` binary name; a source checkout can invoke `node dist/cli.js` instead. The [runbook](runbook.md) supplies the full selectors, reviewed revisions, installation flags and recovery procedures.

| Command | Purpose |
| --- | --- |
| `qe help`, `qe --version` | Show usage and package version. |
| `qe plan` | Validate a source and preview its catalog command and run paths. |
| `qe workspace` | Provision a detached checkout at a selected full SHA. |
| `qe run` | Plan by default; `--execute` starts a supported unit suite. |
| `qe candidate build`, `verify`, `inject` | Build and verify a private CLU archive; prepare or install it in a DGI consumer checkout. |
| `qe consumer plan`, `run`, `verify` | Preview, execute and independently verify a CLU-to-DGI baseline/candidate evaluation. |
| `qe adapt-dgi` | Verify a completed DGI unit run and print Contract v1 JSON. |
| `qe results collect`, `verify` | Normalize local evidence and verify its result/manifest pair. |
| `qe results import-ci` | Verify and retain an offline capture for a reporting-only CI suite. |
| `qe report plan`, `build`, `verify` | Select explicit Run IDs and produce or verify their private Allure 3 report. |
| `qe site plan`, `promote`, `verify` | Preview, publish and verify an immutable local report release. |

The three executable profiles are `dgi-backend-unit`, `dgi-frontend-unit` and `clu-unit`. The reporting-only profiles are `dgi-integration`, `dgi-e2e`, `clu-stories` and `clu-visual`. [Catalog](../src/suite-catalog.ts)

For a reviewed checkout, a read-only plan looks like:

```sh
node dist/cli.js plan --suite clu-unit --source "$SOURCE_PATH" --sha "$SOURCE_SHA" --json
```

Use the exact registered revision for each supported workload. A newer default-branch commit, including a documentation commit, does not automatically become an approved execution input. Historical evidence stays bound to its original source SHA. [Current source selectors](runbook.md#plan-provision-and-execute)

Reserved executions write `.local/runs/<runId>/summary.json`, including the suite, SHA, timing, status and child exit code. A passing result requires child exit zero and positive supported reporter evidence. The runner supervises process groups, timeouts and cleanup, and reserves one execution at a time.

## Standalone CLU candidate packages

The integrated [consumer workflow](consumer-gate-runbook.md) builds the package and evaluates both DGI phases. The lower-level candidate commands remain useful when preparing or inspecting a package separately.

After reviewing the exact CLU commit and its build/test inputs, select its clean checkout and full HEAD SHA:

```sh
node dist/cli.js candidate build --source "$CLU_SOURCE" --sha "$CLU_SHA"
node dist/cli.js candidate verify --sha "$CLU_SHA"
```

The build checks the approved origin and package identity, provisions a detached checkout under `.local/consumer-gate/<sha>/`, and installs locked dependencies with lifecycle hooks disabled. It explicitly runs the approved build and unit scripts. Positive passing unit evidence is required before `npm pack --ignore-scripts`. Successful cleanup retains `candidate.tgz` and `receipt.json`.

The receipt binds the producer SHA, package/version, exact npm version, reviewed commands, archive size, SHA-256 and SHA-512 SRI. Verification checks those bytes, the package contract and the member inventory. Archive checks cover ESM and declarations, the CSS export, reachable declarations, regular-file members, external React peers and credential-like content. A second build for an already reserved SHA fails; verification is the read-only reuse path. [Package and consumer architecture](consumer-gate-architecture.md)

To prepare an isolated DGI consumer, supply the reviewed DGI checkout and SHA, CLU producer SHA, and independently approved archive integrity:

```sh
node dist/cli.js candidate inject --source "$DGI_SOURCE" --sha "$DGI_SHA" \
  --candidate-sha "$CLU_SHA" --integrity "$CLU_INTEGRITY"
```

Each invocation creates detached baseline and candidate checkouts. The candidate stores the verified tarball and changes only the allowed frontend dependency and matching root lockfile records. Preparation returns `prepared`. An authorized `--install-deps` additionally runs `npm ci --ignore-scripts --include=dev`, validates installed bytes and package exports, and checks a shared compatible React installation before returning `installed-and-verified`. Injection alone does not run the DGI frontend comparison. [Sequential consumer evaluation](infra-04.6.3-consumer-gate.md)

## Reports and local hosting

Local unit results and reviewed offline CI imports converge on the same result contract. Use explicit QEP Run IDs with report planning, building and verification. A repeated selection verifies and reuses the existing report; a new report adds one accepted history launch. [Reporting commands and seven-suite capture](allure3-runbook.md)

Site promotion copies verified HTML into an immutable release and atomically switches the `current` symlink. A dedicated read-only Nginx container serves Ubuntu loopback port `7300`; remote viewing uses VS Code Remote-SSH forwarding. The portfolio provides a public screenshot and acceptance records, while the interactive report remains on the owner host. [Hosting and rollback](hosting-04.5-runbook.md)

## Execution boundary

Disposable checkouts separate ordinary test writes; they share the operator's OS permissions. Use reviewed owned code at approved revisions. Locked registry installs, disabled lifecycle hooks, fixed commands, sanitized child environments and evidence verification do not constitute OS-level sandboxing. [Security boundaries](security-boundaries.md)
