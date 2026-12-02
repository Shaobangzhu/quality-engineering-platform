import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { dirname } from 'node:path';
import test from 'node:test';
import AdmZip from 'adm-zip';
import { archive } from '../dist/ci-archive.js';
import { historicalDgiProfiles, profiles, provenance } from '../dist/ci-provenance.js';
import { normalize } from '../dist/ci-results.js';
import { parseResultV1, parseWrapperResult, sha256 } from '../dist/result-contract-v1.js';
import { runCli } from '../dist/run-cli.js';
import { importSuites } from '../dist/suite-catalog.js';
import { syntheticBundle } from './fixtures/ci-import.js';

const suite = 'clu-visual';
const id = randomUUID();

test('DGI verifies each CI capture only against its own exact registration', () => {
  const captures = [
    [46835425459, '2dcfb67f4e6ba3fcd69d9137fdfa6e06e8fc5e26'],
    [46823313592, '797f9f00fd31b88aba5415728123791045d528ec'],
    [46585637594, '6abac9135a7a164039b42bab501a048b10ec0a82'],
  ];
  for (const suite of ['dgi-integration', 'dgi-e2e']) {
    const registrations = [profiles[suite], ...Object.values(historicalDgiProfiles).map(group => group[suite])];
    for (const [githubRunId, sha] of captures) {
      const profile = historicalDgiProfiles[githubRunId]?.[suite] ?? profiles[suite];
      const inputs = syntheticBundle(suite, undefined, profile);
      const { ci, result } = normalize(suite, id, inputs, profile);
      assert.equal(ci.githubRunId, githubRunId);
      assert.equal(result.sourceCommit, sha);
      for (const other of registrations.filter(row => row !== profile)) {
        assert.throws(() => provenance(other, inputs), /workflow/);
      }
    }
  }
});

test('source, job, gate, step, attempt and artifact provenance fail closed', () => {
  for (const [file, change] of [
    ['run.json', r => { r.repository.full_name = 'other'; }],
    ['run.json', r => { r.head_sha = '0'.repeat(40); }],
    ['run.json', r => { r.run_attempt = 2; }],
    ['run.json', r => { r.id++; }],
    ['run.json', r => { r.event = 'pull_request'; }],
    ['jobs.json', j => { j.jobs[0].conclusion = 'cancelled'; }],
    ['jobs.json', j => { j.jobs[0].steps[0].conclusion = 'skipped'; }],
    ['jobs.json', j => { j.jobs[1].conclusion = 'failure'; }],
    ['jobs.json', j => { j.jobs[1].steps[0].conclusion = 'failure'; }],
    ['jobs.json', j => { j.jobs[0].run_attempt++; }],
    ['jobs.json', j => { j.jobs[0].steps.push(j.jobs[0].steps[0]); }],
    ['artifacts.json', a => { a.artifacts[0].name = 'wrong'; }],
    ['14983666485.json', a => { a.workflow_run.id++; }],
  ]) {
    const inputs = syntheticBundle(suite);
    const value = JSON.parse(inputs.get(file));
    change(value);
    inputs.set(file, Buffer.from(JSON.stringify(value)));
    assert.throws(() => normalize(suite, id, inputs), /Invalid CI evidence/);
  }
  const inputs = syntheticBundle(suite);
  inputs.get('14983666485.zip')[0] ^= 1;
  assert.throws(() => normalize(suite, id, inputs), /digest/);
});

test('only the verified CLU profile can use the wrapper variant, V1 retains its child exit requirement', () => {
  const { result } = normalize(suite, id, syntheticBundle(suite));
  assert.equal(result.counts.passed, 2);
  assert.throws(() => parseResultV1(Buffer.from(JSON.stringify(result))));
  for (const suiteId of ['clu-unit', 'dgi-e2e']) {
    assert.throws(() => parseWrapperResult(Buffer.from(JSON.stringify({ ...result, suiteId }))));
  }
  const { result: dgi } = normalize('dgi-integration', id, syntheticBundle('dgi-integration'));
  for (const childExitCode of [undefined, null]) {
    assert.throws(() => parseResultV1(Buffer.from(JSON.stringify({ ...dgi, childExitCode }))));
  }
});

test('CI XML rejects foreign grammar, empty, duplicate and contradictory case inventories', () => {
  const key = 'browser/visual/playwright/results.xml';
  for (const change of [
    s => '<!DOCTYPE testsuites SYSTEM "file:///unused">' + s,
    s => s.replace('hostname="mobile"', 'hostname="desktop"'),
    s => s.replace('tests="2"', 'tests="3"'),
    s => s.replace('errors="0"', 'errors="1"'),
    s => s.replace('<testcase ', '<testcase foreign="x" '),
    s => s.replace('quality.spec.ts', 'wrong.spec.ts'),
    s => s.slice(0, -2),
    () => '<testsuites/>',
  ]) {
    const inputs = syntheticBundle(suite, ([files]) => { files[key] = change(files[key]); });
    assert.throws(() => normalize(suite, id, inputs));
  }
  const inputs = syntheticBundle(suite, ([files]) => { delete files[key]; });
  assert.throws(() => normalize(suite, id, inputs), /inventory/);
});

test('DGI rejects mismatched digests, counts and non-results, ambiguous or flaky attempts', () => {
  const suite = 'dgi-e2e';
  for (const mutate of [
    ([files]) => { files['e2e/chromium/foreign-container.json'] = '{}'; },
    ([files]) => { files[Object.keys(files)[0]] = '{}'; },
    ([files]) => {
      const key = Object.keys(files).find(k => k.endsWith('manifest.json'));
      const m = JSON.parse(files[key]); m.counts.passed++; files[key] = JSON.stringify(m);
    },
    ([files]) => {
      const key = Object.keys(files).find(k => k.endsWith('manifest.json'));
      const m = JSON.parse(files[key]); m.testExitCode = 1; files[key] = JSON.stringify(m);
    },
    ...[
      j => { j.stats.flaky = 1; },
      j => { j.suites[0].specs.push(j.suites[0].specs[0]); },
      j => { j.suites[0].specs[0].tests[0].results.unshift({ retry: 0, status: 'failed', errors: [] }); },
      j => { j.suites[0].specs[0].tests[0].results[0].retry = 1; },
      j => { j.suites[0].specs[0].title = 'different logical case'; },
    ].map(change => ([, diag]) => {
      const key = 'reports/e2e/results.json'; const json = JSON.parse(diag[key]); change(json); diag[key] = JSON.stringify(json);
    }),
  ]) assert.throws(() => normalize(suite, id, syntheticBundle(suite, mutate)));
});

test('digest-consistent malformed records and duplicate native history identities fail verification', () => {
  for (const mutation of ['duplicate ID', 'malformed JSON', 'unfinished', 'wrong scope']) {
    const inputs = syntheticBundle('dgi-integration', ([files]) => {
      const names = Object.keys(files).filter(path => path.endsWith('-result.json'));
      const key = names[1];
      const record = JSON.parse(files[key]);
      if (mutation === 'duplicate ID') record.historyId = JSON.parse(files[names[0]]).historyId;
      if (mutation === 'unfinished') record.stage = 'running';
      if (mutation === 'wrong scope') record.labels[0].value = 'frontend';
      files[key] = mutation === 'malformed JSON' ? '{' : JSON.stringify(record);
      const manifestPath = 'backend/integration/dgi-manifest.json';
      const manifest = JSON.parse(files[manifestPath]);
      manifest.files[key.split('/').at(-1)] = sha256(files[key]);
      files[manifestPath] = JSON.stringify(manifest);
    });
    assert.throws(() => normalize('dgi-integration', id, inputs));
  }
});

test('ZIP bounds, unsafe names, symlink mode and duplicate members are rejected', () => {
  const make = (name, content) => {
    const zip = new AdmZip();
    zip.addFile(name, content);
    return zip;
  };
  for (const name of ['../x', '/abs']) {
    // Change only the fixture name; the ZIP writer normalizes names passed to addFile.
    const z = make('safe', Buffer.from('x'));
    const bytes = z.toBuffer();
    for (let i = bytes.indexOf('safe'); i >= 0; i = bytes.indexOf('safe', i + 4)) bytes.write(name, i);
    assert.throws(() => archive(bytes));
  }
  const z = make('safe', Buffer.from('a'));
  z.addFile('twin', Buffer.from('b'));
  const duplicate = z.toBuffer();
  for (let i = duplicate.indexOf('twin'); i >= 0; i = duplicate.indexOf('twin', i + 4)) duplicate.write('safe', i);
  assert.throws(() => archive(duplicate));
  const link = make('safe', Buffer.from('link'));
  link.getEntry('safe').attr = (0o120777 << 16) >>> 0;
  assert.throws(() => archive(link.toBuffer()));
  assert.throws(() => archive(make('large', Buffer.alloc(4 * 1024 * 1024 + 1)).toBuffer()));
});

test('import profiles are unavailable to all three local execution entry points', async () => {
  const safeSource = dirname(process.execPath);
  for (const suite of importSuites) {
    for (const command of ['plan', 'workspace', 'run']) {
      const response = await runCli([command, '--suite', suite, '--source', safeSource, '--sha', 'a'.repeat(40)]);
      assert.equal(response.exitCode, 2);
      assert.match(response.stderr, /suite/i);
    }
  }
});
