import { ArrowLeft, Heart, Minus, Plus, ShoppingCart, Star, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { trigger5DBurst } from "../utils/burst5d";

export default function ProductDetailScreen({
  product,
  inCartQty,
  isFavorite,
  onToggleFavorite,
  onBack,
  onAddQty,
}) {
  const [qty, setQty] = useState(Math.max(1, inCartQty || 1));
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  if (!product) return null;
  const outOfStock = Number(product.stock) <= 0;

  const handleStageTilt = (clientX, clientY, rect) => {
    const mx = ((clientX - rect.left) / rect.width) * 100;
    const my = ((clientY - rect.top) / rect.height) * 100;
    const nx = (mx / 100 - 0.5) * 2;
    const ny = (my / 100 - 0.5) * 2;
    setTilt({ rx: -ny * 14, ry: nx * 16, mx, my, active: true });
  };

  return (
    <div className="mx-auto max-w-4xl pb-24 md:py-6 md:px-6">
      <div className="sabzi-border-5d md:rounded-3xl">
        <div className="overflow-hidden bg-white/95 backdrop-blur-md md:rounded-[21.5px] md:grid md:grid-cols-2">
          {/* Interactive 5D Holographic Pedestal Stage */}
          <div
            onMouseMove={(e) => handleStageTilt(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect())}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false })}
            onTouchMove={(e) => {
              if (e.touches?.[0]) {
                handleStageTilt(
                  e.touches[0].clientX,
                  e.touches[0].clientY,
                  e.currentTarget.getBoundingClientRect()
                );
              }
            }}
            onTouchEnd={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false })}
            className="relative bg-gradient-to-b from-white via-[#f0fdf4] to-[#bbf7d0]/70 p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-green-100 overflow-hidden"
          >
            {/* Specular 5D Holographic Glare */}
            <span
              aria-hidden="true"
              style={{
                background: `radial-gradient(circle 180px at ${tilt.mx}% ${tilt.my}%, rgba(255,255,255,0.65), rgba(167,243,208,0.22) 50%, transparent 80%)`,
                opacity: tilt.active ? 1 : 0,
              }}
              className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
            />

            <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between">
              <button
                type="button"
                onClick={onBack}
                aria-label="Back"
                className="sabzi-btn-4d flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-[#22c55e] to-[#15803d] text-white"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => onToggleFavorite(product.id)}
                aria-label="Toggle favorite"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-green-100 bg-white/95 text-slate-600 shadow-sm hover:text-red-500"
              >
                <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
              </button>
            </div>

            {/* Dual 5D Orbital Rings (Vertical Halo + 3D Tilted Pedestal) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute h-60 w-60 rounded-full border-2 border-dashed border-green-400/55 sm:h-72 sm:w-72 animate-[spin_12s_linear_infinite]"
            />
            <span
              aria-hidden="true"
              className="sabzi-orbit-3d pointer-events-none absolute bottom-10 h-36 w-60 rounded-full border-2 border-emerald-400/60 shadow-[0_0_24px_rgba(34,197,94,0.3)] sm:w-72"
            />

            <div
              style={{
                transform: tilt.active
                  ? `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(24px) scale(1.06)`
                  : undefined,
                transition: "transform 160ms ease-out",
              }}
              className="sabzi-float-5d relative z-10 rounded-3xl bg-white/95 p-4 shadow-[0_22px_40px_rgba(21,128,61,0.24)]"
            >
              <img
                src={product.image}
                alt={product.name}
                className="h-52 w-52 object-contain sm:h-68 sm:w-68"
              />
            </div>

            <span
              aria-hidden="true"
              className="sabzi-shadow-5d pointer-events-none mt-4 h-3.5 w-44 rounded-full bg-green-900/35 blur-md"
            />

            <span className="mt-2 rounded-full bg-white/90 px-3 py-1 text-[10px] font-extrabold text-[#15803d] shadow-2xs">
              5D Spatial Stage • Drag or Tilt
            </span>
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-between p-5 sm:p-7">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-green-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#15803d]">
                  {product.category.replace("-", " ")}
                </span>
                {outOfStock ? (
                  <span className="rounded-full bg-red-100 px-3 py-1 text-[11px] font-black text-red-700">
                    Out of Stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {product.stock} {product.unit} in stock
                  </span>
                )}
              </div>

              <h1 className="mt-3 text-2xl font-black text-[#112a18] sm:text-3xl">{product.name}</h1>

              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-[#16a34a]">Rs. {product.price}</span>
                <span className="text-sm font-bold text-slate-500">/{product.unit}</span>
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <div className="flex items-center text-amber-400">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-4 w-4 fill-amber-400" />
                  ))}
                </div>
                <span className="font-black text-[#112a18]">{product.rating || 4.8}</span>
                <span className="text-slate-400">({product.reviewCount || 114} reviews)</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {product.description || "Fresh and organic produce from our trusted farm."}
              </p>
            </div>

            <div className="mt-6 flex items-center gap-3 border-t border-green-100 pt-5">
              <div className="flex items-center gap-2 rounded-2xl border border-green-200 bg-[#f5fbf5] p-1.5">
                <button
                  type="button"
                  disabled={outOfStock || qty <= 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-black text-[#14532d] shadow-2xs disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-8 text-center text-sm font-black text-[#112a18]">{qty}</span>
                <button
                  type="button"
                  disabled={outOfStock || qty >= product.stock}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-black text-[#14532d] shadow-2xs disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={(e) => {
                  trigger5DBurst(e);
                  onAddQty(product.id, qty);
                }}
                className="sabzi-btn-4d flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-[#22c55e] to-[#15803d] py-3.5 px-5 text-sm font-black text-white hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 transition"
              >
                <ShoppingCart className="h-4.5 w-4.5" />
                <span>
                  {outOfStock ? "Out of Stock" : `Add to Cart • Rs. ${product.price * qty}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
