// Lanterns of Larkfen v15.2 — Upgraded Modern Indie RPG World Regions, Exact Colliders, Interiors & 8 Echo Memories
(function () {
  const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

  const ECHO_MEMORIES = {
    echo_bridge: {
      id: 'echo_bridge', region: 'village', x: 672, y: 594,
      title: 'The Crossing of First Lanterns', era: 'Founding Year · 112 Summers Ago',
      subtitle: 'South Bridge Memory',
      text: 'Two travelers met over the flooded brook with only one tallow lamp between them. They hammered four cedar planks from a fallen willow and swore no stranger would cross Larkfen in the dark again.',
      insight: 'Unlocks the origin of the Valley Lantern Pact in your Lore Encyclopedia.'
    },
    echo_hay: {
      id: 'echo_hay', region: 'village', x: 856, y: 458,
      title: 'Harvest Song of the Hay Yard', era: 'Third Autumn Festival',
      subtitle: 'Brookside Plaza Memory',
      text: 'Laughter rings from rafters stacked with golden timothy. When the early frost threatened the orchard, every villager carried armfuls of straw up the hill to wrap the young saplings through the night.',
      insight: 'Reveals how the village and orchard became sister settlements.'
    },
    echo_windmill: {
      id: 'echo_windmill', region: 'orchard', x: 356, y: 242,
      title: 'Sails Against the Silver Squall', era: 'The Great Gale',
      subtitle: 'Windmill Ridge Memory',
      text: 'When the eastern gale tore loose the windmill brake, an apprentice climbed the spar with a belt of woven cider-twine. She held the sails until the bells tolled calm, earning the Orchard’s brass emblem.',
      insight: 'Records the old Millwright’s Oath etched into the windmill beam.'
    },
    echo_gate: {
      id: 'echo_gate', region: 'orchard', x: 1054, y: 378,
      title: 'The Pink-Blossom Truce', era: 'Forty Years Ago',
      subtitle: 'Orchard Grove Memory',
      text: 'Two rival cider houses laid their ledgers beneath the oldest cherry tree. Rather than fence the brook, they grafted one shared tree whose fruit tastes faintly of wild honey and river rain.',
      insight: 'Explains why Starling Orchard has no tollgate on its eastern road.'
    },
    echo_ruin: {
      id: 'echo_ruin', region: 'woods', x: 944, y: 292,
      title: 'Vow of the Mossy Arch', era: 'Before the Village',
      subtitle: 'Ruin Arch Memory',
      text: 'Long before cottages stood by the brook, Glass-Weavers sang memories into quartz shards so grief and joy would not vanish with the mist. They sealed their sanctuary behind a star-shaped stone.',
      insight: 'Hints that the Mossy Star Seal can open the Ancient Ruin Sanctuary.'
    },
    echo_pier: {
      id: 'echo_pier', region: 'woods', x: 484, y: 594,
      title: 'The Quiet Fisherman’s Lantern', era: 'Twenty Winters Ago',
      subtitle: 'Lantern Pier Memory',
      text: 'A child who could not sleep sat on the damp cedar planks beside a single glowing bobber. A colossal silver-finned shadow circled below, leaving a ripple of warm amber light across the lily pads.',
      insight: 'First recorded sighting of the legendary Lantern Leviathan.'
    },
    echo_shrine: {
      id: 'echo_shrine', region: 'belfry', x: 300, y: 196,
      title: 'Chime of the Ridge Shrine', era: 'The Quiet Century',
      subtitle: 'Belfry Shrine Memory',
      text: 'Pilgrims hung copper bells along the cliff cedars so the wind itself would remember their names. Each chime carried down to the valley well, keeping the water clear even in drought.',
      insight: 'Connects Belfry Ridge’s wind chimes directly to Larkfen’s Wishing Well.'
    },
    echo_light: {
      id: 'echo_light', region: 'belfry', x: 576, y: 666,
      title: 'Beam Over the Fog-Sea', era: 'The Night of Returning Boats',
      subtitle: 'Lighthouse Pier Memory',
      text: 'When thick valley mist swallowed the highland road, the lighthouse keeper burned her own treasured amber sunstone in the mirror-lens. The warm beam guided every lost traveler safely home.',
      insight: 'Reveals why the Belfry Beacon still answers to an awakened Well.'
    }
  };

  // 4 Exterior Regions — Upgraded v15.2 Art Direction (1344x756) with Exact Object-Specific Colliders
  const REGIONS = {
    village: {
      id: 'village', name: 'Larkfen Village', subtitle: 'Brookside Settlement & Market Square',
      type: 'exterior', w: 1344, h: 756,
      useExplicitColliders: true,
      defaultSurface: 'grass',
      musicTheme: 'village',
      ambientType: 'village',
      mapDesc: 'Warm thatched cottages, the central cobblestone Wishing Well plaza, market stall, and your Traveler’s Cottage.',
      fastTravel: { x: 672, y: 466 },
      spawn: { x: 672, y: 466 },
      bounds: { minX: 18, maxX: 1326, minY: 22, maxY: 740 },
      colliders: [
        { shape: 'rect', x: 168, y: 74, w: 284, h: 174, label: 'Traveler Cottage' },
        { shape: 'rect', x: 56, y: 205, w: 118, h: 102, label: 'West Yard Fence' },
        { shape: 'rect', x: 164, y: 274, w: 156, h: 66, label: 'South Yard Fence' },
        { shape: 'rect', x: 842, y: 58, w: 344, h: 208, label: 'Hearthstone Hall' },
        { shape: 'rect', x: 486, y: 184, w: 80, h: 62, label: 'Notice Board' },
        { shape: 'circle', x: 672, y: 368, r: 52, label: 'Wishing Well' },
        { shape: 'rect', x: 196, y: 556, w: 192, h: 152, label: 'Market Stall' },
        { shape: 'rect', x: 824, y: 486, w: 68, h: 36, label: 'Brook Bench' },
        { shape: 'circle', x: 592, y: 232, r: 11, label: 'North Lantern' },
        { shape: 'circle', x: 418, y: 434, r: 11, label: 'West Lantern' },
        { shape: 'circle', x: 560, y: 544, r: 11, label: 'SW Lantern' },
        { shape: 'circle', x: 780, y: 544, r: 11, label: 'SE Lantern' },
        { shape: 'circle', x: 922, y: 424, r: 11, label: 'East Lantern' },
        { shape: 'circle', x: 58, y: 176, r: 52, label: 'NW Oak' },
        { shape: 'circle', x: 526, y: 106, r: 46, label: 'North Oak' },
        { shape: 'circle', x: 814, y: 144, r: 44, label: 'North Cherry Tree' },
        { shape: 'circle', x: 1272, y: 194, r: 56, label: 'NE Oak' },
        { shape: 'circle', x: 70, y: 674, r: 72, label: 'SW Oak' },
        { shape: 'circle', x: 1286, y: 672, r: 68, label: 'SE Oak' },
        { shape: 'circle', x: 986, y: 698, r: 46, label: 'South Cherry Tree' }
      ],
      waterZones: [
        { shape: 'rect', x: 0, y: 366, w: 224, h: 104, label: 'West Brook' },
        { shape: 'rect', x: 180, y: 420, w: 240, h: 120, label: 'West Bend' },
        { shape: 'rect', x: 350, y: 518, w: 250, h: 124, label: 'SW Brook' },
        { shape: 'rect', x: 580, y: 538, w: 210, h: 122, label: 'Center Brook' },
        { shape: 'rect', x: 770, y: 502, w: 250, h: 152, label: 'SE Brook' },
        { shape: 'rect', x: 960, y: 440, w: 384, h: 196, label: 'East Pond' }
      ],
      bridges: [
        { shape: 'rect', x: 140, y: 396, w: 216, h: 112, label: 'West Wooden Bridge' },
        { shape: 'rect', x: 590, y: 522, w: 164, h: 166, label: 'South Wooden Bridge' }
      ],
      docks: [
        { shape: 'rect', x: 938, y: 444, w: 208, h: 124, label: 'Brookside Fishing Dock' }
      ],
      stoneZones: [
        { shape: 'circle', x: 672, y: 392, r: 220 }
      ],
      exits: [
        { x: 1318, y: 318, r: 46, to: 'orchard', tx: 64, ty: 388, label: 'Starling Orchard →' },
        { x: 672,  y: 734, r: 46, to: 'woods',   tx: 672, ty: 64, label: 'Whispering Woods ↓' }
      ],
      echoes: ['echo_bridge', 'echo_hay'],
      chests: [
        { id: 'ch_v1', x: 122,  y: 540, item: 'river_pearl',       coins: 15, desc: 'Tucked beside the western brook stones.' },
        { id: 'ch_v2', x: 1184, y: 376, item: 'copper_bell_token', coins: 20, desc: 'Hidden along the eastern orchard trail.' }
      ],
      forageables: [
        { id: 'fg_v1', x: 432, y: 294, item: 'sunberry',       label: 'Sunberry Bush' },
        { id: 'fg_v2', x: 896, y: 334, item: 'clover_blossom', label: 'Clover Patch' },
        { id: 'fg_v3', x: 156, y: 572, item: 'cedar_wood',     label: 'Fallen Cedar' }
      ],
      landmarks: [
        { id: 'well', x: 672, y: 372, r: 66, label: 'Wishing Well', action: 'Examine', type: 'well' },
        { id: 'cottage_door', x: 368, y: 266, r: 54, label: 'Traveler’s Cottage', action: 'Enter', type: 'interior_door', to: 'home', tx: 360, ty: 342 },
        { id: 'market_stall', x: 394, y: 626, r: 68, label: 'Village Market Stall', action: 'Shop', type: 'shop', shopId: 'market' },
        { id: 'notice_board', x: 528, y: 256, r: 56, label: 'Village Notice Board', action: 'Read', type: 'notice_board' },
        { id: 'village_pier', x: 1054, y: 514, r: 68, label: 'Brookside Dock', action: 'Fish', type: 'fish' },
        { id: 'tavern_hall', x: 916, y: 274, r: 58, label: 'Hearthstone Hall & Library', action: 'Examine', type: 'lore', text: 'Warm lantern light glows inside Hearthstone Hall. Inside the village archives, scrolls chronicle how eight Memory-Echoes once kept Larkfen’s beacon lit across the fog.' }
      ],
      animals: [
        { id: 'cat_pippin', type: 'cat', sprite: 'cat', name: 'Pippin the Ginger Cat', x: 760, y: 304, bx: 760, by: 304, r: 22, water: false, pettable: true },
        { id: 'duck_v1', type: 'duck', sprite: 'duck', name: 'Brook Duck', x: 468, y: 590, bx: 468, by: 590, r: 22, water: true },
        { id: 'chick_v1', type: 'chicken', sprite: 'chicken', name: 'Speckled Hen', x: 1126, y: 334, bx: 1126, by: 334, r: 22, water: false, pettable: true }
      ],
      lights: [
        { x: 368, y: 224, r: 95, color: 'rgba(255,204,112,0.42)', nightOnly: true },
        { x: 916, y: 230, r: 110, color: 'rgba(255,196,104,0.45)', nightOnly: true },
        { x: 672, y: 368, r: 120, color: 'rgba(255,222,128,0.50)', wellBoost: true },
        { x: 592, y: 184, r: 85, color: 'rgba(255,210,120,0.40)', always: true },
        { x: 418, y: 386, r: 85, color: 'rgba(255,210,120,0.40)', always: true },
        { x: 922, y: 376, r: 85, color: 'rgba(255,210,120,0.40)', always: true }
      ]
    },

    orchard: {
      id: 'orchard', name: 'Starling Orchard', subtitle: 'Blossom Groves & Windmill Terraces',
      type: 'exterior', w: 1344, h: 756,
      useExplicitColliders: true,
      defaultSurface: 'dirt',
      musicTheme: 'orchard',
      ambientType: 'orchard',
      mapDesc: 'Apple terraces, pink cherry blossoms, Bram’s cider barn & apiary, and the hilltop windmill.',
      fastTravel: { x: 508, y: 420 },
      spawn: { x: 508, y: 420 },
      bounds: { minX: 18, maxX: 1326, minY: 22, maxY: 740 },
      colliders: [
        { shape: 'rect', x: 292, y: 108, w: 108, h: 106, label: 'Starling Windmill' },
        { shape: 'rect', x: 136, y: 256, w: 288, h: 104, label: 'Windmill Cliff' },
        { shape: 'rect', x: 136, y: 106, w: 140, h: 48, label: 'North Terrace Fence' },
        { shape: 'rect', x: 538, y: 204, w: 32, h: 86, label: 'East Terrace Cliff' },
        { shape: 'rect', x: 74, y: 438, w: 266, h: 170, label: 'Cider Barn' },
        { shape: 'rect', x: 472, y: 496, w: 148, h: 126, label: 'Sunflower Beehives' },
        { shape: 'circle', x: 678, y: 348, r: 24, label: 'Orchard Well' },
        { shape: 'rect', x: 724, y: 32, w: 620, h: 292, label: 'North Apple Grove' },
        { shape: 'rect', x: 896, y: 454, w: 448, h: 300, label: 'South Apple Grove' },
        { shape: 'circle', x: 44, y: 278, r: 46, label: 'West Apple Tree' },
        { shape: 'circle', x: 44, y: 508, r: 46, label: 'SW Apple Tree' },
        { shape: 'circle', x: 562, y: 118, r: 48, label: 'North Oak' }
      ],
      waterZones: [
        { shape: 'rect', x: 0, y: 146, w: 196, h: 86, label: 'NW Brook' },
        { shape: 'rect', x: 560, y: 210, w: 170, h: 108, label: 'North Stream' },
        { shape: 'rect', x: 700, y: 268, w: 176, h: 192, label: 'Mid Stream' },
        { shape: 'rect', x: 660, y: 450, w: 200, h: 136, label: 'Lower Stream' },
        { shape: 'rect', x: 604, y: 560, w: 146, h: 196, label: 'South Stream' }
      ],
      bridges: [
        { shape: 'rect', x: 734, y: 356, w: 186, h: 92, label: 'Center Orchard Bridge' },
        { shape: 'rect', x: 584, y: 618, w: 182, h: 98, label: 'South Orchard Bridge' },
        { shape: 'rect', x: 428, y: 252, w: 130, h: 130, label: 'Windmill Wooden Stairs' }
      ],
      docks: [],
      exits: [
        { x: 26,  y: 388, r: 46, to: 'village', tx: 1254, ty: 318, label: '← Larkfen Village' },
        { x: 674, y: 734, r: 46, to: 'belfry',  tx: 672,  ty: 64,  label: 'Belfry Ridge ↓' }
      ],
      echoes: ['echo_windmill', 'echo_gate'],
      chests: [
        { id: 'ch_o1', x: 258,  y: 236, item: 'old_cider_recipe', coins: 20, desc: 'Nestled on the windmill terrace.' },
        { id: 'ch_o2', x: 1094, y: 396, item: 'honeycomb_charm',  coins: 25, desc: 'Resting beside the sunlit blossom fence.' }
      ],
      forageables: [
        { id: 'fg_o1', x: 626, y: 416, item: 'honeycrisp',  label: 'Honeycrisp Basket' },
        { id: 'fg_o2', x: 966, y: 392, item: 'cherry_leaf', label: 'Cherry Blossom Bough' },
        { id: 'fg_o3', x: 432, y: 572, item: 'wild_honey',  label: 'Meadow Beehive' }
      ],
      landmarks: [
        { id: 'orchard_fish', x: 732, y: 410, r: 64, label: 'Orchard Stream', action: 'Fish', type: 'fish' },
        { id: 'apiary_stall', x: 358, y: 576, r: 66, label: 'Bram’s Apiary & Cider Stand', action: 'Shop', type: 'shop', shopId: 'orchard_shop' },
        { id: 'windmill', x: 374, y: 230, r: 64, label: 'Starling Windmill', action: 'Examine', type: 'lore', text: 'The great wooden sails creak steadily in the highland breeze, grinding golden grain and orchard spices.' }
      ],
      animals: [
        { id: 'cow_o1', type: 'cow', sprite: 'cow', name: 'Clover the Dairy Cow', x: 344, y: 650, bx: 344, by: 650, r: 22, water: false, pettable: true },
        { id: 'chick_o1', type: 'chicken', sprite: 'chicken', name: 'Orchard Hen', x: 436, y: 486, bx: 436, by: 486, r: 22, water: false, pettable: true }
      ],
      lights: [
        { x: 360, y: 210, r: 105, color: 'rgba(255,212,130,0.42)', nightOnly: true },
        { x: 340, y: 540, r: 90, color: 'rgba(255,198,110,0.38)', nightOnly: true },
        { x: 720, y: 332, r: 80, color: 'rgba(255,210,120,0.38)', always: true }
      ]
    },

    woods: {
      id: 'woods', name: 'Whispering Woods', subtitle: 'Lantern Pond, Mossy Ruins & Herbal Glade',
      type: 'exterior', w: 1344, h: 756,
      useExplicitColliders: true,
      defaultSurface: 'grass',
      musicTheme: 'woods',
      ambientType: 'woods',
      mapDesc: 'Luminous forest trails, lily-pad Lantern Pond, Tessa’s herbal cottage, and the ancient Ruin Sanctuary.',
      fastTravel: { x: 672, y: 344 },
      spawn: { x: 672, y: 344 },
      bounds: { minX: 18, maxX: 1326, minY: 22, maxY: 740 },
      colliders: [
        { shape: 'rect', x: 124, y: 64, w: 320, h: 240, label: 'Herbalist Cottage' },
        { shape: 'rect', x: 446, y: 158, w: 236, h: 162, label: 'Herb Garden' },
        { shape: 'rect', x: 896, y: 88, w: 126, h: 112, label: 'Ruin North Arch' },
        { shape: 'rect', x: 1044, y: 128, w: 146, h: 184, label: 'Ruin East Columns' },
        { shape: 'circle', x: 774, y: 404, r: 34, label: 'Golden Sapling' },
        { shape: 'circle', x: 854, y: 454, r: 34, label: 'Woodland Pine' },
        { shape: 'rect', x: 890, y: 468, w: 86, h: 86, label: 'Mid-East Cliff' },
        { shape: 'rect', x: 1126, y: 504, w: 108, h: 96, label: 'East Cliff' },
        { shape: 'rect', x: 660, y: 530, w: 72, h: 48, label: 'Pier Barrels' },
        { shape: 'circle', x: 58, y: 158, r: 56, label: 'NW Forest Oak' },
        { shape: 'circle', x: 530, y: 98, r: 50, label: 'North Oak' },
        { shape: 'circle', x: 840, y: 114, r: 52, label: 'Autumn Oak' },
        { shape: 'circle', x: 1266, y: 188, r: 62, label: 'NE Oak' },
        { shape: 'circle', x: 64, y: 624, r: 80, label: 'SW Pine' },
        { shape: 'circle', x: 1274, y: 562, r: 62, label: 'SE Oak' }
      ],
      waterZones: [
        { shape: 'rect', x: 118, y: 472, w: 576, h: 278, label: 'Lantern Pond' },
        { shape: 'rect', x: 660, y: 590, w: 114, h: 160, label: 'Pond East Bank' }
      ],
      bridges: [
        { shape: 'rect', x: 968, y: 474, w: 158, h: 148, label: 'Woodland Stairs' }
      ],
      docks: [
        { shape: 'rect', x: 422, y: 460, w: 230, h: 186, label: 'Lantern Pier' }
      ],
      exits: [
        { x: 672,  y: 26,  r: 46, to: 'village', tx: 672, ty: 682, label: '↑ Larkfen Village' },
        { x: 1318, y: 330, r: 46, to: 'belfry',  tx: 64,  ty: 332, label: 'Belfry Ridge →' }
      ],
      echoes: ['echo_ruin', 'echo_pier'],
      chests: [
        { id: 'ch_w1', x: 868,  y: 300, item: 'mossy_star_seal', coins: 30, desc: 'Half-buried near the ancient mossy masonry.' },
        { id: 'ch_w2', x: 1018, y: 636, item: 'cedar_whistle',   coins: 25, desc: 'Tucked in the southeast wildflower glade.' }
      ],
      forageables: [
        { id: 'fg_w1', x: 540, y: 414, item: 'glowcap',     label: 'Glowcap Ring' },
        { id: 'fg_w2', x: 840, y: 260, item: 'mossy_fern',  label: 'Silver-Tipped Fern' },
        { id: 'fg_w3', x: 1126, y: 374, item: 'glass_shard', label: 'Weathered Memory-Glass' }
      ],
      landmarks: [
        { id: 'woods_pier', x: 528, y: 578, r: 68, label: 'Lantern Pier', action: 'Fish', type: 'fish' },
        { id: 'herbal_camp', x: 424, y: 326, r: 64, label: 'Tessa’s Herbal Satchel', action: 'Shop', type: 'shop', shopId: 'herbal_shop' },
        { id: 'ruin_door', x: 974, y: 244, r: 66, label: 'Ancient Ruin Archway', action: 'Enter', type: 'interior_door', to: 'ruin_chamber', tx: 360, ty: 342, requiresItem: 'mossy_star_seal', lockedText: 'A star-shaped recess is carved into the mossy arch. It looks like a matching stone seal would unlock the sanctuary inside.' }
      ],
      animals: [
        { id: 'duck_w1', type: 'duck', sprite: 'duck', name: 'Lily Pond Duck', x: 274, y: 586, bx: 274, by: 586, r: 24, water: true }
      ],
      lights: [
        { x: 574, y: 468, r: 115, color: 'rgba(255,222,126,0.48)', always: true },
        { x: 974, y: 244, r: 110, color: 'rgba(148,224,255,0.34)', always: true }
      ]
    },

    belfry: {
      id: 'belfry', name: 'Belfry Ridge', subtitle: 'Highland Shrine, Tackle Pier & Lighthouse Point',
      type: 'exterior', w: 1344, h: 756,
      useExplicitColliders: true,
      defaultSurface: 'dirt',
      musicTheme: 'belfry',
      ambientType: 'belfry',
      mapDesc: 'Wind-swept cliffs, Finnegan’s lighthouse, the highland bell shrine, and deep coastal waters.',
      fastTravel: { x: 672, y: 444 },
      spawn: { x: 672, y: 444 },
      bounds: { minX: 18, maxX: 1326, minY: 22, maxY: 740 },
      colliders: [
        { shape: 'rect', x: 586, y: 268, w: 176, h: 132, label: 'Tackle Stall' },
        { shape: 'rect', x: 1012, y: 330, w: 238, h: 200, label: 'Belfry Lighthouse' },
        { shape: 'circle', x: 178, y: 120, r: 34, label: 'Shrine West Arch' },
        { shape: 'circle', x: 408, y: 120, r: 34, label: 'Shrine East Arch' },
        { shape: 'rect', x: 260, y: 400, w: 204, h: 96, label: 'Cove Cliff' },
        { shape: 'rect', x: 822, y: 210, w: 94, h: 122, label: 'Mid Terrace Cliff' },
        { shape: 'rect', x: 1036, y: 274, w: 260, h: 72, label: 'East Terrace Cliff' },
        { shape: 'rect', x: 586, y: 472, w: 126, h: 28, label: 'Pier West Fence' },
        { shape: 'rect', x: 830, y: 500, w: 118, h: 34, label: 'Pier East Fence' },
        { shape: 'circle', x: 46, y: 168, r: 50, label: 'NW Tree' },
        { shape: 'circle', x: 512, y: 96, r: 46, label: 'North Tree' },
        { shape: 'circle', x: 812, y: 122, r: 46, label: 'NE Tree' },
        { shape: 'circle', x: 1304, y: 436, r: 52, label: 'East Cliff Tree' }
      ],
      waterZones: [
        { shape: 'rect', x: 0, y: 408, w: 280, h: 224, label: 'Waterfall Cove' },
        { shape: 'rect', x: 160, y: 584, w: 1184, h: 172, label: 'Southern Sea' }
      ],
      bridges: [
        { shape: 'rect', x: 224, y: 594, w: 196, h: 92, label: 'Cove Stepping Stones' },
        { shape: 'rect', x: 912, y: 234, w: 118, h: 108, label: 'Lower Terrace Stairs' },
        { shape: 'rect', x: 1056, y: 142, w: 120, h: 100, label: 'Upper Terrace Stairs' }
      ],
      docks: [
        { shape: 'rect', x: 698, y: 492, w: 118, h: 86, label: 'Deep Pier Top' },
        { shape: 'rect', x: 612, y: 554, w: 140, h: 90, label: 'Deep Pier Mid' },
        { shape: 'rect', x: 520, y: 618, w: 150, h: 92, label: 'Deep Pier End' }
      ],
      stoneZones: [
        { shape: 'circle', x: 294, y: 200, r: 160 }
      ],
      exits: [
        { x: 672, y: 26,  r: 46, to: 'orchard', tx: 674,  ty: 688, label: '↑ Starling Orchard' },
        { x: 26,  y: 332, r: 46, to: 'woods',   tx: 1254, ty: 330, label: '← Whispering Woods' }
      ],
      echoes: ['echo_shrine', 'echo_light'],
      chests: [
        { id: 'ch_b1', x: 294,  y: 256, item: 'amber_sunstone',    coins: 35, desc: 'Warm to the touch inside the stone Shrine Circle.' },
        { id: 'ch_b2', x: 1170, y: 232, item: 'brass_lantern_key', coins: 40, desc: 'Gleaming on the upper east garden terrace.' }
      ],
      forageables: [
        { id: 'fg_b1', x: 456, y: 294, item: 'ridge_lavender', label: 'Ridge Lavender' },
        { id: 'fg_b2', x: 472, y: 544, item: 'seamist_mint',   label: 'Seamist Mint' },
        { id: 'fg_b3', x: 966, y: 416, item: 'glass_shard',    label: 'Prism Shard' }
      ],
      landmarks: [
        { id: 'belfry_fish', x: 648, y: 632, r: 68, label: 'Belfry Deep Pier', action: 'Fish', type: 'fish' },
        { id: 'tackle_box', x: 674, y: 414, r: 64, label: 'Finnegan’s Tackle Table', action: 'Shop', type: 'shop', shopId: 'tackle_shop' },
        { id: 'lighthouse_door', x: 1054, y: 544, r: 60, label: 'Belfry Lighthouse Study', action: 'Enter', type: 'interior_door', to: 'lighthouse_room', tx: 360, ty: 342, requiresItem: 'brass_lantern_key', lockedText: 'The heavy oak lighthouse door is bolted with a brass lantern lock. Finnegan’s spare Brass Lantern Key should open it.' }
      ],
      animals: [
        { id: 'duck_b1', type: 'duck', sprite: 'duck', name: 'Harbor Gull-Duck', x: 448, y: 656, bx: 448, by: 656, r: 22, water: true }
      ],
      lights: [
        { x: 1054, y: 360, r: 160, color: 'rgba(255,226,138,0.52)', always: true },
        { x: 300, y: 196, r: 95, color: 'rgba(180,234,255,0.34)', nightOnly: true }
      ]
    },

    // ====== 3 ENTERABLE INTERIORS ======
    home: {
      id: 'home', name: 'Traveler’s Cottage', subtitle: 'Your Cozy Valley Home',
      type: 'interior', w: 720, h: 460,
      musicTheme: 'village',
      ambientType: 'interior',
      palette: { wall: '#4d3a2c', floor: '#7a593d', floorAlt: '#6d4e34', rug: '#8c3b36', trim: '#c79c63' },
      bounds: { minX: 78, maxX: 642, minY: 118, maxY: 416 },
      obstacles: [
        { x: 96, y: 120, w: 132, h: 82, label: 'Bed' },
        { x: 284, y: 110, w: 152, h: 62, label: 'Hearth' },
        { x: 500, y: 122, w: 126, h: 72, label: 'Keepsake Shelf' },
        { x: 108, y: 280, w: 156, h: 64, label: 'Indoor Herb Box' },
        { x: 486, y: 278, w: 136, h: 66, label: 'Trophy Plaque' }
      ],
      exits: [
        { x: 360, y: 418, r: 44, to: 'village', tx: 368, ty: 286, label: 'Exit to Larkfen Village ↓' }
      ],
      landmarks: [
        { id: 'home_bed', x: 162, y: 214, r: 58, label: 'Quilted Bed (Rest to Morning)', action: 'Rest', type: 'bed' },
        { id: 'home_hearth', x: 360, y: 186, r: 62, label: 'Cooking Hearth & Workbench', action: 'Craft', type: 'craft' },
        { id: 'home_garden', x: 186, y: 354, r: 64, label: 'Indoor Herb Planters', action: 'Tend', type: 'garden' },
        { id: 'home_keepsakes', x: 562, y: 204, r: 58, label: 'Keepsake Display Shelf', action: 'Examine', type: 'keepsake_shelf' },
        { id: 'home_trophy', x: 554, y: 352, r: 58, label: 'Angler’s Trophy Wall', action: 'Examine', type: 'trophy_wall' }
      ],
      lights: [
        { x: 360, y: 144, r: 180, color: 'rgba(255,196,104,0.45)', always: true }
      ]
    },

    ruin_chamber: {
      id: 'ruin_chamber', name: 'Ancient Ruin Sanctuary', subtitle: 'Hall of the Glass-Weavers',
      type: 'interior', w: 720, h: 460,
      musicTheme: 'ruins',
      ambientType: 'ruins',
      palette: { wall: '#28363a', floor: '#3d4f52', floorAlt: '#344447', rug: '#2b6a73', trim: '#7ec9c7' },
      bounds: { minX: 84, maxX: 636, minY: 118, maxY: 416 },
      obstacles: [
        { x: 300, y: 158, w: 120, h: 86, label: 'Star Pedestal' },
        { x: 118, y: 132, w: 68, h: 68, label: 'West Pillar' },
        { x: 534, y: 132, w: 68, h: 68, label: 'East Pillar' }
      ],
      exits: [
        { x: 360, y: 418, r: 44, to: 'woods', tx: 952, ty: 290, label: 'Exit to Whispering Woods ↓' }
      ],
      landmarks: [
        { id: 'ruin_pedestal', x: 360, y: 256, r: 68, label: 'Starlight Prism Pedestal', action: 'Examine', type: 'ruin_pedestal' },
        { id: 'ruin_mural_w', x: 154, y: 214, r: 56, label: 'Mural of Song & Glass', action: 'Read', type: 'lore', text: 'Carved in luminous quartz: “Memories are not meant to be hoarded in jars or left to drown. Share them by lantern-light, and the valley never forgets its way.”' },
        { id: 'ruin_mural_e', x: 566, y: 214, r: 56, label: 'Mural of the Great Fish', action: 'Read', type: 'lore', text: 'A gilded carving shows a colossal Lantern Leviathan swimming beneath Whispering Woods whenever dusk or rain touches the lily pads.' }
      ],
      lights: [
        { x: 360, y: 200, r: 200, color: 'rgba(130,236,245,0.44)', always: true }
      ]
    },

    lighthouse_room: {
      id: 'lighthouse_room', name: 'Belfry Lantern Study', subtitle: 'Finnegan’s Star-Chart Chamber',
      type: 'interior', w: 720, h: 460,
      musicTheme: 'belfry',
      ambientType: 'interior',
      palette: { wall: '#2e3346', floor: '#584b3e', floorAlt: '#4e4236', rug: '#3b5878', trim: '#e0b768' },
      bounds: { minX: 84, maxX: 636, minY: 118, maxY: 416 },
      obstacles: [
        { x: 280, y: 134, w: 160, h: 74, label: 'Mirror Lens Table' },
        { x: 108, y: 140, w: 106, h: 76, label: 'Star-Chart Desk' },
        { x: 514, y: 140, w: 102, h: 76, label: 'Logbook Shelf' }
      ],
      exits: [
        { x: 360, y: 418, r: 44, to: 'belfry', tx: 1054, ty: 572, label: 'Exit to Belfry Ridge ↓' }
      ],
      landmarks: [
        { id: 'lh_lens', x: 360, y: 224, r: 66, label: 'Belfry Mirror-Lens', action: 'Examine', type: 'lighthouse_lens' },
        { id: 'lh_desk', x: 162, y: 230, r: 56, label: 'Finnegan’s Star-Chart Desk', action: 'Read', type: 'lore', text: 'Old sea charts trace the fog-currents of Larkfen Valley. Handwritten margin notes confirm the Mirror-Lens resonates whenever all eight Memory-Echoes are awake.' },
        { id: 'lh_log', x: 564, y: 230, r: 56, label: 'Keeper’s Angler Log', action: 'Read', type: 'lore', text: '“Caught a Starlight Sturgeon at midnight during spring drizzle off Belfry Deep Pier. Only a Firefly or Starlight Lure tempts the deep ones.”' }
      ],
      lights: [
        { x: 360, y: 170, r: 210, color: 'rgba(255,222,126,0.48)', always: true }
      ]
    },

    art_demo: {
      id: 'art_demo', name: 'Village Square Showcase', subtitle: 'Original Approved Concept Plaza',
      type: 'exterior', w: 1344, h: 756,
      useExplicitColliders: true,
      defaultSurface: 'stone',
      musicTheme: 'village',
      ambientType: 'village',
      mapDesc: 'The original approved Village Square art-direction concept plaza.',
      fastTravel: { x: 672, y: 540 },
      spawn: { x: 672, y: 540 },
      bounds: { minX: 24, maxX: 1320, minY: 28, maxY: 732 },
      colliders: [
        { shape: 'circle', x: 672, y: 404, r: 92, label: 'Wishing Well' },
        { shape: 'rect', x: 840, y: 72, w: 360, h: 282, label: 'Thatched Cottage' },
        { shape: 'rect', x: 176, y: 516, w: 320, h: 238, label: 'Market Stall' },
        { shape: 'rect', x: 604, y: 632, w: 136, h: 52, label: 'Plaza Bench' },
        { shape: 'circle', x: 834, y: 670, r: 16, label: 'Lantern Post' },
        { shape: 'circle', x: 472, y: 192, r: 68, label: 'Cherry Tree' },
        { shape: 'circle', x: 256, y: 296, r: 68, label: 'West Oak' }
      ],
      waterZones: [
        { shape: 'rect', x: 572, y: 696, w: 772, h: 60, label: 'South Brook' },
        { shape: 'rect', x: 960, y: 544, w: 384, h: 212, label: 'East Brook' }
      ],
      bridges: [
        { shape: 'rect', x: 912, y: 540, w: 224, h: 216, label: 'Wooden Bridge' }
      ],
      docks: [],
      exits: [
        { x: 682, y: 72, r: 52, to: 'village', tx: 672, ty: 466, label: '↑ Return to Larkfen Village' }
      ],
      echoes: [],
      chests: [],
      forageables: [],
      landmarks: [
        { id: 'demo_well', x: 672, y: 404, r: 112, label: 'Concept Wishing Well', action: 'Examine', type: 'lore', text: 'The approved Village Square concept plaza that set the visual direction for all four regions of Lanterns of Larkfen v15.2.' },
        { id: 'demo_return', x: 540, y: 390, r: 62, label: 'Return to Larkfen Village', action: 'Leave', type: 'interior_door', to: 'village', tx: 672, ty: 466 }
      ],
      animals: [],
      lights: [
        { x: 834, y: 556, r: 140, color: 'rgba(255,214,122,0.48)', always: true }
      ]
    }
  };

  window.LARKFEN_WORLD = { SEASONS, ECHO_MEMORIES, REGIONS };
})();
