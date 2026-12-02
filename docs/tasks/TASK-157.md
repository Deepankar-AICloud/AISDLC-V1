# Development Task Plan

## Traceability

No `US-*` identifiers were supplied. The following are planning aliases for capabilities in `requirements.txt`, not additional approved requirements: `US-001` requester intake and own-request status; `US-002` direct legal-team record creation; `US-003` manager assignment and target dates; `US-004` owner progress and ETA; `US-005` document versioning and review submission; `US-006` assigned approver decisions; `US-007` completion; `US-008` workload and overdue monitoring; `US-009` summary exports; `US-010` legal administration. Architecture and NFR identifiers are taken from the approved artifacts.

Paths are proposed targets for a modular application, using TypeScript and SQL as planning conventions, not mandated technologies. Test filenames in the table are relative to `tests/unit/` for `UT-*` and `tests/functional/` for `FT-*`.

| Task | Traces to | Produces |
|---|---|---|
| TASK-001 | US-001–US-010; ARCH-COMP-001, ARCH-COMP-002; NFR-001 | `src/server/app.ts`, `src/server/auth/session.ts` |
| UT-001, FT-001 | TASK-001 | `auth.test.ts`, `auth.spec.ts` |
| TASK-002 | US-001, US-003, US-004, US-006, US-009, US-010; ARCH-COMP-002; NFR-002, NFR-003 | `src/server/auth/policy.ts`, `config/permissions.yaml` |
| UT-002, FT-002 | TASK-002 | `policy.test.ts`, `policy.spec.ts` |
| TASK-003 | US-001–US-004, US-007; ARCH-COMP-003; NFR-007 | `db/migrations/001_records.sql`, `src/server/records/repository.ts` |
| UT-003, FT-003 | TASK-003 | `record-fields.test.ts`, `record-persistence.spec.ts` |
| TASK-004 | US-001, US-005, US-006; ARCH-COMP-002, ARCH-COMP-004; NFR-002, NFR-003, NFR-005 | `src/server/files/storage.ts`, `src/server/files/routes.ts`, `config/file-policy.yaml` |
| UT-004, FT-004 | TASK-004 | `file-policy.test.ts`, `file-access.spec.ts` |
| TASK-005 | US-001, US-002; ARCH-COMP-001–ARCH-COMP-003; NFR-002, NFR-003 | `src/server/records/intake.ts`, `src/web/records/IntakePage.tsx` |
| UT-005, FT-005 | TASK-005 | `intake.test.ts`, `intake.spec.ts` |
| TASK-006 | US-003; ARCH-COMP-001–ARCH-COMP-003; NFR-002, NFR-007 | `src/server/records/assignment.ts`, `src/web/records/AssignmentForm.tsx` |
| UT-006, FT-006 | TASK-006 | `assignment.test.ts`, `assignment.spec.ts` |
| TASK-007 | US-004, US-007; ARCH-COMP-002, ARCH-COMP-003, ARCH-COMP-005; NFR-007, NFR-009 | `src/server/records/progress.ts`, `src/web/records/ProgressForm.tsx` |
| UT-007, FT-007 | TASK-007 | `progress.test.ts`, `progress.spec.ts` |
| TASK-008 | US-005; ARCH-COMP-002, ARCH-COMP-004; NFR-002, NFR-008 | `db/migrations/002_versions.sql`, `src/server/documents/versions.ts` |
| UT-008, FT-008 | TASK-008 | `versions.test.ts`, `versions.spec.ts` |
| TASK-009 | US-005, US-006; ARCH-COMP-002, ARCH-COMP-004; NFR-002, NFR-008 | `db/migrations/003_reviews.sql`, `src/server/reviews/tasks.ts` |
| UT-009, FT-009 | TASK-009 | `review-routing.test.ts`, `review-routing.spec.ts` |
| TASK-010 | US-006; ARCH-COMP-002, ARCH-COMP-004; NFR-002, NFR-003, NFR-008 | `db/migrations/004_decisions.sql`, `src/server/reviews/decisions.ts` |
| UT-010, FT-010 | TASK-010 | `decisions.test.ts`, `decisions.spec.ts` |
| TASK-011 | US-007, US-010; ARCH-COMP-004, ARCH-COMP-005; NFR-009 | `db/migrations/005_final_version.sql`, `src/server/records/completion.ts` |
| UT-011, FT-011 | TASK-011 | `completion.test.ts`, `completion.spec.ts` |
| TASK-012 | US-008, US-009; ARCH-COMP-002, ARCH-COMP-003, ARCH-COMP-006; NFR-002, NFR-010 | `src/server/reporting/overdue.ts`, `src/server/reporting/summary.ts` |
| UT-012, FT-012 | TASK-012 | `overdue.test.ts`, `workload-summary.spec.ts` |
| TASK-013 | US-009; ARCH-COMP-002, ARCH-COMP-006; NFR-002, NFR-006, NFR-010 | `src/server/reporting/export.ts`, `src/web/reporting/SummaryPage.tsx` |
| UT-013, FT-013 | TASK-013 | `export.test.ts`, `export-parity.spec.ts` |
| TASK-014 | US-010; ARCH-COMP-001, ARCH-COMP-002; NFR-001–NFR-003 | `src/server/admin/access.ts`, `src/web/admin/AccessPage.tsx` |
| UT-014, FT-014 | TASK-014 | `admin-access.test.ts`, `admin-access.spec.ts` |
| TASK-015 | US-007, US-010; ARCH-COMP-001–ARCH-COMP-005; NFR-002, NFR-003, NFR-007–NFR-009 | `src/server/admin/workflow.ts`, `src/server/admin/records.ts` |
| UT-015, FT-015 | TASK-015 | `admin-workflow.test.ts`, `admin-completion.spec.ts` |
| TASK-016 | US-001–US-010; ARCH-COMP-001–ARCH-COMP-006; NFR-001–NFR-005 | `deploy/environments/`, `deploy/data-protection.yaml`, `src/server/config/security.ts` |
| UT-016, FT-016 | TASK-016 | `security-config.test.ts`, `release-boundary.spec.ts` |

## Tasks

Before implementing each affected rule, record the confirmed decision in the corresponding contract or configuration. The artifacts leave the identity and hosting choices, permission matrix, requester-visible fields, report scope, intake and workflow values, file limits, approval rules, final-version designation, business time zone, overdue boundary, and export format open. These are decision gates for the affected tasks, not defaults to invent. Independent work and synthetic fixtures can proceed while decisions are pending; acceptance expectations must reflect confirmed rules.

### TASK-001 — Establish the authenticated web application
- **Scope and files:** In `src/server/app.ts`, `src/server/auth/session.ts`, and `src/web/AppShell.tsx`, wire the selected identity integration, establish the server-side caller identity, and provide a shared authentication guard for protected routes.
- **Depends on:** None; identity and session contract required before integration.
- **Definition of done:** A valid caller reaches a protected interface; missing, invalid, or expired credentials are rejected. Client-supplied identity or role values do not establish caller identity.
- **UT-001:** Verify valid identity mapping and rejection of invalid or expired sessions.
- **FT-001:** Exercise a protected route with missing, invalid, and valid credentials, using the authorized response as a positive control.

### TASK-002 — Implement shared permission and field rules
- **Scope and files:** In `config/permissions.yaml` and `src/server/auth/policy.ts`, encode the confirmed role, action, resource, and field rules. Resolve current grants and relationships on each request; provide shared checks, response field projections, and non-disclosing denials.
- **Depends on:** TASK-001; confirmed permission matrix, including requester, approver, reporting, and administrative boundaries.
- **Definition of done:** Unlisted operations are denied. A denied operation returns no restricted values and executes no protected write. A prior page load does not confer permission to submit later.
- **UT-002:** Cover role and resource combinations, requester field projection, and a missing grant.
- **FT-002:** Pair allowed and denied reads and writes at the policy boundary; revoke a grant between opening and submitting a form and verify unchanged state.

### TASK-003 — Persist records and independent deadline fields
- **Scope and files:** In `db/migrations/001_records.sql` and `src/server/records/repository.ts`, model intake data, requester, primary owner, status, progress, and separate requested due date, confirmed target, and ETA. Use field-specific updates rather than replacing an entire record with a partial payload.
- **Depends on:** None.
- **Definition of done:** The repository round-trips the three dates independently, including unset values where permitted. Updating any one date neither overwrites nor derives the other two.
- **UT-003:** Verify partial-update mapping retains untouched fields and distinguishes omission from an allowed clear.
- **FT-003:** Seed three distinct dates, change each independently against the relational store, and read back all three after each write.

### TASK-004 — Provide protected attachment and version file access
- **Scope and files:** In `config/file-policy.yaml`, `src/server/files/storage.ts`, `src/server/files/policy.ts`, and `src/server/files/routes.ts`, implement the protected storage adapter, file type and size validation, and an authenticated download path. Check the linked record or assigned review before reading bytes; object identifiers are not access grants.
- **Depends on:** TASK-002, TASK-003; confirmed file limits and storage contract.
- **Definition of done:** Rejected uploads are not published or linked. Private files are retrieved only through an authorized association. A failure between storage and metadata persistence does not publish an incomplete file, and cleanup failures are surfaced.
- **UT-004:** Cover allowed and disallowed types, size boundaries, and cleanup on metadata-write failure.
- **FT-004:** Verify an allowed download and a denied direct link using a protected file fixture; verify the denial returns neither bytes nor restricted metadata.

### TASK-005 — Deliver requester intake and direct legal creation
- **Scope and files:** In `src/server/records/intake.ts`, `src/server/records/detail.ts`, `src/web/records/IntakePage.tsx`, and `src/web/records/RecordDetailPage.tsx`, build both creation flows and permission-scoped record detail. Requester intake captures title, type, description, priority, business unit, requested due date, and an optional attachment. Apply the confirmed required fields for direct creation.
- **Depends on:** TASK-002–TASK-004; confirmed field rules and requester-visible status fields.
- **Definition of done:** Valid submissions create one tracked record with the correct caller association. Invalid fields or attachments do not create a visible record. Requesters see only permitted fields on their own requests.
- **UT-005:** Cover valid input, missing required fields, invalid configured values, and rejected attachments.
- **FT-005:** Submit with and without an attachment, create a record as a legal team member, and compare the requester’s own-record view with a denied request for another requester’s record.

### TASK-006 — Assign and reassign the primary legal owner
- **Scope and files:** In `src/server/records/assignment.ts` and `src/web/records/AssignmentForm.tsx`, let authorized managers set or change an eligible primary legal owner and confirm the target completion date.
- **Depends on:** TASK-005; confirmed owner eligibility and manager scope.
- **Definition of done:** Assignment, reassignment, and target changes persist without altering the requested due date or ETA. The new ownership takes effect on subsequent requests.
- **UT-006:** Cover eligible and ineligible owners, invalid targets, and field isolation.
- **FT-006:** Assign and reassign a record with distinct dates, then verify the resulting ownership, the unchanged dates, and a denied out-of-scope assignment.

### TASK-007 — Capture owner progress without bypassing completion
- **Scope and files:** In `src/server/records/progress.ts` and `src/web/records/ProgressForm.tsx`, allow the current authorized owner to update workflow status, percent complete, next action, blockers, and ETA. Keep the requested due date and confirmed target read-only on this path. Reject transitions to completed through generic progress updates.
- **Depends on:** TASK-006; confirmed workflow states and transition rules.
- **Definition of done:** Valid progress persists and ETA updates leave both other dates intact. Invalid transitions and updates from a former owner leave the record unchanged.
- **UT-007:** Cover percentage boundaries, invalid transitions, and completion rejection on the progress path.
- **FT-007:** Update progress as the current owner, reassign the record, and verify that the former owner cannot submit an already-open form.

### TASK-008 — Upload and list immutable document versions
- **Scope and files:** In `db/migrations/002_versions.sql`, `src/server/documents/versions.ts`, and `src/web/records/VersionsPanel.tsx`, link each accepted upload to its record and an immutable version identifier. Use protected storage and permission-scoped listing and retrieval.
- **Depends on:** TASK-004, TASK-006.
- **Definition of done:** Uploading a later version leaves prior identifiers and contents unchanged. An unsuccessful upload does not appear in the version list.
- **UT-008:** Cover cross-record association rejection and failed-storage handling.
- **FT-008:** Upload two distinct versions, read both as an authorized caller, and verify an unrelated caller cannot list or retrieve them.

### TASK-009 — Submit and open a review for a specific version
- **Scope and files:** In `db/migrations/003_reviews.sql`, `src/server/reviews/tasks.ts`, and `src/web/reviews/ReviewPage.tsx`, let an authorized owner submit a selected version for the confirmed internal review or approval workflow. Persist the record, version, and approver assignment on each task.
- **Depends on:** TASK-008; confirmed review stages and approver assignment rules.
- **Definition of done:** Cross-record version submissions are rejected. An assigned approver opens exactly the submitted version, not the latest upload. Unassigned callers cannot open the review or its document through the review path.
- **UT-009:** Cover valid routing, an ineligible approver, and a version belonging to another record.
- **FT-009:** Submit version one, upload version two, then open the task as the assigned approver and verify it still serves version one. Repeat as an unassigned approver and verify denial.

### TASK-010 — Record version-linked decisions
- **Scope and files:** In `db/migrations/004_decisions.sql`, `src/server/reviews/decisions.ts`, and `src/web/reviews/DecisionForm.tsx`, record approve, reject, and request-changes outcomes with comments according to the confirmed workflow. Resolve the decision’s record and version from its task, not the submitted form.
- **Depends on:** TASK-009; confirmed comment and decision-transition rules.
- **Definition of done:** Decision history retains the task, assigned approver, record, and reviewed version. Permission is rechecked on submission; denial creates no decision or workflow change.
- **UT-010:** Cover each supported outcome, comment validation, and a decision on an ineligible task.
- **FT-010:** Record a decision on an earlier review after a later upload; verify the saved version link and that a caller whose assignment was revoked cannot submit a decision.

### TASK-011 — Enforce final-version and approval prerequisites
- **Scope and files:** In `db/migrations/005_final_version.sql`, `src/server/records/completion.ts`, and `src/web/records/CompletionPanel.tsx`, add final-version designation and one guarded completion operation. Check the recorded final version and all applicable approvals in the same transaction as the status transition. Generic write paths must reject completion or use this operation.
- **Depends on:** TASK-007, TASK-010; confirmed final-version designation and required-approval rules.
- **Definition of done:** An authorized owner can complete a record only when its recorded final version has all required approvals. Authorized callers receive specific unmet prerequisites; rejected transitions leave status unchanged.
- **UT-011:** Cover missing and cross-record final versions, incomplete approvals, approval of a different version, and valid completion.
- **FT-011:** Exercise the completion endpoint and generic progress path with unmet prerequisites, then complete successfully through the guarded operation. Verify a concurrent final-version change cannot carry an approval forward to a different version.

### TASK-012 — Build workload and summary views from one overdue rule
- **Scope and files:** In `src/server/reporting/overdue.ts`, `src/server/reporting/summary.ts`, `src/web/reporting/WorkloadPage.tsx`, and `src/web/reporting/SummaryPage.tsx`, implement authorized record selection, filters, field projection, and shared overdue classification using an explicit evaluation time and configured business time zone.
- **Depends on:** TASK-006, TASK-007, TASK-011; confirmed reporting scope, deadline boundary, and handling of completed or untargeted records.
- **Definition of done:** Managers can see permitted workload and deadlines. Workload and summary views agree for the same caller, record state, and evaluation time. Summary queries do not read document contents.
- **UT-012:** Cover before, at, and after the agreed deadline boundary, plus completed and untargeted records under the confirmed rules.
- **FT-012:** With a fixed clock, compare both views for boundary fixtures and verify out-of-scope records and fields are excluded.

### TASK-013 — Export only authorized summary data
- **Scope and files:** In `src/server/reporting/export.ts` and `src/web/reporting/SummaryPage.tsx`, implement the confirmed export format using the same authorized selection, field projection, filters, and overdue rule as the summary view. Stream the export without persisting an application-managed copy unless persistence is explicitly required.
- **Depends on:** TASK-012; confirmed format and identifier/title fields.
- **Definition of done:** Equivalent export inputs produce the same authorized records, fields, and overdue values as the report view. The export path does not retrieve or include document contents and checks current permission when requested.
- **UT-013:** Verify serialization of authorized fields and correct handling of format delimiters or escaping.
- **FT-013:** Parse the actual export and compare it with workload and summary outputs at a fixed time. Verify excluded records, fields, and known document content are absent; verify a denied caller receives no export.

### TASK-014 — Administer users and roles
- **Scope and files:** In `src/server/admin/access.ts` and `src/web/admin/AccessPage.tsx`, implement the confirmed user and role management operations and connect persisted grants to current permission resolution.
- **Depends on:** TASK-002; confirmed identity ownership and delegation rules.
- **Definition of done:** Authorized Legal Admins can manage users and roles within the confirmed policy. A revoked grant is no longer honored on the next protected request, including in an already-open session.
- **UT-014:** Cover valid grant changes, unknown roles, and disallowed grant changes.
- **FT-014:** Change a grant as an authorized admin, verify its effect on a protected operation in an existing session, and verify an unauthorized admin-endpoint request changes no grants.

### TASK-015 — Administer workflow settings and legal records
- **Scope and files:** In `src/server/admin/workflow.ts`, `src/server/admin/records.ts`, and `src/web/admin/WorkflowPage.tsx`, expose approved settings and all-record administration. Route administrative field and status changes through the shared record and completion services. Apply confirmed rules for how settings changes affect in-flight reviews.
- **Depends on:** TASK-011, TASK-014; confirmed settings, administrative edit permissions, and behavior for existing reviews.
- **Definition of done:** Admins can perform the approved operations without rewriting review history or merging deadline fields. Every admin path that can complete a record enforces the same final-version and approval prerequisites as the owner path.
- **UT-015:** Cover invalid settings, application of the confirmed in-flight policy, and administrative status routing.
- **FT-015:** Exercise every completion-capable admin route with no final version, missing approvals, and approvals for another version. Verify unchanged status in each case and success through the permitted route when prerequisites are met.

### TASK-016 — Verify protected deployment and release boundaries
- **Scope and files:** In `deploy/environments/`, `deploy/data-protection.yaml`, and `src/server/config/security.ts`, configure isolated environments, encrypted application-controlled connections, private persistence, and encryption at rest. Inventory all covered data paths and storage locations, including temporary files, backups, or saved exports if used.
- **Depends on:** TASK-001–TASK-015 for full release verification; infrastructure configuration can start once hosting, identity, network, and key-management choices are confirmed.
- **Definition of done:** Staging evidence shows records, attachments, versions, and reports are not transferred over plaintext connections or persisted unencrypted. Production legal data is isolated from nonproduction. The release suite covers all protected interfaces and verifies denial without disclosure or mutation.
- **UT-016:** Verify configuration validation rejects plaintext data endpoints and missing required storage-protection declarations.
- **FT-016:** Verify deployed transport and encryption settings against the inventory. Exercise every protected interface with missing and invalid credentials and an authorized control; run representative allowed and denied record, file, review, export, and admin operations and compare affected state before and after denied writes.

## Definition of done

- Every supplied capability (`US-001`–`US-010`), architecture component (`ARCH-COMP-001`–`ARCH-COMP-006`), and approved NFR (`NFR-001`–`NFR-010`) has implementation and passing verification evidence. Tests use synthetic records, documents, and reports.
- The release suite demonstrates independent dates, review links that survive later uploads, completion guards on owner and admin paths, and agreement across workload, summary, and export for the same authorized caller, record state, and evaluation time.
- The confirmed permission matrix and workflow contracts are recorded, and the deployment inventory verifies encryption in transit and at rest before real legal data is accepted. Unspecified service levels are not presented as achieved.
- Electronic signatures, authoring/redlining, external business integrations, historical migration, and Phase 2 service separation are outside this plan.