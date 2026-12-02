# Epics, Features & User Stories

## Traceability Matrix

| Story | Feature | Epic | PRD-FR | BRD-REQ |
|---|---|---|---|---|
| US-001 | FEATURE-001 | EPIC-001 | PRD-FR-001 | BRD-REQ-001 |
| US-002 | FEATURE-001 | EPIC-001 | PRD-FR-001 | BRD-REQ-001 |
| US-003 | FEATURE-002 | EPIC-001 | PRD-FR-002 | BRD-REQ-002 |
| US-004 | FEATURE-003 | EPIC-001 | PRD-FR-003 | BRD-REQ-003 |
| US-005 | FEATURE-003 | EPIC-001 | PRD-FR-003 | BRD-REQ-003 |
| US-006 | FEATURE-004 | EPIC-002 | PRD-FR-004 | BRD-REQ-004 |
| US-007 | FEATURE-004 | EPIC-002 | PRD-FR-004 | BRD-REQ-004 |
| US-008 | FEATURE-005 | EPIC-002 | PRD-FR-005 | BRD-REQ-005 |
| US-009 | FEATURE-005 | EPIC-002 | PRD-FR-005 | BRD-REQ-005 |
| US-010 | FEATURE-006 | EPIC-002 | PRD-FR-006 | BRD-REQ-006 |
| US-011 | FEATURE-007 | EPIC-003 | PRD-FR-007 | BRD-REQ-007 |
| US-012 | FEATURE-008 | EPIC-003 | PRD-FR-008 | BRD-REQ-008 |
| US-013 | FEATURE-009 | EPIC-004 | PRD-FR-009 | BRD-REQ-009 |
| US-014 | FEATURE-010 | EPIC-004 | PRD-FR-009 | BRD-REQ-009 |
| US-015 | FEATURE-010 | EPIC-004 | PRD-FR-009 | BRD-REQ-009 |

## Epic

- **EPIC-001 — Intake, ownership, and progress.** **Goal:** Keep legal work in one record and give each stakeholder the status information they are permitted to see. **Traces to:** PRD-FR-001, PRD-FR-002, PRD-FR-003.

### Feature

- **FEATURE-001 — Request intake and direct creation.** **Traces to:** PRD-FR-001.

#### User Stor

#### US-001 — As a Business Requester, I want to submit a legal request so that the legal team can track it

- **Traces to:** PRD-FR-001.
- **Dependencies:** None stated. **Estimate:** M (proposed).

##### Acceptance criteria

- Given an authenticated requester provides a valid title, type, description, priority, business unit, and requested due date, When they submit with no attachment or with an allowed attachment, Then one central record is created per submission with the supplied data and any supplied attachment.
- Given a submission omits any one of the six required fields, contains an invalid due date, or includes a disallowed attachment, When the requester submits, Then no record is created and the affected field or attachment is identified.

#### US-002 — As a Legal Team Member, I want to create a record directly so that work can be tracked without a requester submission

- **Traces to:** PRD-FR-001.
- **Dependencies:** Confirmation of direct-create required fields (proposed). **Estimate:** S (proposed).

##### Acceptance criteria

- Given an authenticated Legal Team Member satisfies the agreed direct-create validation rules, When they create a record, Then a central tracking record is saved without requiring a requester submission.

### Feature

- **FEATURE-002 — Owner assignment and target dates.** **Traces to:** PRD-FR-002.

#### User Stor

#### US-003 — As a Legal Manager, I want to assign an owner and confirm a target date so that accountability and deadlines are clear

- **Traces to:** PRD-FR-002.
- **Dependencies:** A record created through US-001 or US-002 (proposed). **Estimate:** M (proposed).

##### Acceptance criteria

- Given a manager can access a record with no owner or no confirmed target, When they review it, Then each missing value is shown as unset rather than inferred from another value.
- Given an authorized manager assigns an eligible owner and confirms a target, When the manager saves, Then the record shows exactly one primary owner and displays the confirmed target separately from the requested due date.
- Given an open record owned by A, When the manager reassigns it to eligible owner B and changes the confirmed target, Then only B is the primary owner, the record appears under B rather than A in workload, and the requested due date and ETA are unchanged.

### Feature

- **FEATURE-003 — Owner progress and requester visibility.** **Traces to:** PRD-FR-003.

#### User Stor

#### US-004 — As the current primary owner, I want to update progress so that the record reflects the state of the work

- **Traces to:** PRD-FR-003.
- **Dependencies:** US-003 (proposed). **Estimate:** M (proposed).

##### Acceptance criteria

- Given the current owner enters valid values and an allowed workflow transition, When they save and reopen the record, Then the saved workflow status, percentage complete, next action, blockers, and ETA are shown, and neither of the other dates changes.
- Given otherwise valid progress updates, When the owner submits 0% or 100%, Then percentage validation accepts them; When the owner submits a value below 0% or above 100%, Then the update is rejected without changing saved progress.
- Given a disallowed status transition or an attempted completion with an unmet prerequisite, When the owner submits an ordinary progress update, Then the status remains unchanged.

#### US-005 — As a Business Requester, I want to see permitted updates on my requests so that I can track their progress

- **Traces to:** PRD-FR-003.
- **Dependencies:** US-001 and confirmation of requester-visible fields (proposed). **Estimate:** M (proposed).

##### Acceptance criteria

- Given the requester owns a request with both permitted and restricted information, When they open the status view or request the record directly, Then only fields allowed by the agreed permissions are returned. Internal documents, blockers, and review comments are excluded by default under the PRD assumption.
- Given a request belongs to a different requester, When the first requester attempts to open or retrieve it directly, Then access is denied without disclosing record data.

## Epic

- **EPIC-002 — Document review and completion.** **Goal:** Keep decisions tied to the exact versions reviewed and close records only when the final version has all required approvals. **Traces to:** PRD-FR-004, PRD-FR-005, PRD-FR-006.

### Feature

- **FEATURE-004 — Version history and review submission.** **Traces to:** PRD-FR-004.

#### User Stor

#### US-006 — As the current primary owner, I want to upload successive document versions so that prior versions remain available

- **Traces to:** PRD-FR-004.
- **Dependencies:** US-003 and confirmation of permitted file types and sizes (proposed). **Estimate:** M (proposed).

##### Acceptance criteria

- Given V1 is stored on the record, When the current owner uploads an allowed V2, Then version history lists both versions and an authorized user can retrieve the original V1 and the new V2 separately.

#### US-007 — As the current primary owner, I want to submit a specific version so that the assigned approver reviews the intended document

- **Traces to:** PRD-FR-004.
- **Dependencies:** US-006 and confirmation of approver assignment rules (proposed). **Estimate:** M (proposed).

##### Acceptance criteria

- Given V2 belongs to the record, When the current owner submits V2 under the agreed workflow, Then a task identifies V2 and the assigned approver; after V3 is uploaded, the task still opens V2 for that approver.
- Given a version does not exist or belongs to another record, When the owner tries to submit it for review, Then no review task is created.

### Feature

- **FEATURE-005 — Review decisions and resubmission.** **Traces to:** PRD-FR-005.

#### User Stor

#### US-008 — As an assigned Approver, I want to record my decision and comments so that the owner knows the outcome

- **Traces to:** PRD-FR-005.
- **Dependencies:** US-007 and confirmation of comment requirements (proposed). **Estimate:** M (proposed).

##### Acceptance criteria

- Given an assigned approver opens a task, When they save approve, reject, or request changes with valid comments, Then the owner can retrieve the saved outcome, comments, deciding approver, and exact reviewed version for each outcome.
- Given another approver is not assigned to the task, When they attempt to submit a decision, Then the action is denied and no decision is created or changed.

#### US-009 — As the current primary owner, I want to resubmit a revised version so that it receives its own decision

- **Traces to:** PRD-FR-005.
- **Dependencies:** US-006, US-007, US-008 (proposed). **Estimate:** S (proposed).

##### Acceptance criteria

- Given a version was rejected or returned for changes, When the owner uploads and submits a revision, Then a new task references the revised version with no inherited decision, and the prior decision remains linked to the prior version.

### Feature

- **FEATURE-006 — Completion controls.** **Traces to:** PRD-FR-006.

#### User Stor

#### US-010 — As the current primary owner, I want to complete a record only when its final version is approved so that the completed status is reliable

- **Traces to:** PRD-FR-006.
- **Dependencies:** US-006, US-008, and confirmation of final-version designation and required approval rules (proposed). **Estimate:** L (proposed).

##### Acceptance criteria

- Given the record references a stored final version on that record and all required approvals apply to that version, When the current owner requests completion, Then the completed status is saved.
- Given the final version is missing, a required approval is missing, or a required approval applies only to a superseded version, When completion is requested through any status-changing route, including ordinary progress updates and administrative edits, Then completion is blocked and the status is unchanged. The authorized owner is told which prerequisite is unmet.

## Epic

- **EPIC-003 — Workload and reporting.** **Goal:** Show managers where work is assigned and which deadlines need attention, with exports that match the report. **Traces to:** PRD-FR-007, PRD-FR-008.

### Feature

- **FEATURE-007 — Workload and overdue monitoring.** **Traces to:** PRD-FR-007.

#### User Stor

#### US-011 — As a Legal Manager, I want to see open work by owner and deadline so that I can identify unassigned and overdue items

- **Traces to:** PRD-FR-007.
- **Dependencies:** US-003 and confirmation of team boundaries and business time zone (proposed). **Estimate:** M (proposed).

##### Acceptance criteria

- Given records include authorized and unauthorized open work, When the manager opens the team workload view, Then only authorized open records appear, grouped by current primary owner, with unassigned records identifiable.
- Given open records with confirmed targets of yesterday, today, and tomorrow in the agreed business time zone, an open record with no confirmed target, and a completed record with a past target, When deadlines are classified, Then only the open record due yesterday is overdue, and due-today and no-target records are distinguishable.
- Given a record's confirmed target and completion status are unchanged, When its ETA or requested due date differs, Then neither value affects its overdue classification.

### Feature

- **FEATURE-008 — Authorized summary exports.** **Traces to:** PRD-FR-008.

#### User Stor

#### US-012 — As a Legal Manager, I want to export my authorized summary so that I can share the same figures I see in the report

- **Traces to:** PRD-FR-008.
- **Dependencies:** US-011 and confirmation of export format and record identification (proposed). **Estimate:** M (proposed).

##### Acceptance criteria

- Given the report source includes authorized and unauthorized records, When an authorized manager exports the report, Then it contains exactly the displayed authorized rows and matches their title or record identifier as agreed, type, business unit, priority, owner, workflow status, confirmed target, ETA, and overdue indicator. The indicator uses the same classification as workload.
- Given a report row lacks an owner or confirmed target, When exported, Then those values remain unset rather than being inferred or substituted. The export contains no unauthorized data or document contents.

## Epic

- **EPIC-004 — Administration and confidentiality.** **Goal:** Let Legal Admins manage the application while protecting legal information across every access path. **Traces to:** PRD-FR-009; PRD-NFR-001.

### Feature

- **FEATURE-009 — Legal administration.** **Traces to:** PRD-FR-009.

#### User Stor

#### US-013 — As a Legal Admin, I want to manage users, roles, workflow settings, and records so that I can administer legal operations

- **Traces to:** PRD-FR-009.
- **Dependencies:** Confirmation of permitted administrative record edits and workflow settings (proposed). **Estimate:** L (proposed).

##### Acceptance criteria

- Given an authenticated Legal Admin, When they create or update a user or role, update workflow settings, or make a permitted edit to any legal record, Then each valid change persists and is visible in the corresponding authorized view.
- Given a record lacks a completion prerequisite, When a Legal Admin tries to mark it complete through record management, Then the edit is rejected and the status is unchanged.

### Feature

- **FEATURE-010 — Access enforcement and data protection.** **Traces to:** PRD-FR-009; PRD-NFR-001.

#### User Stor

#### US-014 — As a Legal Admin, I want permissions enforced on every protected operation so that direct access cannot bypass role or record restrictions

- **Traces to:** PRD-FR-009; PRD-NFR-001.
- **Dependencies:** Confirmation of the role-and-record permission matrix (proposed). **Estimate:** L (proposed).

##### Acceptance criteria

- Given the agreed role-and-record permission matrix, When allowed and denied record reads and writes, file retrievals, approval actions, and exports are exercised through both the UI and direct requests, Then allowed operations succeed, denied reads disclose no restricted information, and denied writes leave state unchanged.
- Given a user is unauthenticated or loses permission after opening a protected screen, When they submit a protected action or follow a direct record, file, or report link, Then the server checks current access and denies the request without disclosing restricted data or changing state.

#### US-015 — As a Legal Admin, I want legal data protected in transit and at rest so that it remains confidential

- **Traces to:** PRD-FR-009; PRD-NFR-001.
- **Dependencies:** None stated. **Estimate:** L (proposed).

##### Acceptance criteria

- Given the deployed application's data flows and configuration, When protection is reviewed for legal records, attachments, document versions, and reports, including any export retained by the application, Then each data class has verifiable protection in transit and at rest.

## Open Questions

- Confirm the permission matrix, team reporting boundaries, requester-visible fields, and permitted administrative record edits.
- Confirm document types, priority values, direct-create required fields, workflow states and transitions, and permitted file types and sizes.
- Define how approvers are assigned, which approvals are required, whether comments are mandatory for any outcome, and who can designate or change the final version and when.
- Confirm the business time zone, export format, and whether the export uses the record title, identifier, or both. No identity provider or storage platform is mandated.