# Screen Spec: Skippable Tutorial & How to Play Modal (`docs/screens/tutorial-and-help.md`)

- **Owning Chunk:** `UI-01` (`UI-01-lobby-and-tutorial.md`)
- **Components:** `client/src/features/tutorial/TutorialModal.tsx` and `HowToPlayModal.tsx`

---

## 1. First-Time 4-Card Skippable Tutorial (`TutorialModal`)

Triggered automatically when `kot_tutorial_seen !== '1'`, and replayable from inside the How to Play modal.

### Card Structure
- Notebook-paper modal (`max-w-lg`) with chalkboard top bar, step dots (`1 / 4` .. `4 / 4`), inline `EN / বাংলা` toggle (`Languages` icon), and a top-right **Skip** button (`SkipForward` Lucide icon + `Skip` / `এড়িয়ে যাও`).
- **Card 1 — The Boring Lecture:**
  - Exact 3–4 sentence opening classroom story in English or Bangla (`docs/PRODUCT_SPEC.md` Section 2) with custom classroom chalkboard illustration header.
- **Card 2 — Hold to Charge, Release to Cancel:**
  - Explains holding Throw (`Space` / Hold button) to reach `100%` and releasing early to drop back to `0%` safely. Contrasts **Common (`1.8s`, `+1 pt`)** vs. **Rare (`2.2s`, `+2 pts`)** items.
- **Card 3 — Watch & Listen for the Teacher:**
  - Explains that continuous chalk scribbling cuts abruptly (`TELEGRAPH`) right before the teacher turns to scan (`2.5s–4.0s`), plus warns about `0.4s` shoulder **Fake-Outs**.
- **Card 4 — Don't Get Caught (*Kot!*):**
  - Explains that getting caught charging or mid-follow-through deducts **`-2 pts`** (floor `0`) and makes you stand holding your ears (*kan dhora*). First student to hit the Target Score wins!
- **Footer Controls:** `ChevronLeft` (`Back`) and `ChevronRight` (`Next`) / `CheckCircle2` (`Got It — Let's Play!`), setting `kot_tutorial_seen = '1'`.

---

## 2. Full How to Play Modal (`HowToPlayModal`)

Opened anytime from the Lobby, Waiting Room, or In-Game HUD (`CircleHelp` button) without interrupting live socket state:
1. **Quick Controls Strip:** Desktop (`Hold Space` or `Mouse Hold` on Throw button) & Mobile Landscape (`Thumb Hold` on bottom-right Throw button; lift finger to cancel).
2. **Scoring & Item Catalog Tabs:**
   - **Common Items (`+1 pt`, `1.8s`):** Lists all 9 Common items (`Pen`..`Rock`) in active language.
   - **Rare Items (`+2 pts`, `2.2s`):** Lists all 8 Rare items (`Egg`..`Shoe`) and notes Host toggle.
3. **Teacher Behavior & Fairness Guide:**
   - Explains `Writing`, `Telegraph`, `Fake-Out`, `Watching` (`150ms` ping-fairness grace), safe airborne projectiles past `0.3s` follow-through, `-2 pt` multi-catch penalty, and `>= 70%` **Angry / Rage Mode**.
4. **Footer:** **Replay Story Tutorial** button (`BookOpen` icon) and **Close** button (`X` icon).
