# QEP engineering documentation

[Portfolio overview](../README.md) · [Version 1 report evidence](portfolio-evidence.md)

## Build and operate

| Document | Contents |
| --- | --- |
| [Developer guide](developer-guide.md) | Prerequisites, validation, command overview and standalone CLU candidates |
| [Runner runbook](runbook.md) | Approved source revisions, execution, result verification and recovery |
| [Consumer gate runbook](consumer-gate-runbook.md) | CLU producer, DGI baseline/candidate evaluation and independent verification |
| [Allure 3 runbook](allure3-runbook.md) | Local evidence, CI imports, report selection, generation, verification and promotion |
| [Hosting runbook](hosting-04.5-runbook.md) | Loopback Nginx acceptance, Remote-SSH access and rollback |

## Design and contracts

| Document | Contents |
| --- | --- |
| [Architecture](architecture.md) | Source validation, disposable execution, normalization and reporting |
| [Result Contract v1](result-contract-v1.md) | Versioned normalized test results |
| [Adapters](adapters.md) | DGI Allure and CLU JUnit evidence |
| [Consumer gate architecture](consumer-gate-architecture.md) | Package construction, installation, comparison and evidence |
| [Consumer CLI contract](infra-04.6.3-consumer-gate.md) | Execution states, comparison decisions and exit codes |
| [Consumer evidence contract](infra-04.6.4-consumer-evidence.md) | Sealed records, manifests and verification |
| [Allure 3 architecture](allure3-architecture.md) | Report identity, case reconciliation, history and data boundaries |
| [Hosting design](infra-04.5.2-report-hosting.md) | Container configuration and operator prerequisites |
| [Security boundaries](security-boundaries.md) | Reviewed-source trust, isolation limits and evidence handling |

## Acceptance history

Acceptance records preserve the observations and deployment state at their respective milestones. Their historical test totals and pre-merge wording should be read in that context. The [version 1 evidence page](portfolio-evidence.md) relates the completed milestone and December 1 screenshot to these records.

| Milestone | Record |
| --- | --- |
| Repository foundation and TypeScript orchestrator | [INFRA-04.2](acceptance-04.2.md) |
| Result normalization and adapters | [INFRA-04.3](acceptance-04.3.md) |
| Centralized Allure reporting | [INFRA-04.4](acceptance-04.4.md) |
| Local report hosting | [INFRA-04.5](acceptance-04.5.md) |
| Cross-repository consumer testing | [INFRA-04.6](acceptance-04.6.md) |
| Legacy publication retirement | [INFRA-04.7](acceptance-04.7.md) |
| Source maintenance and final quality gates | [INFRA-04.8](acceptance-04.8.md) |
| Seven-suite report and 763 passing cases | [Extended CI evidence acceptance](acceptance-extended-ci.md) |

Implementation notes: [DGI adapter](infra-04.3.2-dgi-allure-adapter.md) · [DGI source registration](infra-04.7.3b-dgi-sha-registration.md) · [Initial report hosting](infra-04.5.2-report-hosting.md).
