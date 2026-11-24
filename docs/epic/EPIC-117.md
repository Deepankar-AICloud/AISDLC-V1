# Traceability Matrix

| Story | Feature | Epic | PRD-FR | BRD-REQ |
|---|---|---|---|---|
| US-001 | FEATURE-001 | EPIC-001 | PRD-FR-001 | BRD-REQ-001 |
| US-002 | FEATURE-002 | EPIC-001 | PRD-FR-002 | BRD-REQ-002 |
| US-003 | FEATURE-003 | EPIC-002 | PRD-FR-003 | BRD-REQ-003 |
| US-004 | FEATURE-004 | EPIC-002 | PRD-FR-004 | BRD-REQ-004 |
| US-005 | FEATURE-005 | EPIC-003 | PRD-FR-005 | BRD-REQ-005 |

All PRD functional requirements (PRD-FR-001–005) appear in the matrix and trace to their BRD requirements. PRD non-functional requirements are included as acceptance criteria where applicable; their source requirements are BRD-REQ-005–007.

# Epic

### EPIC-001 — Performing everyday calculations
**Goal:** Enable users to calculate with basic arithmetic, decimals, and percentages.  
**Traces to:** PRD-FR-001, PRD-FR-002

### EPIC-002 — Editing calculations and handling errors
**Goal:** Let users edit entries and receive clear handling of invalid calculations.  
**Traces to:** PRD-FR-003, PRD-FR-004

### EPIC-003 — Using the calculator reliably and privately
**Goal:** Make all in-scope calculator functions available without authentication or collection of personal or sensitive information.  
**Traces to:** PRD-FR-005

# Feature

### FEATURE-001 — Basic arithmetic
**Traces to:** PRD-FR-001

### FEATURE-002 — Decimal and percentage calculations
**Traces to:** PRD-FR-002

### FEATURE-003 — Clear and editing controls
**Traces to:** PRD-FR-003

### FEATURE-004 — Invalid calculation handling
**Traces to:** PRD-FR-004

### FEATURE-005 — Unauthenticated calculator access
**Traces to:** PRD-FR-005

# User Stor

#### US-001 — As a calculator user (proposed), I want to perform basic arithmetic so that I can calculate everyday results
- **Traces to:** PRD-FR-001
- **Acceptance criteria:**
  - Given integer operands and one of addition, subtraction, multiplication, or division, when I evaluate the calculation, then the displayed result matches the stakeholder-approved reference result and accuracy criterion.
  - Given decimal operands and one of the four operations, when I evaluate the calculation, then the result matches the stakeholder-approved reference result and accuracy criterion.
- **Dependencies:** Accuracy criterion and reference results require stakeholder confirmation (proposed).
- **Estimate:** M (proposed)

#### US-002 — As a calculator user (proposed), I want to enter decimal values and calculate percentages so that I can work with non-integer amounts
- **Traces to:** PRD-FR-002
- **Acceptance criteria:**
  - Given a decimal calculation, when I evaluate it, then the displayed result matches stakeholder-approved expected results and confirmed accuracy and display-precision criteria.
  - Given a percentage calculation, when I evaluate it, then the result matches stakeholder-approved expected results for the confirmed percentage semantics.
  - Given percentage semantics, accuracy, or display precision are not confirmed, when release validation is performed, then these criteria remain open and are not treated as approved behavior.
- **Dependencies:** Percentage semantics, accuracy, display precision, and expected results require stakeholder confirmation (proposed).
- **Estimate:** M (proposed)

#### US-003 — As a calculator user (proposed), I want to clear or edit my entry so that I can correct a calculation
- **Traces to:** PRD-FR-003
- **Acceptance criteria:**
  - Given an entry and, where applicable, a selected operation, when I use C, then the current entry and pending operation behave according to the stakeholder-confirmed specification.
  - Given an entry or calculation in progress, when I use AC, then the calculation state behaves according to the stakeholder-confirmed specification.
  - Given a current entry, when I use delete/backspace, then the entry behaves according to the stakeholder-confirmed specification.
  - Given each control is tested during entry and after operation selection, when its behavior is compared with the confirmed specification, then all tests pass.
- **Dependencies:** C, AC, and delete/backspace behaviors require stakeholder confirmation (proposed).
- **Estimate:** M (proposed)

#### US-004 — As a calculator user (proposed), I want invalid calculations to show a clear error so that I can recognize and recover from them
- **Traces to:** PRD-FR-004
- **Acceptance criteria:**
  - Given a division-by-zero calculation, when I evaluate it, then the calculator displays a clear error indication, not a valid numeric result.
  - Given an invalid calculation, when the error is displayed, then the application remains usable and does not crash.
  - Given an error occurs, when recovery behavior is tested, then it matches the stakeholder-confirmed behavior; unconfirmed recovery behavior remains an open question.
- **Dependencies:** Error-recovery behavior requires stakeholder confirmation (proposed).
- **Estimate:** M (proposed)

#### US-005 — As a calculator user (proposed), I want to use all in-scope calculator functions without signing in so that I can calculate without creating an account
- **Traces to:** PRD-FR-005
- **Acceptance criteria:**
  - Given I open the calculator, when I use any in-scope function, then I can do so without signing in or creating an account.
  - Given the application is tested before release, when outgoing network traffic, browser storage, analytics and telemetry, server-side logs, and other collection paths are reviewed, then no personal or sensitive user information is collected.
  - Given agreed modern desktop and mobile browsers and viewport sizes, when the calculator is tested at each target, then controls and results remain visible and usable without horizontal page scrolling. Browser versions and viewport targets are recorded; proposed baselines remain subject to stakeholder confirmation.
  - Given normal usage and the pre-release functional test suite, when release validation is completed, then no application crashes are found and at least 95% of functional test cases pass.
- **Dependencies:** Supported browser versions and viewport targets require stakeholder confirmation (proposed).
- **Estimate:** M (proposed)