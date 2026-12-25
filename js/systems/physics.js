// Lanterns of Larkfen v15.1 — Reconciled Swept-Circle Physics & Collision Engine
// Combines v15 continuous swept substeps, analytical wall sliding, and forgiving corner nudging
// with exact reconciled collision against the restored v14 illustrated maps + object-specific interiors & art preview.
(function () {
  const PLAYER_RADIUS = 8; // Circular foot collider radius (fits comfortably through all v14 doorways & bridges)
  const MAX_SUBSTEP = 3.5; // Prevents tunneling through thin fences or walls at sprint speed

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function circleIntersectsRect(cx, cy, cr, rx, ry, rw, rh) {
    const nx = clamp(cx, rx, rx + rw);
    const ny = clamp(cy, ry, ry + rh);
    const dx = cx - nx, dy = cy - ny;
    return (dx * dx + dy * dy) < cr * cr;
  }

  function circleIntersectsCircle(ax, ay, ar, bx, by, br) {
    const dx = ax - bx, dy = ay - by, r = ar + br;
    return (dx * dx + dy * dy) < r * r;
  }

  // Reconciled walkable bridge/stair overrides & water/solid fixes for restored v14 illustrated maps (1344 x 756)
  const RECONCILED_MAP_FIXES = {
    village: {
      walkableOverrides: [
        // West wooden bridge & central south bridge & fishing dock
        { shape: 'rect', x: 312, y: 344, w: 120, h: 60 },
        { shape: 'rect', x: 602, y: 492, w: 72, h: 96 },
        { shape: 'rect', x: 874, y: 432, w: 68, h: 120 },
      ],
      extraSolids: [],
      woodZones: [
        { x: 312, y: 344, w: 120, h: 60 },
        { x: 602, y: 492, w: 72, h: 96 },
        { x: 874, y: 432, w: 68, h: 120 }
      ]
    },
    orchard: {
      walkableOverrides: [
        // Smooth approaches on diagonal wooden bridge & south brook bridge
        { shape: 'rect', x: 472, y: 374, w: 126, h: 82 },
        { shape: 'rect', x: 722, y: 598, w: 96, h: 68 },
      ],
      extraSolids: [],
      woodZones: [
        { x: 472, y: 374, w: 126, h: 82 },
        { x: 722, y: 598, w: 96, h: 68 }
      ]
    },
    woods: {
      walkableOverrides: [
        // Lantern Pier dock & southeast wooden stairs
        { shape: 'rect', x: 598, y: 494, w: 144, h: 88 },
        { shape: 'rect', x: 1034, y: 556, w: 72, h: 72 },
      ],
      extraSolids: [],
      woodZones: [
        { x: 598, y: 494, w: 144, h: 88 },
        { x: 1034, y: 556, w: 72, h: 72 }
      ]
    },
    belfry: {
      walkableOverrides: [
        // Stepping stones path across lower-left pond + wooden staircases
        { shape: 'rect', x: 324, y: 596, w: 178, h: 56 },
        { shape: 'rect', x: 632, y: 222, w: 66, h: 66 },
        { shape: 'rect', x: 158, y: 500, w: 68, h: 68 },
        { shape: 'rect', x: 1022, y: 520, w: 66, h: 70 }
      ],
      extraSolids: [],
      woodZones: [
        { x: 632, y: 222, w: 66, h: 66 },
        { x: 158, y: 500, w: 68, h: 68 },
        { x: 1022, y: 520, w: 66, h: 70 }
      ]
    }
  };

  class PhysicsEngine {
    constructor() {
      this.PLAYER_RADIUS = PLAYER_RADIUS;
      this.gridMeta = null;
      this.decodedMasks = {}; // regionId -> Uint8Array(cw * ch)
      this.openGates = {};
    }

    setOpenGates(map) {
      this.openGates = map || {};
    }

    loadWorldMasks(gridMeta, masksBase64) {
      this.gridMeta = gridMeta || { w: 1344, h: 756, cell: 8, cw: 168, ch: 95 };
      this.decodedMasks = {};
      if (!masksBase64) return;
      for (const [rid, b64] of Object.entries(masksBase64)) {
        let bin;
        if (typeof atob === 'function') {
          const str = atob(b64);
          bin = new Uint8Array(str.length);
          for (let i = 0; i < str.length; i++) bin[i] = str.charCodeAt(i);
        } else if (typeof Buffer !== 'undefined') {
          bin = Uint8Array.from(Buffer.from(b64, 'base64'));
        } else {
          continue;
        }
        const total = this.gridMeta.cw * this.gridMeta.ch;
        const unpacked = new Uint8Array(total);
        for (let i = 0; i < total; i++) {
          unpacked[i] = (bin[i >> 3] >> (i & 7)) & 1;
        }
        this.decodedMasks[rid] = unpacked;
      }
    }

    _inShapeList(x, y, cr, list) {
      if (!list) return false;
      for (const s of list) {
        if (s.shape === 'circle') {
          if (circleIntersectsCircle(x, y, cr, s.x, s.y, s.r)) return true;
        } else {
          if (circleIntersectsRect(x, y, cr, s.x, s.y, s.w, s.h)) return true;
        }
      }
      return false;
    }

    _pointInShapeList(x, y, list) {
      if (!list) return false;
      for (const s of list) {
        if (s.shape === 'circle') {
          if (Math.hypot(x - s.x, y - s.y) <= s.r) return true;
        } else {
          if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return true;
        }
      }
      return false;
    }

    _isMaskCellBlocked(rid, wx, wy) {
      const mask = this.decodedMasks[rid];
      const gm = this.gridMeta;
      if (!mask || !gm) return false;
      const gx = Math.floor(wx / gm.cell);
      const gy = Math.floor(wy / gm.cell);
      if (gx < 0 || gy < 0 || gx >= gm.cw || gy >= gm.ch) return true;
      return mask[gy * gm.cw + gx] === 1;
    }

    getColliders(scene) {
      if (!scene) return [];
      const out = [];
      for (const obj of (scene.colliders || [])) {
        if (obj.type === 'gate' && this.openGates[obj.id]) continue;
        out.push(obj);
      }
      for (const ob of (scene.obstacles || [])) {
        out.push({ shape: ob.shape || 'rect', x: ob.x, y: ob.y, w: ob.w, h: ob.h, r: ob.r, label: ob.label });
      }
      const fix = RECONCILED_MAP_FIXES[scene.id];
      if (fix && fix.extraSolids) {
        for (const s of fix.extraSolids) out.push(s);
      }
      return out;
    }

    // Single source of truth used by BOTH manual swept movement AND unified A* pathfinding
    isCircleBlocked(scene, x, y, cr = PLAYER_RADIUS) {
      if (!scene) return true;
      const b = scene.bounds || { minX: 16, maxX: (scene.w || 1344) - 16, minY: 16, maxY: (scene.h || 756) - 16 };
      if (x - cr < b.minX || x + cr > b.maxX || y - cr < b.minY || y + cr > b.maxY) return true;

      // 1. Explicit object-specific colliders (interiors, art_demo, dynamic gates, extra solids)
      for (const c of this.getColliders(scene)) {
        if (c.shape === 'circle') {
          if (circleIntersectsCircle(x, y, cr, c.x, c.y, c.r)) return true;
        } else {
          if (circleIntersectsRect(x, y, cr, c.x, c.y, c.w, c.h)) return true;
        }
      }

      // 2. Explicit water zones (carved out by bridges/docks/stepping stones)
      if (scene.waterZones && scene.waterZones.length) {
        const onBridge = this._pointInShapeList(x, y, scene.bridges) || this._pointInShapeList(x, y, scene.docks);
        if (!onBridge) {
          for (const wz of scene.waterZones) {
            if (wz.shape === 'circle' ? circleIntersectsCircle(x, y, cr, wz.x, wz.y, wz.r) : circleIntersectsRect(x, y, cr, wz.x, wz.y, wz.w, wz.h)) {
              return true;
            }
          }
        }
      }

      // 3. Restored v14 illustrated map bitmask (unless inside a reconciled walkable bridge/stair override)
      if (!scene.useExplicitColliders && this.decodedMasks[scene.id]) {
        const fix = RECONCILED_MAP_FIXES[scene.id];
        if (fix && this._pointInShapeList(x, y, fix.walkableOverrides)) {
          return false;
        }
        // Sample center + 8 points around foot circle for smooth continuous edge contact
        if (this._isMaskCellBlocked(scene.id, x, y)) return true;
        const r = Math.max(2, cr - 1);
        const d = r * 0.7071;
        const pts = [
          [x + r, y], [x - r, y], [x, y + r], [x, y - r],
          [x + d, y + d], [x - d, y + d], [x + d, y - d], [x - d, y - d]
        ];
        for (const [px, py] of pts) {
          if (fix && this._pointInShapeList(px, py, fix.walkableOverrides)) continue;
          if (this._isMaskCellBlocked(scene.id, px, py)) return true;
        }
      }
      return false;
    }

    // Swept substep movement with smooth analytical wall sliding + forgiving corner nudge
    moveCircle(scene, sx, sy, dx, dy, cr = PLAYER_RADIUS) {
      const dist = Math.hypot(dx, dy);
      if (dist < 1e-5) return { x: sx, y: sy, blockedX: false, blockedY: false };

      const steps = Math.max(1, Math.ceil(dist / MAX_SUBSTEP));
      const stepX = dx / steps;
      const stepY = dy / steps;
      let x = sx, y = sy;
      let blockedX = false, blockedY = false;

      for (let i = 0; i < steps; i++) {
        // Try combined diagonal move first
        if (!this.isCircleBlocked(scene, x + stepX, y + stepY, cr)) {
          x += stepX;
          y += stepY;
          continue;
        }
        // Axis-separated smooth sliding
        let movedAxis = false;
        if (Math.abs(stepX) > 1e-5 && !this.isCircleBlocked(scene, x + stepX, y, cr)) {
          x += stepX;
          movedAxis = true;
          if (Math.abs(stepY) > 1e-5) blockedY = true;
        } else if (Math.abs(stepX) > 1e-5) {
          blockedX = true;
        }

        if (Math.abs(stepY) > 1e-5 && !this.isCircleBlocked(scene, x, y + stepY, cr)) {
          y += stepY;
          movedAxis = true;
        } else if (Math.abs(stepY) > 1e-5) {
          blockedY = true;
        }

        // Forgiving corner nudge around doorways, bridges, and fence posts (never penetrates solid!)
        if (!movedAxis) {
          const nudge = Math.min(2.2, Math.hypot(stepX, stepY));
          if (Math.abs(stepX) >= Math.abs(stepY)) {
            if (!this.isCircleBlocked(scene, x + stepX, y - 6, cr) && !this.isCircleBlocked(scene, x, y - nudge, cr)) {
              y -= nudge;
            } else if (!this.isCircleBlocked(scene, x + stepX, y + 6, cr) && !this.isCircleBlocked(scene, x, y + nudge, cr)) {
              y += nudge;
            }
          } else {
            if (!this.isCircleBlocked(scene, x - 6, y + stepY, cr) && !this.isCircleBlocked(scene, x - nudge, y, cr)) {
              x -= nudge;
            } else if (!this.isCircleBlocked(scene, x + 6, y + stepY, cr) && !this.isCircleBlocked(scene, x + nudge, y, cr)) {
              x += nudge;
            }
          }
        }
      }
      return { x, y, blockedX, blockedY };
    }

    findNearestWalkable(scene, x, y, cr = PLAYER_RADIUS, maxR = 96) {
      if (!this.isCircleBlocked(scene, x, y, cr)) return { x, y };
      for (let r = 4; r <= maxR; r += 4) {
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const nx = Math.round(x + Math.cos(ang) * r);
          const ny = Math.round(y + Math.sin(ang) * r);
          if (!this.isCircleBlocked(scene, nx, ny, cr)) return { x: nx, y: ny };
        }
      }
      return { x, y };
    }

    getTerrainType(scene, x, y) {
      if (scene && scene.useExplicitColliders) {
        if (this._pointInShapeList(x, y, scene.bridges) || this._pointInShapeList(x, y, scene.docks)) return 'wood';
        if (this._pointInShapeList(x, y, scene.stoneZones)) return 'stone';
        return scene.defaultSurface || 'grass';
      }
      if (!scene) return 'grass';
      if (scene.type === 'interior') return 'interior';
      if (this._pointInShapeList(x, y, scene.bridges) || this._pointInShapeList(x, y, scene.docks)) return 'wood';
      const fix = RECONCILED_MAP_FIXES[scene.id];
      if (fix && this._pointInShapeList(x, y, fix.woodZones)) return 'wood';
      if (scene.id === 'art_demo') {
        if (Math.hypot(x - 670, y - 405) < 235) return 'stone';
        return 'grass';
      }
      if (scene.id === 'belfry') return 'stone';
      return 'dirt';
    }
  }

  window.PhysicsEngine = PhysicsEngine;
})();
