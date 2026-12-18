import { useEffect, useRef } from "react";

function createStarSprite(colorRgb) {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const gctx = c.getContext("2d");
  const half = size / 2;

  const grad = gctx.createRadialGradient(half, half, 1, half, half, half);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.32, `rgba(${colorRgb}, 0.72)`);
  grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
  gctx.fillStyle = grad;
  gctx.beginPath();
  gctx.arc(half, half, half, 0, Math.PI * 2);
  gctx.fill();

  gctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  const r = half * 0.72;
  gctx.beginPath();
  gctx.moveTo(half, half - r);
  gctx.lineTo(half + r * 0.14, half - r * 0.14);
  gctx.lineTo(half + r, half);
  gctx.lineTo(half + r * 0.14, half + r * 0.14);
  gctx.lineTo(half, half + r);
  gctx.lineTo(half - r * 0.14, half + r * 0.14);
  gctx.lineTo(half - r, half);
  gctx.lineTo(half - r * 0.14, half - r * 0.14);
  gctx.closePath();
  gctx.fill();
  return c;
}

export default function Hero5DLighting({ pointerNormRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let w = 0;
    let h = 0;
    let isMobile = false;
    let inView = true;

    const goldSprite = createStarSprite("253, 224, 71");
    const cyanSprite = createStarSprite("94, 234, 212");

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      w = parent.clientWidth;
      h = parent.clientHeight;
      isMobile = window.innerWidth < 768;
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.02 }
          )
        : null;
    if (io) io.observe(canvas);

    window.addEventListener("resize", resize);

    const flares = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 0.6180339) % 1,
      y: (i * 0.381966) % 1,
      z: 0.4 + (i % 5) * 0.14,
      speed: 0.18 + (i % 6) * 0.06,
      phase: i * 1.3,
      size: 10 + (i % 5) * 4,
      gold: i % 2 === 0,
    }));

    const helixArcs = [
      { speed: 3.4, phase: 0, outer: "250, 204, 21", core: "254, 249, 195", ampRatio: 0.18 },
      { speed: -3.0, phase: Math.PI, outer: "45, 212, 191", core: "204, 251, 241", ampRatio: 0.16 },
      { speed: 4.1, phase: 1.4, outer: "163, 230, 53", core: "255, 255, 255", ampRatio: 0.11 },
    ];

    const start = performance.now();
    let lastFrameTime = 0;

    const render = (now) => {
      if (!w || !h || document.hidden || !inView) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const minDelta = isMobile ? 28 : 16;
      if (now - lastFrameTime < minDelta) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = now;

      const t = (now - start) * 0.001;
      const ptr = pointerNormRef?.current || { x: 0.5, y: 0.5 };

      ctx.clearRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1. Sweeping Prismatic Spotlight Curtain
      const sweepPos = ((t * 0.48) % 1.6) - 0.3;
      const sweepX = sweepPos * w;
      const curtain = ctx.createLinearGradient(sweepX - 90, 0, sweepX + 120, h);
      curtain.addColorStop(0, "rgba(253, 224, 71, 0)");
      curtain.addColorStop(0.42, "rgba(253, 224, 71, 0.16)");
      curtain.addColorStop(0.5, "rgba(255, 255, 255, 0.24)");
      curtain.addColorStop(0.58, "rgba(45, 212, 191, 0.16)");
      curtain.addColorStop(1, "rgba(45, 212, 191, 0)");
      ctx.fillStyle = curtain;
      ctx.beginPath();
      ctx.moveTo(sweepX - 75, 0);
      ctx.lineTo(sweepX + 85, 0);
      ctx.lineTo(sweepX + 195, h);
      ctx.lineTo(sweepX + 30, h);
      ctx.closePath();
      ctx.fill();

      // 2. Double-Helix 5D Electric Light Arcs
      const step = isMobile ? Math.max(20, Math.floor(w / 18)) : Math.max(14, Math.floor(w / 28));
      for (const arc of helixArcs) {
        const amp = h * arc.ampRatio;
        ctx.beginPath();
        for (let x = 0; x <= w + step; x += step) {
          const normX = x / w;
          const env = Math.sin(normX * Math.PI);
          const y =
            h * 0.52 +
            (ptr.y - 0.5) * 24 +
            Math.sin(normX * 7.5 + t * arc.speed + arc.phase) * amp * (0.45 + env * 0.55);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${arc.outer}, 0.25)`;
        ctx.lineWidth = 9;
        ctx.stroke();

        ctx.strokeStyle = `rgba(${arc.core}, 0.72)`;
        ctx.lineWidth = 1.9;
        ctx.stroke();
      }

      // 3. Cached Star Flares (zero per-frame gradient allocations)
      const activeFlares = isMobile ? 10 : flares.length;
      for (let i = 0; i < activeFlares; i++) {
        const f = flares[i];
        const fx = ((f.x + t * f.speed * 0.35) % 1.1 - 0.05) * w;
        const fy = ((f.y + Math.sin(t * 2.1 + f.phase) * 0.08 + 1) % 1) * h;
        const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.8 + f.phase));
        const r = f.size * f.z;
        ctx.globalAlpha = pulse * 0.85;
        ctx.drawImage(f.gold ? goldSprite : cyanSprite, fx - r, fy - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [pointerNormRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
