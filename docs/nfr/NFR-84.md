# Non-Functional Requirements

### NFR-001 — Calculation response time
#### Category
Performance
#### Target
Display each calculation result within one second.
#### Verification
Measure the time from calculation request to result display in functional tests.
- **Rationale:** The issue’s success criteria require results within one second (PRD-FR-001, PRD-FR-006).
- **Traces to:** ARCH-COMP-005, ARCH-COMP-001

### NFR-002 — Calculation accuracy
#### Category
Reliability
#### Target
100% of supported operations produce the expected result within the product-defined numeric range.
#### Verification
Test supported arithmetic and percentage cases against product-approved expected results.
- **Rationale:** The issue’s success criteria require 100% accuracy within the defined numeric range; supported operations are specified in PRD-FR-001–003.
- **Traces to:** ARCH-COMP-005

### NFR-003 — Functional test pass rate
#### Category
Reliability
#### Target
At least 95% of functional test cases pass before release.
#### Verification
Calculate the passing functional test cases as a percentage of all executed functional test cases before release.
- **Rationale:** The issue’s success criteria set a 95% minimum.
- **Traces to:** ARCH-COMP-001, ARCH-COMP-002, ARCH-COMP-003, ARCH-COMP-004, ARCH-COMP-005, ARCH-COMP-006

### NFR-004 — Normal-use crash handling
#### Category
Availability/Reliability
#### Target
The application does not crash during normal usage, including division by zero.
#### Verification
Exercise normal calculation flows and invalid-operation cases, including division by zero, and confirm the application remains usable.
- **Rationale:** The issue’s success criteria require no crashes during normal usage; PRD-FR-006 requires invalid-operation handling.
- **Traces to:** ARCH-COMP-005, ARCH-COMP-006

### NFR-005 — Browser and device support
#### Category
Usability/Accessibility
#### Target
The application works across supported modern desktop and mobile browsers and different screen sizes.
#### Verification
Run functional and responsive-interface tests across the agreed browser and screen-size matrix.
- **Rationale:** The issue constraints require modern web browser support and a responsive interface across screen sizes.
- **Traces to:** ARCH-COMP-001, ARCH-COMP-002

### NFR-006 — Client-side calculation data
#### Category
Privacy/Compliance
#### Target
After static assets are downloaded, calculation inputs, expressions, and results are processed only in the browser and are not sent to any server, API, or third party; no personal or sensitive user information is collected, and authentication is not required.
#### Verification
Inspect application flows and browser storage; exercise calculations while monitoring network activity after asset download; confirm calculations do not require authentication or personal/sensitive information.
- **Rationale:** The issue constraints prohibit requiring authentication or collecting personal/sensitive information, and exclude cloud history and synchronization. ARCH-84, Data Flow, specifies client-only processing.
- **Traces to:** ARCH-COMP-002, ARCH-COMP-003, ARCH-COMP-004, ARCH-COMP-005

### NFR-007 — Static asset delivery
#### Category
Security
#### Target
Serve the static application assets (HTML, CSS, JS) over HTTPS from a single Azure hosting resource.
#### Verification
Inspect the deployment configuration and confirm the asset endpoint uses HTTPS and the deployment uses one Azure hosting resource.
- **Rationale:** ARCH-84, Deployment Architecture, specifies this delivery design.
- **Traces to:** ARCH-COMP-001, ARCH-COMP-002, ARCH-COMP-003, ARCH-COMP-004, ARCH-COMP-005, ARCH-COMP-006

### NFR-008 — Hosting availability
#### Category
Availability/Reliability
#### Target
Use one Azure hosting resource in one region; availability relies on the Azure hosting platform’s built-in SLA. Single-region hosting is an accepted risk; CDN or multi-region hosting is a possible future option. No numeric application availability target is specified.
#### Verification
Review the deployed hosting resource and region, and verify the applicable Azure platform SLA.
- **Rationale:** ARCH-84, Deployment Architecture and Reliability, records the platform SLA and single-region risk.
- **Traces to:** ARCH-COMP-001, ARCH-COMP-002, ARCH-COMP-003, ARCH-COMP-004, ARCH-COMP-005, ARCH-COMP-006

### NFR-009 — Static hosting scalability
#### Category
Scalability
#### Target
Serve static assets from the Azure hosting platform; capacity scales with that platform. The current design does not include a CDN or additional scaling tier.
#### Verification
Review the deployment configuration to confirm it uses the specified static hosting design without an additional scaling tier.
- **Rationale:** ARCH-84, Deployment Architecture, specifies static-asset hosting and platform-based capacity scaling.
- **Traces to:** ARCH-COMP-001, ARCH-COMP-002, ARCH-COMP-003, ARCH-COMP-004, ARCH-COMP-005, ARCH-COMP-006

## Open Questions
- What numeric range and precision should calculation-accuracy tests cover?
- What expected examples define percentage behavior?
- Which browser versions belong in the supported-browser test matrix?
- What accessibility criteria are required?
- What maintainability criteria should be verified?
- What disaster-recovery expectations, if any, are required?