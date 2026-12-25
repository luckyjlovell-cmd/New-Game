// Lanterns of Larkfen v14.0 — Quests, Village Notice Board & Achievements
(function () {
  const QUESTS = {
    main_echoes: {
      id: 'main_echoes', type: 'main', title: 'Lanterns of the Valley',
      giver: 'Mira',
      desc: 'Gather all 8 drifting Memory-Echoes across Larkfen Village, Starling Orchard, Whispering Woods, and Belfry Ridge, then awaken the central Wishing Well.',
      rewardCoins: 100, rewardXp: 60,
      getStatus(st) {
        if (st.worldFlags.wellAwakened) return 'Wishing Well awakened — Larkfen shines bright!';
        if (st.echoes.length >= 8) return 'All 8 Echoes gathered! Return to the Wishing Well in Larkfen Village.';
        return `Gather Memory-Echoes across the valley (${st.echoes.length}/8).`;
      }
    },
    main_vesper: {
      id: 'main_vesper', type: 'main', title: 'The Glass-Collector’s Bargain',
      giver: 'Vesper',
      desc: 'Seek out Vesper on Belfry Ridge and resolve the dispute over Larkfen’s Memory-Echoes through diplomacy, compromise, or a non-lethal Lantern Duel.',
      rewardCoins: 50, rewardXp: 50,
      getStatus(st) {
        if (st.worldFlags.vesperOutcome) return `Resolved (${st.worldFlags.vesperOutcome}).`;
        return 'Speak with Vesper near the eastern ridge on Belfry Ridge.';
      }
    },
    side_cider: {
      id: 'side_cider', type: 'side', title: 'Heirloom Cider Ledger',
      giver: 'Bram',
      desc: 'Find the Old Cider Recipe tucked in Starling Orchard and share it with Bram to unlock Spiced Cider brewing.',
      rewardCoins: 30, rewardXp: 25,
      getStatus(st) {
        return st.unlockedRecipes.includes('spiced_cider') ? 'Shared with Bram!' : 'Find the Old Cider Recipe chest in Starling Orchard and bring it to Bram.';
      }
    },
    side_pip_cat: {
      id: 'side_pip_cat', type: 'side', title: 'Whistle for Pippin',
      giver: 'Pip',
      desc: 'Recover the Cedar Whistle from Whispering Woods and show it to Pip so Pippin the ginger cat becomes your companion.',
      rewardCoins: 20, rewardXp: 25,
      getStatus(st) {
        return st.worldFlags.catAdopted ? 'Pippin is now your loyal companion!' : 'Find the Cedar Whistle in Whispering Woods and show Pip.';
      }
    },
    side_ruin_seal: {
      id: 'side_ruin_seal', type: 'hidden', title: 'Sanctuary of the Glass-Weavers',
      giver: 'Tessa',
      desc: 'Use the Mossy Star Seal to unlock and explore the Ancient Ruin Sanctuary in Whispering Woods.',
      rewardCoins: 45, rewardXp: 40,
      getStatus(st) {
        return st.discoveredRegions.includes('ruin_chamber') ? 'Explored the Ancient Ruin Sanctuary!' : 'Find the Mossy Star Seal and enter the Ancient Ruin Archway in Whispering Woods.';
      }
    },
    side_belfry_study: {
      id: 'side_belfry_study', type: 'hidden', title: 'Keeper’s Star-Chart Study',
      giver: 'Old Finnegan',
      desc: 'Unlock Finnegan’s Belfry Lighthouse Study using the Brass Lantern Key.',
      rewardCoins: 45, rewardXp: 40,
      getStatus(st) {
        return st.discoveredRegions.includes('lighthouse_room') ? 'Unlocked the Belfry Lantern Study!' : 'Find the Brass Lantern Key on Belfry Ridge and enter the Lighthouse door.';
      }
    },
    side_angler: {
      id: 'side_angler', type: 'side', title: 'Master of Valley Waters',
      giver: 'Old Finnegan',
      desc: 'Record at least 6 different fish species in your Fishing Journal across Larkfen’s waterways.',
      rewardCoins: 65, rewardXp: 45,
      getStatus(st) {
        const n = Object.keys(st.fishing.records || {}).length;
        return n >= 6 ? `Logged ${n} species!` : `Catch unique fish species (${n}/6).`;
      }
    }
  };

  const NOTICE_BOARD = [
    {
      id: 'nb_sunberries', title: 'Sunberry Basket for Hearthstone Hall',
      requester: 'Mira', needItem: 'sunberry', needQty: 2, rewardCoins: 28,
      desc: 'Bring 2 fresh Sunberries for evening lantern tea.'
    },
    {
      id: 'nb_fish', title: 'Fresh Catch for Market Stew',
      requester: 'Pip', needCategory: 'fish', needQty: 2, rewardCoins: 35,
      desc: 'Deliver any 2 freshly caught fish to the village market.'
    },
    {
      id: 'nb_glowcaps', title: 'Luminous Caps for Salves',
      requester: 'Tessa', needItem: 'glowcap', needQty: 2, rewardCoins: 42,
      desc: 'Gather 2 Glowcap Mushrooms from Whispering Woods.'
    },
    {
      id: 'nb_lavender', title: 'Highland Lavender Bundle',
      requester: 'Bram', needItem: 'ridge_lavender', needQty: 2, rewardCoins: 48,
      desc: 'Collect 2 sprigs of Ridge Lavender from Belfry Ridge.'
    }
  ];

  const ACHIEVEMENTS = [
    { id: 'ach_first_echo', title: 'First Spark', icon: '✦', desc: 'Collect your first Memory-Echo.', check: st => st.echoes.length >= 1 },
    { id: 'ach_all_echoes', title: 'Keeper of All Eight', icon: '🌟', desc: 'Collect all 8 valley Memory-Echoes.', check: st => st.echoes.length >= 8 },
    { id: 'ach_well', title: 'Larkfen Awakened', icon: '🏮', desc: 'Awaken the central Wishing Well.', check: st => !!st.worldFlags.wellAwakened },
    { id: 'ach_first_fish', title: 'First Tug', icon: '🐟', desc: 'Reel in your first fish.', check: st => (st.fishing.totalCaught || 0) >= 1 },
    { id: 'ach_angler_6', title: 'Valley Angler', icon: '🎣', desc: 'Log 6 different fish species.', check: st => Object.keys(st.fishing.records || {}).length >= 6 },
    { id: 'ach_leviathan', title: 'Myth of Lantern Pond', icon: '🐉', desc: 'Catch the legendary Lantern Leviathan.', check: st => !!(st.fishing.records && st.fishing.records.lantern_leviathan) },
    { id: 'ach_all_chests', title: 'Relic Seeker', icon: '🧰', desc: 'Open all 8 hidden keepsake chests.', check: st => st.chests.length >= 8 },
    { id: 'ach_cat', title: 'Whiskered Companion', icon: '🐱', desc: 'Befriend Pippin with the Cedar Whistle.', check: st => !!st.worldFlags.catAdopted },
    { id: 'ach_vesper', title: 'Bridge Over Glass', icon: '🔮', desc: 'Resolve the story conflict with Vesper.', check: st => !!st.worldFlags.vesperOutcome },
    { id: 'ach_ruin', title: 'Whispering Threshold', icon: '🏛️', desc: 'Enter the Ancient Ruin Sanctuary.', check: st => st.discoveredRegions.includes('ruin_chamber') },
    { id: 'ach_study', title: 'Highland Star-Charts', icon: '🔭', desc: 'Unlock Finnegan’s Belfry Lantern Study.', check: st => st.discoveredRegions.includes('lighthouse_room') },
    { id: 'ach_explorer', title: 'Wayfinder of Larkfen', icon: '🗺️', desc: 'Discover all 4 exterior regions.', check: st => ['village','orchard','woods','belfry'].every(r => st.discoveredRegions.includes(r)) },
    { id: 'ach_crafter', title: 'Hearth & Kettle', icon: '🍲', desc: 'Reach Crafting Level 2.', check: st => (st.skills.crafting?.level || 1) >= 2 },
    { id: 'ach_coins', title: 'Prosperous Lantern', icon: '🪙', desc: 'Hold at least 150 coins.', check: st => st.coins >= 150 }
  ];

  window.LARKFEN_QUESTS = { QUESTS, NOTICE_BOARD, ACHIEVEMENTS };
})();
