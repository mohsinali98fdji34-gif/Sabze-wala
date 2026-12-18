import { Bell, Menu, ShoppingCart, ShieldCheck, Search, X } from "lucide-react";
import { useState } from "react";
import SabziLogo from "./SabziLogo";

export default function TopBar({
  activeScreen,
  onNavigate,
  cartCount,
  unreadNotifs,
  onOpenNotifs,
  onOpenAdmin,
  searchQuery,
  onSearchSubmit,
  storeSettings,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="sabzi-glass sticky top-0 z-30 border-b border-green-200/80 shadow-[0_6px_22px_rgba(21,128,61,0.12)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-2.5 py-2.5 sm:px-5">
          {/* Left: Mobile Hamburger + Sabzi Logo */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-green-200 bg-green-50 text-[#15803d] hover:bg-green-100 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="text-left focus:outline-none"
            >
              <SabziLogo size="sm" />
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 text-sm font-bold">
            {[
              { id: "home", label: "Home" },
              { id: "categories", label: "Categories" },
              { id: "products", label: "All Produce" },
              { id: "account", label: "My Account" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`rounded-full px-3.5 py-1.5 transition ${
                  activeScreen === item.id
                    ? "bg-green-600 text-white shadow-xs"
                    : "text-[#14532d] hover:bg-green-50"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Actions: Search (Desktop compact), Bell, Admin, Cart */}
          <div className="flex items-center gap-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onSearchSubmit(searchQuery);
              }}
              className="hidden lg:flex items-center rounded-full border border-green-200 bg-[#f5fbf5] px-3 py-1.5"
            >
              <Search className="h-4 w-4 text-green-600 mr-1.5" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchSubmit(e.target.value, true)}
                placeholder="Search fresh produce..."
                className="w-44 bg-transparent text-xs font-semibold text-[#112a18] placeholder:text-slate-400 outline-none"
              />
            </form>

            <button
              type="button"
              onClick={onOpenNotifs}
              aria-label="Notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-green-200 bg-green-50 text-[#15803d] hover:bg-green-100"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadNotifs > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white">
                  {unreadNotifs}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-green-200 bg-white px-3 py-1.5 text-xs font-extrabold text-[#14532d] hover:bg-green-50"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
              Admin
            </button>

            <button
              type="button"
              onClick={() => onNavigate("cart")}
              aria-label="Shopping Cart"
              className="sabzi-btn-4d hidden md:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#22c55e] to-[#15803d] px-4 py-1.5 text-xs font-black text-white hover:brightness-105 transition"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-black text-[#15803d]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer Menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/50 backdrop-blur-xs md:hidden"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="flex h-full w-72 flex-col justify-between bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between border-b border-green-100 pb-4">
                <SabziLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-green-50 p-1.5 text-green-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-1.5">
                {[
                  { id: "home", label: "Home Storefront" },
                  { id: "categories", label: "All Categories" },
                  { id: "products", label: "Fresh Produce List" },
                  { id: "cart", label: `Shopping Cart (${cartCount})` },
                  { id: "account", label: "My Account & Orders" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold ${
                      activeScreen === item.id
                        ? "bg-green-600 text-white"
                        : "text-[#14532d] hover:bg-green-50"
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 border-t border-green-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAdmin();
                  }}
                  className="flex w-full items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3.5 py-2.5 text-sm font-extrabold text-[#14532d]"
                >
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                  Admin Management Panel
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#f3f9f3] p-3 text-xs text-slate-600">
              <p className="font-extrabold text-[#14532d]">
                {storeSettings?.storeName || "Sabzi"} – {storeSettings?.tagline || "Fresh & Healthy"}
              </p>
              <p className="mt-0.5">{storeSettings?.openingHours || "7:00 AM – 11:00 PM Daily"}</p>
              <p className="mt-0.5 font-semibold text-green-700">
                {storeSettings?.contactPhone || "+92 300 1112233"}
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
