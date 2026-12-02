import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { closeSync, constants, openSync, realpathSync, fsyncSync, fstatSync, lstatSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { archiveLimit } from './ci-archive.js';
import { historicalDgiProfiles, profiles, requireCI, type CiProfile, type InputFiles } from './ci-provenance.js';
import { normalize } from './ci-results.js';
import { createManifestV1, sha256, validRunId } from './result-contract-v1.js';
import { entries, fdPath, localRoot, requirePrivateDirectory, withLocalStorage, type LocalStorage } from './run-storage.js';
import { importSuites, type ImportSuite } from './suite-catalog.js';

const encode = (value: unknown) => Buffer.from(JSON.stringify(value) + '\n');
const exists = (parent: number, name: string) => !!lstatSync(join(fdPath(parent), name), { throwIfNoEntry: false });

function registration(suite: ImportSuite, profile: CiProfile) {
  // The first DGI imports were issued before DGI storage keys included the CI run ID.
  const key = profile.folder === 'dgi' && profile.runId !== 46585637594 ? `${suite}-${profile.runId}` : suite;
  return { suite, profile, key };
}

const activeRegistrations = importSuites.map(suite => registration(suite, profiles[suite]));
const historicalSuites = ['dgi-integration', 'dgi-e2e'] as const;
const registrations = [...activeRegistrations, ...Object.values(historicalDgiProfiles).flatMap(group =>
  historicalSuites.map(suite => registration(suite, group[suite])))];
type Registration = ReturnType<typeof registration>;

function readInputs(storage: LocalStorage, directory: number, profile: CiProfile) {
  const inputs: InputFiles = new Map();
  const names = ['run.json', 'jobs.json', 'artifacts.json',
    ...profile.artifacts.flatMap(([id]) => [id + '.json', id + '.zip'])];
  for (const name of names) inputs.set(name, storage.file(directory, name, name.endsWith('.zip') ? archiveLimit : 512 * 1024));
  return inputs;
}

function issuance({ suite, profile }: Registration, runId: string, inputs: InputFiles) {
  const { ci, result } = normalize(suite, runId, inputs, profile);
  const wrapper = 'exitEvidence' in result;
  const resultName = wrapper ? 'ci-wrapper-result-v1.json' : 'result-v1.json';
  const resultBytes = encode(result);
  const resultSha256 = sha256(resultBytes);
  const manifest = wrapper ? { schemaVersion: 1, suiteId: suite, runId, sourceCommit: result.sourceCommit,
    files: [{ name: resultName, bytes: resultBytes.length, sha256: resultSha256 }] } : createManifestV1(resultBytes);
  const manifestBytes = encode(manifest);
  const manifestSha256 = sha256(manifestBytes);
  const metadata = Object.fromEntries([...inputs].filter(([name]) => name.endsWith('.json')).map(([name, bytes]) => [name, sha256(bytes)]));
  const receipt = { schemaVersion: 1, runId, suiteId: suite, sourceCommit: result.sourceCommit, ...ci, metadata,
    exitEvidence: wrapper ? result.exitEvidence : { kind: 'audited-manifest-exit', testExitCode: result.childExitCode },
    manifestSha256, resultSha256 };
  const receiptBytes = encode(receipt);
  const retained = new Map(inputs);
  retained.set(resultName, resultBytes);
  retained.set('manifest-v1.json', manifestBytes);
  retained.set('ci-receipt-v1.json', receiptBytes);
  return { retained, evidence: { result, manifest, manifestSha256, receipt, receiptSha256: sha256(receiptBytes) } };
}

function localCollision(storage: LocalStorage, id: string) {
  requireCI(!exists(storage.local, 'runs') || !exists(storage.child(storage.local, 'runs', true), id), 'ambiguous UUID');
}

function verify(storage: LocalStorage, directory: number, registration: Registration, id: string, candidate?: InputFiles) {
  localCollision(storage, id);
  const before = fstatSync(directory, { bigint: true }).ctimeNs;
  const inputs = readInputs(storage, directory, registration.profile);
  if (candidate) {
    for (const [name, bytes] of inputs) requireCI(candidate.get(name)?.equals(bytes), 'conflicting import');
  }
  const { retained, evidence } = issuance(registration, id, inputs);
  requireCI(entries(directory, retained.size).size === retained.size, 'retained inventory');
  for (const [name, bytes] of retained) {
    if (!inputs.has(name)) requireCI(storage.file(directory, name, bytes.length).equals(bytes), 'retained evidence');
  }
  requireCI(fstatSync(directory, { bigint: true }).ctimeNs === before, 'changed import');
  return evidence;
}

export function verifiedImport(id: string) {
  validRunId(id);
  return withLocalStorage(storage => {
    if (!exists(storage.local, 'ci-imports')) return;
    const root = storage.child(storage.local, 'ci-imports', true);
    requirePrivateDirectory(root);
    let found: ReturnType<typeof verify> | undefined;
    for (const registration of registrations) {
      if (!exists(root, registration.key)) continue;
      storage.inspectChild(root, registration.key, profile => {
        if (!exists(profile, id)) return;
        requireCI(!found && entries(profile, 1).size === 1, 'ambiguous import');
        found = storage.inspectChild(profile, id, dir => verify(storage, dir, registration, id));
      });
    }
    return found;
  });
}

export function importCI(suiteName: string, bundlePath: string) {
  const registration = activeRegistrations.find(({ suite }) => suite === suiteName);
  requireCI(registration && bundlePath && !bundlePath.split('/').includes('..'), 'suite or bundle path');
  const { key, profile } = registration;
  mkdirSync(localRoot, { recursive: true, mode: 0o700 });
  return withLocalStorage(storage => {
    const path = resolve(bundlePath);
    const bundle = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_DIRECTORY);
    let inputs: InputFiles;
    try {
      requirePrivateDirectory(bundle);
      requireCI(realpathSync(fdPath(bundle)) === path && fstatSync(bundle).uid === process.getuid!(), 'bundle ownership or path');
      inputs = storage.inspectChild(bundle, profile.folder, dir => readInputs(storage, dir, profile));
    } finally { closeSync(bundle); }
    mkdirSync(join(fdPath(storage.local), 'ci-imports'), { recursive: true, mode: 0o700 });
    const root = storage.child(storage.local, 'ci-imports', true);
    requirePrivateDirectory(root);
    // Serialize UUID allocation and profile publication, including reimports.
    const lock = spawnSync('/usr/bin/flock', ['-w', '15', '3'], {
      stdio: ['ignore', 'ignore', 'ignore', root], timeout: 16_000,
    });
    requireCI(lock.status === 0, 'import lock');
    // Each profile admits exactly one repository/run/attempt/job. Publishing the
    // nonempty profile directory also commits the UUID and all bytes atomically.
    if (!exists(root, key)) {
      const id = randomUUID();
      localCollision(storage, id);
      requireCI(!verifiedImport(id), 'UUID collision');
      const { retained } = issuance(registration, id, inputs);
      const stage = mkdtempSync(join(fdPath(root), 'pending-'));
      try {
        const path = join(stage, id);
        mkdirSync(path, { mode: 0o700 });
        for (const [name, bytes] of retained) writeFileSync(join(path, name), bytes, { flag: 'wx', mode: 0o600, flush: true });
        const staged = storage.child(root, basename(stage), true);
        fsyncSync(storage.child(staged, id, true));
        fsyncSync(staged);
        renameSync(stage, join(fdPath(root), key));
        fsyncSync(root);
      } finally { rmSync(stage, { recursive: true, force: true }); }
    }
    return storage.inspectChild(root, key, directory => {
      const [id] = entries(directory, 1);
      validRunId(id);
      const evidence = storage.inspectChild(directory, id, dir => verify(storage, dir, registration, id, inputs));
      return { ...evidence.receipt, receiptSha256: evidence.receiptSha256, counts: evidence.result.counts };
    });
  });
}
