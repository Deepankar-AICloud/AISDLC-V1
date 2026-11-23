# Product Requirements Document (PRD / FSD)

## 1. Overview

This PRD defines the functional behavior for the approved responsive web-based ping pong game described in **BRD-98.md**. It covers single-player and local two-player matches, keyboard controls, gameplay physics, scoring, match controls, sound effects, and responsive presentation. Online multiplayer, accounts, leaderboards, purchases, and advertisements are excluded.

## 2. Traceability Summary

| PRD ID | Derives from (BRD) | Title |
|---|---|---|
| PRD-FR-001 | BRD-REQ-001 | Start and complete single-player matches |
| PRD-FR-002 | BRD-REQ-002 | Start and complete local two-player matches |
| PRD-FR-003 | BRD-REQ-003 | Control paddles with keyboard input |
| PRD-FR-004 | BRD-REQ-004 | Simulate consistent ball movement and collisions |
| PRD-FR-005 | BRD-REQ-005 | Track and display match scores |
| PRD-FR-006 | BRD-REQ-006 | End matches at 11 points and display the winner |
| PRD-FR-007 | BRD-REQ-007 | Start, pause, resume, and restart matches |
| PRD-FR-008 | BRD-REQ-008 | Play hit and scoring sound effects |
| PRD-FR-009 | BRD-REQ-009 | Adapt the interface to supported screen sizes |

## 3. Functional Requirements

### PRD-FR-001 — Start and complete single-player matches
- **Source:** BRD-REQ-001
- **Description:** The game shall allow a player to start a match against computer-controlled play and continue until a winner is determined.
- **Preconditions:** The game has loaded successfully and the player has selected single-player mode.
- **Main flow:**
  1. The player selects single-player mode.
  2. The system initializes the player paddle, computer paddle, ball, and scores.
  3. The player starts the match.
  4. The computer controls its paddle while the player controls the opposing paddle.
  5. Scoring and winner determination proceed under PRD-FR-005 and PRD-FR-006.
- **Alternate / error flows:** If mode initialization fails, the game shall remain in a playable state or display a non-blocking error with a retry option.
- **Edge cases:** The match shall not start until player and computer paddles and the initial ball position are valid.
- **Acceptance criteria:** A tester can start, play, complete, and end a single-player match without manual score entry.
- **Interfaces touched:** Mode selection screen, game screen, match state, score display.

### PRD-FR-002 — Start and complete local two-player matches
- **Source:** BRD-REQ-002
- **Description:** The game shall allow two players to play a match using separate paddles on the same device.
- **Preconditions:** The game has loaded successfully and the player has selected local two-player mode.
- **Main flow:**
  1. The player selects two-player mode.
  2. The system initializes two paddles, a ball, and two independent scores.
  3. Each player controls one paddle using assigned keyboard controls.
  4. The match continues until a player reaches 11 points.
- **Alternate / error flows:** If one or both required keyboard controls are unavailable, the game shall not misrepresent the match as fully initialized.
- **Edge cases:** Each paddle shall have an independent control assignment, and one player's input shall not move the opposing paddle.
- **Acceptance criteria:** Two testers can independently control separate paddles and complete a match on one device with scores and winner determined correctly.
- **Interfaces touched:** Mode selection screen, game screen, keyboard input, match state, score display.

### PRD-FR-003 — Control paddles with keyboard input
- **Source:** BRD-REQ-003
- **Description:** Each paddle shall respond reliably to its assigned keyboard controls during an active match.
- **Preconditions:** A match is active and keyboard input is available.
- **Main flow:**
  1. The player presses an assigned upward or downward control.
  2. The associated paddle begins moving in the requested direction.
  3. Releasing the control stops paddle movement.
  4. The paddle remains within the playable bounds.
- **Alternate / error flows:** Unsupported keys shall have no gameplay effect. If simultaneous opposing inputs are received, the paddle shall stop or follow a deterministic precedence rule.
- **Edge cases:** Keyboard repeat, simultaneous key presses, and releasing one key while another remains pressed shall not produce unintended paddle movement.
- **Acceptance criteria:** Each active paddle moves in the correct direction, stops when instructed, remains within bounds, and responds with minimal perceivable input latency in repeated tests.
- **Interfaces touched:** Keyboard input, paddle state, game screen.
- **ASSUMPTION:** The final key mappings are not specified. Conventional left-player and right-player mappings require product approval.

### PRD-FR-004 — Simulate consistent ball movement and collisions
- **Source:** BRD-REQ-004
- **Description:** The game shall move the ball consistently and detect collisions with paddles and boundaries so the ball cannot pass through either.
- **Preconditions:** A match is active or an approved service interval is positioning the ball.
- **Main flow:**
  1. The system applies the current ball direction and speed.
  2. The system calculates movement and detects collision points.
  3. Paddle collisions reverse or redirect the ball appropriately.
  4. Top and bottom boundary collisions reflect the ball.
  5. Passing a side boundary is treated as a scoring event.
- **Alternate / error flows:** If the ball and paddle overlap due to an interrupted frame, collision handling shall place the ball outside the paddle collision region and resolve the hit rather than allow passage.
- **Edge cases:** High ball speed, simultaneous paddle and boundary contact, frame interruption, and rapid repeated collisions shall remain deterministic and avoid tunneling.
- **Acceptance criteria:** Across repeated normal-speed and high-speed test runs, the ball remains within or is scored after crossing a side boundary; no collision test permits the ball to pass through a paddle or boundary.
- **Interfaces touched:** Ball state, paddle state, boundaries, collision results.

### PRD-FR-005 — Track and display match scores automatically
- **Source:** BRD-REQ-005
- **Description:** The game shall detect valid scoring events and update each player's displayed score immediately without manual intervention.
- **Preconditions:** A match is active and a ball has crossed the opposing side boundary.
- **Main flow:**
  1. The system identifies the player awarded the point.
  2. The player's score increases by exactly one.
  3. The score display updates for both players.
  4. The match applies the post-score reset or serve behavior.
- **Alternate / error flows:** Invalid or duplicate scoring events shall not increment the score more than once.
- **Edge cases:** Repeated boundary crossings or delayed rendering shall not create duplicate points.
- **Acceptance criteria:** One valid event produces exactly one increment; the displayed score matches the internal score after every event; no manual score correction is required.
- **Interfaces touched:** Score state, game screen, scoring event, post-score match state.

### PRD-FR-006 — End matches at 11 points and display the winner
- **Source:** BRD-REQ-006
- **Description:** The match shall end when one player first reaches 11 points, and the game-over screen shall identify that player as the winner.
- **Preconditions:** A match is active and a valid scoring event occurs.
- **Main flow:**
  1. The system adds the point.
  2. The system checks whether the player's score equals 11.
  3. If the threshold is reached, active play stops and a game-over state is displayed.
  4. The screen identifies the winner and provides approved post-match controls.
- **Alternate / error flows:** Scores above 11 shall not occur through normal gameplay; if a data anomaly produces this state, no additional win trigger shall occur and the game shall enter a recoverable error state.
- **Edge cases:** The match shall stop immediately on the 11th point and shall not process further ball or paddle movement.
- **Acceptance criteria:** A player reaching 11 is declared the winner immediately; the opponent is not declared the winner; gameplay stops and the winner remains displayed.
- **ASSUMPTION:** No win-by-two rule applies; the match ends at exactly or upon reaching 11.
- **Interfaces touched:** Score state, game-over screen, match state, restart control.

### PRD-FR-007 — Start, pause, resume, and restart matches
- **Source:** BRD-REQ-007
- **Description:** The game shall provide controls that allow a player to start, pause, resume, and restart a match.
- **Preconditions:** The corresponding match state permits the requested action.
- **Main flow:**
  1. From initial mode selection, the player starts a match.
  2. During active play, the player pauses the match.
  3. While paused, the player resumes play or restarts the match.
  4. Restart resets the score, paddles, and ball to a valid initial state.
- **Alternate / error flows:** Invalid state transitions shall have no effect or shall return the interface to the appropriate visible state.
- **Edge cases:** Multiple rapid pause, resume, or restart actions shall not create duplicate matches or advance stale game state.
- **Acceptance criteria:** Each control works in the permitted state, restart creates a 0–0 match, paused play prevents paddle or ball movement, and resume restores uninterrupted match behavior.
- **Interfaces touched:** Start screen, pause control, resume control, restart control, match state.

### PRD-FR-008 — Play sound effects for ball hits and scoring
- **Source:** BRD-REQ-008
- **Description:** The game shall play the corresponding audible effect when the ball hits a paddle and when a player scores.
- **Preconditions:** Audio playback is supported and not muted or blocked by browser playback restrictions.
- **Main flow:**
  1. The system detects a paddle collision.
  2. The system requests playback of the hit effect once.
  3. The system detects a scoring event.
  4. The system requests playback of the scoring effect once.
- **Alternate / error flows:** If browser audio is unavailable or playback is blocked, gameplay shall continue and the interface shall not crash.
- **Edge cases:** Rapid hits or scores shall not produce overlapping, stale, or incorrect long-running audio sequences.
- **Acceptance criteria:** A paddle hit produces a hit effect and a scoring event produces a scoring effect once; browser audio failure does not prevent gameplay.
- **Interfaces touched:** Collision events, scoring events, audio playback.

### PRD-FR-009 — Adapt the interface to desktop and mobile screen sizes
- **Source:** BRD-REQ-009
- **Description:** The game interface shall remain usable and display essential game content at supported desktop and mobile screen sizes.
- **Preconditions:** The game is running in a modern supported browser.
- **Main flow:**
  1. The interface detects the available viewport size.
  2. The game canvas or playfield, controls, scores, and match state are arranged within the viewport.
  3. Essential elements remain visible when the viewport changes size.
- **Alternate / error flows:** If viewport dimensions are smaller than a supported minimum, the interface shall clearly communicate incompatibility or provide the closest usable layout.
- **Edge cases:** Window resizing during a match shall preserve the match state and adapt visible layout without losing score or progress.
- **Acceptance criteria:** Essential content and keyboard-control information remain visible and usable in repeated tests across representative desktop and mobile viewport sizes.
- **Interfaces touched:** Game screen, mode selection, score display, game-over screen, controls.
- **ASSUMPTION:** Mobile support is responsive layout support only; mobile-specific touch controls are not required unless separately approved.

## 4. Business Workflow

```mermaid
flowchart TD
    A[Load Game] --> B[Select Mode]
    B --> C[Single Player]
    B --> D[Local Two Player]
    C --> E[Configure Match]
    D --> E
    E --> F[Start Match]
    F --> G[Active Play]
    G --> H{Pause Requested?}
    H -->|Yes| I[Paused]
    I --> J{Resume or Restart?}
    J -->|Resume| G
    J -->|Restart| F
    H -->|No| K{Ball Crossed Side Boundary?}
    K -->|No| G
    K -->|Yes| L[Update Score]
    L --> M{Score Reached 11?}
    M -->|No| G
    M -->|Yes| N[End Match]
    N --> O[Display Winner]
    O --> P{Restart Match?}
    P -->|Yes| F
    P -->|No| B
```

## 5. Interfaces

- **Mode selection:**
  - Select single-player or local two-player mode.
  - Start the selected match.
- **Active game screen:**
  - Display both paddles, the ball, scores, match status, and match controls.
  - Reflect keyboard state and computer-paddle state.
- **Keyboard controls:**
  - Assigned left paddle and right paddle controls.
  - Exact mappings require approval.
- **Score display:**
  - Show one score per player.
  - Update after a valid scoring event.
- **Game-over screen:**
  - Display the correct winner.
  - Provide restart and mode-selection options.
- **Audio:**
  - Request paddle-hit audio on paddle collisions.
  - Request scoring audio on valid scoring events.
- **Data model concepts:**
  - Match mode
  - Match state
  - Player state
  - Paddle position and direction
  - Ball position and direction
  - Scores
  - Winner
  - Pause state
  - Audio availability

## 6. Validation

- Ball and paddle positions shall remain within valid playfield bounds.
- Ball collision events shall resolve exactly one valid hit or boundary outcome.
- A scoring event shall increment exactly one player's score by exactly one.
- Scores shall be non-negative integers and shall not progress above 11 during normal gameplay.
- Pause, resume, and restart actions shall be accepted only in valid match states.
- Unsupported keyboard keys shall have no gameplay effect.
- Browser audio failure shall not prevent play or cause repeated error feedback.
- Gameplay shall maintain smooth consistent motion and minimal perceptible input latency under normal operation.
- The ball and paddles shall move consistently across repeated frames and shall not exhibit boundary or paddle tunneling.

## 7. Out of Scope

- Online multiplayer
- User registration or login
- Global leaderboards
- In-app purchases
- Advertisements
- AI difficulty configuration
- Mobile-specific touch controls unless separately approved
- Match formats with win-by-two rules
- Match history or persistent statistics
- Cross-device or network synchronization
- Localized content unless separately approved

## 8. Open Questions / Assumptions

- **ASSUMPTION:** The first player to reach 11 points wins immediately, with no win-by-two requirement.
- **ASSUMPTION:** Two-player mode is restricted to two players on one device.
- **ASSUMPTION:** AI difficulty levels and AI customization are not required.
- **ASSUMPTION:** Mobile support refers to responsive layout, not mobile-specific controls.
- **NEEDS CLARIFICATION:** Exact keyboard mappings for both players.
- **NEEDS CLARIFICATION:** Exact mobile and desktop viewport minimums.
- **NEEDS CLARIFICATION:** Whether paused, completed, or restart behavior is represented through dialogs or in-screen controls.
- **NEEDS CLARIFICATION:** Whether users should be able to mute sound effects.