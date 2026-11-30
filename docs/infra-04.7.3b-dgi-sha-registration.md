# INFRA-04.7.3B DGI SHA registration

## Owner-approved execution

QEP registers `be48b7f51898f9108b608d03f13077d73a5ea0eb` for `dgi-backend-unit`, `dgi-frontend-unit` and both DGI frontend phases of the CLU consumer gate. Each profile has one current DGI pin. The approved CLU revision for the owner evaluation is `8bda12f627e6234ed122fef29b48bd5ee2e2706d`. The registration is based on QEP `05ae82e45bc8d1aabc93dcde2bcb7216bf5b123b`. [DGI PR #25](https://github.com/Shaobangzhu/delivery-geo-intelligence/pull/25)

The DGI merge retires legacy report publication and preserves the reviewed npm entry points and unit evidence. Standard DGI runs go through the exact workspace command-chain check, including when a manifest omits its workspace declaration. The consumer gate keeps its existing CLU archive verification, published baseline dependency, candidate injection and audited comparison.

## Synthetic validation

Build, typecheck, lint and the full QEP suite passed on Node `22.23.4` and npm `10.9.9`. The suite passed all 256 tests, including both standard profiles, the frontend-only consumer gate, superseded and unknown SHA rejection, altered commands and lifecycle hooks, wrong checkout and repository identity, and evidence provenance, digests and tampering. Synthetic SHA substitutions are scoped to temporary fixture installations.

## Read-only historical verification

The standard DGI evidence verifier accepts the current revision and `2ef00a81e55e7d150770bfc81abffd96dffdc0b3`. The sealed consumer verifier accepts both of those revisions and the INFRA-04.6 revision `29deef59cd840e9bfc0fe98cf51dc72a5aa0b337`.

The retained INFRA-04.6 evaluation `74186ed1-d0ea-499f-84e0-9c6a8a2a5100` verified before and after registration with the separately retained issuance digest `426661fe64c24e9401045f0f51f91933d772123a3e958ae70a95a4dc21d6260a`. The verifier exited 0 and returned a verified `PASS`. Both protection checks verified the original 529-pass report, its single history launch, the active release and both loopback HTTP routes. The protected inventories, digests and source snapshots matched. [INFRA-04.6 evidence](acceptance-04.6.md) · [Protection procedure](consumer-gate-runbook.md#read-only-045-report-and-serving-check)

## Real-source plans and pending acceptance

The standard backend and frontend plans select the reviewed DGI SHA and the commands `npm run test:backend:unit` and `npm run test:frontend`. The consumer plan selects the same DGI SHA for both frontend phases and the approved CLU SHA from an isolated clean copy. The original CLU checkout contains ignored build output. The three plans and the read-only source policy check are retained under the local ignored `.local/infra-04.7.3b.*` evidence directory.

Owner-run real-source execution, result verification and acceptance remain pending in INFRA-04.7.3C. [Standard runbook](runbook.md) · [Consumer gate runbook](consumer-gate-runbook.md)
