# Performance & Resource Budgets — Kot!

Kot! targets silky **60fps** gameplay on budget Android/iOS mobile browsers and runs inside a **Render Free Web Service (Singapore)** (`512 MB` RAM, `0.1` shared vCPU burst, `5 GB/month` outbound bandwidth).

---

## 1. Client 60fps Canvas & Memory Budgets

| Metric | Target Budget | Architectural Enforcement |
| :--- | :--- | :--- |
| **Frame Time** | `< 8.0 ms` per frame (`60fps = 16.6ms`) | Single `<canvas>` element; zero React state updates per animation frame. |
| **React Re-renders During Round** | `<= 4` HUD renders/sec | Canvas reads `useGameStore.getState()` directly inside `requestAnimationFrame`; React HUD subscribes via narrow Zustand selectors (`score`, `nextItemId`, `phase`). |
| **Canvas Backing Resolution** | `dpr <= 2.0` cap | `Math.min(window.devicePixelRatio, 2)` prevents `3x`/`4x` mobile fill-rate stalls while keeping vector lines razor-sharp. |
| **GC Allocations in `rAF`** | Near-zero per frame | Reuse pre-allocated particle/decal pools (`max 48` particles, `max 12` chalkboard splat decals) instead of allocating objects every frame. |
| **Client JS + CSS Bundle** | `< 110 KB` gzipped total | Zero heavy game engines, zero sprite sheets, zero MP3 assets, tree-shaken `lucide-react` named imports. |

---

## 2. Render Singapore Server & Bandwidth Budgets

### 2.1 Memory Budget (`<= 180 MB` RSS inside `512 MB` container)
- Each in-memory room state (`8` players, projectiles, round stats) occupies `< 16 KB`. Even `200` concurrent rooms consume `< 5 MB` of V8 heap.
- **Automatic Stale Room Garbage Collection:**
  - Empty rooms (`0` connected humans) with no reconnect within `60s` are purged automatically.
  - Idle `WAITING` or `MATCH_END` rooms inactive for `> 30 minutes` expire cleanly.

### 2.2 Outbound Bandwidth Budget (`5 GB / month` Free Tier)
- **Initial Static Load:** ~`105 KB` gzipped once per browser (immutable `Cache-Control: public, max-age=31536000, immutable` on hashed `/assets/*`). Procedural Web Audio saves `2–5 MB` of audio downloads per player!
- **WebSocket Match Traffic:**
  - `match:snapshot` at `10 Hz` (`~380 bytes` JSON) × `8` players = `~30 KB/sec` per full 8-player room (`~1.8 MB` per 1-minute match across all 8 players combined, or `~225 KB` per player per match).
  - `5 GB` supports **> 15,000 player-matches per month** comfortably on Render Free tier.

### 2.3 Cold-Start & Connection Resilience
- Render Free services spin down after `15 minutes` of zero traffic (`~25–40s` cold wake).
- When the client loads while Socket.IO is connecting or waking, display a warm classroom *"Opening Classroom Door…"* connection status banner rather than a blank screen, and persist `sessionToken` in `sessionStorage` for seamless socket auto-reconnection.
