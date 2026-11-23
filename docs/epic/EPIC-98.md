# Epics, Features & User Stories

## Traceability Matrix

| Story | Feature | Epic | PRD-FR | BRD-REQ |
|---|---|---|---|---|
| US-001 | FEATURE-001 | EPIC-001 | PRD-FR-001 | BRD-REQ-001 |
| US-002 | FEATURE-002 | EPIC-001 | PRD-FR-002 | BRD-REQ-002 |
| US-003 | FEATURE-003 | EPIC-001 | PRD-FR-003 | BRD-REQ-003 |
| US-004 | FEATURE-004 | EPIC-002 | PRD-FR-004 | BRD-REQ-004 |
| US-005 | FEATURE-005 | EPIC-002 | PRD-FR-005 | BRD-REQ-005 |
| US-006 | FEATURE-005 | EPIC-002 | PRD-FR-006 | BRD-REQ-006 |
| US-007 | FEATURE-006 | EPIC-003 | PRD-FR-007 | BRD-REQ-007 |
| US-008 | FEATURE-007 | EPIC-003 | PRD-FR-008 | BRD-REQ-008 |
| US-009 | FEATURE-008 | EPIC-003 | PRD-FR-009 | BRD-REQ-009 |

Every PRD-FR-001 through PRD-FR-009 appears in at least one story; no story lacks a PRD-FR source.

## Epic

### EPIC-001 — Play a match

**Goal:** Let players start and complete computer-opponent or local two-player matches.  
**Traces to:** PRD-FR-001, PRD-FR-002, PRD-FR-003

### EPIC-002 — Run fair, accurate gameplay

**Goal:** Deliver consistent ball physics, automatic scoring, and a clear match outcome.  
**Traces to:** PRD-FR-004, PRD-FR-005, PRD-FR-006

### EPIC-003 — Manage and access the game

**Goal:** Provide match controls, sound feedback, and a usable responsive interface.  
**Traces to:** PRD-FR-007, PRD-FR-008, PRD-FR-009

## Feature

### FEATURE-001 — Single-player match

**Traces to:** PRD-FR-001

### FEATURE-002 — Local two-player match

**Traces to:** PRD-FR-002

### FEATURE-003 — Keyboard paddle controls

**Traces to:** PRD-FR-003

### FEATURE-004 — Ball movement and collision handling

**Traces to:** PRD-FR-004

### FEATURE-005 — Scoring and winner determination

**Traces to:** PRD-FR-005, PRD-FR-006

### FEATURE-006 — Match state controls

**Traces to:** PRD-FR-007

### FEATURE-007 — Gameplay sound effects

**Traces to:** PRD-FR-008

### FEATURE-008 — Responsive game interface

**Traces to:** PRD-FR-009

## User Stor

#### US-001 — As a player (proposed), I want to play against the computer so that I can complete a single-player match

- **Traces to:** PRD-FR-001
- **Acceptance criteria:**
  - Given single-player mode is selected, when I start a match, then the game initializes valid player and computer paddles, a ball, and scores.
  - Given the match is active, when the computer controls its paddle and I control mine, then play continues until a winner is determined without manual score entry.
  - Given mode initialization fails, when the game reports the failure, then it remains playable or offers a retry without blocking the interface.
- **Dependencies:** Scoring and winner determination (proposed)
- **Estimate:** M (proposed)

#### US-002 — As a player (proposed), I want to play a second player on the same device so that we can compete locally

- **Traces to:** PRD-FR-002
- **Acceptance criteria:**
  - Given local two-player mode is selected, when I start a match, then the game initializes two paddles, a ball, and independent scores.
  - Given the match is active, when each player uses their assigned controls, then each input moves only its associated paddle.
  - Given required keyboard controls are unavailable, when the game initializes, then it does not represent the match as fully initialized.
  - Given the mode is local two-player, when the match is played, then it continues until a player reaches 11 points.
- **Dependencies:** Keyboard paddle controls; scoring and winner determination (proposed)
- **Estimate:** M (proposed)

#### US-003 — As a player (proposed), I want reliable keyboard paddle controls so that I can move my paddle precisely

- **Traces to:** PRD-FR-003
- **Acceptance criteria:**
  - Given a match is active, when I press an assigned direction key, then the associated paddle moves in that direction with minimal perceivable latency.
  - Given I release the movement key, when no other movement key is active, then the paddle stops.
  - Given a paddle reaches a playable bound, when I continue holding a direction key, then it remains within bounds.
  - Given an unsupported key is pressed or opposing inputs occur simultaneously, when input is processed, then unsupported keys have no gameplay effect and opposing inputs resolve consistently by stopping or deterministic precedence.
- **Dependencies:** Final key mappings require product approval (open question)
- **Estimate:** M (proposed)

#### US-004 — As a player (proposed), I want the ball to move and collide consistently so that rallies are fair

- **Traces to:** PRD-FR-004
- **Acceptance criteria:**
  - Given a match is active, when the ball moves and hits a paddle or top/bottom boundary, then the collision is detected and resolved without the ball passing through.
  - Given the ball crosses a side boundary, when the crossing is detected, then it is treated as a scoring event.
  - Given high speed, an interrupted frame, or rapid repeated collisions, when collision handling runs, then it resolves deterministically without tunneling.
  - Given the ball overlaps a paddle after an interrupted frame, when the collision is resolved, then the ball is placed outside the paddle collision region and the hit is handled.
- **Dependencies:** None (proposed)
- **Estimate:** L (proposed)

#### US-005 — As a player (proposed), I want scores to update automatically so that the match reflects each point accurately

- **Traces to:** PRD-FR-005
- **Acceptance criteria:**
  - Given a valid side-boundary scoring event, when the point is awarded, then exactly the correct player's score increases by one and both displayed scores match the internal scores.
  - Given a duplicate or invalid scoring event, when it is processed, then it does not award an extra point.
  - Given a point is scored, when the game applies its post-score behavior, then the match resumes from a valid ball state without manual score correction.
- **Dependencies:** Ball movement and collision handling (proposed)
- **Estimate:** M (proposed)

#### US-006 — As a player (proposed), I want the game to declare the winner at 11 points so that I know when the match is over

- **Traces to:** PRD-FR-006
- **Acceptance criteria:**
  - Given a valid scoring event brings a player to 11 points, when the point is applied, then active play stops immediately and that player is shown as the winner.
  - Given the match has ended, when further gameplay would otherwise occur, then no additional ball or paddle movement is processed and the winner remains displayed.
  - Given normal gameplay is in progress, when scores are updated, then no score exceeds 11.
- **Dependencies:** Automatic scoring (proposed)
- **Estimate:** S (proposed)

#### US-007 — As a player (proposed), I want to start, pause, resume, and restart a match so that I can control its progress

- **Traces to:** PRD-FR-007
- **Acceptance criteria:**
  - Given a mode is selected, when I start a match, then a valid initial match state is created.
  - Given a match is active, when I pause it, then ball and paddle movement stop.
  - Given a match is paused, when I resume it, then play continues without losing match progress.
  - Given a match is paused or completed, when I restart it, then scores reset to 0–0 and paddles and ball return to valid initial positions.
  - Given an action is invalid for the current state or invoked repeatedly, when it is processed, then it does not create duplicate matches or advance stale game state.
- **Dependencies:** None (proposed)
- **Estimate:** M (proposed)

#### US-008 — As a player (proposed), I want sound effects for hits and scoring so that gameplay feels responsive

- **Traces to:** PRD-FR-008
- **Acceptance criteria:**
  - Given audio is supported and available, when the ball hits a paddle, then the hit effect is requested once.
  - Given audio is supported and available, when a valid scoring event occurs, then the scoring effect is requested once.
  - Given audio is unavailable, muted, or blocked by browser restrictions, when gameplay continues, then the game does not crash or prevent play.
  - Given hits or scores occur rapidly, when effects play, then they do not produce stale or incorrect long-running audio.
- **Dependencies:** None (proposed)
- **Estimate:** S (proposed)

#### US-009 — As a player (proposed), I want the game interface to adapt to desktop and mobile screens so that essential content remains usable

- **Traces to:** PRD-FR-009
- **Acceptance criteria:**
  - Given a supported desktop or mobile viewport, when the game is displayed, then the playfield, controls, scores, and match state are visible and usable.
  - Given the viewport is resized during a match, when the layout adapts, then score and match progress are preserved.
  - Given the viewport is below the supported minimum, when the game is displayed, then it communicates incompatibility or presents the closest usable layout.
  - Given keyboard controls are used, when the interface is displayed on supported screen sizes, then keyboard-control information remains visible and usable.
- **Dependencies:** Supported viewport minimums require clarification (open question)
- **Estimate:** M (proposed)

## Acceptance criteria

Acceptance criteria are stated as measurable Given/When/Then outcomes under each story. The PRD leaves key mappings, supported viewport minimums, match-control presentation, and sound mute options open; these remain unresolved rather than assumed.