import { Home, LayoutGrid, ShoppingCart, User } from "lucide-react";

export default function BottomNav({ activeScreen, onNavigate, cartCount }) {
  const tabs = [
    { id: "home", label: "Home", icon: Home },
    { id: "categories", label: "Categories", icon: LayoutGrid },
    { id: "cart", label: "Cart", icon: ShoppingCart, badge: cartCount },
    { id: "account", label: "Account", icon: User },
  ];

  return (
    <nav
      aria-label="Bottom Navigation"
      className="sabzi-glass fixed bottom-0 left-0 right-0 z-30 border-t border-green-200/80 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_22px_rgba(21,128,61,0.14)] md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            activeScreen === tab.id ||
            (tab.id === "categories" && activeScreen === "products");
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`relative flex flex-col items-center justify-center rounded-2xl py-1.5 text-[11px] font-bold transition-all ${
                isActive
                  ? "sabzi-btn-4d -translate-y-0.5 bg-gradient-to-b from-[#22c55e] to-[#15803d] text-white font-black"
                  : "text-[#14532d] hover:bg-green-100/60"
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? "stroke-[2.5]" : "stroke-[2]"}`} />
              <span className="mt-0.5">{tab.label}</span>
              {tab.badge > 0 && (
                <span
                  className={`absolute right-3.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9.5px] font-black shadow-xs ${
                    isActive
                      ? "bg-amber-300 text-[#052e16]"
                      : "bg-[#16a34a] text-white"
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
