import { useEffect, useRef } from "react";

export default function Background4DGreen() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let targetPX = 0.5;
    let targetPY = 0.5;
    let scrollFactor = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const ripples = [];
    const spawnRipple = (x, y, maxFactor = 0.42, strength = 0.85) => {
      ripples.push({
        x,
        y,
        r: 8,
        speed: 9.5,
        maxR: Math.max(width, height) * maxFactor,
        alpha: strength,
      });
      if (ripples.length > 10) ripples.shift();
    };

    const onMove = (x, y) => {
      if (!width || !height) return;
      targetPX = x / width;
      targetPY = y / height;
    };
    const onMouse = (e) => onMove(e.clientX, e.clientY);
    const onTouch = (e) => {
      if (e.touches?.[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onPointerDown = (e) => {
      spawnRipple(e.clientX, e.clientY, 0.48, 0.95);
      onMove(e.clientX, e.clientY);
    };
    const onScroll = () => {
      scrollFactor = (window.scrollY || 0) * 0.0025;
    };
    const onOrientation = (e) => {
      if (typeof e.gamma === "number" && typeof e.beta === "number") {
        targetPX = Math.max(0, Math.min(1, 0.5 + e.gamma / 65));
        targetPY = Math.max(0, Math.min(1, 0.5 + (e.beta - 35) / 75));
      }
    };

    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    try {
      window.addEventListener("deviceorientation", onOrientation, { passive: true });
    } catch {
      // Ignore unsupported orientation listeners
    }

    // Fast shooting 5D neon light streaks across depth planes
    const comets = Array.from({ length: 18 }, (_, i) => ({
      x: ((i * 0.37) % 1.2) - 0.1,
      y: (i * 0.19) % 1,
      z: 0.35 + (i % 5) * 0.16,
      speed: 0.38 + (i % 6) * 0.14,
      len: 75 + (i % 5) * 32,
      angle: -0.22 + (i % 3) * 0.11,
      hue: i % 3 === 0 ? "190, 242, 100" : i % 3 === 1 ? "94, 234, 212" : "253, 224, 71",
    }));

    // Fast Z-depth glowing particles & tumbling 3D leaves
    const particles = Array.from({ length: 40 }, (_, i) => ({
      x: (i * 0.6180339887) % 1,
      y: (i * 0.3819660113) % 1,
      z: 0.25 + ((i * 11) % 12) * 0.065,
      size: 5 + ((i * 7) % 15),
      speedY: 0.045 + ((i * 5) % 8) * 0.014,
      drift: 1.1 + (i % 6) * 0.4,
      phase: i * 1.17,
      kind: i % 4 === 0 ? "leaf" : i % 2 === 0 ? "firefly" : "orb",
    }));

    // Fast 5D Neon-Emerald & Gold Energy Ribbons
    const ribbons = [
      { baseY: 0.16, amp: 32, freq: 0.0042, speed: 2.9, outer: "74, 222, 128", mid: "190, 242, 100" },
      { baseY: 0.32, amp: 42, freq: 0.0033, speed: -2.4, outer: "16, 185, 129", mid: "94, 234, 212" },
      { baseY: 0.49, amp: 48, freq: 0.0028, speed: 3.4, outer: "34, 197, 94", mid: "253, 224, 71" },
      { baseY: 0.66, amp: 40, freq: 0.0036, speed: -3.1, outer: "132, 204, 22", mid: "217, 249, 157" },
      { baseY: 0.83, amp: 34, freq: 0.0044, speed: 3.7, outer: "20, 184, 166", mid: "167, 243, 208" },
    ];

    const start = performance.now();
    let lastPulseTime = 0;

    const drawLeaf3D = (x, y, radius, angle, flipCos, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(Math.max(0.26, Math.abs(flipCos)), 1);
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.quadraticCurveTo(radius * 0.95, -radius * 0.2, 0, radius);
      ctx.quadraticCurveTo(-radius * 0.95, -radius * 0.2, 0, -radius);
      ctx.fillStyle = `rgba(163, 230, 53, ${alpha})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.78);
      ctx.lineTo(0, radius * 0.78);
      ctx.stroke();
      ctx.restore();
    };

    const render = (now) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const t = (now - start) * 0.001;
      pointerX += (targetPX - pointerX) * 0.1;
      pointerY += (targetPY - pointerY) * 0.1;

      // Auto-emit fast central 5D light pulse rings every ~1.45s
      if (t - lastPulseTime > 1.45) {
        lastPulseTime = t;
        spawnRipple(
          width * (0.5 + Math.sin(t) * 0.16),
          height * (0.36 + Math.cos(t * 0.8) * 0.14),
          0.38,
          0.42
        );
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Fast 5D Holographic Perspective Floor Grid
      const horizonY = height * 0.34 + (pointerY - 0.5) * 44;
      const vanishX = width * 0.5 + (pointerX - 0.5) * 120;
      ctx.save();
      ctx.strokeStyle = "rgba(167, 243, 208, 0.26)";
      ctx.lineWidth = 1.15;
      for (let i = -7; i <= 7; i++) {
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 22, horizonY);
        ctx.lineTo(vanishX + i * 230, height + 20);
        ctx.stroke();
      }
      for (let row = 0; row < 7; row++) {
        const prog = (row / 7 + (t * 0.65 + scrollFactor * 0.5)) % 1;
        const y = horizonY + Math.pow(prog, 1.75) * (height - horizonY);
        ctx.strokeStyle = `rgba(190, 242, 100, ${0.12 + prog * 0.25})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // Switch to additive light blending for vivid real-time neon glow!
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 2. Fast Sweeping Volumetric 5D Laser/Spotlight Beams
      for (let i = 0; i < 5; i++) {
        const sweep = Math.sin(t * (1.3 + i * 0.28) + i * 1.4);
        const beamX = width * (0.1 + i * 0.2 + sweep * 0.14 + (pointerX - 0.5) * 0.12);
        const grad = ctx.createLinearGradient(beamX - 90, 0, beamX + 160, height);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.22)");
        grad.addColorStop(0.45, "rgba(163, 230, 53, 0.15)");
        grad.addColorStop(1, "rgba(16, 185, 129, 0.01)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(beamX - 55, 0);
        ctx.lineTo(beamX + 65, 0);
        ctx.lineTo(beamX + 250 + sweep * 45, height);
        ctx.lineTo(beamX - 20 + sweep * 45, height);
        ctx.closePath();
        ctx.fill();
      }

      // 3. Fast Multi-Pass Glowing 5D Electric Ribbons
      const step = Math.max(16, Math.floor(width / 34));
      for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
        const rb = ribbons[rIdx];
        const depthScale = 0.45 + rIdx * 0.16;
        const yOffset = (pointerY - 0.5) * 52 * depthScale - (scrollFactor * 36 * depthScale) % 48;

        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const phase5D =
            x * rb.freq +
            t * rb.speed +
            scrollFactor * (rIdx + 1) * 0.6 +
            Math.sin(t * 1.5 + rIdx) * 1.3 +
            (pointerX - 0.5) * 2.2;
          const y =
            height * rb.baseY +
            yOffset +
            Math.sin(phase5D) * rb.amp +
            Math.cos(phase5D * 0.6 - t * 1.8) * (rb.amp * 0.42);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        // Wide outer neon bloom
        ctx.strokeStyle = `rgba(${rb.outer}, 0.24)`;
        ctx.lineWidth = 14;
        ctx.stroke();

        // Mid luminous halo
        ctx.strokeStyle = `rgba(${rb.mid}, 0.52)`;
        ctx.lineWidth = 4.5;
        ctx.stroke();

        // Crisp white-hot electric core
        ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // 4. Fast Shooting 5D Light Comets / Streaks
      for (const c of comets) {
        const prog = (c.x + t * c.speed) % 1.35;
        const headX = (prog - 0.15) * width + (pointerX - 0.5) * c.z * 60;
        const headY = c.y * height + Math.sin(t * 2.2 + c.x * 10) * 22 + (pointerY - 0.5) * c.z * 40;
        const tailX = headX - Math.cos(c.angle) * c.len * c.z;
        const tailY = headY - Math.sin(c.angle) * c.len * c.z;

        const g = ctx.createLinearGradient(tailX, tailY, headX, headY);
        g.addColorStop(0, `rgba(${c.hue}, 0)`);
        g.addColorStop(0.7, `rgba(${c.hue}, 0.55)`);
        g.addColorStop(1, "rgba(255, 255, 255, 0.95)");

        ctx.strokeStyle = g;
        ctx.lineWidth = 2.6 * c.z;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(headX, headY);
        ctx.stroke();

        // Glowing tip flare
        ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
        ctx.beginPath();
        ctx.arc(headX, headY, 2.2 * c.z, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Fast Expanding Neon 5D Shockwave Rings
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += rp.speed;
        rp.alpha *= 0.955;
        if (rp.r >= rp.maxR || rp.alpha <= 0.02) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(190, 242, 100, ${rp.alpha * 0.45})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${rp.alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 6. Fast Z-Depth Fireflies, Orbs & 3D Leaves
      for (const p of particles) {
        const py = ((p.y - t * p.speedY - scrollFactor * p.z * 0.1) % 1 + 1) % 1;
        const px =
          p.x +
          Math.sin(t * p.drift + p.phase) * 0.05 +
          (pointerX - 0.5) * p.z * 0.1;
        const cx = px * width;
        const cy = py * height + (pointerY - 0.5) * p.z * 48;
        const r = p.size * (0.7 + p.z * 0.85);

        if (p.kind === "leaf") {
          const angle = Math.sin(t * 2.4 + p.phase) * 0.85 + p.phase;
          const flipCos = Math.cos(t * 3.1 + p.phase);
          drawLeaf3D(cx, cy, r * 0.9, angle, flipCos, 0.25 + p.z * 0.3);
        } else if (p.kind === "firefly") {
          const pulse = 0.5 + 0.5 * Math.sin(t * 6.5 + p.phase);
          const g = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, r);
          g.addColorStop(0, `rgba(255, 255, 255, ${0.95 * pulse})`);
          g.addColorStop(0.4, `rgba(253, 224, 71, ${0.65 * pulse})`);
          g.addColorStop(1, "rgba(34, 197, 94, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const g = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, r * 0.9);
          g.addColorStop(0, `rgba(255, 255, 255, ${0.65 * p.z})`);
          g.addColorStop(0.45, `rgba(94, 234, 212, ${0.38 * p.z})`);
          g.addColorStop(1, "rgba(34, 197, 94, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      try {
        window.removeEventListener("deviceorientation", onOrientation);
      } catch {
        // Ignore
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{
        background:
          "radial-gradient(circle at 20% 18%, #22c55e 0%, #15803d 38%, #065f46 72%, #052e16 100%)",
      }}
    >
      {/* Fast Breathing 5D Neon Emerald & Lime Light Orbs */}
      <span className="sabzi-bg-orb-a pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-lime-400/40 blur-3xl" />
      <span className="sabzi-bg-orb-b pointer-events-none absolute -right-24 top-1/4 h-[460px] w-[460px] rounded-full bg-emerald-300/35 blur-3xl" />
      <span className="sabzi-bg-orb-a pointer-events-none absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-teal-400/30 blur-3xl" />

      {/* Live Fast 5D Electric Lighting Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
