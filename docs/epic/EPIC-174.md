# Epics, Features & User Stories

## Traceability Matrix

| Story | Feature | Epic | PRD-FR | BRD-REQ |
|---|---|---|---|---|
| US-001 | FEATURE-001 | EPIC-001 | PRD-FR-001 | BRD-REQ-001 |
| US-002 | FEATURE-001 | EPIC-001 | PRD-FR-001 | BRD-REQ-001 |
| US-003 | FEATURE-002 | EPIC-001 | PRD-FR-002 | BRD-REQ-002 |
| US-004 | FEATURE-002 | EPIC-001 | PRD-FR-003 | BRD-REQ-003 |
| US-005 | FEATURE-003 | EPIC-001 | PRD-FR-007 | BRD-REQ-007 |
| US-006 | FEATURE-004 | EPIC-002 | PRD-FR-004 | BRD-REQ-004 |
| US-007 | FEATURE-004 | EPIC-002 | PRD-FR-005 | BRD-REQ-005 |
| US-008 | FEATURE-004 | EPIC-002 | PRD-FR-005 | BRD-REQ-005 |
| US-009 | FEATURE-005 | EPIC-002 | PRD-FR-006 | BRD-REQ-006 |
| US-010 | FEATURE-006 | EPIC-003 | PRD-FR-008 | BRD-REQ-008 |
| US-011 | FEATURE-006 | EPIC-003 | PRD-FR-009 | BRD-REQ-009 |
| US-012 | FEATURE-007 | EPIC-003 | PRD-FR-010 | BRD-REQ-010 |
| US-013 | FEATURE-007 | EPIC-003 | PRD-FR-010 | BRD-REQ-010 |
| US-014 | FEATURE-007 | EPIC-003 | PRD-FR-010 | BRD-REQ-010 |

All 10 functional requirements are covered, and every story maps to both a PRD and a BRD requirement in the approved PRD-174.

### Acceptance criteria

Shared non-functional criteria supplement the story criteria below.

| Requirement | Applies to | Given / When / Then |
|---|---|---|
| PRD-NFR-001 → BRD-REQ-011 | All stories | Given an authenticated user with the required role and resource-level permission, when they make a valid in-scope request, then the server permits it. Given an unauthenticated or out-of-scope caller, when they attempt the same action, including via a direct endpoint or link, then the server denies it without exposing protected data or confirming the existence of a resource the caller is not allowed to know about. Stakeholder status alone grants no access. |
| PRD-NFR-002 → BRD-REQ-012 | US-001, US-002, US-006, US-011 | Given a deployed application with stored records, attachments, and document versions, when transport and storage configuration are inspected, then encryption is verified in transit and at rest for all three. Given an anonymous or unauthorized caller, when they request a stored document or export directly, then no file is returned. |
| PRD-NFR-003 → BRD-REQ-013 | US-003, US-008, US-009, US-011, US-012, US-013 | Given a successful owner assignment or reassignment, target-date change, approval decision, completion, export, administrative role change, or workflow change, when an authorized reader inspects history, then a matching entry contains the actor, timestamp, and affected record, export scope, or setting. Given a caller without history access, when they request those entries, then none are returned. |

## Epic

- **EPIC-001 — Intake, ownership, and progress**  
  **Goal:** Centralize incoming legal work and make ownership, progress, and permitted status updates visible.  
  **Traces to:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-FR-007

### Feature

- **FEATURE-001 — Request intake and legal record creation**  
  **Traces to:** PRD-FR-001

#### User Stor

#### US-001 — As a Business Requester, I want to submit a legal request so that the legal team can act on it

- **Traces to:** PRD-FR-001
- **Dependencies:** Approved intake attachment rules (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given an authorized Business Requester supplies title, type, description, priority, business unit, and requested due date, when they submit with no attachment or with a permitted attachment, then a record identifier is returned and no confirmed target date is inferred.
- Given any one of the six required fields is omitted or a supplied attachment is not permitted, when the requester submits, then the response identifies the invalid field or file and no record is created.

#### US-002 — As a Legal Team Member, I want to create a legal record directly so that work can be tracked without a requester submission

- **Traces to:** PRD-FR-001
- **Dependencies:** Approved required fields for direct creation (open in PRD)
- **Estimate:** S (proposed)

##### Acceptance criteria

- Given an authorized Legal Team Member supplies valid input under the agreed direct-creation rules, when they submit it, then a legal record is created and its identifier is returned. No requester submission is required.

### Feature

- **FEATURE-002 — Assignment and progress tracking**  
  **Traces to:** PRD-FR-002, PRD-FR-003

#### User Stor

#### US-003 — As a Legal Manager, I want to review requests, assign one primary owner, and confirm the target date so that each item has clear accountability

- **Traces to:** PRD-FR-002
- **Dependencies:** US-001 or US-002 (proposed)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given an in-scope request with a requested due date and neither an owner nor a confirmed target, when the manager reviews it, then both values are shown as missing rather than inferred.
- Given an in-scope record, when the manager initially assigns it or reassigns it, then exactly one primary owner is displayed; on reassignment, the new owner replaces the old one.
- Given an update would leave multiple primary owners, when the manager submits it, then the update is rejected and the existing assignment is unchanged.
- Given a record with a requested due date, when the manager confirms or changes the target date, then the target changes and the requested due date does not.

#### US-004 — As the primary legal owner, I want to update progress and ETA so that the current state and forecast are visible

- **Traces to:** PRD-FR-003
- **Dependencies:** US-003 and US-009 (proposed); approved workflow statuses, transitions, and ETA input rules (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given an assigned record, when its authorized owner saves a supported status, percentage complete, next action, blockers, and ETA, then a subsequent authorized read returns all five saved values.
- Given a record with a requested due date and a confirmed target, when the owner changes the ETA, then all three dates remain separately labeled and neither of the other dates changes.
- Given an otherwise valid update, when the owner saves 0% or 100%, then the value is accepted and does not by itself mark the record completed. When the owner submits a percentage below 0% or above 100%, or an unsupported status, then the update is rejected.
- Given an unmet completion condition, when the owner attempts to set the record to completed through a generic status update, then the record remains open.

### Feature

- **FEATURE-003 — Requester status visibility**  
  **Traces to:** PRD-FR-007

#### User Stor

#### US-005 — As a Business Requester, I want to see permitted updates on my own requests so that I can track progress without asking the legal team

- **Traces to:** PRD-FR-007
- **Dependencies:** US-001 and US-004 (proposed); approved requester visibility and file access rules (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given a requester opens their own request, when the status view loads, then it shows the permitted updates and excludes internal review comments and document versions by default.
- Given a requester asks for another requester’s record or for non-permitted content on their own record, when they navigate through the UI or use a direct link or download request, then no restricted record data, file, or comment is returned.

## Epic

- **EPIC-002 — Versioned review and controlled completion**  
  **Goal:** Preserve the document and decision history and close work only when its final version satisfies the approval rules.  
  **Traces to:** PRD-FR-004, PRD-FR-005, PRD-FR-006

### Feature

- **FEATURE-004 — Document versions and approval decisions**  
  **Traces to:** PRD-FR-004, PRD-FR-005

#### User Stor

#### US-006 — As the primary legal owner, I want to upload successive document versions so that prior versions remain available

- **Traces to:** PRD-FR-004
- **Dependencies:** US-003 (proposed); approved upload types and sizes (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given a record already has a version, when its authorized owner uploads another permitted file, then authorized users can identify and retrieve both distinct versions, and any existing review still points to its original version. No approval transfers to the new version.
- Given an invalid file, an unauthorized caller, or an unsuccessful upload, when the upload is attempted, then no new version appears as saved and prior versions are unchanged.

#### US-007 — As the primary legal owner, I want to submit a specific version for review so that approvers know exactly which document to assess

- **Traces to:** PRD-FR-005
- **Dependencies:** US-006 (proposed); approved approver assignment rules (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given an authorized owner selects an existing version on their record, when they submit it for review, then the submission identifies that version and the assigned Approver can retrieve it once assigned.
- Given the selected version is missing or belongs to another record, when the owner attempts submission, then it is rejected and no review is created.
- Given an earlier version has a decision with comments, when the owner submits a revision, then the earlier decision and comments remain linked to the earlier version and do not satisfy the revision’s approval requirements.

#### US-008 — As an assigned Approver, I want to record my decision and comments so that the owner knows whether the reviewed version can proceed

- **Traces to:** PRD-FR-005
- **Dependencies:** US-007 (proposed); approved rules for when comments are mandatory (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given an Approver is assigned to a review, when they submit an approval, rejection, or request for changes with comments, then the decision and comments are linked to the exact reviewed version and are visible to the authorized owner.
- Given an open record, when its review is rejected or changes are requested, then the record remains open.
- Given a user is not assigned to the review, when they attempt to submit a decision, then the action is denied and no decision is recorded.

### Feature

- **FEATURE-005 — Final version and completion gate**  
  **Traces to:** PRD-FR-006

#### User Stor

#### US-009 — As the primary legal owner, I want to record the final version and close the record only when it meets the approval rules so that completion reflects the correct document

- **Traces to:** PRD-FR-006
- **Dependencies:** US-006 and US-008 (proposed); approved workflow approval requirements (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given an authorized owner selects an existing version on the record, when they save it as final, then the final-version reference identifies that exact version. A missing version or a version from another record is rejected without changing the saved reference.
- Given no final version is recorded, or a required approval for that exact version is missing, when the owner requests completion, then the record remains open and the response identifies the unmet condition. Approval of an earlier version does not satisfy the gate.
- Given the final version is recorded and every required approval for that version is present, when the owner requests completion, then the record is marked completed and its completion date is recorded. If the workflow requires no approvals, the final version is still required.

## Epic

- **EPIC-003 — Workload, reporting, and legal administration**  
  **Goal:** Give managers visibility into workload and delays, and give Legal Admins controlled access to team records and settings.  
  **Traces to:** PRD-FR-008, PRD-FR-009, PRD-FR-010

### Feature

- **FEATURE-006 — Workload monitoring and summary export**  
  **Traces to:** PRD-FR-008, PRD-FR-009

#### User Stor

#### US-010 — As a Legal Manager, I want to see open work grouped by owner and flagged by target status so that I can spot gaps and delays

- **Traces to:** PRD-FR-008
- **Dependencies:** US-003 and US-009 (proposed); agreed business time zone (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given an authorized team contains assigned and unassigned open records, when the manager opens the workload view, then assigned records appear under their primary owners and unassigned records appear separately.
- Given a dataset includes an open item with a past confirmed target and future ETA, an open item due today, an open item with no confirmed target and a past requested due date or ETA, and a completed item with a past target, when the workload view is evaluated in the agreed business time zone, then only the first item is overdue and the missing target is identified separately.
- Given a record remains open on its confirmed target date, when the date ends in the agreed business time zone, then the item changes from not overdue to overdue.

#### US-011 — As a Legal Manager, I want to export my authorized summary so that I can share workload status without exposing documents or internal comments

- **Traces to:** PRD-FR-009
- **Dependencies:** US-004 and US-010 (proposed); approved export format (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given a fixed reporting dataset with in-scope and out-of-scope records, when an authorized manager exports the summary, then the rows and values match their authorized reporting view. The export contains record identifier, type, owner, workflow status, target date, ETA, and overdue indicator; it contains no document contents or internal review comments.
- Given missing owners, targets, or ETAs, when the summary is exported, then those values remain missing and overdue indicators follow the same rule as the manager view.
- Given an unauthorized export or download attempt, or a failure during generation, when the operation is attempted, then no file is delivered to the unauthorized caller and no failed or partial export is reported as successful.

### Feature

- **FEATURE-007 — Legal administration**  
  **Traces to:** PRD-FR-010

#### User Stor

#### US-012 — As a Legal Admin, I want to manage users and role assignments so that team access stays current

- **Traces to:** PRD-FR-010
- **Dependencies:** Approved identity service, provisioning ownership, and supported user and role actions (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given an authorized Legal Admin, when they view users or roles and submit an allowed change in either area, then the saved change is visible on a subsequent authorized read.
- Given an invalid change or a non-admin caller, when a user or role administration action is attempted through the UI or directly through the API, then the action is rejected and no change is saved.

#### US-013 — As a Legal Admin, I want to manage workflow settings so that the application follows the approved legal process

- **Traces to:** PRD-FR-010
- **Dependencies:** Approved workflow settings and rules for applying changes to in-flight records and approvals (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given an authorized Legal Admin, when they view workflow settings and save a valid change to a supported setting, then a subsequent authorized read returns the saved value.
- Given an invalid change or a non-admin caller, when a workflow administration action is attempted through the UI or directly through the API, then it is rejected and no setting changes.

#### US-014 — As a Legal Admin, I want to manage records across the team so that I can maintain records regardless of who owns them

- **Traces to:** PRD-FR-010
- **Dependencies:** US-009 (proposed); approved record administration actions, including whether deletion is supported (open in PRD)
- **Estimate:** M (proposed)

##### Acceptance criteria

- Given an authorized Legal Admin and records owned by different team members, when the admin views those records and applies an allowed change to each, then both records are accessible and subsequent authorized reads return the saved changes.
- Given an invalid change or a non-admin caller, when a record administration action is attempted through the UI or directly through the API, then it is rejected without mutation.
- Given a record has an unmet completion condition, when an administrative operation attempts to mark it completed, then the record remains open.

## Open questions

- Which workflow statuses and transitions are supported, how are approvers assigned, which approvals are required, when are comments mandatory, and how do workflow changes affect in-flight records and approvals?
- Which fields can requesters see, who can access documents, attachments, and audit history, and which fields are required for direct legal record creation?
- Which upload types and sizes, export format, date and ETA input rules, and business time zone are approved?
- Which identity and storage services are approved, who owns provisioning, what retention rules apply, and which administrative actions, including user provisioning and record deletion, are supported?