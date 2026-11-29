const { readSession } = require("../_lib/auth");

module.exports = (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const user = readSession(req);
    if (!user) {
        res.status(200).json({ authenticated: false, user: null });
        return;
    }
    res.status(200).json({ authenticated: true, user });
};
