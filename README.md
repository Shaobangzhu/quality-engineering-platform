# Quality Engineering Platform

**Build a component library. Ship a full-stack application. Verify them together.**

A TypeScript platform designed and built by **[Chaoran Lu](https://github.com/Shaobangzhu)** to run reviewed tests, check CLU package changes against their DGI consumer, and bring verified results into one Allure 3 report.

[**UI foundation · CLU**](https://github.com/Shaobangzhu/react-clu-component-lib) · [**Full-stack application · DGI**](https://github.com/Shaobangzhu/delivery-geo-intelligence) · **Quality platform · QEP**

[Engineering docs](docs/README.md) · [GitHub Actions](https://github.com/Shaobangzhu/quality-engineering-platform/actions/workflows/ci.yml)

## Version 1, demonstrated

[![QEP Allure 3 report: 763 passed results across seven DGI and CLU suites](docs/assets/qep-allure-v1-2026-12-01.webp)](docs/portfolio-evidence.md)

**7 suites · 763 passed / 763 total · December 1, 2026 snapshot**

The report brings local unit runs and imported CI evidence into one view. **100% pass rate** for this accepted snapshot. [Evidence, source revisions and scope](docs/portfolio-evidence.md).

## One connected portfolio

```mermaid
flowchart TD
    CLU["CLU · UI foundation"] -->|Published npm package| DGI["DGI · Full-stack application"]
    CLU -->|Unit, Storybook and visual evidence| QEP["QEP · Quality platform"]
    DGI -->|Unit, integration and browser evidence| QEP
    QEP --> REPORT["Allure 3 · One report with retained history"]
    classDef library fill:#e4f2ee,stroke:#367467,color:#153b33
    classDef product fill:#eaf0fb,stroke:#4b72a8,color:#193353
    classDef quality fill:#f0eafa,stroke:#8060b0,color:#43285e
    class CLU library
    class DGI product
    class QEP,REPORT quality
```

| Project | Engineering responsibility |
| --- | --- |
| [CLU](https://github.com/Shaobangzhu/react-clu-component-lib) | Design, document, test and publish a reusable UI package. |
| [DGI](https://github.com/Shaobangzhu/delivery-geo-intelligence) | Build the application that consumes that package. |
| **QEP** | Verify source revisions, package compatibility and report evidence across both repositories. |

QEP executes three unit suites in disposable checkouts and imports four additional suites from reviewed GitHub CI captures. [Execution and reporting boundaries](docs/portfolio-evidence.md#what-the-report-covers).

## Test a library change in its real consumer

```mermaid
flowchart TD
    PUBLISHED["Published CLU package"] --> BASELINE["DGI baseline"]
    SOURCE["Reviewed CLU commit"] --> CANDIDATE["DGI with verified candidate package"]
    BASELINE -->|Same DGI revision and checks| COMPARE["Compare typecheck, build and test outcomes"]
    CANDIDATE --> COMPARE
    COMPARE --> EVIDENCE["Retain a verifiable compatibility decision"]
```

The accepted comparison passed the same **257 frontend cases in both DGI phases**, plus CLU package and unit checks. [Consumer acceptance](docs/acceptance-04.8.md#patched-real-source-acceptance).

## Explore the engineering

| Start here | Continue with |
| --- | --- |
| [Developer guide](docs/developer-guide.md) | Setup, CLI commands and candidate packages |
| [System architecture](docs/architecture.md) | Execution, provenance and result flow |
| [Consumer gate](docs/consumer-gate-architecture.md) | Published-versus-candidate comparison |
| [Allure pipeline](docs/allure3-architecture.md) | Evidence, report integrity and history |
| [Documentation index](docs/README.md) | Runbooks, hosting and acceptance records |

**Stack:** TypeScript · Node.js · GitHub Actions · Allure 3 · Docker / Nginx · Ubuntu / Remote-SSH

Version 1 names the completed portfolio milestone; the CLI package version remains `0.1.0`.
