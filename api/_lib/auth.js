const crypto = require("crypto");

const COOKIE_NAME = "aa_idle_session";
const MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 days

function getSecret() {
    return process.env.SESSION_SECRET || process.env.DISCORD_CLIENT_SECRET || "dev-fallback-secret-change-me";
}

function getOrigin(req) {
    if (process.env.APP_URL) return process.env.APP_URL.replace(/\/+$/, "");
    const proto = (req.headers["x-forwarded-proto"] || "https").split(",")[0].trim();
    const host = (req.headers["x-forwarded-host"] || req.headers.host || "localhost:3000").split(",")[0].trim();
    return `${proto}://${host}`;
}

function signSession(user) {
    const payload = Buffer.from(JSON.stringify({
        u: user,
        exp: Date.now() + MAX_AGE_SEC * 1000,
    })).toString("base64url");
    const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
    return `${payload}.${sig}`;
}

function parseCookies(req) {
    const out = {};
    const raw = req.headers.cookie || "";
    raw.split(";").forEach((part) => {
        const idx = part.indexOf("=");
        if (idx > 0) {
            const k = part.slice(0, idx).trim();
            const v = part.slice(idx + 1).trim();
            out[k] = decodeURIComponent(v);
        }
    });
    return out;
}

function readSession(req) {
    const token = parseCookies(req)[COOKIE_NAME];
    if (!token || !token.includes(".")) return null;
    const [payload, sig] = token.split(".");
    const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    try {
        const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
        if (!data || !data.u || !data.exp || data.exp < Date.now()) return null;
        return data.u;
    } catch (_) {
        return null;
    }
}

function setSessionCookie(req, res, user) {
    const token = signSession(user);
    const isHttps = getOrigin(req).startsWith("https://");
    const parts = [
        `${COOKIE_NAME}=${encodeURIComponent(token)}`,
        "Path=/",
        "HttpOnly",
        "SameSite=Lax",
        `Max-Age=${MAX_AGE_SEC}`,
    ];
    if (isHttps) parts.push("Secure");
    res.setHeader("Set-Cookie", parts.join("; "));
}

function clearSessionCookie(req, res) {
    const isHttps = getOrigin(req).startsWith("https://");
    const parts = [
        `${COOKIE_NAME}=`,
        "Path=/",
        "HttpOnly",
        "SameSite=Lax",
        "Max-Age=0",
    ];
    if (isHttps) parts.push("Secure");
    res.setHeader("Set-Cookie", parts.join("; "));
}

// ---------- Storage Abstraction (Upstash/Vercel KV OR Firebase RTDB) ----------
function getKvConfig() {
    const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
    return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

async function kvCommand(cmd) {
    const kv = getKvConfig();
    const res = await fetch(kv.url, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${kv.token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(cmd),
    });
    if (!res.ok) throw new Error(`KV HTTP ${res.status}`);
    const data = await res.json();
    return data.result;
}

function firebaseUrl(path) {
    const base = (process.env.FIREBASE_DB_URL || "https://aa-live-map-default-rtdb.firebaseio.com/aa_idle").replace(/\/+$/, "");
    const secret = process.env.FIREBASE_DB_SECRET || "";
    const qs = secret ? `?auth=${encodeURIComponent(secret)}` : "";
    return `${base}/${path}.json${qs}`;
}

async function getPlayerSave(discordId) {
    if (getKvConfig()) {
        const raw = await kvCommand(["GET", `aa_idle:player:${discordId}`]);
        return raw ? JSON.parse(raw) : null;
    }
    const res = await fetch(firebaseUrl(`players/${discordId}`));
    if (!res.ok) throw new Error(`Firebase HTTP ${res.status}`);
    return await res.json();
}

async function putPlayerSave(discordId, savePayload, lbEntry) {
    if (getKvConfig()) {
        await kvCommand(["SET", `aa_idle:player:${discordId}`, JSON.stringify(savePayload)]);
        await kvCommand(["HSET", "aa_idle:leaderboard", discordId, JSON.stringify(lbEntry)]);
        return;
    }
    const r1 = await fetch(firebaseUrl(`players/${discordId}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(savePayload),
    });
    if (!r1.ok) throw new Error(`Firebase HTTP ${r1.status}`);
    const r2 = await fetch(firebaseUrl(`leaderboard/${discordId}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lbEntry),
    });
    if (!r2.ok) throw new Error(`Firebase LB HTTP ${r2.status}`);
}

async function getLeaderboardList() {
    if (getKvConfig()) {
        const arr = await kvCommand(["HGETALL", "aa_idle:leaderboard"]);
        if (!Array.isArray(arr)) return [];
        const list = [];
        for (let i = 0; i < arr.length; i += 2) {
            try {
                const entry = JSON.parse(arr[i + 1]);
                if (entry && typeof entry.gs === "number") list.push({ id: arr[i], ...entry });
            } catch (_) {}
        }
        return list.sort((a, b) => (b.prestige - a.prestige) || (b.gs - a.gs)).slice(0, 25);
    }
    const res = await fetch(firebaseUrl("leaderboard"));
    if (!res.ok) throw new Error(`Firebase HTTP ${res.status}`);
    const raw = await res.json();
    if (!raw || typeof raw !== "object") return [];
    return Object.entries(raw)
        .map(([id, v]) => ({ id, ...v }))
        .filter((x) => x && typeof x.gs === "number")
        .sort((a, b) => (b.prestige - a.prestige) || (b.gs - a.gs))
        .slice(0, 25);
}

async function getWorldData() {
    if (getKvConfig()) {
        const raw = await kvCommand(["GET", "aa_idle:world"]);
        return raw ? JSON.parse(raw) : { feed: [], packs: {} };
    }
    const res = await fetch(firebaseUrl("world"));
    if (!res.ok) return { feed: [], packs: {} };
    const data = await res.json();
    return (data && typeof data === "object") ? { feed: Array.isArray(data.feed) ? data.feed : [], packs: data.packs || {} } : { feed: [], packs: {} };
}

async function putWorldData(world) {
    if (getKvConfig()) {
        await kvCommand(["SET", "aa_idle:world", JSON.stringify(world)]);
        return;
    }
    await fetch(firebaseUrl("world"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(world),
    });
}

module.exports = {
    getOrigin,
    readSession,
    setSessionCookie,
    clearSessionCookie,
    getPlayerSave,
    putPlayerSave,
    getLeaderboardList,
    getWorldData,
    putWorldData,
};
