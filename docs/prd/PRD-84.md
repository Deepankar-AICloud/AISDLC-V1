# Product Requirements Document (PRD / FSD)

## Overview

This PRD derives from approved **BRD-84.md**, based on AISDLC Portal request `req_26112343d00aa41197`. It specifies a browser-based calculator for everyday arithmetic, including decimal and percentage calculations, input and editing controls, result display, and error handling. Numeric limits, precision, percentage semantics, and supported browser versions remain to be agreed.

## Traceability Summary

| PRD ID | Derives from (BRD) | Title |
|---|---|---|
| PRD-FR-001 | BRD-REQ-001 | Basic arithmetic |
| PRD-FR-002 | BRD-REQ-002 | Decimal calculations |
| PRD-FR-003 | BRD-REQ-003 | Percentage calculations |
| PRD-FR-004 | BRD-REQ-004 | Clear and edit controls |
| PRD-FR-005 | BRD-REQ-005 | Keyboard and mouse input |
| PRD-FR-006 | BRD-REQ-006 | Results and invalid operations |

## Functional Requirements

### PRD-FR-001 — Basic arithmetic
- **Source:** BRD-REQ-001
- **Description:** The calculator shall accept addition, subtraction, multiplication, and division calculations and display their results.
- **Preconditions:** The user has entered the operands and selected an operation.
- **Main flow:** The user enters an operand, selects an operation, enters the next operand, and requests the result. The calculator displays the computed result.
- **Alternate / error flows:** If an operand or operation is missing or invalid, the calculator shall not present a misleading result; see PRD-FR-006.
- **Edge cases:** Operation precedence and chained-operation behavior are not specified and require clarification.
- **Acceptance criteria:** Each supported operation returns the correct result for agreed test cases within the agreed numeric range. Results appear within one second under normal usage.
- **Interfaces touched:** Calculator display, numeric keys, operation controls, result control.

### PRD-FR-002 — Decimal calculations
- **Source:** BRD-REQ-002
- **Description:** The calculator shall accept decimal numbers as operands in supported calculations.
- **Preconditions:** The user is entering an operand.
- **Main flow:** The user enters a decimal value and completes a supported calculation; the calculator displays the result.
- **Alternate / error flows:** Malformed decimal input shall be rejected or handled visibly without crashing.
- **Edge cases:** Multiple decimal separators in one operand and precision or rounding behavior require clarification.
- **Acceptance criteria:** Decimal inputs produce correct results for agreed test cases within the agreed range and precision.
- **Interfaces touched:** Numeric entry controls and calculator display.

### PRD-FR-003 — Percentage calculations
- **Source:** BRD-REQ-003
- **Description:** The calculator shall provide percentage calculations.
- **Preconditions:** The user has entered the value or values needed for a percentage calculation.
- **Main flow:** The user invokes the percentage control and receives the result according to the agreed percentage semantics.
- **Alternate / error flows:** Invalid or incomplete percentage input shall be handled visibly without a crash.
- **Edge cases:** How percentages interact with an existing value or pending operation is unspecified.
- **Acceptance criteria:** Percentage results match product-owner-approved examples. Implementation acceptance depends on resolving the percentage semantics.
- **Interfaces touched:** Percentage control, numeric entry, calculator display.

### PRD-FR-004 — Clear and edit controls
- **Source:** BRD-REQ-004
- **Description:** The calculator shall provide C to clear the current entry, AC to reset the calculator, and backspace to delete the most recently entered character.
- **Preconditions:** The calculator is available for input.
- **Main flow:** The user selects C, AC, or backspace; the display updates to reflect the requested action.
- **Alternate / error flows:** A clear or delete action on an empty entry shall leave the calculator in a valid state.
- **Edge cases:** Behavior when editing a result or an incomplete expression requires clarification.
- **Acceptance criteria:** C clears the current entry without being treated as an all-clear; AC resets the full calculation state; backspace removes the last character of the current entry.
- **Interfaces touched:** C, AC, and backspace controls; calculator display and input state.

### PRD-FR-005 — Keyboard and mouse input
- **Source:** BRD-REQ-005
- **Description:** Users shall be able to enter values, select operations, and invoke available controls using both keyboard and mouse.
- **Preconditions:** The calculator is open in a supported browser.
- **Main flow:** The user supplies calculator input using either supported input method and sees the same resulting calculator state.
- **Alternate / error flows:** Unsupported keys shall not cause unintended calculations or crash the application.
- **Edge cases:** Exact key mappings and behavior when keyboard focus is outside the calculator require clarification.
- **Acceptance criteria:** Keyboard and mouse can each perform the available operations and controls; equivalent input produces equivalent results.
- **Interfaces touched:** Calculator controls, keyboard interaction, focus behavior, and display.

### PRD-FR-006 — Results and invalid operations
- **Source:** BRD-REQ-006
- **Description:** The calculator shall display calculation results and handle invalid operations, including division by zero, visibly and without crashing.
- **Preconditions:** The user has entered or attempted a calculation.
- **Main flow:** On a valid calculation, the calculator displays the result.
- **Alternate / error flows:** On division by zero or another invalid calculation, the calculator communicates the error and remains usable.
- **Edge cases:** Recovery behavior after an error and whether the user can continue editing the calculation require clarification.
- **Acceptance criteria:** Valid results appear within one second under normal usage. Invalid operations, including division by zero, produce visible feedback and do not crash the application.
- **Interfaces touched:** Calculator display, result control, and error feedback.

## Business Workflow

```mermaid
flowchart TD
    A[Open calculator] --> B[Enter values and operation]
    B --> C{Calculation valid?}
    C -- Yes --> D[Display result]
    C -- No --> E[Display error; keep calculator usable]
    D --> F{Continue or edit?}
    E --> F
    F -- Edit entry --> B
    F -- Clear current entry --> G[Clear current entry]
    F -- Reset --> H[Reset calculator]
    F -- Backspace --> I[Delete most recently entered character]
    G --> B
    H --> B
    I --> B
```

## Interfaces

- **UI:** A responsive calculator interface shall provide numeric entry, the four arithmetic operations, percentage, result display, C, AC, and backspace controls.
- **Input:** Available calculator operations and controls shall be operable by keyboard and mouse. Exact key mappings remain to be agreed.
- **API:** No API endpoint or external integration is specified by the BRD.
- **Data:** No persistent calculation history or personal data collection is specified. Cloud history and synchronization are out of scope.

## Validation

- Validate numeric entry and calculations against the numeric range and precision agreed before release.
- Handle division by zero and other invalid operations with visible feedback; do not crash during normal usage.
- Verify results against product-owner-approved examples for arithmetic, decimals, and percentage behavior.
- Under normal usage, display results within one second.
- Verify operation across the agreed modern desktop and mobile browser versions and screen sizes.
- Before release, at least 95% of functional test cases shall pass; all basic arithmetic operations shall work correctly, and normal usage shall not cause application crashes.
- No authentication shall be required, and no personal or sensitive user information shall be collected.

## Out of Scope

- Scientific calculations, including trigonometry and logarithms.
- Currency conversion or unit conversion.
- Cloud-based calculation history or synchronization.

## Open Questions / Assumptions

- **NEEDS CLARIFICATION:** Define the supported numeric range, precision, and rounding behavior.
- **NEEDS CLARIFICATION:** Define percentage semantics, including interaction with an existing value or pending operation.
- **NEEDS CLARIFICATION:** Identify supported browser names and versions.
- **NEEDS CLARIFICATION:** Define operation precedence, chained calculations, repeated result requests, and recovery after an error.
- **NEEDS CLARIFICATION:** Define exact keyboard mappings and behavior when focus is outside the calculator.
- **ASSUMPTION:** C clears the active entry while preserving any other calculation state; AC resets the full calculator state, as distinguished in the BRD.
- **ASSUMPTION:** The one-second result-display target and 95% functional-test pass target apply under normal usage, as stated in the BRD.