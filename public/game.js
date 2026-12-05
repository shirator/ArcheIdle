// ArcheAge Idle Web v6.0 — SheoixAge Folio UI + Codependent Proficiencies + Offline PWA + Cloud DB
(() => {
    const D = window.AA_DATA;
    const Cloud = window.AA_CLOUD;
    const LEGACY_STORAGE_KEY = "aa_idle_web_v6_save";
    let booted = false;

    function getStorageKey(userObj) {
        const u = userObj !== undefined ? userObj : Cloud.getUser();
        return u && u.id ? `${LEGACY_STORAGE_KEY}_u_${u.id}` : `${LEGACY_STORAGE_KEY}_guest`;
    }

    const view = {
        tab: "profs", // "profs", "folio", "land", "bag", "char", "forge", "combat", "quests", "shop", "leaderboard"
        activeProf: "handicrafts",
        selectedRecipe: "hc_rod_novice",
        search: "",
        onlyCraftable: false,
        collapsed: {},
        repeatQty: 1,
        // Forge / Bag / Leaderboard
        selectedSlot: "weapon",
        forgeMode: "regrade",
        selectedCharm: "none",
        selectedGemTier: 1,
        useAnchor: false,
        bagFilter: "all",
        selectedBagItem: "workers_comp",
        selectedSeed: "crop_azalea",
        showSkillMgr: false,
        showTitleMgr: false,
        prestigeConfirm: false,
        resetConfirm: false,
        leaderboard: [],
        lbLoading: false,
        lbMsg: "",
        worldFeed: [],
        packDemand: { tr_solz: 130, tr_rook: 130, tr_sea: 130, tr_freed: 130 },
        lastNote: "Pick an activity from a proficiency page.",
        ccDraft: { name: "", classKey: "darkrunner", armorSet: "leather", kitId: "fishing" },
    };

    const ROD_ORDER = ["rod_basic", "rod_novice", "rod_veteran", "rod_expert", "rod_master", "rod_ultimate"];

    function defaultState() {
        const gear = {};
        D.GEAR_SLOTS.forEach((s) => { gear[s.key] = { tier: 1, grade: 1, temper: 0, gems: [], frost: 0, dur: 100 }; });
        const prof = {};
        D.PROFICIENCIES.forEach((p) => { prof[p.id] = 0; });
        return {
            playerName: "Adventurer",
            title: "",
            ownerDiscordId: null,
            characterCreated: false,
            starterKit: "fishing",
            level: 1,
            charXp: 0,
            gold: 40,
            gilda: 2,
            honor: 100,
            labor: 2500,
            armorSet: "leather",
            setPrefix: "flame",
            classKey: "darkrunner",
            classPicked: false,
            prestige: 0,
            relics: {},
            prof,
            mastery: {},
            toolDur: {},
            dailies: { day: "", prog: {}, claimed: {} },
            land: { tier: 1, plots: [null, null] },
            event: { id: null, remaining: 0, cooldown: 95 },
            equippedFood: "food_carp",
            combat: { hp: 350, enemyHp: 0, enemyMaxHp: 0, atkTimer: 0 },
            gear,
            upgrades: { patron: 0, fishing_boat: 0, hauler: 0, dawndrop: 0 },
            items: {
                workers_comp: 1,
                scroll: 3,
                yellow_charm: 1,
                temper: 2,
                lunagem: 1,
                food_carp: 4,
                grain: 4,
            },
            claimedQuests: {},
            stats: { iron_mined: 0, ingots: 0, cooked: 0, bosses: 0, totalGold: 0 },
            active: null, // { mode: "recipe", id, remaining: N } or { mode: "boss", id }
            queue: [],
            discovered: { items: {}, bosses: {}, tiers: { 1: true } },
            playTimeSec: 0,
            progress: 0,
            lastSavedAt: Date.now(),
        };
    }

    let state = defaultState();

    function mergeState(saved) {
        const def = defaultState();
        if (!saved || typeof saved !== "object") return def;
        const out = { ...def, ...saved };
        out.prof = { ...def.prof, ...(saved.prof || {}) };
        out.mastery = { ...(saved.mastery || {}) };
        out.toolDur = { ...(saved.toolDur || {}) };
        out.dailies = (saved.dailies && typeof saved.dailies === "object")
            ? { day: saved.dailies.day || "", prog: { ...(saved.dailies.prog || {}) }, claimed: { ...(saved.dailies.claimed || {}) } }
            : { day: "", prog: {}, claimed: {} };
        out.upgrades = { ...def.upgrades, ...(saved.upgrades || {}) };
        out.items = { ...(saved.items || {}) };
        out.stats = { ...def.stats, ...(saved.stats || {}) };
        out.relics = { ...(saved.relics || {}) };
        out.event = { ...def.event, ...(saved.event || {}) };
        out.combat = { ...def.combat, ...(saved.combat || {}) };
        if (!Array.isArray(out.combat.skillCds) || out.combat.skillCds.length !== 3) out.combat.skillCds = [0, 0, 0];
        out.claimedQuests = { ...(saved.claimedQuests || {}) };
        out.queue = Array.isArray(saved.queue) ? saved.queue.slice(0, 3) : [];
        const disc = (saved.discovered && typeof saved.discovered === "object") ? saved.discovered : {};
        out.discovered = {
            items: { ...(disc.items || {}) },
            bosses: { ...(disc.bosses || {}) },
            tiers: { 1: true, ...(disc.tiers || {}) },
        };
        Object.keys(out.items).forEach((k) => { if ((out.items[k] || 0) > 0) out.discovered.items[k] = true; });
        Object.keys(out.relics).forEach((b) => { if (out.relics[b]) out.discovered.bosses[b] = true; });
        if (saved.characterCreated === undefined) {
            out.characterCreated = Boolean(saved.level > 1 || saved.gold !== 40 || saved.classPicked);
        }
        // Ensure Land plots array matches owned land tier
        const lTier = Math.max(1, Math.min(4, Number(saved.land && saved.land.tier) || 1));
        const maxPlots = (D.LAND_TIERS[lTier] && D.LAND_TIERS[lTier].plots) || 2;
        const oldPlots = (saved.land && Array.isArray(saved.land.plots)) ? saved.land.plots : [];
        out.land = { tier: lTier, plots: Array.from({ length: maxPlots }, (_, i) => {
            const pl = oldPlots[i] || null;
            if (pl && !D.LAND_CROPS.some((c) => c.id === pl.cropId)) {
                out.items.cotton = (out.items.cotton || 0) + 14;
                return null;
            }
            return pl;
        }) };
        out.gear = {};
        D.GEAR_SLOTS.forEach((s) => {
            const g = (saved.gear && saved.gear[s.key]) || {};
            const tier = Number(g.tier) || 1;
            for (let t = 1; t <= tier; t++) out.discovered.tiers[t] = true;
            out.gear[s.key] = {
                tier,
                grade: Number(g.grade) || 1,
                temper: Number(g.temper) || 0,
                gems: Array.isArray(g.gems) ? g.gems : [],
                frost: Number(g.frost) || 0,
                dur: g.dur === undefined ? 100 : Math.max(0, Math.min(100, Number(g.dur) || 0)),
            };
        });
        return out;
    }

    function saveLocal() {
        const user = Cloud.getUser();
        if (user && user.id) state.ownerDiscordId = user.id;
        state.lastSavedAt = Date.now();
        try { localStorage.setItem(getStorageKey(user), JSON.stringify(state)); } catch (_) {}
    }

    function loadLocal(userObj) {
        try {
            const key = getStorageKey(userObj);
            let raw = localStorage.getItem(key);
            // One-time migration from legacy shared key ONLY if account-specific key doesn't exist yet
            if (!raw && (!userObj || !userObj.id)) {
                raw = localStorage.getItem(LEGACY_STORAGE_KEY);
            }
            state = raw ? mergeState(JSON.parse(raw)) : defaultState();
        } catch (_) { state = defaultState(); }
    }

    const logEntries = ["Welcome to ArcheAge Idle — Folio Edition!"];
    function notify(msg) {
        view.lastNote = msg;
        const el = document.getElementById("task-sub");
        if (el) el.textContent = msg;
        if (msg && msg !== logEntries[0]) {
            logEntries.unshift(msg);
            if (logEntries.length > 10) logEntries.pop();
            const sl = document.getElementById("side-log");
            if (sl) sl.innerHTML = logEntries.map((t) => `<div class="side-log-row">${t}</div>`).join("");
        }
    }

    // ---------- Helpers ----------
    const itemDef = (id) => D.ITEMS[id] || { name: id, icon: "icons/coinpurse.png", grade: 0, sell: 0, desc: "" };
    const gradeCol = (g) => (D.GRADES[g] && D.GRADES[g].color) || "#9ea6b3";
    const gearIcon = (slotKey, tier) => `icons/gear/${slotKey}_${Math.max(1, Math.min(7, Number(tier) || 1))}.png`;
    const gradeFrame = (g) => `icons/grades/g${Math.max(0, Math.min(10, Number(g) || 0))}.png`;
    const framedIc = (src, grade, size = 42, extra = "") =>
        `<span class="aa-ic" style="width:${size}px;height:${size}px"><img class="aa-ic-base" src="${src}" alt="" /><img class="aa-ic-grade" src="${gradeFrame(grade)}" alt="" />${extra}</span>`;
    const fmtNum = (n) => Math.floor(Number(n) || 0).toLocaleString("en-US");
    const fmtTimer = (sec) => {
        const s = Math.max(0, Math.ceil(sec));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const r = s % 60;
        if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
        if (m > 0) return `${m}m ${String(r).padStart(2, "0")}s`;
        return `${r}s`;
    };
    const fmtGold = (g) => {
        const v = Math.max(0, Number(g) || 0);
        const w = Math.floor(v);
        const s = Math.floor((v - w) * 100);
        return `${w.toLocaleString("en-US")}g ${String(s).padStart(2, "0")}s`;
    };
    const hasRelic = (id) => !!(state.relics && state.relics[id]);
    const countRelics = () => Object.values(state.relics || {}).filter(Boolean).length;
    const getEventDef = () => (state.event && state.event.id && state.event.remaining > 0 ? D.EVENTS.find((e) => e.id === state.event.id) : null);
    const isEvent = (id) => { const e = getEventDef(); return e && e.id === id; };
    const getMaxLabor = () => 5000 + (state.upgrades.patron || 0) * 500;
    const PREFIX_REFORGE_COST = 15000;
    const NEUTRAL_PREFIX = { name: "", bonus: "Unlocks at Epherium (T4+)", bossMul: 1, critAdd: 0, timeMul: 1, hpMul: 1, drAdd: 0, healMul: 1, honorMul: 1, dropMul: 1, profMul: 1, goldMul: 1, lpMul: 1 };
    const getPrefixBonus = () => (getHighestTier() >= 4 && state.prefixPicked && state.setPrefix && D.SET_PREFIXES && D.SET_PREFIXES[state.setPrefix]) ? D.SET_PREFIXES[state.setPrefix] : NEUTRAL_PREFIX;
    const gearDisplayName = (sl, tier) => {
        const tr = D.GEAR_TIERS[tier] || D.GEAR_TIERS[1];
        if ((tier || 1) >= 4 && state.prefixPicked && state.setPrefix && D.SET_PREFIXES && D.SET_PREFIXES[state.setPrefix]) {
            return `${tr.name} ${D.SET_PREFIXES[state.setPrefix].name} ${sl.label}`;
        }
        return `${tr.name} ${sl.label}`;
    };
    const getTitleBonus = () => {
        if (!state.title || !D.TITLES) return D.TITLES[0];
        const t = D.TITLES.find((x) => x.id === state.title);
        return (t && t.check(state)) ? t : D.TITLES[0];
    };
    const getLaborRegen = () => (1.50 + (state.upgrades.patron || 0) * 0.35) * (hasRelic("nazar") ? 1.2 : 1.0) * (getPrefixBonus().lpMul || 1.0) * (getTitleBonus().lpMul || 1.0);
    const getSetBonus = () => D.ARMOR_SETS[state.armorSet] || D.ARMOR_SETS.leather;
    const getClassBonus = () => D.CLASSES[state.classKey] || D.CLASSES.darkrunner;
    const getPrestigeGoldMul = () => 1 + (state.prestige || 0) * 0.30;
    const getPrestigeXpMul = () => 1 + (state.prestige || 0) * 0.25;
    const getPrestigeLuckMul = () => 1 + (state.prestige || 0) * 0.08;
    function fmtPlayTime(sec) {
        const s = Math.max(0, Math.floor(sec || 0));
        const d = Math.floor(s / 86400);
        const h = Math.floor((s % 86400) / 3600);
        const m = Math.floor((s % 3600) / 60);
        if (d > 0) return `${d}d ${h}h ${m}m`;
        if (h > 0) return `${h}h ${m}m`;
        return `${m}m`;
    }

    function markDiscovered(kind, id) {
        if (!id) return;
        if (!state.discovered) state.discovered = { items: {}, bosses: {}, tiers: { 1: true } };
        if (!state.discovered[kind]) state.discovered[kind] = {};
        state.discovered[kind][id] = true;
    }

    function getCompletionStats() {
        const disc = state.discovered || { items: {}, bosses: {}, tiers: { 1: true } };
        const totalItems = Object.keys(D.ITEMS).length;
        const discItems = Object.keys(D.ITEMS).filter((k) => (disc.items && disc.items[k]) || (state.items[k] || 0) > 0).length;
        const totalBosses = D.BOSSES.length;
        const discBosses = D.BOSSES.filter((b) => disc.bosses && disc.bosses[b.id]).length;
        const discTiers = [1, 2, 3, 4, 5, 6, 7].filter((t) => disc.tiers && disc.tiers[t]).length;
        const doneQ = Object.values(state.claimedQuests || {}).filter(Boolean).length;
        const relics = countRelics();
        const pct = Math.min(100, Math.round(
            (discItems / Math.max(1, totalItems)) * 35 +
            (discBosses / Math.max(1, totalBosses)) * 20 +
            (discTiers / 7) * 15 +
            (relics / 7) * 15 +
            (doneQ / Math.max(1, D.QUESTS.length)) * 15
        ));
        return { pct, discItems, totalItems, discBosses, totalBosses, discTiers, relics, doneQ };
    }

    function getCompletionBonuses() {
        const { pct } = getCompletionStats();
        let goldMul = 1, profMul = 1, dpsMul = 1, timeMul = 1, honorMul = 1;
        for (const m of (D.COMPLETION_MILESTONES || [])) {
            if (pct >= m.pct) {
                if (m.goldMul) goldMul *= m.goldMul;
                if (m.profMul) profMul *= m.profMul;
                if (m.dpsMul) dpsMul *= m.dpsMul;
                if (m.timeMul) timeMul *= m.timeMul;
                if (m.honorMul) honorMul *= m.honorMul;
            }
        }
        return { pct, goldMul, profMul, dpsMul, timeMul, honorMul };
    }

    function popNextQueue() {
        if (!Array.isArray(state.queue) || state.queue.length === 0) return false;
        while (state.queue.length > 0) {
            const nxt = state.queue.shift();
            if (nxt && nxt.mode === "recipe") {
                const rec = D.RECIPES.find((r) => r.id === nxt.id);
                if (rec && getMaxCraftable(rec) > 0) {
                    state.active = { mode: "recipe", id: rec.id, remaining: nxt.remaining || 10 };
                    state.progress = 0;
                    notify(`Queue started: ${rec.name} (${state.active.remaining}x)`);
                    return true;
                }
            }
        }
        return false;
    }

    function getProfRank(profId) {
        const val = state.prof[profId] || 0;
        let rank = D.PROF_RANKS[0];
        for (const r of D.PROF_RANKS) { if (val >= r.min) rank = r; }
        return rank;
    }

    const TOOL_REPAIR_MAT = {
        rod_basic: "lumber", pickaxe_1: "iron_ingot", axe_1: "iron_ingot", pitchfork_1: "iron_ingot", rod_novice: "iron_ingot",
        rod_veteran: "copper_ingot", pickaxe_2: "silver_ingot", axe_2: "silver_ingot", pitchfork_2: "silver_ingot",
        rod_expert: "silver_ingot", rod_master: "fine_lumber", rod_ultimate: "gold_ingot",
    };

    function getToolDur(id) {
        if (!id || !TOOL_REPAIR_MAT[id]) return 100;
        const v = state.toolDur && state.toolDur[id];
        return v === undefined ? 100 : Math.max(0, Math.min(100, Number(v) || 0));
    }

    function getActiveToolForProf(profId) {
        if (profId === "mining") return (state.items.pickaxe_2 || 0) > 0 ? "pickaxe_2" : (state.items.pickaxe_1 || 0) > 0 ? "pickaxe_1" : null;
        if (profId === "logging") return (state.items.axe_2 || 0) > 0 ? "axe_2" : (state.items.axe_1 || 0) > 0 ? "axe_1" : null;
        if (profId === "farming") return (state.items.pitchfork_2 || 0) > 0 ? "pitchfork_2" : (state.items.pitchfork_1 || 0) > 0 ? "pitchfork_1" : null;
        if (profId === "fishing") return [...ROD_ORDER].reverse().find((r) => (state.items[r] || 0) > 0) || null;
        return null;
    }

    function getToolRepairCost(id) {
        if (!id || !TOOL_REPAIR_MAT[id]) return { missing: 0, gold: 0, matId: null, matQty: 0 };
        const missing = Math.max(0, Math.ceil(100 - getToolDur(id)));
        if (missing <= 0) return { missing: 0, gold: 0, matId: null, matQty: 0 };
        const def = itemDef(id);
        const tierFactor = 1 + (def.grade || 1) * 0.65;
        const gold = Math.max(3, Math.ceil(missing * 0.45 * tierFactor));
        const matId = missing >= 15 ? TOOL_REPAIR_MAT[id] : null;
        const matQty = matId ? Math.max(1, Math.ceil(missing / 35)) : 0;
        return { missing, gold, matId, matQty };
    }

    function damageToolDurability(id, amt) {
        if (!id || !TOOL_REPAIR_MAT[id]) return;
        const next = Math.max(0, getToolDur(id) - amt);
        if (!state.toolDur) state.toolDur = {};
        state.toolDur[id] = next;
    }

    function hasRequiredTool(toolId) {
        if (!toolId) return true;
        const rodIdx = ROD_ORDER.indexOf(toolId);
        if (rodIdx >= 0) {
            // Owning that rod OR any higher-tier rod with durability > 0 satisfies the requirement!
            for (let i = rodIdx; i < ROD_ORDER.length; i++) {
                const rid = ROD_ORDER[i];
                if ((state.items[rid] || 0) > 0 && getToolDur(rid) > 0) return true;
            }
            return false;
        }
        return (state.items[toolId] || 0) > 0 && getToolDur(toolId) > 0;
    }

    function getMasteryInfo(recId) {
        const cnt = (state.mastery && state.mastery[recId]) || 0;
        const lv = Math.min(99, 1 + Math.floor(Math.sqrt(cnt * 2.2)));
        const curReq = lv <= 1 ? 0 : Math.ceil(Math.pow(lv - 1, 2) / 2.2);
        const nextReq = lv >= 99 ? curReq : Math.ceil(Math.pow(lv, 2) / 2.2);
        const pct = lv >= 99 ? 100 : Math.min(100, Math.round(((cnt - curReq) / Math.max(1, nextReq - curReq)) * 100));
        return { lv, cnt, nextReq, pct, dblChance: Math.min(0.30, (lv - 1) * 0.003), laborRed: Math.min(0.20, (lv - 1) * 0.002) };
    }

    function getUtcDay() {
        return new Date().toISOString().slice(0, 10);
    }

    function ensureDailies() {
        const today = getUtcDay();
        if (!state.dailies || state.dailies.day !== today) {
            state.dailies = { day: today, prog: {}, claimed: {} };
        }
    }

    function getTodayDailies() {
        ensureDailies();
        const today = state.dailies.day;
        let hash = 0;
        for (let i = 0; i < today.length; i++) hash = (hash * 31 + today.charCodeAt(i)) >>> 0;
        const pool = [...D.DAILY_POOL];
        const picked = [];
        for (let i = 0; i < 3 && pool.length > 0; i++) {
            const idx = (hash + i * 7) % pool.length;
            picked.push(pool.splice(idx, 1)[0]);
        }
        return picked;
    }

    function incDaily(stat, amt = 1) {
        ensureDailies();
        state.dailies.prog[stat] = (state.dailies.prog[stat] || 0) + amt;
    }

    function getPackDemandPct(recId) {
        return Math.max(70, Math.min(130, Number(view.packDemand && view.packDemand[recId]) || 130));
    }

    function getRecipeLabor(rec) {
        const rk = getProfRank(rec.prof);
        const m = getMasteryInfo(rec.id);
        return Math.max(3, Math.round(rec.labor * (1 - rk.laborRed / 100) * (1 - m.laborRed)));
    }

    function getRecipeSec(rec) {
        const rk = getProfRank(rec.prof);
        let sec = rec.sec * (1 - rk.timeRed / 100) * (getClassBonus().timeMul || 1.0) * (getPrefixBonus().timeMul || 1.0);
        if (rec.prof === "mining") {
            if ((state.items.pickaxe_2 || 0) > 0 && getToolDur("pickaxe_2") > 0) sec *= 0.70;
            else if ((state.items.pickaxe_1 || 0) > 0 && getToolDur("pickaxe_1") > 0) sec *= 0.85;
            sec *= Math.pow(0.94, state.upgrades.dawndrop || 0);
        } else if (rec.prof === "logging") {
            if ((state.items.axe_2 || 0) > 0 && getToolDur("axe_2") > 0) sec *= 0.70;
            else if ((state.items.axe_1 || 0) > 0 && getToolDur("axe_1") > 0) sec *= 0.85;
            sec *= Math.pow(0.94, state.upgrades.dawndrop || 0);
        } else if (rec.prof === "farming") {
            if ((state.items.pitchfork_2 || 0) > 0 && getToolDur("pitchfork_2") > 0) sec *= 0.70;
            else if ((state.items.pitchfork_1 || 0) > 0 && getToolDur("pitchfork_1") > 0) sec *= 0.85;
            sec *= Math.pow(0.94, state.upgrades.dawndrop || 0);
        } else if (rec.prof === "fishing") {
            sec *= Math.pow(0.93, state.upgrades.fishing_boat || 0);
            if ((state.items.rod_ultimate || 0) > 0 && getToolDur("rod_ultimate") > 0) sec *= 0.75;
        } else if (rec.prof === "commerce") {
            sec *= Math.pow(0.93, state.upgrades.hauler || 0);
        } else {
            sec *= Math.pow(0.94, state.upgrades.dawndrop || 0);
        }
        return Math.max(0.8, sec);
    }

    function getMaxCraftable(rec) {
        if ((state.prof[rec.prof] || 0) < (rec.reqProf || 0)) return 0;
        if (!hasRequiredTool(rec.reqTool)) return 0;
        let maxN = Math.floor(state.labor / getRecipeLabor(rec));
        if (rec.mats) {
            for (const m of rec.mats) {
                maxN = Math.min(maxN, Math.floor((state.items[m.id] || 0) / m.qty));
            }
        }
        return Math.max(0, maxN);
    }

    function findProducerRecipe(itemId) {
        const landCrop = D.LAND_CROPS.find((c) => c.outId === itemId);
        if (landCrop) return { id: landCrop.id, prof: "land", name: landCrop.name, isLand: true };
        return D.RECIPES.find((r) => r.outId === itemId || (r.bonusOut && r.bonusOut.id === itemId) || r.rareMat === itemId);
    }

    function findItemUses(itemId) {
        const uses = [];
        D.RECIPES.forEach((r) => {
            const mat = (r.mats || []).find((m) => m.id === itemId);
            if (mat) {
                const out = r.outId ? itemDef(r.outId) : { icon: (D.PROFICIENCIES.find((p) => p.id === r.prof) || {}).icon || "icons/coinpurse.png", grade: 2 };
                uses.push({ kind: "recipe", id: r.id, name: r.name, sub: `${r.prof} • Needs ${mat.qty}x`, icon: out.icon, grade: out.grade });
            } else if (r.reqTool === itemId) {
                const pDef = D.PROFICIENCIES.find((p) => p.id === r.prof);
                uses.push({ kind: "recipe", id: r.id, name: r.name, sub: `${r.prof} • Required Tool`, icon: (pDef && pDef.icon) || "icons/prof_fishing.png", grade: 2 });
            }
        });
        D.GEAR_TIERS.forEach((t, idx) => {
            if (t && t.craftMat === itemId) {
                uses.push({ kind: "forge", id: "craft", name: `Craft [${t.name}] Gear (Tier ${idx})`, sub: `Forge → Craft & Set • Needs ${t.matQty}x`, icon: gearIcon("weapon", idx), grade: Math.min(10, idx + 2) });
            }
        });
        D.LAND_CROPS.forEach((c) => {
            if (c.inMat && c.inMat.id === itemId) {
                uses.push({ kind: "land", id: c.id, name: `Plant ${c.name}`, sub: `Land • Needs ${c.inMat.qty}x`, icon: c.icon, grade: 2 });
            }
        });
        return uses;
    }

    function openItemUsesModal(itemId) {
        if (!itemId) return;
        const modal = document.getElementById("inspect-modal");
        const body = document.getElementById("inspect-modal-body");
        if (!modal || !body) return;
        const it = itemDef(itemId);
        const prod = findProducerRecipe(itemId);
        const uses = findItemUses(itemId);
        const qty = state.items[itemId] || 0;

        const usesHtml = uses.length
            ? uses.map((u) => {
                const act = u.kind === "recipe" ? `data-act="uses-jump-recipe" data-id="${u.id}"`
                    : u.kind === "forge" ? `data-act="uses-jump-forge"`
                    : `data-act="uses-jump-land" data-id="${u.id}"`;
                return `<div class="item-row" style="cursor:pointer" ${act}>
                    <div class="item-row-l">
                        ${framedIc(u.icon, u.grade, 32)}
                        <div>
                            <div style="font-weight:700;font-size:13px">${escHtml(u.name)}</div>
                            <div class="muted" style="font-size:11px">${escHtml(u.sub)}</div>
                        </div>
                    </div>
                    <span class="gold" style="font-size:11.5px;font-weight:700">Go →</span>
                </div>`;
            }).join("")
            : `<div class="muted" style="padding:10px 4px">${it.cat === "food" ? "Equip in Combat for Auto-Eat healing." : it.cat === "forge" ? "Used in the Forge tab (Regrade, Lunagems, Temper)." : "No crafting recipes use this item — safe to sell or use directly."}</div>`;

        body.innerHTML = `
            <div class="cc-hdr" style="margin-bottom:10px">
                <div style="display:flex;align-items:center;gap:10px">
                    ${framedIc(it.icon, it.grade, 44)}
                    <div>
                        <div style="font-size:16px;font-weight:700;color:${gradeCol(it.grade)}">${escHtml(it.name)}</div>
                        <div class="muted">In Bag: <b style="color:#fff">${qty}</b> • Sell: <span class="gold">${it.sell > 0 ? fmtGold(it.sell) : "N/A"}</span></div>
                    </div>
                </div>
                <button class="btn btn-xs" id="inspect-close-btn">✕ Close</button>
            </div>
            <p class="muted" style="margin-bottom:10px">${escHtml(it.desc || "")}</p>
            ${prod ? `<div style="margin-bottom:10px">
                <div class="cc-label">Source (Where to Get)</div>
                <div class="item-row" style="cursor:pointer" data-act="uses-jump-recipe" data-id="${prod.id}">
                    <div><b>${escHtml(prod.name)}</b> <span class="muted">(${escHtml(prod.prof)})</span></div>
                    <span class="cyan" style="font-size:11.5px;font-weight:700">Go to Source →</span>
                </div>
            </div>` : ""}
            <div>
                <div class="cc-label">Used In (${uses.length})</div>
                <div class="list-col" style="max-height:280px">${usesHtml}</div>
            </div>`;
        modal.classList.remove("hidden");
    }

    function addCharXp(amount) {
        const needed = () => Math.floor(250 * Math.pow(1.22, state.level - 1));
        state.charXp = (state.charXp || 0) + amount;
        while (state.charXp >= needed() && state.level < 55) {
            state.charXp -= needed();
            state.level += 1;
            notify(`LEVEL UP! Reached Character Lv.${state.level}!`);
        }
    }

    const REPAIR_MAT_BY_TIER = [null, null, "iron_ingot", "copper_ingot", "silver_ingot", "fine_lumber", "polished_oil", "gold_ingot"];

    function getRepairCost(key) {
        const g = state.gear[key];
        if (!g) return { missing: 0, gold: 0, matId: null, matQty: 0 };
        const dur = g.dur === undefined ? 100 : g.dur;
        const missing = Math.max(0, Math.ceil(100 - dur));
        if (missing <= 0) return { missing: 0, gold: 0, matId: null, matQty: 0 };
        const gold = Math.max(2, Math.ceil(missing * (0.4 + g.tier * 0.55)));
        const matId = missing >= 10 ? (REPAIR_MAT_BY_TIER[g.tier] || null) : null;
        const matQty = matId ? Math.max(1, Math.ceil(missing / 35)) : 0;
        return { missing, gold, matId, matQty };
    }

    function getRepairAllSummary() {
        let gold = 0, damaged = 0;
        const mats = {};
        D.GEAR_SLOTS.forEach((s) => {
            const c = getRepairCost(s.key);
            if (c.missing > 0) {
                damaged++;
                gold += c.gold;
                if (c.matId && c.matQty > 0) mats[c.matId] = (mats[c.matId] || 0) + c.matQty;
            }
        });
        return { damaged, gold, mats };
    }

    function damageGearDurability(amount, allSlots = false) {
        if (allSlots) {
            D.GEAR_SLOTS.forEach((s) => {
                const g = state.gear[s.key];
                if (g) g.dur = Math.max(0, (g.dur === undefined ? 100 : g.dur) - amount);
            });
        } else {
            const sl = D.GEAR_SLOTS[Math.floor(Math.random() * D.GEAR_SLOTS.length)];
            const g = state.gear[sl.key];
            if (g) g.dur = Math.max(0, (g.dur === undefined ? 100 : g.dur) - amount);
        }
    }

    function getSlotGS(key) {
        const sDef = D.GEAR_SLOTS.find((s) => s.key === key);
        const g = state.gear[key];
        if (!sDef || !g) return 0;
        const gr = D.GRADES[g.grade] || D.GRADES[0];
        const tr = D.GEAR_TIERS[g.tier] || D.GEAR_TIERS[1];
        const fr = D.LUNAFROSTS[g.frost || 0] || D.LUNAFROSTS[0];
        const gemGS = (g.gems || []).reduce((acc, t) => acc + ((D.GEM_TIERS[t] && D.GEM_TIERS[t].gs) || 45), 0);
        const rawGS = Math.round(gr.gs * tr.gsMul * sDef.gsMul) + (g.temper || 0) * D.TEMPER_GS + gemGS + (fr.gs || 0);
        const dur = g.dur === undefined ? 100 : g.dur;
        const durMul = dur <= 0 ? 0.50 : dur <= 20 ? 0.85 : 1.0;
        return Math.round(rawGS * durMul);
    }
    const getTotalGS = () => D.GEAR_SLOTS.reduce((acc, s) => acc + getSlotGS(s.key), 0);
    const getHighestGrade = () => Math.max(...D.GEAR_SLOTS.map((s) => (state.gear[s.key] && state.gear[s.key].grade) || 0));
    const getHighestTier = () => Math.max(...D.GEAR_SLOTS.map((s) => (state.gear[s.key] && state.gear[s.key].tier) || 1));

    function getMaxGearStatus() {
        let erenor = 0, mythic = 0, tempers = 0, t3Gems = 0, t3Frost = 0;
        for (const s of D.GEAR_SLOTS) {
            const g = state.gear[s.key];
            if (!g) continue;
            if ((g.tier || 1) >= 7) erenor++;
            if ((g.grade || 0) >= 10) mythic++;
            if ((g.temper || 0) >= D.MAX_TEMPER) tempers++;
            if ((g.frost || 0) >= 3) t3Frost++;
            if (Array.isArray(g.gems)) t3Gems += g.gems.filter((v) => v >= 3).length;
        }
        const ok = erenor >= 10 && mythic >= 10 && tempers >= 10 && t3Gems >= 60 && t3Frost >= 10;
        const prog = `Erenor ${erenor}/10 • Mythic ${mythic}/10 • +20 ${tempers}/10 • T3 Gems ${t3Gems}/60 • T3 Frost ${t3Frost}/10`;
        return { ok, prog };
    }

    function getCombatStats() {
        const gs = getTotalGS();
        const setB = getSetBonus(), clsB = getClassBonus(), preB = getPrefixBonus(), compB = getCompletionBonuses(), titB = getTitleBonus();
        const maxHp = Math.floor((260 + gs * 0.22 + state.level * 12) * setB.hpMul * clsB.hpMul * (preB.hpMul || 1));
        const dps = Math.floor((20 + gs * 0.068 + state.level * 1.5) * setB.bossMul * clsB.bossMul * (preB.bossMul || 1) * compB.dpsMul * (titB.dpsMul || 1) * (hasRelic("kraken") ? 1.25 : 1) * (hasRelic("kyrios") ? 1.50 : 1));
        const dr = Math.min(0.65, gs / 38000 + setB.drAdd + (preB.drAdd || 0));
        return { maxHp, dps, dr };
    }

    const getUpgradeCost = (u) => Math.round(u.base * Math.pow(u.mul, state.upgrades[u.id] || 0));
    const getTemperRate = (cur) => (cur >= D.MAX_TEMPER ? 0 : cur < 5 ? 0.90 : cur < 10 ? 0.70 : cur < 15 ? 0.45 : 0.25);

    function getRegradeOdds(gradeIdx) {
        const gr = D.GRADES[gradeIdx] || D.GRADES[0];
        const charmMul = view.selectedCharm === "yellow_charm" ? 1.5 : view.selectedCharm === "red_charm" ? 2.0 : 1.0;
        const bonusMul = (hasRelic("morpheus") ? 1.10 : 1.0) * (isEvent("regrade_event") ? 1.20 : 1.0) * getPrestigeLuckMul() * (getTitleBonus().luckMul || 1.0);
        const totalMul = charmMul * bonusMul;
        const succ = Math.min(1, gr.rate * totalMul);
        const great = Math.min(succ * 0.45, gr.great * totalMul);
        return { succ, great, canBrk: gr.brk && !view.useAnchor, canDown: gr.down && !view.useAnchor };
    }

    function getQuestProgress(q) {
        if (q.check === "iron_mined") return state.stats.iron_mined || 0;
        if (q.check === "ingots") return state.stats.ingots || 0;
        if (q.check === "rod_novice") return hasRequiredTool("rod_novice") ? 1 : 0;
        if (q.check === "rod_vet") return hasRequiredTool("rod_veteran") ? 1 : 0;
        if (q.check === "rod_master") return hasRequiredTool("rod_master") ? 1 : 0;
        if (q.check === "cooked") return state.stats.cooked || 0;
        if (q.check === "bosses") return state.stats.bosses || 0;
        if (q.check === "maxTier") return getHighestTier();
        if (q.check === "maxGrade") return getHighestGrade();
        if (q.check === "endgame") return (getHighestGrade() >= 10 || countRelics() >= 3) ? 1 : 0;
        return 0;
    }

    // ---------- Core Recipe & Combat Execution ----------
    function completeRecipe(rec, silent) {
        if ((state.prof[rec.prof] || 0) < (rec.reqProf || 0)) return false;
        if (!hasRequiredTool(rec.reqTool)) return false;
        const lCost = getRecipeLabor(rec);
        if (state.labor < lCost) return false;
        if (rec.mats) {
            for (const m of rec.mats) {
                if ((state.items[m.id] || 0) < m.qty) return false;
            }
            for (const m of rec.mats) state.items[m.id] -= m.qty;
        }
        state.labor -= lCost;

        const setB = getSetBonus(), clsB = getClassBonus();
        const rk = getProfRank(rec.prof);
        const mInfo = getMasteryInfo(rec.id);
        let msgParts = [];

        state.mastery[rec.id] = (state.mastery[rec.id] || 0) + 1;
        incDaily("actions", 1);

        // Wear down active gathering tool gently (~400-700 actions per full repair)
        const usedTool = getActiveToolForProf(rec.prof);
        if (usedTool && getToolDur(usedTool) > 0) {
            const def = itemDef(usedTool);
            const tierFactor = Math.max(0.55, 1 - (def.grade || 1) * 0.08);
            const wear = (rec.prof === "fishing" ? 0.25 : 0.20) * tierFactor;
            damageToolDurability(usedTool, wear);
            if (getToolDur(usedTool) <= 0 && !silent) {
                msgParts.push(`[${def.name} BROKEN! Repair it!]`);
            }
        }

        const isDouble = Math.random() < mInfo.dblChance;
        if (rec.outId) {
            const evMul = (rec.prof === "fishing" && isEvent("sunfish_frenzy")) ? 2 : 1;
            const qty = (rec.outQty || 1) * evMul * (isDouble ? 2 : 1);
            state.items[rec.outId] = (state.items[rec.outId] || 0) + qty;
            msgParts.push(`+${qty} ${itemDef(rec.outId).name}${isDouble ? " [2x MASTERY!]" : ""}`);
            if (rec.outId === "iron_ore") state.stats.iron_mined = (state.stats.iron_mined || 0) + qty;
            if (rec.outId === "iron_ingot") state.stats.ingots = (state.stats.ingots || 0) + qty;
            if (rec.prof === "cooking") state.stats.cooked = (state.stats.cooked || 0) + qty;
        }
        if (rec.bonusOut) {
            state.items[rec.bonusOut.id] = (state.items[rec.bonusOut.id] || 0) + rec.bonusOut.qty;
            msgParts.push(`+${rec.bonusOut.qty} ${itemDef(rec.bonusOut.id).name}`);
        }
        if (rec.rareMat && Math.random() < (rec.rareChance || 0) * clsB.dropMul) {
            state.items[rec.rareMat] = (state.items[rec.rareMat] || 0) + 1;
            msgParts.push(`[RARE: ${itemDef(rec.rareMat).name}!]`);
            if (!silent && rec.rareMat === "thunder") {
                Cloud.announceWorld(`${state.playerName} found a [Thunderstruck Tree]!`, "cyan");
            }
        }
        if (rec.scrollChance && Math.random() < rec.scrollChance * clsB.dropMul) {
            state.items.scroll = (state.items.scroll || 0) + 1;
            msgParts.push("+1 Scroll");
        }
        if (rec.gemChance && Math.random() < rec.gemChance * clsB.dropMul) {
            state.items.lunagem = (state.items.lunagem || 0) + 1;
            msgParts.push("+1 T1 Gem");
        }

        let goldGain = 0;
        if ((rec.goldMax || 0) > 0) {
            let gMul = setB.goldMul * clsB.goldMul * (getPrefixBonus().goldMul || 1) * getPrestigeGoldMul();
            if (rec.prof === "fishing") gMul *= (1 + (state.upgrades.fishing_boat || 0) * 0.1) * (hasRelic("leviathan") ? 1.4 : 1) * (isEvent("sunfish_frenzy") ? 2 : 1);
            if (rec.prof === "commerce") {
                const demandPct = getPackDemandPct(rec.id);
                gMul *= (demandPct / 100) * (1 + (state.upgrades.hauler || 0) * 0.15) * (hasRelic("reddragon") ? 1.3 : 1) * (isEvent("trade_boom") ? 1.4 : 1);
                incDaily("packs", 1);
                if (!silent) {
                    Cloud.reportPackDelivery(rec.id).then((d) => { if (d) view.packDemand = d; });
                }
            }
            if (rec.prof === "larceny" && isEvent("war_auroria")) gMul *= 1.5;
            const titB = getTitleBonus();
            gMul *= getCompletionBonuses().goldMul * (titB.goldMul || 1) * (rec.prof === "fishing" ? (titB.fishGoldMul || 1) : 1);
            goldGain = (rec.goldMin + Math.random() * (rec.goldMax - rec.goldMin)) * gMul;
            state.gold += goldGain;
            state.stats.totalGold = (state.stats.totalGold || 0) + goldGain;
            msgParts.push(`+${fmtGold(goldGain)}`);
        }
        if (rec.gilda > 0) {
            const gildaGain = rec.gilda * (isEvent("abyssal_attack") ? 2 : 1);
            state.gilda += gildaGain;
            msgParts.push(`+${gildaGain} Gilda`);
        }

        const xpMul = (1 + rk.expAdd / 100) * (1 + (state.upgrades.dawndrop || 0) * 0.12) * setB.profMul * (getPrefixBonus().profMul || 1) * getCompletionBonuses().profMul * (getTitleBonus().profMul || 1) * getPrestigeXpMul() * (hasRelic("hanure") ? 1.15 : 1);
        // Authentic ArcheAge rule: 1 Labor spent = 1 base Proficiency (+25% bonus for multi-material crafts!)
        const baseProf = Math.max(4, Math.round(rec.labor * (rec.mats && rec.mats.length > 0 ? 1.25 : 1.0)));
        const profGain = Math.round(baseProf * xpMul);
        state.prof[rec.prof] = Math.min(D.MAX_PROF, (state.prof[rec.prof] || 0) + profGain);
        addCharXp(Math.round(baseProf * 1.1));
        if (rec.outId) markDiscovered("items", rec.outId);

        if (!silent) {
            notify(`${rec.name}: ${msgParts.join("  •  ")} (+${profGain} ${rec.prof})`);
            if (window.AA_SFX) {
                if (rec.prof === "fishing") window.AA_SFX.fish();
                else window.AA_SFX.craft();
            }
            if (window.AA_SCENE) {
                const sKind = ["mining", "logging", "fishing", "commerce"].includes(rec.prof) ? rec.prof : "craft";
                window.AA_SCENE.triggerEvent(sKind, msgParts[0] || `+${profGain} XP`, isDouble ? "#38bdf8" : "#f5c84c");
            }
        }
        return true;
    }

    function tryAutoEat(maxHp, silent) {
        if (state.combat.hp >= maxHp * 0.50) return false;
        let ate = 0, totalHeal = 0, lastDef = null;
        while (state.combat.hp < maxHp * 0.70 && ate < 4) {
            let fId = state.equippedFood || "food_carp";
            if ((state.items[fId] || 0) <= 0) {
                for (let i = D.FOODS.length - 1; i >= 0; i--) {
                    if ((state.items[D.FOODS[i].id] || 0) > 0) { fId = D.FOODS[i].id; state.equippedFood = fId; break; }
                }
            }
            if ((state.items[fId] || 0) <= 0) break;
            const fDef = D.FOODS.find((f) => f.id === fId) || D.FOODS[0];
            state.items[fId] -= 1;
            const healAmt = Math.round(fDef.heal * (getClassBonus().healMul || 1.0) * (getPrefixBonus().healMul || 1.0));
            state.combat.hp = Math.min(maxHp, state.combat.hp + healAmt);
            totalHeal += healAmt; ate++; lastDef = fDef;
        }
        if (ate > 0 && !silent && lastDef) {
            notify(`Auto-Eat: ${ate > 1 ? `${ate}x ` : ""}${lastDef.name} (+${totalHeal} HP, ${state.items[lastDef.id] || 0} left)`);
        }
        return ate > 0;
    }

    function awardBossKill(def, silent) {
        const setB = getSetBonus(), clsB = getClassBonus(), preB = getPrefixBonus(), compB = getCompletionBonuses(), titB = getTitleBonus();
        const goldMul = setB.goldMul * clsB.goldMul * (preB.goldMul || 1) * compB.goldMul * (titB.goldMul || 1) * getPrestigeGoldMul() * (isEvent("war_auroria") ? 1.5 : 1) * (hasRelic("kyrios") ? 1.5 : 1);
        const dropMul = clsB.dropMul * (preB.dropMul || 1) * (titB.dropMul || 1) * (isEvent("crimson_rift") ? 1.5 : 1);
        const g = (def.goldMin + Math.random() * (def.goldMax - def.goldMin)) * goldMul;
        const h = Math.round(def.honor * clsB.honorMul * (preB.honorMul || 1) * compB.honorMul * (titB.honorMul || 1) * (isEvent("crimson_rift") ? 2 : 1) * (hasRelic("kyrios") ? 1.5 : 1));
        const gildaGain = (def.gilda || 0) * (isEvent("abyssal_attack") ? 2 : 1);
        state.gold += g; state.honor += h; state.gilda += gildaGain;
        state.stats.bosses = (state.stats.bosses || 0) + 1;
        state.stats.totalGold = (state.stats.totalGold || 0) + g;
        markDiscovered("bosses", def.id);
        incDaily("bosses", 1);
        addCharXp(Math.round(def.hp * 0.15));
        let extra = gildaGain > 0 ? ` +${gildaGain}G` : "";
        if (Math.random() < def.dropScroll * dropMul) { state.items.scroll = (state.items.scroll || 0) + 1; markDiscovered("items", "scroll"); extra += " +1 Scroll"; }
        if (Math.random() < def.dropTemper * dropMul) { state.items.temper = (state.items.temper || 0) + 1; markDiscovered("items", "temper"); extra += " +1 Temper"; }
        if (def.relicName && !hasRelic(def.id) && Math.random() < (def.relicChance || 0.04) * dropMul) {
            state.relics[def.id] = true;
            extra += ` [RELIC: ${def.relicName}!]`;
            if (!silent) Cloud.announceWorld(`${state.playerName} claimed [${def.relicName}] from ${def.name}!`, "purple");
        }
        if (!silent) {
            notify(`Defeated ${def.name}: +${fmtGold(g)}, +${h}H${extra}`);
            if (window.AA_SFX) window.AA_SFX.bossKill();
            if (window.AA_SCENE) window.AA_SCENE.triggerEvent("combat_kill", `+${fmtGold(g)}`, "#f5c84c");
        }
        return g;
    }

    function processOfflineProgress(overrideSec) {
        const now = Date.now();
        const rawElapsed = (typeof overrideSec === "number")
            ? overrideSec
            : (now - (state.lastSavedAt || now)) / 1000;
        const elapsed = Math.min(24 * 3600, Math.max(0, rawElapsed));
        if (elapsed < 30) return;
        state.playTimeSec = (state.playTimeSec || 0) + elapsed;

        const prevLP = state.labor;
        const prevGold = state.gold;
        const prevHonor = state.honor;
        state.labor = Math.min(getMaxLabor(), state.labor + getLaborRegen() * elapsed);
        const gainedLP = Math.floor(state.labor - prevLP);
        let runs = 0;
        let remSec = elapsed;

        // Process active recipe AND chained Action Queue tasks during offline time!
        while (remSec > 0 && state.active && state.active.mode === "recipe") {
            const rec = D.RECIPES.find((r) => r.id === state.active.id);
            if (!rec) { state.active = null; if (!popNextQueue()) break; continue; }
            const rSec = getRecipeSec(rec);
            const maxRuns = Math.min(state.active.remaining || 9999, Math.floor(remSec / rSec), 3000);
            let doneThis = 0;
            for (let i = 0; i < maxRuns; i++) {
                if (!completeRecipe(rec, true)) break;
                runs++; doneThis++;
                if (state.active.remaining > 0) {
                    state.active.remaining -= 1;
                    if (state.active.remaining <= 0) { state.active = null; break; }
                }
            }
            remSec -= doneThis * rSec;
            if (!state.active || doneThis === 0) {
                if (doneThis === 0) state.active = null;
                if (!popNextQueue()) break;
            } else {
                break; // Still working on infinite/remaining recipe
            }
        }

        let offlineNote = "";
        if (remSec > 0 && state.active && state.active.mode === "boss") {
            const b = D.BOSSES.find((x) => x.id === state.active.id);
            if (b) {
                const { maxHp, dps, dr } = getCombatStats();
                const clsB = getClassBonus();
                const clsSkills = (D.CLASS_SKILLS && D.CLASS_SKILLS[state.classKey]) || D.CLASS_SKILLS.darkrunner;
                if (!state.combat.hp || state.combat.hp <= 0) state.combat.hp = maxHp;
                const effDps = dps * 1.65; // Account for active 3-skill cooldown rotation
                const killSec = Math.max(2, b.hp / Math.max(1, effDps));
                const maxRuns = Math.min(15000, Math.floor(remSec / killSec));
                const hitsPerKill = killSec / 2;
                // Account for Class Evasion, Passive Regen & Healing/DR skills just like live combat!
                const avgDrBuff = clsSkills.reduce((acc, sk) => acc + (sk.drBuff ? sk.drBuff * Math.min(1, 6 / sk.cd) : 0), 0);
                const effDr = Math.min(0.80, dr + avgDrBuff);
                const rawDmgPerKill = hitsPerKill * b.atk * (1 - effDr) * (1 - (clsB.evasion || 0));
                const regenPerKill = hitsPerKill * (clsB.regenPct ? maxHp * clsB.regenPct : 0);
                const skillHealPerKill = clsSkills.reduce((acc, sk) => acc + (sk.healPct ? (killSec / sk.cd) * maxHp * sk.healPct * (clsB.healMul || 1) : 0), 0);
                const netDmgPerKill = Math.max(0, Math.floor(rawDmgPerKill - regenPerKill - skillHealPerKill));
                let diedOffline = false;
                for (let i = 0; i < maxRuns; i++) {
                    if (netDmgPerKill > 0) {
                        state.combat.hp -= netDmgPerKill;
                        tryAutoEat(maxHp, true);
                        if (state.combat.hp <= 0) {
                            state.combat.hp = Math.max(1, Math.round(maxHp * 0.25));
                            state.active = null;
                            diedOffline = true;
                            break;
                        }
                    } else {
                        state.combat.hp = Math.min(maxHp, state.combat.hp + Math.round(maxHp * 0.05));
                    }
                    awardBossKill(b, true);
                    runs++;
                }
                if (diedOffline) offlineNote = ` — Defeated by ${b.name} (out of food)!`;
            }
        }
        const mins = Math.floor(elapsed / 60);
        const hrs = Math.floor(mins / 60);
        const tStr = hrs > 0 ? `${hrs}h ${mins % 60}m` : `${mins}m`;
        const gDiff = Math.max(0, state.gold - prevGold);
        const hDiff = Math.max(0, state.honor - prevHonor);
        const extras = [
            gDiff > 0 ? `+${fmtGold(gDiff)}` : "",
            hDiff > 0 ? `+${fmtNum(hDiff)} Honor` : "",
        ].filter(Boolean).join(", ");
        document.getElementById("offline-summary").textContent =
            `Away for ${tStr}: +${fmtNum(gainedLP)} Labor, ${fmtNum(runs)}x actions completed${extras ? ` (${extras})` : ""}!${offlineNote}`;
        document.getElementById("offline-modal").classList.remove("hidden");
        saveLocal();
    }

    // ---------- Discord Account & Auto Cloud Sync ----------
    const DISCORD_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>`;

    function escHtml(s) {
        return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }

    function buildCloudSummary() {
        return {
            gs: getTotalGS(),
            relics: countRelics(),
            highestGrade: D.GRADES[getHighestGrade()].name,
            level: state.level,
            classKey: state.classKey,
        };
    }

    function flushCloudKeepalive() {
        if (!booted || !state.characterCreated || !Cloud.isLoggedIn()) return;
        saveLocal();
        if (Cloud.saveToCloudKeepalive) Cloud.saveToCloudKeepalive(state, buildCloudSummary());
    }

    async function syncCloudNow(toast = false) {
        if (!state.characterCreated || !Cloud.isLoggedIn()) {
            renderDiscordHeader();
            return;
        }
        renderDiscordHeader();
        const res = await Cloud.saveToCloud(state, buildCloudSummary());
        renderDiscordHeader();
        if (toast) notify(res.ok ? `Synced to Discord Cloud!` : `Cloud Sync skipped (${res.reason}) — saved locally.`);
    }

    function renderDiscordHeader() {
        const area = document.getElementById("discord-area");
        if (!area) return;
        const user = Cloud.getUser();
        const st = navigator.onLine ? Cloud.getStatus() : "offline";
        if (user) {
            const title = st === "synced" ? "Auto-Synced to Discord Cloud" : st === "syncing" ? "Syncing..." : st === "offline" ? "Offline (saving locally)" : "Connected with Discord";
            area.innerHTML = `
                <div class="discord-user" title="${title}">
                    <span class="sync-dot ${st}"></span>
                    <img class="discord-avatar" src="${escHtml(user.avatarUrl || "icons/head.png")}" alt="" />
                    <span style="font-weight:700;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(user.displayName || user.username)}</span>
                    <button class="discord-logout" id="btn-discord-logout" title="Sign out">✕</button>
                </div>`;
        } else {
            area.innerHTML = `
                <a class="discord-btn" href="/api/auth/discord" title="Sign in with Discord for automatic Cloud Save & Global Leaderboard">
                    ${DISCORD_SVG}<span>Login with Discord</span>
                </a>`;
        }
    }

    // ---------- Chrome (Topbar, Event, Taskbar, Native AA Footer) ----------
    function renderChrome() {
        const gs = getTotalGS();
        document.getElementById("lbl-gs").textContent = `GS ${fmtNum(gs)}${state.prestige > 0 ? ` • P${state.prestige}` : ""}`;
        document.getElementById("lbl-lp-pots").textContent = `+1k LP (${state.items.workers_comp || 0})`;

        // Event Banner
        const ev = getEventDef();
        const evBar = document.getElementById("event-banner");
        if (ev) {
            evBar.classList.remove("hidden");
            document.getElementById("event-text").textContent = `LIVE EVENT: ${ev.name} — ${Math.ceil(state.event.remaining)}s left`;
        } else {
            evBar.classList.add("hidden");
        }

        // Running Task Strip
        const tTitle = document.getElementById("task-title");
        const tFill = document.getElementById("task-fill");
        const stopBtn = document.getElementById("btn-stop-task");
        if (state.active && state.active.mode === "recipe") {
            const rec = D.RECIPES.find((r) => r.id === state.active.id);
            if (rec) {
                const dur = getRecipeSec(rec);
                const remTxt = state.active.remaining > 0 ? ` (${state.active.remaining} left)` : " (Looping)";
                tTitle.textContent = `${rec.name}${remTxt} — ${dur.toFixed(1)}s each`;
                tFill.style.width = `${Math.min(100, (state.progress / dur) * 100)}%`;
                stopBtn.classList.remove("hidden");
            }
        } else if (state.active && state.active.mode === "boss") {
            const b = D.BOSSES.find((x) => x.id === state.active.id);
            if (b) {
                tTitle.textContent = `Combat: ${b.name} (${Math.max(0, Math.floor(state.combat.enemyHp))} / ${b.hp} HP)`;
                tFill.style.width = `${Math.min(100, Math.max(0, ((b.hp - state.combat.enemyHp) / b.hp) * 100))}%`;
                stopBtn.classList.remove("hidden");
            }
        } else {
            tTitle.textContent = "No task running";
            tFill.style.width = "0%";
            stopBtn.classList.add("hidden");
        }
        document.getElementById("task-sub").textContent = view.lastNote;
        if (window.AA_SCENE) {
            let sMode = "idle";
            if (state.active && state.active.mode === "boss") sMode = "combat";
            else if (state.active && state.active.mode === "recipe") {
                const r = D.RECIPES.find((x) => x.id === state.active.id);
                if (r) sMode = r.prof || "craft";
            }
            window.AA_SCENE.setState({ mode: sMode, classKey: state.classKey, armorSet: state.armorSet });
        }

        // Native AA Footer HUD
        const xpNeed = Math.floor(250 * Math.pow(1.22, state.level - 1));
        const xpPct = Math.min(99.99, ((state.charXp || 0) / xpNeed) * 100);
        const maxL = getMaxLabor();
        document.getElementById("foot-lv").textContent = `Lv${state.level}`;
        document.getElementById("foot-xp").textContent = `${xpPct.toFixed(2)}%`;
        document.getElementById("foot-labor").textContent = `Labor ${fmtNum(state.labor)} / ${fmtNum(maxL)}`;
        document.getElementById("labor-fill").style.width = `${Math.min(100, (state.labor / maxL) * 100)}%`;

        const gWhole = Math.floor(state.gold);
        const sWhole = Math.floor((state.gold - gWhole) * 100);
        const cWhole = Math.floor(((state.gold - gWhole) * 100 - sWhole) * 100);
        document.getElementById("foot-coins").innerHTML = `
            <span class="coin-val">${gWhole.toLocaleString("en-US")}</span><img class="coin-ic" src="icons/coin_gold.png" alt="g" />
            <span class="coin-val">${String(sWhole).padStart(2, "0")}</span><img class="coin-ic" src="icons/coin_silver.png" alt="s" />
            <span class="coin-val">${String(cWhole).padStart(2, "0")}</span><img class="coin-ic" src="icons/coin_copper.png" alt="c" />`;
        document.getElementById("foot-curr").innerHTML = `
            <span><img class="curr-ic" src="icons/gilda_star.png" alt="Gilda" />${state.gilda}</span>
            <span><img class="curr-ic" src="icons/honor_badge.png" alt="Honor" />${fmtNum(state.honor)}</span>`;
        // Land ready badge in footer nav
        const landReady = (state.land.plots || []).filter((pl) => {
            if (!pl) return false;
            const c = D.LAND_CROPS.find((x) => x.id === pl.cropId);
            return c && (Date.now() - pl.plantedAt) / 1000 >= c.sec;
        }).length;
        const lbEl = document.getElementById("land-badge");
        if (lbEl) {
            lbEl.textContent = String(landReady);
            lbEl.classList.toggle("hidden", landReady <= 0);
        }

        renderSidebars();
        renderDiscordHeader();
    }

    function renderWorldFeed() {
        const el = document.getElementById("side-world");
        if (!el) return;
        if (!view.worldFeed || !view.worldFeed.length) {
            el.innerHTML = `<div class="muted">No global announcements yet — forge a Mythic or find a Relic!</div>`;
            return;
        }
        el.innerHTML = view.worldFeed.slice(0, 10).map((f) => `<div class="side-log-row ${f.color || "gold"}">${escHtml(f.text)}</div>`).join("");
    }

    async function refreshWorld() {
        const res = await Cloud.fetchWorld();
        if (res.ok) {
            view.worldFeed = res.feed || [];
            if (res.demand && Object.keys(res.demand).length) view.packDemand = res.demand;
            renderWorldFeed();
            if (view.tab === "folio" && view.activeProf === "commerce") renderMain();
        }
    }

    function renderSidebars() {
        // Left: Current Unclaimed Quest
        const qBox = document.getElementById("side-quest");
        if (qBox) {
            const nxtQ = D.QUESTS.find((q) => !state.claimedQuests[q.id]);
            if (nxtQ) {
                const val = getQuestProgress(nxtQ);
                const pct = Math.min(100, Math.round((val / nxtQ.target) * 100));
                const done = val >= nxtQ.target;
                qBox.innerHTML = `
                    <div style="font-weight:600;color:${done ? "var(--green)" : "var(--text)"}">${nxtQ.name}</div>
                    <div class="prof-bar" style="margin:6px 0"><div class="prof-bar-fill" style="width:${pct}%;background:${done ? "var(--green)" : "var(--copper)"}"></div></div>
                    <div style="display:flex;justify-content:space-between;align-items:center">
                        <span class="muted">${Math.min(val, nxtQ.target)} / ${nxtQ.target}</span>
                        <span class="gold">+${nxtQ.rewardGold}g</span>
                    </div>`;
            } else {
                qBox.innerHTML = `<div class="green" style="font-weight:700">All 10 Chapters Completed!</div>`;
            }
        }
        // Left: Account Completion (clickable -> opens full Completion Log modal!)
        const cBox = document.getElementById("side-completion");
        if (cBox) {
            const cs = getCompletionStats();
            const nextM = (D.COMPLETION_MILESTONES || []).find((m) => cs.pct < m.pct);
            cBox.innerHTML = `
                <div style="display:flex;justify-content:space-between;font-weight:700"><span>Overall</span><span class="green">${cs.pct}%</span></div>
                <div class="prof-bar" style="margin:5px 0 8px"><div class="prof-bar-fill" style="width:${cs.pct}%;background:var(--gold)"></div></div>
                <div class="stat-line"><span class="muted">Items Found</span><span>${cs.discItems}/${cs.totalItems}</span></div>
                <div class="stat-line"><span class="muted">Bosses Slain</span><span class="red">${cs.discBosses}/${cs.totalBosses}</span></div>
                <div class="stat-line"><span class="muted">Boss Relics</span><span class="purple">${cs.relics}/7</span></div>
                <div class="stat-line"><span class="muted">Time Played</span><span class="cyan">${fmtPlayTime(state.playTimeSec)}</span></div>
                <div class="stat-line"><span class="muted">Next Bonus</span><span class="gold" style="font-size:10.5px">${nextM ? nextM.label : "ALL UNLOCKED!"}</span></div>
                <button class="btn btn-xs btn-sel" style="width:100%;margin-top:6px" data-act="open-collection">📖 Completion Log (${cs.pct}%)</button>`;
        }
        // Action Queue Strip in Taskbar
        const qStrip = document.getElementById("queue-strip");
        if (qStrip) {
            const q = state.queue || [];
            if (q.length === 0) {
                qStrip.classList.add("hidden");
            } else {
                qStrip.classList.remove("hidden");
                qStrip.innerHTML = `<span class="muted" style="font-size:10.5px;font-weight:700">QUEUE (${q.length}/3):</span>` + q.map((item, idx) => {
                    const r = D.RECIPES.find((x) => x.id === item.id);
                    return `<span class="q-pill">${idx + 1}. ${r ? r.name : item.id} (${item.remaining}x) <button class="q-rm" data-act="unqueue" data-id="${idx}" title="Remove from queue">✕</button></span>`;
                }).join("");
            }
        }
        // Right: Active Build & Event Countdown
        const sb = document.getElementById("side-build");
        if (sb) {
            const clsB = getClassBonus(), setB = getSetBonus(), preB = getPrefixBonus(), compB = getCompletionBonuses();
            const preName = preB.name ? `<span class="gold">${preB.name}</span>` : `<span class="muted">Unlocks T4</span>`;
            sb.innerHTML = `
                <div class="stat-line"><span class="muted">Class</span><span class="purple" style="font-weight:700">${clsB.name}</span></div>
                <div class="stat-line"><span class="muted">Armor Set</span><span class="cyan" style="font-weight:700">${setB.name}</span></div>
                <div class="stat-line"><span class="muted">Set Prefix</span>${preName}</div>
                <div class="stat-line"><span class="muted">Completion Bonus</span><span class="green">${compB.pct >= 15 ? `+${Math.round((compB.goldMul - 1) * 100)}%G / +${Math.round((compB.dpsMul - 1) * 100)}%DPS` : "Next @ 15%"}</span></div>`;
        }
        const evT = document.getElementById("side-event-timer");
        if (evT) {
            const ev = getEventDef();
            evT.textContent = ev
                ? `LIVE: ${ev.name} (${Math.ceil(state.event.remaining)}s)`
                : `Next Event in ${Math.max(0, Math.ceil(state.event.cooldown || 0))}s`;
        }
        // Right: Live Land Estate Timers
        const slBox = document.getElementById("side-land");
        const harvBtn = document.getElementById("side-harvest-all");
        if (slBox) {
            const plots = state.land.plots || [];
            let readyCnt = 0;
            const nowMs = Date.now();
            const rows = plots.map((pl, idx) => {
                if (!pl) return `<div class="side-land-row muted">Plot #${idx + 1}: Empty</div>`;
                const c = D.LAND_CROPS.find((x) => x.id === pl.cropId);
                if (!c) return "";
                const el = (nowMs - pl.plantedAt) / 1000;
                const pct = Math.min(100, Math.max(0, (el / c.sec) * 100));
                const rem = Math.max(0, Math.ceil(c.sec - el));
                const isReady = rem <= 0;
                if (isReady) readyCnt++;
                const tStr = isReady ? `<span class="green" style="font-weight:700">READY!</span>` : `<span class="muted">${Math.floor(rem / 60)}m ${rem % 60}s</span>`;
                return `<div class="side-land-row">
                    <div style="display:flex;justify-content:space-between;font-size:11px"><span>${c.name}</span>${tStr}</div>
                    <div class="prof-bar" style="height:4px;margin-top:3px"><div class="prof-bar-fill" style="width:${pct}%;background:${isReady ? "var(--green)" : "var(--copper)"}"></div></div>
                </div>`;
            }).join("");
            slBox.innerHTML = rows || `<div class="muted">Open Land tab to plant crops!</div>`;
            if (harvBtn) harvBtn.classList.toggle("hidden", readyCnt === 0);
        }
        // Right: Action Queue Panel
        const sqBox = document.getElementById("side-queue");
        if (sqBox) {
            const q = state.queue || [];
            if (q.length === 0) {
                sqBox.innerHTML = `<div class="muted" style="font-size:11px">No queued tasks. Click <b>+ Queue</b> on any recipe in Folio.</div>`;
            } else {
                sqBox.innerHTML = q.map((item, idx) => {
                    const r = D.RECIPES.find((x) => x.id === item.id);
                    return `<div class="side-q-row">
                        <span style="color:var(--gold);font-weight:600">${idx + 1}. ${r ? r.name : item.id} <span class="muted">(${item.remaining}x)</span></span>
                        <button class="q-rm" data-act="unqueue" data-id="${idx}" title="Remove">✕</button>
                    </div>`;
                }).join("");
            }
        }
    }

    // ---------- Page Renderers ----------
    function renderProfsHub() {
        const cards = D.PROFICIENCIES.map((p) => {
            const val = state.prof[p.id] || 0;
            const rk = getProfRank(p.id);
            const pct = Math.min(100, ((val - rk.min) / Math.max(1, rk.next - rk.min)) * 100);
            const col = rk.color || "var(--tan-bar)";
            const famedStyle = rk.tier >= 7 ? `border-color:${col};background:linear-gradient(90deg, rgba(45,212,191,0.12), var(--panel))` : "";
            const badge = rk.tier >= 7 ? "★ " : rk.tier > 0 ? `T${rk.tier} ` : "";
            return `<div class="prof-card" style="${famedStyle}" data-act="open-prof" data-id="${p.id}">
                <img class="prof-ic" src="${p.icon}" alt="${p.name}" style="border-color:${col}" />
                <div style="flex:1;min-width:0">
                    <div style="display:flex;justify-content:space-between;align-items:baseline">
                        <span style="font-weight:700;font-size:14px">${p.name}</span>
                        <span style="font-size:11.5px;font-weight:700;color:${col}">${badge}${rk.name}</span>
                    </div>
                    <div class="prof-bar"><div class="prof-bar-fill" style="width:${pct}%;background:${col}"></div></div>
                    <div class="muted" style="font-size:11px">${fmtNum(val)} / ${fmtNum(rk.next)} • ${p.role}</div>
                </div>
            </div>`;
        }).join("");

        return `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
                <div>
                    <div style="font-size:16px;font-weight:700">Proficiencies Folio</div>
                    <div class="muted">Click any proficiency to gather, process, or craft interconnected tiers (e.g. Mining → Metalwork → Handicrafts → Fishing Rods!)</div>
                </div>
            </div>
            <div class="prof-grid">${cards}</div>`;
    }

    function renderFolio() {
        const pDef = D.PROFICIENCIES.find((p) => p.id === view.activeProf) || D.PROFICIENCIES[0];
        const pVal = state.prof[pDef.id] || 0;
        const rk = getProfRank(pDef.id);
        const pct = Math.min(100, ((pVal - rk.min) / Math.max(1, rk.next - rk.min)) * 100);

        const allRecs = D.RECIPES.filter((r) => r.prof === pDef.id);
        const filtered = allRecs.filter((r) => {
            if (view.search && !r.name.toLowerCase().includes(view.search.toLowerCase())) return false;
            if (view.onlyCraftable && getMaxCraftable(r) <= 0) return false;
            return true;
        });

        let sel = allRecs.find((r) => r.id === view.selectedRecipe) || filtered[0] || allRecs[0];
        if (sel) view.selectedRecipe = sel.id;

        // Group recipes
        const groups = [];
        const gMap = {};
        filtered.forEach((r) => {
            const g = r.group || "General";
            if (!gMap[g]) { gMap[g] = []; groups.push(g); }
            gMap[g].push(r);
        });

        const treeHtml = groups.map((gName) => {
            const isCol = !!view.collapsed[`${pDef.id}:${gName}`];
            const rowsHtml = isCol ? "" : gMap[gName].map((r) => {
                const out = r.outId ? itemDef(r.outId) : { icon: pDef.icon, grade: 1 };
                const locked = pVal < (r.reqProf || 0) || !hasRequiredTool(r.reqTool);
                return `<div class="tree-row ${r.id === sel.id ? "selected" : ""} ${locked ? "locked" : ""}" data-act="sel-recipe" data-id="${r.id}">
                    ${framedIc(out.icon, out.grade, 26)}
                    <span>${r.name}</span>
                </div>`;
            }).join("");
            return `<div class="tree-group" data-act="toggle-group" data-id="${pDef.id}:${gName}">${isCol ? "▸" : "▼"} ${gName}</div>${rowsHtml}`;
        }).join("");

        // Right Inspector (EXACTLY like SheoixAge!)
        let inspHtml = `<div class="muted">Select a recipe on the left.</div>`;
        if (sel) {
            const out = sel.outId ? itemDef(sel.outId) : { name: sel.name, icon: pDef.icon, grade: 2, desc: sel.station };
            const lCost = getRecipeLabor(sel);
            const sec = getRecipeSec(sel);
            const maxMake = getMaxCraftable(sel);
            const hasProf = pVal >= (sel.reqProf || 0);
            const hasTool = hasRequiredTool(sel.reqTool);

            // 5 Higher Tier Crafts slots
            const nextSlots = [0, 1, 2, 3, 4].map((i) => {
                const nid = sel.nextIds && sel.nextIds[i];
                const nr = nid ? D.RECIPES.find((x) => x.id === nid) : null;
                if (!nr) return `<div class="item-slot"></div>`;
                const nOut = nr.outId ? itemDef(nr.outId) : { icon: pDef.icon, grade: 2, name: nr.name };
                return `<div class="item-slot clickable" style="border:none" data-act="jump-recipe" data-id="${nr.id}" title="Upgrade to: ${nr.name}">
                    ${framedIc(nOut.icon, nOut.grade, 48)}
                </div>`;
            }).join("");

            // 10 Material slots (2 rows of 5) — CLICKABLE to jump straight to producer recipe!!
            const matSlots = Array.from({ length: 10 }, (_, i) => {
                const m = sel.mats && sel.mats[i];
                if (!m) return `<div class="item-slot"></div>`;
                const mDef = itemDef(m.id);
                const have = state.items[m.id] || 0;
                const ok = have >= m.qty;
                const prod = findProducerRecipe(m.id);
                return `<div class="item-slot ${prod ? "clickable" : ""}" style="border:none" ${prod ? `data-act="jump-recipe" data-id="${prod.id}"` : ""} title="${mDef.name} (${have}/${m.qty})${prod ? ` — Click to go to ${prod.prof}: ${prod.name}` : ""}">
                    ${framedIc(mDef.icon, mDef.grade, 48, `<span class="slot-qty ${ok ? "ok" : "miss"}">${have}/${m.qty}</span>`)}
                </div>`;
            }).join("");

            // Tool requirement line (clickable to jump to Handicrafts!)
            let toolHtml = `<div class="muted">${sel.station || ""}</div>`;
            if (sel.reqTool) {
                const tDef = itemDef(sel.reqTool);
                const prod = findProducerRecipe(sel.reqTool);
                toolHtml = `<div class="${hasTool ? "green" : "red"}" ${!hasTool && prod ? `style="cursor:pointer;text-decoration:underline" data-act="jump-recipe" data-id="${prod.id}"` : ""}>
                    ${hasTool ? "✓" : "✗"} Requires: ${tDef.name}${!hasTool && prod ? " (Click to Craft!)" : ""}
                </div>`;
            }

            const isGather = !sel.mats || sel.mats.length === 0;
            const mInfo = getMasteryInfo(sel.id);
            const demandPct = sel.prof === "commerce" ? getPackDemandPct(sel.id) : null;
            const demandCol = demandPct >= 115 ? "var(--green)" : demandPct >= 95 ? "var(--gold)" : "var(--red)";
            inspHtml = `
                <div class="insp-sec-title">Higher Tier Crafts</div>
                <div class="slot-row-5">${nextSlots}</div>

                <div class="insp-sec-title">${isGather ? "Activity Output" : "Craftable Item"}</div>
                <div class="craft-item-box">
                    ${framedIc(out.icon, out.grade, 48)}
                    <div>
                        <div class="craft-item-name" style="color:${gradeCol(out.grade)}">${sel.name}${sel.outId ? ` <button class="btn btn-xs" style="padding:1px 6px;margin-left:4px" data-act="item-uses" data-id="${sel.outId}" title="See everything this item is used for">🔍</button>` : ""}${demandPct ? `<span class="pack-pill" style="color:${demandCol}">${demandPct}% Demand</span>` : ""}</div>
                        <div class="craft-req">
                            <div class="${state.labor >= lCost ? "green" : "red"}">Req. Labor: ${lCost}</div>
                            <div class="${hasProf ? "green" : "red"}">${pDef.name} ${fmtNum(pVal)} / ${fmtNum(sel.reqProf || 0)}</div>
                            ${toolHtml}
                        </div>
                    </div>
                </div>

                <div class="mastery-box">
                    <div style="display:flex;justify-content:space-between;font-size:11px">
                        <span class="cyan" style="font-weight:700">Mastery Lv.${mInfo.lv}/99</span>
                        <span class="muted">+${(mInfo.dblChance * 100).toFixed(1)}% 2x Drop • -${(mInfo.laborRed * 100).toFixed(1)}% LP</span>
                    </div>
                    <div class="prof-bar" style="margin:4px 0 0"><div class="prof-bar-fill" style="width:${mInfo.pct}%;background:var(--cyan)"></div></div>
                </div>
                ${(() => {
                    const actTool = getActiveToolForProf(pDef.id);
                    if (!actTool) return "";
                    const td = Math.floor(getToolDur(actTool));
                    const tc = getToolRepairCost(actTool);
                    const tCls = td <= 20 ? "red" : td <= 50 ? "gold" : "green";
                    const matTxt = tc.matId ? ` + ${tc.matQty} ${itemDef(tc.matId).name}` : "";
                    return `<div class="mastery-box" style="display:flex;justify-content:space-between;align-items:center;gap:8px;${td <= 0 ? "border-color:var(--red)" : ""}">
                        <div style="font-size:11px"><b>${itemDef(actTool).name}</b>: <span class="${tCls}" style="font-weight:700">${td}%</span>${td <= 0 ? ' <b class="red">(BROKEN)</b>' : ""}</div>
                        ${tc.missing > 0 ? `<button class="btn btn-xs btn-copper" data-act="repair-tool" data-id="${actTool}" title="Repair cost: ${fmtGold(tc.gold)}${matTxt}">🔧 Repair (${fmtGold(tc.gold)}${matTxt})</button>` : `<span class="green" style="font-size:10.5px">100% OK</span>`}
                    </div>`;
                })()}

                <div class="insp-sec-title">Materials <span class="muted" style="font-weight:400">(click any material to jump to its source!)</span></div>
                <div class="slot-row-5">${matSlots.slice(0, matSlots.length)}</div>

                <div class="repeat-row">
                    <span class="muted">Repeat</span>
                    <input class="aa-input" id="inp-repeat" type="number" min="1" max="999" value="${view.repeatQty}" />
                    <button class="btn btn-xs" data-act="set-rep" data-id="1">1</button>
                    <button class="btn btn-xs" data-act="set-rep" data-id="10">10</button>
                    <button class="btn btn-xs" data-act="set-rep" data-id="max">Max</button>
                    <button class="btn btn-xs" data-act="set-rep" data-id="0" title="Run continuously">∞</button>
                </div>

                <div style="display:flex;gap:8px;margin-top:8px">
                    <button class="btn btn-copper craft-cta" style="flex:1;margin-top:0" data-act="start-recipe" data-id="${sel.id}" ${maxMake > 0 ? "" : "disabled"}>
                        ${isGather ? "Start Gathering" : "Craft"}
                    </button>
                    <button class="btn btn-sel" style="padding:8px 12px" data-act="queue-recipe" data-id="${sel.id}" title="Add to Action Queue (max 3 tasks)" ${(state.queue || []).length >= 3 ? "disabled" : ""}>
                        + Queue (${view.repeatQty > 0 ? view.repeatQty : 10}x)
                    </button>
                </div>
                <div class="craft-foot">You can make ${maxMake} &nbsp;|&nbsp; ${sec.toFixed(1)}s each &nbsp;|&nbsp; +${Math.max(4, Math.round(sel.labor * (sel.mats && sel.mats.length > 0 ? 1.25 : 1.0)))} Prof</div>`;
        }

        const rkCol = rk.color || "var(--tan-bar)";
        return `
            <div class="folio-hdr">
                <div class="folio-hdr-left">
                    <button class="back-btn" data-act="back-profs" title="Back to all Proficiencies">←</button>
                    <img class="prof-ic" src="${pDef.icon}" alt="" style="border-color:${rkCol}" />
                    <div>
                        <div style="font-size:15px;font-weight:700">${pDef.name}</div>
                        <div class="muted">${fmtNum(pVal)} / ${fmtNum(rk.next)}</div>
                        <div class="folio-xp-bar"><div class="folio-xp-fill" style="width:${pct}%;background:${rkCol}"></div></div>
                    </div>
                </div>
                <div class="folio-rank">
                    <div class="folio-rank-name" style="color:${rkCol}">🛡️ ${rk.tier >= 7 ? "★ " : rk.tier > 0 ? `T${rk.tier} ` : ""}${rk.name}</div>
                    <div class="folio-rank-bon">-${rk.laborRed}% Labor &nbsp; -${rk.timeRed}% Time &nbsp; +${rk.expAdd}% EXP</div>
                </div>
            </div>

            <div class="folio-split">
                <div>
                    <div class="folio-search">
                        <input class="aa-input" id="inp-search" value="${view.search}" placeholder="Search recipes..." />
                        <button class="btn btn-xs ${view.onlyCraftable ? "btn-sel" : ""}" data-act="toggle-craftable">${view.onlyCraftable ? "Craftable" : "All"}</button>
                    </div>
                    <div class="recipe-tree">${treeHtml || '<div class="muted" style="padding:10px">No matching recipes.</div>'}</div>
                    <div class="muted" style="margin-top:8px">${filtered.length} recipes</div>
                </div>
                <div>${inspHtml}</div>
            </div>`;
    }

    function renderBag() {
        const keys = Object.keys(D.ITEMS).filter((k) => {
            const c = D.ITEMS[k].cat;
            if (view.bagFilter === "tools") return c === "tool";
            if (view.bagFilter === "mats") return c === "mat" || c === "proc";
            if (view.bagFilter === "food") return c === "raw" || c === "food";
            if (view.bagFilter === "forge") return c === "forge" || c === "supply";
            return true;
        });

        const cells = keys.map((id) => {
            const it = itemDef(id);
            const qty = state.items[id] || 0;
            return `<div class="bag-cell ${id === view.selectedBagItem ? "sel" : ""} ${qty <= 0 ? "empty" : ""}" style="border-color:${id === view.selectedBagItem ? "var(--copper)" : "transparent"};padding:2px" data-act="sel-bag" data-id="${id}" title="${it.name}">
                ${framedIc(it.icon, it.grade, 42, `<span class="slot-qty ok">${qty}</span>`)}
            </div>`;
        }).join("");

        const sel = itemDef(view.selectedBagItem);
        const qty = state.items[view.selectedBagItem] || 0;
        const prod = findProducerRecipe(view.selectedBagItem);

        const relics = D.BOSSES.filter((b) => b.relicName).map((b) => {
            const owned = hasRelic(b.id);
            return `<div class="relic-cell ${owned ? "owned" : ""}">
                <div class="${owned ? "gold" : "muted"}" style="font-weight:700">${owned ? b.relicName : "???"}</div>
                <div class="${owned ? "green" : "muted"}">${owned ? b.relicBonus : b.name}</div>
            </div>`;
        }).join("");

        return `
            <div class="split-2">
                <div class="box">
                    <div class="sub-tabs">
                        ${[["all", "All"], ["tools", "Rods & Tools"], ["mats", "Materials"], ["food", "Fish & Food"], ["forge", "Forge"]].map(([k, t]) => `<button class="btn btn-xs ${view.bagFilter === k ? "btn-sel" : ""}" data-act="bag-filter" data-id="${k}">${t}</button>`).join("")}
                    </div>
                    <div class="bag-grid">${cells}</div>
                </div>
                <div class="box bag-insp">
                    <div class="craft-item-box">
                        ${framedIc(sel.icon, sel.grade, 48)}
                        <div style="flex:1;min-width:0">
                            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                                <div class="craft-item-name" style="color:${gradeCol(sel.grade)};margin-bottom:0">${sel.name}</div>
                                <button class="btn btn-xs" data-act="item-uses" data-id="${view.selectedBagItem}" title="Inspect all recipes & upgrades that use this item">🔍 Uses</button>
                            </div>
                            <div class="muted" style="margin-top:3px">In Bag: <b style="color:#fff">${qty}</b> • Sell: <span class="gold">${sel.sell > 0 ? fmtGold(sel.sell) : "N/A"}</span></div>
                        </div>
                    </div>
                    <p class="muted bag-desc">${sel.desc}</p>
                    ${TOOL_REPAIR_MAT[view.selectedBagItem] && qty > 0 ? (() => {
                        const td = Math.floor(getToolDur(view.selectedBagItem));
                        const tc = getToolRepairCost(view.selectedBagItem);
                        const matTxt = tc.matId ? ` + ${tc.matQty} ${itemDef(tc.matId).name}` : "";
                        return `<div class="mastery-box" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:6px">
                            <span style="font-size:11.5px">Durability: <b class="${td <= 20 ? "red" : td <= 50 ? "gold" : "green"}">${td}/100</b></span>
                            ${tc.missing > 0 ? `<button class="btn btn-xs btn-copper" data-act="repair-tool" data-id="${view.selectedBagItem}">🔧 Repair (${fmtGold(tc.gold)}${matTxt})</button>` : `<span class="green" style="font-size:11px">Full</span>`}
                        </div>`;
                    })() : ""}
                    <div style="display:flex;flex-direction:column;gap:7px">
                        ${sel.cat === "food" ? `<button class="btn btn-green" data-act="equip-food" data-id="${view.selectedBagItem}">${state.equippedFood === view.selectedBagItem ? "Equipped (Auto-Eat)" : "Equip for Auto-Eat"}</button>` : ""}
                        ${prod ? `<button class="btn btn-purple" data-act="jump-recipe" data-id="${prod.id}">Go to Source (${prod.prof}: ${prod.name})</button>` : ""}
                        ${sel.sell > 0 ? `<button class="btn" data-act="sell-item" data-id="${view.selectedBagItem}" data-qty="1" ${qty > 0 ? "" : "disabled"}>Sell 1 (+${fmtGold(sel.sell)})</button>` : ""}
                        ${sel.sell > 0 ? `<button class="btn btn-copper" data-act="sell-item" data-id="${view.selectedBagItem}" data-qty="${qty}" ${qty > 0 ? "" : "disabled"}>Sell All (+${fmtGold(sel.sell * qty)})</button>` : ""}
                    </div>
                </div>
            </div>
            <div class="box" style="margin-top:12px;border-color:var(--purple)">
                <div class="purple" style="font-weight:700;font-size:13px">World Boss Relics (${countRelics()}/7) — Permanent Account Bonuses</div>
                <div class="relic-grid">${relics}</div>
            </div>`;
    }

    function renderForge() {
        const sDef = D.GEAR_SLOTS.find((s) => s.key === view.selectedSlot) || D.GEAR_SLOTS[0];
        const g = state.gear[sDef.key];
        const gr = D.GRADES[g.grade];
        const tr = D.GEAR_TIERS[g.tier];

        const left = D.GEAR_SLOTS.map((sl) => {
            const sg = state.gear[sl.key];
            const sgr = D.GRADES[sg.grade];
            const str = D.GEAR_TIERS[sg.tier];
            const dur = Math.floor(sg.dur === undefined ? 100 : sg.dur);
            const durCls = dur <= 20 ? "red" : dur <= 50 ? "gold" : "green";
            return `<div class="item-row ${sl.key === view.selectedSlot ? "active" : ""}" style="cursor:pointer" data-act="sel-slot" data-id="${sl.key}" data-tt-gear="${sl.key}">
                <div class="item-row-l">
                    ${framedIc(gearIcon(sl.key, sg.tier), sg.grade, 36)}
                    <div>
                        <div style="font-weight:700;color:${sgr.color};font-size:13px">${str.name} ${sl.label}</div>
                        <div class="muted">[${sgr.name}] +${sg.temper} • ${getSlotGS(sl.key)} GS • <span class="${durCls}">${dur}%</span></div>
                    </div>
                </div>
            </div>`;
        }).join("");

        let body = "";
        if (view.forgeMode === "regrade") {
            const tierMax = tr.maxGrade || 10;
            const atCap = g.grade >= tierMax;
            const nxt = !atCap ? D.GRADES[g.grade + 1] : null;
            const nxtTr = D.GEAR_TIERS[g.tier + 1];
            const odds = getRegradeOdds(g.grade);
            body = `
                <div style="display:flex;justify-content:center;gap:36px;margin:10px 0">
                    <div style="text-align:center">${framedIc(gearIcon(sDef.key, g.tier), g.grade, 50)}<div class="muted" style="margin-top:4px">${gearDisplayName(sDef, g.tier)}</div></div>
                    <div style="text-align:center">${framedIc("icons/scroll.png", 2, 50)}<div class="gold" style="margin-top:4px">Scrolls: ${state.items.scroll || 0}</div></div>
                </div>
                <div style="text-align:center;margin-bottom:10px">
                    <div class="gold" style="font-weight:700">[${gr.name}] → [${nxt ? nxt.name : nxtTr ? `CRAFT ${nxtTr.name}` : "MAX MYTHIC"}] <span class="muted">(Tier Cap: ${D.GRADES[tierMax].name})</span></div>
                    ${atCap
                        ? `<div class="cyan" style="margin:4px 0">${nxtTr ? `Tier [${tr.name}] caps at [${D.GRADES[tierMax].name}]. Craft [${nxtTr.name}] in <b>Craft & Set</b> to unlock [${D.GRADES[tierMax + 1].name}]!` : "MAX MYTHIC REACHED!"}</div>`
                        : `<div>Success: <b>${(odds.succ * 100).toFixed(1)}%</b> &nbsp;|&nbsp; Great (+2): <b>${(odds.great * 100).toFixed(1)}%</b></div>
                           <div class="${odds.canBrk ? "red" : "muted"}" style="font-size:12px">${odds.canBrk ? "WARNING: Failing at Celestial+ downgrades to [Arcane]!" : odds.canDown ? "Downgrades by 1 on fail." : "Safe Zone."}</div>`}
                </div>
                <div class="sub-tabs" style="justify-content:center">
                    <button class="btn btn-xs ${view.selectedCharm === "none" ? "btn-sel" : ""}" data-act="charm" data-id="none">No Charm</button>
                    <button class="btn btn-xs ${view.selectedCharm === "yellow_charm" ? "btn-sel" : ""}" data-act="charm" data-id="yellow_charm">Yellow 1.5x (${state.items.yellow_charm || 0})</button>
                    <button class="btn btn-xs ${view.selectedCharm === "red_charm" ? "btn-sel" : ""}" data-act="charm" data-id="red_charm">Red 2.0x (${state.items.red_charm || 0})</button>
                    <button class="btn btn-xs ${view.useAnchor ? "btn-green" : ""}" data-act="toggle-anchor">Anchor: ${view.useAnchor ? "ON" : "OFF"} (${state.items.anchor || 0})</button>
                </div>
                <div class="sub-tabs" style="justify-content:center">
                    <button class="btn btn-copper" data-act="regrade" ${atCap ? "disabled" : ""}>${atCap ? `Capped (${D.GRADES[tierMax].name})` : `Regrade (${fmtGold(gr.cost)})`}</button>
                    <button class="btn" data-act="auto-regrade" data-id="5" ${atCap || tierMax < 5 ? "disabled" : ""}>Auto → Unique</button>
                    <button class="btn" data-act="auto-regrade" data-id="6" ${atCap || tierMax < 6 ? "disabled" : ""}>Auto → Cel</button>
                </div>`;
        } else if (view.forgeMode === "gem") {
            const gt = D.GEM_TIERS[view.selectedGemTier];
            const gems = g.gems || [];
            const nxtSlot = Math.min(6, gems.length + 1);
            const rate = D.GEM_RATES[nxtSlot - 1] ?? 0.5;
            const costG = (25 + (nxtSlot - 1) * 20) * view.selectedGemTier;
            const sockets = [0, 1, 2, 3, 4, 5].map((i) => {
                const tIdx = gems[i];
                if (!tIdx) return `<div class="item-row muted" style="padding:5px 10px">Empty Lunagem Slot ${i + 1}</div>`;
                const st = D.GEM_TIERS[tIdx];
                return `<div class="item-row" style="padding:5px 10px;color:${st.color}"><div class="item-row-l">${framedIc(itemDef(st.itemId).icon, itemDef(st.itemId).grade, 26)}<span>${st.name} Lunagem (+${st.gs} GS)</span></div></div>`;
            }).join("");
            body = `
                <div class="sub-tabs">${[1, 2, 3].map((t) => `<button class="btn btn-xs ${view.selectedGemTier === t ? "btn-sel" : ""}" data-act="gem-tier" data-id="${t}" title="${D.GEM_TIERS[t].name} Lunagem (+${D.GEM_TIERS[t].gs} GS)">${D.GEM_TIERS[t].name} (${state.items[D.GEM_TIERS[t].itemId] || 0})</button>`).join("")}</div>
                <div class="list-col" style="max-height:220px;margin-bottom:10px">${sockets}</div>
                <div style="text-align:center">
                    <div class="muted" style="margin-bottom:4px">Chance: <b style="color:#fff">${(rate * 100).toFixed(0)}%</b> • Cost: <b class="gold">${fmtGold(costG)}</b></div>
                    <div class="red" style="font-size:11px;margin-bottom:8px">Slots 1-2: 100% Safe • Slots 3-6: 50% (Failure shatters ALL gems in this piece!)</div>
                    <button class="btn btn-copper" data-act="socket-gem">Equip ${gt.name} Lunagem</button>
                </div>`;
        } else if (view.forgeMode === "temper") {
            const fCur = g.frost || 0, curF = D.LUNAFROSTS[fCur], nxtF = D.LUNAFROSTS[fCur + 1];
            body = `
                <div class="box" style="margin-bottom:10px">
                    <div style="font-weight:700">Tempering (+${g.temper}/${D.MAX_TEMPER})</div>
                    <div class="cyan">Chance: ${(getTemperRate(g.temper) * 100).toFixed(0)}% • Cost: ${fmtGold(25 + g.temper * 12)} + 1 Temper (Own: ${state.items.temper || 0})</div>
                    <button class="btn btn-copper" style="margin-top:8px" data-act="temper">Temper ${sDef.label}</button>
                </div>
                <div class="box">
                    <div style="font-weight:700">Lunafrost Enchant (100%)</div>
                    <div class="purple">Current: ${curF.name} (+${curF.gs} GS) → Next: ${nxtF ? `${nxtF.name} (+${nxtF.gs} GS)` : "MAX"}</div>
                    <div class="muted">${nxtF ? `Cost: ${nxtF.costGold}g + ${nxtF.costHonor} Honor` : "Maxed!"}</div>
                    <button class="btn btn-purple" style="margin-top:8px" data-act="frost" ${nxtF ? "" : "disabled"}>Apply Lunafrost</button>
                </div>`;
        } else {
            const nxt = D.GEAR_TIERS[g.tier + 1];
            const prod = nxt && nxt.craftMat ? findProducerRecipe(nxt.craftMat) : null;
            const setCards = Object.entries(D.ARMOR_SETS).map(([k, v]) => `
                <div class="cls-card ${state.armorSet === k ? "active" : ""}" data-act="set-armor" data-id="${k}">
                    <div style="font-weight:700;font-size:12.5px;color:${state.armorSet === k ? "var(--gold)" : "var(--text)"}">${v.name} Set</div>
                    <div class="cyan" style="font-size:11px;margin-top:2px">${v.bonus}</div>
                </div>`).join("");
            const preUnlocked = getHighestTier() >= 4;
            const prefCards = Object.entries(D.SET_PREFIXES).map(([k, v]) => {
                const isAct = preUnlocked && state.prefixPicked && state.setPrefix === k;
                return `<div class="cls-card ${isAct ? "active" : ""}" style="${preUnlocked ? "" : "opacity:0.45"}" data-act="set-prefix" data-id="${k}">
                    <div style="font-weight:700;font-size:12px;color:${isAct ? "var(--gold)" : "var(--text)"}">${v.name}</div>
                    <div class="cyan" style="font-size:10.5px;margin-top:2px">${v.bonus}</div>
                </div>`;
            }).join("");
            body = `
                <div class="box" style="margin-bottom:8px">
                    <div style="font-weight:700;margin-bottom:4px;color:var(--copper)">Armor Set Type (Locked at Character Creation)</div>
                    <div class="cls-grid" style="grid-template-columns:repeat(3,1fr)">${setCards}</div>
                </div>
                <div class="box" style="margin-bottom:8px">
                    <div style="font-weight:700;margin-bottom:4px;color:var(--purple)">Crafted Set Prefix ${preUnlocked ? (state.prefixPicked ? "(Reforge Cost: 15,000g)" : "(1x FREE Choice! Click twice to confirm)") : "(Unlocks at Epherium Tier 4+)"}</div>
                    <div class="cls-grid" style="grid-template-columns:repeat(3,1fr)">${prefCards}</div>
                </div>
                <div class="box" style="margin-bottom:8px">
                    <div class="gold" style="font-weight:700">Craft ${getSetBonus().name} Tier (${gearDisplayName(sDef, g.tier)} — ${g.tier}/7)</div>
                    <div style="margin:6px 0">${nxt ? `Next [${nxt.name}]: <b>${fmtGold(nxt.craftGold)}</b>${nxt.craftMat ? ` + <b>${nxt.matQty} ${itemDef(nxt.craftMat).name}</b> (have ${state.items[nxt.craftMat] || 0})` : ""}` : "MAX TIER [Erenor]!"}</div>
                    <div class="sub-tabs" style="margin-bottom:0">
                        <button class="btn btn-copper" data-act="craft-tier" ${nxt ? "" : "disabled"}>${nxt ? `Craft ${getSetBonus().name} ${nxt.name}` : "MAX"}</button>
                        ${prod ? `<button class="btn btn-xs" data-act="jump-recipe" data-id="${prod.id}">Craft ${itemDef(nxt.craftMat).name} →</button>` : ""}
                    </div>
                </div>`;
        }

        const repSlot = getRepairCost(sDef.key);
        const repAll = getRepairAllSummary();
        const repSlotMatTxt = repSlot.matId ? ` + ${repSlot.matQty} ${itemDef(repSlot.matId).name}` : "";
        const repBar = repAll.damaged > 0 ? `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;background:#1a1714;border:1px solid ${repSlot.missing > 0 && (g.dur || 0) <= 20 ? "var(--red)" : "var(--border)"};border-radius:4px;padding:6px 9px;margin-bottom:10px">
                <div style="font-size:11.5px"><b>Durability:</b> <span class="${(g.dur || 0) <= 20 ? "red" : (g.dur || 0) <= 50 ? "gold" : "green"}">${Math.floor(g.dur === undefined ? 100 : g.dur)}/100</span>${repSlot.missing > 0 ? ` <span class="muted">(Repair: ${fmtGold(repSlot.gold)}${repSlotMatTxt})</span>` : ""}</div>
                <div style="display:flex;gap:5px">
                    ${repSlot.missing > 0 ? `<button class="btn btn-xs btn-copper" data-act="repair-slot" data-id="${sDef.key}">🔧 Repair Slot</button>` : ""}
                    <button class="btn btn-xs btn-green" data-act="repair-all">🔧 Repair All (${fmtGold(repAll.gold)})</button>
                </div>
            </div>` : "";

        return `<div class="split-2" style="grid-template-columns:280px 1fr">
            <div class="box"><div class="list-col">${left}</div></div>
            <div class="box">
                <div class="sub-tabs">${[["regrade", "Regrade"], ["gem", "Lunagems"], ["temper", "Temper/Frost"], ["craft", "Craft & Set"]].map(([k, t]) => `<button class="btn btn-xs ${view.forgeMode === k ? "btn-sel" : ""}" data-act="forge-mode" data-id="${k}">${t}</button>`).join("")}</div>
                ${repBar}
                ${body}
            </div>
        </div>`;
    }

    function renderCombat() {
        const gs = getTotalGS();
        const { maxHp, dps, dr } = getCombatStats();
        if (state.combat.hp > maxHp || state.combat.hp <= 0) state.combat.hp = maxHp;
        const activeBoss = state.active && state.active.mode === "boss" ? D.BOSSES.find((b) => b.id === state.active.id) : null;
        const fDef = D.FOODS.find((f) => f.id === state.equippedFood) || D.FOODS[0];
        const fQty = state.items[fDef.id] || 0;

        const maxGear = getMaxGearStatus();
        const rows = D.BOSSES.map((b) => {
            const unlocked = b.reqMaxGear ? maxGear.ok : (gs >= b.reqGS);
            const running = activeBoss && activeBoss.id === b.id;
            const metaLine = b.reqMaxGear
                ? (unlocked
                    ? `<div class="gold" style="font-weight:700">CHAMBER OPEN! • HP ${fmtNum(b.hp)} • ATK ${b.atk} • ${b.goldMin}-${b.goldMax}g • +${b.honor}H</div>`
                    : `<div class="red" style="font-size:11.5px">SEALED — Req 100% MAX GEAR: ${maxGear.prog}</div>`)
                : `<div class="muted">Req ${b.reqGS} GS • HP ${fmtNum(b.hp)} • ATK ${b.atk} • ${b.goldMin}-${b.goldMax}g • +${b.honor}H</div>`;
            return `<div class="item-row ${running ? "active" : ""}" style="${b.reqMaxGear ? "border-color:var(--gold)" : ""}">
                <div class="item-row-l">
                    <img class="tree-ic" style="width:36px;height:36px;border-color:${b.reqMaxGear ? "var(--gold)" : "var(--red)"}" src="${b.icon}" alt="" />
                    <div>
                        <div style="font-weight:700;${b.reqMaxGear ? "color:var(--gold)" : ""}">${b.name} ${b.relicName && hasRelic(b.id) ? '<span class="gold">[CONQUERED]</span>' : ""}</div>
                        ${metaLine}
                        ${b.relicName ? `<div class="purple" style="font-size:11.5px">Relic: ${b.relicName} (${b.relicBonus})</div>` : ""}
                    </div>
                </div>
                <button class="btn btn-xs ${running ? "btn-danger" : unlocked ? (b.reqMaxGear ? "btn-purple" : "btn-copper") : ""}" data-act="toggle-boss" data-id="${b.id}" ${unlocked ? "" : "disabled"}>${running ? "Retreat" : unlocked ? (b.reqMaxGear ? "Enter Room" : "Fight") : (b.reqMaxGear ? "Sealed" : "Locked")}</button>
            </div>`;
        }).join("");

        const clsSkills = (D.CLASS_SKILLS && D.CLASS_SKILLS[state.classKey]) || D.CLASS_SKILLS.darkrunner;
        const cds = Array.isArray(state.combat.skillCds) ? state.combat.skillCds : [0, 0, 0];
        const skillBar = clsSkills.map((sk, idx) => {
            const rem = Math.max(0, cds[idx] || 0);
            const pct = Math.min(100, Math.max(0, ((sk.cd - rem) / sk.cd) * 100));
            return `<div class="skill-cd-card" title="${sk.desc}">
                <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700">
                    <span style="color:${sk.color}">${sk.name}</span>
                    <span class="muted">${rem > 0.1 ? `${rem.toFixed(1)}s` : "READY"}</span>
                </div>
                <div class="prof-bar" style="margin:4px 0 2px"><div class="prof-bar-fill" style="width:${pct}%;background:${sk.color}"></div></div>
                <div class="muted" style="font-size:10px">${sk.desc}</div>
            </div>`;
        }).join("");

        return `
            <div class="box" style="margin-bottom:8px;display:grid;grid-template-columns:1fr 1fr auto;gap:14px;align-items:center">
                <div>
                    <div class="green" style="font-weight:700">Your HP: ${Math.floor(state.combat.hp)} / ${maxHp}</div>
                    <div class="hp-bar"><div class="hp-green" style="width:${(state.combat.hp / maxHp) * 100}%"></div></div>
                    <div class="gold" style="font-size:11.5px">DPS: ${dps} • DR: ${Math.floor(dr * 100)}% • Relics: ${countRelics()}/7</div>
                </div>
                <div>
                    <div class="red" style="font-weight:700">${activeBoss ? `${activeBoss.name}: ${Math.max(0, Math.floor(state.combat.enemyHp))} / ${activeBoss.hp}` : "Idle (Regenerating HP)"}</div>
                    <div class="hp-bar"><div class="hp-red" style="width:${activeBoss ? Math.max(0, (state.combat.enemyHp / activeBoss.hp) * 100) : 0}%"></div></div>
                    <div class="muted">0 Labor! Auto-Eat < 45% HP</div>
                </div>
                <button class="btn btn-xs ${fQty > 0 ? "btn-sel" : "btn-danger"}" data-act="cycle-food">Auto-Eat: ${fDef.name}<br/>x${fQty} (+${fDef.heal} HP) [Switch]</button>
            </div>
            <div class="skill-cd-row">${skillBar}</div>
            <div class="list-col">${rows}</div>`;
    }

    function renderQuests() {
        const gs = getTotalGS(), pLv = state.prestige || 0;
        const dailies = getTodayDailies();
        const dailyRows = dailies.map((d) => {
            const val = (state.dailies.prog && state.dailies.prog[d.stat]) || 0;
            const claimed = !!(state.dailies.claimed && state.dailies.claimed[d.id]);
            const done = val >= d.target;
            return `<div class="item-row" style="${done && !claimed ? "border-color:var(--cyan)" : ""}">
                <div>
                    <div style="font-weight:600;font-size:12.5px">${d.name} <span class="muted">(${Math.min(val, d.target)}/${d.target})</span></div>
                    <div class="cyan" style="font-size:11px">+${d.rewardGold}g • +${d.rewardGilda} Gilda • +${d.rewardHonor}H • +${d.rewardQty}x ${itemDef(d.rewardItem).name}</div>
                </div>
                <button class="btn btn-xs ${claimed ? "btn-done" : done ? "btn-green" : "btn-prog"}" data-act="claim-daily" data-id="${d.id}" ${claimed || !done ? "disabled" : ""}>${claimed ? "✓ Done" : done ? "Claim" : "In Prog"}</button>
            </div>`;
        }).join("");

        const rows = D.QUESTS.map((q) => {
            const val = getQuestProgress(q), claimed = !!state.claimedQuests[q.id], done = val >= q.target;
            return `<div class="item-row" style="${done && !claimed ? "border-color:var(--green)" : ""}">
                <div>
                    <div style="font-weight:600;font-size:13px">${q.name} <span class="muted">(${Math.min(val, q.target)}/${q.target})</span></div>
                    <div class="gold" style="font-size:11.5px">+${q.rewardGold}g + ${q.rewardQty}x ${itemDef(q.rewardItem).name}</div>
                </div>
                <button class="btn btn-xs ${claimed ? "btn-done" : done ? "btn-green" : val > 0 ? "btn-prog" : "btn-locked"}" data-act="claim-quest" data-id="${q.id}" ${claimed || !done ? "disabled" : ""}>${claimed ? "✓ Done" : done ? "Claim" : val > 0 ? "In Prog" : "Locked"}</button>
            </div>`;
        }).join("");

        return `
            <div class="box" style="margin-bottom:10px;border-color:var(--cyan)">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                    <span class="cyan" style="font-weight:700">Blue Salt Brotherhood Dailies</span>
                    <span class="muted" style="font-size:11px">Resets 00:00 UTC (${state.dailies.day})</span>
                </div>
                <div class="list-col" style="max-height:165px">${dailyRows}</div>
            </div>
            <div class="box" style="margin-bottom:10px"><div style="font-weight:700;margin-bottom:6px" class="gold">Guided Chapters (1–10)</div><div class="list-col" style="max-height:200px">${rows}</div></div>
            <div class="box" style="border-color:var(--purple);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                <div>
                    <div class="purple" style="font-weight:700">Kyrios Soul (Fresh Start Prestige Lv.${pLv})</div>
                    <div class="muted">+${pLv * 30}% Gold, +${pLv * 25}% XP, +${pLv * 8}% Regrade Rate. Reset at 6,000+ GS (keeps Relics).</div>
                </div>
                <div style="display:flex;gap:8px">
                    <button class="btn btn-xs ${view.prestigeConfirm ? "btn-danger" : "btn-purple"}" data-act="prestige" ${gs >= 6000 ? "" : "disabled"}>${view.prestigeConfirm ? "CONFIRM!" : gs >= 6000 ? "Fresh Start" : "Req 6k GS"}</button>
                    <button class="btn btn-xs btn-danger" data-act="hard-reset">${view.resetConfirm ? "CONFIRM RESET?" : "Reset Save"}</button>
                </div>
            </div>`;
    }

    function renderShop() {
        const items = D.SHOP_ITEMS.map((it) => {
            const def = itemDef(it.id);
            const parts = [];
            if (it.costGold > 0) parts.push(`${fmtNum(it.costGold)}g`);
            if (it.costGilda > 0) parts.push(`${fmtNum(it.costGilda)}G`);
            if (it.costHonor > 0) parts.push(`${fmtNum(it.costHonor)} Honor`);
            const p = parts.join(" + ");
            const pCls = (it.costGold === 0 && it.costGilda === 0 && it.costHonor > 0) ? "cyan" : "gold";
            return `<div class="item-row">
                <div class="item-row-l">
                    ${framedIc(def.icon, def.grade, 34)}
                    <div>
                        <div style="font-weight:600;font-size:13px">${it.name} <span class="muted">(Own: ${state.items[it.id] || 0})</span></div>
                        <div class="${pCls}" style="font-size:11.5px">${p}</div>
                    </div>
                </div>
                <div style="display:flex;gap:5px">
                    <button class="btn btn-xs btn-green" data-act="buy" data-id="${it.id}" data-qty="1">Buy 1</button>
                    <button class="btn btn-xs btn-copper" data-act="buy" data-id="${it.id}" data-qty="5">Buy 5</button>
                </div>
            </div>`;
        }).join("");

        const upgs = D.UPGRADES.map((u) => {
            const lvl = state.upgrades[u.id] || 0, max = lvl >= u.max;
            return `<div class="item-row" data-tt-upg="${u.id}">
                <div class="item-row-l">
                    <img class="tree-ic" style="width:32px;height:32px;border-color:var(--cyan)" src="${u.icon}" alt="" />
                    <div>
                        <div style="font-weight:600;font-size:13px">${u.name} <span class="cyan">Lv.${lvl}/${u.max}</span></div>
                        <div class="muted" style="font-size:11px">${u.perk}</div>
                        <div class="gold" style="font-size:11.5px">${max ? "MAX LEVEL" : fmtGold(getUpgradeCost(u))}</div>
                    </div>
                </div>
                <button class="btn btn-xs ${max ? "" : "btn-copper"}" data-act="upgrade" data-id="${u.id}" ${max ? "disabled" : ""}>${max ? "MAX" : "Upgrade"}</button>
            </div>`;
        }).join("");

        return `<div class="split-even">
            <div class="box"><div class="gold" style="font-weight:700;margin-bottom:8px">Merchant Supplies & Gems</div><div class="list-col">${items}</div></div>
            <div class="box"><div class="cyan" style="font-weight:700;margin-bottom:8px">Permanent Upgrades</div><div class="list-col">${upgs}</div></div>
        </div>`;
    }

    function renderLeaderboard() {
        const user = Cloud.getUser();
        const myId = user ? user.id : null;
        const rows = view.leaderboard.length
            ? view.leaderboard.map((p, i) => {
                const clsName = (D.CLASSES[p.classKey] && D.CLASSES[p.classKey].name) || "Darkrunner";
                const rankBadge = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
                const titleTag = p.title ? ` <span class="title-chip">&lt;${escHtml(p.title)}&gt;</span>` : "";
                return `<tr class="clickable ${myId && p.id === myId ? "me" : ""}" data-act="inspect-player" data-id="${escHtml(p.id || "")}" title="Click to Inspect ${escHtml(p.name)}'s Gear & Profile">
                    <td style="font-weight:700">${rankBadge}</td>
                    <td>
                        <div class="lb-player">
                            <img class="lb-avatar" src="${escHtml(p.avatarUrl || "icons/head.png")}" alt="" />
                            <div>
                                <div style="font-weight:700">${escHtml(p.name || "Adventurer")}${titleTag}</div>
                                <div class="muted" style="font-size:10.5px">${clsName}${p.level ? ` • Lv.${p.level}` : ""} • Click to Inspect</div>
                            </div>
                        </div>
                    </td>
                    <td class="gold" style="font-weight:700">${fmtNum(p.gs)} GS</td>
                    <td class="purple">P${p.prestige || 0}</td>
                    <td class="cyan">${p.relics || 0}/7</td>
                    <td style="font-size:11.5px">${escHtml(p.highestGrade || "Grand")}</td>
                </tr>`;
            }).join("")
            : `<tr><td colspan="6" class="muted" style="text-align:center;padding:18px">${view.lbLoading ? "Loading Global Leaderboard..." : view.lbMsg || "No ranked adventurers yet — sign in with Discord to claim #1!"}</td></tr>`;

        const banner = user
            ? `<div class="lb-banner">
                <div style="display:flex;align-items:center;gap:10px">
                    <img class="lb-avatar" style="width:32px;height:32px" src="${escHtml(user.avatarUrl || "icons/head.png")}" alt="" />
                    <div>
                        <div style="font-weight:700;color:var(--green)">Connected as ${escHtml(user.displayName || user.username)}</div>
                        <div class="muted">Automatic Cloud Sync active — your character & rank update automatically across devices.</div>
                    </div>
                </div>
                <div style="display:flex;gap:6px">
                    <button class="btn btn-xs btn-copper" data-act="sync-now">Sync Now</button>
                    <button class="btn btn-xs" data-act="refresh-lb">↻ Refresh</button>
                </div>
            </div>`
            : `<div class="lb-banner">
                <div>
                    <div style="font-weight:700;color:#fff">Play Anywhere & Compete Globally</div>
                    <div class="muted">Sign in with Discord to auto-save your character to the cloud and appear on the Global Leaderboard.</div>
                </div>
                <div style="display:flex;gap:6px;align-items:center">
                    <a class="discord-btn" href="/api/auth/discord">${DISCORD_SVG}<span>Login with Discord</span></a>
                    <button class="btn btn-xs" data-act="refresh-lb">↻ Refresh</button>
                </div>
            </div>`;

        return `
            ${banner}
            <div class="box">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                    <span class="gold" style="font-weight:700;font-size:14px">Global Leaderboard (Top 25)</span>
                    <span class="muted">Ranked by Prestige & Gear Score</span>
                </div>
                <table class="lb-table">
                    <thead><tr><th>Rank</th><th>Adventurer</th><th>Gear Score</th><th>Prestige</th><th>Relics</th><th>Best Grade</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>`;
    }

    function renderChar() {
        const gs = getTotalGS();
        const { maxHp, dps, dr } = getCombatStats();
        const setB = getSetBonus(), clsB = getClassBonus();
        const mana = Math.floor(220 + gs * 0.16 + state.level * 18);
        const baseAttr = 18 + state.level * 2 + Math.floor(gs / 90);
        const pDef = Math.floor(gs * 0.42 * (state.armorSet === "plate" ? 1.35 : 1.0));
        const mDef = Math.floor(gs * 0.42 * (state.armorSet === "cloth" ? 1.35 : 1.0));
        const pDefPct = Math.min(60, dr * 100).toFixed(2);
        const mDefPct = Math.min(60, (dr * (state.armorSet === "cloth" ? 1.25 : 0.9)) * 100).toFixed(2);
        const doneQ = Object.values(state.claimedQuests || {}).filter(Boolean).length;

        const leftSlots = ["head", "chest", "gloves", "cloak", "legs", "boots"];
        const rightSlots = ["neck", "ring", "weapon", "bow"];

        const makeSlot = (key) => {
            const sl = D.GEAR_SLOTS.find((s) => s.key === key);
            const g = state.gear[key];
            const dur = g.dur === undefined ? 100 : g.dur;
            const brkStyle = dur <= 0 ? "box-shadow:inset 0 0 0 2px var(--red);filter:saturate(0.45)" : dur <= 20 ? "box-shadow:inset 0 0 0 1px var(--gold)" : "";
            return `<div class="pd-slot" style="${brkStyle}" data-act="inspect-gear" data-id="${key}" data-tt-gear="${key}">
                ${framedIc(gearIcon(key, g.tier), g.grade, 50, `<span class="slot-qty ok">+${g.temper}</span>`)}
            </div>`;
        };

        // Best owned rod, pickaxe, axe, pitchfork
        const bestRod = [...ROD_ORDER].reverse().find((r) => (state.items[r] || 0) > 0) || null;
        const bestPick = (state.items.pickaxe_2 || 0) > 0 ? "pickaxe_2" : (state.items.pickaxe_1 || 0) > 0 ? "pickaxe_1" : null;
        const bestAxe = (state.items.axe_2 || 0) > 0 ? "axe_2" : (state.items.axe_1 || 0) > 0 ? "axe_1" : null;
        const bestFork = (state.items.pitchfork_2 || 0) > 0 ? "pitchfork_2" : (state.items.pitchfork_1 || 0) > 0 ? "pitchfork_1" : null;

        const toolBox = (id, fallbackLabel) => {
            if (!id) return `<div class="pd-slot" style="opacity:0.3;border:1px dashed var(--border)" title="No ${fallbackLabel} crafted yet (Handicrafts)"></div>`;
            const it = itemDef(id);
            const td = Math.floor(getToolDur(id));
            const brkStyle = td <= 0 ? "box-shadow:inset 0 0 0 2px var(--red);filter:saturate(0.45)" : td <= 20 ? "box-shadow:inset 0 0 0 1px var(--gold)" : "";
            return `<div class="pd-slot" style="${brkStyle}" data-act="open-prof" data-id="handicrafts" title="Equipped: ${it.name} (${td}% Durability)">
                ${framedIc(it.icon, it.grade, 50, `<span class="slot-qty ${td <= 20 ? "miss" : "ok"}">${td}%</span>`)}
            </div>`;
        };

        const respecCost = state.classPicked ? (150 + state.level * 25) : 0;
        const clsCards = Object.entries(D.CLASSES).map(([k, v]) => {
            const isConf = view.classSwapConfirm === k;
            return `<div class="cls-card ${state.classKey === k ? "active" : ""}" style="${isConf ? "border-color:var(--red)" : ""}" data-act="set-class" data-id="${k}">
                <div style="display:flex;justify-content:space-between;align-items:center">
                    <span style="font-weight:700;font-size:12.5px;color:${state.classKey === k ? "var(--gold)" : isConf ? "var(--red)" : "var(--text)"}">${v.name}</span>
                    <span class="${isConf ? "red" : "gold"}" style="font-size:10.5px;font-weight:700">${state.classKey === k ? "Active" : isConf ? `CONFIRM (-${respecCost}g)?` : respecCost > 0 ? `${respecCost}g` : "Free"}</span>
                </div>
                <div class="muted" style="font-size:10px">${v.trees}</div>
                <div class="cyan" style="font-size:11px;margin-top:2px">${v.bonus}</div>
            </div>`;
        }).join("");

        return `<div class="char-sheet">
            <div class="box">
                <div style="color:var(--copper);font-weight:700;font-size:14px;margin-bottom:6px">Character</div>
                <div class="stat-group">
                    <div class="stat-line"><span><img class="curr-ic" src="icons/gilda_star.png" alt="" />Gilda Star</span><span class="gold">${state.gilda}</span></div>
                    <div class="stat-line"><span><img class="curr-ic" src="icons/honor_badge.png" alt="" />Honor</span><span class="purple">${fmtNum(state.honor)}</span></div>
                    <div class="stat-line"><span>World Boss Relics</span><span class="cyan">${countRelics()} / 7</span></div>
                    <div class="stat-line"><span>Kyrios Soul (Prestige)</span><span class="purple">Lv.${state.prestige || 0}</span></div>
                    <div class="stat-line"><span>Time Played</span><span class="cyan">${fmtPlayTime(state.playTimeSec)}</span></div>
                    <div class="muted" style="margin-top:4px">${doneQ} / ${D.QUESTS.length} story chapters completed</div>
                    <button class="btn btn-xs btn-sel" style="width:100%;margin-top:6px" data-act="open-collection">📖 Collection Log (${getCompletionStats().pct}%)</button>
                </div>
                <div class="stat-group">
                    <div class="stat-line"><span>Equipment Points</span><span class="stat-val">${gs.toFixed(1)}</span></div>
                    <div class="stat-line"><span>Health</span><span class="stat-val">${fmtNum(maxHp)}</span></div>
                    <div class="stat-line"><span>Mana</span><span class="stat-val">${fmtNum(mana)}</span></div>
                    <div class="stat-line"><span>Labor Regen</span><span class="stat-val">${getLaborRegen().toFixed(1)} / sec</span></div>
                </div>
                <div class="stat-group">
                    <div class="stat-line"><span>Combat DPS</span><span class="stat-val">${dps.toFixed(1)}</span></div>
                    <div class="stat-line"><span>Physical Defense</span><span class="stat-val">${fmtNum(pDef)} (${pDefPct}%)</span></div>
                    <div class="stat-line"><span>Magic Defense</span><span class="stat-val">${fmtNum(mDef)} (${mDefPct}%)</span></div>
                </div>
                <div class="stat-group attr-grid">
                    <div class="stat-line"><span>Strength</span><span class="stat-val">${baseAttr + (state.classKey === "darkrunner" ? 18 : 0)}</span></div>
                    <div class="stat-line"><span>Spirit</span><span class="stat-val">${baseAttr + (state.classKey === "cleric" ? 22 : 0)}</span></div>
                    <div class="stat-line"><span>Intelligence</span><span class="stat-val">${baseAttr + (state.classKey === "spellsinger" ? 18 : 0)}</span></div>
                    <div class="stat-line"><span>Stamina</span><span class="stat-val">${baseAttr + (state.armorSet === "plate" ? 22 : 6)}</span></div>
                    <div class="stat-line"><span>Agility</span><span class="stat-val">${baseAttr + (state.classKey === "primeval" ? 18 : 0)}</span></div>
                    <div class="stat-line"><span>Attack Speed</span><span class="stat-val">${(100 - Math.min(35, state.level * 0.5 + (state.classKey === "darkrunner" ? 10 : 0))).toFixed(1)}%</span></div>
                </div>
            </div>

            <div class="box">
                <div class="paperdoll">
                    <div class="pd-col">${leftSlots.map(makeSlot).join("")}</div>
                    <div class="pd-center">
                        <div class="pd-lv">${state.level}</div>
                        <div class="pd-name">${escHtml(state.playerName)}</div>
                        ${state.title ? `<div class="title-chip">&lt;${escHtml(state.title)}&gt;</div>` : ""}
                        <div class="pd-emblem">${framedIc(gearIcon("weapon", state.gear.weapon.tier), state.gear.weapon.grade, 60)}</div>
                        <div class="gold" style="font-weight:700;font-size:13.5px">${clsB.name} • ${setB.name}${getPrefixBonus().name ? ` ${getPrefixBonus().name}` : ""}</div>
                        <div class="muted" style="font-size:10.5px">${clsB.trees}</div>
                        <div class="cyan" style="font-size:11.5px">${clsB.bonus}</div>
                        <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;justify-content:center">
                            <button class="btn btn-xs btn-copper" data-act="inspect-gear" data-id="weapon">Forge →</button>
                            <button class="btn btn-xs btn-purple" data-act="open-encyclopedia">📖 Encyclopedia</button>
                            <button class="btn btn-xs" data-act="toggle-skillmgr">${view.showSkillMgr ? "Close Class" : `Class (${respecCost > 0 ? respecCost + "g" : "Free"})`}</button>
                            <button class="btn btn-xs" data-act="toggle-titlemgr">${view.showTitleMgr ? "Close Titles" : "Titles"}</button>
                            ${getRepairAllSummary().damaged > 0 ? `<button class="btn btn-xs btn-green" data-act="repair-all" title="Repair all damaged gear using Gold + Tier materials">🔧 Repair All</button>` : ""}
                        </div>
                    </div>
                    <div class="pd-col">${rightSlots.map(makeSlot).join("")}</div>
                </div>
                ${view.showTitleMgr ? `
                <div style="margin-top:8px">
                    <div style="font-size:12px;font-weight:700;color:var(--gold);margin-bottom:5px">Equipable Titles (Passive Buff + Leaderboard Badge)</div>
                    <div class="cls-grid">${D.TITLES.map((t) => {
                        const unlocked = t.check(state);
                        const active = (state.title || "") === t.id;
                        return `<div class="cls-card ${active ? "active" : ""}" style="${unlocked ? "" : "opacity:0.42;cursor:not-allowed"}" ${unlocked ? `data-act="set-title" data-id="${escHtml(t.id)}"` : ""}>
                            <div style="font-weight:700;font-size:12px;color:${active ? "var(--gold)" : "#fff"}">${t.id ? `&lt;${t.name}&gt;` : "No Title"}</div>
                            <div class="cyan" style="font-size:10.5px;margin-top:1px">${t.bonus || ""}</div>
                            <div class="muted" style="font-size:10px">${unlocked ? (active ? "Equipped" : "Unlocked — Click to equip") : t.reqText}</div>
                        </div>`;
                    }).join("")}</div>
                </div>` : ""}
                ${(view.showSkillMgr || !state.classPicked) ? `
                <div style="margin-top:8px">
                    <div style="font-size:12px;font-weight:700;color:var(--copper)">${state.classPicked ? `Skill Manager — Change Class (${respecCost}g fee)` : "Choose Your Starting Class (Free 1st Pick!)"}</div>
                    <div class="cls-grid">${clsCards}</div>
                </div>` : ""}
                <div class="pd-tools">
                    ${toolBox(bestRod, "Fishing Rod")}
                    ${toolBox(bestPick, "Pickaxe")}
                    ${toolBox(bestAxe, "Logging Axe")}
                    ${toolBox(bestFork, "Farming Pitchfork")}
                </div>
            </div>
        </div>`;
    }

    function renderLand() {
        const lTier = state.land.tier || 1;
        const curLand = D.LAND_TIERS[lTier];
        const nxtLand = D.LAND_TIERS[lTier + 1];
        const now = Date.now();

        const seedCards = D.LAND_CROPS.map((c) => {
            const locked = lTier < c.reqLand;
            const active = view.selectedSeed === c.id;
            const costTxt = `${c.costGold}g${c.inMat ? ` + ${c.inMat.qty} ${itemDef(c.inMat.id).name}` : ""}`;
            return `<div class="seed-card ${active ? "active" : ""} ${locked ? "locked" : ""}" data-act="sel-seed" data-id="${c.id}" title="${c.desc}">
                <img src="${c.icon}" alt="${c.name}" />
                <div style="min-width:0">
                    <div style="font-weight:700;font-size:12px;color:${active ? "var(--gold)" : "var(--text)"}">${c.name}</div>
                    <div class="muted" style="font-size:10.5px">${fmtTimer(c.sec)} • ${costTxt}${locked ? " (16x16+)" : ""}</div>
                </div>
            </div>`;
        }).join("");

        let readyCount = 0;
        const plotsHtml = Array.from({ length: 18 }, (_, i) => {
            if (i >= curLand.plots) {
                return `<div class="plot-cell locked"><div class="muted" style="font-size:10.5px">Locked<br/>Expand Land</div></div>`;
            }
            const pl = state.land.plots[i];
            if (!pl) {
                return `<div class="plot-cell" data-act="plant-plot" data-id="${i}" title="Click to plant selected seed">
                    <div class="muted" style="font-size:20px">+</div>
                    <div class="muted" style="font-size:10.5px">Empty Plot</div>
                </div>`;
            }
            const crop = D.LAND_CROPS.find((c) => c.id === pl.cropId);
            if (!crop) return "";
            const elapsed = (now - pl.plantedAt) / 1000;
            const rem = Math.max(0, crop.sec - elapsed);
            const pct = Math.min(100, (elapsed / crop.sec) * 100);
            const isReady = rem <= 0;
            if (isReady) readyCount++;
            return `<div class="plot-cell ${isReady ? "ready" : ""}" data-act="harvest-plot" data-id="${i}" title="${crop.desc}">
                <img src="${crop.icon}" alt="${crop.name}" />
                <div style="font-size:11px;font-weight:700;color:${isReady ? "var(--green)" : "var(--text)"}">${isReady ? "READY!" : fmtTimer(rem)}</div>
                <div class="prof-bar" style="width:100%;margin:2px 0 0"><div class="prof-bar-fill" style="width:${pct}%;background:${isReady ? "var(--green)" : "var(--copper)"}"></div></div>
            </div>`;
        }).join("");

        const selCrop = D.LAND_CROPS.find((c) => c.id === view.selectedSeed) || D.LAND_CROPS[0];

        return `
            <div class="box" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
                <div style="display:flex;align-items:center;gap:10px">
                    <img class="prof-ic" src="icons/scarecrow.png" alt="" />
                    <div>
                        <div class="gold" style="font-weight:700;font-size:14px">${curLand.name} (${curLand.plots} / 18 Plots)</div>
                        <div class="muted">${curLand.desc} Grows in real time — even offline!</div>
                    </div>
                </div>
                <div style="display:flex;gap:8px;align-items:center">
                    ${nxtLand
                        ? `<button class="btn btn-xs btn-copper" data-act="expand-land">Expand → ${nxtLand.name} (${fmtGold(nxtLand.costGold)} + ${nxtLand.costGilda} Gilda)</button>`
                        : `<span class="green" style="font-weight:700;font-size:12px">MAX ESTATE (18 Plots)</span>`}
                </div>
            </div>

            <div class="seed-strip">${seedCards}</div>

            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap">
                <div class="muted">Selected: <b style="color:var(--gold)">${selCrop.name}</b> — ${selCrop.desc}</div>
                <div style="display:flex;gap:6px">
                    <button class="btn btn-xs btn-copper" data-act="plant-all">Plant All Empty</button>
                    <button class="btn btn-xs btn-green" data-act="harvest-all" ${readyCount > 0 ? "" : "disabled"}>Harvest All Ready (${readyCount})</button>
                </div>
            </div>

            <div class="plot-grid">${plotsHtml}</div>`;
    }

    function plantOnePlot(idx, silent) {
        const crop = D.LAND_CROPS.find((c) => c.id === view.selectedSeed);
        if (!crop || state.land.plots[idx]) return false;
        if ((state.land.tier || 1) < crop.reqLand) { if (!silent) notify(`Requires 16x16 Scarecrow Farm or larger!`); return false; }
        if (state.gold < crop.costGold) { if (!silent) notify(`Need ${fmtGold(crop.costGold)} for ${crop.name} seed.`); return false; }
        if (crop.inMat && (state.items[crop.inMat.id] || 0) < crop.inMat.qty) {
            if (!silent) notify(`Need ${crop.inMat.qty} ${itemDef(crop.inMat.id).name} for ${crop.name}.`);
            return false;
        }
        state.gold -= crop.costGold;
        if (crop.inMat) state.items[crop.inMat.id] -= crop.inMat.qty;
        state.land.plots[idx] = { cropId: crop.id, plantedAt: Date.now() };
        return true;
    }

    function harvestOnePlot(idx, silent) {
        const pl = state.land.plots[idx];
        if (!pl) return false;
        const crop = D.LAND_CROPS.find((c) => c.id === pl.cropId);
        if (!crop) { state.land.plots[idx] = null; return false; }
        if ((Date.now() - pl.plantedAt) / 1000 < crop.sec) return false;
        state.land.plots[idx] = null;
        const qty = crop.outMin + Math.floor(Math.random() * (crop.outMax - crop.outMin + 1));
        state.items[crop.outId] = (state.items[crop.outId] || 0) + qty;
        let extra = `+${qty} ${itemDef(crop.outId).name}`;
        if (crop.bonusOut) {
            state.items[crop.bonusOut.id] = (state.items[crop.bonusOut.id] || 0) + crop.bonusOut.qty;
            extra += ` +${crop.bonusOut.qty} ${itemDef(crop.bonusOut.id).name}`;
        }
        if (crop.tsChance && Math.random() < crop.tsChance * getClassBonus().dropMul) {
            state.items.thunder = (state.items.thunder || 0) + 1;
            extra += " [THUNDERSTRUCK TREE!!]";
            Cloud.announceWorld(`${state.playerName} harvested a [Thunderstruck Tree] on their Land!`, "cyan");
        }
        incDaily("harvests", 1);
        if (crop.prof) {
            const pGain = Math.round(crop.profXp * getSetBonus().profMul * getPrestigeXpMul());
            state.prof[crop.prof] = Math.min(D.MAX_PROF, (state.prof[crop.prof] || 0) + pGain);
            addCharXp(Math.round(pGain * 1.2));
        }
        if (!silent) notify(`Harvested ${crop.name}: ${extra}`);
        return true;
    }

    function renderMain() {
        const mc = document.getElementById("main-content");
        // Preserve scroll positions so clicking items in Bag/Folio/Forge never jumps!
        const prevBagScroll = mc.querySelector(".bag-grid")?.scrollTop || 0;
        const prevTreeScroll = mc.querySelector(".recipe-tree")?.scrollTop || 0;
        const prevListScroll = mc.querySelector(".list-col")?.scrollTop || 0;

        if (view.tab === "profs") mc.innerHTML = renderProfsHub();
        else if (view.tab === "folio") mc.innerHTML = renderFolio();
        else if (view.tab === "land") mc.innerHTML = renderLand();
        else if (view.tab === "bag") mc.innerHTML = renderBag();
        else if (view.tab === "char") mc.innerHTML = renderChar();
        else if (view.tab === "forge") mc.innerHTML = renderForge();
        else if (view.tab === "combat") mc.innerHTML = renderCombat();
        else if (view.tab === "quests") mc.innerHTML = renderQuests();
        else if (view.tab === "shop") mc.innerHTML = renderShop();
        else if (view.tab === "leaderboard") mc.innerHTML = renderLeaderboard();

        const bg = mc.querySelector(".bag-grid"); if (bg) bg.scrollTop = prevBagScroll;
        const tr = mc.querySelector(".recipe-tree"); if (tr) tr.scrollTop = prevTreeScroll;
        const lc = mc.querySelector(".list-col"); if (lc) lc.scrollTop = prevListScroll;
    }

    async function refreshLeaderboard() {
        view.lbLoading = true;
        if (view.tab === "leaderboard") renderMain();
        const res = await Cloud.fetchLeaderboard();
        view.lbLoading = false;
        view.leaderboard = res.list || [];
        view.lbMsg = res.ok ? "" : `Leaderboard offline (${res.reason})`;
        if (view.tab === "leaderboard") renderMain();
    }

    function switchTab(t) {
        view.tab = t;
        view.prestigeConfirm = false;
        view.resetConfirm = false;
        const navKey = (t === "folio") ? "profs" : t;
        document.querySelectorAll(".nav-ic").forEach((b) => b.classList.toggle("active", b.dataset.tab === navKey));
        renderMain();
        if (t === "leaderboard") refreshLeaderboard();
    }

    function jumpToRecipe(recId) {
        const lc = D.LAND_CROPS.find((c) => c.id === recId);
        if (lc) {
            view.selectedSeed = lc.id;
            switchTab("land");
            return;
        }
        const r = D.RECIPES.find((x) => x.id === recId);
        if (!r) return;
        view.activeProf = r.prof;
        view.selectedRecipe = r.id;
        view.search = "";
        view.onlyCraftable = false;
        switchTab("folio");
    }

    // ---------- Inspect Player Modal ----------
    async function openInspectPlayer(id) {
        if (!id) return;
        const modal = document.getElementById("inspect-modal");
        const body = document.getElementById("inspect-modal-body");
        if (!modal || !body) return;
        body.innerHTML = `<div style="padding:24px;text-align:center" class="muted">Inspecting adventurer...</div>`;
        modal.classList.remove("hidden");
        const res = await Cloud.inspectPlayer(id);
        if (!res.ok || !res.profile) {
            body.innerHTML = `<div style="padding:18px;text-align:center"><div class="red" style="margin-bottom:10px">Could not inspect player (${escHtml(res.reason || "offline")}).</div><button class="btn btn-xs" id="inspect-close-btn">Close</button></div>`;
            return;
        }
        const p = res.profile;
        const clsB = D.CLASSES[p.classKey] || D.CLASSES.darkrunner;
        const setB = D.ARMOR_SETS[p.armorSet] || D.ARMOR_SETS.leather;
        const leftSlots = ["head", "chest", "gloves", "cloak", "legs", "boots"];
        const rightSlots = ["neck", "ring", "weapon", "bow"];
        const makeSlot = (key) => {
            const g = (p.gear && p.gear[key]) || { tier: 1, grade: 1, temper: 0, gems: [] };
            const gr = D.GRADES[g.grade] || D.GRADES[1];
            const tr = D.GEAR_TIERS[g.tier] || D.GEAR_TIERS[1];
            const sl = D.GEAR_SLOTS.find((s) => s.key === key);
            return `<div class="pd-slot" title="[${gr.name}] ${tr.name} ${sl ? sl.label : key} +${g.temper || 0} (${(g.gems || []).length}/6 Gems)">
                ${framedIc(gearIcon(key, g.tier), g.grade, 50, `<span class="slot-qty ok">+${g.temper || 0}</span>`)}
            </div>`;
        };
        const relicsCnt = Object.values(p.relics || {}).filter(Boolean).length;
        const topProfs = D.PROFICIENCIES
            .map((pr) => ({ name: pr.name, val: (p.prof && p.prof[pr.id]) || 0 }))
            .sort((a, b) => b.val - a.val).slice(0, 4);

        body.innerHTML = `
            <div class="cc-hdr" style="margin-bottom:10px">
                <div style="display:flex;align-items:center;gap:10px">
                    <img class="lb-avatar" style="width:36px;height:36px" src="${escHtml(p.avatarUrl || "icons/head.png")}" alt="" />
                    <div>
                        <div style="font-size:16px;font-weight:700;color:var(--green)">${escHtml(p.name)} ${p.title ? `<span class="title-chip">&lt;${escHtml(p.title)}&gt;</span>` : ""}</div>
                        <div class="muted">Lv.${p.level} • ${clsB.name} (${setB.name}) • <b class="gold">${fmtNum(p.gs)} GS</b> • <span class="purple">P${p.prestige}</span></div>
                    </div>
                </div>
                <button class="btn btn-xs" id="inspect-close-btn">✕ Close</button>
            </div>
            <div class="paperdoll">
                <div class="pd-col">${leftSlots.map(makeSlot).join("")}</div>
                <div class="pd-center">
                    <div class="pd-lv">${p.level}</div>
                    <div class="pd-emblem">${framedIc(gearIcon("weapon", (p.gear && p.gear.weapon && p.gear.weapon.tier) || 1), (p.gear && p.gear.weapon && p.gear.weapon.grade) || 1, 60)}</div>
                    <div class="gold" style="font-weight:700">${fmtNum(p.gs)} GS</div>
                    <div class="purple" style="font-size:11.5px">Relics: ${relicsCnt}/7 • Bosses: ${fmtNum(p.bossesKilled || 0)}</div>
                    <div class="muted" style="font-size:11px">Land: ${(D.LAND_TIERS[p.landTier] && D.LAND_TIERS[p.landTier].name) || "8x8"}</div>
                    <div style="margin-top:6px;width:100%;text-align:left;font-size:11px">
                        ${topProfs.map((tp) => `<div class="stat-line"><span class="muted">${tp.name}</span><span class="cyan">${fmtNum(tp.val)}</span></div>`).join("")}
                    </div>
                </div>
                <div class="pd-col">${rightSlots.map(makeSlot).join("")}</div>
            </div>`;
    }

    document.getElementById("inspect-modal").addEventListener("click", (e) => {
        if (e.target.id === "inspect-modal" || e.target.closest("#inspect-close-btn")) {
            document.getElementById("inspect-modal").classList.add("hidden");
            return;
        }
        const el = e.target.closest("[data-act]");
        if (!el) return;
        const act = el.dataset.act, id = el.dataset.id;
        if (act === "uses-jump-recipe") {
            document.getElementById("inspect-modal").classList.add("hidden");
            jumpToRecipe(id);
        } else if (act === "uses-jump-forge") {
            document.getElementById("inspect-modal").classList.add("hidden");
            view.forgeMode = "craft";
            switchTab("forge");
        } else if (act === "uses-jump-land") {
            document.getElementById("inspect-modal").classList.add("hidden");
            view.selectedSeed = id;
            switchTab("land");
        }
    });

    // ---------- Character Creation Wizard ----------
    function openCharCreate() {
        const user = Cloud.getUser();
        view.ccDraft = {
            name: (user && (user.displayName || user.username)) || (state.playerName !== "Adventurer" ? state.playerName : "") || "",
            classKey: state.classKey || "darkrunner",
            armorSet: state.armorSet || "leather",
            kitId: state.starterKit || "fishing",
        };
        renderCharCreate();
        document.getElementById("char-create-modal").classList.remove("hidden");
    }

    function renderCharCreate() {
        const box = document.getElementById("cc-card-body");
        if (!box) return;
        const d = view.ccDraft;
        const user = Cloud.getUser();

        const clsHtml = Object.entries(D.CLASSES).map(([k, v]) => `
            <div class="cc-opt ${d.classKey === k ? "active" : ""}" data-cc="class" data-val="${k}">
                <div style="display:flex;justify-content:space-between;align-items:center">
                    <span style="font-weight:700;color:${d.classKey === k ? "var(--gold)" : "#fff"}">${v.name}</span>
                    <span class="muted" style="font-size:10.5px">${v.trees}</span>
                </div>
                <div class="cyan" style="font-size:11.5px;margin-top:3px">${v.bonus}</div>
            </div>`).join("");

        const setHtml = Object.entries(D.ARMOR_SETS).map(([k, v]) => `
            <div class="cc-opt ${d.armorSet === k ? "active" : ""}" data-cc="armor" data-val="${k}">
                <div style="font-weight:700;color:${d.armorSet === k ? "var(--gold)" : "#fff"}">${v.name}</div>
                <div class="cyan" style="font-size:11px;margin-top:2px">${v.bonus}</div>
            </div>`).join("");

        const kitHtml = D.STARTER_KITS.map((k) => `
            <div class="cc-opt ${d.kitId === k.id ? "active" : ""}" data-cc="kit" data-val="${k.id}">
                <div class="cc-kit-top">
                    <img class="cc-kit-ic" src="${k.icon}" alt="${k.name}" />
                    <div>
                        <div style="font-weight:700;color:${d.kitId === k.id ? "var(--gold)" : "#fff"}">${k.name} <span class="muted">(${k.prof})</span></div>
                        <div class="muted" style="font-size:11px">${k.tagline}</div>
                    </div>
                </div>
                <div class="cc-perks">${k.perks.map((p) => `<span class="cc-perk-pill">${p}</span>`).join("")}</div>
            </div>`).join("");

        box.innerHTML = `
            <div class="cc-hdr">
                <div>
                    <div style="font-size:18px;font-weight:700;color:var(--gold)">Create Your Adventurer</div>
                    <div class="muted">Choose your ArcheAge class, armor specialization, and starting proficiency kit.</div>
                </div>
                ${user
                    ? `<div class="discord-user"><img class="discord-avatar" src="${escHtml(user.avatarUrl || "icons/head.png")}" alt="" /><span class="green" style="font-weight:700">${escHtml(user.displayName || user.username)}</span></div>`
                    : `<a class="discord-btn" href="/api/auth/discord">${DISCORD_SVG}<span>Login with Discord</span></a>`}
            </div>

            <div class="cc-sec">
                <div class="cc-label">1. Character Name</div>
                <input class="aa-input" id="cc-name-inp" value="${escHtml(d.name)}" placeholder="Enter your adventurer name..." maxlength="20" />
            </div>

            <div class="cc-sec">
                <div class="cc-label">2. Starting Class (Respec later via Skill Manager)</div>
                <div class="cc-grid-4">${clsHtml}</div>
            </div>

            <div class="cc-sec">
                <div class="cc-label">3. Armor Set Specialization</div>
                <div class="cc-grid-3">${setHtml}</div>
            </div>

            <div class="cc-sec">
                <div class="cc-label">4. Starting Proficiency & Tool Kit</div>
                <div class="cc-grid-4">${kitHtml}</div>
            </div>

            <div class="cc-foot">
                <div class="muted" style="font-size:11.5px">${user ? "Your character will auto-sync to your Discord account." : "Playing as Guest — you can link Discord anytime to sync & rank!"}</div>
                <button class="btn btn-copper" id="cc-start-btn" style="padding:10px 22px;font-size:14px">Start Adventure →</button>
            </div>`;
    }

    function finishCharCreate() {
        const d = view.ccDraft;
        const nameInp = document.getElementById("cc-name-inp");
        const finalName = ((nameInp && nameInp.value) || d.name || "Adventurer").trim().slice(0, 20) || "Adventurer";
        const kit = D.STARTER_KITS.find((k) => k.id === d.kitId) || D.STARTER_KITS[0];

        state.playerName = finalName;
        state.classKey = d.classKey;
        state.classPicked = true;
        state.armorSet = d.armorSet;
        state.starterKit = kit.id;
        state.characterCreated = true;

        // Apply Starter Kit rewards
        state.prof[kit.prof] = Math.min(D.MAX_PROF, (state.prof[kit.prof] || 0) + (kit.profXp || 500));
        if (kit.goldBonus) state.gold += kit.goldBonus;
        Object.entries(kit.items || {}).forEach(([itemId, qty]) => {
            state.items[itemId] = (state.items[itemId] || 0) + qty;
        });

        document.getElementById("char-create-modal").classList.add("hidden");
        saveLocal();
        syncCloudNow(false);

        if (kit.startTab === "land") {
            switchTab("land");
        } else {
            view.activeProf = kit.prof;
            const first = D.RECIPES.find((r) => r.prof === kit.prof);
            if (first) view.selectedRecipe = first.id;
            switchTab("folio");
        }
        notify(`Welcome, ${finalName}! Started as ${D.CLASSES[state.classKey].name} (${kit.name} Kit)!`);
        renderChrome();
    }

    document.getElementById("char-create-modal").addEventListener("input", (e) => {
        if (e.target.id === "cc-name-inp") view.ccDraft.name = e.target.value;
    });
    document.getElementById("char-create-modal").addEventListener("click", (e) => {
        if (e.target.closest("#cc-start-btn")) { finishCharCreate(); return; }
        const opt = e.target.closest("[data-cc]");
        if (!opt) return;
        const inp = document.getElementById("cc-name-inp");
        if (inp) view.ccDraft.name = inp.value;
        const kind = opt.dataset.cc, val = opt.dataset.val;
        if (kind === "class") view.ccDraft.classKey = val;
        else if (kind === "armor") view.ccDraft.armorSet = val;
        else if (kind === "kit") view.ccDraft.kitId = val;
        renderCharCreate();
    });

    // ---------- Event Listeners ----------
    document.getElementById("foot-nav").addEventListener("click", (e) => {
        const b = e.target.closest(".nav-ic");
        if (b) switchTab(b.dataset.tab);
    });
    document.getElementById("discord-area").addEventListener("click", async (e) => {
        if (e.target.closest("#btn-discord-logout")) {
            if (state.characterCreated && Cloud.isLoggedIn()) {
                saveLocal();
                await syncCloudNow(false);
            }
            await Cloud.logout();
            loadLocal(null);
            renderChrome();
            renderMain();
            if (!state.characterCreated) openCharCreate();
            notify("Signed out of Discord (switched to local guest storage).");
        }
    });
    document.getElementById("offline-close-btn").addEventListener("click", () => document.getElementById("offline-modal").classList.add("hidden"));
    document.getElementById("btn-stop-task").addEventListener("click", () => { state.active = null; state.progress = 0; saveLocal(); syncCloudNow(false); notify("Stopped running task."); renderChrome(); });

    document.getElementById("event-go-btn").addEventListener("click", () => {
        const ev = getEventDef();
        if (!ev) return;
        if (ev.prof) { view.activeProf = ev.prof; switchTab("folio"); }
        else switchTab(ev.tab);
    });

    document.getElementById("btn-drink-lp").addEventListener("click", () => {
        if ((state.items.workers_comp || 0) <= 0) { notify("No Worker's Compensation! Buy in Shop."); return; }
        state.items.workers_comp -= 1;
        state.labor = Math.min(getMaxLabor(), state.labor + 1000);
        saveLocal(); notify("Drank Worker's Compensation (+1,000 LP)!");
        renderChrome(); renderMain();
    });

    document.getElementById("main-content").addEventListener("input", (e) => {
        if (e.target.id === "inp-search") { view.search = e.target.value; renderMain(); document.getElementById("inp-search")?.focus(); }
        if (e.target.id === "inp-repeat") { view.repeatQty = Math.max(0, parseInt(e.target.value, 10) || 1); }
    });

    (document.querySelector(".page-layout") || document.body).addEventListener("click", async (e) => {
        const el = e.target.closest("[data-act]");
        if (!el) return;
        const act = el.dataset.act, id = el.dataset.id;

        if (act === "open-prof") {
            view.activeProf = id;
            const first = D.RECIPES.find((r) => r.prof === id);
            if (first) view.selectedRecipe = first.id;
            view.search = "";
            switchTab("folio");
            return;
        } else if (act === "back-profs") { switchTab("profs"); return; }
        else if (act === "toggle-group") { view.collapsed[id] = !view.collapsed[id]; }
        else if (act === "toggle-craftable") { view.onlyCraftable = !view.onlyCraftable; }
        else if (act === "sel-recipe") { view.selectedRecipe = id; }
        else if (act === "jump-recipe") { jumpToRecipe(id); return; }
        else if (act === "set-rep") {
            const rec = D.RECIPES.find((r) => r.id === view.selectedRecipe);
            if (id === "max" && rec) view.repeatQty = Math.max(1, getMaxCraftable(rec));
            else view.repeatQty = Number(id);
        } else if (act === "start-recipe") {
            const rec = D.RECIPES.find((r) => r.id === id);
            if (!rec || getMaxCraftable(rec) <= 0) { notify("Missing Labor, Proficiency, Tool, or Materials!"); return; }
            const rem = view.repeatQty === 0 ? 0 : Math.min(view.repeatQty, getMaxCraftable(rec));
            state.active = { mode: "recipe", id: rec.id, remaining: rem };
            state.progress = 0;
            saveLocal(); syncCloudNow(false);
            notify(`Started ${rec.name}...`);
        } else if (act === "sel-seed") { view.selectedSeed = id; }
        else if (act === "plant-plot") {
            if (plantOnePlot(Number(id), false)) { saveLocal(); notify(`Planted ${D.LAND_CROPS.find((c) => c.id === view.selectedSeed).name}!`); }
        } else if (act === "harvest-plot") {
            if (harvestOnePlot(Number(id), false)) saveLocal();
        } else if (act === "plant-all") {
            let n = 0;
            for (let i = 0; i < state.land.plots.length; i++) {
                if (!state.land.plots[i] && plantOnePlot(i, true)) n++;
            }
            if (n > 0) { saveLocal(); notify(`Planted ${n}x ${D.LAND_CROPS.find((c) => c.id === view.selectedSeed).name} on your Land!`); }
            else notify("No empty plots or missing Gold/Materials!");
        } else if (act === "harvest-all") {
            let n = 0;
            for (let i = 0; i < state.land.plots.length; i++) {
                if (harvestOnePlot(i, true)) n++;
            }
            if (n > 0) { saveLocal(); notify(`Harvested ${n} ready plots from your Land!`); }
        } else if (act === "expand-land") {
            const nxt = D.LAND_TIERS[(state.land.tier || 1) + 1];
            if (!nxt) return;
            if (state.gold < nxt.costGold || state.gilda < nxt.costGilda) {
                notify(`Need ${fmtGold(nxt.costGold)} + ${nxt.costGilda} Gilda for ${nxt.name}!`);
                return;
            }
            state.gold -= nxt.costGold; state.gilda -= nxt.costGilda;
            state.land.tier = nxt.tier;
            while (state.land.plots.length < nxt.plots) state.land.plots.push(null);
            saveLocal();
            notify(`Purchased ${nxt.name}! You now own ${nxt.plots} real-time plots!`);
        } else if (act === "bag-filter") { view.bagFilter = id; }
        else if (act === "sel-bag") { view.selectedBagItem = id; }
        else if (act === "equip-food") { state.equippedFood = id; saveLocal(); notify(`Equipped ${itemDef(id).name} for Auto-Eat!`); }
        else if (act === "sell-item") {
            const def = itemDef(id), n = Math.min(state.items[id] || 0, Number(el.dataset.qty) || 1);
            if (def.sell > 0 && n > 0) {
                state.items[id] -= n; state.gold += n * def.sell; state.stats.totalGold += n * def.sell;
                saveLocal(); notify(`Sold ${n}x ${def.name} for +${fmtGold(n * def.sell)}!`);
            }
        } else if (act === "sel-slot") { view.selectedSlot = id; }
        else if (act === "inspect-gear") { view.selectedSlot = id; switchTab("forge"); return; }
        else if (act === "forge-mode") { view.forgeMode = id; }
        else if (act === "charm") { view.selectedCharm = id; }
        else if (act === "toggle-anchor") { view.useAnchor = !view.useAnchor; }
        else if (act === "gem-tier") { view.selectedGemTier = Number(id); }
        else if (act === "regrade") { doRegrade(false); saveLocal(); }
        else if (act === "auto-regrade") {
            const target = Number(id); let t = 0;
            while (state.gear[view.selectedSlot].grade < target && t < 40) { if (!doRegrade(true)) break; t++; }
            saveLocal(); notify(`Auto-Regrade (${t} tries): [${D.GRADES[state.gear[view.selectedSlot].grade].name}]`);
        } else if (act === "socket-gem") {
            const g = state.gear[view.selectedSlot], tIdx = view.selectedGemTier, gt = D.GEM_TIERS[tIdx];
            if ((state.items[gt.itemId] || 0) < 1) { notify(`Need 1 ${gt.name} Lunagem.`); return; }
            let idx = g.gems.length;
            if (idx >= D.MAX_GEMS) {
                let lowI = -1, lowT = tIdx;
                g.gems.forEach((v, i) => { if (v < lowT) { lowT = v; lowI = i; } });
                if (lowI < 0) { notify(`All 6 sockets already >= ${gt.name}!`); return; }
                idx = lowI;
            }
            const costG = (25 + idx * 20) * tIdx;
            if (state.gold < costG) { notify(`Need ${fmtGold(costG)}.`); return; }
            state.gold -= costG; state.items[gt.itemId] -= 1;
            if (Math.random() < (D.GEM_RATES[idx] ?? 0.50)) {
                g.gems[idx] = tIdx;
                if (window.AA_SFX) window.AA_SFX.regradeSuccess();
                notify(`${gt.name} Socketed on slot ${idx + 1}/6 (+${gt.gs} GS)!`);
            } else {
                const lost = g.gems.length; g.gems = [];
                if (window.AA_SFX) window.AA_SFX.gemShatter();
                notify(`SHATTERED!! ${gt.name} failed on slot ${idx + 1}/6 — ALL ${lost} socketed gems broke!`);
            }
            saveLocal();
        } else if (act === "temper") {
            const g = state.gear[view.selectedSlot], costG = 25 + g.temper * 12;
            if (g.temper >= D.MAX_TEMPER || (state.items.temper || 0) < 1 || state.gold < costG) return;
            state.gold -= costG; state.items.temper -= 1;
            incDaily("forges", 1);
            if (Math.random() < getTemperRate(g.temper)) { g.temper += 1; notify(`Temper SUCCESS (+${g.temper})!`); }
            else notify(`Temper failed (stayed +${g.temper}).`);
            saveLocal();
        } else if (act === "frost") {
            const g = state.gear[view.selectedSlot], nxt = D.LUNAFROSTS[(g.frost || 0) + 1];
            if (!nxt || state.gold < nxt.costGold || state.honor < nxt.costHonor) return;
            state.gold -= nxt.costGold; state.honor -= nxt.costHonor; g.frost = (g.frost || 0) + 1;
            saveLocal(); notify(`Applied ${nxt.name} (+${nxt.gs} GS)!`);
        } else if (act === "craft-tier") {
            const g = state.gear[view.selectedSlot], nxt = D.GEAR_TIERS[g.tier + 1];
            if (!nxt || state.gold < nxt.craftGold || (nxt.craftMat && (state.items[nxt.craftMat] || 0) < nxt.matQty)) { notify("Missing Gold or Materials!"); return; }
            state.gold -= nxt.craftGold; if (nxt.craftMat) state.items[nxt.craftMat] -= nxt.matQty;
            g.tier += 1; markDiscovered("tiers", g.tier); saveLocal();
            if (window.AA_SFX) window.AA_SFX.regradeSuccess();
            notify(`Crafted & Equipped [${nxt.name}]!`);
            if (g.tier >= 7) {
                const sDef = D.GEAR_SLOTS.find((s) => s.key === view.selectedSlot);
                Cloud.announceWorld(`${state.playerName} crafted an [Erenor] ${sDef ? sDef.label : "Gear"}!`, "gold");
            }
        } else if (act === "set-armor") {
            if (state.characterCreated) { notify("Armor Set is permanent for this character (chosen at Character Creation)!"); return; }
            state.armorSet = id; saveLocal();
        }
        else if (act === "set-prefix") {
            if (getHighestTier() < 4) { notify("Craft any [Epherium] (Tier 4+) piece first to unlock Set Prefixes!"); return; }
            if (state.prefixPicked && state.setPrefix === id) { notify(`Already using [${D.SET_PREFIXES[id].name}] Set Prefix!`); return; }
            if (!state.prefixPicked) {
                if (view.prefixSwapConfirm !== id) {
                    view.prefixSwapConfirm = id;
                    notify(`Click [${D.SET_PREFIXES[id].name}] AGAIN to CONFIRM your 1x FREE Set Prefix! (Reforge later: ${fmtGold(PREFIX_REFORGE_COST)})`);
                    return;
                }
                state.setPrefix = id; state.prefixPicked = true; view.prefixSwapConfirm = null; saveLocal();
                notify(`Locked Set Prefix: [${D.SET_PREFIXES[id].name}] (${D.SET_PREFIXES[id].bonus})!`);
                return;
            }
            if (view.prefixSwapConfirm !== id) {
                view.prefixSwapConfirm = id;
                notify(`Click [${D.SET_PREFIXES[id].name}] AGAIN to Reforge Set Prefix for ${fmtGold(PREFIX_REFORGE_COST)}!`);
                return;
            }
            if (state.gold < PREFIX_REFORGE_COST) {
                view.prefixSwapConfirm = null;
                notify(`Need ${fmtGold(PREFIX_REFORGE_COST)} to Reforge Set Prefix!`);
                return;
            }
            state.gold -= PREFIX_REFORGE_COST;
            state.setPrefix = id; view.prefixSwapConfirm = null; saveLocal();
            notify(`Reforged Set Prefix to [${D.SET_PREFIXES[id].name}] (-${fmtGold(PREFIX_REFORGE_COST)})!`);
        } else if (act === "open-encyclopedia") {
            const modal = document.getElementById("inspect-modal");
            const body = document.getElementById("inspect-modal-body");
            if (!modal || !body) return;
            const tierRows = [1, 2, 3, 4, 5, 6, 7].map((t) => {
                const td = D.GEAR_TIERS[t];
                const icons = ["head", "chest", "gloves", "legs", "boots", "weapon", "bow"].map((sk) => framedIc(gearIcon(sk, t), Math.min(10, t + 2), 34)).join("");
                const costTxt = td.craftGold > 0 ? `${fmtGold(td.craftGold)}${td.craftMat ? ` + ${td.matQty}x ${itemDef(td.craftMat).name}` : ""}` : "Starter Gear";
                return `<div class="box" style="margin-bottom:8px">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                        <span class="gold" style="font-weight:700">Tier ${t}: ${td.name}${t >= 4 ? " (Supports Prefixes!)" : ""}</span>
                        <span class="cyan" style="font-size:11.5px">${td.gsMul.toFixed(2)}x GS • ${costTxt}</span>
                    </div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap">${icons}</div>
                </div>`;
            }).join("");
            const prefHtml = Object.entries(D.SET_PREFIXES).map(([k, v]) => `
                <div class="cls-card">
                    <div class="gold" style="font-weight:700;font-size:12px">Epherium / Delphinad / Ayanad ${v.name}</div>
                    <div class="cyan" style="font-size:11px;margin-top:2px">${v.bonus}</div>
                </div>`).join("");
            body.innerHTML = `
                <div class="cc-hdr" style="margin-bottom:10px">
                    <div>
                        <div style="font-size:17px;font-weight:700;color:var(--gold)">📖 Armor & Tier Encyclopedia</div>
                        <div class="muted">Inspect all 7 Gear Tiers and Epherium+ Set Prefixes (Flame, Lightning, Life, Earth, Wave, Gale).</div>
                    </div>
                    <button class="btn btn-xs" id="inspect-close-btn">✕ Close</button>
                </div>
                <div class="cc-label">Crafted Set Prefixes (Unlock at Tier 4 Epherium+)</div>
                <div class="cls-grid" style="margin-bottom:12px">${prefHtml}</div>
                <div class="cc-label">All 7 Gear Tiers (Quest → Erenor)</div>
                <div style="max-height:310px;overflow-y:auto;padding-right:4px">${tierRows}</div>`;
            modal.classList.remove("hidden");
            return;
        }
        else if (act === "toggle-skillmgr") { view.showSkillMgr = !view.showSkillMgr; view.showTitleMgr = false; }
        else if (act === "toggle-titlemgr") { view.showTitleMgr = !view.showTitleMgr; view.showSkillMgr = false; }
        else if (act === "set-title") {
            const tDef = D.TITLES.find((t) => t.id === id);
            if (tDef && tDef.check(state)) {
                state.title = tDef.id;
                view.showTitleMgr = false;
                saveLocal();
                notify(tDef.id ? `Equipped title <${tDef.name}>!` : "Removed title.");
            }
        }
        else if (act === "claim-daily") {
            ensureDailies();
            const d = D.DAILY_POOL.find((x) => x.id === id);
            const prog = (state.dailies.prog && state.dailies.prog[d.stat]) || 0;
            if (!d || state.dailies.claimed[id] || prog < d.target) return;
            state.dailies.claimed[id] = true;
            state.gold += d.rewardGold; state.gilda += d.rewardGilda; state.honor += d.rewardHonor;
            state.items[d.rewardItem] = (state.items[d.rewardItem] || 0) + d.rewardQty;
            saveLocal();
            notify(`Daily Claimed! +${d.rewardGold}g, +${d.rewardGilda} Gilda, +${d.rewardHonor}H, +${d.rewardQty}x ${itemDef(d.rewardItem).name}`);
        }
        else if (act === "inspect-player") { openInspectPlayer(id); return; }
        else if (act === "item-uses") { openItemUsesModal(id); return; }
        else if (act === "repair-slot") {
            const c = getRepairCost(id);
            if (c.missing <= 0) return;
            if (state.gold < c.gold) { notify(`Need ${fmtGold(c.gold)} to repair!`); return; }
            if (c.matId && (state.items[c.matId] || 0) < c.matQty) { notify(`Need ${c.matQty}x ${itemDef(c.matId).name} to repair!`); return; }
            state.gold -= c.gold;
            if (c.matId) state.items[c.matId] -= c.matQty;
            state.gear[id].dur = 100;
            saveLocal();
            notify(`Repaired ${id} to 100% (-${fmtGold(c.gold)}${c.matId ? `, -${c.matQty}x ${itemDef(c.matId).name}` : ""})!`);
        } else if (act === "repair-tool") {
            const c = getToolRepairCost(id);
            if (c.missing <= 0) return;
            if (state.gold < c.gold) { notify(`Need ${fmtGold(c.gold)} to repair ${itemDef(id).name}!`); return; }
            if (c.matId && (state.items[c.matId] || 0) < c.matQty) { notify(`Need ${c.matQty}x ${itemDef(c.matId).name} to repair ${itemDef(id).name}!`); return; }
            state.gold -= c.gold;
            if (c.matId) state.items[c.matId] -= c.matQty;
            if (!state.toolDur) state.toolDur = {};
            state.toolDur[id] = 100;
            saveLocal();
            notify(`Repaired ${itemDef(id).name} to 100% (-${fmtGold(c.gold)}${c.matId ? `, -${c.matQty}x ${itemDef(c.matId).name}` : ""})!`);
        } else if (act === "repair-all") {
            const sum = getRepairAllSummary();
            if (sum.damaged <= 0) return;
            if (state.gold < sum.gold) { notify(`Need ${fmtGold(sum.gold)} to repair all gear!`); return; }
            for (const [mId, q] of Object.entries(sum.mats)) {
                if ((state.items[mId] || 0) < q) { notify(`Need ${q}x ${itemDef(mId).name} to repair all gear!`); return; }
            }
            state.gold -= sum.gold;
            for (const [mId, q] of Object.entries(sum.mats)) state.items[mId] -= q;
            D.GEAR_SLOTS.forEach((s) => { if (state.gear[s.key]) state.gear[s.key].dur = 100; });
            saveLocal();
            const matStr = Object.entries(sum.mats).map(([mId, q]) => `-${q}x ${itemDef(mId).name}`).join(", ");
            notify(`Repaired all ${sum.damaged} gear pieces (-${fmtGold(sum.gold)}${matStr ? `, ${matStr}` : ""})!`);
        }
        else if (act === "set-class") {
            if (state.classKey === id && state.classPicked) { view.classSwapConfirm = null; view.showSkillMgr = false; return; }
            const fee = state.classPicked ? (150 + state.level * 25) : 0;
            if (fee > 0 && view.classSwapConfirm !== id) {
                view.classSwapConfirm = id;
                notify(`Click [${D.CLASSES[id].name}] AGAIN to confirm Class Respec for ${fmtGold(fee)}!`);
                return;
            }
            if (state.gold < fee) { view.classSwapConfirm = null; notify(`Skill Manager requires ${fmtGold(fee)} to change class!`); return; }
            state.gold -= fee;
            state.classKey = id;
            state.classPicked = true;
            state.combat.skillCds = [0, 0, 0];
            view.classSwapConfirm = null;
            view.showSkillMgr = false;
            saveLocal();
            notify(fee > 0 ? `Respecced class to ${D.CLASSES[id].name} (-${fee}g)!` : `Selected starting class: ${D.CLASSES[id].name}!`);
        }
        else if (act === "toggle-boss") {
            const b = D.BOSSES.find((x) => x.id === id);
            if (!b) return;
            if (b.reqMaxGear) {
                const mg = getMaxGearStatus();
                if (!mg.ok) { notify(`FINAL BOSS SEALED! Max ALL 10 slots first: ${mg.prog}`); return; }
            } else if (getTotalGS() < b.reqGS) return;
            if (state.active && state.active.mode === "boss" && state.active.id === id) { state.active = null; state.combat.enemyHp = 0; saveLocal(); syncCloudNow(false); }
            else {
                state.active = { mode: "boss", id }; state.combat.enemyHp = b.hp; state.combat.enemyMaxHp = b.hp; state.combat.atkTimer = 0;
                saveLocal(); syncCloudNow(false);
                if (b.reqMaxGear) notify("You entered the Final Chamber! Facing Kyrios, God of Destruction!!");
            }
        } else if (act === "cycle-food") {
            const idx = D.FOODS.findIndex((f) => f.id === state.equippedFood);
            state.equippedFood = D.FOODS[(idx + 1) % D.FOODS.length].id; saveLocal();
        } else if (act === "claim-quest") {
            const q = D.QUESTS.find((x) => x.id === id);
            if (!q || state.claimedQuests[id] || getQuestProgress(q) < q.target) return;
            state.claimedQuests[id] = true; state.gold += q.rewardGold;
            state.items[q.rewardItem] = (state.items[q.rewardItem] || 0) + q.rewardQty;
            saveLocal(); notify(`Quest Claimed! +${q.rewardGold}g + ${q.rewardQty}x ${itemDef(q.rewardItem).name}`);
        } else if (act === "prestige") {
            if (getTotalGS() < 6000) return;
            if (!view.prestigeConfirm) { view.prestigeConfirm = true; notify("Click Fresh Start AGAIN to confirm!"); }
            else {
                const keep = { relics: state.relics, prestige: (state.prestige || 0) + 1, name: state.playerName, cls: state.classKey, armor: state.armorSet, kit: state.starterKit };
                state = defaultState();
                Object.assign(state, { relics: keep.relics, prestige: keep.prestige, playerName: keep.name, classKey: keep.cls, classPicked: true, armorSet: keep.armor, starterKit: keep.kit, characterCreated: false });
                view.prestigeConfirm = false; saveLocal(); syncCloudNow(true);
                openCharCreate();
            }
        } else if (act === "hard-reset") {
            if (!view.resetConfirm) { view.resetConfirm = true; notify("Click Reset Save AGAIN to confirm!"); }
            else {
                state = defaultState();
                view.resetConfirm = false;
                saveLocal();
                notify("New Character started!");
                openCharCreate();
            }
        } else if (act === "buy") {
            const it = D.SHOP_ITEMS.find((x) => x.id === id), qty = Number(el.dataset.qty) || 1;
            if (!it || state.gold < it.costGold * qty || state.gilda < it.costGilda * qty || state.honor < it.costHonor * qty) { notify("Not enough currency!"); return; }
            state.gold -= it.costGold * qty; state.gilda -= it.costGilda * qty; state.honor -= it.costHonor * qty;
            state.items[it.id] = (state.items[it.id] || 0) + qty; saveLocal(); notify(`Bought ${qty}x ${it.name}`);
        } else if (act === "upgrade") {
            const u = D.UPGRADES.find((x) => x.id === id), lvl = state.upgrades[id] || 0;
            if (!u || lvl >= u.max) return;
            const cost = getUpgradeCost(u);
            if (state.gold < cost) { notify(`Need ${fmtGold(cost)}.`); return; }
            state.gold -= cost; state.upgrades[id] = lvl + 1; saveLocal(); notify(`Upgraded ${u.name} to Lv.${lvl + 1}!`);
        } else if (act === "queue-recipe") {
            const rec = D.RECIPES.find((r) => r.id === id);
            if (!rec) return;
            if (!Array.isArray(state.queue)) state.queue = [];
            if (state.queue.length >= 3) { notify("Action Queue is full (max 3 tasks)!"); return; }
            const qty = view.repeatQty > 0 ? view.repeatQty : 10;
            state.queue.push({ mode: "recipe", id: rec.id, remaining: qty });
            saveLocal();
            if (!state.active) popNextQueue();
            else notify(`Queued: ${rec.name} (${qty}x) — Position #${state.queue.length}/3`);
        } else if (act === "unqueue") {
            const idx = Number(id);
            if (Array.isArray(state.queue) && idx >= 0 && idx < state.queue.length) {
                state.queue.splice(idx, 1); saveLocal();
            }
        } else if (act === "open-collection") {
            const modal = document.getElementById("inspect-modal");
            const body = document.getElementById("inspect-modal-body");
            if (!modal || !body) return;
            const cs = getCompletionStats();
            const disc = state.discovered || { items: {}, bosses: {}, tiers: { 1: true } };
            const milesHtml = (D.COMPLETION_MILESTONES || []).map((m) => `
                <div class="cls-card ${cs.pct >= m.pct ? "active" : ""}" style="${cs.pct >= m.pct ? "" : "opacity:0.55"}">
                    <div style="font-weight:700;font-size:11.5px;color:${cs.pct >= m.pct ? "var(--gold)" : "var(--muted)"}">${cs.pct >= m.pct ? "✓ " : ""}${m.label}</div>
                </div>`).join("");
            const bossHtml = D.BOSSES.map((b) => {
                const ok = !!(disc.bosses && disc.bosses[b.id]);
                const rel = b.relicName && hasRelic(b.id);
                return `<div class="cls-card ${ok ? "active" : ""}" style="${ok ? "" : "opacity:0.45"}">
                    <div style="font-weight:700;font-size:11.5px;color:${ok ? "var(--gold)" : "var(--muted)"}">${ok ? "✓ " : "✗ "}${b.name}</div>
                    <div class="purple" style="font-size:10px">${b.relicName ? (rel ? `★ ${b.relicName}` : `Relic: ???`) : "Dungeon / Mob"}</div>
                </div>`;
            }).join("");
            const itemGrid = Object.entries(D.ITEMS).map(([k, it]) => {
                const ok = !!((disc.items && disc.items[k]) || (state.items[k] || 0) > 0);
                return `<div class="col-item" style="${ok ? "" : "opacity:0.25;filter:grayscale(1)"}" title="${ok ? `${it.name}: ${it.desc || ""}` : "Undiscovered Item (???)"}">${framedIc(it.icon, ok ? it.grade : 0, 34)}</div>`;
            }).join("");
            body.innerHTML = `
                <div class="cc-hdr" style="margin-bottom:10px">
                    <div>
                        <div style="font-size:17px;font-weight:700;color:var(--gold)">📖 Account Completion Log — ${cs.pct}%</div>
                        <div class="muted">Items ${cs.discItems}/${cs.totalItems} • Bosses ${cs.discBosses}/${cs.totalBosses} • Tiers ${cs.discTiers}/7 • Relics ${cs.relics}/7 • Chapters ${cs.doneQ}/${D.QUESTS.length}</div>
                    </div>
                    <button class="btn btn-xs" id="inspect-close-btn">✕ Close</button>
                </div>
                <div class="prof-bar" style="height:10px;margin-bottom:10px"><div class="prof-bar-fill" style="width:${cs.pct}%;background:var(--gold)"></div></div>
                <div class="cc-label">Permanent Account Milestones</div>
                <div class="cls-grid" style="grid-template-columns:repeat(5,1fr);margin-bottom:10px">${milesHtml}</div>
                <div class="cc-label">Bosses & World Boss Relics (${cs.discBosses}/${cs.totalBosses})</div>
                <div class="cls-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:10px">${bossHtml}</div>
                <div class="cc-label">Items Discovered (${cs.discItems}/${cs.totalItems})</div>
                <div class="col-grid">${itemGrid}</div>`;
            modal.classList.remove("hidden");
            return;
        } else if (act === "open-guide") {
            const modal = document.getElementById("inspect-modal");
            const body = document.getElementById("inspect-modal-body");
            if (!modal || !body) return;
            body.innerHTML = `
                <div class="cc-hdr" style="margin-bottom:10px">
                    <div>
                        <div style="font-size:17px;font-weight:700;color:var(--gold)">Quick Guide & Rules</div>
                        <div class="muted">ArcheAge Idle — Core Mechanics Reference</div>
                    </div>
                    <button class="btn btn-xs" id="inspect-close-btn">✕ Close</button>
                </div>
                <div class="box" style="margin-bottom:8px;line-height:1.6">
                    <div><b>Codependent Skills:</b> Click any missing material inside a recipe to jump straight to its source proficiency.</div>
                    <div><b>Action Queue:</b> Use <b>+ Queue</b> in Folio to chain up to 3 recipes automatically.</div>
                    <div><b>Tier Craft:</b> Upgrading <i>Quest → Erenor</i> keeps your Grade, Temper, Lunagems & Lunafrost!</div>
                    <div><b>Tier Grade Caps:</b> Quest→Heroic, Illustrious→Unique, Magnificent→Celestial, Epherium→Divine, Delphinad→Epic, Ayanad→Legendary, Erenor→Mythic.</div>
                    <div><b>Regrade:</b> Safe up to Heroic. Use <b>Anchor Emblems</b> at Celestial+ to prevent downgrade to Arcane.</div>
                    <div><b>Lunagems:</b> Slots 1–2 are 100% safe. Slots 3–6 are 50% — failure shatters ALL gems in that piece!</div>
                    <div><b>Final Boss (Kyrios):</b> Unlocks only when all 10 gear slots are 100% maxed (Erenor Mythic +20, 60/60 T3 Gems, 10/10 T3 Frost).</div>
                </div>`;
            modal.classList.remove("hidden");
            return;
        } else if (act === "sync-now") {
            saveLocal(); await syncCloudNow(true); await refreshLeaderboard();
        } else if (act === "refresh-lb") { await refreshLeaderboard(); }

        renderChrome();
        renderMain();
    });

    function doRegrade(silent) {
        const g = state.gear[view.selectedSlot];
        if (!g) return false;
        const tr = D.GEAR_TIERS[g.tier] || D.GEAR_TIERS[1];
        const tierMax = tr.maxGrade || 10;
        if (g.grade >= tierMax) {
            if (!silent) {
                const nxtTr = D.GEAR_TIERS[g.tier + 1];
                notify(nxtTr ? `[${tr.name}] caps at [${D.GRADES[tierMax].name}]! Craft [${nxtTr.name}] to unlock [${D.GRADES[tierMax + 1].name}].` : "Already MAX MYTHIC!");
            }
            return false;
        }
        const gr = D.GRADES[g.grade];
        if ((state.items.scroll || 0) < 1 || state.gold < gr.cost) { if (!silent) notify("Need 1 Scroll + Gold."); return false; }
        if (view.selectedCharm !== "none" && (state.items[view.selectedCharm] || 0) < 1) { view.selectedCharm = "none"; return false; }
        if (view.useAnchor && gr.brk && (state.items.anchor || 0) < 1) { view.useAnchor = false; return false; }
        state.gold -= gr.cost; state.items.scroll -= 1;
        incDaily("forges", 1);
        if (view.selectedCharm !== "none") state.items[view.selectedCharm] -= 1;
        if (view.useAnchor && gr.brk) state.items.anchor -= 1;
        const odds = getRegradeOdds(g.grade), roll = Math.random();
        const prevGrade = g.grade;
        if (roll < odds.great && g.grade + 2 <= tierMax) { g.grade += 2; if (!silent) { if (window.AA_SFX) window.AA_SFX.regradeGreat(); notify(`GREAT SUCCESS → [${D.GRADES[g.grade].name}]!`); } }
        else if (roll < odds.succ) { g.grade = Math.min(tierMax, g.grade + 1); if (!silent) { if (window.AA_SFX) window.AA_SFX.regradeSuccess(); notify(`Regrade SUCCESS → [${D.GRADES[g.grade].name}]!`); } }
        else if (odds.canBrk) { g.grade = 3; if (!silent) { if (window.AA_SFX) window.AA_SFX.regradeFail(); notify("MAJOR DOWNGRADE! Dropped back to [Arcane]!"); } }
        else if (odds.canDown) { g.grade = Math.max(0, g.grade - 1); if (!silent) { if (window.AA_SFX) window.AA_SFX.regradeFail(); notify(`Downgraded to [${D.GRADES[g.grade].name}].`); } }
        else if (!silent) { if (window.AA_SFX) window.AA_SFX.regradeFail(); notify(`Regrade failed (stayed [${gr.name}]).`); }
        if (g.grade >= 10 && prevGrade < 10) {
            const sDef = D.GEAR_SLOTS.find((s) => s.key === view.selectedSlot);
            Cloud.announceWorld(`${state.playerName} forged a [MYTHIC] ${D.GEAR_TIERS[g.tier].name} ${sDef ? sDef.label : "Gear"}!!`, "red");
        }
        return true;
    }

    // ---------- 500ms Game Loop (with Background-Tab Catch-Up!) ----------
    let saveTick = 0, cloudTick = 0, worldTick = 0, lastLoopMs = Date.now();
    setInterval(() => {
        if (!booted) { lastLoopMs = Date.now(); return; }
        const nowMs = Date.now();
        const realDelta = (nowMs - lastLoopMs) / 1000;
        lastLoopMs = nowMs;
        // If browser throttled/froze this background tab for >= 30s, catch up via offline engine!
        if (realDelta >= 30 && state.characterCreated) {
            processOfflineProgress(realDelta);
            renderChrome();
            renderMain();
            return;
        }
        const sec = Math.min(2.0, Math.max(0.1, realDelta));
        state.playTimeSec = (state.playTimeSec || 0) + sec;
        state.labor = Math.min(getMaxLabor(), state.labor + getLaborRegen() * sec);

        if (state.event.id && state.event.remaining > 0) {
            state.event.remaining -= sec;
            if (state.event.remaining <= 0) { state.event = { id: null, remaining: 0, cooldown: 160 }; notify("Server Event ended."); }
        } else {
            state.event.cooldown = (state.event.cooldown || 95) - sec;
            if (state.event.cooldown <= 0) {
                const ev = D.EVENTS[Math.floor(Math.random() * D.EVENTS.length)];
                state.event = { id: ev.id, remaining: ev.dur, cooldown: 160 };
                notify(`LIVE EVENT STARTED: ${ev.name}!`);
            }
        }

        const { maxHp, dps, dr } = getCombatStats();
        let refreshMain = false;

        if (state.active && state.active.mode === "recipe") {
            const rec = D.RECIPES.find((r) => r.id === state.active.id);
            if (!rec) { state.active = null; }
            else if (getMaxCraftable(rec) <= 0) {
                state.active = null; state.progress = 0;
                if (!popNextQueue()) notify(`Stopped ${rec.name}: out of Labor or Materials.`);
                refreshMain = true;
            } else {
                const dur = getRecipeSec(rec);
                state.progress += sec;
                if (state.progress >= dur) {
                    state.progress -= dur;
                    completeRecipe(rec, false);
                    if (state.active.remaining > 0) {
                        state.active.remaining -= 1;
                        if (state.active.remaining <= 0) {
                            state.active = null; state.progress = 0;
                            popNextQueue();
                        }
                    }
                    refreshMain = true;
                }
            }
            state.combat.hp = Math.min(maxHp, state.combat.hp + maxHp * 0.10 * sec);
        } else if (state.active && state.active.mode === "boss") {
            const b = D.BOSSES.find((x) => x.id === state.active.id);
            if (b) {
                const clsB = getClassBonus();
                if (state.combat.enemyHp <= 0) { state.combat.enemyHp = b.hp; state.combat.enemyMaxHp = b.hp; }
                let dmg = dps * sec;

                // Active Class Combat Skills (3 cooldown abilities!)
                const clsSkills = (D.CLASS_SKILLS && D.CLASS_SKILLS[state.classKey]) || D.CLASS_SKILLS.darkrunner;
                if (!Array.isArray(state.combat.skillCds) || state.combat.skillCds.length !== 3) state.combat.skillCds = [0, 0, 0];
                if ((state.combat.drBuffTimer || 0) > 0) state.combat.drBuffTimer = Math.max(0, state.combat.drBuffTimer - sec);
                else state.combat.drBuff = 0;

                for (let si = 0; si < clsSkills.length; si++) {
                    const sk = clsSkills[si];
                    state.combat.skillCds[si] = Math.max(0, (state.combat.skillCds[si] || 0) - sec);
                    if (state.combat.skillCds[si] <= 0) {
                        state.combat.skillCds[si] = sk.cd;
                        if (sk.dmgMul) dmg += dps * sk.dmgMul;
                        if (sk.healPct) {
                            const hAmt = Math.round(maxHp * sk.healPct * (clsB.healMul || 1));
                            state.combat.hp = Math.min(maxHp, state.combat.hp + hAmt);
                            if (window.AA_SCENE) window.AA_SCENE.triggerEvent("heal", `+${hAmt}`, "#4ade80");
                        }
                        if (sk.drBuff) { state.combat.drBuff = Math.max(state.combat.drBuff || 0, sk.drBuff); state.combat.drBuffTimer = 6; }
                        if (window.AA_SCENE) window.AA_SCENE.triggerEvent("combat_hit", `${sk.name.toUpperCase()}!`, sk.color);
                        if (window.AA_SFX) window.AA_SFX.combatSkill();
                        break; // cast 1 skill per tick for clean visual feedback
                    }
                }

                state.combat.atkTimer = (state.combat.atkTimer || 0) + sec;
                if (state.combat.atkTimer >= 2.0) {
                    state.combat.atkTimer -= 2.0;
                    if (clsB.regenPct) {
                        const rHeal = Math.round(maxHp * clsB.regenPct);
                        state.combat.hp = Math.min(maxHp, state.combat.hp + rHeal);
                        if (window.AA_SCENE) window.AA_SCENE.triggerEvent("heal", `+${rHeal}`, "#4ade80");
                    }
                    const dodged = clsB.evasion && Math.random() < clsB.evasion;
                    if (dodged) {
                        if (window.AA_SCENE) window.AA_SCENE.spawnFloat("DODGE!", "#38bdf8", 80, 22);
                    } else {
                        const effDr = Math.min(0.80, dr + (state.combat.drBuff || 0));
                        state.combat.hp -= Math.max(1, Math.floor(b.atk * (1 - effDr)));
                        damageGearDurability(0.25, false);
                    }
                    tryAutoEat(maxHp, false);
                    if (state.combat.hp <= 0) {
                        const repairFee = Math.min(state.gold, Math.min(500, Math.max(10, Math.round(state.gold * 0.05))));
                        state.gold = Math.max(0, state.gold - repairFee);
                        damageGearDurability(8, true);
                        state.combat.hp = Math.max(1, Math.round(maxHp * 0.25));
                        state.active = null;
                        saveLocal();
                        notify(`Defeated by ${b.name}! Paid ${fmtGold(repairFee)} & lost 8% Gear Durability.`);
                    }
                }
                state.combat.enemyHp -= dmg;
                if (state.active && state.combat.enemyHp <= 0) { awardBossKill(b, false); state.combat.enemyHp = b.hp; }
                refreshMain = (view.tab === "combat");
            }
        } else {
            state.combat.hp = Math.min(maxHp, state.combat.hp + maxHp * 0.12 * sec);
        }

        renderChrome();
        if ((refreshMain || view.tab === "land") && view.tab !== "leaderboard" && document.activeElement?.tagName !== "INPUT") renderMain();

        saveTick += sec; if (saveTick >= 10) { saveTick = 0; saveLocal(); }
        cloudTick += sec; if (cloudTick >= 90) { cloudTick = 0; syncCloudNow(false); }
        worldTick += sec; if (worldTick >= 60) { worldTick = 0; refreshWorld(); }
    }, 500);

    window.addEventListener("online", () => { notify("Back online — syncing with Discord Cloud..."); syncCloudNow(false); });
    window.addEventListener("offline", () => { Cloud.setOffline(); renderDiscordHeader(); notify("Offline mode — saving locally!"); });
    window.addEventListener("beforeunload", () => { flushCloudKeepalive(); });
    window.addEventListener("pagehide", () => { flushCloudKeepalive(); });
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

    // SFX Mute Toggle Button
    const sfxBtn = document.getElementById("btn-sfx-mute");
    if (sfxBtn && window.AA_SFX) {
        const syncSfxIcon = () => { sfxBtn.textContent = window.AA_SFX.isMuted() ? "🔇" : "🔊"; };
        syncSfxIcon();
        sfxBtn.addEventListener("click", () => { window.AA_SFX.toggleMute(); syncSfxIcon(); });
    }

    // Native ArcheAge Rich Hover Tooltip for Gear Slots
    const ttEl = document.getElementById("aa-tooltip");
    function buildGearTooltip(key) {
        const sl = D.GEAR_SLOTS.find((s) => s.key === key);
        const g = state.gear[key];
        if (!sl || !g) return "";
        const gr = D.GRADES[g.grade], tr = D.GEAR_TIERS[g.tier], fr = D.LUNAFROSTS[g.frost || 0];
        const baseGS = Math.round(gr.gs * tr.gsMul * sl.gsMul);
        const totalGS = getSlotGS(key);
        const modGS = totalGS - baseGS;
        const setB = getSetBonus();
        const gemsHtml = (g.gems || []).length
            ? (g.gems || []).map((tIdx) => {
                const gt = D.GEM_TIERS[tIdx];
                return `<div class="tt-gem"><img src="${itemDef(gt.itemId).icon}" alt="" /><span>${gt.name} Lunagem (+${gt.gs} GS)</span></div>`;
            }).join("")
            : `<div class="muted">No Lunagems socketed (0/6)</div>`;

        return `
            <div class="tt-hdr">
                ${framedIc(gearIcon(key, g.tier), g.grade, 44)}
                <div>
                    <div class="muted">${setB.name} Equipment</div>
                    <div style="color:${gr.color};font-weight:700">${gr.name}</div>
                    <div style="color:${gr.color};font-weight:700">${tr.name} ${sl.label}</div>
                </div>
            </div>
            <div class="tt-sec">
                <div>Slot: <b>${sl.label}</b> &nbsp;•&nbsp; Tier ${g.tier}/7</div>
                <div>Durability: <span class="${(g.dur === undefined ? 100 : g.dur) <= 20 ? "red" : (g.dur === undefined ? 100 : g.dur) <= 50 ? "gold" : "green"}">${Math.floor(g.dur === undefined ? 100 : g.dur)} / 100</span>${(g.dur === undefined ? 100 : g.dur) <= 0 ? ' <b class="red">(BROKEN -50% GS)</b>' : (g.dur === undefined ? 100 : g.dur) <= 20 ? ' <b class="gold">(LOW -15% GS)</b>' : ""}</div>
                <div>Tempering: <span class="cyan">+${g.temper} / ${D.MAX_TEMPER}</span> (+${g.temper * D.TEMPER_GS} GS)</div>
                ${fr.gs > 0 ? `<div class="green">Lunafrost: ${fr.name} (+${fr.gs} GS)</div>` : ""}
            </div>
            <div class="tt-sec">${gemsHtml}</div>
            <div class="tt-sec">
                ${g.grade >= 10 ? '<div class="gold" style="font-weight:700">Max Grade</div>' : ""}
                <div class="muted">Equipment Points (Base + Modifications)</div>
                <div style="font-weight:700">${totalGS} (${baseGS} + ${modGS})</div>
            </div>
            <div class="tt-sec">
                <div class="muted">Equip effect</div>
                <div style="font-weight:600">${setB.name} Set (Equipped)</div>
                <div class="green">${setB.bonus}</div>
            </div>`;
    }

    function buildUpgradeTooltip(uId) {
        const u = D.UPGRADES.find((x) => x.id === uId);
        if (!u) return "";
        const cur = state.upgrades[u.id] || 0;
        const nxt = Math.min(u.max, cur + 1);
        const isMax = cur >= u.max;
        let lines = "";
        if (u.id === "patron") {
            const cLP = 5000 + cur * 500, nLP = 5000 + nxt * 500;
            const cReg = (1.50 + cur * 0.35).toFixed(2), nReg = (1.50 + nxt * 0.35).toFixed(2);
            lines = `<div>Max Labor: <b>${fmtNum(cLP)}</b>${isMax ? "" : ` → <span class="green">${fmtNum(nLP)}</span>`}</div>
                     <div>Base Regen: <b>${cReg}/s</b>${isMax ? "" : ` → <span class="green">${nReg}/s</span>`}</div>`;
        } else if (u.id === "fishing_boat") {
            const cSpd = Math.round((1 - Math.pow(0.93, cur)) * 100), nSpd = Math.round((1 - Math.pow(0.93, nxt)) * 100);
            lines = `<div>Fishing Time: <b>-${cSpd}%</b>${isMax ? "" : ` → <span class="green">-${nSpd}%</span>`}</div>
                     <div>Fishing Gold: <b>+${cur * 10}%</b>${isMax ? "" : ` → <span class="green">+${nxt * 10}%</span>`}</div>`;
        } else if (u.id === "hauler") {
            const cSpd = Math.round((1 - Math.pow(0.93, cur)) * 100), nSpd = Math.round((1 - Math.pow(0.93, nxt)) * 100);
            lines = `<div>Commerce Time: <b>-${cSpd}%</b>${isMax ? "" : ` → <span class="green">-${nSpd}%</span>`}</div>
                     <div>Commerce Gold: <b>+${cur * 15}%</b>${isMax ? "" : ` → <span class="green">+${nxt * 15}%</span>`}</div>`;
        } else if (u.id === "dawndrop") {
            const cSpd = Math.round((1 - Math.pow(0.94, cur)) * 100), nSpd = Math.round((1 - Math.pow(0.94, nxt)) * 100);
            lines = `<div>Craft/Gather Time: <b>-${cSpd}%</b>${isMax ? "" : ` → <span class="green">-${nSpd}%</span>`}</div>
                     <div>All Prof XP: <b>+${cur * 12}%</b>${isMax ? "" : ` → <span class="green">+${nxt * 12}%</span>`}</div>`;
        }
        return `
            <div class="tt-hdr">
                <img src="${u.icon}" style="border-color:var(--cyan)" alt="" />
                <div>
                    <div class="cyan" style="font-weight:700">${u.name}</div>
                    <div class="muted">Permanent Upgrade • Lv.${cur} / ${u.max}</div>
                </div>
            </div>
            <div class="tt-sec">
                <div class="muted" style="margin-bottom:4px">${isMax ? "Current Bonus (MAX):" : `Next Level (Lv.${cur} → Lv.${nxt}):`}</div>
                ${lines}
            </div>
            <div class="tt-sec">
                <div class="gold" style="font-weight:700">${isMax ? "MAX LEVEL REACHED" : `Upgrade Cost: ${fmtGold(getUpgradeCost(u))}`}</div>
            </div>`;
    }

    document.getElementById("main-content").addEventListener("mousemove", (e) => {
        const gTarget = e.target.closest("[data-tt-gear]");
        const uTarget = e.target.closest("[data-tt-upg]");
        if (!gTarget && !uTarget) { ttEl.classList.add("hidden"); return; }
        ttEl.innerHTML = gTarget ? buildGearTooltip(gTarget.dataset.ttGear) : buildUpgradeTooltip(uTarget.dataset.ttUpg);
        ttEl.classList.remove("hidden");
        const x = Math.min(window.innerWidth - 295, e.clientX + 16);
        const y = Math.min(window.innerHeight - ttEl.offsetHeight - 12, Math.max(10, e.clientY - 20));
        ttEl.style.left = `${x}px`;
        ttEl.style.top = `${y}px`;
    });
    document.getElementById("main-content").addEventListener("mouseleave", () => ttEl.classList.add("hidden"));

    // Boot (Account-isolated storage + Discord Auto-Sync + Character Creation)
    async function boot() {
        if (window.AA_SCENE) window.AA_SCENE.init();
        const user = await Cloud.checkSession();
        loadLocal(user);
        renderChrome();
        renderMain();

        if (user) {
            const cloudRes = await Cloud.loadFromCloud();
            if (cloudRes.ok && cloudRes.state) {
                const cloudMerged = mergeState(cloudRes.state);
                cloudMerged.ownerDiscordId = user.id;
                const sameOwner = state.ownerDiscordId === user.id;
                const cloudTs = cloudMerged.lastSavedAt || cloudRes.updatedAt || 0;
                const localTs = state.lastSavedAt || 0;
                const cloudNewer = cloudTs > localTs;
                // Always prefer cloud save if local isn't created, belongs to a different account, or is strictly older
                if (!state.characterCreated || !sameOwner || (cloudMerged.characterCreated && cloudNewer)) {
                    // Preserve cloud timestamp BEFORE processOfflineProgress() runs!
                    cloudMerged.lastSavedAt = cloudTs || Date.now();
                    state = cloudMerged;
                    notify(`Loaded Discord Cloud save for ${state.playerName}!`);
                }
            } else if (cloudRes.reason === "no_save") {
                // Brand new Discord account on cloud: only migrate local save if it's unowned or already belongs to this user
                if (state.characterCreated && (!state.ownerDiscordId || state.ownerDiscordId === user.id)) {
                    state.ownerDiscordId = user.id;
                    saveLocal();
                    await syncCloudNow(false);
                } else {
                    state = defaultState();
                    state.ownerDiscordId = user.id;
                }
            }
        }

        booted = true;
        lastLoopMs = Date.now();
        if (!state.characterCreated) {
            openCharCreate();
        } else {
            processOfflineProgress();
            saveLocal();
        }
        document.addEventListener("visibilitychange", () => {
            if (!booted || !state.characterCreated) return;
            if (document.visibilityState === "hidden") {
                flushCloudKeepalive();
            } else if (document.visibilityState === "visible") {
                const gap = (Date.now() - lastLoopMs) / 1000;
                lastLoopMs = Date.now();
                if (gap >= 30) {
                    processOfflineProgress(gap);
                    renderChrome();
                    renderMain();
                }
            }
        });
        renderChrome();
        renderMain();
        refreshWorld();
        if (user && state.characterCreated) syncCloudNow(false);
    }

    boot();
})();
