const { getPlayerSave, getLeaderboardList } = require("./_lib/auth");

module.exports = async (req, res) => {
    res.setHeader("Cache-Control", "s-maxage=15, stale-while-revalidate=30");
    const id = String((req.query && req.query.id) || "").replace(/[^0-9]/g, "");
    if (!id) {
        res.status(400).json({ error: "Missing player id" });
        return;
    }
    try {
        const [save, lb] = await Promise.all([getPlayerSave(id), getLeaderboardList()]);
        if (!save || !save.state) {
            res.status(404).json({ error: "Player not found" });
            return;
        }
        const st = save.state;
        const lbRow = lb.find((x) => x.id === id) || {};
        // Return only safe public profile & gear info for Inspect Paperdoll
        res.status(200).json({
            ok: true,
            profile: {
                id,
                name: String(st.playerName || lbRow.name || "Adventurer").slice(0, 20),
                title: String(st.title || lbRow.title || "").slice(0, 24),
                avatarUrl: lbRow.avatarUrl || "",
                level: Number(st.level) || 1,
                prestige: Number(st.prestige) || 0,
                classKey: st.classKey || "darkrunner",
                armorSet: st.armorSet || "leather",
                gs: lbRow.gs || 0,
                gear: st.gear || {},
                relics: st.relics || {},
                prof: st.prof || {},
                landTier: (st.land && st.land.tier) || 1,
                bossesKilled: (st.stats && st.stats.bosses) || 0,
                updatedAt: save.updatedAt || 0,
            },
        });
    } catch (err) {
        res.status(502).json({ error: err.message });
    }
};
