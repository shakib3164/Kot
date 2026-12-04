# Screen Spec: Round End Summary Popup (`docs/screens/round-end-popup.md`)

- **Owning Chunk:** `UI-03` (`UI-03-round-and-match-end.md`)
- **Component:** `client/src/features/summary/RoundEndModal.tsx`
- **Active When:** Server emits `round:ended` (room enters `ROUND_END` sub-phase for `5.0s` per `PD-02`).

---

## 1. Purpose & Timing

After each `WATCHING` scan finishes, players get a punchy `5.0s` classroom recap over the dimmed classroom canvas before the teacher turns back to the chalkboard for the next round.

---

## 2. Content Sections (Notebook Paper Popup `#FFFDF7`)

1. **Chalkboard Header Strip:**
   - Title: `Round <N> Complete` / `রাউন্ড <N> শেষ`
   - Live `5.0s -> 0.0s` circular/bar countdown badge (`Clock` Lucide icon).
2. **Caught & Scolded Callout (`#D64545` Red Marker Box — or Clean Getaway `#2E8B57` Box):**
   - If `caughtPlayers.length > 0`: Lists every student caught holding their ears this round with their `-2 pts` deduction badge (`AlertTriangle` Lucide icon, noting `0 pt` floor clamp when applicable).
   - If `caughtPlayers.length === 0`: Celebratory green banner (`ShieldCheck` Lucide icon + *"Nobody got caught this round!"* / *"এই রাউন্ডে কেউ ধরা খায়নি!"*).
3. **Throws Landed & Round Delta List:**
   - Compact per-player rows showing:
     - Landed item chips this round (e.g., `2× Common, 1× Egg`)
     - Net round delta (`+3`, `+0`, `-2`)
     - Progress bar toward `targetScore` (e.g., `7 / 10 pts`, highlighting `Flame` badge if **Rage Mode** is now active!).
4. **Footer Control (`PD-02`):**
   - **Host View:** Tactile `Next Round Now` button (`FastForward` Lucide icon, variant `success`, emits `round:next`) alongside countdown text *"Next round in 4s…"*.
   - **Guest View:** Countdown text *"Next round starting in 4s…"*.
