# CLU-to-DGI consumer gate owner runbook

Run the read-only checks from an ordinary Ubuntu terminal on the QEP host. Use the QEP development dependencies already installed, Node `22.23.4` from `.nvmrc`, npm `10.9.0` or later, and Git with `clone --revision`. If using nvm, run `cd /home/clu/projects/quality-engineering-platform && nvm use` first.

The INFRA-04.7.3C owner run and independent verification both passed. The recorded execution procedure below is retained for audit. Use the read-only protection checks to verify the accepted report and retained rollback release. [INFRA-04.7 acceptance](acceptance-04.7.md)

INFRA-04.7.3C used approved CLU commit `8bda12f627e6234ed122fef29b48bd5ee2e2706d`. The QEP implementation still pins `be48b7f51898f9108b608d03f13077d73a5ea0eb` for both consumer frontend phases. [DGI PR #25](https://github.com/Shaobangzhu/delivery-geo-intelligence/pull/25)

The independent consumer verifier accepts sealed evidence at the accepted INFRA-04.7 DGI revision and at the retained DGI revisions `2ef00a81e55e7d150770bfc81abffd96dffdc0b3` and `29deef59cd840e9bfc0fe98cf51dc72a5aa0b337`. Use the original expected commits and independently retained issuance digest to verify a historical evaluation. [INFRA-04.6 acceptance](acceptance-04.6.md)

The original CLU checkout had ignored `dist/` output during preparation. The gate rejects this during planning. The procedure checks both original repositories and creates a fresh local CLU checkout at the approved SHA with no pre-existing build output. The original CLU tree and its build output stay in place. If either original path, HEAD or Git status is unexpected, stop and reconcile the input with the owner review before trying again.

## Plan, verify, authorize and run

**Recorded INFRA-04.7.3C owner procedure.** New real DGI consumer execution at the superseded pin is on operational hold pending separate review, registration and validation of security-patched DGI main `6abac9135a7a164039b42bab501a048b10ec0a82`. Keep the historical example for audit and leave the CLI selectors in place until the reviewed maintenance task updates them. [Security maintenance follow-up](acceptance-04.7.md#n-security-maintenance-follow-up)

For future authorized work, verify the active report before and after execution, including after a failed or blocked gate. Use the exact reviewed QEP commit and owner-approved source checkouts with clean Git state, their approved origins and HEADs matching the full selected SHAs. Review the CLU manifest, lockfile, tests and build inputs. If DGI main has advanced, leave the original checkout at the owner-selected ref and obtain an approved exact source checkout for the reviewed revision. Keep the source identity checks and required QEP registration in force. A verified plan still requires separate owner `RUN` authorization.

The `RUN` prompt authorizes the displayed sequence and dependency installation after the plan has been checked. The gate runs CLU unit and package checks, followed by DGI baseline and candidate checks, in one evaluation. All three installs use `npm ci --ignore-scripts --include=dev` in private workspaces and can reach the npm registry. The DGI quality builds use `NODE_ENV=production`. The baseline tests check the published registry pin, and the candidate tests receive the verified archive's SHA-512 SRI after QEP verifies the installed package bytes.

```bash
bash <<'BASH'
set -euo pipefail
umask 077
cd /home/clu/projects/quality-engineering-platform

qep_baseline=05ae82e45bc8d1aabc93dcde2bcb7216bf5b123b
dgi_sha=be48b7f51898f9108b608d03f13077d73a5ea0eb
clu_sha=8bda12f627e6234ed122fef29b48bd5ee2e2706d
dgi_original=/home/clu/projects/delivery-geo-intelligence
clu_original=/home/clu/projects/react-clu-component-lib
clu_origin=https://github.com/Shaobangzhu/react-clu-component-lib.git

die() { printf '%s\n' "$*" >&2; exit 1; }
source_git() {
  GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 GIT_ATTR_NOSYSTEM=1 \
    git --no-optional-locks --no-lazy-fetch --no-replace-objects \
    -c core.hooksPath=/dev/null -c core.fsmonitor=false -c core.untrackedCache=false \
    -c core.excludesFile=/dev/null -c core.attributesFile=/dev/null "$@"
}

read -r -p 'Enter the reviewed merged QEP SHA (40 lowercase hex characters): ' qep_sha </dev/tty
[[ $qep_sha =~ ^[0-9a-f]{40}$ ]] || die 'Use the full reviewed QEP SHA.'
verify_qep_checkout() {
  local status
  [[ $(source_git rev-parse --verify 'HEAD^{commit}') == "$qep_sha" ]] || die 'Unexpected QEP HEAD.'
  source_git merge-base --is-ancestor "$qep_sha" refs/remotes/origin/main \
    || die 'Reviewed QEP commit is missing from origin/main. Refresh the remote reference and check the SHA.'
  source_git merge-base --is-ancestor "$qep_baseline" "$qep_sha" \
    || die 'Approved QEP baseline is missing.'
  status=$(source_git status --porcelain=v1 --untracked-files=all) || die 'Unable to inspect QEP checkout status.'
  [[ -z $status ]] || die 'QEP checkout has local changes.'
}
verify_qep_checkout
[[ $(uname -s) == Linux && -d /proc/self/fd && $(node --version) == "v$(<.nvmrc)" ]] \
  || die 'Use the QEP Node runtime on the Ubuntu host.'
node -e 'if (!require("semver").gte(process.argv[1], "10.9.0")) process.exit(1)' "$(npm --version)"
git_help=$(LC_ALL=C git clone -h 2>&1 || true)
[[ $git_help == *--revision* || $git_help == *'--[no-]revision'* ]] \
  || die 'Git must support clone --revision.'
npm run build
node --input-type=module - "$dgi_sha" <<'NODE'
import assert from 'node:assert/strict';
import { reviewedConsumerDgiSha } from './dist/suite-catalog.js';
assert.equal(reviewedConsumerDgiSha, process.argv[2]);
NODE

source_snapshot() {
  local repo=$1 expected_sha=$2 head ref status
  [[ $(source_git -C "$repo" rev-parse --show-toplevel) == "$repo" ]] \
    || die "Unexpected source root at $repo"
  head=$(source_git -C "$repo" rev-parse --verify 'HEAD^{commit}')
  [[ $head == "$expected_sha" ]] || die "Unexpected source HEAD at $repo"
  ref=$(source_git -C "$repo" rev-parse --symbolic-full-name HEAD)
  status=$(source_git -C "$repo" status --porcelain=v1 --untracked-files=all)
  [[ -z $status ]] || die "Source has tracked or unignored changes at $repo"
  printf 'root=%s\nref=%s\nhead=%s\nstatus=%s\n' "$repo" "$ref" "$head" "$status"
  sha256sum "$repo/.git/index"
}

mkdir -p -m 700 .local
evidence=$(mktemp -d "$PWD/.local/acceptance-04.6.5.XXXXXXXX")
printf 'Private owner evidence directory %s\n' "$evidence"
printf '%s\n' "$qep_sha" > "$evidence/qep-head.txt"
source_snapshot "$clu_original" "$clu_sha" > "$evidence/clu-original.before"
source_snapshot "$dgi_original" "$dgi_sha" > "$evidence/dgi-original.before"
node --input-type=module - "$clu_original" "$clu_sha" "$dgi_original" "$dgi_sha" <<'NODE'
import { checkCluOrigin } from './dist/clu-candidate.js';
import { checkDgiOrigin } from './dist/dgi-candidate.js';
import { inspectWorkspace } from './dist/workspace.js';
const [clu, cluSha, dgi, dgiSha] = process.argv.slice(2);
inspectWorkspace({ suite: 'clu-unit', source: clu, sha: cluSha }, 'consumer-gate');
inspectWorkspace({ suite: 'dgi-frontend-unit', source: dgi, sha: dgiSha }, 'consumer-gate');
checkCluOrigin(clu);
checkDgiOrigin(dgi);
NODE

# Prepare a clean source copy with a full local object database.
clu_source="$evidence/clu-source"
GIT_ALLOW_PROTOCOL=file source_git clone --template= --no-local --no-hardlinks --no-tags --no-checkout \
  --revision "$clu_sha" -- "$clu_original" "$clu_source"
source_git -C "$clu_source" config --local remote.origin.url "$clu_origin"
source_git -C "$clu_source" config --local --unset-all remote.origin.tagOpt '^--no-tags$'
source_git -C "$clu_source" checkout --detach "$clu_sha" --
source_snapshot "$clu_source" "$clu_sha" > "$evidence/clu-source.before"

selectors=(--clu-source "$clu_source" --clu-sha "$clu_sha"
           --dgi-source "$dgi_original" --dgi-sha "$dgi_sha")
node dist/cli.js consumer plan "${selectors[@]}" > "$evidence/plan.json"
node - "$evidence/plan.json" "$clu_source" "$clu_sha" "$dgi_original" "$dgi_sha" <<'NODE'
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const [planPath, cluPath, cluSha, dgiPath, dgiSha] = process.argv.slice(2);
const plan = JSON.parse(readFileSync(planPath, 'utf8'));
const install = ['ci', '--ignore-scripts', '--include=dev'];
const frontend = [install, ['run', 'typecheck', '-w', 'frontend'],
  ['run', 'build', '-w', 'frontend', '--', '--mode', 'quality'], ['run', 'test:frontend']];
assert.equal(plan.mode, 'plan');
assert.equal(plan.executable, 'npm');
assert.equal(plan.timeoutMs, 300000);
assert.deepEqual(plan.executionRequires, ['--execute', '--install-deps']);
assert.deepEqual(plan.sources, {
  clu: { repository: '@shaobangzhu/clu-ui', path: cluPath, sha: cluSha },
  dgi: { repository: 'delivery-geo-intelligence', path: dgiPath, sha: dgiSha },
});
assert.deepEqual(plan.stages, [
  { name: 'clu', commands: [['--version'], install, ['test', '--ignore-scripts'],
    ['run', 'build', '--ignore-scripts'],
    ['pack', '--ignore-scripts', '--json', '--pack-destination', '<private-pack-directory>']] },
  { name: 'baseline', dependency: 'published CLU from the original lockfile', commands: frontend },
  { name: 'candidate', dependency: 'exact archive from the CLU stage', commands: frontend },
  { name: 'compare' },
]);
NODE
sha256sum "$evidence/plan.json" > "$evidence/plan.sha256"
cat "$evidence/plan.json"
printf '\nTo authorize execution and dependency installation, type RUN %s %s\n' "$clu_sha" "$dgi_sha"
read -r approval </dev/tty
[[ $approval == "RUN $clu_sha $dgi_sha" ]] || die 'Execution was not authorized.'

compare_sources() {
  local check=$1 source
  source_snapshot "$clu_original" "$clu_sha" > "$evidence/clu-original.$check"
  source_snapshot "$dgi_original" "$dgi_sha" > "$evidence/dgi-original.$check"
  source_snapshot "$clu_source" "$clu_sha" > "$evidence/clu-source.$check"
  for source in clu-original dgi-original clu-source; do
    cmp "$evidence/$source.before" "$evidence/$source.$check"
  done
}

verify_qep_checkout
compare_sources pre-run
sha256sum -c "$evidence/plan.sha256"
node dist/cli.js consumer plan "${selectors[@]}" > "$evidence/plan.pre-run.json"
cmp "$evidence/plan.json" "$evidence/plan.pre-run.json"
run_status=0
node dist/cli.js consumer run --execute --install-deps "${selectors[@]}" \
  > "$evidence/run.stdout.json" 2> "$evidence/run.stderr.log" || run_status=$?
printf '%s\n' "$run_status" > "$evidence/run.exit"

# Compare the original repositories and the planned CLU input even on a gate failure.
compare_sources after
printf 'Source HEAD, reference, status and index match the pre-run snapshots.\n'

run_output="$evidence/run.stdout.json"
if (( run_status != 0 )); then run_output="$evidence/run.stderr.log"; fi
if ! issuance=$(node - "$run_output" <<'NODE'
const { readFileSync } = require('node:fs');
const { evaluationId, manifestSha256 } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(evaluationId) ||
    !/^[a-f0-9]{64}$/.test(manifestSha256)) process.exit(1);
console.log(evaluationId, manifestSha256);
NODE
); then
  die "No sealed evaluation was reported. Check run exit $run_status and logs in $evidence."
fi
printf '%s\n' "$issuance" > "$evidence/issuance.txt"
IFS=' ' read -r evaluation_id trusted_manifest_sha256 <<< "$issuance"
node dist/cli.js consumer verify --evaluation-id "$evaluation_id" --json \
  --clu-sha "$clu_sha" --dgi-sha "$dgi_sha" --manifest-sha256 "$trusted_manifest_sha256" \
  > "$evidence/verification.json"
node - "$evidence/verification.json" "$run_status" <<'NODE'
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const [path, exitCode] = process.argv.slice(2);
const { verified, manifestSha256, record } = JSON.parse(readFileSync(path, 'utf8'));
assert.equal(verified, true);
assert.equal(record.decision.cliExitCode, Number(exitCode));
const { clu, baseline, candidate } = record.phases;
console.log(JSON.stringify({
  evaluationId: record.evaluationId, manifestSha256, commits: record.commits,
  archive: record.archive, locks: record.locks, decision: record.decision,
  clu: { status: clu.status, observedPasses: clu.observedPasses },
  baseline: { status: baseline.status, published: baseline.published,
    counts: baseline.tests?.counts, casesSha256: baseline.tests?.casesSha256 },
  candidate: { status: candidate.status, installed: candidate.installed, exports: candidate.exports,
    counts: candidate.tests?.counts, casesSha256: candidate.tests?.casesSha256 },
}, null, 2));
if (record.decision.status !== 'PASS') process.exitCode = record.decision.cliExitCode || 1;
NODE
BASH
```

Retain `plan.json`, the execution exit and output, `issuance.txt`, the source comparisons and `verification.json` privately alongside the evaluation UUID. Preserve the issuance digest separately from the sealed evaluation for later verification. Review the record's steps for CLU unit, build and pack, and for both DGI typecheck, build and test phases. Compare the published registry resolution with the installed candidate file resolution, the archive SRI, the React version, the original and patched lockfile digests, the audited counts and the case hash.

## Read-only 04.7 active report and serving check

Run this check from the built, reviewed QEP checkout. Use the fixed Run IDs of the accepted INFRA-04.7 report regardless of which report was generated most recently. For a future authorized evaluation, retain the before and after outputs privately. The private report and history, the active release on disk, and both loopback HTTP responses must match the accepted baseline.

```bash
bash <<'BASH'
set -euo pipefail
cd /home/clu/projects/quality-engineering-platform
report_id=865501f01c5812ad9dbb8d1d6c57e5bb8f858e23c5f40eac2a5aaabe7954226f
previous_report_id=4a01f5da12c7404e80d4b1317eb312685e16f9cc85387f665d29828e264df6ee
html_sha=942a4b4827d246d391f76dd79085227fb71af7d24bd2e7c175e4e1abaf934d3d
runs=(--run-id 96219be8-f128-4507-a01e-58a5e75493a3
      --run-id 445b7c17-2e04-4145-9a06-ada9e6c9c5ab
      --run-id 01ca49e4-dc10-4317-8362-99ec59dcf372)
node dist/cli.js report verify "${runs[@]}" | node -e '
  const assert = require("node:assert/strict");
  const report = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
  assert.equal(report.status, "verified");
  assert.equal(report.reportId, process.argv[1]);
  assert.equal(report.counts.total, 511);
  assert.equal(report.counts.passed, 511);
  assert.deepEqual(report.history, { acceptedLaunches: 2, previousReportId: process.argv[2] });
  console.log("Accepted private report and history verified");
' "$report_id" "$previous_report_id"
node dist/cli.js site verify "${runs[@]}" | node -e '
  const assert = require("node:assert/strict");
  const site = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
  assert.equal(site.status, "verified");
  assert.equal(site.reportId, process.argv[1]);
  assert.equal(site.index.sha256, process.argv[2]);
  assert.equal(site.index.bytes, 3618422);
  console.log("Accepted Nginx release verified on disk");
' "$report_id" "$html_sha"
for route in / /index.html; do
  digest=$(curl --noproxy '*' --fail --silent --show-error --max-time 10 \
    "http://127.0.0.1:7300$route" | sha256sum)
  [[ ${digest%% *} == "$html_sha" ]]
  printf '%s %s\n' "$route" "$html_sha"
done
BASH
```

## Read-only 04.5 report and serving check

Use this read-only check for the historical 529-case report. It verifies the historical report and its history, then plans activation of the retained release using the historical Run IDs. The expected plan applies while the 511-case release is active. Use the [active protection check](#read-only-047-active-report-and-serving-check) to verify serving.

```bash
bash <<'BASH'
set -euo pipefail
cd /home/clu/projects/quality-engineering-platform
report_id=4a01f5da12c7404e80d4b1317eb312685e16f9cc85387f665d29828e264df6ee
html_sha=d54c2d237e6c121e364729ea1b941bdfe8e6d1a394e76c8a474c0706ae630ad6
runs=(--run-id af9dbaab-a9ba-40d3-b285-3762d8a2b558
      --run-id 4f258528-22f4-4b99-9f38-5c65d282da5b
      --run-id 01ca49e4-dc10-4317-8362-99ec59dcf372)
node dist/cli.js report verify "${runs[@]}" | node -e '
  const assert = require("node:assert/strict");
  const report = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
  assert.equal(report.status, "verified");
  assert.equal(report.reportId, process.argv[1]);
  assert.equal(report.counts.total, 529);
  assert.equal(report.counts.passed, 529);
  assert.deepEqual(report.history, { acceptedLaunches: 1, previousReportId: null });
  console.log("Accepted private report and history verified");
' "$report_id"
node dist/cli.js site plan "${runs[@]}" | node -e '
  const assert = require("node:assert/strict");
  const site = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
  assert.equal(site.status, "planned");
  assert.equal(site.operation, "activate");
  assert.equal(site.reportId, process.argv[1]);
  assert.equal(site.index.sha256, process.argv[2]);
  assert.equal(site.index.bytes, 3104756);
  console.log("Retained release is eligible for activation");
' "$report_id" "$html_sha"
BASH
```

## Acceptance status

| Status | Required evidence |
| --- | --- |
| Synthetic validation PASS | Build, typecheck, lint, standard QEP suite and the QEP-only consumer fixtures pass. |
| INFRA-04.7.3C real-source integration PASS | Evaluation `66ddb77d-837c-4d99-b974-25fc4fb028af` recorded run exit `0`, independent verifier exit `0`, `verified: true`, a `PASS` decision, all three passing phases, matching audited DGI cases and preserved source and hosting evidence. |

If a run produces valid evidence with `FAIL` or `BLOCKED`, keep the evaluation and record its decision and reason. Report any source or hosting discrepancy with the associated verification output. Stop on unsafe cleanup and retain the lock and scratch directory for inspection before retrying. [Evidence contract](infra-04.6.4-consumer-evidence.md) · [Acceptance preparation](acceptance-04.6.md)
