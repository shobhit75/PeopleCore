# Engineering Governance

## Semantic versioning
For published package/API contracts use MAJOR.MINOR.PATCH: MAJOR for incompatible behavior, MINOR for backward-compatible capabilities, PATCH for fixes. Tag app releases and attach changelog, test result, migration notes and rollback instructions.

## Supply-chain checks
Pin Node and package-manager versions and commit lockfiles. Review direct/transitive dependency changes. Run dependency vulnerability and secret scanning. Generate SPDX or CycloneDX SBOM from the exact release artifact. Record image digest, source commit and build provenance. Triage findings by exploitability and exposure; a clean scanner is not proof of secure software.

## Pull-request gates
Require tests, review for payroll/security/migrations, no committed secrets, documented breaking changes, and evidence for every claimed assessment completion.