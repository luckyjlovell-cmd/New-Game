// Lanterns of Larkfen v14.0 — Persistent Save System (Slots, Backups, Recovery, Export/Import, v13 Migration)
(function () {
  const SCHEMA_VERSION = 15;
  const PREFIX = 'larkfen_v14_';
  const META_KEY = PREFIX + 'meta';
  const SLOTS = ['slot_1', 'slot_2', 'slot_3'];

  function checksum(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function createDefaultState(slotName = 'New Adventure', playerName = 'Rowan') {
    return {
      schemaVersion: SCHEMA_VERSION,
      slotName,
      savedAt: Date.now(),
      playTimeSec: 0,
      player: {
        name: playerName,
        cloakTint: 'default', // default, forest, indigo, amber
        hatStyle: 'wayfinder',
        region: 'village',
        x: 672, y: 466,
        facing: 'down',
      },
      coins: 25,
      inventory: [
        { id: 'bamboo_rod', qty: 1 },
        { id: 'traveler_boots', qty: 1 },
        { id: 'worm_bait', qty: 4 },
        { id: 'herb_seeds', qty: 2 },
      ],
      equipment: {
        rod: 'bamboo_rod',
        lure: 'worm_bait',
        boots: 'traveler_boots',
        charm: null,
      },
      echoes: [],         // Collected Echo IDs (max 8 original + expandable)
      chests: [],         // Opened Chest IDs (never duplicate rewards!)
      foragePicked: [],   // Respawns each morning
      discoveredRegions: ['village'],
      restoredLanterns: ['village'],
      unlockedRecipes: ['grilled_trout', 'honey_cake', 'herbal_remedy', 'firefly_lure', 'lantern_charm'],
      worldFlags: {
        wellAwakened: false,
        ruinChamberOpen: false,
        lighthouseStudyOpen: false,
        villageMemoryUnlocked: false,
        catAdopted: false,
        catFollowing: false,
        vesperOutcome: null, // 'diplomatic' | 'duel_won' | 'pragmatic'
        storyEnding: null,
      },
      quests: {
        active: ['main_echoes'],
        completed: [],
        tracked: 'main_echoes',
        progress: {},
      },
      npcs: {
        mira:     { hearts: 1, talked: 0, memories: [], giftedToday: false },
        pip:      { hearts: 0, talked: 0, memories: [], giftedToday: false },
        bram:     { hearts: 0, talked: 0, memories: [], giftedToday: false },
        tessa:    { hearts: 0, talked: 0, memories: [], giftedToday: false },
        finnegan: { hearts: 0, talked: 0, memories: [], giftedToday: false },
        vesper:   { hearts: 0, talked: 0, memories: [], giftedToday: false },
      },
      personality: {
        compassion: 1, courage: 1, honesty: 1, wit: 1, generosity: 1, pragmatism: 1, diplomacy: 1
      },
      skills: {
        exploration: { xp: 0, level: 1 },
        fishing:     { xp: 0, level: 1 },
        gathering:   { xp: 0, level: 1 },
        crafting:    { xp: 0, level: 1 },
        diplomacy:   { xp: 0, level: 1 },
      },
      fishing: {
        totalCaught: 0,
        records: {}, // fishId -> { count, maxCm, maxKg, firstRegion, firstDay, weather }
        trophyFish: null,
      },
      home: {
        level: 1,
        garden: [
          { id: 0, crop: null, plantedDay: 0, ready: false },
          { id: 1, crop: null, plantedDay: 0, ready: false },
          { id: 2, crop: null, plantedDay: 0, ready: false },
        ],
        displayedKeepsakes: [],
      },
      time: {
        day: 1,
        seasonIdx: 0, // 0 Spring, 1 Summer, 2 Autumn, 3 Winter
        minutes: 9 * 60, // 09:00 AM
        weather: 'Clear', // Clear, Mist, Rain
      },
      achievements: [],
      dialogueHistory: [],
      settings: {
        musicVol: 0.45,
        sfxVol: 0.65,
        ambienceVol: 0.50,
        joySize: 1.0,
        joySensitivity: 1.0,
        joyOpacity: 0.82,
        floatingJoy: false,
        leftHanded: false,
        haptics: true,
        cameraZoom: 1.35,
        textSize: 'normal', // small, normal, large
        dialogueSpeed: 'normal', // normal, fast, instant
        reducedMotion: false,
        simplifiedFishing: false,
        showTreasureMarkers: true,
        tutorialsEnabled: true,
        minimapCollapsed: false,
        objectiveCollapsed: false,
        joyDeadzone: 0.14,
        toggleSprint: false,
        tapToWalk: true,
        cameraLookahead: true,
        devCollisionOverlay: false,
        keybinds: { up: 'w', down: 's', left: 'a', right: 'd', interact: 'e', sprint: 'shift', menu: 'escape' },
      },
    };
  }

  function migrateState(raw) {
    const base = createDefaultState(raw.slotName || 'Recovered Save', raw.player?.name || 'Rowan');
    if (!raw || typeof raw !== 'object') return base;
    // Handle v13 flat saves gracefully if imported
    if (!raw.schemaVersion || raw.schemaVersion < 14) {
      base.coins = typeof raw.coins === 'number' ? raw.coins : base.coins;
      if (Array.isArray(raw.echoes)) base.echoes = [...new Set(raw.echoes)];
      if (Array.isArray(raw.chests)) base.chests = [...new Set(raw.chests)];
      if (raw.region) base.player.region = raw.region;
      if (typeof raw.x === 'number') base.player.x = raw.x;
      if (typeof raw.y === 'number') base.player.y = raw.y;
      if (raw.litWell) base.worldFlags.wellAwakened = true;
      return base;
    }
    // Deep-merge v14 save safely so missing fields from older sub-versions default cleanly
    const merged = {
      ...base, ...raw,
      player:      { ...base.player, ...(raw.player || {}) },
      equipment:   { ...base.equipment, ...(raw.equipment || {}) },
      worldFlags:  { ...base.worldFlags, ...(raw.worldFlags || {}) },
      quests:      { ...base.quests, ...(raw.quests || {}) },
      personality: { ...base.personality, ...(raw.personality || {}) },
      skills:      { ...base.skills, ...(raw.skills || {}) },
      fishing:     { ...base.fishing, ...(raw.fishing || {}) },
      home:        { ...base.home, ...(raw.home || {}) },
      time:        { ...base.time, ...(raw.time || {}) },
      settings:    { ...base.settings, ...(raw.settings || {}) },
      npcs:        { ...base.npcs },
    };
    for (const k of Object.keys(base.npcs)) {
      merged.npcs[k] = { ...base.npcs[k], ...((raw.npcs && raw.npcs[k]) || {}) };
    }
    merged.schemaVersion = SCHEMA_VERSION;
    return merged;
  }

  function safeStorageGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function safeStorageSet(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }
  function safeStorageDel(k) { try { localStorage.removeItem(k); } catch {} }

  function packPayload(state) {
    const dataStr = JSON.stringify(state);
    return JSON.stringify({ v: SCHEMA_VERSION, cs: checksum(dataStr), data: dataStr });
  }

  function unpackPayload(rawStr) {
    if (!rawStr) return null;
    try {
      const env = JSON.parse(rawStr);
      if (env && typeof env.data === 'string' && env.cs) {
        if (checksum(env.data) !== env.cs) return { corrupted: true };
        return { ok: true, state: migrateState(JSON.parse(env.data)) };
      }
      // Support raw un-enveloped JSON imports
      if (env && typeof env === 'object') return { ok: true, state: migrateState(env) };
    } catch {}
    return { corrupted: true };
  }

  const SaveManager = {
    SLOTS,
    createDefaultState,
    getMeta() {
      const raw = safeStorageGet(META_KEY);
      try { return raw ? JSON.parse(raw) : { lastSlot: null }; } catch { return { lastSlot: null }; }
    },
    setMeta(meta) { safeStorageSet(META_KEY, JSON.stringify(meta)); },

    save(slotId, state, { isBackup = false } = {}) {
      if (!SLOTS.includes(slotId)) slotId = 'slot_1';
      state.savedAt = Date.now();
      const key = PREFIX + slotId;
      // Rotate previous valid save into automatic backup before overwriting
      if (!isBackup) {
        const prev = safeStorageGet(key);
        if (prev && unpackPayload(prev)?.ok) safeStorageSet(key + '_backup', prev);
      }
      const ok = safeStorageSet(key, packPayload(state));
      if (ok) {
        const meta = this.getMeta();
        meta.lastSlot = slotId;
        this.setMeta(meta);
        window.GameEvents?.emit('save:written', { slotId, savedAt: state.savedAt });
      }
      return ok;
    },

    load(slotId) {
      const key = PREFIX + slotId;
      const primary = unpackPayload(safeStorageGet(key));
      if (primary?.ok) return { ok: true, state: primary.state, recovered: false };
      // Corrupted-save recovery from automatic backup!
      if (primary?.corrupted) {
        const bak = unpackPayload(safeStorageGet(key + '_backup'));
        if (bak?.ok) {
          safeStorageSet(key, packPayload(bak.state));
          return { ok: true, state: bak.state, recovered: true, note: 'Primary save was corrupted; automatically restored from backup!' };
        }
        return { ok: false, corrupted: true, note: 'Save file was corrupted and no valid backup existed.' };
      }
      return { ok: false, empty: true };
    },

    listSlots() {
      return SLOTS.map(id => {
        const res = this.load(id);
        if (!res.ok) return { id, empty: !res.corrupted, corrupted: !!res.corrupted };
        const s = res.state;
        return {
          id, empty: false, recovered: res.recovered,
          slotName: s.slotName || id,
          playerName: s.player.name,
          region: s.player.region,
          day: s.time.day,
          echoes: s.echoes.length,
          chests: s.chests.length,
          coins: s.coins,
          savedAt: s.savedAt,
        };
      });
    },

    deleteSlot(slotId) {
      safeStorageDel(PREFIX + slotId);
      safeStorageDel(PREFIX + slotId + '_backup');
    },

    exportJSON(state) {
      return packPayload(state);
    },

    importJSON(slotId, jsonStr) {
      const parsed = unpackPayload(jsonStr);
      if (!parsed?.ok) return { ok: false, error: 'Invalid or corrupted save JSON.' };
      this.save(slotId, parsed.state);
      return { ok: true, state: parsed.state };
    },

    hasAnySave() {
      return this.listSlots().some(s => !s.empty && !s.corrupted);
    },

    getMostRecentSlot() {
      const meta = this.getMeta();
      if (meta.lastSlot && this.load(meta.lastSlot).ok) return meta.lastSlot;
      const valid = this.listSlots().filter(s => !s.empty && !s.corrupted).sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
      return valid[0]?.id || null;
    }
  };

  window.SaveManager = SaveManager;
})();
