# Allure 3 runbook

Use the QEP checkout on ordinary Ubuntu with Linux procfs, `/usr/bin/flock`, Bash, `jq`, Node.js 22.23.4 and the QEP lockfile dependencies. If QEP dependencies need installation, run `npm ci --ignore-scripts` from the QEP root. Report commands use the existing `.local/runs` evidence and the pinned local Allure CLI. [Architecture and storage](allure3-architecture.md)

## 04.4.5 owner preflight and plan

Run these commands in a dedicated Bash session. Keep that session for the build after review. The CLI alias below uses the project's compiled `qe` entry point.

```bash
set -euo pipefail
umask 077
cd /home/clu/projects/quality-engineering-platform
test "$(git branch --show-current)" = test/infra-04.4.5-acceptance
test "$(node --version)" = v22.23.4
test -x /usr/bin/flock
command -v jq
npm run build

qe() { node ./dist/cli.js "$@"; }
runs=(
  af9dbaab-a9ba-40d3-b285-3762d8a2b558
  4f258528-22f4-4b99-9f38-5c65d282da5b
  01ca49e4-dc10-4317-8362-99ec59dcf372
)
selection=(--run-id "${runs[0]}" --run-id "${runs[1]}" --run-id "${runs[2]}")
expected_id=4a01f5da12c7404e80d4b1317eb312685e16f9cc85387f665d29828e264df6ee
expected_counts='{"total":529,"passed":529,"failed":0,"broken":0,"skipped":0,"unknown":0}'
audit=$(mktemp -d .local/acceptance-04.4.5.XXXXXX)
for run in "${runs[@]}"; do
  input=".local/runs/$run"
  sha256sum "$input/summary.json" "$input/results-v1/result-v1.json" \
    "$input/results-v1/manifest-v1.json" >> "$audit/inputs.sha256"
  qe results verify --run-id "$run" | tee "$audit/$run.verify.json"
done

report_inventory() {
  if [[ -d .local/reports ]]; then
    find .local/reports -mindepth 1 -maxdepth 2 -printf '%p\t%y\t%m\t%s\t%T@\n' | LC_ALL=C sort
  fi
}
for existing in .local/reports/*; do
  [[ ${existing##*/} =~ ^[a-f0-9]{64}$ && -f "$existing/report-manifest.json" ]] || continue
  sha256sum "$existing/report-manifest.json"
  if [[ -f "$existing/history.jsonl" ]]; then
    sha256sum "$existing/history.jsonl"
  fi
done > "$audit/prior-report-history.sha256"
report_inventory > "$audit/reports-before-plan.tsv"
qe report plan "${selection[@]}" | tee "$audit/plan.json"
jq -e --arg id "$expected_id" --argjson counts "$expected_counts" '
  .status == "planned" and .reportId == $id and .directory == (".local/reports/" + $id)
  and .generator == {name: "allure", version: "3.33.0"} and .counts == $counts
  and ([.runs[].counts.passed] | sort) == [83, 189, 257]
' "$audit/plan.json"
report_inventory > "$audit/reports-after-plan.tsv"
cmp "$audit/reports-before-plan.tsv" "$audit/reports-after-plan.tsv"
sha256sum -c "$audit/inputs.sha256"
```

Review the three source SHAs, UUIDs, Contract v1 hashes and status counts in the plan against the [preparation evidence](acceptance-04.4.md#d-three-verified-input-runs). `planned` is an eligibility and export check. The plan records the intended report directory.

## Owner build, verify and retry

After reviewing the plan, the owner runs this block in the same session. The first build normally returns `built`. If the target already exists and verifies, it returns `reused`. In that case, record the first invocation as reuse of the existing report.

```bash
report=$(jq -er '.directory' "$audit/plan.json")
qe report build "${selection[@]}" | tee "$audit/build.json"
jq -e --arg id "$expected_id" '
  .reportId == $id and (.status == "built" or .status == "reused")
' "$audit/build.json"
qe report verify "${selection[@]}" | tee "$audit/verify.json"
jq -e --arg id "$expected_id" --argjson counts "$expected_counts" '
  .status == "verified" and .reportId == $id and .counts == $counts
' "$audit/verify.json"

report_files=(history.jsonl index.html report-manifest.json summary.json test-results.json)
qep_report_files() {
  find "$report" -mindepth 1 -maxdepth 1 -printf '%f\t%y\t%m\t%s\n' | LC_ALL=C sort
}
qep_report_files > "$audit/report-files.tsv"
diff -u <(printf '%s\n' "${report_files[@]}") <(cut -f1 "$audit/report-files.tsv")
awk -F '\t' '$2 != "f" || $3 != "600" { exit 1 }' "$audit/report-files.tsv"
test "$(stat -c '%a' "$report")" = 700
test "$(wc -l < "$report/history.jsonl")" -eq 1
cp "$report/report-manifest.json" "$audit/report-manifest.json"
jq -e --arg id "$expected_id" --argjson counts "$expected_counts" '
  .schemaVersion == 2 and .reportId == $id and .counts == $counts
  and ([.files[].name] | sort) == ["history.jsonl", "index.html", "summary.json", "test-results.json"]
' "$audit/report-manifest.json"
(cd "$report" && jq -r '.files[] | "\(.sha256)  \(.name)"' report-manifest.json | sha256sum -c -)
while IFS=$'\t' read -r file bytes; do
  test "$(stat -c '%s' "$report/$file")" = "$bytes"
done < <(jq -r '.files[] | [.name, .bytes] | @tsv' "$audit/report-manifest.json")
(cd "$report" && sha256sum "${report_files[@]}") > "$audit/report.sha256"
report_inventory > "$audit/reports-after-build.tsv"

qe report build "${selection[@]}" | tee "$audit/repeat.json"
jq -e --arg id "$expected_id" '.status == "reused" and .reportId == $id' "$audit/repeat.json"
qe report verify "${selection[@]}" | tee "$audit/verify-after-repeat.json"
cmp "$audit/verify.json" "$audit/verify-after-repeat.json"
report_inventory > "$audit/reports-after-repeat.tsv"
cmp "$audit/reports-after-build.tsv" "$audit/reports-after-repeat.tsv"
(cd "$report" && sha256sum -c -) < "$audit/report.sha256"
if [[ -s "$audit/prior-report-history.sha256" ]]; then
  sha256sum -c "$audit/prior-report-history.sha256"
fi
sha256sum -c "$audit/inputs.sha256"
printf 'Private audit evidence at %s\n' "$audit"
```

The JSON `history` receipt records the publication sequence and predecessor. For the first schema-v2 launch, expect `acceptedLaunches: 1` and `previousReportId: null`. With accepted history already present, confirm the new receipt follows the previous one and that the earlier report inventory stays intact. Compare the post-build and post-repeat evidence to confirm reuse leaves history unchanged. Exit `1` means a selected run verified as unsuccessful. Exit `2` indicates invalid evidence, a report or history problem, or a build failure. Retain an error and its evidence if a command fails. [Recovery and storage limits](runbook.md#local-history-and-recovery)

## Independent acceptance review

Provide the reviewer access to the local report, the `audit` directory and the three retained QEP runs. Keep the files private. The review checks the following evidence.

1. Reverify the three Contract v1 pairs and reconcile the report manifest's sorted UUIDs, suite and repository identities, source SHAs, execution statuses, counts and input digests.
2. Confirm all 529 cases passed across Allure's summary, case index, and the rendered data embedded in `index.html`. Verify that the verified contracts contain 529 unique logical case IDs and 529 unique execution IDs. For each execution, derive its Allure result UUID using the first 16 bytes of SHA-256 over `qep-allure-execution-v1\0` followed by the execution ID, with UUID version 8 and variant bits set. Allure's case index uses the MD5 of the UUID string. Compare the entire index ID set and each embedded case's external ID, status and approved labels against the contracts.
3. Confirm the report has the five expected regular files. Check every manifested size and SHA-256, the single-file HTML format and the local content policy. Inspect the embedded case, global and history data for raw diagnostic payloads, including attachments, steps, errors, raw test names and original paths. QEP's approved case names use the first 12 hex digits of the case digest.
4. Confirm the original run checksums match the preflight and the 04.3 closure. Match the history line and its receipt to the accepted sequence and confirm that repeat generation returned `reused` with identical report bytes and directory inventory.

Open the private report's `index.html` locally to inspect the static viewer. [Acceptance checklist and readiness status](acceptance-04.4.md)

## 04.5.1 Static site promotion

The QEP operator must own an existing, dedicated deployment root at
`/home/clu/infra/qep-report-site`. The root must grant the owner read, write and
search access. The root and its ancestors must be real directories with trusted
ownership and no group or other write access. Start with an empty root or an
existing site layout. The CLI creates `releases` inside that root when needed.

Use the explicit Run IDs of a previously built report with accepted schema-v2
history. Repeat the selectors for each command.

```sh
qe site plan --run-id "$RUN_A" --run-id "$RUN_B"
qe site promote --run-id "$RUN_A" --run-id "$RUN_B" --publish
qe site verify --run-id "$RUN_A" --run-id "$RUN_B"
```

Plan revalidates the private report and indicates whether promotion would
`publish`, `activate` or `reuse` the release. Verify repeats source verification
and checks that `current` points to the selected release with the expected HTML
size and SHA-256. Both commands are read-only.

Promotion locks the deployment root, checks the staged HTML and installs a
complete `releases/<report-id>/index.html` before switching `current` by rename.
Each release contains one read-only HTML file. The publisher leaves existing
release directories and files untouched. To roll back, promote the earlier
report again with its original Run IDs and `--publish`.

The private `.local/site-receipts` directory records promotion authorizations,
including the previous target and the source manifest digest. An authorization
can survive an interruption before the switch. Use `site verify` to confirm the
active release. A terminated publisher releases its lock automatically. An
interruption can leave a private `.pending-*` directory. Later promotions can
proceed without using it. The loopback Nginx service reads the promoted report
through `current/`. [Hosting and owner validation](infra-04.5.2-report-hosting.md)

## Extended CI evidence and EXT.2 acceptance

The owner captures original artifact ZIP bytes and GitHub API response bodies before artifact expiry. Under a private bundle directory use one owner-only directory per repository, named `dgi` and `clu`. Save the run as `run.json`, its complete attempt-specific jobs list as `jobs.json`, and its complete artifact list as `artifacts.json`. Save each artifact detail as `<artifact-id>.json` and its original archive as `<artifact-id>.zip`. Use the GitHub Actions run, run-attempt jobs, run artifacts, artifact detail and archive endpoints for the same repository. Keep credentials and request headers out of the capture. Compare each original ZIP's SHA-256 to the artifact API digest before retention. Repacking a ZIP changes its identity.

| Suite | Reviewed push run, attempt 1 | Artifact IDs and names |
| --- | --- | --- |
| `dgi-integration` | DGI `46835425459` on `main` | `15582775135` allure-integration, `15581494945` integration |
| `dgi-e2e` | DGI `46835425459` on `main` | `15582182809` allure-e2e, `15582660587` e2e-chromium |
| `clu-stories` | CLU `45527591508` on `master` | `14982937262` clu-component-a11y |
| `clu-visual` | CLU `45527591508` on `master` | `14983666485` clu-visual-diffs |

DGI at `2dcfb67f4e6ba3fcd69d9137fdfa6e06e8fc5e26` runs `npm run test:backend:integration` and `npm run test:e2e` through blocking pipelines with `pipefail`. The reviewed `CI` workflow (`394385587`, `.github/workflows/ci.yml`) passed all 12 jobs on attempt 1. The importer verifies integration job `143302547161` step 8, Chromium E2E job `143303123513` step 10, and Quality gate job `143304271310` step 2. [DGI main push](https://github.com/Shaobangzhu/delivery-geo-intelligence/actions/runs/46835425459)

The DGI manifests record the actual test exit. Integration includes the API and database cases. Node JUnit represents executed parent tests as suites. QEP reconciles their names and the leaf testcase inventory with audited native identities. E2E requires agreement across Chromium JUnit, Playwright JSON and the audited Allure batch. Its reviewed PASS profile admits a single passed attempt per logical case. Counts come from verified case records.

CLU at `8bda12f627e6234ed122fef29b48bd5ee2e2706d` runs `node scripts/browser-container.mjs stories` or `visual` through `pipefail`. The reviewed workflow's blocking test step has no failure masking. The wrapper propagates Docker and inner script failures, including export failure after a successful test. The verified step conclusion establishes wrapper success. Storybook contributes one case per reported story testcase. The visual key includes the validated desktop or mobile project. Accessibility assertions, diagnostics, screenshots and retries add no extra cases.

The owner's retained API metadata is the trust anchor. QEP checks its consistency with pinned repository, commit, workflow, attempt, job, blocking step, gate and artifact identities. Digests bind the captured bytes within this boundary. Treat a bundle supplied by another party as untrusted. Only these reviewed runs are eligible. Other projects, failure/partial/flaky runs, coverage and security jobs remain with the producers. The import performs local reads and normalization. It uses the existing Linux storage facilities and bounded in-memory ZIP reads.

### Owner commands

Run this Bash block from the QEP root after setting `DGI_CI_BUNDLE` to the private capture directory and `DGI_BACKEND_RUN_ID` and `DGI_FRONTEND_RUN_ID` to the newly collected DGI unit UUIDs. The selection reuses the three retained CLU runs after verification. The plan compares actual normalized counts with the expected 781 passes before the build adds a local report history entry. Verification and repeat build use the same seven UUIDs. Keep the resulting candidate in private report storage through owner review.

```bash
set -euo pipefail
npm run build
qe=(node dist/cli.js)
ids=("$DGI_BACKEND_RUN_ID" "$DGI_FRONTEND_RUN_ID"
     01ca49e4-dc10-4317-8362-99ec59dcf372
     2a01c39e-ce44-4174-91fd-a7cea149e39c
     02d2094e-eb32-492d-8073-fbbf4d0fd15a)
for id in "${ids[@]}"; do
  "${qe[@]}" results verify --run-id "$id"
done

for suite in dgi-integration dgi-e2e; do
  received=$("${qe[@]}" results import-ci --suite "$suite" --bundle "$DGI_CI_BUNDLE")
  id=$(jq -er '.runId' <<<"$received")
  checked=$("${qe[@]}" results verify --run-id "$id")
  jq -en --argjson a "$received" --argjson b "$checked" '$a == $b' >/dev/null
  ids+=("$id")
  jq '{suiteId,runId,counts,receiptSha256}' <<<"$checked"
done

selectors=()
for id in "${ids[@]}"; do selectors+=(--run-id "$id"); done
plan=$("${qe[@]}" report plan "${selectors[@]}")
jq -e '
  .counts == {total:781,passed:781,failed:0,broken:0,skipped:0,unknown:0}
  and (.runs | length == 7)
  and ([.runs[] | {key:.suiteId,value:.counts.passed}] | from_entries) ==
    {"dgi-backend-unit":169,"dgi-frontend-unit":268,"clu-unit":83,
     "dgi-integration":60,"dgi-e2e":29,"clu-stories":166,"clu-visual":6}
' <<<"$plan" >/dev/null
"${qe[@]}" report build "${selectors[@]}"
verified=$("${qe[@]}" report verify "${selectors[@]}")
report_id=$(jq -er .reportId <<<"$plan")
jq -e --arg id "$report_id" \
  '.status == "verified" and .reportId == $id and .counts.passed == 781' <<<"$verified"
"${qe[@]}" report build "${selectors[@]}" |
  jq -e --arg id "$report_id" '.status == "reused" and .reportId == $id'
```

Retain the issuance digests and report ID with the owner's acceptance record. The earlier DGI captures `46585637594` and `46823313592` remain eligible only for verification by their issued UUIDs. Keep the original private ZIPs, metadata, normalized results, manifests and receipts at their issued paths. [763-case acceptance record](acceptance-extended-ci.md)

| Retained or active capture | Import directory |
| --- | --- |
| DGI `46585637594` and CLU `45527591508` | `.local/ci-imports/<suite>/<qep-uuid>/` |
| DGI `46823313592` and `46835425459` | `.local/ci-imports/<suite>-<github-run-id>/<qep-uuid>/` |

Verify the 763-case report `a8946c9f1d1252c5f6b9eb37357916a7c99731f24298e392bfbd8f62ae2ce398` and the 774-case report `ebe05259fa95dd9848fafb8e3bac5121907886866dc14a467db233b13f866b1c` with the seven UUIDs from each retained manifest. Record those manifests and the import receipt digests before and after the refresh.

Reimporting the same active capture reuses the UUID. Conflicting bytes for the same execution fail. Report verification reconstructs the evidence from this storage after the input bundle or GitHub artifacts expire. Back up the full import directory with its permissions and UUID to recover existing reports. Reimporting an active capture into empty storage issues a new UUID. If both the retained originals and backups are lost after expiry, the old launch lacks verifiable evidence. A new workflow run requires separate review.
