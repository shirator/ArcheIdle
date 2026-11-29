const { readSession, getPlayerSave, putPlayerSave } = require("./_lib/auth");

module.exports = async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const user = readSession(req);
    if (!user) {
        res.status(401).json({ error: "Not authenticated" });
        return;
    }

    if (req.method === "GET") {
        try {
            const data = await getPlayerSave(user.id);
            if (!data || !data.state) {
                res.status(404).json({ error: "No cloud save yet" });
                return;
            }
            res.status(200).json(data);
        } catch (err) {
            res.status(502).json({ error: err.message });
        }
        return;
    }

    if (req.method === "POST") {
        try {
            const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
            const state = body.state;
            const summary = body.summary || {};
            if (!state || typeof state !== "object") {
                res.status(400).json({ error: "Missing state" });
                return;
            }
            const now = Date.now();
            const savePayload = {
                state,
                discordId: user.id,
                updatedAt: now,
            };
            const lbEntry = {
                name: String(state.playerName || user.displayName || user.username || "Adventurer").slice(0, 20),
                title: String(state.title || "").slice(0, 24),
                avatarUrl: user.avatarUrl || "",
                gs: Math.max(0, Math.round(Number(summary.gs) || 0)),
                prestige: Math.max(0, Math.floor(Number(state.prestige) || 0)),
                relics: Math.max(0, Math.min(6, Math.floor(Number(summary.relics) || 0))),
                level: Math.max(1, Math.floor(Number(summary.level || state.level) || 1)),
                classKey: String(summary.classKey || state.classKey || "darkrunner").slice(0, 20),
                highestGrade: String(summary.highestGrade || "Grand").slice(0, 20),
                updatedAt: now,
            };
            await putPlayerSave(user.id, savePayload, lbEntry);
            res.status(200).json({ ok: true, updatedAt: now });
        } catch (err) {
            res.status(502).json({ error: err.message });
        }
        return;
    }

    res.status(405).json({ error: "Method not allowed" });
};
