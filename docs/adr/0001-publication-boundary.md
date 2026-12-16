# ADR 0001: publication boundary and release governance

Status: proposed; draft PR #24, not approved for production.

Public projections use approved official-PDF provenance, validated parsed records, visibility flags and durable withdrawal tombstones. Public rows and CSV are grouped by violation count and types, with a count column. Maps suppress singleton locations and omit event dates. This reduces disclosure but does not prove anonymity or prevent inference from repeated filters. Administrative review remains authenticated.

Import candidates are quarantined; reviewed replacements may update approved sources. Startup synchronizes new seed entries and respects tombstones. An owner-controlled persistent database, private seed mount, backup and deletion policy are mandatory. The legacy public Git history is unchanged. Scheduled refresh is a disposable review, never an automatic publication of raw personal data. Owner review of corrections and publication remains mandatory.

Builds pin the Node base digest and npm/Python dependencies. The runtime is non-root and excludes the legacy identifying seed and global npm. Required-quality includes application, assurance, formal and container lanes. A failing image scan blocks release; there are no CVE waivers. Mutation baseline and unused-code findings are diagnostic until valid measured baselines and review exist. Main protection requires repository-owner activation.

Trade-offs: aggregate-only changes public API semantics; private data provisioning changes deployment requirements; bounded models demonstrate model invariants, not a complete implementation proof; Debian packages remain dependent on package repositories. Rollback must retain withdrawal tombstones and must not restore identifying public projections.
