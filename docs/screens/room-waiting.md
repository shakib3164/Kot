# Screen Spec: Room Waiting & Host Setup (`docs/screens/room-waiting.md`)

- **Owning Chunk:** `UI-01` (`UI-01-lobby-and-tutorial.md`)
- **View Component:** `client/src/pages/WaitingRoomPage.tsx` -> `client/src/features/lobby/`
- **Active When:** Connected to a room with `phase === 'WAITING'`.

---

## 1. Layout & Sections

### 1.1 Top Header Bar (Chalkboard Slate `#1E3A2F`)
- **Room Code Pill:** Large tabular room code (`e.g. KOT7XQ`) paired with two tactile icon+label buttons:
  - **Copy Code** (`Copy` -> `Check` Lucide icon for `1.5s` on copy).
  - **Copy Invite Link** (`Link2` Lucide icon, copies `?room=<CODE>` URL).
- **Utility Controls:** `Languages` (`EN / বাংলা`), `Volume2`/`VolumeX` (Mute), `CircleHelp` (`How to Play`), and `LogOut` (`Leave` — variant `danger`).

### 1.2 Live 3-Row Backbencher Seating Preview (Left / Top Panel)
- Mini classroom diagram showing **Row 1 (Front)**, **Row 2 (Middle)**, and **Row 3 (Back — Backbenchers)** facing the chalkboard.
- Visually demonstrates `Row 3 -> Row 2 -> Row 1` backbencher fill order in real time as friends (or AI bots) join:
  - Displays each student's name, `Crown` Lucide badge for Host, `Bot` Lucide badge for AI bots, and `(You)` / `(তুমি)` highlight pill.
  - Shows player count counter (`e.g., 4 / 8 Seated — Minimum 2 to Start`).

### 1.3 Host Room Settings Panel (`PD-01`, Right / Bottom Notebook Card)
Editable by the **Host** (emits `room:updateSettings`); rendered read-only with a `Lock` Lucide badge for non-host guests:
1. **Target Score:** Segmented tactile selector: `5` | `10` *(default)* | `15` | `20` (`Target` Lucide icon).
2. **Teacher Difficulty:** Segmented tactile selector: `Chill` | `Normal` *(default)* | `Strict` (`Gauge` Lucide icon).
3. **Rare Items (`+2 pts`):** Toggle button (`Sparkles` Lucide icon, default `ON`).
4. **AI Bot Classmates:** Toggle button (`Bot` Lucide icon, default `OFF`; when `ON`, fills empty seats with AI bots up to `4` total participants so 1–3 humans can play immediately).

---

## 2. Primary Footer Action

- **Host View:** Full-width Primary Chalk Yellow tactile button (`Play` Lucide icon + `Start Class!` / `খেলা শুরু করো!`). Disabled with helper hint if total seated participants `< 2`.
- **Guest View:** Status banner (`Clock` Lucide icon + *"Waiting for Host to start class…"* / *"হোস্ট খেলা শুরু করার অপেক্ষায়…"*).
- **Host Migration Toast (`PD-03`):** If the previous Host disconnects, display a brief notification badge when a new Host is promoted.
