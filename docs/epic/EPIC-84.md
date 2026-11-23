# Traceability Matrix

| Story | Feature | Epic | PRD-FR | BRD-REQ |
|---|---|---|---|---|
| US-001 | FEATURE-001 | EPIC-001 | PRD-FR-001 | BRD-REQ-001 |
| US-002 | FEATURE-002 | EPIC-001 | PRD-FR-002 | BRD-REQ-002 |
| US-003 | FEATURE-003 | EPIC-001 | PRD-FR-003 | BRD-REQ-003 |
| US-004 | FEATURE-004 | EPIC-001 | PRD-FR-004 | BRD-REQ-004 |
| US-005 | FEATURE-005 | EPIC-001 | PRD-FR-005 | BRD-REQ-005 |
| US-006 | FEATURE-006 | EPIC-001 | PRD-FR-006 | BRD-REQ-006 |

## Epic

### EPIC-001 — Everyday calculator
**Goal:** Enable users to perform everyday calculations quickly and accurately in a browser.
**Traces to:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-FR-004, PRD-FR-005, PRD-FR-006

## Feature

### FEATURE-001 — Basic arithmetic
**Traces to:** PRD-FR-001

### FEATURE-002 — Decimal calculations
**Traces to:** PRD-FR-002

### FEATURE-003 — Percentage calculations
**Traces to:** PRD-FR-003

### FEATURE-004 — Entry and calculation controls
**Traces to:** PRD-FR-004

### FEATURE-005 — Keyboard and mouse interaction
**Traces to:** PRD-FR-005

### FEATURE-006 — Results and error handling
**Traces to:** PRD-FR-006

## User Stor

#### US-001 — As an end user, I want to perform basic arithmetic so that I can calculate everyday values.
- **Traces to:** PRD-FR-001
- **Acceptance criteria:**
  - Given valid operands within the agreed numeric range, When I select addition, subtraction, multiplication, or division and request the result, Then the calculator displays the correct result for the agreed test cases within one second under normal usage.
  - Given an operand or operation is missing or invalid, When I request a result, Then the calculator does not display a misleading result.
- **Dependencies:** Agreement on numeric range and operation precedence/chained-operation behavior (external; unresolved PRD questions).
- **Estimate:** M (proposed)

#### US-002 — As an end user, I want to enter decimal values so that I can calculate non-integer amounts.
- **Traces to:** PRD-FR-002
- **Acceptance criteria:**
  - Given a valid decimal operand within the agreed range and precision, When I complete a supported calculation, Then the displayed result matches the agreed test case.
  - Given I enter a malformed decimal or multiple decimal separators in one operand, When the input is evaluated, Then the input is rejected or visibly handled without crashing.
- **Dependencies:** Agreement on numeric range, precision, rounding, and malformed-decimal behavior (external; unresolved PRD questions).
- **Estimate:** M (proposed)

#### US-003 — As an end user, I want to calculate percentages so that I can work with percentage values.
- **Traces to:** PRD-FR-003
- **Acceptance criteria:**
  - Given product-owner-approved percentage examples and the agreed percentage semantics, When I enter the example values and invoke the percentage control, Then the displayed results match those examples.
  - Given percentage input is invalid or incomplete, When I invoke the percentage control, Then the calculator provides visible handling and does not crash.
- **Dependencies:** Product-owner agreement on percentage semantics, including interaction with an existing value or pending operation (external; unresolved PRD question).
- **Estimate:** M (proposed)

#### US-004 — As an end user, I want to clear or edit my input so that I can correct or reset a calculation.
- **Traces to:** PRD-FR-004
- **Acceptance criteria:**
  - Given a current entry, When I select C, Then the current entry is cleared without resetting the entire calculation state.
  - Given any calculator state, When I select AC, Then the full calculation state is reset.
  - Given a current entry with at least one character, When I select backspace, Then its most recently entered character is removed.
  - Given the entry is empty, When I use C or backspace, Then the calculator remains in a valid state.
- **Dependencies:** Agreement on editing a result or incomplete expression (external; unresolved PRD question).
- **Estimate:** S (proposed)

#### US-005 — As an end user, I want to use the keyboard or mouse to operate the calculator so that I can choose how to enter calculations.
- **Traces to:** PRD-FR-005
- **Acceptance criteria:**
  - Given the calculator is open in a supported browser, When I enter values, select operations, and invoke available controls using the mouse, Then the calculator performs the corresponding actions.
  - Given the calculator is open in a supported browser, When I perform equivalent actions using supported keyboard input, Then the calculator reaches the same state and produces the same result as with mouse input.
  - Given I press an unsupported key, When the calculator receives it, Then no unintended calculation occurs and the application does not crash.
- **Dependencies:** Agreement on supported browser names and versions, keyboard mappings, and behavior when focus is outside the calculator (external; unresolved PRD questions).
- **Estimate:** M (proposed)

#### US-006 — As an end user, I want to see results and clear feedback for invalid calculations so that I can understand outcomes and continue using the calculator.
- **Traces to:** PRD-FR-006
- **Acceptance criteria:**
  - Given a valid calculation, When I request the result, Then it is displayed within one second under normal usage.
  - Given I attempt division by zero or another invalid calculation, When the calculator evaluates it, Then visible error feedback is shown and the application does not crash.
  - Given an error has occurred, When I attempt to continue or edit the calculation, Then recovery behavior follows the product-owner-approved definition.
- **Dependencies:** Agreement on recovery and editing behavior after an error (external; unresolved PRD question).
- **Estimate:** M (proposed)