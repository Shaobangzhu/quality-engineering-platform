// Entirely synthetic CI evidence. IDs select a reviewed profile, while case data,
// timestamps, API records and archived bytes are generated in the fixture.
import AdmZip from 'adm-zip';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { profiles } from '../../dist/ci-provenance.js';
import { sha256 } from '../../dist/result-contract-v1.js';

const at = '2026-01-01T00:00:00Z';
const encode = object => Buffer.from(JSON.stringify(object));
function xml(format, groups) {
  const total = groups.reduce((sum, [, , names]) => sum + names.length, 0);
  const node = format === 'node';
  const vitest = format === 'stories';
  const root = node ? '' : ' name="' + (vitest ? 'vitest tests' : '') + '" tests="' + total +
    '" failures="0" errors="0" time="1"' + (vitest ? '' : ' id="" skipped="0"');
  return '<testsuites' + root + '>' + groups.map(([file, host, names]) =>
    '<testsuite name="' + file + '" hostname="' + host + '" tests="' + names.length +
    '" skipped="0" failures="0" errors="0" time="1" ' + (node ? 'disabled="0"' : 'timestamp="' + at + '"') + '>' +
    names.map(name => '<testcase classname="' + file + '" name="' + name + '" time="0.1"/>').join('') +
    '</testsuite>').join('') + '</testsuites>';
}

function archiveMembers(suite) {
  if (suite === 'clu-stories') return [{ 'browser/stories/storybook/results.xml':
    xml('stories', [['src/ui/Example.stories.tsx', 'transient-host', ['Example']]]), 'check/components.log': 'private' }];
  if (suite === 'clu-visual') return [{ 'browser/visual/playwright/results.xml':
    xml('pw', ['desktop', 'mobile'].map(host => ['quality.spec.ts', host, ['Synthetic title']])), 'check/visual.log': 'private' }];
  const integration = suite === 'dgi-integration';
  const layer = integration ? 'backend' : 'e2e';
  const execution = integration ? 'integration' : 'chromium';
  const base = layer + '/' + execution + '/';
  const all = {};
  const files = {};
  const titles = integration ? ['parent', 'child'] : ['child'];
  for (const name of titles) {
    const uuid = sha256(name);
    const record = { uuid, historyId: sha256('logical:' + name), name, fullName: 'sample.spec.ts › ' + name,
      status: 'passed', steps: [], attachments: [], start: Date.parse(at), stop: Date.parse(at), stage: 'finished',
      labels: [{ name: 'layer', value: layer }, { name: 'execution', value: execution }] };
    const filename = uuid + '-result.json';
    all[base + filename] = encode(record);
    files[filename] = sha256(all[base + filename]);
  }
  const p = profiles[suite];
  all[base + 'dgi-manifest.json'] = encode({ schemaVersion: 1, commit: p.sha, branch: p.branch, ciRun: String(p.runId),
    runtime: 'v22.23.4', environment: 'github-actions', layer, execution, dataset: 'synthetic-only-v1',
    testExitCode: 0, counts: { passed: titles.length }, auditedAttachments: 0, omittedAttachments: 0, files });
  const diag = { 'reports/mongodb-readiness.log': 'private' };
  if (integration) {
    diag['reports/integration.log'] = 'private';
    diag['reports/backend-integration.xml'] = xml('node', [['parent', 'runner', ['child']]]);
  } else {
    diag['reports/e2e/junit.xml'] = xml('pw', [['sample.spec.ts', 'chromium', ['child']]]);
    const attempt = { status: 'passed', retry: 0, errors: [], attachments: [] };
    const test = { projectId: 'chromium', projectName: 'chromium', expectedStatus: 'passed', status: 'expected', results: [attempt] };
    const spec = { id: 'spec-1', title: 'child', file: 'sample.spec.ts', ok: true, tests: [test] };
    diag['reports/e2e/results.json'] = encode({ config: { projects: [{ name: 'chromium', repeatEach: 1 }] }, errors: [],
      stats: { expected: 1, skipped: 0, unexpected: 0, flaky: 0 }, suites: [{ file: spec.file, title: spec.file, specs: [spec] }] });
    for (const path of ['reports/e2e/execution.log', 'artifacts/allure-verification.json', 'reports/e2e/html/index.html',
      ...['076438b50be89f5aae9cdaa502acc011d90e7428', '554fa37ffdc4985788c8f769c597f0d4584d675d',
        '49e5df22df9e79ee6ce96a7b45fa338e73fbe66c'].map(id => 'reports/e2e/html/data/' + id + '.png')]) diag[path] = 'private';
  }
  return [all, diag];
}

export function syntheticBundle(suite, mutateMembers = () => {}) {
  const p = profiles[suite];
  const repo = { full_name: p.repository, id: p.repositoryId };
  const success = { status: 'completed', conclusion: 'success' };
  const run = { ...success, id: p.runId, run_attempt: 1, repository: repo, head_repository: repo, head_commit: { id: p.sha },
    head_sha: p.sha, head_branch: p.branch, event: 'push', name: p.workflow, path: '.github/workflows/ci.yml', workflow_id: p.workflowId };
  const api = 'https://api.github.com/repos/' + p.repository + '/actions/';
  const job = { ...success, run_id: p.runId, run_attempt: 1, head_sha: p.sha, head_branch: p.branch,
    workflow_name: p.workflow, run_url: api + 'runs/' + p.runId };
  const step = (name, number) => ({ ...success, name, number, started_at: at, completed_at: at });
  const jobs = [{ ...job, id: p.jobId, name: p.job, steps: p.steps.map((name, i) => step(name, p.step + i)) },
    { ...job, id: p.gateId, name: 'Quality gate', steps: [step(p.gateStep[1], p.gateStep[0])] }];
  const inputs = new Map([['run.json', encode(run)], ['jobs.json', encode({ total_count: jobs.length, jobs })]]);
  const archives = archiveMembers(suite);
  mutateMembers(archives);
  const artifacts = p.artifacts.map(([id, name], i) => {
    const zip = new AdmZip();
    for (const [path, bytes] of Object.entries(archives[i])) zip.addFile(path, Buffer.from(bytes));
    const buffer = zip.toBuffer();
    const artifact = { id, name, size_in_bytes: buffer.length, digest: 'sha256:' + sha256(buffer), url: api + 'artifacts/' + id,
      created_at: at, workflow_run: { id: p.runId, repository_id: repo.id, head_repository_id: repo.id, head_branch: p.branch, head_sha: p.sha } };
    inputs.set(id + '.json', encode(artifact));
    inputs.set(id + '.zip', buffer);
    return artifact;
  });
  inputs.set('artifacts.json', encode({ total_count: artifacts.length, artifacts }));
  return inputs;
}

export function writeBundle(root, suite, inputs) {
  const parent = join(root, '.local', 'fixture-' + suite);
  const folder = join(parent, profiles[suite].folder);
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  for (const [name, bytes] of inputs) writeFileSync(join(folder, name), bytes, { mode: 0o600 });
  return parent;
}
