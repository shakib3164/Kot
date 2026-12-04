# Authoritative Game Rules & State Machines — Kot!

This document defines the exact deterministic rules implemented in `server/src/engine/` and tested in Vitest.

---

## 1. Classroom Seating (Backbencher Fill Order)

The classroom contains **3 horizontal wooden bench rows** facing the chalkboard at the front (`Row 1` front, `Row 2` middle, `Row 3` back), with up to **3 seats per row** (9 seat slots supporting `2..8` players).

### 1.1 Row Assignment (`Row 3 -> Row 2 -> Row 1`)
Given $N \in [1, 8]$ active seated players ordered by join index $0 \dots N-1$:
1. **Row 3 (Back Row — Backbenchers):** Receives the first $\min(N, 3)$ players (indices `0, 1, 2`).
2. **Row 2 (Middle Row):** Receives the next $\min(\max(0, N - 3), 3)$ players (indices `3, 4, 5`).
3. **Row 1 (Front Row):** Receives the remaining $\max(0, N - 6)$ players (indices `6, 7`).

### 1.2 Even Horizontal Spacing Within Each Occupied Row
For any row containing $k \in \{1, 2, 3\}$ players, normalized horizontal positions $x_{\text{norm}} \in (0, 1)$ across that row's bench span are:
- $k = 1$: `[0.500]` (centered on the bench)
- $k = 2$: `[0.333, 0.667]` ($1/3$ and $2/3$ across the bench)
- $k = 3$: `[0.167, 0.500, 0.833]` ($1/6$, $3/6$, and $5/6$ — centered in left, middle, and right desk segments)

Whenever a player joins or disconnects (`PD-03`), seats recompute deterministically preserving relative join order.

---

## 2. Teacher & Round State Machine

```mermaid
stateDiagram-v2
  [*] --> WAITING
  WAITING --> WRITING: Host starts match (>= 2 players)
  WRITING --> TELEGRAPH: Safe timer expires (2.5s..10.0s)
  TELEGRAPH --> FAKEOUT: ~20% roll (30% in Rage)
  FAKEOUT --> WRITING: After 0.4s shoulder glance
  TELEGRAPH --> WATCHING: ~80% roll after 0.45s..0.65s
  WATCHING --> ROUND_END: Scan timer expires (2.5s..4.0s)
  WAITING --> WAITING: Settings / Roster change
  ROUND_END --> WRITING: 5.0s timer or Host Next Round (no winner yet)
  ROUND_END --> MATCH_END: Any player score >= targetScore (checked on impact & round end)
  WRITING --> MATCH_END: Landed projectile pushes thrower >= targetScore
  TELEGRAPH --> MATCH_END: Landed projectile pushes thrower >= targetScore
  FAKEOUT --> MATCH_END: Landed projectile pushes thrower >= targetScore
  WATCHING --> MATCH_END: Safe airborne projectile lands & pushes thrower >= targetScore
  MATCH_END --> WAITING: Host clicks Play Again
```

### 2.1 Teacher Timing Table by Difficulty (`PD-01`) & Rage Mode

**Rage Mode Escalation:** Once **any** player's score reaches `>= Math.ceil(targetScore * 0.70)` (i.e. `4/5`, `7/10`, `11/15`, `14/20`), `rageActive` latches to `true` for the rest of the match.

| Mode | `WRITING` Safe Window | `TELEGRAPH` Duration | `FAKEOUT` Chance (`0.40s` hold) | `WATCHING` Scan Window |
| :--- | :---: | :---: | :---: | :---: |
| **Chill** (Normal) | `3.5s – 10.0s` | `0.65s` | `12%` | `2.5s – 3.5s` |
| **Chill** (Rage) | `2.5s – 7.0s` | `0.42s` | `20%` | `2.5s – 3.5s` |
| **Normal** (Default) | `2.5s – 10.0s` | `0.55s` (`0.45s–0.65s`) | `20%` | `2.5s – 4.0s` |
| **Normal** (Rage) | `2.2s – 6.5s` | `0.35s` | `30%` | `2.5s – 4.0s` |
| **Strict** (Normal) | `2.5s – 7.5s` | `0.45s` | `25%` | `2.8s – 4.0s` |
| **Strict** (Rage) | `2.2s – 5.5s` | `0.35s` | `35%` | `2.8s – 4.0s` |

*Anti-Frustration Guardrail:* The engine limits consecutive `FAKEOUT` transitions to at most **2 in a row** per round so a round never loops indefinitely without entering `WATCHING`.

---

## 3. Student Throw, Cancel & Projectile Lifecycle

### 3.1 Student States
- **`IDLE`:** Writing in notebook; `nextItemId` is visible on desk/HUD. Ready to charge.
- **`CHARGING`:** Player is holding Throw (`chargeStartedAtMs`, `requiredChargeMs` = `1800ms` for Common or `2200ms` for Rare).
- **`THROWING` (Follow-Through):** Charge reached `100%` at `launchedAtMs`. Student plays forward arm-snap follow-through for **`300ms`** (`followThroughEndsAtMs = launchedAtMs + 300`).
- **`CAUGHT`:** Caught during `WATCHING` (post-grace). Stands holding ears (*kan dhora*) until `ROUND_END`; cannot initiate new charges this round.

### 3.2 Hold to Charge & Release to Cancel
1. **Always-Available Initiation:** Any `IDLE` player may start charging during `WRITING`, `TELEGRAPH`, `FAKEOUT`, or even `WATCHING` (risking immediate catch if post-grace!).
2. **Release Before `100%`:** Sending `throw:chargeCancel` before `100%` resets the student immediately to `IDLE` and `0%` charge.
3. **No Reroll Exploit:** Canceling a charge **preserves** the player's current `nextItemId`. A new random `nextItemId` is rolled **only** after a throw reaches `100%`.
4. **Item Drop Pool Weights:**
   - When `rareItemsEnabled = true` (default): `80%` probability of uniform pick from the 9 Common items; `20%` probability of uniform pick from the 8 Rare items.
   - When `rareItemsEnabled = false`: `100%` uniform pick from the 9 Common items.

### 3.3 Projectile Flight & Scoring
- Reaching `100%` charge spawns a projectile with flight time based on bench row:
  - `Row 1` (Front): `420ms`
  - `Row 2` (Middle): `500ms`
  - `Row 3` (Back): `580ms`
- After `300ms` follow-through completes (without the thrower being caught inside follow-through), the student returns to `IDLE` with a freshly rolled `nextItemId`.
- When an uncaught projectile reaches `impactAtMs`:
  - Thrower gains **`+1` point** (Common) or **`+2` points** (Rare).
  - Teacher plays a `hit` flinch/stagger overlay + item impact visual/SFX.
  - If `newScore >= Math.ceil(targetScore * 0.70)`, `rageActive` activates immediately.
  - If `newScore >= targetScore`, the match transitions immediately to `MATCH_END`!

---

## 4. Latency Grace Buffer & Multi-Player Catch Rules

### 4.1 `150ms` Latency Grace Window (`PD-04`)
Let $T_{\text{watch}}$ be the server timestamp when the teacher enters `WATCHING`.
- **Grace Window:** $[T_{\text{watch}}, T_{\text{watch}} + 150\text{ms})$.
- Using clock-synced bounded client timestamps (`effectiveCancelMs = clamp(serverNowMs - maxGraceRtt, clientEstServerMs, serverNowMs)` up to `100ms` skew allowance, plus the unconditional `150ms` server window after $T_{\text{watch}}$), any player who releases Throw before $T_{\text{watch}} + 150\text{ms}$ returns cleanly to `IDLE` without penalty.

### 4.2 Catch Condition (Evaluated Continuously for $t \ge T_{\text{watch}} + 150\text{ms}$)
During `WATCHING` at any server tick $t \ge T_{\text{watch}} + 150\text{ms}$, **every** player currently in:
1. `CHARGING`, **or**
2. `THROWING` follow-through ($t < \text{followThroughEndsAtMs}$)

is immediately **Caught**:
- **Multiple Catches Allowed:** Zero, one, or multiple students can be caught in the same `WATCHING` window (either simultaneously at $T_{\text{watch}} + 150\text{ms}$ or later during `WATCHING` if someone presses Throw while the teacher is staring at them).
- **Point Penalty & Floor Clamping:**
  $$\text{score}_{\text{new}} = \max(0,\; \text{score}_{\text{old}} - 1)$$
  Scores **never** drop below `0`.
- **Projectile Resolution on Catch:**
  - Caught while `CHARGING`: Charge aborts; no projectile launches; `nextItemId` stays unchanged for next round.
  - Caught inside `0.3s` `THROWING` follow-through: The panicked release goes wide (visual miss/deflect) and awards `0` points while applying the `-1` catch penalty.
  - **Airborne Past Follow-Through ($\text{followThroughEndsAtMs} \le T_{\text{watch}} + 150\text{ms}$):** The thrower is already safely back in `IDLE` writing innocently in their notebook! They are **not** caught, and their airborne object hits the teacher and awards full points.

---

## 5. Round End & Match End Transitions

1. **`ROUND_END` (`5.0s` auto-advance or Host `round:next`, `PD-02`):**
   - Summarizes every landed throw this round, net points gained/lost per player, caught/scolded players, and updated standings.
   - Resets all `CAUGHT` / `CHARGING` / `THROWING` players cleanly to `IDLE` when the next round begins in `WRITING`.
2. **`MATCH_END`:**
   - Triggered immediately when a projectile impact brings a player's score to `>= targetScore`. If two projectiles impact on the exact same tick (`<= 1ms`), tie-break by higher resulting score, then earlier `launchedAtMs`, then seat join order.
   - Computes podium (`1st`, `2nd`, `3rd`) and match awards (`Top Backbencher`, `Most Scolded`, `Heavy Artillery` / `Sharpshooter`).
