# Product Specification — Kot!

## 1. Product Vision

**Kot!** ("কট!" — classic Bangladeshi schoolyard slang for getting busted red-handed) is a fast-paced 2D real-time multiplayer classroom party game for **2 to 8 players** (with optional server-side AI bots for solo or 2-player playtesting).

Players sit as mischievous backbenchers in a traditional 3-row classroom while the teacher writes on a slate-green chalkboard. Hold the Throw control to pull items out of your backpack and hurl them at the teacher—release instantly to hide your hand if the chalk stops scribbling, watch out for shoulder fake-outs, and race to reach the Target Score without getting caught holding your ears (*kan dhora*)!

---

## 2. Bilingual Experience (`en` & `bn`)

Kot! treats **English (`en`)** and **Bangla (`bn`)** as equal first-class languages:
- **Live Toggle:** Switching `EN | বাংলা` in the Lobby, Waiting Room, Tutorial, or In-Game HUD updates all UI text immediately without page reload and persists to `localStorage` (`kot_lang`, default `en`).
- **Opening Classroom Story (Tutorial Card 1):**
  - **English (`en`):**
    > *You're thirty minutes into the most painfully boring lecture of your life, staring at the back of the teacher's head. Every fiber of your soul wants to hurl a brick across the room—of course, in real life you'd get expelled. Not today. Welcome to **Kot!**—empty your backpack, time your throws, and don't get caught!*
  - **Bangla (`bn`):**
    > *বিরক্তিকর লেকচারের ৩০ মিনিট পেরিয়ে গেছে, আর স্যারের মাথার পেছন দিকে তাকিয়ে থাকতে থাকতে মেজাজ চরমে। মন চাইছে ব্যাগ থেকে একটা ইট বের করে ছুড়ে মারি—বাস্তবে করলে তো স্কুল থেকেই বের করে দেবে! কিন্তু আজ কোনো বাধা নেই। **Kot!**-এ স্বাগতম—ব্যাগ খালি করো, সুযোগ বুঝে মারো, আর ধরা খেও না!*

---

## 3. Complete 17-Item Backpack Catalog

Before holding Throw, each student sees their upcoming `nextItemId` in both the HUD badge and on their desk/hand so they can weigh charge duration vs. point reward.

### 3.1 Common Items (`+1 pt`, `1.8s` charge, ~80% drop pool weight)

| Item ID | English Name | Bangla Name (`bn`) | Visual Impact Effect | Audio Profile |
| :--- | :--- | :--- | :--- | :--- |
| `pen` | Pen | কলম | Plastic bounce + ink dot | Light plastic snap |
| `pencil` | Pencil | পেন্সিল | Wood spin + graphite puff | Crisp wood tap |
| `eraser` | Eraser | রাবার | High-elasticity bounce | Soft rubber thump |
| `sharpener` | Sharpener | শার্পনার | Small glint + bounce | Tiny plastic-metal clink |
| `ruler` | Ruler | স্কেল | Spinning slap + wobble | Flat ruler slap |
| `chalk_piece` | Chalk Piece | চকের টুকরো | White chalk-dust burst | Brittle chalk snap |
| `paper_ball` | Crumpled Paper Ball | কাগজের দলা | Soft crumple bounce | Paper rustle pop |
| `water_bottle` | Water Bottle | পানির বোতল | Hollow tumble + micro-droplets | Hollow plastic bonk |
| `rock` | Rock | পাথর | Dust puff + sharp flinch | Solid stone thud |

### 3.2 Rare Items (`+2 pts`, `2.2s` charge, ~20% drop pool weight; Host-toggleable)

| Item ID | English Name | Bangla Name (`bn`) | Visual Impact Effect | Audio Profile |
| :--- | :--- | :--- | :--- | :--- |
| `egg` | Egg | ডিম | Dripping yellow yolk splat decal | Wet shell crack + splat |
| `brick_phone` | Brick Phone | পুরোনো নোকিয়া ফোন | Heavy stagger + screen spark | Heavy metallic-plastic thud |
| `calculator` | Calculator | ক্যালকুলেটর | Flying keycap particles | Clattering plastic thwack |
| `geometry_box` | Geometry Box | জ্যামিতি বক্স | Tin lid pop + compass glint | Loud tin box clang |
| `brick_chunk` | Brick Chunk | ইটের খোয়া | Red clay dust burst | Gritty masonry thud |
| `full_brick` | Full Brick | আস্ত ইট | Heavy teacher stagger + big stars | Deep heavy impact boom |
| `water_balloon` | Water Balloon | পানির বেলুন | Radial blue water splash droplets | Balloon pop + splash |
| `shoe` | Shoe | জুতা | Sole print + dramatic tumble | Heavy leather/rubber slap |

---

## 4. Onboarding: Skippable Tutorial & How to Play Modal

### 4.1 First-Time Skippable Tutorial (`kot_tutorial_seen`)
Shown automatically once on first visit (with **Skip**, **Back**, and **Next / Let's Play** tactile buttons):
1. **Card 1 — The Lecture:** Opening classroom story (`en` / `bn` above).
2. **Card 2 — Hold to Charge, Release to Cancel:** Common items take `1.8s` (`+1 pt`), Rare items take `2.2s` (`+2 pts`). Releasing early safely drops your hand back to the desk at `0%`.
3. **Card 3 — Watch & Listen for the Teacher:** Continuous chalk scribbling cuts out right before the teacher turns (`2.5s–4.0s` scan). Beware shoulder **fake-outs**!
4. **Card 4 — Don't Get Caught (*Kot!*):** Getting caught charging or mid-follow-through costs `-2 pts` (never below `0`) and forces you to stand holding your ears. First student to reach the Target Score wins!

### 4.2 Persistent How to Play Modal
Accessible anytime via the **How to Play** button (Lucide `CircleHelp` icon) in both Lobby and In-Game HUD. Includes:
- Complete rules summary (charge/cancel, `0.3s` follow-through vs. safe airborne throws, `150ms` fairness grace).
- Common vs. Rare item tables with charge times and point values.
- Teacher states (`Writing`, `Telegraph`, `Fake-Out`, `Watching`, and `>= 70%` **Rage Mode**).
- Controls reference (`Space` / Mouse Hold on desktop; Thumb-Zone Touch Hold on mobile landscape).

---

## 5. Match Awards (End-of-Match Podium)

At `MATCH_END`, alongside the 1st/2nd/3rd podium and full scoreboard, compute up to 3 playful match superlatives:
- **Top Backbencher** (`award.topBackbencher`): Match winner (highest final score; tie-broken by earliest timestamp reaching target score).
- **Most Scolded** (`award.mostScolded`): Player caught the most times (`caughtCount >= 1`).
- **Heavy Artillery** (`award.heavyArtillery`): Player who landed the most Rare (`+2 pt`) items (`rareHits >= 1`).
- **Sharpshooter** (`award.sharpshooter`, fallback if Rare OFF / zero catches): Player with the most landed throws with zero catches.

---

## 6. Explicit Out-of-Scope Boundaries (v1)

To protect scope, bundle weight, and Render Free tier memory (`512MB`):
- **No persistent database or user accounts:** Rooms live purely in server memory with session-token reconnect support while a room is active.
- **No free-text chat or custom image uploads:** Eliminates moderation risks and bandwidth spikes; atmosphere comes from expressive character rigs and localized teacher speech bubbles.
- **No external sprite sheets, MP3s, or physics engines (Matter.js/PixiJS):** All 2D rigs, projectiles, particles, and Web Audio SFX are lightweight procedural TypeScript modules.
- **No public matchmaking browser:** Rooms use private 4–6 character uppercase room codes (`KOT42` / `6`-char alphanumeric without ambiguous `0/O/1/I`) shared among friends.
