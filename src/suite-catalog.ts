type SuiteId = 'dgi-backend-unit' | 'dgi-frontend-unit' | 'clu-unit';

type SuiteCommand = Readonly<{
  executable: 'npm';
  args: readonly ['run', 'test:backend:unit' | 'test:frontend'] | readonly ['test'];
}>;

export type SuiteDefinition = Readonly<{
  id: SuiteId;
  repository: 'delivery-geo-intelligence' | '@shaobangzhu/clu-ui';
  command: SuiteCommand;
  requirements: Readonly<{ database: false; docker: false }>;
}>;

export const auditedCluSha = '8bda12f627e6234ed122fef29b48bd5ee2e2706d';
export const reviewedStandardDgiSha = '2dcfb67f4e6ba3fcd69d9137fdfa6e06e8fc5e26';
export const reviewedConsumerDgiSha = '6abac9135a7a164039b42bab501a048b10ec0a82';

export const historicalStandardDgiSha = '2ef00a81e55e7d150770bfc81abffd96dffdc0b3';
export const historicalInfra046DgiSha = '29deef59cd840e9bfc0fe98cf51dc72a5aa0b337';
export const historicalInfra047DgiSha = 'be48b7f51898f9108b608d03f13077d73a5ea0eb';
export const historicalInfra048DgiSha = '6abac9135a7a164039b42bab501a048b10ec0a82';
export const historicalAiV1DgiSha = '797f9f00fd31b88aba5415728123791045d528ec';
// Evidence only. Retain superseded revisions in the appropriate verifier's list.
export const reviewedStandardDgiShas: readonly string[] = Object.freeze([
  historicalStandardDgiSha, historicalInfra047DgiSha, historicalInfra048DgiSha, historicalAiV1DgiSha, reviewedStandardDgiSha,
]);
export const reviewedConsumerDgiShas: readonly string[] = Object.freeze([
  historicalStandardDgiSha, historicalInfra046DgiSha, historicalInfra047DgiSha, reviewedConsumerDgiSha,
]);

const requirements = Object.freeze({ database: false, docker: false } as const);

const catalog: readonly SuiteDefinition[] = Object.freeze([
  Object.freeze({
    id: 'dgi-backend-unit',
    repository: 'delivery-geo-intelligence',
    command: Object.freeze({ executable: 'npm', args: Object.freeze(['run', 'test:backend:unit'] as const) }),
    requirements,
  }),
  Object.freeze({
    id: 'dgi-frontend-unit',
    repository: 'delivery-geo-intelligence',
    command: Object.freeze({ executable: 'npm', args: Object.freeze(['run', 'test:frontend'] as const) }),
    requirements,
  }),
  Object.freeze({
    id: 'clu-unit',
    repository: '@shaobangzhu/clu-ui',
    command: Object.freeze({ executable: 'npm', args: Object.freeze(['test'] as const) }),
    requirements,
  }),
]);

export function findSuite(id: string): SuiteDefinition | undefined {
  return catalog.find((suite) => suite.id === id);
}

export const importSuites = ['dgi-integration', 'dgi-e2e', 'clu-stories', 'clu-visual'] as const;
export type ImportSuite = typeof importSuites[number];
export type ReportSuite = SuiteId | ImportSuite;

export function findReportSuite(id: string) {
  const imported = importSuites.find(suite => suite === id);
  return imported ? { id: imported, repository: imported.startsWith('dgi-') ?
    'delivery-geo-intelligence' : '@shaobangzhu/clu-ui' } : findSuite(id);
}
