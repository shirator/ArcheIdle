// ArcheAge Idle Web v6.0 — Deep Codependent Proficiency Graph + Real ArcheAge Icons
window.AA_DATA = {
    MAX_PROF: 230000,
    MAX_TEMPER: 20,
    MAX_GEMS: 6,
    GEM_RATES: [1.00, 1.00, 0.50, 0.50, 0.50, 0.50],
    TEMPER_GS: 22,

    // Native ArcheAge Proficiency Ranks!
    PROF_RANKS: [
        { name: "Amateur",    tier: 0, color: "#b89462", min: 0,      next: 10000,  laborRed: 0,  timeRed: 0,  expAdd: 0  },
        { name: "Novice",     tier: 1, color: "#4ade80", min: 10000,  next: 20000,  laborRed: 5,  timeRed: 5,  expAdd: 5  },
        { name: "Veteran",    tier: 2, color: "#38bdf8", min: 20000,  next: 40000,  laborRed: 10, timeRed: 10, expAdd: 10 },
        { name: "Expert",     tier: 3, color: "#c084fc", min: 40000,  next: 70000,  laborRed: 15, timeRed: 15, expAdd: 15 },
        { name: "Master",     tier: 4, color: "#f59e0b", min: 70000,  next: 110000, laborRed: 20, timeRed: 20, expAdd: 20 },
        { name: "Authority",  tier: 5, color: "#fb923c", min: 110000, next: 150000, laborRed: 25, timeRed: 25, expAdd: 25 },
        { name: "Champion",   tier: 6, color: "#ef4444", min: 150000, next: 190000, laborRed: 30, timeRed: 30, expAdd: 30 },
        { name: "Famed",      tier: 7, color: "#2dd4bf", min: 190000, next: 230000, laborRed: 35, timeRed: 35, expAdd: 40 },
    ],

    GRADES: [
        { name: "Basic",     color: "#9ea6b3", gs: 100,  rate: 1.00, great: 0.00, brk: false, down: false, cost: 5    },
        { name: "Grand",     color: "#4ade80", gs: 160,  rate: 1.00, great: 0.05, brk: false, down: false, cost: 12   },
        { name: "Rare",      color: "#38bdf8", gs: 230,  rate: 0.85, great: 0.08, brk: false, down: false, cost: 25   },
        { name: "Arcane",    color: "#c084fc", gs: 320,  rate: 0.65, great: 0.10, brk: false, down: false, cost: 50   },
        { name: "Heroic",    color: "#facc15", gs: 430,  rate: 0.50, great: 0.12, brk: false, down: false, cost: 95   },
        { name: "Unique",    color: "#fb923c", gs: 560,  rate: 0.35, great: 0.14, brk: false, down: true,  cost: 180  },
        { name: "Celestial", color: "#f43f5e", gs: 720,  rate: 0.22, great: 0.12, brk: true,  down: true,  cost: 350  },
        { name: "Divine",    color: "#ef4444", gs: 940,  rate: 0.12, great: 0.08, brk: true,  down: false, cost: 650  },
        { name: "Epic",      color: "#a855f7", gs: 1220, rate: 0.07, great: 0.05, brk: true,  down: false, cost: 1200 },
        { name: "Legendary", color: "#eab308", gs: 1580, rate: 0.04, great: 0.03, brk: true,  down: false, cost: 2400 },
        { name: "Mythic",    color: "#ff2e54", gs: 2100, rate: 0.00, great: 0.00, brk: false, down: false, cost: 0    },
    ],

    GEAR_TIERS: [
        null,
        { name: "Quest",       gsMul: 0.65, maxGrade: 4,  craftGold: 0,     craftMat: null,         matQty: 0  },
        { name: "Illustrious", gsMul: 0.82, maxGrade: 5,  craftGold: 120,   craftMat: "iron_ingot", matQty: 8  },
        { name: "Magnificent", gsMul: 1.00, maxGrade: 6,  craftGold: 400,   craftMat: "silver_ingot",matQty: 12 },
        { name: "Epherium",    gsMul: 1.18, maxGrade: 7,  craftGold: 1300,  craftMat: "fine_lumber",matQty: 18 },
        { name: "Delphinad",   gsMul: 1.40, maxGrade: 8,  craftGold: 4000,  craftMat: "ayanad_core",matQty: 4  },
        { name: "Ayanad",      gsMul: 1.70, maxGrade: 9,  craftGold: 12000, craftMat: "ayanad_core",matQty: 12 },
        { name: "Erenor",      gsMul: 2.10, maxGrade: 10, craftGold: 35000, craftMat: "thunder",    matQty: 4  },
    ],

    LUNAFROSTS: [
        { name: "None",          gs: 0,   costGold: 0,    costHonor: 0    },
        { name: "T1 Frost",      gs: 45,  costGold: 120,  costHonor: 200  },
        { name: "T2 GalaFrost",  gs: 95,  costGold: 450,  costHonor: 700  },
        { name: "T3 HonorFrost", gs: 175, costGold: 1400, costHonor: 2000 },
    ],

    GEM_TIERS: [
        null,
        { itemId: "lunagem",    name: "T1 Clear", gs: 45,  color: "#4ade80" },
        { itemId: "lunagem_t2", name: "T2 Vivid", gs: 80,  color: "#38bdf8" },
        { itemId: "lunagem_t3", name: "T3 Lucid", gs: 125, color: "#c084fc" },
    ],

    ARMOR_SETS: {
        plate:   { name: "Plate",   bonus: "+22% Max HP & +10% Phys DR",          bossMul: 1.08, goldMul: 1.00, profMul: 1.00, hpMul: 1.22, drAdd: 0.10 },
        leather: { name: "Leather", bonus: "+14% Combat DPS & +8% All Gold",      bossMul: 1.14, goldMul: 1.08, profMul: 1.00, hpMul: 1.06, drAdd: 0.04 },
        cloth:   { name: "Cloth",   bonus: "+15% Prof XP, +12% Gold & +10% M.DR", bossMul: 1.04, goldMul: 1.12, profMul: 1.15, hpMul: 1.00, drAdd: 0.02 },
    },

    // ArcheAge Crafted Armor Set Prefixes (Unlocked at Tier 4+ Epherium / Delphinad / Ayanad / Erenor)
    SET_PREFIXES: {
        flame:     { name: "Flame",     bonus: "+18% Combat DPS & +8% Crit",      bossMul: 1.18, critAdd: 0.08, timeMul: 1.00, hpMul: 1.00, drAdd: 0.00, healMul: 1.00, honorMul: 1.00, dropMul: 1.00, profMul: 1.00, goldMul: 1.00, lpMul: 1.00 },
        lightning: { name: "Lightning", bonus: "+12% Combat DPS & -10% Time",     bossMul: 1.12, critAdd: 0.00, timeMul: 0.90, hpMul: 1.00, drAdd: 0.00, healMul: 1.00, honorMul: 1.00, dropMul: 1.00, profMul: 1.00, goldMul: 1.00, lpMul: 1.00 },
        life:      { name: "Life",      bonus: "+25% HP/Heal & +15% Honor",       bossMul: 1.00, critAdd: 0.00, timeMul: 1.00, hpMul: 1.25, drAdd: 0.00, healMul: 1.25, honorMul: 1.15, dropMul: 1.00, profMul: 1.00, goldMul: 1.00, lpMul: 1.00 },
        earth:     { name: "Earth",     bonus: "+30% Max HP & +10% DR",           bossMul: 1.00, critAdd: 0.00, timeMul: 1.00, hpMul: 1.30, drAdd: 0.10, healMul: 1.00, honorMul: 1.00, dropMul: 1.00, profMul: 1.00, goldMul: 1.00, lpMul: 1.00 },
        wave:      { name: "Wave",      bonus: "+20% Rare Drops & +15% Prof XP",  bossMul: 1.00, critAdd: 0.00, timeMul: 1.00, hpMul: 1.00, drAdd: 0.00, healMul: 1.00, honorMul: 1.00, dropMul: 1.20, profMul: 1.15, goldMul: 1.00, lpMul: 1.00 },
        gale:      { name: "Gale",      bonus: "+18% All Gold & +15% LP Regen",   bossMul: 1.00, critAdd: 0.00, timeMul: 1.00, hpMul: 1.00, drAdd: 0.00, healMul: 1.00, honorMul: 1.00, dropMul: 1.00, profMul: 1.00, goldMul: 1.18, lpMul: 1.15 },
    },

    CLASSES: {
        darkrunner:  { name: "Darkrunner",  trees: "Battlerage / Shadowplay / Auramancy", bonus: "+20% DPS • Skills: Triple Slash, Shadowstep & Precision Strike", bossMul: 1.20, goldMul: 1.00, dropMul: 1.00, honorMul: 1.00, hpMul: 1.00, healMul: 1.00, timeMul: 1.00, critChance: 0.22, burstChance: 0,    evasion: 0,    regenPct: 0    },
        spellsinger: { name: "Spellsinger", trees: "Sorcery / Songcraft / Shadowplay",    bonus: "+12% DPS, +18% Rare Drops • Skills: Flamebolt, Arc Lightning & Meteor", bossMul: 1.12, goldMul: 1.00, dropMul: 1.18, honorMul: 1.00, hpMul: 1.00, healMul: 1.00, timeMul: 1.00, critChance: 0,    burstChance: 0.18, evasion: 0,    regenPct: 0    },
        primeval:    { name: "Primeval",    trees: "Archery / Shadowplay / Auramancy",    bonus: "+15% Gold, -10% Time, 20% Dodge • Skills: Endless, Concussive & Snipe", bossMul: 1.06, goldMul: 1.15, dropMul: 1.00, honorMul: 1.00, hpMul: 1.00, healMul: 1.00, timeMul: 0.90, critChance: 0,    burstChance: 0,    evasion: 0.20, regenPct: 0    },
        cleric:      { name: "Cleric",      trees: "Vitalism / Auramancy / Songcraft",    bonus: "+25% HP/Honor, 4% Regen/2s • Skills: Antithesis, Mend & Ode",          bossMul: 1.04, goldMul: 1.00, dropMul: 1.00, honorMul: 1.25, hpMul: 1.25, healMul: 1.25, timeMul: 1.00, critChance: 0,    burstChance: 0,    evasion: 0,    regenPct: 0.04 },
    },

    // Active Class Combat Skills (auto-cast on cooldown with 2D animations & SFX!)
    CLASS_SKILLS: {
        darkrunner: [
            { id: "dr_triple", name: "Triple Slash",     cd: 4,  dmgMul: 1.45, color: "#f5c84c", desc: "Rapid 3-hit melee combo (1.45x DPS)" },
            { id: "dr_shadow", name: "Shadowstep",       cd: 8,  dmgMul: 1.75, color: "#a855f7", desc: "Blink behind boss for 1.75x Backstab" },
            { id: "dr_prec",   name: "Precision Strike", cd: 12, dmgMul: 2.75, color: "#ef4444", desc: "Devastating 2.75x critical execution!" },
        ],
        spellsinger: [
            { id: "ss_flame",  name: "Flamebolt",        cd: 4,  dmgMul: 1.40, color: "#fb923c", desc: "Blazing fire volley (1.4x DPS)" },
            { id: "ss_arc",    name: "Arc Lightning",    cd: 9,  dmgMul: 2.25, color: "#38bdf8", desc: "High-voltage 2.25x thunderbolt" },
            { id: "ss_meteor", name: "Meteor Strike",    cd: 15, dmgMul: 3.30, color: "#c084fc", desc: "Cataclysmic 3.3x meteor impact!" },
        ],
        primeval: [
            { id: "pr_endless",name: "Endless Arrows",   cd: 4,  dmgMul: 1.35, color: "#facc15", desc: "Rapid arrow barrage (1.35x DPS)" },
            { id: "pr_conc",   name: "Concussive Arrow", cd: 9,  dmgMul: 2.05, color: "#38bdf8", drBuff: 0.25, desc: "2.05x blast & weakens boss hit (-25%)" },
            { id: "pr_snipe",  name: "Snipe",            cd: 14, dmgMul: 2.95, color: "#4ade80", desc: "Piercing 2.95x long-range shot!" },
        ],
        cleric: [
            { id: "cl_anti",   name: "Antithesis",       cd: 5,  dmgMul: 1.30, healPct: 0.08, color: "#4ade80", desc: "1.3x Holy damage + heals 8% Max HP" },
            { id: "cl_mend",   name: "Mend",             cd: 10, dmgMul: 0.40, healPct: 0.18, color: "#38bdf8", desc: "Restores 18% Max HP mid-fight!" },
            { id: "cl_ode",    name: "Ode to Recovery",  cd: 15, dmgMul: 1.90, healPct: 0.12, drBuff: 0.20, color: "#f5c84c", desc: "1.9x Holy burst + 12% Heal + 20% DR" },
        ],
    },

    // Account Completion Log Permanent Account Milestones
    COMPLETION_MILESTONES: [
        { pct: 15, label: "15%: +5% All Gold",            goldMul: 1.05 },
        { pct: 35, label: "35%: +8% Prof XP",             profMul: 1.08 },
        { pct: 55, label: "55%: +10% Combat DPS",         dpsMul:  1.10 },
        { pct: 75, label: "75%: -8% Action Time",         timeMul: 0.92 },
        { pct: 95, label: "95%: +15% Gold, DPS & Honor",  goldMul: 1.15, dpsMul: 1.15, honorMul: 1.15 },
    ],

    GEAR_SLOTS: [
        { key: "weapon", label: "Weapon",    icon: "icons/weapon.png", gsMul: 1.45 },
        { key: "head",   label: "Helm",      icon: "icons/head.png",   gsMul: 0.78 },
        { key: "chest",  label: "Chest",     icon: "icons/chest.png",  gsMul: 1.05 },
        { key: "legs",   label: "Legs",      icon: "icons/legs.png",   gsMul: 0.90 },
        { key: "gloves", label: "Gloves",    icon: "icons/gloves.png", gsMul: 0.72 },
        { key: "boots",  label: "Boots",     icon: "icons/boots.png",  gsMul: 0.72 },
        { key: "bow",    label: "Bow",       icon: "icons/bow.png",    gsMul: 0.82 },
        { key: "neck",   label: "Necklace",  icon: "icons/neck.png",   gsMul: 0.70 },
        { key: "ring",   label: "DreamRing", icon: "icons/ring.png",   gsMul: 0.70 },
        { key: "cloak",  label: "Cloak",     icon: "icons/cloak.png",  gsMul: 0.88 },
    ],

    // 11 Interconnected ArcheAge Proficiencies!
    PROFICIENCIES: [
        { id: "mining",      name: "Mining",      icon: "icons/prof_mining.png",      role: "Gathering",  desc: "Extract Iron, Copper, Silver, Gold, Archeum & Anya." },
        { id: "logging",     name: "Logging",     icon: "icons/prof_logging.png",     role: "Gathering",  desc: "Chop Logs, Hardwood, Pine Sap & rare TS Logs." },
        { id: "farming",     name: "Farming",     icon: "icons/prof_farming.png",     role: "Gathering",  desc: "Grow Cotton, Grain, Herbs & Royal Seeds." },
        { id: "fishing",     name: "Fishing",     icon: "icons/prof_fishing.png",     role: "Gathering",  desc: "Catch Fish (Requires Handicrafts Fishing Rods!)." },
        { id: "metalwork",   name: "Metalwork",   icon: "icons/prof_metalwork.png",   role: "Processing", desc: "Smelt Ingots, Fishing Hooks, Steel Reels & Cores." },
        { id: "carpentry",   name: "Carpentry",   icon: "icons/prof_carpentry.png",   role: "Processing", desc: "Craft Lumber, Rod Shafts & Bamboo Poles." },
        { id: "tailoring",   name: "Tailoring",   icon: "icons/prof_tailoring.png",   role: "Processing", desc: "Weave Fabric, Fishing Lines & Silk Cords." },
        { id: "alchemy",     name: "Alchemy",     icon: "icons/prof_alchemy.png",     role: "Processing", desc: "Brew Oils, Polishes, Potions & Regrade Scrolls." },
        { id: "handicrafts", name: "Handicrafts", icon: "icons/prof_handicrafts.png", role: "Master",     desc: "Craft Tiered Fishing Rods, Pickaxes, Axes & Rings!" },
        { id: "cooking",     name: "Cooking",     icon: "icons/prof_cooking.png",     role: "Consumable", desc: "Cook Raw Fish + Grain into Auto-Eat Combat Food." },
        { id: "commerce",    name: "Commerce",    icon: "icons/prof_commerce.png",    role: "Economy",    desc: "Craft & run Trade Packs for Gold & Gilda Stars." },
        { id: "larceny",     name: "Larceny",     icon: "icons/prof_larceny.png",     role: "Economy",    desc: "Open Coinpurses & Crates for Gold, Dust & Scrolls." },
    ],

    // Full Item Catalog (100% real local ArcheAge PNG icons!)
    ITEMS: {
        // Rods (Tier 0..5)
        rod_basic:     { name: "Basic Fishing Rod",              icon: "icons/rod_basic.png",    grade: 0, cat: "tool",   sell: 5,    desc: "Starter rod. Unlocks Freshwater Carp fishing." },
        rod_novice:    { name: "Novice's Flexible Fishing Rod",  icon: "icons/rod_novice.png",   grade: 1, cat: "tool",   sell: 35,   desc: "Unlocks Saltwater Sturgeon fishing." },
        rod_veteran:   { name: "Veteran's Flexible Fishing Rod", icon: "icons/rod_veteran.png",  grade: 2, cat: "tool",   sell: 110,  desc: "Unlocks Saltwater Sailfish fishing." },
        rod_expert:    { name: "Expert's Flexible Fishing Rod",  icon: "icons/rod_expert.png",   grade: 3, cat: "tool",   sell: 320,  desc: "Unlocks Deep-Sea Blue Marlin fishing." },
        rod_master:    { name: "Master's Flexible Fishing Rod",  icon: "icons/rod_master.png",   grade: 4, cat: "tool",   sell: 850,  desc: "Unlocks Gargantuan Sunfish fishing." },
        rod_ultimate:  { name: "Ultimate Fishing Rod",           icon: "icons/rod_ultimate.png", grade: 5, cat: "tool",   sell: 2400, desc: "Unlocks Abyssal Sunfish Swarm! (-25% Fishing Time)" },
        // Tools & Accessories
        pickaxe_1:     { name: "Apprentice Pickaxe",             icon: "icons/pickaxe_1.png",    grade: 1, cat: "tool",   sell: 40,   desc: "Passive: -15% Mining time while in Bag." },
        pickaxe_2:     { name: "Dawnsdrop Pickaxe",              icon: "icons/pickaxe_1.png",    grade: 4, cat: "tool",   sell: 420,  desc: "Passive: -30% Mining time while in Bag." },
        axe_1:         { name: "Apprentice Logging Axe",         icon: "icons/axe_1.png",        grade: 1, cat: "tool",   sell: 40,   desc: "Passive: -15% Logging time while in Bag." },
        axe_2:         { name: "Master's Logging Axe",           icon: "icons/axe_1.png",        grade: 4, cat: "tool",   sell: 420,  desc: "Passive: -30% Logging time while in Bag." },
        pitchfork_1:   { name: "Apprentice Pitchfork",           icon: "icons/pitchfork.png",    grade: 1, cat: "tool",   sell: 40,   desc: "Passive: -15% Farming time while in Bag." },
        pitchfork_2:   { name: "Dawnsdrop Pitchfork",            icon: "icons/pitchfork.png",    grade: 4, cat: "tool",   sell: 420,  desc: "Passive: -30% Farming time while in Bag." },
        // Ores & Ingots
        iron_ore:      { name: "Iron Ore",                       icon: "icons/iron_ore.png",     grade: 0, cat: "mat",    sell: 0.7,  desc: "Mined from Iron Veins. Smelt into Iron Ingots." },
        copper_ore:    { name: "Copper Ore",                     icon: "icons/copper_ore.png",   grade: 1, cat: "mat",    sell: 1.4,  desc: "Mined from Copper Veins. Smelt into Copper Ingots." },
        silver_ore:    { name: "Silver Ore",                     icon: "icons/silver_ore.png",   grade: 2, cat: "mat",    sell: 2.8,  desc: "Mined from Silver Veins. Smelt into Silver Ingots." },
        gold_ore:      { name: "Gold Ore",                       icon: "icons/gold_ore.png",     grade: 3, cat: "mat",    sell: 5.5,  desc: "Mined from Gold Veins. Smelt into Gold Ingots." },
        archeum_ore:   { name: "Archeum Ore",                    icon: "icons/archeum_ore.png",  grade: 4, cat: "mat",    sell: 11,   desc: "Mined from Archeum Veins. Smelt into Archeum Ingots." },
        anya:          { name: "Anya Pebbles",                   icon: "icons/anya.png",         grade: 4, cat: "mat",    sell: 7,    desc: "Mined in Exeloch. Crafts Ayanad Metal Cores." },
        iron_ingot:    { name: "Iron Ingot",                     icon: "icons/iron_ingot.png",   grade: 1, cat: "proc",   sell: 2.5,  desc: "Smelted in Metalwork. Crafts Hooks, Tools & Illustrious." },
        copper_ingot:  { name: "Copper Ingot",                   icon: "icons/copper_ingot.png", grade: 1, cat: "proc",   sell: 5.0,  desc: "Smelted in Metalwork. Used in Reels & Polished Oil." },
        silver_ingot:  { name: "Silver Ingot",                   icon: "icons/silver_ingot.png", grade: 2, cat: "proc",   sell: 10.0, desc: "Smelted in Metalwork. Used in Reels, Polish & Magnificent." },
        gold_ingot:    { name: "Gold Ingot",                     icon: "icons/gold_ingot.png",   grade: 4, cat: "proc",   sell: 20.0, desc: "Smelted in Metalwork. Used in Master Rods & Glossy Oil." },
        archeum_ingot: { name: "Archeum Ingot",                  icon: "icons/archeum_ingot.png",grade: 5, cat: "proc",   sell: 42.0, desc: "Smelted in Metalwork. Used in Ultimate Rod & Ayanad Cores." },
        // Metalwork Components
        fishing_hook:  { name: "Fishing Hook",                   icon: "icons/fishing_hook.png", grade: 1, cat: "proc",   sell: 6.0,  desc: "Metalwork component for Basic & Novice Fishing Rods." },
        steel_reel:    { name: "Sturdy Steel Reel",              icon: "icons/steel_reel.png",   grade: 2, cat: "proc",   sell: 32.0, desc: "Metalwork component for Veteran & Expert Fishing Rods." },
        ayanad_core:   { name: "Ayanad Metal Core",              icon: "icons/ayanad_core.png",  grade: 5, cat: "proc",   sell: 180,  desc: "High-tier Metalwork core for Delphinad & Ayanad Gear." },
        // Wood & Carpentry
        logs:          { name: "Logs",                           icon: "icons/logs.png",         grade: 0, cat: "mat",    sell: 0.9,  desc: "Chopped in Logging. Process into Lumber." },
        hardwood:      { name: "Hardwood Logs",                  icon: "icons/logs.png",         grade: 2, cat: "mat",    sell: 2.4,  desc: "Chopped from Cedar/Pine. Process into Fine Lumber." },
        pine_sap:      { name: "Pine Sap",                       icon: "icons/pine_sap.png",     grade: 1, cat: "mat",    sell: 3.0,  desc: "Harvested from Pine Farms. Used in Braided Fishing Line." },
        thunder:       { name: "Thunderstruck Tree",             icon: "icons/thunder.png",      grade: 6, cat: "mat",    sell: 650,  desc: "Ultra-rare Logging drop! Crafts Ultimate Rod & Erenor!" },
        lumber:        { name: "Lumber",                         icon: "icons/lumber.png",       grade: 1, cat: "proc",   sell: 3.2,  desc: "Processed in Carpentry. Used in Shafts, Tools & Packs." },
        fine_lumber:   { name: "Fine Lumber",                    icon: "icons/fine_lumber.png",  grade: 3, cat: "proc",   sell: 16.0, desc: "Carpentry wood treated with Seed Oil. Crafts Epherium & Poles." },
        rod_shaft:     { name: "Wooden Rod Shaft",               icon: "icons/rod_shaft.png",    grade: 1, cat: "proc",   sell: 7.5,  desc: "Carpentry shaft for Novice & Veteran Fishing Rods." },
        bamboo_pole:   { name: "Flexible Bamboo Pole",           icon: "icons/bamboo_pole.png",  grade: 3, cat: "proc",   sell: 48.0, desc: "Carpentry pole for Expert & Master Fishing Rods." },
        ts_shaft:      { name: "Thunderstruck Rod Shaft",        icon: "icons/ts_shaft.png",     grade: 6, cat: "proc",   sell: 850,  desc: "Masterwork shaft for the Ultimate Fishing Rod." },
        // Farming, Land & Tailoring
        azalea:        { name: "Azalea",                         icon: "icons/azalea.png",       grade: 0, cat: "mat",    sell: 0.6,  desc: "Grown on your Land (15m). Process into Dried Flowers for Trade Packs!" },
        dried_flowers: { name: "Dried Flowers",                  icon: "icons/dried_flowers.png",grade: 1, cat: "proc",   sell: 1.8,  desc: "Processed from Azalea in Farming. Core Trade Pack material!" },
        saffron:       { name: "Saffron",                        icon: "icons/saffron.png",      grade: 2, cat: "mat",    sell: 2.8,  desc: "Grown on your Land (45m). Used in Mahadevi Saffron Trade Packs!" },
        aged_cheese:   { name: "Aged Cheese",                    icon: "icons/aged_cheese.png",  grade: 4, cat: "proc",   sell: 85.0, desc: "Aged 3h in a Larder on 16x16+ Land! Makes huge Gilda Trade Packs." },
        cotton:        { name: "Cotton",                         icon: "icons/cotton.png",       grade: 0, cat: "mat",    sell: 0.7,  desc: "Grown in Farming. Weave into Fabric." },
        grain:         { name: "Ground Grain",                   icon: "icons/grain.png",        grade: 0, cat: "mat",    sell: 0.8,  desc: "Grown in Farming. Used in Seed Oil, Cooking & Packs." },
        herb:          { name: "Medicinal Powder",               icon: "icons/herb.png",         grade: 1, cat: "mat",    sell: 1.5,  desc: "Grown in Farming. Used in Seed Oil & Healing Potions." },
        rare_herb:     { name: "Ginseng & Saffron",              icon: "icons/rare_herb.png",    grade: 2, cat: "mat",    sell: 4.5,  desc: "Grown in Farming. Used in Polished Oil & High Cooking." },
        royal_seed:    { name: "Royal Seed",                     icon: "icons/royal_seed.png",   grade: 4, cat: "mat",    sell: 35.0, desc: "Rare Farming crop. Required for Viscous Glossy Oil." },
        fabric:        { name: "Fabric",                         icon: "icons/fabric.png",       grade: 1, cat: "proc",   sell: 2.6,  desc: "Woven in Tailoring. Used in Fishing Lines & Trade Packs." },
        fishing_line:  { name: "Braided Fishing Line",           icon: "icons/fishing_line.png", grade: 2, cat: "proc",   sell: 9.0,  desc: "Tailoring line for Novice & Expert Fishing Rods." },
        silk_cord:     { name: "Reinforced Silk Cord",           icon: "icons/silk_cord.png",    grade: 4, cat: "proc",   sell: 38.0, desc: "Tailoring cord for Master/Ultimate Rods & Freedich Packs." },
        // Alchemy
        sunlight_dust: { name: "Sunlight Archeum Dust",          icon: "icons/sunlight_dust.png",grade: 2, cat: "mat",    sell: 8.0,  desc: "Dropped from Larceny & Archeum Trees. Crafts Scrolls & Ingots." },
        seed_oil:      { name: "Small Seed Oil",                 icon: "icons/seed_oil.png",     grade: 2, cat: "proc",   sell: 9.0,  desc: "Alchemy oil. Required for Fine Lumber & Veteran Rods." },
        polished_oil:  { name: "Polished Oil",                   icon: "icons/polished_oil.png", grade: 3, cat: "proc",   sell: 24.0, desc: "Alchemy oil. Required for Bamboo Poles, Silk Cord & Scrolls." },
        opaque_polish: { name: "Opaque Polish",                  icon: "icons/opaque_polish.png",grade: 4, cat: "proc",   sell: 65.0, desc: "Alchemy polish. Required for Master Rods & Ayanad Cores." },
        glossy_oil:    { name: "Viscous Glossy Oil",             icon: "icons/glossy_oil.png",   grade: 5, cat: "proc",   sell: 185,  desc: "Master Alchemy oil. Required for Ultimate Rod & TS Shafts." },
        // Raw Fish & Cooked Food
        raw_carp:      { name: "Raw Carp",                       icon: "icons/raw_carp.png",     grade: 0, cat: "raw",    sell: 1.5,  desc: "Caught with Basic Rod. Cook into Carp Stew or Polished Oil." },
        raw_sturgeon:  { name: "Raw Sturgeon",                   icon: "icons/raw_sturgeon.png", grade: 1, cat: "raw",    sell: 4.0,  desc: "Caught with Novice Rod. Cook or brew Opaque Polish." },
        raw_sailfish:  { name: "Raw Sailfish",                   icon: "icons/raw_sailfish.png", grade: 2, cat: "raw",    sell: 7.5,  desc: "Caught with Veteran Rod. Cook into Sailfish Steak." },
        raw_marlin:    { name: "Raw Blue Marlin",                icon: "icons/raw_marlin.png",   grade: 3, cat: "raw",    sell: 14.0, desc: "Caught with Expert Rod. Cook into Marlin Feast." },
        raw_sunfish:   { name: "Raw Sunfish",                    icon: "icons/raw_sunfish.png",  grade: 5, cat: "raw",    sell: 30.0, desc: "Caught with Master/Ultimate Rod. Cook into Sunfish Banquet." },
        food_carp:     { name: "Carp Stew",                      icon: "icons/food_carp.png",    grade: 1, cat: "food",   sell: 1.5,  desc: "Combat Food: Auto-Eat heals +120 HP." },
        food_sturgeon: { name: "Grilled Sturgeon",               icon: "icons/food_sturgeon.png?v=2",grade: 2, cat: "food",   sell: 3.5,  desc: "Combat Food: Auto-Eat heals +260 HP." },
        food_sailfish: { name: "Sailfish Steak",                 icon: "icons/food_sailfish.png?v=2",grade: 3, cat: "food",   sell: 6.5,  desc: "Combat Food: Auto-Eat heals +480 HP." },
        food_marlin:   { name: "Marlin Feast",                   icon: "icons/food_marlin.png?v=2",  grade: 4, cat: "food",   sell: 12.0, desc: "Combat Food: Auto-Eat heals +850 HP." },
        food_sunfish:  { name: "Sunfish Banquet",                icon: "icons/food_sunfish.png?v=2", grade: 5, cat: "food",   sell: 24.0, desc: "Combat Food: Auto-Eat heals +1600 HP." },
        // Supplies & Forge
        workers_comp:  { name: "Worker's Compensation",          icon: "icons/workers_comp.png", grade: 2, cat: "supply", sell: 0,    desc: "Restores +1,000 Labor Points instantly." },
        scroll:        { name: "Regrade Scroll",                 icon: "icons/scroll.png",       grade: 2, cat: "forge",  sell: 18,   desc: "Upgrades Gear Grade in Forge." },
        yellow_charm:  { name: "Yellow Regrade Charm",           icon: "icons/yellow_charm.png", grade: 3, cat: "forge",  sell: 35,   desc: "1.5x Regrade success chance." },
        red_charm:     { name: "Red Regrade Charm",              icon: "icons/red_charm.png",    grade: 4, cat: "forge",  sell: 95,   desc: "2.0x Regrade success chance." },
        anchor:        { name: "Anchor Emblem",                  icon: "icons/anchor.png",       grade: 5, cat: "forge",  sell: 150,  desc: "Prevents grade downgrade at Celestial+." },
        temper:        { name: "Solar/Lunar Temper",             icon: "icons/temper.png",       grade: 3, cat: "forge",  sell: 25,   desc: "Tempers gear (+0 to +20, +22 GS each)." },
        lunagem:       { name: "T1 Clear Lunagem",               icon: "icons/lunagem.png",      grade: 1, cat: "forge",  sell: 30,   desc: "Socket in Forge for +45 GS." },
        lunagem_t2:    { name: "T2 Vivid Lunagem",               icon: "icons/lunagem_t2.png",   grade: 2, cat: "forge",  sell: 90,   desc: "Socket in Forge for +80 GS." },
        lunagem_t3:    { name: "T3 Lucid Lunagem",               icon: "icons/lunagem_t3.png",   grade: 3, cat: "forge",  sell: 240,  desc: "Socket in Forge for +125 GS." },
    },

    FOODS: [
        { id: "food_carp",     name: "Carp Stew",        heal: 120  },
        { id: "food_sturgeon", name: "Grilled Sturgeon", heal: 260  },
        { id: "food_sailfish", name: "Sailfish Steak",   heal: 480  },
        { id: "food_marlin",   name: "Marlin Feast",     heal: 850  },
        { id: "food_sunfish",  name: "Sunfish Banquet",  heal: 1600 },
    ],

    // Folio Recipes & Gathering Activities across all 12 Proficiencies!
    // Every recipe has: id, prof, group, name, outId, outQty, reqProf, reqTool, labor, sec, xp, mats: [{id, qty}], nextIds: [...], goldMin/Max, gilda, rareMat/rareChance, station
    RECIPES: [
        // ---- MINING ----
        { id: "mine_iron",    prof: "mining", group: "Ore Veins", name: "Iron Vein",         outId: "iron_ore",    outQty: 2, reqProf: 0,     labor: 10, sec: 4.0, xp: 45,  station: "Mining Drill" },
        { id: "mine_copper",  prof: "mining", group: "Ore Veins", name: "Copper Vein",       outId: "copper_ore",  outQty: 2, reqProf: 5000,  labor: 16, sec: 4.8, xp: 85,  station: "Mining Drill" },
        { id: "mine_silver",  prof: "mining", group: "Ore Veins", name: "Silver Vein",       outId: "silver_ore",  outQty: 2, reqProf: 15000, labor: 24, sec: 5.5, xp: 135, station: "Mining Drill" },
        { id: "mine_gold",    prof: "mining", group: "Ore Veins", name: "Gold Vein",         outId: "gold_ore",    outQty: 2, reqProf: 35000, labor: 34, sec: 6.2, xp: 200, station: "Mining Drill" },
        { id: "mine_archeum", prof: "mining", group: "Auroria",   name: "Archeum Vein",      outId: "archeum_ore", outQty: 1, reqProf: 65000, labor: 48, sec: 7.0, xp: 290, station: "Auroria Mine" },
        { id: "mine_anya",    prof: "mining", group: "Auroria",   name: "Exeloch Anya Vein", outId: "anya",        outQty: 2, reqProf: 85000, labor: 55, sec: 7.5, xp: 340, station: "Exeloch Mine", rareMat: "scroll", rareChance: 0.04 },

        // ---- LOGGING ----
        { id: "log_aspen",    prof: "logging", group: "Timber",  name: "Aspen Grove",        outId: "logs",     outQty: 2, reqProf: 0,     labor: 10, sec: 4.0, xp: 45,  station: "Forest" },
        { id: "log_cedar",    prof: "logging", group: "Timber",  name: "Cedar Grove",        outId: "hardwood", outQty: 2, reqProf: 8000,  labor: 20, sec: 5.2, xp: 105, station: "Forest", rareMat: "thunder", rareChance: 0.0012 },
        { id: "log_pine",     prof: "logging", group: "Timber",  name: "Illegal Pine Farm",  outId: "pine_sap", outQty: 2, reqProf: 15000, labor: 26, sec: 5.8, xp: 145, station: "Hidden Farm", bonusOut: { id: "hardwood", qty: 1 }, rareMat: "thunder", rareChance: 0.0022 },
        { id: "log_archeum",  prof: "logging", group: "Auroria", name: "Archeum Tree",       outId: "sunlight_dust", outQty: 1, reqProf: 50000, labor: 42, sec: 6.8, xp: 240, station: "Auroria Grove", bonusOut: { id: "hardwood", qty: 2 } },

        // ---- FARMING ----
        { id: "farm_cotton",  prof: "farming", group: "Crops",      name: "Cotton Field",       outId: "cotton",        outQty: 3, reqProf: 0,     labor: 8,  sec: 3.6, xp: 40,  station: "Scarecrow Farm" },
        { id: "farm_grain",   prof: "farming", group: "Crops",      name: "Barley & Corn",      outId: "grain",         outQty: 3, reqProf: 0,     labor: 8,  sec: 3.6, xp: 40,  station: "Scarecrow Farm" },
        { id: "farm_dried",   prof: "farming", group: "Processing", name: "Dried Flowers",      outId: "dried_flowers", outQty: 5, reqProf: 0,     labor: 5,  sec: 2.5, xp: 18,  station: "Blue Salt Knife", mats: [{ id: "azalea", qty: 10 }], nextIds: ["tr_solis", "tr_sea"] },
        { id: "farm_herb",    prof: "farming", group: "Herbs",      name: "Medicinal Herbs",    outId: "herb",          outQty: 2, reqProf: 5000,  labor: 14, sec: 4.4, xp: 80,  station: "Scarecrow Farm" },
        { id: "farm_ginseng", prof: "farming", group: "Herbs",      name: "Ginseng & Saffron",  outId: "rare_herb",     outQty: 2, reqProf: 20000, labor: 24, sec: 5.4, xp: 155, station: "24x24 Gazebo" },
        { id: "farm_royal",   prof: "farming", group: "Rare",       name: "Royal Seedbed",      outId: "royal_seed",    outQty: 1, reqProf: 55000, labor: 45, sec: 7.2, xp: 280, station: "24x24 Gazebo" },

        // ---- FISHING (Codependent on Handicrafts Rods!) ----
        { id: "fish_carp",     prof: "fishing", group: "Freshwater", name: "Carp Pond",             outId: "raw_carp",     outQty: 1, reqProf: 0,      reqTool: "rod_basic",    labor: 16, sec: 4.0, xp: 60,  goldMin: 0,  goldMax: 0,  station: "Requires: Basic Fishing Rod" },
        { id: "fish_sturgeon", prof: "fishing", group: "Saltwater",  name: "Sturgeon Shoal",        outId: "raw_sturgeon", outQty: 1, reqProf: 8000,   reqTool: "rod_novice",   labor: 36, sec: 5.2, xp: 130, goldMin: 4,  goldMax: 7,  station: "Requires: Novice's Rod" },
        { id: "fish_sailfish", prof: "fishing", group: "Saltwater",  name: "Sailfish Swarm",        outId: "raw_sailfish", outQty: 1, reqProf: 20000,  reqTool: "rod_veteran",  labor: 50, sec: 5.8, xp: 195, goldMin: 8,  goldMax: 14, station: "Requires: Veteran's Rod" },
        { id: "fish_marlin",   prof: "fishing", group: "Deep Sea",   name: "Blue Marlin Deep",      outId: "raw_marlin",   outQty: 1, reqProf: 45000,  reqTool: "rod_expert",   labor: 65, sec: 6.4, xp: 280, goldMin: 16, goldMax: 25, station: "Requires: Expert's Rod" },
        { id: "fish_sunfish",  prof: "fishing", group: "Deep Sea",   name: "Gargantuan Sunfish",    outId: "raw_sunfish",  outQty: 1, reqProf: 80000,  reqTool: "rod_master",   labor: 82, sec: 7.4, xp: 390, goldMin: 36, goldMax: 58, station: "Requires: Master's Rod" },
        { id: "fish_abyssal",  prof: "fishing", group: "Deep Sea",   name: "Abyssal Sunfish Swarm", outId: "raw_sunfish",  outQty: 2, reqProf: 130000, reqTool: "rod_ultimate", labor: 92, sec: 7.8, xp: 520, goldMin: 72, goldMax: 112,station: "Requires: Ultimate Rod" },

        // ---- METALWORK ----
        { id: "mw_iron",    prof: "metalwork", group: "Ingots",     name: "Iron Ingot",        outId: "iron_ingot",    outQty: 1, reqProf: 0,     labor: 8,  sec: 3.0, xp: 50,  station: "Smelter", mats: [{ id: "iron_ore", qty: 3 }] },
        { id: "mw_copper",  prof: "metalwork", group: "Ingots",     name: "Copper Ingot",      outId: "copper_ingot",  outQty: 1, reqProf: 5000,  labor: 12, sec: 3.5, xp: 85,  station: "Smelter", mats: [{ id: "copper_ore", qty: 3 }] },
        { id: "mw_silver",  prof: "metalwork", group: "Ingots",     name: "Silver Ingot",      outId: "silver_ingot",  outQty: 1, reqProf: 15000, labor: 18, sec: 4.0, xp: 130, station: "Smelter", mats: [{ id: "silver_ore", qty: 3 }] },
        { id: "mw_gold",    prof: "metalwork", group: "Ingots",     name: "Gold Ingot",        outId: "gold_ingot",    outQty: 1, reqProf: 35000, labor: 26, sec: 4.8, xp: 200, station: "Smelter", mats: [{ id: "gold_ore", qty: 3 }] },
        { id: "mw_archeum", prof: "metalwork", group: "Ingots",     name: "Archeum Ingot",     outId: "archeum_ingot", outQty: 1, reqProf: 65000, labor: 38, sec: 5.5, xp: 300, station: "Smelter", mats: [{ id: "archeum_ore", qty: 3 }, { id: "sunlight_dust", qty: 1 }] },
        { id: "mw_hook",    prof: "metalwork", group: "Components", name: "Fishing Hook",      outId: "fishing_hook",  outQty: 1, reqProf: 0,     labor: 10, sec: 3.2, xp: 60,  station: "Anvil",   mats: [{ id: "iron_ingot", qty: 2 }], nextIds: ["hc_rod_basic", "hc_rod_novice"] },
        { id: "mw_reel",    prof: "metalwork", group: "Components", name: "Sturdy Steel Reel", outId: "steel_reel",    outQty: 1, reqProf: 15000, labor: 24, sec: 4.5, xp: 165, station: "Anvil",   mats: [{ id: "copper_ingot", qty: 2 }, { id: "silver_ingot", qty: 2 }], nextIds: ["hc_rod_veteran", "hc_rod_expert"] },
        { id: "mw_core",    prof: "metalwork", group: "Components", name: "Ayanad Metal Core", outId: "ayanad_core",   outQty: 1, reqProf: 75000, labor: 55, sec: 6.5, xp: 380, station: "Anvil",   mats: [{ id: "anya", qty: 5 }, { id: "archeum_ingot", qty: 2 }, { id: "opaque_polish", qty: 1 }] },

        // ---- CARPENTRY ----
        { id: "cp_lumber",  prof: "carpentry", group: "Wood",       name: "Lumber",                 outId: "lumber",      outQty: 1, reqProf: 0,     labor: 8,  sec: 3.0, xp: 50,  station: "Sawmill",           mats: [{ id: "logs", qty: 3 }] },
        { id: "cp_fine",    prof: "carpentry", group: "Wood",       name: "Fine Lumber",            outId: "fine_lumber", outQty: 1, reqProf: 12000, labor: 20, sec: 4.2, xp: 135, station: "Sawmill",           mats: [{ id: "hardwood", qty: 3 }, { id: "seed_oil", qty: 1 }] },
        { id: "cp_shaft",   prof: "carpentry", group: "Rod Parts",  name: "Wooden Rod Shaft",       outId: "rod_shaft",   outQty: 1, reqProf: 0,     labor: 12, sec: 3.4, xp: 65,  station: "Carpentry Workbench",mats: [{ id: "lumber", qty: 2 }], nextIds: ["hc_rod_novice", "hc_rod_veteran"] },
        { id: "cp_bamboo",  prof: "carpentry", group: "Rod Parts",  name: "Flexible Bamboo Pole",   outId: "bamboo_pole", outQty: 1, reqProf: 25000, labor: 30, sec: 5.0, xp: 195, station: "Carpentry Workbench",mats: [{ id: "fine_lumber", qty: 2 }, { id: "polished_oil", qty: 1 }], nextIds: ["hc_rod_expert", "hc_rod_master"] },
        { id: "cp_ts_shaft",prof: "carpentry", group: "Rod Parts",  name: "Thunderstruck Rod Shaft",outId: "ts_shaft",    outQty: 1, reqProf: 80000, labor: 65, sec: 7.5, xp: 450, station: "Carpentry Workbench",mats: [{ id: "thunder", qty: 1 }, { id: "fine_lumber", qty: 4 }, { id: "glossy_oil", qty: 2 }], nextIds: ["hc_rod_ultimate"] },

        // ---- TAILORING ----
        { id: "tl_fabric",  prof: "tailoring", group: "Cloth",      name: "Fabric",               outId: "fabric",       outQty: 1, reqProf: 0,     labor: 8,  sec: 3.0, xp: 50,  station: "Loom", mats: [{ id: "cotton", qty: 3 }] },
        { id: "tl_line",    prof: "tailoring", group: "Cordage",    name: "Braided Fishing Line", outId: "fishing_line", outQty: 1, reqProf: 5000,  labor: 14, sec: 3.8, xp: 95,  station: "Loom", mats: [{ id: "fabric", qty: 2 }, { id: "pine_sap", qty: 1 }], nextIds: ["hc_rod_novice", "hc_rod_expert"] },
        { id: "tl_cord",    prof: "tailoring", group: "Cordage",    name: "Reinforced Silk Cord", outId: "silk_cord",    outQty: 1, reqProf: 35000, labor: 28, sec: 4.8, xp: 205, station: "Loom", mats: [{ id: "fabric", qty: 4 }, { id: "polished_oil", qty: 1 }], nextIds: ["hc_rod_master", "hc_rod_ultimate"] },

        // ---- ALCHEMY ----
        { id: "al_seed_oil", prof: "alchemy", group: "Oils & Polishes", name: "Small Seed Oil",     outId: "seed_oil",      outQty: 1, reqProf: 0,     labor: 14, sec: 3.8, xp: 75,  station: "Alchemist's Table", mats: [{ id: "grain", qty: 4 }, { id: "herb", qty: 2 }] },
        { id: "al_polished", prof: "alchemy", group: "Oils & Polishes", name: "Polished Oil",       outId: "polished_oil",  outQty: 1, reqProf: 15000, labor: 24, sec: 4.6, xp: 155, station: "Alchemist's Table", mats: [{ id: "rare_herb", qty: 3 }, { id: "raw_carp", qty: 2 }, { id: "copper_ingot", qty: 1 }] },
        { id: "al_opaque",   prof: "alchemy", group: "Oils & Polishes", name: "Opaque Polish",      outId: "opaque_polish", outQty: 1, reqProf: 40000, labor: 36, sec: 5.5, xp: 245, station: "Alchemist's Table", mats: [{ id: "seed_oil", qty: 2 }, { id: "silver_ingot", qty: 2 }, { id: "raw_sturgeon", qty: 2 }] },
        { id: "al_glossy",   prof: "alchemy", group: "Oils & Polishes", name: "Vicious Glossy Oil", outId: "glossy_oil",    outQty: 1, reqProf: 75000, labor: 55, sec: 6.8, xp: 390, station: "Alchemist's Table", mats: [{ id: "opaque_polish", qty: 2 }, { id: "royal_seed", qty: 1 }, { id: "gold_ingot", qty: 2 }] },
        { id: "al_scroll",   prof: "alchemy", group: "Scrolls",         name: "Regrade Scroll",     outId: "scroll",        outQty: 1, reqProf: 20000, labor: 30, sec: 5.0, xp: 185, station: "Printing Press",    mats: [{ id: "sunlight_dust", qty: 2 }, { id: "polished_oil", qty: 1 }, { id: "fabric", qty: 1 }] },

        // ---- HANDICRAFTS (THE MASTER HUB — Fishing Rods & Tools!) ----
        { id: "hc_rod_basic",    prof: "handicrafts", group: "Fishing Rods",    name: "Basic Fishing Rod",              outId: "rod_basic",    outQty: 1, reqProf: 0,      labor: 25,  sec: 4.5, xp: 110, station: "Handicraft Kiln", mats: [{ id: "lumber", qty: 2 }, { id: "fishing_hook", qty: 1 }], nextIds: ["hc_rod_novice"] },
        { id: "hc_rod_novice",   prof: "handicrafts", group: "Fishing Rods",    name: "Novice's Flexible Fishing Rod",  outId: "rod_novice",   outQty: 1, reqProf: 5000,   labor: 45,  sec: 5.5, xp: 220, station: "Handicraft Kiln", mats: [{ id: "rod_basic", qty: 1 }, { id: "rod_shaft", qty: 1 }, { id: "fishing_hook", qty: 1 }, { id: "fishing_line", qty: 1 }], nextIds: ["hc_rod_veteran"] },
        { id: "hc_rod_veteran",  prof: "handicrafts", group: "Fishing Rods",    name: "Veteran's Flexible Fishing Rod", outId: "rod_veteran",  outQty: 1, reqProf: 18000,  labor: 65,  sec: 6.2, xp: 340, station: "Handicraft Kiln", mats: [{ id: "rod_novice", qty: 1 }, { id: "rod_shaft", qty: 1 }, { id: "steel_reel", qty: 1 }, { id: "seed_oil", qty: 1 }], nextIds: ["hc_rod_expert"] },
        { id: "hc_rod_expert",   prof: "handicrafts", group: "Fishing Rods",    name: "Expert's Flexible Fishing Rod",  outId: "rod_expert",   outQty: 1, reqProf: 40000,  labor: 85,  sec: 6.8, xp: 480, station: "Handicraft Kiln", mats: [{ id: "rod_veteran", qty: 1 }, { id: "bamboo_pole", qty: 1 }, { id: "steel_reel", qty: 1 }, { id: "polished_oil", qty: 1 }, { id: "fishing_line", qty: 2 }], nextIds: ["hc_rod_master"] },
        { id: "hc_rod_master",   prof: "handicrafts", group: "Fishing Rods",    name: "Master's Flexible Fishing Rod",  outId: "rod_master",   outQty: 1, reqProf: 75000,  labor: 100, sec: 7.0, xp: 650, station: "Handicraft Kiln", mats: [{ id: "rod_expert", qty: 1 }, { id: "bamboo_pole", qty: 1 }, { id: "opaque_polish", qty: 1 }, { id: "silk_cord", qty: 1 }, { id: "gold_ingot", qty: 2 }], nextIds: ["hc_rod_ultimate"] },
        { id: "hc_rod_ultimate", prof: "handicrafts", group: "Fishing Rods",    name: "Ultimate Fishing Rod",           outId: "rod_ultimate", outQty: 1, reqProf: 120000, labor: 140, sec: 8.5, xp: 950, station: "Handicraft Kiln", mats: [{ id: "rod_master", qty: 1 }, { id: "ts_shaft", qty: 1 }, { id: "glossy_oil", qty: 1 }, { id: "silk_cord", qty: 2 }, { id: "archeum_ingot", qty: 2 }] },
        { id: "hc_pick_1",       prof: "handicrafts", group: "Gathering Tools", name: "Apprentice Pickaxe (-15% Mine)", outId: "pickaxe_1",    outQty: 1, reqProf: 0,      labor: 30,  sec: 4.5, xp: 140, station: "Handicraft Kiln", mats: [{ id: "iron_ingot", qty: 3 }, { id: "lumber", qty: 2 }], nextIds: ["hc_pick_2"] },
        { id: "hc_pick_2",       prof: "handicrafts", group: "Gathering Tools", name: "Dawnsdrop Pickaxe (-30% Mine)",  outId: "pickaxe_2",    outQty: 1, reqProf: 45000,  labor: 70,  sec: 6.5, xp: 420, station: "Handicraft Kiln", mats: [{ id: "pickaxe_1", qty: 1 }, { id: "gold_ingot", qty: 3 }, { id: "opaque_polish", qty: 1 }] },
        { id: "hc_axe_1",        prof: "handicrafts", group: "Gathering Tools", name: "Apprentice Logging Axe (-15%)",  outId: "axe_1",        outQty: 1, reqProf: 0,      labor: 30,  sec: 4.5, xp: 140, station: "Handicraft Kiln", mats: [{ id: "iron_ingot", qty: 3 }, { id: "lumber", qty: 2 }], nextIds: ["hc_axe_2"] },
        { id: "hc_axe_2",        prof: "handicrafts", group: "Gathering Tools", name: "Master's Logging Axe (-30%)",    outId: "axe_2",        outQty: 1, reqProf: 45000,  labor: 70,  sec: 6.5, xp: 420, station: "Handicraft Kiln", mats: [{ id: "axe_1", qty: 1 }, { id: "gold_ingot", qty: 3 }, { id: "opaque_polish", qty: 1 }] },
        { id: "hc_fork_1",       prof: "handicrafts", group: "Gathering Tools", name: "Apprentice Pitchfork (-15% Farm)",outId: "pitchfork_1", outQty: 1, reqProf: 0,      labor: 30,  sec: 4.5, xp: 140, station: "Handicraft Kiln", mats: [{ id: "iron_ingot", qty: 3 }, { id: "lumber", qty: 2 }], nextIds: ["hc_fork_2"] },
        { id: "hc_fork_2",       prof: "handicrafts", group: "Gathering Tools", name: "Dawnsdrop Pitchfork (-30% Farm)", outId: "pitchfork_2", outQty: 1, reqProf: 45000,  labor: 70,  sec: 6.5, xp: 420, station: "Handicraft Kiln", mats: [{ id: "pitchfork_1", qty: 1 }, { id: "gold_ingot", qty: 3 }, { id: "opaque_polish", qty: 1 }] },

        // ---- COOKING ----
        { id: "ck_carp",     prof: "cooking", group: "Combat Food", name: "Carp Stew (+120 HP)",        outId: "food_carp",     outQty: 2, reqProf: 0,     labor: 6,  sec: 3.0, xp: 50,  station: "Cooking Pot", mats: [{ id: "raw_carp", qty: 1 }, { id: "grain", qty: 1 }] },
        { id: "ck_sturgeon", prof: "cooking", group: "Combat Food", name: "Grilled Sturgeon (+260 HP)", outId: "food_sturgeon", outQty: 2, reqProf: 8000,  labor: 10, sec: 3.6, xp: 95,  station: "Cooking Pot", mats: [{ id: "raw_sturgeon", qty: 1 }, { id: "herb", qty: 1 }] },
        { id: "ck_sailfish", prof: "cooking", group: "Combat Food", name: "Sailfish Steak (+480 HP)",   outId: "food_sailfish", outQty: 2, reqProf: 20000, labor: 14, sec: 4.2, xp: 150, station: "Cooking Pot", mats: [{ id: "raw_sailfish", qty: 1 }, { id: "rare_herb", qty: 1 }] },
        { id: "ck_marlin",   prof: "cooking", group: "Combat Food", name: "Marlin Feast (+850 HP)",     outId: "food_marlin",   outQty: 2, reqProf: 45000, labor: 18, sec: 4.8, xp: 220, station: "Cooking Pot", mats: [{ id: "raw_marlin", qty: 1 }, { id: "rare_herb", qty: 2 }] },
        { id: "ck_sunfish",  prof: "cooking", group: "Combat Food", name: "Sunfish Banquet (+1600 HP)", outId: "food_sunfish",  outQty: 2, reqProf: 80000, labor: 24, sec: 5.5, xp: 320, station: "Cooking Pot", mats: [{ id: "raw_sunfish", qty: 1 }, { id: "royal_seed", qty: 1 }] },

        // ---- COMMERCE (Authentic ArcheAge Land -> Trade Packs!) ----
        { id: "tr_solis",  prof: "commerce", group: "Inland",   name: "Solis Dried Flower Pack",    outId: null, reqProf: 0,     labor: 48,  sec: 8.0,  xp: 105, goldMin: 30,  goldMax: 42,  gilda: 0, station: "Specialty Workbench", mats: [{ id: "dried_flowers", qty: 10 }, { id: "lumber", qty: 1 }] },
        { id: "tr_rook",   prof: "commerce", group: "Inland",   name: "Mahadevi Saffron Pack",      outId: null, reqProf: 15000, labor: 72,  sec: 10.0, xp: 180, goldMin: 60,  goldMax: 82,  gilda: 1, station: "Specialty Workbench", mats: [{ id: "saffron", qty: 10 }, { id: "fabric", qty: 2 }] },
        { id: "tr_sea",    prof: "commerce", group: "Overseas", name: "Two Crowns Overseas Pack",   outId: null, reqProf: 40000, labor: 95,  sec: 12.0, xp: 270, goldMin: 95,  goldMax: 130, gilda: 3, station: "Merchant Schooner",   mats: [{ id: "dried_flowers", qty: 10 }, { id: "fine_lumber", qty: 1 }, { id: "polished_oil", qty: 1 }] },
        { id: "tr_freed",  prof: "commerce", group: "Overseas", name: "Aged Cheese Larder Run",     outId: null, reqProf: 70000, labor: 120, sec: 14.0, xp: 390, goldMin: 200, goldMax: 270, gilda: 8, station: "Merchant Schooner",   mats: [{ id: "aged_cheese", qty: 1 }, { id: "silk_cord", qty: 1 }] },

        // ---- LARCENY ----
        { id: "lr_jester", prof: "larceny", group: "Coinpurses", name: "Jester's Coinpurse",    outId: null, reqProf: 0,     labor: 20, sec: 3.5, xp: 60,  goldMin: 4,  goldMax: 7,  station: "Open Bag", rareMat: "sunlight_dust", rareChance: 0.16, scrollChance: 0.015, gemChance: 0.012 },
        { id: "lr_prince", prof: "larceny", group: "Crates",     name: "Prince's Crate",        outId: null, reqProf: 22000, labor: 45, sec: 5.0, xp: 145, goldMin: 13, goldMax: 20, station: "Open Bag", rareMat: "sunlight_dust", rareChance: 0.28, scrollChance: 0.030, gemChance: 0.025 },
        { id: "lr_queen",  prof: "larceny", group: "Crates",     name: "Queen's Crate (Aegis)", outId: null, reqProf: 65000, labor: 72, sec: 6.4, xp: 250, goldMin: 28, goldMax: 42, station: "Open Bag", rareMat: "sunlight_dust", rareChance: 0.42, scrollChance: 0.055, gemChance: 0.045 },
    ],

    BOSSES: [
        { id: "outlaws",   icon: "icons/weapon.png", name: "Outlaw Camp (Mob)",   reqGS: 0,     hp: 420,   atk: 20,  goldMin: 1.8, goldMax: 3.2,  honor: 8,   gilda: 0, dropScroll: 0.015, dropTemper: 0.015 },
        { id: "serpentis", icon: "icons/boss.png",   name: "Serpentis (Dungeon)", reqGS: 1200,  hp: 1300,  atk: 48,  goldMin: 4.5, goldMax: 8.5,  honor: 20,  gilda: 0, dropScroll: 0.025, dropTemper: 0.028 },
        { id: "hanure",    icon: "icons/boss.png",   name: "Hanure the Hunter",   reqGS: 2200,  hp: 2900,  atk: 85,  goldMin: 10,  goldMax: 18,   honor: 40,  gilda: 1, dropScroll: 0.038, dropTemper: 0.042, relicName: "Hanure's Fang",     relicBonus: "+15% Prof XP",       relicChance: 0.0030 },
        { id: "morpheus",  icon: "icons/boss.png",   name: "Captain Morpheus",    reqGS: 4000,  hp: 6400,  atk: 155, goldMin: 21,  goldMax: 35,   honor: 75,  gilda: 1, dropScroll: 0.052, dropTemper: 0.058, relicName: "Searing Oath",      relicBonus: "1.10x Regrade Rate", relicChance: 0.0025 },
        { id: "nazar",     icon: "icons/boss.png",   name: "Nazar (Abyssal)",     reqGS: 6500,  hp: 13000, atk: 250, goldMin: 40,  goldMax: 64,   honor: 130, gilda: 2, dropScroll: 0.070, dropTemper: 0.078, relicName: "Nazar's Crown",     relicBonus: "+20% Labor Regen",   relicChance: 0.0020 },
        { id: "kraken",    icon: "icons/boss.png",   name: "Kraken",              reqGS: 9500,  hp: 25000, atk: 400, goldMin: 72,  goldMax: 118,  honor: 220, gilda: 3, dropScroll: 0.095, dropTemper: 0.105, relicName: "Kraken's Scepter",  relicBonus: "+25% Combat DPS",    relicChance: 0.0016 },
        { id: "reddragon", icon: "icons/boss.png",   name: "Red Dragon",          reqGS: 13500, hp: 45000, atk: 620, goldMin: 125, goldMax: 205,  honor: 350, gilda: 5, dropScroll: 0.120, dropTemper: 0.130, relicName: "Red Dragon Glider", relicBonus: "+30% Commerce",      relicChance: 0.0014 },
        { id: "leviathan", icon: "icons/boss.png",   name: "Leviathan",           reqGS: 18500, hp: 78000, atk: 950, goldMin: 210, goldMax: 350,  honor: 540, gilda: 8, dropScroll: 0.150, dropTemper: 0.160, relicName: "Enoan Galleon",     relicBonus: "+40% Fishing Gold",  relicChance: 0.0012 },
        { id: "kyrios",    icon: "icons/boss.png",   name: "FINAL BOSS: Kyrios, God of Destruction", reqGS: 0, reqMaxGear: true, hp: 420000, atk: 2200, goldMin: 650, goldMax: 1050, honor: 1200, gilda: 25, dropScroll: 0.25, dropTemper: 0.25, relicName: "Crown of Kyrios", relicBonus: "+50% DPS, Gold & Honor", relicChance: 1.00 },
    ],

    EVENTS: [
        { id: "war_auroria",    name: "Auroria At War (+50% Combat & Larceny Gold)", dur: 90, tab: "combat" },
        { id: "sunfish_frenzy", name: "Sunfish Frenzy (2x Fishing Gold & Fish!)",    dur: 90, tab: "folio", prof: "fishing" },
        { id: "regrade_event",  name: "Regrade Festival (+20% Regrade Rate!)",       dur: 90, tab: "forge" },
        { id: "trade_boom",     name: "Trade Boom (+40% Commerce Gold!)",            dur: 90, tab: "folio", prof: "commerce" },
        { id: "crimson_rift",   name: "Crimson Rift Raid (2x Combat Honor & Drops!)",dur: 90, tab: "combat" },
        { id: "abyssal_attack", name: "Abyssal Attack (2x Gilda from Bosses & Packs!)", dur: 90, tab: "combat" },
    ],

    QUESTS: [
        { id: "ch1",  name: "Ch.1: Mine 15 Iron Ore (Mining)",                     check: "iron_mined", target: 15,   rewardGold: 45,   rewardItem: "logs",         rewardQty: 12 },
        { id: "ch2",  name: "Ch.2: Smelt 5 Iron Ingots (Metalwork)",               check: "ingots",     target: 5,    rewardGold: 65,   rewardItem: "cotton",       rewardQty: 12 },
        { id: "ch3",  name: "Ch.3: Craft Novice's Fishing Rod (Handicrafts!)",     check: "rod_novice", target: 1,    rewardGold: 150,  rewardItem: "scroll",       rewardQty: 2 },
        { id: "ch4",  name: "Ch.4: Cook 6 Combat Food (Cooking)",                  check: "cooked",     target: 6,    rewardGold: 120,  rewardItem: "temper",       rewardQty: 2 },
        { id: "ch5",  name: "Ch.5: Craft 1 Illustrious Gear Piece (Forge)",        check: "maxTier",    target: 2,    rewardGold: 220,  rewardItem: "yellow_charm", rewardQty: 2 },
        { id: "ch6",  name: "Ch.6: Win 10 Combat Fights (Auto-Eat!)",              check: "bosses",     target: 10,   rewardGold: 380,  rewardItem: "lunagem",      rewardQty: 2 },
        { id: "ch7",  name: "Ch.7: Craft Veteran's Fishing Rod (Handicrafts!)",    check: "rod_vet",    target: 1,    rewardGold: 550,  rewardItem: "anchor",       rewardQty: 1 },
        { id: "ch8",  name: "Ch.8: Regrade 1 Slot to [Celestial] (Forge)",         check: "maxGrade",   target: 6,    rewardGold: 950,  rewardItem: "lunagem_t2",   rewardQty: 2 },
        { id: "ch9",  name: "Ch.9: Craft Master's Fishing Rod (Handicrafts!)",     check: "rod_master", target: 1,    rewardGold: 2400, rewardItem: "red_charm",    rewardQty: 2 },
        { id: "ch10", name: "Ch.10: Forge [Mythic] or Claim 3 Boss Relics!",       check: "endgame",    target: 1,    rewardGold: 9000, rewardItem: "thunder",      rewardQty: 2 },
    ],

    SHOP_ITEMS: [
        { id: "workers_comp", name: "Worker's Comp (+1k LP)", costGold: 450,  costGilda: 0,  costHonor: 0    },
        { id: "scroll",       name: "Regrade Scroll",         costGold: 150,  costGilda: 0,  costHonor: 0    },
        { id: "yellow_charm", name: "Yellow Charm (1.5x)",    costGold: 450,  costGilda: 0,  costHonor: 0    },
        { id: "red_charm",    name: "Red Charm (2.0x)",       costGold: 1600, costGilda: 2,  costHonor: 0    },
        { id: "anchor",       name: "Anchor Emblem (NoBrk)",  costGold: 2800, costGilda: 8,  costHonor: 0    },
        { id: "temper",       name: "Solar/Lunar Temper",     costGold: 280,  costGilda: 0,  costHonor: 0    },
        { id: "lunagem",      name: "T1 Clear Gem (+45 GS)",  costGold: 0,    costGilda: 0,  costHonor: 350  },
        { id: "lunagem_t2",   name: "T2 Vivid Gem (+80 GS)",  costGold: 0,    costGilda: 0,  costHonor: 1200 },
        { id: "lunagem_t3",   name: "T3 Lucid Gem (+125 GS)", costGold: 0,    costGilda: 0,  costHonor: 3500 },
    ],

    // Real-Time Land Ownership & Crop Plots (grows offline via Date.now()!)
    LAND_TIERS: [
        null,
        { tier: 1, name: "8x8 Scarecrow Garden",     plots: 2,  costGold: 0,     costGilda: 0,  desc: "Starter garden plot (2 real-time slots)." },
        { tier: 2, name: "16x16 Scarecrow Farm",     plots: 6,  costGold: 900,   costGilda: 5,  desc: "6 total plots + unlocks Aged Cheese Larders!" },
        { tier: 3, name: "24x24 Gazebo Farm",        plots: 12, costGold: 4500,  costGilda: 20, desc: "12 total plots for large-scale Pack & Tree farming." },
        { tier: 4, name: "28x28 Upgraded Farmhouse", plots: 18, costGold: 18000, costGilda: 60, desc: "Max 18 plots! Full ArcheAge estate." },
    ],

    LAND_CROPS: [
        { id: "crop_azalea",  name: "Azalea",             icon: "icons/azalea.png",        sec: 900,   costGold: 2,  reqLand: 1, outId: "azalea",      outMin: 10, outMax: 14, prof: "farming", profXp: 25,  desc: "15m real time → Process into Dried Flowers for Trade Packs!" },
        { id: "crop_saffron", name: "Saffron",            icon: "icons/saffron.png",       sec: 2700,  costGold: 6,  reqLand: 1, outId: "saffron",     outMin: 10, outMax: 14, prof: "farming", profXp: 55,  desc: "45m real time → Used in Mahadevi Saffron Trade Packs!" },
        { id: "crop_cedar",   name: "Cedar Sapling",      icon: "icons/cedar_sapling.png", sec: 3600,  costGold: 8,  reqLand: 1, outId: "hardwood",    outMin: 12, outMax: 18, prof: "logging", profXp: 75,  tsChance: 0.055, desc: "1h real time → Hardwood + 5.5% Thunderstruck Tree chance!" },
        { id: "crop_pine",    name: "Pine Sapling",       icon: "icons/pine_sapling.png",  sec: 7200,  costGold: 15, reqLand: 1, outId: "hardwood",    outMin: 16, outMax: 24, bonusOut: { id: "pine_sap", qty: 6 }, prof: "logging", profXp: 130, tsChance: 0.11, desc: "2h real time → Hardwood + Pine Sap + 11% Thunderstruck chance!" },
        { id: "crop_larder",  name: "Aged Cheese Larder", icon: "icons/larder.png",        sec: 10800, costGold: 35, reqLand: 2, inMat: { id: "grain", qty: 4 }, outId: "aged_cheese", outMin: 1, outMax: 1, prof: "farming", profXp: 200, desc: "3h real time (Req 16x16+) → Aged Cheese for 180-240g + 8 Gilda Pack!" },
    ],

    UPGRADES: [
        { id: "patron",       name: "Patron & Bed",      icon: "icons/workers_comp.png",  max: 10, base: 600,  mul: 2.15, perk: "+500 Max LP & +0.35 LP/sec per level" },
        { id: "fishing_boat", name: "Fishing Boat",      icon: "icons/prof_fishing.png",  max: 8,  base: 1800, mul: 2.20, perk: "-7% Fishing Time & +10% Fishing Gold per level" },
        { id: "hauler",       name: "Freighter Hauler",  icon: "icons/prof_commerce.png", max: 8,  base: 2200, mul: 2.20, perk: "-7% Commerce Time & +15% Commerce Gold per level" },
        { id: "dawndrop",     name: "Dawnsdrop Gear",    icon: "icons/prof_handicrafts.png", max: 8, base: 1200, mul: 2.15, perk: "-6% Craft/Gather Time & +12% Prof XP per level" },
    ],

    // Character Creation Starting Proficiency Kits
    STARTER_KITS: [
        {
            id: "fishing",
            name: "Angler",
            prof: "fishing",
            icon: "icons/rod_basic.png",
            tagline: "Start with a Basic Fishing Rod & +500 Fishing",
            perks: ["Basic Fishing Rod", "+500 Fishing", "5x Raw Carp & 4x Carp Stew"],
            profXp: 500,
            goldBonus: 0,
            items: { rod_basic: 1, raw_carp: 5, food_carp: 4 },
            startTab: "folio",
        },
        {
            id: "mining",
            name: "Miner",
            prof: "mining",
            icon: "icons/pickaxe_1.png",
            tagline: "Start with Apprentice Pickaxe (-15% time) & +500 Mining",
            perks: ["Apprentice Pickaxe (-15%)", "+500 Mining", "15x Iron Ore & 5x Iron Ingot"],
            profXp: 500,
            goldBonus: 0,
            items: { pickaxe_1: 1, iron_ore: 15, iron_ingot: 5 },
            startTab: "folio",
        },
        {
            id: "logging",
            name: "Lumberjack",
            prof: "logging",
            icon: "icons/axe_1.png",
            tagline: "Start with Apprentice Logging Axe (-15% time) & +500 Logging",
            perks: ["Apprentice Logging Axe (-15%)", "+500 Logging", "15x Logs & 5x Lumber"],
            profXp: 500,
            goldBonus: 0,
            items: { axe_1: 1, log: 15, lumber: 5 },
            startTab: "folio",
        },
        {
            id: "farming",
            name: "Homesteader",
            prof: "farming",
            icon: "icons/scarecrow.png",
            tagline: "Start with +500 Farming, Crops & +60g for Land Seeds",
            perks: ["+500 Farming", "+60g Seed Fund", "10x Azalea, 10x Cotton & 10x Grain"],
            profXp: 500,
            goldBonus: 60,
            items: { azalea: 10, cotton: 10, grain: 10 },
            startTab: "land",
        },
    ],

    // Blue Salt Brotherhood Dailies (3 picked per UTC day)
    DAILY_POOL: [
        { id: "d_crafts",   name: "Blue Salt Artisan: Complete 20 Skill Actions",  stat: "actions",  target: 20, rewardGold: 120, rewardGilda: 2, rewardHonor: 150, rewardItem: "workers_comp", rewardQty: 1 },
        { id: "d_bosses",   name: "Crimson Watch: Defeat 12 Combat Enemies",       stat: "bosses",   target: 12, rewardGold: 150, rewardGilda: 2, rewardHonor: 300, rewardItem: "scroll",       rewardQty: 2 },
        { id: "d_harvest",  name: "Scarecrow Steward: Harvest 4 Land Plots",       stat: "harvests", target: 4,  rewardGold: 180, rewardGilda: 3, rewardHonor: 120, rewardItem: "workers_comp", rewardQty: 1 },
        { id: "d_packs",    name: "Trade Runner: Deliver 2 Trade Packs",           stat: "packs",    target: 2,  rewardGold: 200, rewardGilda: 3, rewardHonor: 150, rewardItem: "yellow_charm", rewardQty: 1 },
        { id: "d_regrades", name: "Forge Master: Attempt 5 Regrades or Tempers",   stat: "forges",   target: 5,  rewardGold: 140, rewardGilda: 2, rewardHonor: 200, rewardItem: "temper",       rewardQty: 2 },
    ],

    // Unlockable Equipable Titles with Passive Buffs (shown on Character Sheet & Global Leaderboard)
    TITLES: [
        { id: "",              name: "None",           bonus: "No title buff",                    reqText: "Default",                               check: () => true },
        { id: "Adventurer",    name: "Adventurer",     bonus: "+5% Prof XP",                      profMul: 1.05, reqText: "Reach Character Lv.10",                  check: (s) => (s.level || 1) >= 10 },
        { id: "Land Baron",    name: "Land Baron",     bonus: "+8% All Gold",                     goldMul: 1.08, reqText: "Own a 16x16 Scarecrow Farm or larger",   check: (s) => ((s.land && s.land.tier) || 1) >= 2 },
        { id: "Master Angler", name: "Master Angler",  bonus: "+10% Fishing Gold & +5% Prof XP",  fishGoldMul: 1.10, profMul: 1.05, reqText: "Reach 50,000 Fishing Proficiency", check: (s) => ((s.prof && s.prof.fishing) || 0) >= 50000 },
        { id: "Thunderstruck", name: "Thunderstruck",  bonus: "+8% Rare Drops",                   dropMul: 1.08, reqText: "Own a Thunderstruck Tree",               check: (s) => ((s.items && s.items.thunder) || 0) >= 1 },
        { id: "Relic Hunter",  name: "Relic Hunter",   bonus: "+8% Combat DPS & +8% Honor",       dpsMul: 1.08, honorMul: 1.08, reqText: "Collect 3+ World Boss Relics", check: (s) => Object.values(s.relics || {}).filter(Boolean).length >= 3 },
        { id: "Mythic Forger", name: "Mythic Forger",  bonus: "+10% Combat DPS & +5% Regrade",    dpsMul: 1.10, luckMul: 1.05, reqText: "Forge any [Mythic] Gear Slot", check: (s) => Object.values(s.gear || {}).some((g) => (g.grade || 0) >= 10) },
        { id: "Erenor Artisan",name: "Erenor Artisan", bonus: "+10% All Gold & +10% Labor Regen", goldMul: 1.10, lpMul: 1.10, reqText: "Craft any [Erenor] Tier 7 Gear Slot", check: (s) => Object.values(s.gear || {}).some((g) => (g.tier || 1) >= 7) },
        { id: "Kyrios Legend", name: "Kyrios Legend",  bonus: "+12% All Gold & +10% Prof XP",     goldMul: 1.12, profMul: 1.10, reqText: "Complete at least 1 Fresh Start", check: (s) => (s.prestige || 0) >= 1 },
        { id: "Godslayer",     name: "Godslayer",      bonus: "+15% DPS, Gold & Honor",           dpsMul: 1.15, goldMul: 1.15, honorMul: 1.15, reqText: "Defeat Final Boss: Kyrios", check: (s) => !!(s.relics && s.relics.kyrios) },
    ],
};
