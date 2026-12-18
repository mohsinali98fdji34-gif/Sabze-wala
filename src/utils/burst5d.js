// Lightweight 5D emerald/gold particle burst when adding fresh produce to cart
export function trigger5DBurst(eventOrEl) {
  try {
    const rect =
      eventOrEl?.currentTarget?.getBoundingClientRect?.() ||
      eventOrEl?.getBoundingClientRect?.();
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

    const colors = ["#22c55e", "#84cc16", "#fde047", "#10b981", "#ffffff"];
    const count = 12;

    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const dist = 34 + Math.random() * 38;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 14;
      const size = 6 + Math.random() * 5;

      dot.style.cssText = `
        position: fixed;
        left: ${cx}px;
        top: ${cy}px;
        width: ${size}px;
        height: ${size}px;
        border-radius: 9999px;
        background: ${colors[i % colors.length]};
        box-shadow: 0 0 10px ${colors[i % colors.length]};
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%) scale(1);
        transition: transform 520ms cubic-bezier(0.16, 1, 0.3, 1), opacity 520ms ease-out;
        opacity: 1;
      `;
      document.body.appendChild(dot);

      requestAnimationFrame(() => {
        dot.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(0.15)`;
        dot.style.opacity = "0";
      });

      window.setTimeout(() => dot.remove(), 550);
    }
  } catch {
    // Ignore animation issues in constrained environments
  }
}
