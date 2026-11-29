const { getLeaderboardList } = require("./_lib/auth");

module.exports = async (req, res) => {
    res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=30");
    try {
        const list = await getLeaderboardList();
        res.status(200).json({ ok: true, list });
    } catch (err) {
        res.status(502).json({ ok: false, list: [], error: err.message });
    }
};
