# Screen Spec: Landing & Lobby (`docs/screens/landing-lobby.md`)

- **Owning Chunk:** `UI-01` (`UI-01-lobby-and-tutorial.md`)
- **View Component:** `client/src/pages/LandingPage.tsx` -> `client/src/features/lobby/`
- **Active When:** Not connected to a room (`roomCode === null`).

---

## 1. Visual Hierarchy & Classroom Atmosphere

- **Background:** Warm classroom wall (`#F5F0E1`) with a decorative top slate-green **Chalkboard Hero Banner** (`#1E3A2F`, wooden frame `#8B5A2B`) displaying the hand-lettered chalk logo **`Kot!`** (`কট!`) and subtitle (*"Empty your backpack. Don't get caught."* / *"ব্যাগ খালি করো, আর ধরা খেও না!"*).
- **Top Utility Bar:**
  - **Language Toggle Button** (`Languages` Lucide icon + `EN / বাংলা`, variant `secondary`).
  - **Audio Mute Button** (`Volume2` / `VolumeX` Lucide icon + accessible label, variant `secondary`).
  - **How to Play Button** (`CircleHelp` Lucide icon + `How to Play` / `খেলার নিয়ম`, variant `secondary`).
- **Main Notebook Card (`#FFFDF7`):**
  1. **Student Name Input:** Required (`1–18` trimmed chars), persisted in `localStorage` (`kot_player_name`), placeholder *"Your nickname"* / *"তোমার নাম"*.
  2. **Create Classroom Action:** Primary Chalk Yellow tactile button (`PlusCircle` Lucide icon + `Create Room` / `রুম তৈরি করো`).
  3. **Divider:** Ruled notebook line (`OR JOIN CLASSROOM` / `অথবা রুমে যোগ দাও`).
  4. **Room Code Input + Join Action:** Uppercase `4–6` char code field (supports `?room=CODE` URL auto-prefill) paired with `LogIn` Lucide icon + `Join Room` / `যোগ দাও`.

---

## 2. First-Visit Behavior & Edge Cases

- **Auto-Tutorial Trigger:** If `localStorage.getItem('kot_tutorial_seen') !== '1'`, automatically open the 4-card skippable **Tutorial Overlay** (`docs/screens/tutorial-and-help.md`) over the Landing screen on first load.
- **Connection / Cold-Start Indicator:** While Socket.IO is connecting to Render Singapore, disable Create/Join buttons and show an inline status badge (`Loader2` spinning Lucide icon + *"Connecting to classroom…"*).
- **Inline Validation & Server Errors:** Display localized error banners (`AlertCircle` Lucide icon in `#D64545`) for `ROOM_NOT_FOUND`, `ROOM_FULL`, `MATCH_ALREADY_STARTED`, or empty nickname.
- **Responsiveness:** Works cleanly in both mobile portrait (for comfortable on-screen keyboard typing) and desktop/landscape without vertical clipping (`overflow-y: auto`).
