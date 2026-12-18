import { ArrowLeft, Minus, Plus, Search } from "lucide-react";
import { useState, useMemo } from "react";
import Tilt5DCard from "./Tilt5DCard";
import { trigger5DBurst } from "../utils/burst5d";

export default function ProductsListScreen({
  categoryTitle,
  products,
  cart,
  searchQuery,
  onSearchChange,
  onBack,
  onOpenProduct,
  onUpdateCart,
}) {
  const [sortBy, setSortBy] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (inStockOnly && Number(p.stock) <= 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    list = [...list];
    if (sortBy === "price_asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price_desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return list;
  }, [products, searchQuery, sortBy, inStockOnly]);

  return (
    <div className="mx-auto max-w-6xl pb-24 md:pb-10">
      {/* Green Header matching Screen 04 Mockup */}
      <div className="bg-[#16a34a] px-4 py-3.5 text-white sm:mx-6 sm:mt-4 sm:rounded-2xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="rounded-xl bg-white/15 p-1.5 hover:bg-white/25"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-black">{categoryTitle}</h1>
              <p className="text-[11px] text-green-100">
                {visibleProducts.length} fresh items available
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search, Sort & Stock Filter Controls */}
      <div className="mx-auto flex flex-wrap items-center justify-between gap-2.5 px-3.5 pt-3.5 sm:px-6">
        <div className="sabzi-card-4d flex min-w-[200px] flex-1 items-center rounded-xl border border-white/80 px-3 py-2">
          <Search className="mr-2 h-4 w-4 text-green-600" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={`Search in ${categoryTitle}...`}
            className="w-full bg-transparent text-xs font-semibold text-[#112a18] outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort produce"
            className="sabzi-card-4d rounded-xl border border-white/80 px-3 py-2 text-xs font-bold text-[#14532d] outline-none"
          >
            <option value="featured">Sort: Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>

          <button
            type="button"
            onClick={() => setInStockOnly((v) => !v)}
            className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
              inStockOnly
                ? "sabzi-btn-4d border-green-600 bg-green-600 text-white"
                : "sabzi-card-4d border-white/80 text-[#14532d]"
            }`}
          >
            In Stock
          </button>
        </div>
      </div>

      {/* Product Rows (Mobile List Style matching Mockup / Grid on Desktop) */}
      <div className="mt-3.5 grid grid-cols-1 gap-2.5 px-3.5 sm:px-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleProducts.length === 0 ? (
          <div className="sabzi-card-4d col-span-full rounded-2xl border border-dashed border-green-300 p-8 text-center">
            <p className="text-sm font-bold text-slate-600">
              No produce items matched your filters.
            </p>
          </div>
        ) : (
          visibleProducts.map((prod) => {
            const qty = cart[prod.id] || 0;
            const outOfStock = Number(prod.stock) <= 0;
            return (
              <Tilt5DCard
                key={prod.id}
                as="article"
                intensity={7}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-white/85 p-3 hover:border-green-400"
              >
                <button
                  type="button"
                  onClick={() => onOpenProduct(prod)}
                  className="sabzi-pop-z flex min-w-0 flex-1 items-center gap-3 text-left focus:outline-none"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 border border-green-50 shadow-xs">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      width={640}
                      height={640}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain group-hover:scale-110 transition-transform"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-black text-[#112a18]">{prod.name}</h3>
                    <p className="text-xs font-extrabold text-[#16a34a]">
                      Rs. {prod.price}/{prod.unit}
                    </p>
                    <p className="mt-0.5 text-[10.5px] font-semibold text-slate-500">
                      {outOfStock ? (
                        <span className="text-red-600 font-bold">Out of stock</span>
                      ) : (
                        `${prod.stock} ${prod.unit} available`
                      )}
                    </p>
                  </div>
                </button>

                <div className="sabzi-pop-z shrink-0">
                  {outOfStock ? (
                    <button
                      type="button"
                      disabled
                      className="cursor-not-allowed rounded-full bg-slate-200 px-3.5 py-2 text-[11px] font-extrabold text-slate-500"
                    >
                      Sold Out
                    </button>
                  ) : qty > 0 ? (
                    <div className="flex items-center gap-1.5 rounded-full bg-[#15803d] px-1.5 py-1 text-white">
                      <button
                        type="button"
                        onClick={() => onUpdateCart(prod.id, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 hover:bg-white/30"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-5 text-center text-xs font-black">{qty}</span>
                      <button
                        type="button"
                        disabled={qty >= prod.stock}
                        onClick={(e) => {
                          trigger5DBurst(e);
                          onUpdateCart(prod.id, 1);
                        }}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#15803d] disabled:opacity-50"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        trigger5DBurst(e);
                        onUpdateCart(prod.id, 1);
                      }}
                      className="sabzi-btn-4d inline-flex items-center gap-1 rounded-full bg-gradient-to-b from-[#22c55e] to-[#15803d] px-4 py-2 text-xs font-black text-white hover:brightness-105 active:scale-95 transition"
                    >
                      <span>Add</span>
                      <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                    </button>
                  )}
                </div>
              </Tilt5DCard>
            );
          })
        )}
      </div>
    </div>
  );
}
