// Lanterns of Larkfen v14.0 — Villagers, Rival Vesper, Branching Dialogue & 7-Axis Moral Compass
(function () {
  const NPCS = [
    {
      id: 'mira', name: 'Mira', role: 'Lantern-Keeper', region: 'village', sprite: 'mira',
      portraitColor: '#e8b65c', portraitIcon: '🏮',
      favorites: ['sunberry', 'honey_cake', 'river_pearl', 'copper_bell_token'],
      bio: 'Keeper of Larkfen’s Wishing Well and historian of the Valley Lantern Pact.',
      route: [[560, 420], [560, 320], [776, 320], [776, 420]],
      speed: 24,
      getDialogue(api) {
        const st = api.state;
        const ec = st.echoes.length;
        const hasBell = api.hasItem('copper_bell_token');
        if (st.worldFlags.wellAwakened) {
          return {
            greeting: `Look at the well-water shimmer, ${st.player.name}! Every cottage window in Larkfen feels warmer since the eight Echoes returned.`,
            choices: [
              {
                label: 'Ask about Vesper and the valley’s future.',
                axis: 'diplomacy', delta: 1,
                reply: st.worldFlags.vesperOutcome
                  ? 'You handled Vesper with real grace. Even a collector can learn that some light belongs to everyone.'
                  : 'Vesper still lingers up on Belfry Ridge with that violet prism-lantern. Speak with them when you’re ready—words or wits can both reach them.'
              },
              {
                label: 'Share a quiet moment watching the lantern reflections.',
                axis: 'compassion', delta: 1, heart: 1,
                reply: 'Thank you. Sometimes keeping a lantern lit just means sitting beside someone in the dusk.'
              },
              { label: 'Give a gift from my satchel.', action: 'gift' },
              { label: 'Farewell for now.', action: 'close' }
            ]
          };
        }
        const choices = [];
        if (hasBell && !st.worldFlags.villageMemoryUnlocked) {
          choices.push({
            label: '🔔 Show Mira the Copper Bell Token',
            axis: 'honesty', delta: 1, heart: 1,
            onSelect: () => {
              st.worldFlags.villageMemoryUnlocked = true;
              api.addCoins(25);
              api.addXp('diplomacy', 20);
              api.toast('🔔 Old Village Memory unlocked! +25 coins');
            },
            reply: 'By the founders—the original Copper Bell Token! When it rings beside the well, you can almost hear the first bridge-builders singing. Keep it close; I’ve recorded the Old Village Memory in your journal.'
          });
        }
        choices.push(
          {
            label: ec >= 8
              ? 'I found all 8 Echoes! Let’s awaken the Wishing Well.'
              : `Ask about the ${8 - ec} remaining Echoes.`,
            axis: 'courage', delta: 1,
            reply: ec >= 8
              ? 'All eight are humming in your lantern! Step up to the Wishing Well right beside me and awaken it!'
              : 'Two Echoes drift in each corner of the valley—Larkfen Village, Starling Orchard, Whispering Woods, and Belfry Ridge. Each one holds a real memory from the valley’s past.'
          },
          {
            label: '“Is it true a stranger is trying to bottle the Echoes?”',
            axis: 'wit', delta: 1,
            reply: 'Sharp ears! A collector named Vesper arrived from the high city claiming the valley wastes its Memory-Glass. You’ll find them up on Belfry Ridge—I hope you’ll hear them out before judging.'
          },
          { label: 'Give a gift from my satchel.', action: 'gift' },
          { label: 'I’ll keep exploring.', action: 'close' }
        );
        return {
          greeting: ec === 0
            ? `Welcome home to Larkfen, ${st.player.name}. Eight golden Echoes have drifted across our four valley regions—bring them back to the Wishing Well and the whole valley will brighten.`
            : `Good to see you, ${st.player.name}! You’ve gathered ${ec} of 8 Echoes so far. How fares the road?`,
          choices
        };
      }
    },

    {
      id: 'pip', name: 'Pip', role: 'Young Scout & Market Runner', region: 'village', sprite: 'npc_pip',
      portraitColor: '#76b56e', portraitIcon: '🧭',
      favorites: ['honeycrisp', 'grilled_trout', 'cedar_whistle', 'clover_blossom'],
      bio: 'Energetic village scout who knows every secret footpath, chest rumor, and stray cat.',
      route: [[416, 676], [548, 692], [430, 692]],
      speed: 27,
      getDialogue(api) {
        const st = api.state;
        const hasWhistle = api.hasItem('cedar_whistle');
        const choices = [];
        if (hasWhistle && !st.worldFlags.catAdopted) {
          choices.push({
            label: '🪈 Show Pip the Cedar Whistle for Pippin the cat',
            axis: 'compassion', delta: 2, heart: 1,
            onSelect: () => {
              st.worldFlags.catAdopted = true;
              st.worldFlags.catFollowing = true;
              api.completeQuest('side_pip_cat');
              api.toast('🐱 Pippin the cat now follows you on adventures!');
            },
            reply: 'Whoa, the Cedar Whistle! Give it a gentle blow—look, Pippin’s ears perked right up! He’ll follow you all over the valley now, and he’s great luck for finding forageables!'
          });
        }
        choices.push(
          {
            label: '“Heard any rumors about hidden treasure chests?”',
            axis: 'wit', delta: 1,
            reply: `I counted ${8 - st.chests.length} unopened chests still tucked around the valley! Look behind cider barrels in the Orchard, near mossy ruins in the Woods, and under the Lighthouse stairs on Belfry Ridge.`
          },
          {
            label: '“Watch the brook—want a tip for scouting safely?”',
            axis: 'generosity', delta: 1, heart: 1,
            reply: 'Deal! And here’s my tip back: check the Village Notice Board by the well—neighbors pin fresh requests there every day!'
          },
          { label: 'Give a gift from my satchel.', action: 'gift' },
          { label: 'See you around, Pip!', action: 'close' }
        );
        return {
          greeting: st.worldFlags.catAdopted
            ? 'Pippin looks so proud trotting behind you! Best scout partner in the valley.'
            : 'Hey! Have you seen Pippin the ginger cat by the cottages? If you ever find a Cedar Whistle in Whispering Woods, he’ll follow you everywhere!',
          choices
        };
      }
    },

    {
      id: 'bram', name: 'Bram', role: 'Orchard Keeper & Beekeeper', region: 'orchard', sprite: 'npc_bram',
      portraitColor: '#d98a4a', portraitIcon: '🍎',
      favorites: ['wild_honey', 'old_cider_recipe', 'honeycomb_charm', 'spiced_cider'],
      bio: 'Warm-hearted orchardist who tends the blossom terraces, beehives, and heirloom cider press.',
      route: [[392, 560], [392, 444], [520, 444]],
      speed: 23,
      getDialogue(api) {
        const st = api.state;
        const hasRecipe = api.hasItem('old_cider_recipe');
        const choices = [];
        if (hasRecipe && !st.unlockedRecipes.includes('spiced_cider')) {
          choices.push({
            label: '📜 Share the Old Cider Recipe with Bram',
            axis: 'generosity', delta: 2, heart: 2,
            onSelect: () => {
              st.unlockedRecipes.push('spiced_cider');
              api.addCoins(30);
              api.completeQuest('side_cider');
              api.toast('🍺 Unlocked Spiced Cider recipe & +30 coins!');
            },
            reply: 'Well I’ll be! My grandmother’s spiced cider ledger! You can brew it at your cottage hearth now—and I’ll always give you a neighbor’s discount at my apiary stand.'
          });
        }
        choices.push(
          { label: 'Browse Bram’s Apiary & Cider Stand', action: 'shop', shopId: 'orchard_shop' },
          {
            label: '“How are the bees handling the changing weather?”',
            axis: 'compassion', delta: 1,
            reply: 'Steady as ever, though mist makes ’em sleepy. Keep a Honeycomb Charm in your pocket and you’ll spot extra clover and wild honey on your walks.'
          },
          { label: 'Give a gift from my satchel.', action: 'gift' },
          { label: 'Take care, Bram.', action: 'close' }
        );
        return {
          greeting: 'Morning sun hits the honeycrisps just right today! Mind the barrels—my cider press is humming.',
          choices
        };
      }
    },

    {
      id: 'tessa', name: 'Tessa', role: 'Herbalist & Ruin Scholar', region: 'woods', sprite: 'npc_tessa',
      portraitColor: '#5fa89c', portraitIcon: '🌿',
      favorites: ['glowcap', 'mossy_fern', 'mossy_star_seal', 'ridge_lavender'],
      bio: 'Quiet botanist who studies the luminous flora of Whispering Woods and the Glass-Weavers’ ruins.',
      route: [[584, 344], [720, 344], [652, 412]],
      speed: 24,
      getDialogue(api) {
        const st = api.state;
        const hasSeal = api.hasItem('mossy_star_seal');
        const choices = [];
        if (hasSeal && !st.worldFlags.ruinChamberOpen) {
          choices.push({
            label: '🌟 Ask Tessa about the Mossy Star Seal',
            axis: 'honesty', delta: 1, heart: 1,
            onSelect: () => {
              st.worldFlags.ruinChamberOpen = true;
              api.addXp('exploration', 25);
              api.toast('🌟 Tessa confirms the Mossy Star Seal opens the Ruin Archway!');
            },
            reply: 'That’s a genuine Glass-Weaver key-seal! Press it against the Ancient Ruin Archway to the northeast—you’ll be the first soul inside that sanctuary in a century.'
          });
        }
        choices.push(
          { label: 'Browse Tessa’s Herbal Remedies & Seeds', action: 'shop', shopId: 'herbal_shop' },
          {
            label: '“What do you make of Vesper’s glass-collecting?”',
            axis: 'pragmatism', delta: 1,
            reply: 'I understand wanting to preserve fragile things—I press flowers myself. The difference is whether you keep beauty behind glass for one buyer, or let it seed the whole forest.'
          },
          { label: 'Give a gift from my satchel.', action: 'gift' },
          { label: 'Stay safe in the woods.', action: 'close' }
        );
        return {
          greeting: 'Listen closely—when the wind rustles the glowcaps, you can hear the old ruins humming.',
          choices
        };
      }
    },

    {
      id: 'finnegan', name: 'Old Finnegan', role: 'Master Angler & Lighthouse Keeper', region: 'belfry', sprite: 'npc_finnegan',
      portraitColor: '#6f8eb5', portraitIcon: '🎣',
      favorites: ['fish_golden_koi', 'fish_moonlit_carp', 'brass_lantern_key', 'amber_sunstone'],
      bio: 'Weathered keeper of Belfry Lighthouse who knows every current, tide, and rare fish in the valley.',
      route: [[640, 434], [760, 434], [710, 456]],
      speed: 22,
      getDialogue(api) {
        const st = api.state;
        const caught = Object.keys(st.fishing.records).length;
        const choices = [
          { label: 'Browse Finnegan’s Tackle & Rods', action: 'shop', shopId: 'tackle_shop' },
          {
            label: '“Any secret to catching the Lantern Leviathan?”',
            axis: 'courage', delta: 1,
            reply: 'Aye! Cast at dusk, night, or in gentle rain with a Firefly or Starlight Lure—and keep an Amber Sunstone in your gear. When the line flashes gold, ease off the reel so it doesn’t snap!'
          },
          {
            label: `Show Finnegan my Fishing Journal (${caught}/14 species)`,
            axis: 'honesty', delta: 1, heart: caught >= 5 ? 1 : 0,
            reply: caught >= 8
              ? 'Blimey, you’ve logged more rare fins than half the harbor guild! Keep my Brass Lantern Key handy—my lighthouse study is always open to a true angler.'
              : `Not bad at all—${caught} species recorded so far. Try fishing in all four regions and at different times of day; Moonlit Carp and Glassfin Ghosts love the dark!`
          },
          { label: 'Give a gift from my satchel.', action: 'gift' },
          { label: 'Fair winds, Finnegan.', action: 'close' }
        ];
        return {
          greeting: 'Salt air and steady hands—that’s all an angler needs on Belfry Ridge. Brought your rod?',
          choices
        };
      }
    },

    {
      id: 'vesper', name: 'Vesper', role: 'Rival Glass-Collector', region: 'belfry', sprite: 'npc_vesper',
      portraitColor: '#9b7be6', portraitIcon: '🔮',
      favorites: ['glass_shard', 'amber_sunstone', 'memory_bottle', 'sunken_locket'],
      bio: 'A sharp-witted scholar-collector from the high city who wants to bottle Larkfen’s Memory-Echoes before they fade—unless you change their mind.',
      route: [[830, 376], [916, 396], [856, 424]],
      speed: 24,
      getDialogue(api) {
        const st = api.state;
        if (st.worldFlags.vesperOutcome) {
          const outcomeText = st.worldFlags.vesperOutcome === 'diplomatic'
            ? 'You proved the valley still remembers how to tend its own light. I’ve packed away my collector jars—I’ll stay a while and sketch the Echoes instead.'
            : st.worldFlags.vesperOutcome === 'duel_won'
            ? 'Your lantern-craft outshone my prism fair and square. Keep the Echoes free—I’ll write to the city archives about how Larkfen keeps them alive.'
            : 'Our shared ledger is working better than I expected. The city gets faithful transcripts, and the valley keeps every drop of its living light.';
          return {
            greeting: outcomeText,
            choices: [
              { label: 'Give Vesper a curiosity or gift.', action: 'gift' },
              { label: 'Walk lightly, Vesper.', action: 'close' }
            ]
          };
        }
        const canDiplomacy = (st.personality.diplomacy + st.personality.compassion) >= 4 || st.echoes.length >= 4;
        const choices = [
          {
            label: canDiplomacy
              ? '[Diplomacy] “Memories die in jars. Help us record them in the village library instead.”'
              : '[Diplomacy — Needs 4 Echoes or higher Diplomacy/Compassion] Persuade Vesper peacefully',
            axis: 'diplomacy', delta: 2,
            disabled: !canDiplomacy,
            onSelect: () => {
              st.worldFlags.vesperOutcome = 'diplomatic';
              api.addItem('starlight_lure', 1);
              api.addXp('diplomacy', 40);
              api.completeQuest('main_vesper');
              api.toast('✨ Vesper agrees to preserve the Echoes with the valley! Received Starlight Lure.');
            },
            reply: '…You actually listened to what each Echo remembered. Fine. A shared village archive preserves them better than any velvet case. Take this Starlight Lure—I won’t need prism-traps anymore.'
          },
          {
            label: '[Pragmatism] Propose a fair trade: copy the lore for the city, leave the Echoes free.',
            axis: 'pragmatism', delta: 2,
            onSelect: () => {
              st.worldFlags.vesperOutcome = 'pragmatic';
              api.addCoins(60);
              api.addXp('diplomacy', 30);
              api.completeQuest('main_vesper');
              api.toast('🤝 Pact struck with Vesper! +60 coins');
            },
            reply: 'Now that’s a sensible compromise. Accurate transcripts for the high-city scholars, living lanterns for Larkfen. Here’s a research stipend—pleasure negotiating with you.'
          },
          {
            label: '[Courage] Challenge Vesper to a non-lethal Lantern Duel!',
            axis: 'courage', delta: 2,
            action: 'lantern_duel'
          },
          { label: 'I need more time to think.', action: 'close' }
        ];
        return {
          greeting: `Ah, Larkfen’s new wayfinder. Tell me honestly: why leave eight priceless Memory-Echoes drifting in the mist when I can preserve them forever in high-city crystal?`,
          choices
        };
      }
    }
  ];

  window.LARKFEN_NPCS = { NPCS };
})();
