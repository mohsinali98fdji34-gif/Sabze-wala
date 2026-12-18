import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Boxes,
  FolderTree,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
  Truck,
  Upload,
  Users,
  Edit3,
} from "lucide-react";
import { api } from "../api/client";
import SabziLogo from "./SabziLogo";

const ADMIN_TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: ShoppingBag },
  { id: "categories", label: "Categories", icon: FolderTree },
  { id: "orders", label: "Orders", icon: Package },
  { id: "customers", label: "Customers", icon: Users },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "delivery", label: "Delivery", icon: Truck },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

const ORDER_STATUSES = [
  "new",
  "accepted",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

export default function AdminDashboard({
  user,
  onAdminLogin,
  onLogout,
  onBackToStore,
  onDataChanged,
}) {
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [deliveryAreas, setDeliveryAreas] = useState([]);
  const [settings, setSettings] = useState(null);

  const [prodModal, setProdModal] = useState(null); // null or product object
  const [catForm, setCatForm] = useState({ id: null, name: "", image: "/images/hero-produce.jpg", sortOrder: 1 });
  const [areaForm, setAreaForm] = useState({ id: null, name: "", charge: 0, minOrder: 150, eta: "40 – 60 mins" });
  const [orderFilter, setOrderFilter] = useState("all");

  const isAdmin = user?.role === "admin";

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3000);
  };

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [ov, prods, cats, ords, custs, areas, stg] = await Promise.all([
        api.adminOverview(),
        api.adminProducts(),
        api.adminCategories(),
        api.adminOrders(),
        api.adminCustomers(),
        api.adminDeliveryAreas(),
        api.adminSettings(),
      ]);
      setOverview(ov);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      setCustomers(custs);
      setDeliveryAreas(areas);
      setSettings(stg);
    } catch (err) {
      showToast(err.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginBusy(true);
    try {
      const logged = await onAdminLogin(loginForm);
      if (logged?.role !== "admin") {
        setLoginError("This account does not have admin privileges.");
      }
    } catch (err) {
      setLoginError(err.message || "Invalid admin credentials.");
    } finally {
      setLoginBusy(false);
    }
  };

  // Protected Admin Login Gate
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#effbf0] via-[#f5fbf5] to-[#dcfce7] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-green-200 bg-white p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-green-100 pb-4">
            <SabziLogo size="sm" />
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1 rounded-full border border-green-200 px-3 py-1.5 text-xs font-bold text-[#14532d] hover:bg-green-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Storefront
            </button>
          </div>

          <div className="mt-5 flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#16a34a] text-white shadow-sm">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-black text-[#112a18]">Admin Management Portal</h1>
              <p className="text-xs font-medium text-slate-500">
                Authorized staff login required to manage inventory, prices &amp; orders.
              </p>
            </div>
          </div>

          {user && user.role !== "admin" && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-800">
              Currently signed in as customer ({user.email}). Please sign in with an Admin account.
            </div>
          )}

          {loginError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-extrabold text-[#14532d]">Admin Email</label>
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="admin@sabzi.pk"
                className="mt-1 w-full rounded-xl border border-green-200 px-3.5 py-2.5 text-xs font-bold outline-none focus:border-green-600"
              />
            </div>
            <div>
              <label className="text-xs font-extrabold text-[#14532d]">Password</label>
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-green-200 px-3.5 py-2.5 text-xs font-bold outline-none focus:border-green-600"
              />
            </div>
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full rounded-2xl bg-[#16a34a] py-3 text-xs font-black text-white shadow-md hover:bg-[#15803d] disabled:opacity-60"
            >
              {loginBusy ? "Verifying..." : "Login to Admin Panel"}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#f4fbf4] p-3 text-[11px]">
            <span className="font-semibold text-slate-600">
              Demo Admin: <b>admin@sabzi.pk</b> / <b>Admin@123</b>
            </span>
            <button
              type="button"
              onClick={() => setLoginForm({ email: "admin@sabzi.pk", password: "Admin@123" })}
              className="font-black text-[#16a34a] hover:underline"
            >
              Fill Admin Demo
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleUploadFile = async (file, onUrl) => {
    if (!file) return;
    try {
      const { url } = await api.adminUploadImage(file);
      onUrl(url);
      showToast("Image uploaded successfully.");
    } catch (err) {
      showToast(err.message || "Image upload failed.");
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (prodModal.id) {
        await api.adminUpdateProduct(prodModal.id, prodModal);
        showToast("Product updated.");
      } else {
        await api.adminCreateProduct(prodModal);
        showToast("Product added.");
      }
      setProdModal(null);
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      showToast(err.message || "Failed to save product.");
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await api.adminDeleteProduct(id);
      showToast("Product removed.");
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleQuickStock = async (prod, delta) => {
    const nextStock = Math.max(0, Number(prod.stock) + delta);
    try {
      await api.adminUpdateProduct(prod.id, { stock: nextStock });
      showToast(`${prod.name} stock updated to ${nextStock}.`);
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      if (catForm.id) {
        await api.adminUpdateCategory(catForm.id, catForm);
        showToast("Category updated.");
      } else {
        await api.adminCreateCategory(catForm);
        showToast("Category created.");
      }
      setCatForm({ id: null, name: "", image: "/images/hero-produce.jpg", sortOrder: categories.length + 1 });
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await api.adminUpdateOrderStatus(orderId, status);
      showToast(`Order #${orderId} updated to ${status.replace(/_/g, " ")}.`);
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveArea = async (e) => {
    e.preventDefault();
    try {
      if (areaForm.id) {
        await api.adminUpdateDeliveryArea(areaForm.id, areaForm);
        showToast("Delivery area updated.");
      } else {
        await api.adminCreateDeliveryArea(areaForm);
        showToast("Delivery area added.");
      }
      setAreaForm({ id: null, name: "", charge: 0, minOrder: 150, eta: "40 – 60 mins" });
      await loadAllAdminData();
      onDataChanged();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.adminUpdateSettings(settings);
      showToast("Store settings saved.");
      onDataChanged();
    } catch (err) {
      showToast(err.message);
    }
  };

  const lowThreshold = Number(settings?.lowStockThreshold || 15);
  const filteredOrders = orders.filter((o) => orderFilter === "all" || o.status === orderFilter);

  return (
    <div className="min-h-screen bg-[#f3f9f3] text-[#112a18]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-green-200 bg-[#14532d] px-4 py-3 text-white shadow-md sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <SabziLogo size="sm" light showTagline={false} />
            <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-lime-200">
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-black text-[#14532d] hover:bg-green-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> View Storefront
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1 rounded-xl border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#14532d] px-4 py-3 text-xs font-black text-white shadow-xl">
          {toast}
        </div>
      )}

      <div className="mx-auto max-w-7xl px-3.5 py-5 sm:px-6">
        {/* Admin Navigation Tabs */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-3">
          {ADMIN_TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition ${
                  tab === t.id
                    ? "bg-[#16a34a] text-white shadow-sm"
                    : "border border-green-200 bg-white text-[#14532d] hover:bg-green-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {loading && !overview ? (
          <div className="rounded-3xl bg-white p-10 text-center text-sm font-bold text-slate-500">
            Loading admin dashboard...
          </div>
        ) : (
          <div className="mt-2 space-y-5">
            {/* 1. OVERVIEW */}
            {tab === "overview" && overview && (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { label: "Today's Orders", value: overview.kpis.todayOrders, sub: `${overview.kpis.totalOrders} total`, tone: "bg-green-50 text-[#15803d]" },
                    { label: "Today's Sales", value: `Rs. ${overview.kpis.todaySales}`, sub: `Rs. ${overview.kpis.totalSales} all-time`, tone: "bg-emerald-50 text-emerald-700" },
                    { label: "Registered Customers", value: overview.kpis.customerCount, sub: "Active buyers", tone: "bg-lime-50 text-lime-800" },
                    { label: "Low-Stock Alerts", value: overview.kpis.lowStockCount, sub: `<= ${lowThreshold} units`, tone: "bg-amber-50 text-amber-700" },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-2xl border border-green-100 bg-white p-4 shadow-2xs">
                      <span className="text-[11px] font-bold text-slate-500">{kpi.label}</span>
                      <div className="mt-1.5 text-xl font-black text-[#112a18] sm:text-2xl">{kpi.value}</div>
                      <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-black ${kpi.tone}`}>
                        {kpi.sub}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs">
                    <h2 className="flex items-center gap-2 text-sm font-black text-[#14532d]">
                      <AlertTriangle className="h-4 w-4 text-amber-500" /> Low-Stock Produce Alerts
                    </h2>
                    <div className="mt-3 space-y-2">
                      {overview.lowStockProducts.length === 0 ? (
                        <p className="text-xs font-semibold text-slate-500">All products are well-stocked.</p>
                      ) : (
                        overview.lowStockProducts.map((p) => (
                          <div key={p.id} className="flex items-center justify-between rounded-xl bg-amber-50/70 px-3 py-2 text-xs">
                            <span className="font-black text-[#112a18]">
                              {p.name} ({p.stock} {p.unit})
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickStock(p, 25)}
                              className="rounded-full bg-[#16a34a] px-3 py-1 text-[11px] font-black text-white"
                            >
                              +25 Restock
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs">
                    <h2 className="text-sm font-black text-[#14532d]">Recent Customer Orders</h2>
                    <div className="mt-3 space-y-2">
                      {overview.recentOrders.slice(0, 5).map((o) => (
                        <div key={o.id} className="flex items-center justify-between rounded-xl border border-green-50 px-3 py-2 text-xs">
                          <div>
                            <span className="font-black text-[#112a18]">#{o.id}</span>
                            <span className="ml-2 text-slate-500">{o.customerName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-[#16a34a]">Rs. {o.total}</span>
                            <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-black capitalize text-[#15803d]">
                              {o.status.replace(/_/g, " ")}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* 2. PRODUCTS */}
            {tab === "products" && (
              <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-black text-[#14532d]">Manage Produce Catalog ({products.length})</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setProdModal({
                        name: "",
                        category: categories[0]?.id || "vegetables",
                        price: 100,
                        unit: "kg",
                        stock: 50,
                        image: "/images/prod-tomato.jpg",
                        description: "",
                        featured: true,
                        active: true,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#16a34a] px-4 py-2 text-xs font-black text-white hover:bg-[#15803d]"
                  >
                    <Plus className="h-4 w-4" /> Add Product
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {products.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-3 rounded-2xl border border-green-100 p-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <img src={p.image} alt={p.name} className="h-14 w-14 rounded-xl object-contain border border-green-50 bg-white p-1" />
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-black text-[#112a18]">{p.name}</h3>
                          <p className="text-xs font-bold text-[#16a34a]">Rs. {p.price}/{p.unit}</p>
                          <p className="text-[11px] font-semibold text-slate-500">
                            Stock: {p.stock} • {p.active === false ? "Inactive" : "Active"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setProdModal({ ...p })}
                          aria-label={`Edit ${p.name}`}
                          className="rounded-xl bg-green-50 p-2 text-[#15803d] hover:bg-green-100"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="rounded-xl bg-red-50 p-2 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. CATEGORIES */}
            {tab === "categories" && (
              <div className="grid gap-5 lg:grid-cols-3">
                <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs lg:col-span-2">
                  <h2 className="mb-3 text-base font-black text-[#14532d]">Categories ({categories.length})</h2>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {categories.map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-3 rounded-2xl border border-green-100 p-3">
                        <div className="flex items-center gap-3">
                          <img src={c.image} alt={c.name} className="h-12 w-12 rounded-xl object-contain bg-white border border-green-50" />
                          <div>
                            <div className="text-sm font-black text-[#112a18]">{c.name}</div>
                            <div className="text-[11px] font-semibold text-slate-500">Order: {c.sortOrder}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCatForm({ ...c })}
                          className="rounded-xl bg-green-50 px-2.5 py-1.5 text-xs font-black text-[#15803d]"
                        >
                          Edit
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleSaveCategory} className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs space-y-3 h-fit">
                  <h3 className="text-sm font-black text-[#14532d]">
                    {catForm.id ? "Edit Category" : "Create Category"}
                  </h3>
                  <input
                    type="text"
                    required
                    value={catForm.name}
                    onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Category Name"
                    className="w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                  />
                  <input
                    type="number"
                    value={catForm.sortOrder}
                    onChange={(e) => setCatForm((p) => ({ ...p, sortOrder: Number(e.target.value) }))}
                    placeholder="Sort Order"
                    className="w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                  />
                  <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-green-300 bg-green-50/50 py-2 text-xs font-bold text-[#15803d]">
                    <Upload className="h-3.5 w-3.5" /> Upload Category Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadFile(e.target.files?.[0], (url) => setCatForm((p) => ({ ...p, image: url })))}
                    />
                  </label>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#16a34a] py-2.5 text-xs font-black text-white hover:bg-[#15803d]"
                  >
                    {catForm.id ? "Update Category" : "Save Category"}
                  </button>
                </form>
              </div>
            )}

            {/* 4. ORDERS */}
            {tab === "orders" && (
              <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-black text-[#14532d]">Orders Management ({filteredOrders.length})</h2>
                  <select
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value)}
                    className="rounded-xl border border-green-200 bg-white px-3 py-1.5 text-xs font-bold outline-none"
                  >
                    <option value="all">All Statuses</option>
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st.replace(/_/g, " ").toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  {filteredOrders.map((ord) => (
                    <div key={ord.id} className="rounded-2xl border border-green-100 p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-black text-[#112a18]">#{ord.id}</span>
                          <span className="ml-2 text-xs font-bold text-slate-600">
                            {ord.customerName} • {ord.customerPhone}
                          </span>
                        </div>
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                          className="rounded-xl border border-green-300 bg-[#f0fdf4] px-3 py-1.5 text-xs font-black text-[#15803d] outline-none"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st.replace(/_/g, " ").toUpperCase()}
                            </option>
                          ))}
                        </select>
                      </div>
                      <p className="text-xs text-slate-600">{ord.address} ({ord.areaName})</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-green-50 pt-2 text-xs">
                        <span className="font-semibold text-slate-700">
                          {ord.items.map((i) => `${i.qty}${i.unit} ${i.name}`).join(", ")}
                        </span>
                        <span className="font-black text-[#16a34a]">
                          Total: Rs. {ord.total} ({ord.paymentMethod.toUpperCase()})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. CUSTOMERS */}
            {tab === "customers" && (
              <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs space-y-3">
                <h2 className="text-base font-black text-[#14532d]">Customers ({customers.length})</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {customers.map((c) => (
                    <div key={c.id} className="rounded-2xl border border-green-100 p-4 space-y-1 text-xs">
                      <div className="text-sm font-black text-[#112a18]">{c.name}</div>
                      <div className="font-semibold text-slate-500">{c.email}</div>
                      <div className="font-bold text-green-700">{c.phone || "No phone"}</div>
                      <div className="pt-2 flex justify-between border-t border-green-50 font-black">
                        <span>{c.orderCount} Orders</span>
                        <span className="text-[#16a34a]">Rs. {c.totalSpent}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. INVENTORY */}
            {tab === "inventory" && (
              <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs space-y-3">
                <h2 className="text-base font-black text-[#14532d]">
                  Live Stock &amp; Inventory (Alert threshold: &le; {lowThreshold})
                </h2>
                <div className="space-y-2">
                  {products.map((p) => {
                    const isLow = Number(p.stock) <= lowThreshold;
                    return (
                      <div
                        key={p.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3 ${
                          isLow ? "border-amber-300 bg-amber-50/50" : "border-green-100"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt={p.name} className="h-10 w-10 rounded-lg object-contain bg-white" />
                          <div>
                            <div className="text-xs font-black text-[#112a18]">{p.name}</div>
                            <div className={`text-[11px] font-bold ${isLow ? "text-red-600" : "text-green-700"}`}>
                              {p.stock} {p.unit} available {isLow ? "• Low Stock!" : ""}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleQuickStock(p, -5)}
                            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-black"
                          >
                            -5
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickStock(p, 10)}
                            className="rounded-xl bg-[#16a34a] px-2.5 py-1 text-xs font-black text-white"
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickStock(p, 50)}
                            className="rounded-xl bg-[#14532d] px-2.5 py-1 text-xs font-black text-white"
                          >
                            +50
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 7. DELIVERY */}
            {tab === "delivery" && (
              <div className="grid gap-5 lg:grid-cols-3">
                <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs lg:col-span-2 space-y-2.5">
                  <h2 className="text-base font-black text-[#14532d]">Delivery Areas &amp; Charges</h2>
                  {deliveryAreas.map((a) => (
                    <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-green-100 p-3.5 text-xs">
                      <div>
                        <div className="font-black text-[#112a18]">{a.name}</div>
                        <div className="text-slate-500">
                          Fee: <b>Rs. {a.charge}</b> • Min Order: <b>Rs. {a.minOrder}</b> • ETA: {a.eta}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAreaForm({ ...a })}
                        className="rounded-xl bg-green-50 px-3 py-1.5 font-black text-[#15803d]"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSaveArea} className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs space-y-3 h-fit">
                  <h3 className="text-sm font-black text-[#14532d]">
                    {areaForm.id ? "Edit Delivery Area" : "Add Delivery Area"}
                  </h3>
                  <input
                    type="text"
                    required
                    value={areaForm.name}
                    onChange={(e) => setAreaForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Area Name"
                    className="w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="0"
                      value={areaForm.charge}
                      onChange={(e) => setAreaForm((p) => ({ ...p, charge: Number(e.target.value) }))}
                      placeholder="Fee (Rs.)"
                      className="rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                    />
                    <input
                      type="number"
                      min="0"
                      value={areaForm.minOrder}
                      onChange={(e) => setAreaForm((p) => ({ ...p, minOrder: Number(e.target.value) }))}
                      placeholder="Min Order"
                      className="rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    value={areaForm.eta}
                    onChange={(e) => setAreaForm((p) => ({ ...p, eta: e.target.value }))}
                    placeholder="ETA (e.g. 40 – 60 mins)"
                    className="w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#16a34a] py-2.5 text-xs font-black text-white"
                  >
                    {areaForm.id ? "Update Area" : "Add Area"}
                  </button>
                </form>
              </div>
            )}

            {/* 8. REPORTS */}
            {tab === "reports" && overview && (
              <div className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs space-y-4">
                <h2 className="text-base font-black text-[#14532d]">Sales &amp; Best-Selling Produce Report</h2>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-[#f4fbf4] p-3">
                    <div className="text-[11px] font-bold text-slate-500">Daily Revenue</div>
                    <div className="text-lg font-black text-[#16a34a]">Rs. {overview.kpis.todaySales}</div>
                  </div>
                  <div className="rounded-2xl bg-[#f4fbf4] p-3">
                    <div className="text-[11px] font-bold text-slate-500">Total Revenue</div>
                    <div className="text-lg font-black text-[#14532d]">Rs. {overview.kpis.totalSales}</div>
                  </div>
                  <div className="rounded-2xl bg-[#f4fbf4] p-3">
                    <div className="text-[11px] font-bold text-slate-500">Completed / Active Orders</div>
                    <div className="text-lg font-black text-[#112a18]">{overview.kpis.totalOrders}</div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                    Top Selling Products
                  </h3>
                  {overview.bestSelling.map((b) => {
                    const maxRev = Math.max(1, overview.bestSelling[0]?.revenue || 1);
                    return (
                      <div key={b.productId} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span>{b.name} ({b.qtySold} {b.unit})</span>
                          <span className="text-[#16a34a]">Rs. {b.revenue}</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-green-100">
                          <div
                            className="h-full rounded-full bg-[#16a34a]"
                            style={{ width: `${Math.round((b.revenue / maxRev) * 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 9. SETTINGS */}
            {tab === "settings" && settings && (
              <form onSubmit={handleSaveSettings} className="rounded-3xl border border-green-100 bg-white p-5 shadow-2xs space-y-4 max-w-2xl">
                <h2 className="text-base font-black text-[#14532d]">Store Configuration &amp; Payment Options</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-600">Store Name</label>
                    <input
                      type="text"
                      value={settings.storeName || ""}
                      onChange={(e) => setSettings((p) => ({ ...p, storeName: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-600">Tagline</label>
                    <input
                      type="text"
                      value={settings.tagline || ""}
                      onChange={(e) => setSettings((p) => ({ ...p, tagline: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-600">Contact Phone</label>
                    <input
                      type="text"
                      value={settings.contactPhone || ""}
                      onChange={(e) => setSettings((p) => ({ ...p, contactPhone: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-600">Opening Hours</label>
                    <input
                      type="text"
                      value={settings.openingHours || ""}
                      onChange={(e) => setSettings((p) => ({ ...p, openingHours: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-extrabold text-slate-600">Low Stock Threshold</label>
                  <input
                    type="number"
                    min="1"
                    value={settings.lowStockThreshold || 15}
                    onChange={(e) => setSettings((p) => ({ ...p, lowStockThreshold: Number(e.target.value) }))}
                    className="mt-1 w-32 rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
                  />
                </div>

                <div className="space-y-1.5 text-xs font-bold">
                  <span className="block text-[11px] font-extrabold text-slate-600">Enabled Payment Options</span>
                  {[
                    { key: "cod", label: "Cash on Delivery" },
                    { key: "online", label: "Online Payment" },
                    { key: "wallet", label: "EasyPaisa / JazzCash" },
                  ].map((opt) => (
                    <label key={opt.key} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={settings.paymentOptions?.[opt.key] !== false}
                        onChange={(e) =>
                          setSettings((p) => ({
                            ...p,
                            paymentOptions: { ...p.paymentOptions, [opt.key]: e.target.checked },
                          }))
                        }
                        className="accent-[#16a34a]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>

                <button
                  type="submit"
                  className="rounded-2xl bg-[#16a34a] px-6 py-2.5 text-xs font-black text-white hover:bg-[#15803d]"
                >
                  Save Settings
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {prodModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setProdModal(null)}
        >
          <form
            onSubmit={handleSaveProduct}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl space-y-3"
          >
            <h3 className="text-base font-black text-[#14532d]">
              {prodModal.id ? "Edit Product" : "Add New Produce"}
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={prodModal.name}
                onChange={(e) => setProdModal((p) => ({ ...p, name: e.target.value }))}
                placeholder="Product Name"
                className="rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
              />
              <select
                value={prodModal.category}
                onChange={(e) => setProdModal((p) => ({ ...p, category: e.target.value }))}
                className="rounded-xl border border-green-200 bg-white px-3 py-2 text-xs font-bold outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                required
                min="1"
                value={prodModal.price}
                onChange={(e) => setProdModal((p) => ({ ...p, price: Number(e.target.value) }))}
                placeholder="Price (Rs.)"
                className="rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
              />
              <select
                value={prodModal.unit}
                onChange={(e) => setProdModal((p) => ({ ...p, unit: e.target.value }))}
                className="rounded-xl border border-green-200 bg-white px-3 py-2 text-xs font-bold outline-none"
              >
                <option value="kg">kg</option>
                <option value="bunch">bunch</option>
                <option value="piece">piece</option>
                <option value="dozen">dozen</option>
              </select>
              <input
                type="number"
                required
                min="0"
                value={prodModal.stock}
                onChange={(e) => setProdModal((p) => ({ ...p, stock: Number(e.target.value) }))}
                placeholder="Stock"
                className="rounded-xl border border-green-200 px-3 py-2 text-xs font-bold outline-none"
              />
            </div>

            <textarea
              rows={2}
              value={prodModal.description || ""}
              onChange={(e) => setProdModal((p) => ({ ...p, description: e.target.value }))}
              placeholder="Short description..."
              className="w-full rounded-xl border border-green-200 px-3 py-2 text-xs font-semibold outline-none"
            />

            <div className="flex items-center gap-2">
              <img src={prodModal.image} alt="" className="h-10 w-10 rounded-lg object-contain border border-green-100" />
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-green-300 bg-green-50/50 py-2 text-xs font-bold text-[#15803d]">
                <Upload className="h-3.5 w-3.5" /> Upload Product Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadFile(e.target.files?.[0], (url) => setProdModal((p) => ({ ...p, image: url })))}
                />
              </label>
            </div>

            <div className="flex items-center gap-4 text-xs font-bold">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={Boolean(prodModal.featured)}
                  onChange={(e) => setProdModal((p) => ({ ...p, featured: e.target.checked }))}
                  className="accent-[#16a34a]"
                />
                Featured Deal
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={prodModal.active !== false}
                  onChange={(e) => setProdModal((p) => ({ ...p, active: e.target.checked }))}
                  className="accent-[#16a34a]"
                />
                Active in Store
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setProdModal(null)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#16a34a] py-2.5 text-xs font-black text-white"
              >
                Save Produce
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
