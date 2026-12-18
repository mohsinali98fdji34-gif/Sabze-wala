import { useState } from "react";
import {
  Bell,
  ChevronRight,
  CreditCard,
  FileText,
  HelpCircle,
  Info,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";

export default function AccountScreen({
  user,
  orders,
  notifications,
  deliveryAreas,
  settings,
  onLogin,
  onRegister,
  onLogout,
  onTrackOrder,
  onAddAddress,
  onSetDefaultAddress,
  onDeleteAddress,
  onOpenNotifications,
  onOpenAdmin,
}) {
  const [authTab, setAuthTab] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [section, setSection] = useState("menu"); // "menu" | "orders" | "addresses" | "payments" | "help" | "about"
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    street: "",
    areaId: deliveryAreas[0]?.id || "lahore-central",
    city: "Lahore, Pakistan",
    phone: user?.phone || "",
  });

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      if (authTab === "login") {
        await onLogin({ email: form.email, password: form.password });
      } else {
        await onRegister(form);
      }
    } catch (err) {
      setAuthError(err.message || "Authentication failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-3xl pb-24 md:py-4 md:px-6">
      {/* Green Top Header matching Screen 09 Mockup */}
      <div className="bg-[#16a34a] px-4 py-3.5 text-white md:rounded-2xl flex items-center justify-between">
        <h1 className="text-lg font-black">My Account</h1>
        {section !== "menu" && (
          <button
            type="button"
            onClick={() => setSection("menu")}
            className="rounded-xl bg-white/15 px-3 py-1 text-xs font-extrabold hover:bg-white/25"
          >
            ← Back to Menu
          </button>
        )}
      </div>

      {/* Profile Header Card / Guest Login */}
      <div className="mt-4 px-3.5 md:px-0">
        {!user ? (
          <div className="sabzi-card-4d rounded-3xl border border-white/80 p-5">
            <div className="flex items-center justify-between border-b border-green-100 pb-3">
              <div>
                <h2 className="text-base font-black text-[#112a18]">Welcome to Sabzi</h2>
                <p className="text-xs font-medium text-slate-500">
                  Sign in to view orders, addresses, and delivery alerts — or continue browsing as guest.
                </p>
              </div>
              <div className="flex gap-1 rounded-full bg-green-50 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setAuthTab("login")}
                  className={`rounded-full px-3 py-1 ${
                    authTab === "login" ? "bg-[#16a34a] text-white" : "text-[#14532d]"
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab("register")}
                  className={`rounded-full px-3 py-1 ${
                    authTab === "register" ? "bg-[#16a34a] text-white" : "text-[#14532d]"
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            {authError && (
              <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                {authError}
              </p>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3">
              {authTab === "register" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Full Name"
                    className="rounded-xl border border-green-200 px-3 py-2.5 text-xs font-bold outline-none focus:border-green-600"
                  />
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="Phone (+92 300 ...)"
                    className="rounded-xl border border-green-200 px-3 py-2.5 text-xs font-bold outline-none focus:border-green-600"
                  />
                </div>
              )}

              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="Email address"
                className="w-full rounded-xl border border-green-200 px-3 py-2.5 text-xs font-bold outline-none focus:border-green-600"
              />
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Password (min 6 characters)"
                className="w-full rounded-xl border border-green-200 px-3 py-2.5 text-xs font-bold outline-none focus:border-green-600"
              />

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-2xl bg-[#16a34a] py-3 text-xs font-black text-white shadow-sm hover:bg-[#15803d] disabled:opacity-60"
              >
                {authLoading ? "Please wait..." : authTab === "login" ? "Sign In" : "Create Account"}
              </button>
            </form>

            {authTab === "login" && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f4fbf4] p-3 text-[11px]">
                <span className="font-semibold text-slate-600">
                  Demo customer: <b>mohsin@gmail.com</b> / <b>Customer@123</b>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({ ...p, email: "mohsin@gmail.com", password: "Customer@123" }))
                  }
                  className="font-black text-[#16a34a] hover:underline"
                >
                  Fill Demo
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="sabzi-card-4d rounded-3xl border border-white/80 p-5 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-[#15803d]">
              <User className="h-8 w-8" />
            </div>
            <h2 className="mt-2.5 text-lg font-black text-[#112a18]">{user.name}</h2>
            <p className="text-xs font-semibold text-slate-500">{user.email}</p>
            {user.phone && <p className="text-[11px] font-bold text-green-700">{user.phone}</p>}
          </div>
        )}
      </div>

      {/* Sub-views or Menu List */}
      <div className="mt-4 px-3.5 md:px-0">
        {section === "menu" && (
          <div className="sabzi-card-4d overflow-hidden rounded-3xl border border-white/80 divide-y divide-green-50">
            {[
              { id: "orders", label: "My Orders", icon: Package, badge: orders.length || null },
              { id: "addresses", label: "My Addresses", icon: MapPin, badge: user?.addresses?.length || null },
              { id: "payments", label: "Payment Methods", icon: CreditCard },
              { id: "notifications", label: "Notifications", icon: Bell, badge: unreadCount || null, action: onOpenNotifications },
              { id: "help", label: "Help & Support • Privacy & Terms", icon: HelpCircle },
              { id: "about", label: "About App", icon: Info },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => (item.action ? item.action() : setSection(item.id))}
                  className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#f6fcf6] transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-[#16a34a]">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <span className="text-sm font-bold text-[#112a18]">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.badge > 0 && (
                      <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-black text-[#15803d]">
                        {item.badge}
                      </span>
                    )}
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onOpenAdmin}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#f6fcf6] transition"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </span>
                <span className="text-sm font-bold text-[#14532d]">Admin Management Panel</span>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>

            {user && (
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left text-red-600 hover:bg-red-50/70 transition"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <LogOut className="h-4.5 w-4.5" />
                  </span>
                  <span className="text-sm font-black">Logout</span>
                </div>
                <ChevronRight className="h-4 w-4 text-red-300" />
              </button>
            )}
          </div>
        )}

        {section === "orders" && (
          <div className="space-y-3">
            {!user ? (
              <div className="rounded-2xl bg-white p-6 text-center text-xs font-bold text-slate-500 border border-green-100">
                Sign in above to view your order history.
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl bg-white p-6 text-center text-xs font-bold text-slate-500 border border-green-100">
                You haven&apos;t placed any orders yet.
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl border border-green-100 bg-white p-4 shadow-2xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-[#112a18]">#{ord.id}</span>
                    <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-[11px] font-black capitalize text-[#15803d]">
                      {ord.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-600">
                    {ord.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}
                  </p>
                  <div className="flex items-center justify-between pt-1 border-t border-green-50">
                    <span className="text-xs font-black text-[#16a34a]">Rs. {ord.total}</span>
                    <button
                      type="button"
                      onClick={() => onTrackOrder(ord)}
                      className="rounded-full bg-[#16a34a] px-3.5 py-1.5 text-[11px] font-black text-white hover:bg-[#15803d]"
                    >
                      Track Order
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {section === "addresses" && (
          <div className="space-y-4">
            {!user ? (
              <div className="rounded-2xl bg-white p-6 text-center text-xs font-bold text-slate-500 border border-green-100">
                Sign in above to save and manage delivery addresses.
              </div>
            ) : (
              <>
                <div className="space-y-2.5">
                  {(user.addresses || []).map((addr) => (
                    <div
                      key={addr.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-green-100 bg-white p-3.5"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#112a18]">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-black text-[#15803d]">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-slate-600">
                          {addr.street}, {addr.city}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() => onSetDefaultAddress(addr.id)}
                            className="text-[11px] font-extrabold text-[#16a34a] hover:underline"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteAddress(addr.id)}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await onAddAddress(addrForm);
                    setAddrForm((p) => ({ ...p, street: "" }));
                  }}
                  className="rounded-2xl border border-green-100 bg-white p-4 space-y-3"
                >
                  <h3 className="flex items-center gap-1.5 text-xs font-black text-[#14532d]">
                    <Plus className="h-3.5 w-3.5" /> Add New Address
                  </h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={addrForm.label}
                      onChange={(e) => setAddrForm((p) => ({ ...p, label: e.target.value }))}
                      placeholder="Label (Home / Office)"
                      className="rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                    />
                    <select
                      value={addrForm.areaId}
                      onChange={(e) => setAddrForm((p) => ({ ...p, areaId: e.target.value }))}
                      className="rounded-xl border border-green-200 bg-white px-3 py-2 text-xs font-bold outline-none"
                    >
                      {deliveryAreas.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={addrForm.street}
                    onChange={(e) => setAddrForm((p) => ({ ...p, street: e.target.value }))}
                    placeholder="House #, Street, Area"
                    className="w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#16a34a] px-4 py-2 text-xs font-black text-white hover:bg-[#15803d]"
                  >
                    Save Address
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {section === "payments" && (
          <div className="rounded-2xl border border-green-100 bg-white p-5 space-y-3 text-xs">
            <h3 className="text-sm font-black text-[#112a18]">Supported Payment Options</h3>
            <div className="rounded-xl bg-[#f4fbf4] p-3">
              <p className="font-black text-[#14532d]">Cash on Delivery (Active)</p>
              <p className="text-slate-600 mt-0.5">Pay directly to our rider upon doorstep delivery.</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="font-black text-[#112a18]">Online Payment &amp; EasyPaisa / JazzCash</p>
              <p className="text-slate-600 mt-0.5">
                Checkout selections are enabled; live merchant payment gateway keys can be connected prior to commercial launch.
              </p>
            </div>
          </div>
        )}

        {section === "help" && (
          <div className="rounded-2xl border border-green-100 bg-white p-5 space-y-4 text-xs text-slate-600">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-black text-[#112a18]">
                <HelpCircle className="h-4 w-4 text-[#16a34a]" /> Customer Support
              </h3>
              <p className="mt-1">Phone: <b>{settings?.contactPhone || "+92 300 1112233"}</b></p>
              <p>Email: <b>{settings?.contactEmail || "support@sabzi.pk"}</b></p>
              <p>Hours: <b>{settings?.openingHours || "7:00 AM – 11:00 PM Daily"}</b></p>
            </div>
            <div className="border-t border-green-100 pt-3">
              <h4 className="flex items-center gap-1.5 font-black text-[#112a18]">
                <FileText className="h-4 w-4 text-[#16a34a]" /> Privacy Policy &amp; Terms
              </h4>
              <p className="mt-1 leading-relaxed">
                Customer phone numbers and delivery addresses are used strictly for order fulfillment and delivery updates. All produce prices and order totals are verified server-side upon checkout.
              </p>
            </div>
          </div>
        )}

        {section === "about" && (
          <div className="rounded-2xl border border-green-100 bg-white p-5 space-y-2 text-xs text-slate-600">
            <h3 className="text-sm font-black text-[#14532d]">
              {settings?.storeName || "Sabzi"} – {settings?.tagline || "Fresh & Healthy"}
            </h3>
            <p>
              Your daily farm-fresh vegetable, fruit, leafy green, and herb marketplace with real-time stock, transparent per-unit pricing, and live order tracking.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
