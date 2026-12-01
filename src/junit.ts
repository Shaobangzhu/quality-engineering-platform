import { SaxesParser } from 'saxes';
import { limitsV1, type ResultContractV1 } from './result-contract-v1.js';

function check(condition: unknown, reason: string): asserts condition {
  if (!condition) throw new Error('Invalid JUnit: ' + reason);
}

type Counts = ResultContractV1['counts'];
const attributes = { tests: 'total', failures: 'failed', errors: 'broken', skipped: 'skipped' } as const;
const suiteAttrs = ['name', 'timestamp', 'hostname', 'time', ...Object.keys(attributes)];
const caseAttrs = ['name', 'classname', 'time'];
const outcomes = new Map<string, 'failed' | 'broken' | 'skipped'>([
  ['failure', 'failed'], ['error', 'broken'], ['skipped', 'skipped'],
]);

// Node emits direct testcase children with no aggregate attributes. Vitest
// emits suite aggregates. Count structural outcomes in both and reconcile
// every aggregate supplied by the reporter with its own subtree.
type Attributes = Record<string, string>;
type Visitor = (attrs: Attributes, status: 'passed' | 'failed' | 'broken' | 'skipped', suiteNames: string[], suite: Attributes) => void;

type CIProfile = { format: 'stories' | 'playwright' | 'node'; parentTest?(name: string): void };

function ciElement(profile: CIProfile, tag: string, attrs: Attributes, stack: readonly string[]) {
  const parent = stack.at(-1);
  const node = profile.format === 'node';
  const playwright = profile.format === 'playwright';
  let keys: string[];
  if (!parent && tag === 'testsuites') {
    keys = node ? [] : ['name', 'tests', 'failures', 'errors', 'time'];
    if (playwright) {
      keys.push('id', 'skipped');
      check(attrs.id === '' && attrs.name === '', 'Playwright root');
    } else if (!node) check(attrs.name === 'vitest tests', 'Vitest root');
  } else if (parent === 'testsuites' && tag === 'testsuite') {
    keys = [...Object.keys(attributes), 'hostname', 'name', 'time', node ? 'disabled' : 'timestamp'];
    check(!!attrs.name && !!attrs.hostname && (!node || attrs.disabled === '0'), 'CI suite');
    if (node) profile.parentTest?.(attrs.name);
  } else if ((parent === 'testsuite' || (node && parent === 'testsuites')) && tag === 'testcase') {
    keys = caseAttrs;
    check(!!attrs.name.trim() && !!attrs.classname.trim(), 'CI case');
  } else throw new Error('Unexpected CI JUnit structure.');
  check(keys.length === Object.keys(attrs).length && keys.every(key => Object.hasOwn(attrs, key)), 'CI attributes');
  if (attrs.time !== undefined) check(/^\d+(?:\.\d+)?$/.test(attrs.time) && Number.isFinite(Number(attrs.time)), 'CI duration');
}

export function parseJUnit(bytes: Buffer, visit?: Visitor, profile?: CIProfile): Counts {
  check(bytes.length > 0 && bytes.length <= 4 * 1024 * 1024, 'file size');
  let caseAttributes: Attributes = {};
  const parser = new SaxesParser();
  const counts: Counts = { total: 0, passed: 0, failed: 0, broken: 0, skipped: 0, unknown: 0 };
  const stack: string[] = [];
  const suites: { before: Counts; declared: Record<string, string> }[] = [];
  let outcome: 'passed' | 'failed' | 'broken' | 'skipped' = 'passed';
  let elements = 0;
  if (profile) {
    parser.on('text', text => check(!text.trim(), 'CI JUnit character data'));
    parser.on('cdata', () => check(false, 'CI JUnit CDATA'));
  }
  parser.on('doctype', () => check(false, 'JUnit doctype'));
  parser.on('processinginstruction', () => check(false, 'JUnit instruction'));
  parser.on('error', () => check(false, 'JUnit XML'));
  parser.on('opentag', ({ name, attributes: attrs }) => {
    const parent = stack.at(-1);
    check(++elements <= 100_000 && stack.length < 16, 'JUnit complexity');
    if (profile) ciElement(profile, name, attrs, stack);
    if (name === 'testsuites' || name === 'testsuite') {
      check(parent === undefined || (name === 'testsuite' && (parent === 'testsuite' || parent === 'testsuites')), 'JUnit suite');
      check(profile || Object.keys(attrs).every(key => suiteAttrs.includes(key)), 'JUnit suite attributes');
      if (visit && !(profile?.format === 'node' && name === 'testsuites')) check(Object.hasOwn(attrs, 'tests'), 'missing suite total');
      suites.push({ before: { ...counts }, declared: attrs });
    } else if (name === 'testcase') {
      check(parent === 'testsuite' || parent === 'testsuites', 'JUnit testcase');
      check(Object.keys(attrs).every(key => caseAttrs.includes(key)), 'JUnit case attributes');
      caseAttributes = attrs;
      outcome = 'passed';
    } else if (outcomes.has(name)) {
      check(parent === 'testcase' && (outcome === 'passed' || (visit && outcome === outcomes.get(name))), 'JUnit case outcome');
      check(Object.keys(attrs).every(key => key === 'message' || key === 'type'), 'JUnit outcome attributes');
      outcome = outcomes.get(name)!;
    } else if (visit && name === 'properties') {
      check(parent === 'testcase' && !Object.keys(attrs).length, 'JUnit properties');
    } else if (visit && name === 'property') {
      check(parent === 'properties' && Object.keys(attrs).every(key => key === 'name' || key === 'value'), 'JUnit property');
    } else {
      check(!Object.keys(attrs).length && (name === 'system-out' || name === 'system-err') && (parent === 'testcase' || parent === 'testsuite'), 'JUnit element');
    }
    stack.push(name);
  });
  parser.on('closetag', ({ name }) => {
    stack.pop();
    if (name === 'testcase') {
      check(++counts.total <= limitsV1.cases, 'JUnit case limit');
      counts[outcome]++;
      visit?.(caseAttributes, outcome, suites.map(suite => suite.declared.name ?? ''), suites.at(-1)!.declared);
    } else if (name === 'testsuites' || name === 'testsuite') {
      const { before, declared } = suites.pop()!;
      for (const [attr, key] of Object.entries(attributes)) {
        if (Object.hasOwn(declared, attr)) check(declared[attr] === String(counts[key] - before[key]), 'JUnit suite count');
      }
    }
  });
  // No text, CDATA, failure messages or stack traces enter the output.
  parser.write(new TextDecoder('utf-8', { fatal: true }).decode(bytes)).close();
  return counts;
}
