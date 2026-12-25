# Changelog — Lanterns of Larkfen

## v15.2 — Approved Living Valley Art Direction Overhaul (2026-12-24)

### Full-World Visual Upgrade (All 4 Core Regions)
- Applied the approved modern indie adventure RPG art direction (`1344×756` hand-painted pixel-art overworld illustrations) consistently across all 4 core regions:
  - **Larkfen Village (`assets/maps/village.jpg`)**: Cobblestone Wishing Well plaza, Traveler’s Cottage, Hearthstone Hall, painted Notice Board, striped Market Stall, west & south wooden bridges, and east Brookside Fishing Dock.
  - **Starling Orchard (`assets/maps/orchard.jpg`)**: Hilltop Windmill with wooden stairs, Cider Barn, sunflower beehives, apple & pink cherry-blossom groves, and two wooden stream bridges.
  - **Whispering Woods (`assets/maps/woods.jpg`)**: Log Herbalist Cottage & fenced herb garden, Ancient Ruin Archway with glowing mushrooms, lily-pad Lantern Pond with wooden Lantern Pier, and southeast wooden stairs.
  - **Belfry Ridge (`assets/maps/belfry.jpg`)**: Ancient circular Stone Shrine, striped Tackle Stall, terraced cliffside gardens & stairs, southwest waterfall & stepping-stone cove, Deep Pier, and coastal Lighthouse Cottage.

### Exact Object-Specific Collision & World Calibration
- Replaced legacy v14 bitmasks on all 4 upgraded regions with exact object-specific colliders, water zones, bridge/dock carve-outs, stone/wood footstep surfaces, and updated NPC patrol routes.
- Updated every landmark, chest, echo, forageable, exit, and interior return point to match the new artwork pixel-for-pixel.
- Verified **131/131** automated A\* reachability, physical `moveCircle()` traversal, physics invariant, fishing filter, and headless Chromium `832×384` playthrough tests with **0 console errors** and **0 runtime exceptions**.

---

## v15.1 — Emergency Visual Recovery & Art Direction Preview (2026-12-24)

### Visual Recovery
- **Restored 100% of v14.0 illustrated artwork**: All 4 illustrated exterior maps (`village.jpg`, `orchard.jpg`, `woods.jpg`, `belfry.jpg` at `1344×756`), all illustrated character sprites (`Rowan`, `Mira`, `Pip`, `Bram`, `Tessa`, `Finnegan`, `Vesper`), all animal & prop sprites (`cat`, `chicken`, `cow`, `duck`, `chest`, `notice_board`), and `trees.json` foreground canopy fading cutouts have been restored from `backups/v14.0/`.
- **Removed rejected v15.0 procedural Canvas geometry** from all 4 core regions.

### Retained v15 Technical Improvements (Reconciled with v14 Artwork)
- **Continuous 360° Movement & Swept Substep Physics (`js/systems/physics.js`)**: Retained `PhysicsEngine` with `PLAYER_RADIUS = 8px`, `MAX_SUBSTEP = 3.5px`, analytical wall sliding, forgiving `6px` corner nudging, analog joystick dead zone, normalized 8-direction keyboard input, and `blur`/`visibilitychange` anti-jump protection.
- **Reconciled Collision Geometry**: Combined v14 decoded 8px bitmasks with explicit walkable bridge/dock/stair overrides (`RECONCILED_MAP_FIXES`) and object-specific colliders for interiors and the art preview.
- **Art-Verified Coordinate Fixes**:
  - Moved `Lantern Pier` landmark (`652, 540`) and `The Quiet Fisherman’s Lantern` echo (`632, 548`) in Whispering Woods onto the actual wooden pier instead of open water.
  - Moved `Orchard Stream` fishing spot (`688, 634`) beside the south bridge and `The Pink-Blossom Truce` echo (`1124, 384`) onto the open path outside the fenced grove.
  - Adjusted `ruin_chamber → woods` arrival to `(1134, 274)` clear of the east stone pillar.
- **Unified A\* Pathfinding (`js/systems/pathfinding.js`)**: Single-source-of-truth queries against `PhysicsEngine.isCircleBlocked` with padded (`cr + 2`) line-of-sight string-pulling so paths never snag on fence corners.
- **Developer Collision Visualizer (`F9` or Options toggle)**: Live collider, bridge carve-out, interaction radius, and `#dev-coords` terrain readout.
- **Upgraded Audio & Fishing**: Retained v15 32-note regional melodies, terrain-specific footsteps, 14 bespoke fish species SVGs (with light silhouettes for undiscovered species), and strict `night`/`Rain` spawn filtering.
- **Save Compatibility**: Preserved backward compatibility with v13/v14/v15 saves, rolling backups, and checksum recovery.

### Proposed Art Direction Preview (Awaiting Approval)
- Added a single small representative playable area (`art_demo`, **Options → Preview Proposed Art Direction (Village Square)**) showcasing a modern indie adventure RPG visual direction (rich cobblestone plaza, wishing well, glowing lantern post, striped market stall, thatched cottage, turquoise brook with wooden bridge) with exact object-specific colliders.
- No core regions will be visually altered until this artistic direction is approved.

### Verification
- `node tests/run_tests.mjs`: **131/131 passed (0 failed)** covering A\* reachability + physical `moveCircle()` traversal across all 8 scenes, physics invariants, fishing strict filtering, and headless Chromium `832×384` playthrough with 0 console errors and 0 uncaught runtime exceptions.

---

## v15.0 — Movement, Physics & Collision Architecture Overhaul (Superseded by v15.1)
- Rebuilt movement, swept-circle physics, unified A\* pathfinding, developer collision overlay, audio, and fishing; procedural Canvas artwork was rejected and replaced in v15.1.

## v14.0 — Comprehensive Living Valley Overhaul
- Modularized codebase, persistent multi-slot saves, quests, crafting, fishing, relationships, illustrated maps & sprites.
