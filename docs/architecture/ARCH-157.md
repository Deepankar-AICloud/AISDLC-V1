# Legal Contracts and Documents — Architecture Plan

## Executive Summary

The requirements call for a secure web application that tracks legal requests from intake through assignment, versioned review, approval, and completion. Managers need workload and overdue views, and authorized summary exports. The requested due date, manager-confirmed target, and owner ETA must remain distinct.

This plan proposes a cloud-neutral, modular web architecture. The capabilities and workflows are confirmed by the PRD; the modules, interfaces, deployment topology, and technology recommendations below are proposed. No identity provider, cloud platform, export format, business time zone, or detailed permission matrix is specified.

## System Context

```mermaid
flowchart LR
    BR["Business Requester (confirmed actor)"] -->|"submit request and view permitted status (confirmed capability; channel proposed)"| APP["Secure legal tracking web application (confirmed capability; system boundary proposed)"]
    LTM["Legal Team Member (confirmed actor)"] -->|"create records and update assigned work (confirmed capability; channel proposed)"| APP
    LM["Legal Manager (confirmed actor)"] -->|"assign work, monitor workload, export reports (confirmed capability; channel proposed)"| APP
    AP["Approver (confirmed actor)"] -->|"review assigned version and record decision (confirmed capability; channel proposed)"| APP
    LA["Legal Admin (confirmed actor)"] -->|"manage users, roles, settings, and records (confirmed capability; channel proposed)"| APP
    APP -->|"persist and retrieve legal records and versions (implementation proposed)"| STORE["Protected record and document storage (proposed)"]
```

**Overview.** The diagram shows the application's boundary and its confirmed human stakeholders. The storage system and interaction channels are implementation choices, so they are marked proposed.

**Key components.** The five actors and their responsibilities are stated in the PRD. The application is the secure web application capability; protected storage is a proposed implementation.

**Relationships.** Stakeholders use the application for their permitted tasks. The application must protect records and files and enforce access boundaries. The specific interaction and storage mechanisms are proposed.

**Design decisions.** Keep the central tracking record as the shared point for work from intake to completion, as described in the PRD. A browser-based client and separate protected storage are proposed choices.

**NFR considerations.** Scalability and performance depend on the selected hosting and storage services (proposed). Authentication, server-side authorization, and protection of records, files, and reports in transit and at rest are required by the PRD. High availability and operational targets are not specified; deployment measures are proposed below. Modular boundaries are proposed to support maintenance.

**Trade-offs.** A centralized record supports consistent tracking and reporting, but makes authorization and data integrity important across every access path. Separate file storage can scale independently, but requires protected file access linked to record permissions (proposed).

**Risks and mitigations.** A weak permission model could expose confidential documents or requester data. Define and test the permission matrix before release, and enforce checks on every protected request and file access (proposed implementation).

## Architecture Overview

A modular web application with server-side authorization is proposed. Its logical modules separate intake, assignment, progress, versioned documents, reviews, completion, workload, reporting, and administration. A relational store and protected object storage are proposed persistence mechanisms. Asynchronous queues are not included in the initial design because the specified workflows do not require them.

### Traceable Architecture Requirements

- **ARCH-COMP-001 — Providing role-based web capabilities:** Deliver the confirmed stakeholder workflows through proposed web modules. Traces to PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-FR-007, PRD-FR-008, and PRD-FR-009.
- **ARCH-COMP-002 — Enforcing access at the application boundary:** Check permissions on reads, writes, files, approval actions, and exports. Traces to PRD-FR-003, PRD-FR-005, PRD-FR-008, and PRD-FR-009.
- **ARCH-COMP-003 — Preserving record and date integrity:** Keep the requested due date, confirmed target, and ETA separate; preserve ownership and workflow state. Traces to PRD-FR-002, PRD-FR-003, and PRD-FR-007.
- **ARCH-COMP-004 — Retaining version-linked review history:** Keep document versions and decisions associated with the specific record and reviewed version. Traces to PRD-FR-004 and PRD-FR-005.
- **ARCH-COMP-005 — Enforcing completion prerequisites:** Permit completion only when the recorded final version has its required approvals. Traces to PRD-FR-006.
- **ARCH-COMP-006 — Keeping workload and exports consistent:** Use the same authorized records and overdue classification in workload views and reports. Traces to PRD-FR-007 and PRD-FR-008.

## Component Diagram

```mermaid
flowchart LR
    UI["Role-specific web experience (proposed module; confirmed UI capabilities)"] -->|"authorized request (proposed)"| AUTH["Authentication and authorization boundary (proposed module; access control requirement confirmed)"]
    AUTH -->|"permitted operation (proposed)"| INTAKE["Request and record intake (proposed module; capability confirmed)"]
    AUTH -->|"permitted operation (proposed)"| WORK["Assignment and progress management (proposed module; capability confirmed)"]
    AUTH -->|"permitted operation (proposed)"| DOCS["Version and file management (proposed module; capability confirmed)"]
    AUTH -->|"permitted operation (proposed)"| REVIEW["Review and decision management (proposed module; capability confirmed)"]
    AUTH -->|"completion request (proposed)"| COMPLETE["Completion validation (proposed module; prerequisites confirmed)"]
    AUTH -->|"authorized query (proposed)"| REPORT["Workload and reporting (proposed module; capability confirmed)"]
    AUTH -->|"authorized administration (proposed)"| ADMIN["User, role, and workflow administration (proposed module; capability confirmed)"]
    INTAKE -->|"record data (proposed)"| DATA["Central record store (proposed technology)"]
    WORK -->|"record updates (proposed)"| DATA
    REVIEW -->|"version-linked tasks and decisions (proposed)"| DATA
    COMPLETE -->|"validate and update final state (proposed)"| DATA
    REPORT -->|"authorized report data (proposed)"| DATA
    ADMIN -->|"administrative data (proposed)"| DATA
    DOCS -->|"version metadata (proposed)"| DATA
    DOCS -->|"protected document content (proposed)"| FILES["Versioned file storage (proposed technology)"]
    REVIEW -->|"retrieve assigned version (proposed)"| DOCS
```

**Overview.** The diagram decomposes confirmed capabilities into proposed application modules and shows their proposed dependencies.

**Key components.** Intake supports requester submissions and direct legal-team creation. Assignment and progress management handles primary ownership, dates, status, and progress. Version and file management retains successive versions. Review and decision management records version-specific outcomes. Completion validation checks final-version and approval prerequisites. Workload and reporting supports manager monitoring and exports. Administration supports the Legal Admin functions. The authorization boundary is a proposed module implementing the PRD's access-control requirements.

**Relationships.** Modules access shared record data through proposed application services. Version metadata is associated with records; document content is kept in proposed protected file storage. Review retrieves the specific version assigned to its task. Completion validates the referenced final version and applicable approvals before changing status.

**Design decisions.** Module boundaries are proposed, not mandated. Centralizing completion validation in a shared application boundary is proposed to prevent alternate status-changing paths from bypassing prerequisites. The authorization boundary must be applied to every relevant operation, regardless of UI route.

**NFR considerations.** Modules can be scaled independently if deployed separately (proposed), though a modular single application is simpler to operate initially. Shared data and authorization logic reduce inconsistent results (proposed). The PRD requires protection in transit and at rest and server-side permission checks. High availability and recovery objectives remain to be set. Clear module boundaries support maintainability.

**Trade-offs.** A modular application avoids early distributed-system complexity, but creates shared deployment and scaling constraints. Separate services could be considered if measured demand or team structure justifies the operational overhead (proposed).

**Risks and mitigations.** Duplicate business rules could cause inconsistent overdue or completion results. Keep deadline classification and completion validation in shared application logic (proposed), and cover all state-changing routes in acceptance tests.

## Deployment Diagram

```mermaid
flowchart TB
    subgraph ENV["Deployment environments (proposed)"]
        subgraph DEV["Development (proposed)"]
            DCLIENT["Browser (proposed)"] -->|"HTTPS (proposed)"| DAPP["Application runtime (proposed)"]
            DAPP -->|"protected connection (proposed)"| DDB["Record database (proposed)"]
            DAPP -->|"protected connection (proposed)"| DFS["Document storage (proposed)"]
        end
        subgraph STAGE["Staging (proposed)"]
            SCLIENT["Browser (proposed)"] -->|"HTTPS (proposed)"| SEDGE["Ingress and network boundary (proposed)"]
            SEDGE -->|"restricted application traffic (proposed)"| SAPP["Application runtime (proposed)"]
            SAPP -->|"protected connection (proposed)"| SDB["Record database (proposed)"]
            SAPP -->|"protected connection (proposed)"| SFS["Document storage (proposed)"]
        end
        subgraph PROD["Production (proposed)"]
            PCLIENT["Browser (proposed)"] -->|"HTTPS (proposed)"| PEDGE["Ingress and network boundary (proposed)"]
            PEDGE -->|"restricted application traffic (proposed)"| PAPP["Application runtime (proposed)"]
            PAPP -->|"private protected connection (proposed)"| PDB["Record database (proposed)"]
            PAPP -->|"private protected connection (proposed)"| PFS["Document storage (proposed)"]
            PAPP -->|"authenticated identity flow (proposed)"| IDP["Identity provider (proposed; authentication requirement confirmed)"]
        end
    end
```

**Overview.** The diagram proposes separate development, staging, and production environments with restricted access to application data stores.

**Key components.** Browser access, application runtime, ingress boundaries, record database, document storage, and identity provider are proposed deployment components. Authentication and data protection are confirmed requirements; the specific identity and infrastructure services are not.

**Relationships.** Users connect to the application over HTTPS (proposed). In staging and production, ingress routes permitted traffic to the application runtime (proposed). The application accesses record and file storage through protected connections (proposed). The identity provider represents a proposed way to support authentication.

**Design decisions.** Environment separation, private data-store connectivity, HTTPS, and separate record and document storage are proposed. No cloud vendor or hosting model is specified. Production should not share legal data with development or staging (proposed control).

**NFR considerations.** Production capacity and horizontal scaling are proposed options subject to demand testing. Connection pooling and appropriately indexed queries are proposed performance measures. Encryption in transit and at rest is required; specific protocols, keys, and managed services are proposed choices. Redundancy, backups, and recovery procedures are proposed but require agreed recovery objectives. Environment separation and repeatable deployment practices support maintainability (proposed).

**Trade-offs.** Managed database and object-storage services can reduce operational burden (proposed), but introduce provider dependencies. Separate environments improve release confidence but add cost and configuration work (proposed).

**Risks and mitigations.** Misconfigured access or environment sharing could expose legal information. Restrict production access, separate environment data, and verify storage and network policies before release (proposed).

## Data Flow

```mermaid
flowchart LR
    REQUESTER["Business Requester (confirmed actor)"] -->|"intake fields and optional attachment (confirmed)"| VALIDATE["Field and attachment validation (confirmed behavior; implementation proposed)"]
    MEMBER["Legal Team Member (confirmed actor)"] -->|"direct record creation (confirmed)"| VALIDATE
    VALIDATE -->|"valid request (proposed)"| RECORD["Central tracking record (confirmed data concept)"]
    MANAGER["Legal Manager (confirmed actor)"] -->|"primary owner and confirmed target (confirmed)"| RECORD
    OWNER["Primary legal owner (confirmed role)" -->|"status, percent, next action, blockers, ETA (confirmed)"| RECORD
    OWNER -->|"upload successive version (confirmed)"| VERSION["Version metadata and record link (confirmed concept; representation proposed)"]
    VERSION -->|"protected document content (proposed)"| FILESTORE["Protected file storage (proposed)"]
    OWNER -->|"submit specific version (confirmed)"| TASK["Review task referencing version and approver (confirmed concept)"]
    APPROVER["Assigned Approver (confirmed role)"] -->|"decision and comments (confirmed)"| DECISION["Version-linked decision (confirmed concept)"]
    DECISION -->|"approval prerequisite validation (confirmed behavior; implementation proposed)"| COMPLETE["Completion check (confirmed behavior; implementation proposed)"]
    VERSION -->|"recorded final-version reference (confirmed concept)"| COMPLETE
    COMPLETE -->|"valid final version and required approvals (confirmed)"| RECORD
    RECORD -->|"authorized fields and shared overdue classification (confirmed)"| REPORT["Workload and summary report (confirmed capability)"]
    REPORT -->|"authorized summary without document contents (confirmed)"| EXPORT["Report export (confirmed capability; format proposed)"]
```

**Overview.** The diagram traces intake, assignment, progress, versioned review, completion, and reporting. The record remains the lifecycle anchor.

**Key components.** Intake validation checks required fields and attachment acceptability. The record carries intake fields, owner, distinct date fields, progress, and final-version reference. Versions and decisions retain their links to the record and reviewed version. Workload and reports use authorized record values and the shared overdue classification.

**Relationships.** Valid submissions create a record. The manager sets the primary owner and confirmed target without changing the requested due date or ETA. The owner updates progress and uploads versions. A review task references a specific version; decisions remain tied to that version. Completion checks the recorded final version and its required approvals. Exports contain authorized summary data and no document contents.

**Design decisions.** A relational record model and separate file storage are proposed. Store explicit references between record, version, review task, decision, and final version (proposed). Do not derive one date field from another. Apply one overdue classification to workload and reporting (confirmed behavior; shared implementation proposed).

**NFR considerations.** Separating file content from report data can avoid loading documents for summary views (proposed). Authorization must be checked before returning any record, file, review, or export. In-transit and at-rest protection is required. Backups and recovery for records and files should be coordinated (proposed). Explicit relationships support maintenance and traceability.

**Trade-offs.** Keeping all versions supports review history but increases storage requirements. Retention and deletion rules are not specified and need confirmation. A shared overdue rule improves consistency but depends on an agreed business time zone.

**Risks and mitigations.** A review could accidentally open a newer version than the one submitted. Bind each task to an immutable version reference (proposed implementation) and test behavior when later versions are uploaded. A completion path could bypass validation; enforce the prerequisite check on every route that changes completion state.

## Key Workflows

### Sequence Diagram — Review and Completion

```mermaid
sequenceDiagram
    actor Owner as Legal Team Member / Owner
    participant App as Web application (proposed implementation)
    participant Files as Version storage (proposed implementation)
    participant Approver
    participant Record as Central record (confirmed concept)

    Owner->>App: Upload version (confirmed capability)
    App->>Files: Store protected version (storage interaction proposed)
    App->>Record: Associate version with record (implementation proposed)
    Owner->>App: Submit specific version for review (confirmed capability)
    App->>Record: Create task linked to version and approver (implementation proposed)
    Approver->>App: Open assigned review (confirmed capability)
    App->>Files: Retrieve task's version after authorization (implementation proposed)
    Approver->>App: Approve, reject, or request changes with comments (confirmed capability)
    App->>Record: Save decision against approver and version (implementation proposed)
    Owner->>App: Request completion (confirmed capability)
    App->>Record: Verify final version and required approvals (implementation proposed)
    alt Prerequisites satisfied
        App->>Record: Mark complete (confirmed outcome)
    else Prerequisite missing
        App-->>Owner: Block completion and identify prerequisite (confirmed behavior)
    end
```

**Overview.** This sequence shows version-specific review and the required completion check.

**Key components.** The owner, assigned approver, application, protected version storage, and central record participate. The actors and workflow outcomes are confirmed; storage and service interactions are proposed.

**Relationships.** The submitted version is the review target even if a later version is uploaded. The approver's decision is linked to the reviewed version. Completion is allowed only if the recorded final version has all required approvals.

**Design decisions.** Recheck authorization when each action is submitted, not only when a screen is opened (confirmed requirement; enforcement placement proposed). Make completion validation a server-side operation shared by all status-changing routes (proposed).

**NFR considerations.** Authorization before file retrieval protects confidentiality. Version references preserve correctness. The PRD does not specify latency targets, so performance targets should be agreed and tested. Durable storage and backups for versions and decisions are proposed reliability measures. Explicit sequencing supports maintainable workflow tests.

**Trade-offs.** Strict prerequisite checks prevent invalid completion but require the workflow to identify missing requirements clearly. Approver assignment rules and the set of required approvals remain open questions.

**Risks and mitigations.** Unauthorized users may attempt direct requests, or the final version may not match the reviewed version. Enforce server-side task assignment and version checks, and return no restricted data on denial.

## Phased Development

### Phase 1: Initial Implementation

```mermaid
flowchart LR
    USERS["Confirmed stakeholder roles"] -->|"authorized web access (channel proposed)"| WEB["Secure web application (confirmed capability; modular implementation proposed)"]
    WEB -->|"record, workflow, and report operations (proposed)"| DATA["Protected record and version data (protection confirmed; storage proposed)"]
```

**Overview.** Phase 1 proposes one application and protected persistence for the core lifecycle.

**Key components and relationships.** Stakeholder workflows use the secure web application, which manages records, workflow, and reports against protected data. The deployment and module boundaries are proposed.

**Design decisions.** Deliver intake, assignment, progress, versioned review, completion checks, workload views, authorized exports, and administration as the confirmed MVP capabilities. Keep electronic signatures, contract authoring/redlining, external integrations, and historical email or spreadsheet migration out of scope, as specified by the PRD.

**NFR considerations.** Apply authorization to all operations from the outset. Validate file and data protection before handling real legal information. Scale and recovery targets are not specified and must be agreed. A modular implementation supports later separation of components (proposed).

**Trade-offs.** A single application is simpler to build and operate, but has less independent scaling than separately deployed services (proposed).

**Risks and mitigations.** Permission and workflow ambiguity could delay implementation. Resolve the open questions below before finalizing detailed design and acceptance tests.

### Phase 2+: Target Architecture

```mermaid
flowchart LR
    CLIENT["Role-specific web clients (client implementation proposed)"] -->|"HTTPS and authentication (transport and identity integration proposed)"| EDGE["Controlled ingress (proposed)"]
    EDGE -->|"authorized application traffic (proposed)"| APP["Modular application (deployment proposed; capabilities confirmed)"]
    APP -->|"record and workflow access (proposed)"| DB["Protected record store (proposed)"]
    APP -->|"version access after authorization (proposed)"| OBJ["Protected version storage (proposed)"]
    APP -->|"authorized workload and export data (proposed)"| REPORT["Reporting capability (confirmed; separate deployment proposed)"]
```

**Overview.** The target diagram shows a possible evolution toward controlled ingress and independently scalable reporting, while preserving the same core capabilities.

**Key components and relationships.** Role-specific clients, ingress, modular application, record storage, version storage, and reporting are shown. Separate reporting deployment and infrastructure are proposed, not required.

**Design decisions.** Evolve only where workload, security, or operational evidence justifies additional deployment boundaries (proposed). Preserve the shared permission rules, overdue classification, and completion prerequisites across any extracted modules.

**NFR considerations.** Independent scaling may improve throughput (proposed), but must be measured. Security depends on consistent authorization across services and protected service-to-service connections (proposed). Redundant deployments and recovery automation are proposed enhancements. Service contracts and ownership boundaries support maintainability.

**Trade-offs.** Separating reporting or other modules can isolate workloads but adds operational complexity, network failure modes, and consistency concerns (proposed).

**Risks and mitigations.** Premature service separation may increase complexity without user benefit. Use observed load and operational needs as migration triggers (proposed).

### Migration Path

Start with the Phase 1 modular application and explicit module boundaries. Add production hardening, monitoring, backups, and recovery measures as agreed. Consider separately scaling reporting or other modules only after measured demand supports it (proposed). Preserve record identifiers, version links, permission semantics, and report calculations during any migration (proposed).

## Non-Functional Requirements Analysis

### Scalability

No load, concurrency, or growth targets are specified. A modular application and managed persistence are proposed starting points. Measure workload, file volume, report query time, and concurrent access before selecting scaling thresholds.

### Performance

No response-time objectives are specified. Proposed measures include pagination for record lists, indexes for common filters, connection pooling, and avoiding document-content retrieval in summary reports. Establish and test performance targets with representative legal-record and file volumes.

### Security

The PRD requires authentication at protected interfaces; server-side role and record permission checks; protection of records, attachments, versions, and reports in transit and at rest; and no direct-link bypass. Denied reads must not disclose restricted information, and denied writes must not change state. Exact identity provider, encryption configuration, key management, permission matrix, and security monitoring are proposed or remain to be confirmed. Apply authorization on every API and file retrieval, and recheck permissions when actions are submitted.

### Reliability

Availability, backup frequency, recovery time objective, and recovery point objective are not specified. Redundant application instances, database backups, protected file backups, restore tests, and coordinated recovery procedures are proposed. Ensure version metadata and document content can be recovered consistently.

### Maintainability

Proposed module boundaries separate intake, workflow, document versioning, review, completion, reporting, and administration. Keep completion rules, authorization, and overdue classification centralized or shared to avoid divergent behavior. Use automated acceptance tests for permission boundaries, version targeting, date distinctions, and completion prerequisites (proposed).

## Security

Security requirements are confirmed by PRD-NFR-001 and PRD-FR-009. The following controls describe proposed implementation choices where the PRD does not prescribe a mechanism:

- Authenticate users at protected interfaces; reject unauthenticated access.
- Check role and record permissions on reads and changes, file access, approval actions, and exports. Direct links must not grant access.
- Recheck permissions when an action is submitted. Denials must not expose restricted values or change state.
- Protect records, attachments, versions, and reports in transit and at rest. The specific protocols, key management, and managed services are proposed.
- Keep document contents out of summary exports. Apply the same authorization scope as the report view.
- Enforce completion prerequisites for every status-changing route, including administrative edits.
- Confirm the permission matrix, reporting boundaries, requester-visible fields, administrative record-edit permissions, and security operations before release.

## API

The PRD labels the following HTTP paths, payload shapes, and status codes as proposed interface contracts. They are not mandated implementation details.

| Method and path | Purpose |
|---|---|
| `POST /requests`; `POST /records` | Submit a requester intake or create a legal-team record. |
| `GET /records/{id}` | Return fields permitted for the caller. |
| `PATCH /records/{id}/assignment` | Assign the primary owner and/or set the confirmed target. |
| `PATCH /records/{id}/progress` | Update progress fields. |
| `GET`, `POST /records/{id}/versions`; `GET /files/{id}` | List or upload versions and retrieve an authorized file. |
| `POST /records/{id}/reviews`; `GET /reviews/{id}` | Submit a specific version for review and retrieve an authorized review task. |
| `POST /reviews/{id}/decisions` | Save an outcome and comments against the assigned review and version. |
| `POST /records/{id}/completion` | Request completion using the recorded final-version reference. |
| `GET /workload`; `GET /reports/summary`; `POST /reports/summary/export` | Retrieve authorized workload and summary data or export. |
| `GET`, `POST /admin/users` and `/admin/roles`; `PATCH /admin/users/{id}` and `/admin/roles/{id}`; `GET`, `PATCH /admin/workflow-settings` | Manage users, roles, and workflow settings. |

**Proposed response behavior:** The PRD proposes `400` for invalid input, `401` for missing or invalid authentication, `403` for denied access, `404` when a resource is missing or its existence must be concealed, and `409` for unmet workflow prerequisites. Authorized callers should receive field-specific or prerequisite-specific feedback without disclosure to denied callers.

## Risks and Mitigations

- **Unconfirmed permission rules:** The permission matrix and reporting boundaries are open questions. Agree them before implementation and verify allowed and denied access through both UI and direct requests.
- **Unconfirmed workflow configuration:** Document types, priorities, direct-create required fields, workflow states, approver assignment, required approvals, and final-version rules need definition before implementation.
- **Date classification ambiguity:** The business time zone is not specified. Confirm it before applying the proposed overdue rule; keep requested due date, confirmed target, and ETA separate.
- **File policy ambiguity:** Permitted file types and sizes are not specified. Confirm limits and validate attachments before record creation.
- **Export ambiguity:** Export format and whether the title, identifier, or both are required are open questions. Confirm these while preserving the requirement to exclude document contents.
- **Operational targets absent:** Availability, performance, and recovery objectives are not specified. Agree measurable targets before selecting production capacity and recovery mechanisms.

## Technology Stack Recommendations

No vendor or language is mandated. The following are proposed, cloud-neutral selection criteria rather than technology requirements:

- A maintained web framework with server-side authorization support for the web application.
- A relational database suitable for linked records, versions, review tasks, decisions, and reporting fields.
- Protected object storage for document content, with version references managed by the application.
- An established identity provider integrated through standard authentication protocols, selected to meet organizational policy.
- Managed ingress, database, and storage services where they satisfy security, residency, and operational requirements.

Select specific products only after confirming hosting constraints, identity standards, data residency, file policies, and operational ownership.

## Next Steps

1. Confirm the open permission, workflow, time-zone, attachment, and export decisions.
2. Define the role-and-record permission matrix and requester-visible fields.
3. Agree availability, performance, backup, and recovery objectives.
4. Validate the proposed API contracts and data relationships against the confirmed workflow.
5. Establish acceptance tests for version-specific review, denied access, overdue classification, authorized exports, and completion prerequisites.