// ArcheAge Idle Web — Procedural Web Audio SFX Engine (Zero external audio files!)
window.AA_SFX = (() => {
    const MUTE_KEY = "aa_idle_sfx_muted";
    let muted = false;
    try { muted = localStorage.getItem(MUTE_KEY) === "1"; } catch (_) {}

    let ctx = null;
    function getCtx() {
        if (muted) return null;
        if (!ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return null;
            try { ctx = new AC(); } catch (_) { return null; }
        }
        if (ctx && ctx.state === "suspended") {
            ctx.resume().catch(() => {});
        }
        return ctx;
    }

    function tone(freq, dur, type = "sine", vol = 0.08, delay = 0, freqEnd = null) {
        const c = getCtx();
        if (!c) return;
        const now = c.currentTime + delay;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + dur);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
    }

    function noise(dur, vol = 0.06, delay = 0, highpass = 1200) {
        const c = getCtx();
        if (!c) return;
        const now = c.currentTime + delay;
        const bufSize = Math.max(1, Math.floor(c.sampleRate * dur));
        const buf = c.createBuffer(1, bufSize, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
        const src = c.createBufferSource();
        src.buffer = buf;
        const filter = c.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.setValueAtTime(highpass, now);
        const gain = c.createGain();
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(c.destination);
        src.start(now);
    }

    function flash(cls) {
        const win = document.querySelector(".aa-window");
        if (!win) return;
        win.classList.remove("flash-gold", "flash-red", "flash-purple");
        void win.offsetWidth;
        win.classList.add(cls);
        setTimeout(() => win.classList.remove(cls), 550);
    }

    return {
        isMuted: () => muted,
        toggleMute: () => {
            muted = !muted;
            try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (_) {}
            if (!muted) tone(587.33, 0.12, "triangle", 0.07);
            return muted;
        },
        regradeSuccess: () => {
            tone(523.25, 0.16, "triangle", 0.09, 0.00);
            tone(659.25, 0.18, "triangle", 0.09, 0.09);
            tone(783.99, 0.24, "triangle", 0.10, 0.18);
            tone(1046.5, 0.36, "sine",     0.10, 0.27);
            flash("flash-gold");
        },
        regradeGreat: () => {
            tone(523.25, 0.14, "triangle", 0.11, 0.00);
            tone(659.25, 0.14, "triangle", 0.11, 0.07);
            tone(783.99, 0.14, "triangle", 0.11, 0.14);
            tone(1046.5, 0.22, "sawtooth", 0.07, 0.21);
            tone(1318.5, 0.45, "triangle", 0.11, 0.30);
            tone(1567.9, 0.50, "sine",     0.09, 0.36);
            flash("flash-purple");
        },
        regradeFail: () => {
            tone(260, 0.18, "sawtooth", 0.07, 0.00, 170);
            tone(165, 0.32, "sawtooth", 0.08, 0.14, 95);
            flash("flash-red");
        },
        gemShatter: () => {
            noise(0.18, 0.11, 0.00, 2600);
            tone(2200, 0.10, "square", 0.05, 0.00, 900);
            tone(1650, 0.12, "square", 0.05, 0.05, 520);
            tone(1100, 0.16, "triangle", 0.06, 0.10, 280);
            flash("flash-red");
        },
        craft: () => {
            tone(420, 0.07, "triangle", 0.05, 0.00, 620);
            noise(0.05, 0.03, 0.01, 2200);
        },
        fish: () => {
            tone(320, 0.12, "sine", 0.05, 0.00, 560);
            noise(0.08, 0.03, 0.03, 1400);
        },
        combatHit: () => {
            tone(160, 0.07, "square", 0.035, 0.00, 85);
        },
        combatSkill: () => {
            tone(440, 0.10, "sawtooth", 0.055, 0.00, 880);
            tone(660, 0.14, "triangle", 0.065, 0.06, 990);
        },
        bossKill: () => {
            tone(440, 0.14, "triangle", 0.08, 0.00);
            tone(554.37, 0.14, "triangle", 0.08, 0.09);
            tone(659.25, 0.28, "triangle", 0.09, 0.18);
            flash("flash-gold");
        },
        levelUp: () => {
            tone(587.33, 0.12, "triangle", 0.08, 0.00);
            tone(739.99, 0.12, "triangle", 0.08, 0.08);
            tone(880.00, 0.24, "triangle", 0.09, 0.16);
        },
    };
})();
