# Epics, Features & User Stories

## Traceability Matrix

| Story | Feature | Epic | PRD-FR | BRD-REQ |
|---|---|---|---|---|
| US-001 | FEATURE-001 | EPIC-001 | PRD-FR-001 | BRD-REQ-001 |
| US-002 | FEATURE-001 | EPIC-001 | PRD-FR-002 | BRD-REQ-002 |
| US-003 | FEATURE-001 | EPIC-001 | PRD-FR-002 | BRD-REQ-002 |
| US-004 | FEATURE-002 | EPIC-001 | PRD-FR-003 | BRD-REQ-003 |
| US-005 | FEATURE-003 | EPIC-001 | PRD-FR-004 | BRD-REQ-004 |

## Epic

- **EPIC-001 — Reliable everyday calculations.** Let users perform basic arithmetic, decimal, and percentage calculations in a browser, correct entries, and recover from errors without reloading. **Traces to:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-FR-004.

### Feature

- **FEATURE-001 — Arithmetic, decimals, and percentages.** **Parent:** EPIC-001. **Traces to:** PRD-FR-001, PRD-FR-002.
- **FEATURE-002 — Input correction and reset.** **Parent:** EPIC-001. **Traces to:** PRD-FR-003.
- **FEATURE-003 — Invalid calculation feedback and recovery.** **Parent:** EPIC-001. **Traces to:** PRD-FR-004.

### User Stor

#### US-001 — As a calculator user, I want to perform basic arithmetic so that I can solve everyday calculations.

- **Feature:** FEATURE-001. **Traces to:** PRD-FR-001.
- **Dependencies:** None specified. Chaining, precedence, and evaluation order remain open; this story covers single operations only.
- **Estimate:** M (proposed).

##### Acceptance criteria

- Given the calculator is open, when I enter two operands, select the indicated operation, and request calculation, then each expression displays its expected result: `7 + 5 = 12`, `5 − 7 = −2`, `7 × 5 = 35`, `8 ÷ 2 = 4`, and `0 ÷ 4 = 0`.

#### US-002 — As a calculator user, I want to calculate with decimal operands so that I can work with fractional quantities.

- **Feature:** FEATURE-001. **Traces to:** PRD-FR-002.
- **Dependencies:** US-001 (proposed). Supported number formats and ranges, display precision, rounding, and handling of unrepresentable results remain open.
- **Estimate:** M (proposed).

##### Acceptance criteria

- Given the calculator is open, when I enter and evaluate each expression, then the displayed result is numerically equal to the expected value: `1.5 + 2.25 = 3.75`, `3 − 0.5 = 2.5`, `2.5 × 1.2 = 3`, and `7.5 ÷ 2.5 = 3`.

#### US-003 — As a calculator user, I want to calculate percentages so that I can get percentage results without converting them by hand.

- **Feature:** FEATURE-001. **Traces to:** PRD-FR-002.
- **Dependencies:** Agree on percentage semantics before implementation and document them before release testing. Standalone percentages, percentages of a base, and `%` within arithmetic expressions remain open.
- **Estimate:** M (proposed).

##### Acceptance criteria

- Given approved, documented percentage rules and test cases covering ordinary and zero values, when I run each case using the inputs required by its rule, then the displayed result matches the documented expected value.
- Given the proposed standalone and base-value rules are approved, when I calculate `25%`, `25% of 80`, and `0% of 80`, then the results are `0.25`, `20`, and `0`, respectively.

#### US-004 — As a calculator user, I want to clear, reset, or delete input so that I can correct mistakes or start over.

- **Feature:** FEATURE-002. **Traces to:** PRD-FR-003.
- **Dependencies:** Agree on and document exact behavior for each control, including empty and one-character entries and actions after a result or error. Those decisions remain open.
- **Estimate:** M (proposed).

##### Acceptance criteria

- Given the calculator is open with no input, when I inspect its controls, then Clear (`C`), All Clear (`AC`), and delete/backspace are available and each can be invoked.
- Given documented expectations for multi-character, one-character, and empty entries, when I invoke each control in each state, then the entry, pending calculation, and display match the documented outcome without a crash.
- Given the proposed correction rules are approved and `12 + 34` is pending, when I test each control separately from that state, then delete/backspace leaves `12 + 3`, `C` leaves `12 +` ready for a new entry, and `AC` leaves no pending calculation.

#### US-005 — As a calculator user, I want invalid calculations to show an error I can recover from so that I can keep calculating without reloading.

- **Feature:** FEATURE-003. **Traces to:** PRD-FR-004.
- **Dependencies:** US-001 (proposed). Define the remaining invalid states, their user-facing feedback, and their recovery paths before release testing. Edit-and-retry remains proposed.
- **Estimate:** M (proposed).

##### Acceptance criteria

- Given the calculator is open, when I evaluate `8 ÷ 0` or `8 ÷ 0.0`, then it displays a division-by-zero error rather than a valid-looking result, does not crash, and remains usable.
- Given a division-by-zero error or another documented invalid state, when I follow its documented recovery steps and perform a valid calculation, then the calculator displays the correct result without reloading. In each invalid state, it identifies the error without displaying a valid-looking result or crashing.
- Given the proposed edit-and-retry behavior is approved and `8 ÷ 0` has failed, when I change the divisor to `2` and retry, then the calculator displays `4` and dismisses the error.

## Release gates

| Requirement | Release evidence |
|---|---|
| PRD-NFR-001 | Define supported desktop and mobile browser versions and viewport ranges before release testing. Verify input, correction, calculation, and readability of results and errors across the support matrix. |
| PRD-NFR-002 | Verify every calculator function works without authentication and that the application collects no personal or sensitive information. |
| PRD-NFR-003 | Record zero crashes in defined normal-use scenarios covering calculations, corrections, invalid calculations, and recovery. |
| PRD-NFR-004 | Record the number of passing functional tests and the total in the release suite. At least 95% must pass before release. |