// ArcheAge Idle Web — Discord OAuth2 Account Sync & Global Leaderboard
window.AA_CLOUD = (() => {
    let user = null; // { id, username, displayName, avatarUrl }
    let status = navigator.onLine ? "guest" : "offline";
    let lastSyncAt = 0;

    async function checkSession() {
        if (!navigator.onLine) {
            status = "offline";
            return null;
        }
        try {
            const res = await fetch("/api/auth/me", { credentials: "same-origin" });
            if (!res.ok) {
                user = null;
                status = "guest";
                return null;
            }
            const data = await res.json();
            if (data && data.authenticated && data.user) {
                user = data.user;
                status = "ready";
                return user;
            }
            user = null;
            status = "guest";
            return null;
        } catch (_) {
            user = null;
            status = navigator.onLine ? "guest" : "offline";
            return null;
        }
    }

    async function loadFromCloud() {
        if (!navigator.onLine || !user) return { ok: false, reason: "not_authenticated" };
        try {
            const res = await fetch("/api/save", { credentials: "same-origin" });
            if (res.status === 404) return { ok: false, reason: "no_save" };
            if (!res.ok) throw new Error("HTTP " + res.status);
            const data = await res.json();
            if (!data || !data.state) return { ok: false, reason: "no_save" };
            lastSyncAt = data.updatedAt || Date.now();
            status = "synced";
            return { ok: true, state: data.state, updatedAt: data.updatedAt || 0 };
        } catch (err) {
            status = navigator.onLine ? "error" : "offline";
            return { ok: false, reason: err.message };
        }
    }

    async function saveToCloud(state, summary) {
        if (!navigator.onLine) {
            status = "offline";
            return { ok: false, reason: "offline" };
        }
        if (!user) {
            status = "guest";
            return { ok: false, reason: "guest" };
        }
        status = "syncing";
        try {
            const res = await fetch("/api/save", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ state, summary }),
            });
            if (!res.ok) throw new Error("HTTP " + res.status);
            lastSyncAt = Date.now();
            status = "synced";
            return { ok: true };
        } catch (err) {
            status = navigator.onLine ? "error" : "offline";
            return { ok: false, reason: err.message };
        }
    }

    async function fetchLeaderboard() {
        if (!navigator.onLine) return { ok: false, list: [], reason: "Offline" };
        try {
            const res = await fetch("/api/leaderboard", { credentials: "same-origin" });
            if (!res.ok) throw new Error("HTTP " + res.status);
            const data = await res.json();
            const list = Array.isArray(data.list) ? data.list : [];
            return { ok: true, list };
        } catch (err) {
            return { ok: false, list: [], reason: err.message };
        }
    }

    async function logout() {
        try {
            await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
        } catch (_) {}
        user = null;
        status = "guest";
    }

    return {
        getUser: () => user,
        isLoggedIn: () => !!user,
        getStatus: () => status,
        getLastSyncAt: () => lastSyncAt,
        setOffline: () => { status = "offline"; },
        checkSession,
        loadFromCloud,
        saveToCloud,
        fetchLeaderboard,
        logout,
    };
})();
