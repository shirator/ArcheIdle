const { getOrigin } = require("../_lib/auth");

module.exports = (req, res) => {
    const clientId = process.env.DISCORD_CLIENT_ID;
    if (!clientId) {
        res.status(500).setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(`<h3>Discord OAuth2 not configured yet</h3><p>Add <code>DISCORD_CLIENT_ID</code> and <code>DISCORD_CLIENT_SECRET</code> in Vercel Environment Variables.</p><p><a href="/">Back to Game</a></p>`);
        return;
    }
    const redirectUri = `${getOrigin(req)}/api/auth/callback`;
    const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "identify",
        prompt: "none",
    });
    res.writeHead(302, { Location: `https://discord.com/api/oauth2/authorize?${params.toString()}` });
    res.end();
};
