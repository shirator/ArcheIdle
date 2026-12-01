// ArcheAge Idle Web — Compact 2D Animated Idle RPG Stage (Canvas)
window.AA_SCENE = (() => {
    let canvas = null;
    let ctx = null;
    let rafId = null;
    let lastTs = 0;
    let time = 0;

    const scene = {
        mode: "idle", // "idle", "mining", "logging", "fishing", "farming", "craft", "commerce", "larceny", "combat"
        classKey: "darkrunner",
        armorSet: "leather",
        progress: 0, // 0..1
        enemyHpPct: 1,
        label: "",
    };

    const particles = [];
    const floats = [];
    let shake = 0;
    let actionPulse = 0;

    function spawnParticles(x, y, color, count = 6, speed = 45, gravity = 90) {
        for (let i = 0; i < count; i++) {
            const ang = -Math.PI * (0.15 + Math.random() * 0.7);
            const spd = speed * (0.5 + Math.random() * 0.8);
            particles.push({
                x, y,
                vx: Math.cos(ang) * spd + (Math.random() - 0.5) * 20,
                vy: Math.sin(ang) * spd,
                size: 2 + Math.random() * 2,
                color,
                life: 0.45 + Math.random() * 0.35,
                maxLife: 0.8,
                gravity,
            });
        }
        if (particles.length > 60) particles.splice(0, particles.length - 60);
    }

    function spawnFloat(text, color = "#f5c84c", x = 165, y = 26) {
        if (!text) return;
        floats.push({
            text: String(text).slice(0, 24),
            color,
            x: x + (Math.random() - 0.5) * 18,
            y,
            vy: -22,
            life: 1.15,
            maxLife: 1.15,
        });
        if (floats.length > 8) floats.shift();
    }

    function triggerEvent(kind, text, color) {
        actionPulse = 1.0;
        if (kind === "mining") {
            shake = 3;
            spawnParticles(168, 36, "#f5c84c", 8, 55, 130);
            spawnParticles(168, 36, "#9ea6b3", 5, 45, 140);
        } else if (kind === "logging") {
            shake = 3;
            spawnParticles(172, 26, "#4ade80", 7, 45, 55);
            spawnParticles(168, 42, "#c89d6c", 5, 45, 120);
        } else if (kind === "fishing") {
            spawnParticles(186, 46, "#38bdf8", 10, 55, 110);
            spawnParticles(186, 42, "#ffffff", 4, 40, 90);
        } else if (kind === "craft") {
            spawnParticles(152, 34, "#fb923c", 9, 50, 40);
            spawnParticles(152, 30, "#facc15", 5, 40, 20);
        } else if (kind === "commerce") {
            spawnParticles(125, 48, "#f5c84c", 7, 45, 60);
        } else if (kind === "combat_hit") {
            shake = 4;
            spawnParticles(188, 32, color || "#ef4444", 10, 65, 110);
        } else if (kind === "combat_kill") {
            shake = 6;
            spawnParticles(188, 32, "#f5c84c", 14, 75, 100);
            spawnParticles(188, 32, "#c084fc", 8, 65, 80);
        } else if (kind === "heal") {
            spawnParticles(76, 36, "#4ade80", 8, 35, -30);
        }
        if (text) spawnFloat(text, color || "#f5c84c");
    }

    function setState(next) {
        Object.assign(scene, next);
    }

    function armorColors() {
        if (scene.armorSet === "plate") return { body: "#9aa5b1", trim: "#dbeafe", cape: "#b91c1c" };
        if (scene.armorSet === "cloth") return { body: "#4f46e5", trim: "#c084fc", cape: "#312e81" };
        return { body: "#785134", trim: "#d9844c", cape: "#3f6212" };
    }

    function drawHero(x, y, swing, walkPhase, tool) {
        const col = armorColors();
        const bob = Math.sin(time * 4.5) * 1.2;
        const py = y + bob;

        ctx.save();
        ctx.translate(x, py);

        // Shadow
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.beginPath();
        ctx.ellipse(0, 14 - bob, 10, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cape
        ctx.fillStyle = col.cape;
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.lineTo(-12 - Math.sin(time * 6) * 2, 10);
        ctx.lineTo(-2, 10);
        ctx.closePath();
        ctx.fill();

        // Trade Pack on back when commerce
        if (tool === "pack") {
            ctx.fillStyle = "#8b5a2b";
            ctx.fillRect(-14, -10, 10, 14);
            ctx.strokeStyle = "#f5c84c";
            ctx.lineWidth = 1;
            ctx.strokeRect(-14, -10, 10, 14);
        }

        // Legs
        const lOff = walkPhase ? Math.sin(walkPhase) * 3 : 0;
        ctx.fillStyle = "#2b2520";
        ctx.fillRect(-4 + lOff, 6, 3, 8);
        ctx.fillRect(1 - lOff, 6, 3, 8);

        // Torso
        ctx.fillStyle = col.body;
        ctx.fillRect(-5, -5, 10, 12);
        ctx.fillStyle = col.trim;
        ctx.fillRect(-5, -1, 10, 2);

        // Head + Helmet
        ctx.fillStyle = "#f2cfa9";
        ctx.fillRect(-4, -13, 8, 8);
        ctx.fillStyle = col.body;
        ctx.fillRect(-5, -15, 10, 4);
        ctx.fillStyle = "#181512";
        ctx.fillRect(1, -10, 2, 2); // eye

        // Arm + Tool/Weapon
        ctx.save();
        ctx.translate(4, -2);
        ctx.rotate(swing);
        if (tool === "pickaxe") {
            ctx.strokeStyle = "#9c6b3b";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -10); ctx.stroke();
            ctx.strokeStyle = "#cbd5e1";
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(9, -14); ctx.lineTo(17, -6); ctx.stroke();
        } else if (tool === "axe") {
            ctx.strokeStyle = "#9c6b3b";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -10); ctx.stroke();
            ctx.fillStyle = "#cbd5e1";
            ctx.fillRect(11, -13, 6, 6);
        } else if (tool === "hammer") {
            ctx.strokeStyle = "#9c6b3b";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -8); ctx.stroke();
            ctx.fillStyle = "#94a3b8";
            ctx.fillRect(8, -12, 6, 4);
        } else if (tool === "rod") {
            ctx.strokeStyle = "#b4834b";
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(28, -14); ctx.stroke();
            // Fishing line down to bobber
            const bobY = 12 + Math.sin(time * 5) * 2;
            ctx.strokeStyle = "rgba(226,232,240,0.6)";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(28, -14); ctx.quadraticCurveTo(46, 0, 56, bobY); ctx.stroke();
            ctx.fillStyle = "#ef4444";
            ctx.beginPath(); ctx.arc(56, bobY, 2.5, 0, Math.PI * 2); ctx.fill();
        } else if (tool === "sword") {
            ctx.strokeStyle = "#f5c84c";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(3, -3); ctx.stroke();
            ctx.strokeStyle = "#e2e8f0";
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(3, -3); ctx.lineTo(18, -15); ctx.stroke();
        } else if (tool === "staff") {
            ctx.strokeStyle = "#7c3aed";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(12, -14); ctx.stroke();
            ctx.fillStyle = scene.classKey === "cleric" ? "#4ade80" : "#c084fc";
            ctx.beginPath(); ctx.arc(13, -15, 3.2, 0, Math.PI * 2); ctx.fill();
        } else if (tool === "bow") {
            ctx.strokeStyle = "#c89d6c";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(4, -2, 9, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
        }
        ctx.restore();
        ctx.restore();
    }

    function drawBackground(w, h) {
        // Warm dark ArcheAge twilight sky
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        if (scene.mode === "combat") {
            grad.addColorStop(0, "#231215");
            grad.addColorStop(1, "#181210");
        } else if (scene.mode === "fishing") {
            grad.addColorStop(0, "#12212e");
            grad.addColorStop(1, "#172936");
        } else {
            grad.addColorStop(0, "#191614");
            grad.addColorStop(1, "#221d18");
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Subtle stars + soft moon
        ctx.fillStyle = "rgba(245,200,76,0.32)";
        for (let i = 0; i < 10; i++) {
            const sx = (i * 37 + 13) % w;
            const sy = (i * 19 + 5) % 24;
            ctx.fillRect(sx, sy, 1.5, 1.5);
        }
        ctx.fillStyle = scene.mode === "combat" ? "rgba(239,68,68,0.22)" : "rgba(240,194,84,0.18)";
        ctx.beginPath(); ctx.arc(w - 34, 16, 8, 0, Math.PI * 2); ctx.fill();

        // Distant mountain silhouette for atmospheric depth
        ctx.fillStyle = scene.mode === "combat" ? "rgba(48,20,22,0.55)" : scene.mode === "fishing" ? "rgba(18,45,66,0.55)" : "rgba(38,32,26,0.55)";
        ctx.beginPath();
        ctx.moveTo(0, h - 14);
        ctx.lineTo(42, h - 32);
        ctx.lineTo(88, h - 22);
        ctx.lineTo(148, h - 36);
        ctx.lineTo(210, h - 24);
        ctx.lineTo(255, h - 34);
        ctx.lineTo(w, h - 18);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        // Ground or Water
        if (scene.mode === "fishing") {
            // Wooden pier on left, water on right
            ctx.fillStyle = "#4b3522";
            ctx.fillRect(0, 46, 130, h - 46);
            ctx.fillStyle = "#1d4ed8";
            ctx.fillRect(126, 48, w - 126, h - 48);
            ctx.strokeStyle = "rgba(56,189,248,0.55)";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            for (let wx = 128; wx < w; wx += 8) {
                const wy = 50 + Math.sin(time * 4 + wx * 0.15) * 1.6;
                if (wx === 128) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
            }
            ctx.stroke();
        } else {
            ctx.fillStyle = scene.mode === "combat" ? "#261a19" : "#28221c";
            ctx.fillRect(0, 48, w, h - 48);
            ctx.fillStyle = "rgba(217,132,76,0.28)";
            ctx.fillRect(0, 48, w, 1);
        }
    }

    function render(dt) {
        if (!ctx || !canvas) return;
        const w = canvas.width, h = canvas.height;
        time += dt;
        if (shake > 0) shake = Math.max(0, shake - dt * 18);
        if (actionPulse > 0) actionPulse = Math.max(0, actionPulse - dt * 4);

        ctx.save();
        if (shake > 0.2) {
            ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        }

        drawBackground(w, h);

        const swing = Math.sin(time * 7.5) * 0.65;

        if (scene.mode === "mining") {
            // Ore Vein Rock
            ctx.fillStyle = "#52525b";
            ctx.beginPath();
            ctx.moveTo(156, 48); ctx.lineTo(164, 24); ctx.lineTo(186, 20); ctx.lineTo(202, 34); ctx.lineTo(206, 48);
            ctx.closePath(); ctx.fill();
            // Glowing ore veins
            ctx.fillStyle = "#f5c84c";
            ctx.fillRect(170, 29, 5, 4);
            ctx.fillRect(184, 35, 6, 4);
            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(178, 25, 4, 3);
            drawHero(132, 36, swing, 0, "pickaxe");
        } else if (scene.mode === "logging") {
            // Tree (shakes slightly on swing)
            const tShake = Math.sin(time * 7.5) > 0.8 ? 1.5 : 0;
            ctx.fillStyle = "#6b4423";
            ctx.fillRect(172 + tShake, 26, 10, 22);
            ctx.fillStyle = "#166534";
            ctx.beginPath(); ctx.arc(177 + tShake, 20, 16, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#22c55e";
            ctx.beginPath(); ctx.arc(173 + tShake, 16, 10, 0, Math.PI * 2); ctx.fill();
            drawHero(142, 36, swing, 0, "axe");
        } else if (scene.mode === "fishing") {
            drawHero(106, 34, Math.sin(time * 2.5) * 0.08, 0, "rod");
            // Small swimming fish silhouette in water
            const fx = 165 + Math.sin(time * 2) * 26;
            ctx.fillStyle = "rgba(250,204,21,0.55)";
            ctx.beginPath(); ctx.ellipse(fx, 56, 5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        } else if (scene.mode === "commerce") {
            // Moving road dashes
            ctx.fillStyle = "rgba(217,132,76,0.35)";
            const offset = (time * 55) % 28;
            for (let rx = -offset; rx < w; rx += 28) ctx.fillRect(rx, 54, 12, 2);
            drawHero(120, 36, 0, time * 10, "pack");
        } else if (scene.mode === "combat") {
            // Hero on left, Boss on right
            const wpn = scene.classKey === "primeval" ? "bow" : (scene.classKey === "spellsinger" || scene.classKey === "cleric") ? "staff" : "sword";
            const lunge = Math.max(0, Math.sin(time * 5.5)) * 12;
            drawHero(74 + (wpn === "sword" ? lunge : 0), 36, wpn === "sword" ? swing : Math.sin(time * 4) * 0.25, 0, wpn);

            // Projectile for ranged classes
            if (wpn === "bow" || wpn === "staff") {
                const pt = (time * 1.8) % 1;
                const px = 92 + pt * 92;
                const py = 32 - Math.sin(pt * Math.PI) * 8;
                ctx.fillStyle = scene.classKey === "primeval" ? "#facc15" : scene.classKey === "cleric" ? "#4ade80" : "#c084fc";
                ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
            }

            // Boss silhouette on right
            const bBob = Math.sin(time * 3.5 + 1) * 1.8;
            const bx = 192, by = 33 + bBob;
            ctx.fillStyle = "rgba(0,0,0,0.45)";
            ctx.beginPath(); ctx.ellipse(bx, 48, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = actionPulse > 0.3 ? "#fca5a5" : "#7f1d1d";
            ctx.beginPath(); ctx.arc(bx, by, 14, 0, Math.PI * 2); ctx.fill();
            // Horns
            ctx.fillStyle = "#f5c84c";
            ctx.beginPath(); ctx.moveTo(bx - 10, by - 8); ctx.lineTo(bx - 16, by - 18); ctx.lineTo(bx - 4, by - 12); ctx.fill();
            ctx.beginPath(); ctx.moveTo(bx + 10, by - 8); ctx.lineTo(bx + 16, by - 18); ctx.lineTo(bx + 4, by - 12); ctx.fill();
            // Glowing eyes
            ctx.fillStyle = "#fde047";
            ctx.fillRect(bx - 6, by - 3, 3, 3);
            ctx.fillRect(bx + 2, by - 3, 3, 3);
        } else if (scene.mode === "farming") {
            // Garden patch with growing crops (no fire!)
            ctx.fillStyle = "#5c3d24";
            ctx.fillRect(148, 44, 62, 6);
            for (let i = 0; i < 4; i++) {
                const gx = 156 + i * 14;
                const sway = Math.sin(time * 3 + i) * 1.5;
                ctx.strokeStyle = "#22c55e";
                ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(gx, 44); ctx.lineTo(gx + sway, 32); ctx.stroke();
                ctx.fillStyle = i % 2 === 0 ? "#4ade80" : "#facc15";
                ctx.beginPath(); ctx.arc(gx + sway, 30, 3, 0, Math.PI * 2); ctx.fill();
            }
            drawHero(122, 36, swing * 0.6, 0, "hammer");
        } else if (scene.mode === "cooking") {
            // Cooking pot over campfire
            const fl = 4.5 + Math.sin(time * 11) * 1.3;
            ctx.fillStyle = "#78350f";
            ctx.fillRect(154, 46, 18, 3);
            ctx.fillStyle = "rgba(249,115,22,0.85)";
            ctx.beginPath(); ctx.arc(163, 43, fl, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#334155";
            ctx.beginPath(); ctx.arc(163, 35, 9, 0, Math.PI); ctx.fill();
            ctx.fillRect(154, 32, 18, 4);
            // Steam puffs
            const stY = 26 - ((time * 14) % 12);
            ctx.fillStyle = "rgba(226,232,240,0.45)";
            ctx.beginPath(); ctx.arc(161 + Math.sin(time * 4) * 2, stY, 2.5, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(166 - Math.sin(time * 3) * 2, stY - 3, 2, 0, Math.PI * 2); ctx.fill();
            drawHero(126, 36, swing * 0.5, 0, "hammer");
        } else if (scene.mode === "larceny") {
            // Treasure crate / coinpurse with gold shimmer (no fire!)
            ctx.fillStyle = "#78350f";
            ctx.fillRect(156, 34, 24, 14);
            ctx.strokeStyle = "#f5c84c";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(156, 34, 24, 14);
            ctx.fillStyle = "#fde047";
            ctx.fillRect(166, 38, 4, 4);
            drawHero(126, 36, swing * 0.5, 0, "none");
        } else if (scene.mode === "metalwork") {
            // Anvil + forge glow (only for Metalwork!)
            ctx.fillStyle = "#475569";
            ctx.fillRect(150, 38, 22, 6);
            ctx.fillRect(156, 44, 10, 4);
            const fl = 4 + Math.sin(time * 12) * 1.5;
            ctx.fillStyle = "rgba(251,146,60,0.85)";
            ctx.beginPath(); ctx.arc(196, 43, fl, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#fef08a";
            ctx.beginPath(); ctx.arc(196, 44, fl * 0.5, 0, Math.PI * 2); ctx.fill();
            drawHero(126, 36, swing, 0, "hammer");
        } else if (scene.mode === "craft" || scene.mode === "carpentry" || scene.mode === "tailoring" || scene.mode === "handicrafts" || scene.mode === "alchemy") {
            // Clean Wooden Workbench / Alchemy Table (no fire!)
            ctx.fillStyle = "#6b4423";
            ctx.fillRect(148, 38, 34, 4);
            ctx.fillRect(152, 42, 4, 6);
            ctx.fillRect(174, 42, 4, 6);
            if (scene.mode === "alchemy") {
                ctx.fillStyle = "#38bdf8";
                ctx.beginPath(); ctx.arc(159, 34, 3.5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = "#c084fc";
                ctx.beginPath(); ctx.arc(170, 34, 3.5, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.fillStyle = "#cbd5e1";
                ctx.fillRect(156, 34, 18, 4);
            }
            drawHero(126, 36, swing, 0, "hammer");
        } else {
            // Idle Campfire!
            const fl = 5 + Math.sin(time * 10) * 1.4;
            ctx.fillStyle = "#78350f";
            ctx.fillRect(150, 45, 16, 3);
            ctx.fillStyle = "rgba(249,115,22,0.85)";
            ctx.beginPath(); ctx.arc(158, 42, fl, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "#fde047";
            ctx.beginPath(); ctx.arc(158, 43, fl * 0.52, 0, Math.PI * 2); ctx.fill();
            drawHero(124, 36, 0.2, 0, "none");
        }

        // Particles
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.life -= dt;
            if (p.life <= 0) { particles.splice(i, 1); continue; }
            p.vy += p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
        }
        ctx.globalAlpha = 1;

        // Floating combat/drop texts
        ctx.font = "bold 10.5px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        for (let i = floats.length - 1; i >= 0; i--) {
            const f = floats[i];
            f.life -= dt;
            if (f.life <= 0) { floats.splice(i, 1); continue; }
            f.y += f.vy * dt;
            ctx.globalAlpha = Math.min(1, f.life / 0.45);
            ctx.fillStyle = "#000";
            ctx.fillText(f.text, f.x + 1, f.y + 1);
            ctx.fillStyle = f.color;
            ctx.fillText(f.text, f.x, f.y);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
    }

    function loop(ts) {
        if (!lastTs) lastTs = ts;
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        if (!document.hidden) render(dt);
        rafId = requestAnimationFrame(loop);
    }

    function init() {
        canvas = document.getElementById("idle-scene-canvas");
        if (!canvas) return;
        ctx = canvas.getContext("2d");
        if (!rafId) rafId = requestAnimationFrame(loop);
    }

    return { init, setState, triggerEvent, spawnFloat };
})();
