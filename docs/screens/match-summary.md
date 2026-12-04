# Screen Spec: Match Summary & Podium (`docs/screens/match-summary.md`)

- **Owning Chunk:** `UI-03` (`UI-03-round-and-match-end.md`)
- **Component:** `client/src/features/summary/MatchSummaryModal.tsx`
- **Active When:** Server emits `match:ended` (`phase === 'MATCH_END'`).

---

## 1. Visual Layout

1. **Victory Chalkboard Banner (`#1E3A2F` + Chalk Yellow `#F4D35E` accents):**
   - `Award` / `Crown` Lucide icon + Winner announcement (*"<Name> Rules the Classroom!"* / *"<Name> ক্লাসের সেরা ব্যাকবেঞ্চার!"*) and total rounds played.
2. **3-Step Wooden Desk Podium:**
   - Displays `1st`, `2nd`, and `3rd` place students (or `1st` & `2nd` in a 2-player duel) with their mini character portraits, final scores, and hit counts.
3. **Classroom Superlative Awards Row:**
   - Up to 3 notebook award cards with crisp Lucide icons (zero emojis):
     - **Top Backbencher** (`Crown` icon) — Match champion
     - **Most Scolded** (`Ear` / `AlertOctagon` icon) — Most times caught in *kan dhora*
     - **Heavy Artillery** (`Zap` icon) — Most Rare (`+2 pt`) hits landed *(or **Sharpshooter** `Crosshair` icon if Rare items were off)*
4. **Full Final Standings Table:**
   - Ranks all `2..8` participants with `Final Score`, `Throws Landed`, and `Times Caught`.
5. **Footer Tactile Actions:**
   - **Host View:** Primary Chalk Yellow **Play Again** button (`RotateCcw` Lucide icon, emits `match:playAgain` returning the room cleanly to `WAITING` so settings can be tweaked or re-run immediately) + Secondary Danger **Leave Room** button (`LogOut` icon).
   - **Guest View:** Waiting hint (*"Waiting for Host to start another match…"* / *"হোস্ট নতুন ম্যাচ শুরু করার অপেক্ষায়…"*) + **Leave Room** button (`LogOut` icon).
