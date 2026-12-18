import { useEffect, useRef } from "react";

function createGlowSprite(size, stops) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const gctx = c.getContext("2d");
  const r = size / 2;
  const grad = gctx.createRadialGradient(r, r, 0.5, r, r, r);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);
  return c;
}

export default function Background4DGreen() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let isMobile = false;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let targetPX = 0.5;
    let targetPY = 0.5;
    let scrollFactor = 0;

    // Pre-rendered glow sprites (zero per-frame radial gradient allocations)
    const fireflySprite = createGlowSprite(48, [
      [0, "rgba(255, 255, 255, 0.95)"],
      [0.35, "rgba(253, 224, 71, 0.65)"],
      [1, "rgba(34, 197, 94, 0)"],
    ]);
    const orbSprite = createGlowSprite(48, [
      [0, "rgba(255, 255, 255, 0.8)"],
      [0.45, "rgba(94, 234, 212, 0.45)"],
      [1, "rgba(34, 197, 94, 0)"],
    ]);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      // 1x DPR for glowing canvas keeps mobile GPU smooth while looking identical
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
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
      if (ripples.length > 6) ripples.shift();
    };

    const onMove = (x, y) => {
      if (!width || !height) return;
      targetPX = x / width;
      targetPY = y / height;
    };
    const onMouse = (e) => onMove(e.clientX, e.clientY);
    const onPointerDown = (e) => {
      spawnRipple(e.clientX, e.clientY, 0.42, 0.85);
      onMove(e.clientX, e.clientY);
    };
    const onScroll = () => {
      scrollFactor = (window.scrollY || 0) * 0.0022;
    };

    window.addEventListener("mousemove", onMouse, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const comets = Array.from({ length: 14 }, (_, i) => ({
      x: ((i * 0.37) % 1.2) - 0.1,
      y: (i * 0.19) % 1,
      z: 0.35 + (i % 5) * 0.16,
      speed: 0.38 + (i % 6) * 0.14,
      len: 70 + (i % 5) * 28,
      angle: -0.22 + (i % 3) * 0.11,
      hue: i % 3 === 0 ? "190, 242, 100" : i % 3 === 1 ? "94, 234, 212" : "253, 224, 71",
    }));

    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 0.6180339887) % 1,
      y: (i * 0.3819660113) % 1,
      z: 0.25 + ((i * 11) % 12) * 0.065,
      size: 6 + ((i * 7) % 14),
      speedY: 0.045 + ((i * 5) % 8) * 0.014,
      drift: 1.1 + (i % 6) * 0.4,
      phase: i * 1.17,
      kind: i % 4 === 0 ? "leaf" : i % 2 === 0 ? "firefly" : "orb",
    }));

    const ribbons = [
      { baseY: 0.18, amp: 30, freq: 0.0042, speed: 2.9, outer: "74, 222, 128", mid: "190, 242, 100" },
      { baseY: 0.38, amp: 40, freq: 0.0033, speed: -2.4, outer: "16, 185, 129", mid: "94, 234, 212" },
      { baseY: 0.58, amp: 44, freq: 0.0028, speed: 3.4, outer: "34, 197, 94", mid: "253, 224, 71" },
      { baseY: 0.8, amp: 34, freq: 0.0044, speed: -3.2, outer: "20, 184, 166", mid: "167, 243, 208" },
    ];

    const start = performance.now();
    let lastPulseTime = 0;
    let lastFrameTime = 0;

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
      ctx.restore();
    };

    const render = (now) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      // ~34fps pace on mobile keeps live 5D motion fast while freeing CPU/GPU for 60fps scroll
      const minDelta = prefersReduced ? 100 : isMobile ? 28 : 16;
      if (now - lastFrameTime < minDelta) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = now;

      const t = (now - start) * 0.001;
      pointerX += (targetPX - pointerX) * 0.1;
      pointerY += (targetPY - pointerY) * 0.1;

      if (t - lastPulseTime > 1.75) {
        lastPulseTime = t;
        spawnRipple(
          width * (0.5 + Math.sin(t) * 0.16),
          height * (0.36 + Math.cos(t * 0.8) * 0.14),
          0.35,
          0.36
        );
      }

      ctx.clearRect(0, 0, width, height);

      // 1. 5D Holographic Perspective Floor Grid
      const horizonY = height * 0.34 + (pointerY - 0.5) * 38;
      const vanishX = width * 0.5 + (pointerX - 0.5) * 100;
      ctx.save();
      ctx.strokeStyle = "rgba(167, 243, 208, 0.24)";
      ctx.lineWidth = 1.1;
      const cols = isMobile ? 5 : 7;
      for (let i = -cols; i <= cols; i++) {
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 22, horizonY);
        ctx.lineTo(vanishX + i * 220, height + 20);
        ctx.stroke();
      }
      const rows = isMobile ? 5 : 7;
      for (let row = 0; row < rows; row++) {
        const prog = (row / rows + (t * 0.6 + scrollFactor * 0.45)) % 1;
        const y = horizonY + Math.pow(prog, 1.75) * (height - horizonY);
        ctx.strokeStyle = `rgba(190, 242, 100, ${0.12 + prog * 0.22})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 2. Sweeping Volumetric 5D Spotlight Beams
      const beamCount = isMobile ? 3 : 5;
      for (let i = 0; i < beamCount; i++) {
        const sweep = Math.sin(t * (1.3 + i * 0.32) + i * 1.6);
        const beamX = width * (0.14 + i * (0.72 / Math.max(1, beamCount - 1)) + sweep * 0.12);
        ctx.fillStyle = i % 2 === 0 ? "rgba(163, 230, 53, 0.12)" : "rgba(94, 234, 212, 0.10)";
        ctx.beginPath();
        ctx.moveTo(beamX - 45, 0);
        ctx.lineTo(beamX + 55, 0);
        ctx.lineTo(beamX + 210 + sweep * 40, height);
        ctx.lineTo(beamX - 15 + sweep * 40, height);
        ctx.closePath();
        ctx.fill();
      }

      // 3. Fast Multi-Pass Glowing 5D Electric Ribbons
      const step = isMobile ? Math.max(24, Math.floor(width / 18)) : Math.max(18, Math.floor(width / 30));
      const ribbonCount = isMobile ? 3 : ribbons.length;
      for (let rIdx = 0; rIdx < ribbonCount; rIdx++) {
        const rb = ribbons[rIdx];
        const depthScale = 0.45 + rIdx * 0.16;
        const yOffset = (pointerY - 0.5) * 44 * depthScale - (scrollFactor * 30 * depthScale) % 44;

        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const phase5D =
            x * rb.freq +
            t * rb.speed +
            scrollFactor * (rIdx + 1) * 0.5 +
            (pointerX - 0.5) * 2.0;
          const y = height * rb.baseY + yOffset + Math.sin(phase5D) * rb.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = `rgba(${rb.outer}, 0.25)`;
        ctx.lineWidth = 12;
        ctx.stroke();

        ctx.strokeStyle = `rgba(${rb.mid}, 0.55)`;
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }

      // 4. Fast Shooting 5D Light Streaks
      const activeComets = isMobile ? 8 : comets.length;
      for (let i = 0; i < activeComets; i++) {
        const c = comets[i];
        const prog = (c.x + t * c.speed) % 1.35;
        const headX = (prog - 0.15) * width;
        const headY = c.y * height + Math.sin(t * 2.2 + c.x * 10) * 18;
        const tailX = headX - Math.cos(c.angle) * c.len * c.z;
        const tailY = headY - Math.sin(c.angle) * c.len * c.z;

        ctx.strokeStyle = `rgba(${c.hue}, 0.65)`;
        ctx.lineWidth = 2.4 * c.z;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(headX, headY);
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        ctx.beginPath();
        ctx.arc(headX, headY, 2 * c.z, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Fast Expanding Shockwave Rings
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += rp.speed;
        rp.alpha *= 0.95;
        if (rp.r >= rp.maxR || rp.alpha <= 0.025) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(190, 242, 100, ${rp.alpha * 0.5})`;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${rp.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 6. Fast Sprite-Blitted Fireflies, Orbs & 3D Leaves
      const activeParticles = isMobile ? 16 : particles.length;
      for (let i = 0; i < activeParticles; i++) {
        const p = particles[i];
        const py = ((p.y - t * p.speedY - scrollFactor * p.z * 0.08) % 1 + 1) % 1;
        const px = p.x + Math.sin(t * p.drift + p.phase) * 0.045;
        const cx = px * width;
        const cy = py * height;
        const r = p.size * (0.75 + p.z * 0.85);

        if (p.kind === "leaf") {
          const angle = Math.sin(t * 2.4 + p.phase) * 0.85 + p.phase;
          const flipCos = Math.cos(t * 3.1 + p.phase);
          drawLeaf3D(cx, cy, r * 0.85, angle, flipCos, 0.25 + p.z * 0.28);
        } else {
          const pulse = p.kind === "firefly" ? 0.55 + 0.45 * Math.sin(t * 6.0 + p.phase) : 0.4 + 0.4 * p.z;
          ctx.globalAlpha = pulse;
          const sprite = p.kind === "firefly" ? fireflySprite : orbSprite;
          ctx.drawImage(sprite, cx - r, cy - r, r * 2, r * 2);
          ctx.globalAlpha = 1;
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
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{
        transform: "translateZ(0)",
        background:
          "radial-gradient(circle at 20% 18%, #22c55e 0%, #15803d 38%, #065f46 72%, #052e16 100%)",
      }}
    >
      {/* Lightweight CSS gradient orbs (zero filter:blur GPU stalls) */}
      <span
        className="sabzi-bg-orb-a pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(163,230,53,0.36) 0%, transparent 70%)" }}
      />
      <span
        className="sabzi-bg-orb-b pointer-events-none absolute -right-24 top-1/4 h-[440px] w-[440px] rounded-full"
        style={{ background: "radial-gradient(circle, rgba(110,231,183,0.3) 0%, transparent 70%)" }}
      />
      <span
        className="sabzi-bg-orb-a pointer-events-none absolute bottom-0 left-1/4 h-96 w-96 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(45,212,191,0.28) 0%, transparent 70%)" }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
