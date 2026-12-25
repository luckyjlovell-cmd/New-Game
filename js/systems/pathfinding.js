// Lanterns of Larkfen v15.0 — Unified A* Pathfinding (Single Source of Truth with PhysicsEngine + LOS Smoothing)
(function () {
  class PathfindingSystem {
    constructor(physics) {
      this.physics = physics;
      this.cell = 16; // 16px nav cells with exact PLAYER_RADIUS clearance
    }

    // Check line-of-sight swept clearance between two points using exact PhysicsEngine
    hasLineOfSight(scene, ax, ay, bx, by, cr) {
      const dist = Math.hypot(bx - ax, by - ay);
      if (dist < 4) return true;
      const steps = Math.ceil(dist / 4);
      const padCr = cr + 2;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        if (this.physics.isCircleBlocked(scene, ax + (bx - ax) * t, ay + (by - ay) * t, padCr)) return false;
      }
      return !this.physics.isCircleBlocked(scene, bx, by, cr);
    }

    // Smooth waypoints via greedy line-of-sight string-pulling (eliminates robotic zigzags!)
    smoothPath(scene, sx, sy, pts, cr) {
      if (pts.length <= 1) return pts;
      const out = [];
      let curX = sx, curY = sy;
      let i = 0;
      while (i < pts.length) {
        let farthest = i;
        for (let j = pts.length - 1; j > i; j--) {
          if (this.hasLineOfSight(scene, curX, curY, pts[j].x, pts[j].y, cr)) {
            farthest = j;
            break;
          }
        }
        out.push(pts[farthest]);
        curX = pts[farthest].x;
        curY = pts[farthest].y;
        i = farthest + 1;
      }
      return out;
    }

    // Returns { ok, reachable, path: [{x,y},...] }
    findPath(scene, sx, sy, tx, ty, { approachRadius = 0, maxNodes = 3200 } = {}) {
      const cr = this.physics.PLAYER_RADIUS;
      const start = this.physics.findNearestWalkable(scene, sx, sy, cr, 64);

      // Pick goal: if approachRadius > 0 (e.g. approaching a chest/NPC/well), sample accessible points around it
      let goal = null;
      if (approachRadius > 0) {
        const candidates = [];
        for (const r of [approachRadius, approachRadius + 14, approachRadius + 28]) {
          for (let i = 0; i < 16; i++) {
            const ang = (i / 16) * Math.PI * 2;
            const cx = Math.round(tx + Math.cos(ang) * r);
            const cy = Math.round(ty + Math.sin(ang) * r);
            if (!this.physics.isCircleBlocked(scene, cx, cy, cr)) {
              candidates.push({ x: cx, y: cy, d: Math.hypot(cx - start.x, cy - start.y) });
            }
          }
        }
        candidates.sort((a, b) => a.d - b.d);
        goal = candidates[0] || null;
      } else {
        if (!this.physics.isCircleBlocked(scene, tx, ty, cr)) {
          goal = { x: tx, y: ty };
        } else {
          // Only snap up to 36px for slight mis-taps on an obstacle edge; beyond that report unreachable
          const near = this.physics.findNearestWalkable(scene, tx, ty, cr, 36);
          if (!this.physics.isCircleBlocked(scene, near.x, near.y, cr) && Math.hypot(near.x - tx, near.y - ty) <= 38) {
            goal = near;
          }
        }
      }

      if (!goal) return { ok: false, reachable: false, path: [] };

      // Fast direct path if clear LOS
      if (this.hasLineOfSight(scene, start.x, start.y, goal.x, goal.y, cr)) {
        return { ok: true, reachable: true, path: [{ x: goal.x, y: goal.y }] };
      }

      const c = this.cell;
      const W = Math.ceil(scene.w / c), H = Math.ceil(scene.h / c), N = W * H;
      const sgx = Math.max(0, Math.min(W - 1, Math.floor(start.x / c)));
      const sgy = Math.max(0, Math.min(H - 1, Math.floor(start.y / c)));
      const tgx = Math.max(0, Math.min(W - 1, Math.floor(goal.x / c)));
      const tgy = Math.max(0, Math.min(H - 1, Math.floor(goal.y / c)));

      const blockedCache = new Int8Array(N).fill(-1);
      const isCellBlocked = (gx, gy) => {
        if (gx < 0 || gy < 0 || gx >= W || gy >= H) return true;
        const idx = gy * W + gx;
        if (blockedCache[idx] !== -1) return blockedCache[idx] === 1;
        const b = this.physics.isCircleBlocked(scene, gx * c + c / 2, gy * c + c / 2, cr);
        blockedCache[idx] = b ? 1 : 0;
        return b;
      };

      const gScore = new Float32Array(N).fill(1e9);
      const cameFrom = new Int32Array(N).fill(-1);
      const closed = new Uint8Array(N);

      const startIdx = sgy * W + sgx;
      const goalIdx = tgy * W + tgx;
      gScore[startIdx] = 0;

      const hIdx = [startIdx], hF = [Math.hypot(tgx - sgx, tgy - sgy)];
      const push = (idx, f) => {
        hIdx.push(idx); hF.push(f);
        let i = hIdx.length - 1;
        while (i > 0) {
          const p = (i - 1) >> 1;
          if (hF[p] <= hF[i]) break;
          [hIdx[p], hIdx[i]] = [hIdx[i], hIdx[p]];
          [hF[p], hF[i]] = [hF[i], hF[p]];
          i = p;
        }
      };
      const pop = () => {
        const top = hIdx[0];
        const li = hIdx.pop(), lf = hF.pop();
        if (hIdx.length) {
          hIdx[0] = li; hF[0] = lf;
          let i = 0;
          while (true) {
            let l = (i << 1) + 1, r = l + 1, sm = i;
            if (l < hIdx.length && hF[l] < hF[sm]) sm = l;
            if (r < hIdx.length && hF[r] < hF[sm]) sm = r;
            if (sm === i) break;
            [hIdx[i], hIdx[sm]] = [hIdx[sm], hIdx[i]];
            [hF[i], hF[sm]] = [hF[sm], hF[i]];
            i = sm;
          }
        }
        return top;
      };

      const dirs = [
        [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
        [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414]
      ];
      let expanded = 0;
      let reached = false;

      while (hIdx.length && expanded < maxNodes) {
        const cur = pop();
        if (closed[cur]) continue;
        closed[cur] = 1;
        expanded++;
        if (cur === goalIdx) { reached = true; break; }

        const cx = cur % W, cy = (cur / W) | 0;
        for (const [dx, dy, cost] of dirs) {
          const nx = cx + dx, ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const nIdx = ny * W + nx;
          if (closed[nIdx]) continue;
          if (isCellBlocked(nx, ny)) continue;
          // Prevent diagonal corner cutting
          if (dx !== 0 && dy !== 0) {
            if (isCellBlocked(cx + dx, cy) || isCellBlocked(cx, cy + dy)) continue;
          }
          // Subtle preference for established pathways (dirt/stone/wood)
          const wx = nx * c + c / 2, wy = ny * c + c / 2;
          const surf = this.physics.getTerrainType(scene, wx, wy);
          const terrainMult = (surf === 'dirt' || surf === 'stone' || surf === 'wood') ? 0.88 : 1.0;
          const ng = gScore[cur] + cost * terrainMult;
          if (ng < gScore[nIdx]) {
            gScore[nIdx] = ng;
            cameFrom[nIdx] = cur;
            push(nIdx, ng + Math.hypot(tgx - nx, tgy - ny) * 0.88);
          }
        }
      }

      if (!reached) return { ok: false, reachable: false, path: [] };

      const raw = [];
      let trace = goalIdx;
      while (trace !== -1 && trace !== startIdx) {
        const gx = trace % W, gy = (trace / W) | 0;
        raw.push({ x: gx * c + c / 2, y: gy * c + c / 2 });
        trace = cameFrom[trace];
      }
      raw.reverse();
      if (raw.length) raw[raw.length - 1] = { x: goal.x, y: goal.y };
      const smoothed = this.smoothPath(scene, start.x, start.y, raw, cr);
      return { ok: true, reachable: true, path: smoothed };
    }
  }

  window.PathfindingSystem = PathfindingSystem;
})();
