import { archive } from './ci-archive.js';
import { array, member, object, profiles, provenance, requireCI, type CiProfile, type InputFiles } from './ci-provenance.js';
import { readCase, readManifest } from './dgi-allure.js';
import { parseJUnit } from './junit.js';
import { createCaseId, createExecutionId, deriveCounts, parseResultV1, parseWrapperResult, sha256,
  type CaseRecordV1 } from './result-contract-v1.js';
import { parseStrictJson } from './strict-json.js';
import type { ImportSuite } from './suite-catalog.js';

const encode = (value: unknown) => Buffer.from(JSON.stringify(value) + '\n');

function inventory(files: InputFiles, names: string[]) {
  requireCI(files.size === names.length && names.every(name => files.has(name)), 'archive inventory');
}

function cluCases(suite: ImportSuite, runId: string, files: InputFiles) {
  const visual = suite === 'clu-visual';
  const path = visual ? 'browser/visual/playwright/results.xml' : 'browser/stories/storybook/results.xml';
  inventory(files, [path, visual ? 'check/visual.log' : 'check/components.log']);
  const cases: CaseRecordV1[] = [];
  const projects = new Map<string, Set<string>>();
  parseJUnit(member(files, path), (attrs, status, _, parent) => {
    requireCI(attrs.classname === parent.name && status === 'passed', 'CLU case');
    const project = visual ? parent.hostname : 'storybook';
    requireCI(visual ? parent.name === 'quality.spec.ts' && ['desktop', 'mobile'].includes(project) :
      /^src\/(?:[A-Za-z0-9_-]+\/)+[A-Za-z0-9_-]+\.stories\.tsx$/.test(parent.name), 'CLU project');
    const titles = projects.get(project) ?? new Set<string>();
    titles.add(attrs.name);
    projects.set(project, titles);
    const caseId = createCaseId(suite, JSON.stringify([project, attrs.classname, attrs.name]));
    cases.push({ caseId, executionId: createExecutionId(runId, caseId), status });
  }, { format: visual ? 'playwright' : 'stories' });
  if (visual) {
    const desktop = projects.get('desktop');
    const mobile = projects.get('mobile');
    requireCI(desktop && mobile && desktop.size === mobile.size && [...desktop].every(name => mobile.has(name)), 'project coverage');
  }
  return cases;
}

function compareNames(actual: string[], expected: string[]) {
  requireCI(new Set(actual).size === actual.length && actual.length === expected.length &&
    actual.sort().every((name, i) => name === expected[i]), 'logical inventory');
}

function verifyPlaywright(bytes: Buffer, expected: string[]) {
  const json = object(parseStrictJson(bytes, 4 * 1024 * 1024, 24, 512));
  const projects = array(object(json.config).projects);
  requireCI(projects.length === 1 && object(projects[0]).name === 'chromium' &&
    object(projects[0]).repeatEach === 1 && array(json.errors).length === 0, 'Playwright project');
  const stats = object(json.stats);
  requireCI(stats.expected === expected.length && stats.skipped === 0 && stats.flaky === 0 && stats.unexpected === 0, 'Playwright stats');
  let omittedAttachments = 0;
  const ids = new Set<string>();
  const names: string[] = [];
  for (const group of array(json.suites).map(object)) {
    requireCI(group.suites === undefined && group.title === group.file, 'Playwright group');
    for (const spec of array(group.specs).map(object)) {
      const tests = array(spec.tests);
      requireCI(spec.ok === true && spec.file === group.file && typeof spec.title === 'string' &&
        typeof spec.id === 'string' && spec.id.length && !ids.has(spec.id) && tests.length === 1, 'Playwright spec');
      ids.add(spec.id);
      const test = object(tests[0]);
      const attempts = array(test.results);
      requireCI(test.projectId === 'chromium' && test.projectName === 'chromium' && test.expectedStatus === 'passed' &&
        test.status === 'expected' && attempts.length === 1, 'Playwright outcome');
      const attempt = object(attempts[0]);
      requireCI(attempt.retry === 0 && attempt.status === 'passed' && array(attempt.errors).length === 0 &&
        attempt.error === undefined, 'Playwright attempt');
      omittedAttachments += array(attempt.attachments).length;
      names.push(spec.file + ' › ' + spec.title);
    }
  }
  compareNames(names, expected);
  return omittedAttachments;
}

const e2eFiles = ['reports/e2e/junit.xml', 'reports/e2e/results.json', 'reports/e2e/execution.log',
  'reports/mongodb-readiness.log', 'artifacts/allure-verification.json', 'reports/e2e/html/index.html',
  ...['076438b50be89f5aae9cdaa502acc011d90e7428', '554fa37ffdc4985788c8f769c597f0d4584d675d',
    '49e5df22df9e79ee6ce96a7b45fa338e73fbe66c'].map(hash => 'reports/e2e/html/data/' + hash + '.png')];

function dgiResult(suiteId: ImportSuite, runId: string, commitSha: string, files: InputFiles, diag: InputFiles,
  ci: ReturnType<typeof provenance>) {
  const integration = suiteId === 'dgi-integration';
  const layer = integration ? 'backend' : 'e2e';
  const execution = integration ? 'integration' : 'chromium';
  const base = layer + '/' + execution + '/';
  const xml = integration ? 'reports/backend-integration.xml' : 'reports/e2e/junit.xml';
  inventory(diag, integration ? [xml, 'reports/integration.log', 'reports/mongodb-readiness.log'] : e2eFiles);
  const names = new Set([...files.keys()].map(path => {
    requireCI(path.startsWith(base), 'Allure scope');
    return path.slice(base.length);
  }));
  requireCI(names.delete('dgi-manifest.json'), 'manifest');
  const run = { suiteId, runId, layer, execution, commitSha, exitCode: 0,
    start: ci.start, stop: ci.stop, runtimeVersion: 'v22.23.4', ci: { run: String(ci.githubRunId), branch: ci.branch } };
  const manifest = readManifest(member(files, base + 'dgi-manifest.json'), run, names);
  const cases: CaseRecordV1[] = [];
  const native: string[] = [];
  for (const [name, digest] of manifest.digests) {
    const bytes = member(files, base + name);
    requireCI(sha256(bytes) === digest, 'result digest');
    const record = readCase(bytes, name, run);
    requireCI(record.status === 'passed', 'Allure outcome');
    native.push(integration ? record.nativeName : record.fullName);
    cases.push({ caseId: record.caseId, executionId: record.executionId, status: record.status });
  }
  native.sort();
  const corroborated: string[] = [];
  parseJUnit(member(diag, xml), (attrs, status, _, parent) => {
    requireCI(status === 'passed' && (integration || (parent.hostname === 'chromium' && attrs.classname === parent.name)), 'JUnit case');
    corroborated.push(integration ? attrs.name : attrs.classname + ' › ' + attrs.name);
  }, { format: integration ? 'node' : 'playwright', parentTest: name => corroborated.push(name) });
  compareNames(corroborated, native);
  const omitted = integration ? 0 : verifyPlaywright(member(diag, 'reports/e2e/results.json'), native);
  requireCI(manifest.omittedAttachments === omitted, 'omitted attachment inventory');
  cases.sort((a, b) => a.caseId.localeCompare(b.caseId));
  const counts = deriveCounts(cases);
  for (const [status, count] of Object.entries(counts)) {
    if (status !== 'total') requireCI((manifest.counts[status] ?? 0) === count, 'declared Allure count');
  }
  return parseResultV1(encode({ schemaVersion: 1, runId, suiteId, sourceCommit: run.commitSha,
    executionStatus: 'PASS', collectionState: 'COMPLETE', childExitCode: manifest.exitCode, cases, counts }));
}

export function normalize(suiteId: ImportSuite, runId: string, inputs: InputFiles, profile: CiProfile = profiles[suiteId]) {
  const ci = provenance(profile, inputs);
  const archives = ci.archives.map(a => archive(member(inputs, a.id + '.zip')));
  const sourceCommit = profile.sha;
  if (profile.folder === 'dgi') return { ci, result: dgiResult(suiteId, runId, sourceCommit, archives[0], archives[1], ci) };
  const cases = cluCases(suiteId, runId, archives[0]).sort((a, b) => a.caseId.localeCompare(b.caseId));
  return { ci, result: parseWrapperResult(encode({ schemaVersion: 1, runId, suiteId, sourceCommit,
    executionStatus: 'PASS', collectionState: 'COMPLETE', exitEvidence: { kind: 'verified-ci-wrapper-step' },
    cases, counts: deriveCounts(cases) })) };
}
