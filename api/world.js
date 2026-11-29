const { readSession, getWorldData, putWorldData } = require("./_lib/auth");

const PACK_IDS = ["tr_solz", "tr_rook", "tr_sea", "tr_freed"];

function computeCurrentDemand(packs) {
    const now = Date.now();
    const out = {};
    for (const id of PACK_IDS) {
        const entry = packs && packs[id];
        if (!entry || typeof entry.pct !== "number") {
            out[id] = 130;
        } else {
            // Regenerates +1% every 2 minutes back up to 130%
            const mins = Math.max(0, (now - (entry.ts || now)) / 60000);
            const regen = Math.floor(mins / 2);
            out[id] = Math.max(70, Math.min(130, Math.round(entry.pct + regen)));
        }
    }
    return out;
}

module.exports = async (req, res) => {
    if (req.method === "GET") {
        res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=20");
        try {
            const world = await getWorldData();
            res.status(200).json({
                ok: true,
                feed: Array.isArray(world.feed) ? world.feed.slice(0, 15) : [],
                demand: computeCurrentDemand(world.packs || {}),
            });
        } catch (err) {
            res.status(502).json({ ok: false, feed: [], demand: computeCurrentDemand({}), error: err.message });
        }
        return;
    }

    if (req.method === "POST") {
        res.setHeader("Cache-Control", "no-store");
        const user = readSession(req);
        if (!user) {
            res.status(401).json({ error: "Not authenticated" });
            return;
        }
        try {
            const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
            const world = await getWorldData();
            if (!Array.isArray(world.feed)) world.feed = [];
            if (!world.packs || typeof world.packs !== "object") world.packs = {};

            if (body.action === "announce" && body.text) {
                const text = String(body.text).slice(0, 120);
                const color = ["gold", "purple", "cyan", "green", "red"].includes(body.color) ? body.color : "gold";
                world.feed.unshift({
                    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                    text,
                    color,
                    ts: Date.now(),
                });
                world.feed = world.feed.slice(0, 20);
                await putWorldData(world);
                res.status(200).json({ ok: true, feed: world.feed.slice(0, 15) });
                return;
            }

            if (body.action === "pack" && PACK_IDS.includes(body.packId)) {
                const cur = computeCurrentDemand(world.packs);
                const nextPct = Math.max(70, (cur[body.packId] || 130) - 2);
                world.packs[body.packId] = { pct: nextPct, ts: Date.now() };
                await putWorldData(world);
                res.status(200).json({ ok: true, demand: computeCurrentDemand(world.packs) });
                return;
            }

            res.status(400).json({ error: "Invalid action" });
        } catch (err) {
            res.status(502).json({ error: err.message });
        }
        return;
    }

    res.status(405).json({ error: "Method not allowed" });
};
