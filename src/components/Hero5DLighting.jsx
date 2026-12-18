import { useEffect, useRef } from "react";

export default function Hero5DLighting({ pointerNorm = { x: 0.5, y: 0.5 } }) {
  const canvasRef = useRef(null);
  const ptrRef = useRef(pointerNorm);
  ptrRef.current = pointerNorm;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener("resize", resize);

    // 4-point diamond light flares & glowing golden/cyan particles inside hero box
    const flares = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 0.6180339) % 1,
      y: (i * 0.381966) % 1,
      z: 0.35 + (i % 5) * 0.16,
      speed: 0.18 + (i % 6) * 0.06,
      phase: i * 1.3,
      size: 4 + (i % 5) * 2.5,
      gold: i % 2 === 0,
    }));

    const start = performance.now();

    const drawStarFlare = (x, y, r, alpha, colorRgb) => {
      ctx.save();
      ctx.translate(x, y);
      const grad = ctx.createRadialGradient(0, 0, 0.5, 0, 0, r * 2.1);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      grad.addColorStop(0.35, `rgba(${colorRgb}, ${alpha * 0.75})`);
      grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Sharp 4-point star glint
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.5);
      ctx.lineTo(r * 0.22, -r * 0.22);
      ctx.lineTo(r * 1.5, 0);
      ctx.lineTo(r * 0.22, r * 0.22);
      ctx.lineTo(0, r * 1.5);
      ctx.lineTo(-r * 0.22, r * 0.22);
      ctx.lineTo(-r * 1.5, 0);
      ctx.lineTo(-r * 0.22, -r * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = (now) => {
      if (!w || !h || document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const t = (now - start) * 0.001;
      const px = ptrRef.current.x;
      const py = ptrRef.current.y;

      ctx.clearRect(0, 0, w, h);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // 1. High-speed Sweeping Prismatic Spotlight Curtain (Gold + Aqua + Lime)
      const sweepPos = ((t * 0.48) % 1.6) - 0.3;
      const sweepX = sweepPos * w;
      const curtain = ctx.createLinearGradient(sweepX - 110, 0, sweepX + 140, h);
      curtain.addColorStop(0, "rgba(253, 224, 71, 0)");
      curtain.addColorStop(0.42, "rgba(253, 224, 71, 0.16)");
      curtain.addColorStop(0.5, "rgba(255, 255, 255, 0.24)");
      curtain.addColorStop(0.58, "rgba(45, 212, 191, 0.18)");
      curtain.addColorStop(1, "rgba(45, 212, 191, 0)");
      ctx.fillStyle = curtain;
      ctx.beginPath();
      ctx.moveTo(sweepX - 80, 0);
      ctx.lineTo(sweepX + 95, 0);
      ctx.lineTo(sweepX + 210, h);
      ctx.lineTo(sweepX + 35, h);
      ctx.closePath();
      ctx.fill();

      // 2. Interactive Stage Spotlight Bloom following cursor/touch
      const spotX = px * w;
      const spotY = py * h;
      const spot = ctx.createRadialGradient(spotX, spotY, 8, spotX, spotY, Math.max(w, h) * 0.38);
      spot.addColorStop(0, "rgba(254, 240, 138, 0.22)");
      spot.addColorStop(0.45, "rgba(74, 222, 128, 0.12)");
      spot.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);

      // 3. Double-Helix 5D Electric Light Arcs (Gold-Amber & Cyan-Lime) connecting Text -> Basket
      const helixArcs = [
        { speed: 3.4, phase: 0, amp: h * 0.18, outer: "250, 204, 21", core: "254, 249, 195" },
        { speed: -3.0, phase: Math.PI, amp: h * 0.16, outer: "45, 212, 191", core: "204, 251, 241" },
        { speed: 4.1, phase: 1.4, amp: h * 0.11, outer: "163, 230, 53", core: "255, 255, 255" },
      ];

      const step = Math.max(12, Math.floor(w / 32));
      for (const arc of helixArcs) {
        ctx.beginPath();
        for (let x = 0; x <= w + step; x += step) {
          const normX = x / w;
          const env = Math.sin(normX * Math.PI); // Taper near edges
          const y =
            h * 0.52 +
            (py - 0.5) * 28 +
            Math.sin(normX * 7.5 + t * arc.speed + arc.phase) * arc.amp * (0.45 + env * 0.55);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${arc.outer}, 0.25)`;
        ctx.lineWidth = 10;
        ctx.stroke();

        ctx.strokeStyle = `rgba(${arc.core}, 0.72)`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 4. Twinkling 5D Star Flares & Fast Energy Orbs
      for (const f of flares) {
        const fx = ((f.x + t * f.speed * 0.35) % 1.1 - 0.05) * w;
        const fy = ((f.y + Math.sin(t * 2.1 + f.phase) * 0.08 + 1) % 1) * h;
        const pulse = 0.35 + 0.65 * Math.abs(Math.sin(t * 3.8 + f.phase));
        const rgb = f.gold ? "253, 224, 71" : "94, 234, 212";
        drawStarFlare(fx, fy, f.size * f.z, pulse * 0.85, rgb);
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
