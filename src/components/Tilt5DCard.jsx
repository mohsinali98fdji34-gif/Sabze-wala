import { useRef } from "react";

export default function Tilt5DCard({
  as: Tag = "div",
  className = "",
  intensity = 10,
  children,
  ...rest
}) {
  const ref = useRef(null);

  const applyTilt = (clientX, clientY) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const px = ((clientX - r.left) / r.width) * 100;
    const py = ((clientY - r.top) / r.height) * 100;
    const nx = (px / 100 - 0.5) * 2;
    const ny = (py / 100 - 0.5) * 2;
    el.style.setProperty("--mx", `${px.toFixed(1)}%`);
    el.style.setProperty("--my", `${py.toFixed(1)}%`);
    el.style.setProperty("--glare", "1");
    el.style.transform = `perspective(900px) rotateX(${(-ny * intensity).toFixed(2)}deg) rotateY(${(nx * intensity).toFixed(2)}deg) translateY(-5px) translateZ(14px)`;
  };

  const resetTilt = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--glare", "0");
    el.style.transform = "";
  };

  return (
    <Tag
      ref={ref}
      onMouseMove={(e) => applyTilt(e.clientX, e.clientY)}
      onMouseLeave={resetTilt}
      onTouchMove={(e) => {
        if (e.touches?.[0]) applyTilt(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchEnd={resetTilt}
      className={`sabzi-card-5d ${className}`}
      {...rest}
    >
      <span aria-hidden="true" className="sabzi-holo-glare" />
      {children}
    </Tag>
  );
}
