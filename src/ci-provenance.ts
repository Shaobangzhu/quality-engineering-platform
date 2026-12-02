import { isDeepStrictEqual } from 'node:util';
import { isRecord } from './metadata.js';
import { sha256 } from './result-contract-v1.js';
import { parseStrictJson } from './strict-json.js';
import { historicalAiV1DgiSha, historicalInfra048DgiSha, reviewedStandardDgiSha, type ImportSuite } from './suite-catalog.js';

export function requireCI(condition: unknown, field: string): asserts condition {
  if (!condition) throw new Error('Invalid CI evidence: ' + field);
}

export function object(value: unknown) {
  requireCI(isRecord(value), 'object');
  return value;
}

export function array(value: unknown) {
  requireCI(Array.isArray(value), 'array');
  return value;
}

export type InputFiles = Map<string, Buffer>;
export function member(files: InputFiles, name: string) {
  const bytes = files.get(name);
  requireCI(bytes, 'missing file');
  return bytes;
}

function metadata(files: InputFiles, name: string) {
  return object(parseStrictJson(member(files, name), 512 * 1024, 16, 512));
}

const dgi = { folder: 'dgi', repository: 'Shaobangzhu/delivery-geo-intelligence', repositoryId: 1382193962,
  branch: 'main', workflowId: 394385587, workflow: 'CI', gateStep: [2, 'Require every blocking stage'] } as const;
const currentDgi = { ...dgi, sha: reviewedStandardDgiSha, runId: 46835425459, gateId: 143304271310 } as const;
const aiV1Dgi = { ...dgi, sha: historicalAiV1DgiSha, runId: 46823313592,
  gateId: 143264601834 } as const;
const infra048Dgi = { ...dgi, sha: historicalInfra048DgiSha, runId: 46585637594, gateId: 142432243435 } as const;
const integration = { job: 'MongoDB integration tests', step: 8,
  steps: ['Run blocking integration checks', 'Verify JUnit evidence', 'Upload synthetic diagnostics', 'Upload audited Allure results'] } as const;
const e2e = { job: 'E2E smoke (Chromium)', step: 10,
  steps: ['Run blocking E2E smoke tests', 'Verify JUnit evidence', 'Upload synthetic E2E diagnostics', 'Upload audited Allure results'] } as const;
const clu = { folder: 'clu', repository: 'Shaobangzhu/react-clu-component-lib', repositoryId: 908494056,
  sha: '8bda12f627e6234ed122fef29b48bd5ee2e2706d', branch: 'master', workflowId: 412394651, workflow: 'CLU CI', runId: 45527591508,
  gateId: 138915258844, gateStep: [4, 'Require every mandatory stage, including blocked/cancelled results'] } as const;
const cluUploads = ['Run node scripts/prepare-artifacts.mjs', 'Run actions/upload-artifact@ea165f8d65b6e75b540449e92b4886f43607fa02'];
// Source SHA + workflow path pin the reviewed commands and failure propagation.
export const profiles = {
  'dgi-integration': { ...currentDgi, ...integration, jobId: 143302547161,
    artifacts: [[15582775135, 'allure-integration'], [15581494945, 'integration']] },
  'dgi-e2e': { ...currentDgi, ...e2e, jobId: 143303123513,
    artifacts: [[15582182809, 'allure-e2e'], [15582660587, 'e2e-chromium']] },
  'clu-stories': { ...clu, jobId: 138914664730, job: 'Component interactions and a11y', step: 4,
    steps: ['Run pinned browser component suite', ...cluUploads], artifacts: [[14982937262, 'clu-component-a11y']] },
  'clu-visual': { ...clu, jobId: 138914664548, job: 'Chromium visual and keyboard', step: 4,
    steps: ['Compare reviewed goldens (never update)', ...cluUploads], artifacts: [[14983666485, 'clu-visual-diffs']] },
} as const satisfies Record<ImportSuite, unknown>;

// Previously issued UUIDs must still verify against the original capture.
export const historicalDgiProfiles = {
  [infra048Dgi.runId]: {
    'dgi-integration': { ...infra048Dgi, ...integration, jobId: 142430737087,
      artifacts: [[15456553834, 'allure-integration'], [15456404233, 'integration']] },
    'dgi-e2e': { ...infra048Dgi, ...e2e, jobId: 142431359082,
      artifacts: [[15456738909, 'allure-e2e'], [15457212922, 'e2e-chromium']] },
  },
  [aiV1Dgi.runId]: {
    'dgi-integration': { ...aiV1Dgi, ...integration, jobId: 143262113598,
      artifacts: [[15576971078, 'allure-integration'], [15576862363, 'integration']] },
    'dgi-e2e': { ...aiV1Dgi, ...e2e, jobId: 143262474443,
      artifacts: [[15577301348, 'allure-e2e'], [15577141575, 'e2e-chromium']] },
  },
} as const;

type HistoricalDgiProfiles = typeof historicalDgiProfiles[keyof typeof historicalDgiProfiles];
export type CiProfile = typeof profiles[ImportSuite] | HistoricalDgiProfiles[keyof HistoricalDgiProfiles];

function unique(records: unknown[], id: number, name: string, idKey = 'id') {
  const matches = records.map(object).filter(row => row[idKey] === id || row.name === name);
  requireCI(matches.length === 1 && matches[0][idKey] === id && matches[0].name === name, 'identity');
  return matches[0];
}

function successful(row: Record<string, unknown>) {
  requireCI(row.status === 'completed' && row.conclusion === 'success', 'required CI outcome');
}

export function provenance(p: CiProfile, files: InputFiles) {
  const r = metadata(files, 'run.json');
  const path = '.github/workflows/ci.yml';
  const api = 'https://api.github.com/repos/' + p.repository;
  for (const repo of [object(r.repository), object(r.head_repository)]) {
    requireCI(repo.full_name === p.repository && repo.id === p.repositoryId, 'repository');
  }
  requireCI(r.id === p.runId && r.head_sha === p.sha && object(r.head_commit).id === p.sha &&
    r.run_attempt === 1 && r.event === 'push' && r.head_branch === p.branch &&
    r.path === path && r.name === p.workflow && r.workflow_id === p.workflowId, 'workflow');
  successful(r);
  const jobIndex = metadata(files, 'jobs.json');
  const jobs = array(jobIndex.jobs);
  requireCI(jobs.length === jobIndex.total_count, 'job list');
  function job(id: number, name: string) {
    const row = unique(jobs, id, name);
    requireCI(row.run_id === p.runId && row.run_attempt === 1 && row.head_branch === p.branch &&
      row.head_sha === p.sha && row.workflow_name === p.workflow && row.run_url === api + '/actions/runs/' + p.runId, 'job');
    successful(row);
    return row;
  }
  const producer = job(p.jobId, p.job);
  const gate = job(p.gateId, 'Quality gate');
  successful(unique(array(gate.steps), p.gateStep[0], p.gateStep[1], 'number'));
  const steps = p.steps.map((name, i) => {
    const row = unique(array(producer.steps), p.step + i, name, 'number');
    successful(row);
    return row;
  });
  const start = Date.parse(String(steps[0].started_at));
  // GitHub timestamps have second resolution.
  const stop = Date.parse(String(steps[0].completed_at)) + 999;
  requireCI(Number.isFinite(start) && stop >= start, 'test interval');
  const index = metadata(files, 'artifacts.json');
  const artifacts = array(index.artifacts);
  requireCI(index.total_count === artifacts.length, 'artifact list');
  const archives = p.artifacts.map(([id, name], index) => {
    const a = metadata(files, id + '.json');
    const association = object(a.workflow_run);
    const zip = member(files, id + '.zip');
    const digest = sha256(zip);
    const upload = steps[steps.length - 1 - index];
    const created = Date.parse(String(a.created_at));
    requireCI(created >= Date.parse(String(upload.started_at)) && created <= Date.parse(String(upload.completed_at)) + 999,
      'artifact upload interval');
    requireCI(isDeepStrictEqual(unique(artifacts, id, name), a) && a.url === api + '/actions/artifacts/' + id &&
      association.id === p.runId && association.head_sha === p.sha && association.head_branch === p.branch &&
      association.repository_id === p.repositoryId && association.head_repository_id === p.repositoryId &&
      a.size_in_bytes === zip.length && a.digest === 'sha256:' + digest, 'artifact association or digest');
    return { id, name, sha256: digest };
  });
  return { start, stop, archives, repository: p.repository, repositoryId: p.repositoryId, workflowId: p.workflowId,
    workflowPath: path, event: 'push', branch: p.branch, githubRunId: p.runId, attempt: 1, jobId: p.jobId,
    testStep: p.step, gateId: p.gateId };
}
