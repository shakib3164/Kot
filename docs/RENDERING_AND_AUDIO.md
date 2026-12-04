# 2D Classroom Rendering & Procedural Audio Specification — Kot!

This document governs `client/src/game/` (HTML5 Canvas 2D stage, human-like character rigs, animations, and FX) and `client/src/audio/` (procedural Web Audio API SFX).

---

## 1. Virtual Coordinate System & Responsive Viewport

- **Logical Stage Canvas:** `1920 × 1080` (`16:9` 1080p aspect ratio) logical classroom coordinate space.
- **DPR-Aware Scaling:** Physical canvas backing store uses `dpr = Math.min(window.devicePixelRatio || 1, 2)` and scales cleanly (`ctx.setTransform(dpr * scale, 0, 0, dpr * scale, offsetX, offsetY)`) with warm classroom wall letterbox fill (`#F5F0E1`) so **nothing ever clips or stretches** across ultra-wide monitors, tablets, or narrow mobile landscape screens.
- **Depth Painter's Order (Back-to-Front):**
  1. Classroom back wall (`#F5F0E1`), wainscoting trim, windows/sunbeam accent, wall clock/noticeboard details.
  2. Wooden-framed slate-green chalkboard (`#1E3A2F` / `#244738`, frame `#8B5A2B`) with dynamic chalk equations/diagrams and persistent chalk-dust/yolk/water splat decals (fading gently over `6s`).
  3. **Teacher Rig** + teacher desk prop at front stage (`y ≈ 352`).
  4. **Row 1 (Front Bench)** (`y ≈ 585`, scale `0.86`) -> seated student rigs -> desk front panel (`#A46B39`) + `nextItemId` prop + floating nameplate/score pill.
  5. **Row 2 (Middle Bench)** (`y ≈ 758`, scale `0.94`) -> seated student rigs -> desk front panel + `nextItemId` prop + nameplate/score pill.
  6. **Row 3 (Back Bench — Backbenchers)** (`y ≈ 945`, scale `1.02`) -> seated student rigs -> desk front panel + `nextItemId` prop + nameplate/score pill.
  7. **Active 2D Projectile Arcs**, motion trails, comic impact stars, splash/dust particles, and localized **Teacher Speech Bubbles**.

*(Notice the bench layering sandwich: drawing legs/lower torso -> bench back -> upper torso/arms/head + desk top ensures students look genuinely seated behind wooden school desks, while standing up on `CAUGHT` elevates their torso clearly above the desk line!)*

---

## 2. Articulated Human-Like 2D Character Rigs

Characters are **not** geometric blobs or stick figures. Each rig is rendered via clean vector canvas primitives (rounded limbs with sleeves/cuffs, expressive head/eyes/brows, distinct hairstyle & collar/glasses/ribbon variations seeded deterministically from `playerId`).

### 2.1 Student Rig Anatomy & States
- **Parts:** Seated lower body (behind desk), uniformed torso (collar + tie/id-badge), shoulder pivot, upper arm, forearm, hand (+ held item sprite), neck, head, hair variant (`6` styles), eyes/eyebrows/mouth.
- **Pose States:**
  1. **`idle`:** Slight breathing bob (`sin(t * 2.2)`), leaning slightly forward over open notebook on desk, writing hand oscillating gently, `nextItemId` resting visibly beside the notebook.
  2. **`charging` (`0% -> 100%`):**
     - Torso leans backward up to `-14°` proportional to `chargeProgress`.
     - Throwing shoulder & elbow wind up high behind the ear with the specific **Common/Rare item clearly drawn in the raised hand**.
     - **Near-Full Charge Tremor (`>= 75%`):** Subtle high-frequency ±`1.5px` shake + chalk-yellow radial readiness ring around the raised hand.
  3. **`throwing` (`0.3s` follow-through):** Crisp forward torso lunge (`+12°`) and arm snap toward the chalkboard with a brief speed-arc swoosh before settling back to `idle`.
  4. **`caught` (*Kan Dhora* / Scolded):** Student stands upright at their bench (`yOffset = -32px`), arms crossed/raised holding both ears, wide shocked eyes, sweat drop icon, and red `-2` floating penalty pop.

### 2.2 Teacher Rig Anatomy & States
- **Parts:** Full upper/lower body behind teacher podium/chalkboard, glasses, formal shirt/sari-vest/jacket silhouette, chalk hand, pointer/scolding hand, expressive face (skin tone shifts warm -> flushed `#D64545` tint during **Rage Mode**).
- **Pose States:**
  1. **`writing`:** Turned away (`180°` back view of head & shoulders—matching the opening story!), chalk hand moving rhythmically across chalk lines that progressively draw math/physics doodles on the board. In **Rage Mode**, chalk hand jitters faster and steam puffs rise above the collar.
  2. **`telegraph` (`0.45s–0.65s`, `0.35s` in Rage):** Chalk motion stops dead; yellow `!` warning spark above shoulder; head tilts `35°` and shoulders begin pivoting.
  3. **`fakeout` (`0.4s`):** Half-turn over one shoulder (`65°` profile), one raised eyebrow, localized suspicious bubble (e.g., *"Who whispered?!"* / *"কে কথা বলে?!"*), then pivots back to `writing`.
  4. **`watching` (`2.5s–4.0s`):** Full `0°` front view facing the class, arms on hips or holding ruler, pupils sweeping left-to-right across the 3 bench rows with a subtle red danger vignette along the chalkboard header.
  5. **`hit` (`0.35s` additive reaction):** Triggered whenever an item lands—head/torso stagger proportional to item weight (heavy stagger on `full_brick` / `brick_phone`), comic 5-point Chalk Yellow impact stars (`#F4D35E`), bouncing item physics off the floor, and item decal (`egg` yolk drip, `water_balloon` splash, `chalk_piece` dust).
  6. **`scolding` (during `WATCHING` after a catch):** Teacher leans forward pointing sharply toward caught student bench(es) with an angry localized speech bubble (e.g., *"Stand up and hold your ears!"* / *"দাঁড়াও! কান ধরে দাঁড়াও!"*).

---

## 3. Projectile 2D Parabolic Arc Math

Given start hand coordinate $(x_0, y_0)$ at `launchedAtMs` and target impact coordinate $(x_1, y_1)$ on the teacher at `impactAtMs`:
- Normalized flight progress $u = \text{clamp}\!\left(\frac{t - \text{launchedAtMs}}{\text{impactAtMs} - \text{launchedAtMs}}, 0, 1\right)$.
- Position at frame $t$:
  $$x(u) = x_0 + (x_1 - x_0)\,u, \qquad y(u) = y_0 + (y_1 - y_0)\,u - 4\,H\,u(1 - u)$$
  where arc apex height $H \in [95\text{px}, 155\text{px}]$ scales with row distance (`Row 1..3`).
- Rotation $\theta(u) = \theta_0 + \omega u$ spins tumbling items (`ruler`, `shoe`, `full_brick`, `water_bottle`) naturally in flight while a subtle perspective scale (`1.0 -> 0.78`) sells depth toward the chalkboard.

---

## 4. Procedural Web Audio API Sound Engine (`client/src/audio/`)

Zero MP3/WAV downloads are used (`PD-05`). An `AudioContext` initializes lazily on the first pointer/key event and routes all voices through a master `GainNode` controlled by `uiStore.audioMuted` (`localStorage` key `kot_audio_muted`).

| Cue ID | Gameplay Trigger | Synthesis Recipe |
| :--- | :--- | :--- |
| `chalk_loop` | Continuous while teacher is `WRITING` (`stops instantly` on `TELEGRAPH`!) | Bandpass-filtered white noise (`1.8kHz–3.4kHz`) modulated by rhythmic `6Hz` amplitude envelope + occasional tiny high-Q chalk squeak (`4.2kHz`). |
| `telegraph_tick` | Teacher enters `TELEGRAPH` | Crisp muted woodblock click (`triangle` `680Hz -> 240Hz`, `45ms`) signaling silence. |
| `charge_hum` | Held continuously during `CHARGING` | Soft `sine`/`triangle` glide (`220Hz -> 520Hz` mapped to `0%..100%` charge) with light vibrato above `75%`; stops immediately on release. |
| `charge_cancel` | Early release (`throw:chargeCancel`) | Quick downward pitch drop (`300Hz -> 140Hz`, `60ms`, low gain). |
| `throw_whoosh` | Charge hits `100%` (`throw:launched`) | Swept bandpass noise (`400Hz -> 1400Hz -> 500Hz`, `140ms`). |
| `impact_common` | Common item hits teacher | Punchy mid-low body thump (`150Hz -> 60Hz`, `90ms`) + crisp paper/plastic transient. |
| `impact_egg` | `egg` hits teacher | Short crack noise burst + wet low-pass squelch (`900Hz -> 220Hz`, `180ms`). |
| `impact_metal` | `brick_phone` / `geometry_box` hits | Inharmonic metallic FM clang (`310Hz` + `745Hz` + heavy `95Hz` thud). |
| `impact_splash` | `water_balloon` hits | High-pass pop + cascading filtered noise splash (`240ms`). |
| `impact_heavy` | `full_brick` / `brick_chunk` / `shoe` hits | Deep sub-thud (`110Hz -> 38Hz`, `180ms`) + gritty noise burst. |
| `caught_sting` | `player:caught` fires | Dramatic two-note classroom whistle/sting + rapid grumpy speech-formant murmur (`sawtooth` filtered at `500Hz/1200Hz` syllables). |
| `round_end` / `match_win` | `ROUND_END` / `MATCH_END` | School bell chime (`sine` harmonics `880Hz + 1760Hz + 2640Hz`) / upbeat 4-note victory arpeggio. |
