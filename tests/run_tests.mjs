#!/usr/bin/env node
/**
 * Lanterns of Larkfen v15.2 — Automated Collision, Traversal & Headless Chromium QA Suite
 * Zero external npm dependencies (uses Node built-in vm, net, crypto).
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import net from 'node:net';
import crypto from 'node:crypto';
import { EventEmitter } from 'node:events';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SHOTS_DIR = path.join(__dirname, 'screenshots');

const args = new Set(process.argv.slice(2));
const runUnitOnly = args.has('--unit');
const runBrowserOnly = args.has('--browser');

let passed = 0, failed = 0;
const failures = [];

function assert(cond, msg) {
  if (cond) { passed++; console.log(`  [PASS] ${msg}`); }
  else { failed++; failures.push(msg); console.error(`  [FAIL] ${msg}`); }
}

class MiniWS extends EventEmitter {
  constructor(urlStr) {
    super();
    const u = new URL(urlStr);
    this.buf = Buffer.alloc(0); this.upgraded = false;
    const key = crypto.randomBytes(16).toString('base64');
    this.sock = net.connect(Number(u.port) || 80, u.hostname, () => {
      this.sock.write(
        `GET ${u.pathname}${u.search} HTTP/1.1\r\nHost: ${u.host}\r\n` +
        `Upgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\n\r\n`
      );
    });
    this.sock.on('error', e => this.emit('error', e));
    this.sock.on('data', chunk => {
      this.buf = Buffer.concat([this.buf, chunk]);
      if (!this.upgraded) {
        const idx = this.buf.indexOf('\r\n\r\n');
        if (idx === -1) return;
        this.upgraded = true;
        this.buf = this.buf.subarray(idx + 4);
        this.emit('open');
      }
      while (this.buf.length >= 2) {
        const op = this.buf[0] & 0x0f;
        let len = this.buf[1] & 0x7f, off = 2;
        if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
        else if (len === 127) { if (this.buf.length < 10) return; len = Number(this.buf.readBigUInt64BE(2)); off = 10; }
        if (this.buf.length < off + len) return;
        const payload = this.buf.subarray(off, off + len);
        this.buf = this.buf.subarray(off + len);
        if (op === 1) this.emit('message', payload);
        else if (op === 8) this.close();
      }
    });
  }
  send(str) {
    const data = Buffer.from(str, 'utf8'), mask = crypto.randomBytes(4);
    let hdr;
    if (data.length < 126) { hdr = Buffer.alloc(6); hdr[0] = 0x81; hdr[1] = 0x80 | data.length; mask.copy(hdr, 2); }
    else if (data.length < 65536) { hdr = Buffer.alloc(8); hdr[0] = 0x81; hdr[1] = 0xfe; hdr.writeUInt16BE(data.length, 2); mask.copy(hdr, 4); }
    else { hdr = Buffer.alloc(14); hdr[0] = 0x81; hdr[1] = 0xff; hdr.writeBigUInt64BE(BigInt(data.length), 2); mask.copy(hdr, 10); }
    const masked = Buffer.alloc(data.length);
    for (let i = 0; i < data.length; i++) masked[i] = data[i] ^ mask[i & 3];
    this.sock.write(Buffer.concat([hdr, masked]));
  }
  close() { try { this.sock.end(); } catch {} }
}

function loadSandbox(rels) {
  const store = new Map();
  const sb = {
    window: null, console, Math, Date, JSON, Object, Array, Number, String, Boolean, RegExp, Map, Set, Error,
    Uint8Array, Int8Array, Float32Array, Int32Array, Buffer, parseInt, parseFloat, isNaN, isFinite,
    localStorage: {
      getItem: k => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
      clear: () => store.clear(),
    },
    navigator: { userAgent: 'NodeTest', vibrate: () => false },
    performance: { now: () => Date.now() },
  };
  sb.window = sb;
  const ctx = vm.createContext(sb);
  for (const rel of rels) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctx, { filename: rel });
  }
  return sb;
}

function simulatePhysicalWalk(physics, scene, sx, sy, waypoints, maxSteps = 2600) {
  let x = sx, y = sy, wpIdx = 0, steps = 0, stuck = 0;
  const speed = 3.2;
  while (wpIdx < waypoints.length && steps < maxSteps) {
    const wp = waypoints[wpIdx];
    const dx = wp.x - x, dy = wp.y - y, dist = Math.hypot(dx, dy);
    if (dist <= 9) { wpIdx++; stuck = 0; continue; }
    const step = Math.min(speed, dist);
    const res = physics.moveCircle(scene, x, y, (dx / dist) * step, (dy / dist) * step);
    const moved = Math.hypot(res.x - x, res.y - y);
    x = res.x; y = res.y; steps++;
    if (moved < 0.15) {
      if (++stuck > 28) return { ok: false, reason: `Stuck at (${x.toFixed(1)},${y.toFixed(1)}) -> (${wp.x.toFixed(1)},${wp.y.toFixed(1)})` };
    } else stuck = 0;
  }
  const last = waypoints[waypoints.length - 1];
  const finalDist = Math.hypot(last.x - x, last.y - y);
  return { ok: wpIdx >= waypoints.length || finalDist <= 18, reason: finalDist <= 18 ? 'ok' : `finalDist=${finalDist.toFixed(1)}` };
}

function runUnitValidator() {
  console.log('\n==============================================================');
  console.log(' PART 1: Reconciled Collision, Traversal & Systems Validator');
  console.log('==============================================================');

  const sb = loadSandbox([
    'js/core/events.js',
    'js/data/assets.js',
    'js/data/inline_world_data.js',
    'js/data/items.js',
    'js/core/save.js',
    'js/data/world.js',
    'js/data/npcs.js',
    'js/data/quests.js',
    'js/systems/physics.js',
    'js/systems/pathfinding.js',
    'js/systems/fishing.js',
  ]);

  const physics = new sb.PhysicsEngine();
  physics.loadWorldMasks(sb.LARKFEN_ASSETS.grid, sb.LARKFEN_ASSETS.masks);
  const pathfinder = new sb.PathfindingSystem(physics);
  const regions = sb.LARKFEN_WORLD.REGIONS;

  console.log('\n--- 1A. Restored Illustrated Maps + Interiors + Art Demo Traversal ---');
  for (const [rid, scene] of Object.entries(regions)) {
    const rawSp = scene.fastTravel || (scene.type === 'interior' ? { x: Math.round(scene.w / 2), y: 360 } : { x: 668, y: 414 });
    const sp = physics.findNearestWalkable(scene, rawSp.x, rawSp.y, physics.PLAYER_RADIUS, 48);
    assert(!physics.isCircleBlocked(scene, sp.x, sp.y), `[${rid}] Spawn (${sp.x},${sp.y}) is walkable`);

    for (const ex of (scene.exits || [])) {
      const p = pathfinder.findPath(scene, sp.x, sp.y, ex.x, ex.y, { approachRadius: Math.max(22, (ex.r || 34) - 4) });
      assert(p.ok && p.path.length > 0, `[${rid}] Exit "${ex.label || ex.to}" (${ex.x},${ex.y}) reachable by A*`);
      if (p.ok && p.path.length > 0) {
        const sim = simulatePhysicalWalk(physics, scene, sp.x, sp.y, p.path);
        assert(sim.ok, `[${rid}] Exit "${ex.label || ex.to}" physically traversable via moveCircle (${sim.reason})`);
      }
      if (ex.to && regions[ex.to]) {
        const dest = regions[ex.to];
        const tx = ex.tx ?? (dest.fastTravel?.x || Math.round(dest.w / 2));
        const ty = ex.ty ?? (dest.fastTravel?.y || 360);
        assert(!physics.isCircleBlocked(dest, tx, ty), `[${rid} -> ${ex.to}] Arrival (${tx},${ty}) is walkable`);
      }
    }

    for (const lm of (scene.landmarks || [])) {
      const p = pathfinder.findPath(scene, sp.x, sp.y, lm.x, lm.y, { approachRadius: Math.max(36, (lm.r || 48) - 8) });
      assert(p.ok && p.path.length > 0, `[${rid}] Landmark "${lm.label || lm.id}" (${lm.x},${lm.y}) reachable by A*`);
      if (p.ok && p.path.length > 0) {
        const sim = simulatePhysicalWalk(physics, scene, sp.x, sp.y, p.path);
        assert(sim.ok, `[${rid}] Landmark "${lm.label || lm.id}" physically traversable (${sim.reason})`);
      }
    }

    for (const ch of (scene.chests || [])) {
      const p = pathfinder.findPath(scene, sp.x, sp.y, ch.x, ch.y, { approachRadius: 34 });
      assert(p.ok && p.path.length > 0, `[${rid}] Chest "${ch.id}" reachable by A*`);
    }

    const echoesHere = Object.values(sb.LARKFEN_WORLD.ECHO_MEMORIES).filter(e => e.region === rid);
    for (const ec of echoesHere) {
      const p = pathfinder.findPath(scene, sp.x, sp.y, ec.x, ec.y, { approachRadius: 32 });
      assert(p.ok && p.path.length > 0, `[${rid}] Echo "${ec.title}" reachable by A*`);
    }
  }

  console.log('\n--- 1B. Physics Invariants on Restored v14 Art & Art Demo ---');
  const village = regions.village;
  // River water blocked, wooden bridge walkable & reports wood surface
  assert(physics.isCircleBlocked(village, 480, 580), 'Upgraded Village river water blocks player');
  assert(!physics.isCircleBlocked(village, 248, 450), 'Upgraded Village west wooden bridge is walkable');
  assert(physics.getTerrainType(village, 248, 450) === 'wood', 'Upgraded Village bridge reports wood footsteps');
  // Art Demo invariants
  const demo = regions.art_demo;
  assert(physics.isCircleBlocked(demo, 672, 404), 'Art Demo Wishing Well blocks player');
  assert(physics.isCircleBlocked(demo, 300, 240), 'Art Demo Cottage foundation blocks player');
  assert(!physics.isCircleBlocked(demo, 950, 595), 'Art Demo wooden bridge over brook is walkable');
  assert(physics.isCircleBlocked(demo, 740, 700), 'Art Demo brook water blocks player');

  console.log('\n--- 1C. Fishing Strict Filtering & 14 Species SVGs ---');
  const fishList = sb.LARKFEN_DB.FISH_SPECIES;
  const svgs = new Set(fishList.map(f => sb.fishSVG(f, 48)));
  assert(fishList.length === 14 && svgs.size === 14, `All ${fishList.length} fish species have distinct bespoke SVG artwork`);
  const st = sb.SaveManager.createDefaultState();
  st.player.region = 'woods'; st.time.minutes = 720; st.time.weather = 'clear';
  const fsys = new sb.FishingSystem({ state: st, toast: () => {}, hasItem: () => false });
  let leaked = false;
  for (let i = 0; i < 120; i++) {
    const f = fsys.pickCatch('woods');
    if (f.time === 'night' || f.nightOnly || f.weather === 'Rain' || f.rainOnly) leaked = true;
  }
  assert(!leaked, 'Daytime clear fishing strictly excludes night/rain exclusive fish (120 trials)');
}

async function runBrowserQA() {
  console.log('\n==============================================================');
  console.log(' PART 2: Headless Chromium 832x384 Playthrough & Screenshots');
  console.log('==============================================================');

  const chromePath = ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find(p => fs.existsSync(p));
  if (!chromePath) { console.log('  [SKIP] Chromium not found'); return; }

  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  const port = 9333 + Math.floor(Math.random() * 400);
  const chrome = spawn(chromePath, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--no-proxy-server', '--allow-file-access-from-files',
    `--remote-debugging-port=${port}`, '--window-size=832,384', 'file://' + path.join(ROOT, 'index.html')
  ], { stdio: 'ignore' });

  let ws;
  try {
    let target;
    for (let i = 0; i < 40; i++) {
      await new Promise(r => setTimeout(r, 150));
      try { const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); target = list.find(t => t.type === 'page'); if (target) break; } catch {}
    }
    if (!target) throw new Error('Chromium DevTools target failed to start');

    ws = new MiniWS(target.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.once('open', res); ws.once('error', rej); });

    let msgId = 0;
    const pending = new Map();
    const consoleErrors = [], pageErrors = [];
    ws.on('message', buf => {
      const m = JSON.parse(buf.toString());
      if (m.id && pending.has(m.id)) {
        const { res, rej } = pending.get(m.id); pending.delete(m.id);
        if (m.error) rej(new Error(m.error.message)); else res(m.result);
      } else if (m.method === 'Runtime.exceptionThrown') {
        pageErrors.push(m.params.exceptionDetails.text + ' ' + (m.params.exceptionDetails.exception?.description || ''));
      } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
        consoleErrors.push(m.params.args.map(a => a.value || a.description).join(' '));
      }
    });
    const send = (method, params = {}) => new Promise((res, rej) => {
      const id = ++msgId; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params }));
    });
    const evalJS = async expr => {
      const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ': ' + (r.exceptionDetails.exception?.description || ''));
      return r.result.value;
    };
    const shot = async name => {
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(SHOTS_DIR, name), Buffer.from(data, 'base64'));
    };

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 832, height: 384, deviceScaleFactor: 2, mobile: true });
    await new Promise(r => setTimeout(r, 900));

    // Click New Adventure -> Begin Adventure with elementFromPoint verification
    const startOk = await evalJS(`(async () => {
      const b1 = document.getElementById('btn-new-adv');
      const r1 = b1.getBoundingClientRect();
      const top1 = document.elementFromPoint(r1.left + r1.width/2, r1.top + r1.height/2);
      if (top1 !== b1 && !b1.contains(top1)) return { ok: false, step: 'title' };
      b1.click();
      await new Promise(r => setTimeout(r, 250));
      const b2 = [...document.querySelectorAll('#modal-body button')].find(b => b.textContent.includes('Begin Adventure'));
      const r2 = b2.getBoundingClientRect();
      const top2 = document.elementFromPoint(r2.left + r2.width/2, r2.top + r2.height/2);
      if (top2 !== b2 && !b2.contains(top2)) return { ok: false, step: 'modal' };
      b2.click();
      await new Promise(r => setTimeout(r, 500));
      const g = window.LARKFEN_GAME;
      return {
        ok: document.getElementById('title-screen').classList.contains('hidden'),
        hasVillageImg: !!(g.images.map_village && g.images.map_village.naturalWidth === 1344),
        hasPlayerSprite: !!(g.images.p_down_0 && g.images.p_down_0.naturalWidth > 0),
        hasArtDemoImg: !!(g.images.map_art_demo && g.images.map_art_demo.naturalWidth === 1344)
      };
    })()`);
    assert(startOk.ok, 'Title screen -> New Adventure -> Begin Adventure hit-tested & started');
    assert(startOk.hasVillageImg && startOk.hasPlayerSprite, 'Restored v14 illustrated map (1344x756) & character sprite loaded cleanly');
    assert(startOk.hasArtDemoImg, 'Proposed Art Direction Preview village square image (1344x756) loaded cleanly');

    await shot('v15_2_village_restored.png');

    // Continuous diagonal movement check
    const mv = await evalJS(`(async () => {
      const g = window.LARKFEN_GAME;
      const sx = g.state.player.x, sy = g.state.player.y;
      g.keys['d'] = true; g.keys['s'] = true;
      await new Promise(r => setTimeout(r, 420));
      g.keys['d'] = false; g.keys['s'] = false;
      return { dx: g.state.player.x - sx, dy: g.state.player.y - sy };
    })()`);
    assert(Math.hypot(mv.dx, mv.dy) > 25, `Continuous v15 swept movement works on restored v14 map (dx=${mv.dx.toFixed(1)}, dy=${mv.dy.toFixed(1)})`);

    // Capture Dev Collision Overlay on restored Village
    await evalJS(`window.LARKFEN_GAME.state.settings.devCollisionOverlay = true;`);
    await new Promise(r => setTimeout(r, 200));
    await shot('v15_2_village_dev_collision.png');
    await evalJS(`window.LARKFEN_GAME.state.settings.devCollisionOverlay = false;`);

    // Capture restored Orchard, Woods, Belfry
    await evalJS(`window.LARKFEN_GAME.transitionTo('orchard', 530, 410);`);
    await new Promise(r => setTimeout(r, 250));
    await shot('v15_2_orchard_restored.png');

    await evalJS(`window.LARKFEN_GAME.transitionTo('woods', 640, 480);`);
    await new Promise(r => setTimeout(r, 250));
    await shot('v15_2_woods_restored.png');

    await evalJS(`window.LARKFEN_GAME.transitionTo('belfry', 660, 420);`);
    await new Promise(r => setTimeout(r, 250));
    await shot('v15_2_belfry_restored.png');

    // Capture Proposed Art Direction Preview area (normal + F9 collision overlay!)
    await evalJS(`window.LARKFEN_GAME.transitionTo('art_demo', 672, 540);`);
    await new Promise(r => setTimeout(r, 300));
    await shot('v15_2_art_direction_preview.png');

    await evalJS(`window.LARKFEN_GAME.state.settings.devCollisionOverlay = true;`);
    await new Promise(r => setTimeout(r, 200));
    await shot('v15_2_art_direction_preview_collision.png');
    await evalJS(`window.LARKFEN_GAME.state.settings.devCollisionOverlay = false;`);

    // Verify zero console & runtime errors
    assert(consoleErrors.length === 0, `Zero console errors (${consoleErrors.length})`);
    assert(pageErrors.length === 0, `Zero uncaught runtime exceptions (${pageErrors.length})`);
    if (consoleErrors.length) console.error('Console errors:', consoleErrors);
    if (pageErrors.length) console.error('Page errors:', pageErrors);
  } finally {
    if (ws) try { ws.close(); } catch {}
    try { chrome.kill('SIGKILL'); } catch {}
  }
}

(async () => {
  if (!runBrowserOnly) runUnitValidator();
  if (!runUnitOnly) await runBrowserQA();
  console.log('\n==============================================================');
  console.log(` TOTAL: ${passed} passed, ${failed} failed`);
  console.log('==============================================================');
  if (failed > 0) { console.error('Failures:\n - ' + failures.join('\n - ')); process.exit(1); }
})();
