const { clearSessionCookie } = require("../_lib/auth");

module.exports = (req, res) => {
    clearSessionCookie(req, res);
    if (req.method === "POST") {
        res.status(200).json({ ok: true });
        return;
    }
    res.writeHead(302, { Location: "/" });
    res.end();
};
