import { memo, useEffect, useRef, useState } from "react";
import { ChevronRight, Plus, Minus, Search, Sparkles } from "lucide-react";
import Tilt5DCard from "./Tilt5DCard";
import Hero5DLighting from "./Hero5DLighting";
import { trigger5DBurst } from "../utils/burst5d";

const HERO_MEDIA_SLIDES = [
  {
    id: "veg-basket",
    title: "Fresh Vegetables",
    category: "vegetables",
    image: "/images/hero-produce.jpg",
  },
  {
    id: "mix-fruits",
    title: "Mix Fresh Fruits",
    category: "fruits",
    image: "/images/hero-mix-fruits.jpg",
  },
  {
    id: "basket-peppers",
    title: "Crisp Farm Basket",
    category: "vegetables",
    image: "/images/hero-basket-peppers.jpg",
  },
  {
    id: "crate-harvest",
    title: "Organic Wooden Crate",
    category: "vegetables",
    image: "/images/hero-crate-harvest.jpg",
  },
  {
    id: "mix-combo",
    title: "Fruits & Kitchen Mix",
    category: "all-categories",
    image: "/images/hero-mix-combo.jpg",
  },
  {
    id: "sack-potatoes",
    title: "Potato & Onion Harvest",
    category: "potatoes",
    image: "/images/hero-sack-potatoes.jpg",
  },
  {
    id: "basket-eggplant",
    title: "Eggplant & Peppers",
    category: "vegetables",
    image: "/images/hero-basket-eggplant.jpg",
  },
  {
    id: "crate-cabbage",
    title: "Cabbage & Radish Crate",
    category: "leafy-greens",
    image: "/images/hero-crate-cabbage.jpg",
  },
  {
    id: "basket-cauliflower",
    title: "Spinach & Cauliflower",
    category: "leafy-greens",
    image: "/images/hero-basket-cauliflower.jpg",
  },
  {
    id: "wire-cart",
    title: "Fresh Market Cart",
    category: "vegetables",
    image: "/images/hero-wire-cart.jpg",
  },
  {
    id: "mix-sabzi",
    title: "Daily Sabzi Mix",
    category: "vegetables",
    image: "/images/hero-mix-sabzi.jpg",
  },
];

function HomeScreenBase({
  categories,
  products,
  cart,
  searchQuery,
  onSearchChange,
  onSelectCategory,
  onOpenProduct,
  onUpdateCart,
  onViewAllDeals,
  settings,
}) {
  const [heroSlide, setHeroSlide] = useState(0);
  const heroPtrRef = useRef({ x: 0.5, y: 0.5 });
  const heroStageRef = useRef(null);

  const featured = products.filter((p) => p.featured);
  const deals = (featured.length > 0 ? featured : products).slice(0, 8);
  const topCats = categories.slice(0, 4);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) {
        setHeroSlide((prev) => (prev + 1) % HERO_MEDIA_SLIDES.length);
      }
    }, 2600);
    return () => window.clearInterval(id);
  }, []);

  // Preload only the upcoming slide silently after mount so switching never stutters scroll
  useEffect(() => {
    const nextIdx = (heroSlide + 1) % HERO_MEDIA_SLIDES.length;
    const timer = window.setTimeout(() => {
      const preload = new Image();
      preload.decoding = "async";
      preload.src = HERO_MEDIA_SLIDES[nextIdx].image;
    }, 350);
    return () => window.clearTimeout(timer);
  }, [heroSlide]);

  const activeMedia = HERO_MEDIA_SLIDES[heroSlide];

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    heroPtrRef.current = { x: px, y: py };
    if (heroStageRef.current) {
      const rx = -(py - 0.5) * 14;
      const ry = (px - 0.5) * 18;
      heroStageRef.current.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }
  };

  const handleHeroMouseLeave = () => {
    heroPtrRef.current = { x: 0.5, y: 0.5 };
    if (heroStageRef.current) {
      heroStageRef.current.style.transform = "";
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-3.5 sm:space-y-5 px-1 py-2 pb-24 sm:px-5 sm:py-4 md:pb-10">
      {/* Mobile / Tablet 5D Electric Green Border Search Bar */}
      <div className="lg:hidden">
        <div className="sabzi-border-5d rounded-2xl">
          <div className="flex items-center rounded-[13.5px] bg-white/95 px-3.5 py-2.5">
            <Search className="mr-2.5 h-4.5 w-4.5 text-green-600" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Fresh Vegetables..."
              className="w-full bg-transparent text-sm font-semibold text-[#0b2413] placeholder:text-slate-400 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Extra 5D Holographic Hero Banner: Scroll-Friendly on Mobile */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="sabzi-border-5d w-full rounded-2xl sm:rounded-3xl"
      >
        <div className="relative overflow-hidden rounded-[14px] sm:rounded-[21.5px] bg-gradient-to-br from-[#022c22] via-[#065f46] to-[#15803d] text-white">
          <Hero5DLighting pointerNormRef={heroPtrRef} />

          {/* Lightweight radial glows (zero GPU blur passes) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-12 -top-12 h-48 w-48 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(252,211,77,0.22) 0%, transparent 70%)" }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-6 bottom-0 h-56 w-56 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(94,234,212,0.24) 0%, transparent 70%)" }}
          />

          <div className="relative z-10 flex flex-col gap-3 px-3 py-3.5 sm:grid sm:grid-cols-12 sm:items-center sm:gap-6 sm:px-8 sm:py-7">
            <div className="w-full sm:col-span-5 space-y-1.5 sm:space-y-3">
              <div className="flex items-center justify-between gap-2 sm:block">
                <span className="sabzi-btn-4d inline-flex items-center gap-1 rounded-full border border-amber-200/70 bg-gradient-to-r from-[#064e3b] via-[#0f766e] to-[#15803d] px-2.5 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-[11px] font-extrabold text-amber-100">
                  <Sparkles className="h-3 w-3 text-yellow-300" />
                  5D Live Fresh Harvest
                </span>

                <button
                  type="button"
                  onClick={() => onSelectCategory("vegetables")}
                  className="sabzi-btn-4d inline-flex sm:hidden items-center gap-1 rounded-full border border-amber-200/80 bg-white px-3.5 py-1 text-[11px] font-black text-[#065f46] active:scale-95 transition"
                >
                  <span>Shop Now</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <h1 className="text-[26px] font-black leading-[1.06] tracking-tight sm:text-4xl lg:text-5xl">
                <span className="sabzi-hero-text-white block">
                  {settings?.promoBannerTitle || "Fresh Vegetables"}
                </span>
                <span className="sabzi-hero-text-lime inline-block mr-2 sm:mr-0 sm:block">
                  {settings?.promoBannerLine1 || "Best Quality"}
                </span>
                <span className="sabzi-hero-text-gold inline-block text-[20px] sm:text-3xl lg:text-4xl">
                  {settings?.promoBannerLine2 || "Best Price"}
                  <span
                    aria-hidden="true"
                    className="sabzi-light-underline mt-0.5 block h-1 w-full rounded-full bg-gradient-to-r from-amber-300/60 via-lime-300/60 to-teal-300/60 sm:h-1.5"
                  />
                </span>
              </h1>

              <button
                type="button"
                onClick={() => onSelectCategory("vegetables")}
                className="sabzi-btn-4d mt-1 hidden sm:inline-flex items-center gap-1 rounded-full border border-amber-200/80 bg-white px-6 py-2.5 text-sm font-black text-[#065f46] hover:bg-lime-50 active:scale-95 transition"
              >
                <span>Shop Now</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div
              ref={heroStageRef}
              style={{ transition: "transform 160ms ease-out" }}
              className="w-full sm:col-span-7 relative flex flex-col items-center justify-center pt-0.5 pb-1 sm:py-1"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-48 w-48 rounded-full border-2 border-dashed border-lime-200/65 sm:h-64 sm:w-64 animate-[spin_9s_linear_infinite]"
              />
              <span
                aria-hidden="true"
                className="sabzi-orbit-3d pointer-events-none absolute bottom-1 h-28 w-64 rounded-full border-2 border-yellow-200/70 sm:bottom-2 sm:h-40 sm:w-72"
              />

              <div className="sabzi-float-5d sabzi-border-5d relative z-10 w-full sm:max-w-[440px] lg:max-w-[510px] rounded-2xl sm:rounded-3xl">
                <div className="relative h-52 w-full overflow-hidden rounded-[13.5px] bg-white sm:h-60 md:h-64 lg:h-72 sm:rounded-[21.5px]">
                  <span className="absolute left-2.5 top-2.5 z-20 rounded-full bg-[#064e3b]/90 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-black text-lime-200 shadow-sm">
                    {activeMedia.title}
                  </span>

                  <button
                    type="button"
                    onClick={() => onSelectCategory(activeMedia.category)}
                    className="h-full w-full focus:outline-none"
                  >
                    <img
                      src={activeMedia.image}
                      alt={activeMedia.title}
                      width={960}
                      height={540}
                      decoding="async"
                      fetchPriority={heroSlide === 0 ? "high" : "auto"}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </button>
                </div>
              </div>

              <span
                aria-hidden="true"
                className="sabzi-shadow-5d pointer-events-none mt-2 h-2.5 w-3/4 rounded-full sm:h-3"
                style={{ background: "radial-gradient(ellipse, rgba(2,44,34,0.6) 0%, transparent 72%)" }}
              />
              <div className="relative z-20 mt-1.5 flex items-center gap-1.5">
                {HERO_MEDIA_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Show ${s.title}`}
                    onClick={() => setHeroSlide(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      heroSlide === idx ? "w-5 bg-amber-300" : "w-1.5 bg-white/50 hover:bg-white"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Category Icons Row */}
      <section className="sabzi-section-cv">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="rounded-full bg-white/95 px-3.5 py-1 text-sm font-black text-[#052e16] shadow-2xs sm:text-base">
            Shop by Category
          </h2>
          <button
            type="button"
            onClick={() => onSelectCategory("all-categories")}
            className="inline-flex items-center gap-0.5 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-[#15803d] hover:bg-white shadow-2xs"
          >
            All Categories <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {topCats.map((cat) => (
            <Tilt5DCard
              key={cat.id}
              as="button"
              type="button"
              intensity={12}
              onClick={() => onSelectCategory(cat.id)}
              className="group flex flex-col items-center rounded-2xl border border-white/85 p-2.5 text-center hover:border-green-400 active:scale-95 sm:p-4"
            >
              <div className="sabzi-pop-z flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-sm sm:h-20 sm:w-20">
                <img
                  src={cat.image}
                  alt={cat.name}
                  width={640}
                  height={640}
                  decoding="async"
                  className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <span className="sabzi-pop-z mt-2 line-clamp-1 text-[11px] font-extrabold text-[#0b2413] sm:text-sm">
                {cat.name}
              </span>
            </Tilt5DCard>
          ))}
        </div>
      </section>

      {/* Today's Fresh Deals */}
      <section className="sabzi-section-cv">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="rounded-full bg-white/95 px-3.5 py-1 text-sm font-black text-[#052e16] shadow-2xs sm:text-base">
            Today&apos;s Fresh Deals
          </h2>
          <button
            type="button"
            onClick={onViewAllDeals}
            className="inline-flex items-center gap-0.5 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-[#15803d] hover:bg-white shadow-2xs"
          >
            See All <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {deals.map((prod, idx) => {
            const qty = cart[prod.id] || 0;
            const outOfStock = Number(prod.stock) <= 0;
            return (
              <Tilt5DCard
                key={prod.id}
                as="article"
                intensity={9}
                className="group flex flex-col justify-between rounded-2xl border border-white/85 p-3 hover:border-green-400"
              >
                <button
                  type="button"
                  onClick={() => onOpenProduct(prod)}
                  className="sabzi-pop-z text-left focus:outline-none"
                >
                  <div className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-xl bg-white p-2 shadow-sm sm:h-40">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      width={640}
                      height={640}
                      decoding="async"
                      loading={idx < 4 ? "eager" : "lazy"}
                      className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-300"
                    />
                    {outOfStock && (
                      <span className="absolute top-1.5 right-1.5 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-black text-red-700">
                        Out of Stock
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 truncate text-sm font-black text-[#0b2413] sm:text-base">
                    {prod.name}
                  </h3>
                  <p className="text-xs font-extrabold text-[#16a34a] sm:text-sm">
                    Rs. {prod.price}/{prod.unit}
                  </p>
                </button>

                <div className="sabzi-pop-z mt-3">
                  {outOfStock ? (
                    <button
                      type="button"
                      disabled
                      className="w-full cursor-not-allowed rounded-full bg-slate-200 py-2 text-xs font-extrabold text-slate-500"
                    >
                      Out of Stock
                    </button>
                  ) : qty > 0 ? (
                    <div className="flex items-center justify-between rounded-full bg-gradient-to-r from-[#15803d] to-[#16a34a] px-1.5 py-1 text-white shadow-sm">
                      <button
                        type="button"
                        onClick={() => onUpdateCart(prod.id, -1)}
                        aria-label="Decrease quantity"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 hover:bg-white/30"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-black">
                        {qty} {prod.unit}
                      </span>
                      <button
                        type="button"
                        disabled={qty >= prod.stock}
                        onClick={(e) => {
                          trigger5DBurst(e);
                          onUpdateCart(prod.id, 1);
                        }}
                        aria-label="Increase quantity"
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#15803d] hover:bg-green-50 disabled:opacity-50"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        trigger5DBurst(e);
                        onUpdateCart(prod.id, 1);
                      }}
                      className="sabzi-btn-4d flex w-full items-center justify-center gap-1 rounded-full bg-gradient-to-b from-[#22c55e] to-[#15803d] py-2 text-xs font-black text-white hover:brightness-105 active:scale-95 transition"
                    >
                      <span>Add</span>
                      <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                    </button>
                  )}
                </div>
              </Tilt5DCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}

const HomeScreen = memo(HomeScreenBase);
export default HomeScreen;
