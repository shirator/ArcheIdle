const { getOrigin, setSessionCookie } = require("../_lib/auth");

module.exports = async (req, res) => {
    const code = req.query && req.query.code;
    if (!code) {
        res.writeHead(302, { Location: "/?auth=cancelled" });
        res.end();
        return;
    }
    const clientId = process.env.DISCORD_CLIENT_ID;
    const clientSecret = process.env.DISCORD_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
        res.status(500).json({ error: "Missing DISCORD_CLIENT_ID or DISCORD_CLIENT_SECRET" });
        return;
    }

    const redirectUri = `${getOrigin(req)}/api/auth/callback`;
    try {
        const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                client_id: clientId,
                client_secret: clientSecret,
                grant_type: "authorization_code",
                code: String(code),
                redirect_uri: redirectUri,
            }).toString(),
        });
        if (!tokenRes.ok) {
            const errTxt = await tokenRes.text();
            res.status(502).send(`Discord token exchange failed: ${errTxt}`);
            return;
        }
        const tokenData = await tokenRes.json();
        const meRes = await fetch("https://discord.com/api/users/@me", {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        if (!meRes.ok) {
            res.status(502).send("Failed to fetch Discord user profile.");
            return;
        }
        const me = await meRes.json();
        const avatarUrl = me.avatar
            ? `https://cdn.discordapp.com/avatars/${me.id}/${me.avatar}.png?size=64`
            : `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(me.id) % 5n)}.png`;

        const user = {
            id: String(me.id),
            username: String(me.username || "Adventurer").slice(0, 32),
            displayName: String(me.global_name || me.username || "Adventurer").slice(0, 32),
            avatarUrl,
        };
        setSessionCookie(req, res, user);
        res.writeHead(302, { Location: "/" });
        res.end();
    } catch (err) {
        res.status(500).send(`Discord Auth Error: ${err.message}`);
    }
};
