import { ArrowLeft, Search } from "lucide-react";
import { useState } from "react";
import Tilt5DCard from "./Tilt5DCard";

export default function CategoriesScreen({
  categories,
  products,
  onSelectCategory,
  onBack,
}) {
  const [filterText, setFilterText] = useState("");

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(filterText.trim().toLowerCase())
  );

  const countForCategory = (catId) =>
    products.filter(
      (p) =>
        p.category === catId ||
        (Array.isArray(p.extraCategories) && p.extraCategories.includes(catId))
    ).length;

  return (
    <div className="mx-auto max-w-6xl pb-24 md:pb-10">
      {/* Green Screen Header matching Mockup */}
      <div className="bg-[#16a34a] px-4 py-3.5 text-white sm:mx-6 sm:mt-4 sm:rounded-2xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Home"
              className="rounded-xl bg-white/15 p-1.5 hover:bg-white/25"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-black">Categories</h1>
              <p className="text-[11px] text-green-100">
                Select a produce category to browse fresh stock
              </p>
            </div>
          </div>

          <div className="flex items-center rounded-xl bg-white/15 px-3 py-1.5">
            <Search className="mr-1.5 h-4 w-4 text-green-100" />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter..."
              className="w-24 sm:w-40 bg-transparent text-xs font-bold text-white placeholder:text-green-100 outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 px-3.5 pt-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-5">
        {filtered.map((cat) => {
          const count = countForCategory(cat.id);
          return (
            <Tilt5DCard
              key={cat.id}
              as="button"
              type="button"
              intensity={11}
              onClick={() => onSelectCategory(cat.id)}
              className="group flex flex-col items-center rounded-2xl border border-white/85 p-3.5 text-center hover:border-green-400 active:scale-95"
            >
              <div className="sabzi-pop-z flex h-24 w-full items-center justify-center overflow-hidden rounded-xl bg-white p-2 shadow-sm">
                <img
                  src={cat.image}
                  alt={cat.name}
                  width={640}
                  height={640}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <h2 className="sabzi-pop-z mt-2.5 text-sm font-black text-[#112a18]">{cat.name}</h2>
              <span className="sabzi-pop-z mt-0.5 text-[11px] font-bold text-green-700">
                {count} {count === 1 ? "item" : "items"}
              </span>
            </Tilt5DCard>
          );
        })}
      </div>
    </div>
  );
}
