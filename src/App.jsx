import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import { api, getStoredToken, setStoredToken } from "./api/client";
import Background4DGreen from "./components/Background4DGreen";
import SplashScreen from "./components/SplashScreen";
import TopBar from "./components/TopBar";
import BottomNav from "./components/BottomNav";
import HomeScreen from "./components/HomeScreen";

const CategoriesScreen = lazy(() => import("./components/CategoriesScreen"));
const ProductsListScreen = lazy(() => import("./components/ProductsListScreen"));
const ProductDetailScreen = lazy(() => import("./components/ProductDetailScreen"));
const CartScreen = lazy(() => import("./components/CartScreen"));
const CheckoutScreen = lazy(() => import("./components/CheckoutScreen"));
const OrderSuccessScreen = lazy(() => import("./components/OrderSuccessScreen"));
const AccountScreen = lazy(() => import("./components/AccountScreen"));
const NotificationsModal = lazy(() => import("./components/NotificationsModal"));
const AdminDashboard = lazy(() => import("./components/AdminDashboard"));

const CART_STORAGE_KEY = "sabzi_cart_v1";
const STOREFRONT_CACHE_KEY = "sabzi_storefront_cache_v1";

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadCachedStorefront() {
  try {
    const raw = localStorage.getItem(STOREFRONT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.products) && parsed.products.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const initialStore = useMemo(() => loadCachedStorefront(), []);
  const [showSplash, setShowSplash] = useState(!initialStore);
  const [screen, setScreen] = useState("home"); // home | categories | products | detail | cart | checkout | order_success | account | admin
  const [prevScreen, setPrevScreen] = useState("home");

  const [categories, setCategories] = useState(() => initialStore?.categories || []);
  const [products, setProducts] = useState(() => initialStore?.products || []);
  const [deliveryAreas, setDeliveryAreas] = useState(() => initialStore?.deliveryAreas || []);
  const [settings, setSettings] = useState(() => initialStore?.settings || null);
  const [loadingStore, setLoadingStore] = useState(!initialStore);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState([]);

  const [cart, setCart] = useState(loadCart);
  const [user, setUser] = useState(null);
  const [myOrders, setMyOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notifsOpen, setNotifsOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);

  const refreshStorefront = useCallback(async () => {
    try {
      const data = await api.getStorefront();
      setCategories(data.categories || []);
      setProducts(data.products || []);
      setDeliveryAreas(data.deliveryAreas || []);
      setSettings(data.settings || null);
      try {
        localStorage.setItem(STOREFRONT_CACHE_KEY, JSON.stringify(data));
      } catch {
        // Ignore storage quota error
      }
    } finally {
      setLoadingStore(false);
    }
  }, []);

  const refreshUserSession = useCallback(async () => {
    if (!getStoredToken()) {
      setUser(null);
      setMyOrders([]);
      setNotifications([]);
      return;
    }
    try {
      const { user: me } = await api.me();
      setUser(me);
      if (me.role === "customer") {
        const [ords, notifs] = await Promise.all([
          api.getMyOrders(),
          api.getMyNotifications(),
        ]);
        setMyOrders(ords);
        setNotifications(notifs);
      }
    } catch {
      setStoredToken("");
      setUser(null);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
    refreshUserSession();
  }, [refreshStorefront, refreshUserSession]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota error
    }
  }, [cart]);

  const navigate = useCallback((next) => {
    setScreen((curr) => {
      if (curr !== next) setPrevScreen(curr);
      return next;
    });
    window.scrollTo(0, 0);
  }, []);

  const handleSelectCategory = useCallback((catId) => {
    if (catId === "all-categories") {
      navigate("categories");
      return;
    }
    setSelectedCategory(catId);
    setSearchQuery("");
    navigate("products");
  }, [navigate]);

  const handleOpenProduct = useCallback((prod) => {
    setSelectedProductId(prod.id);
    navigate("detail");
  }, [navigate]);

  const handleUpdateCart = useCallback((productId, delta) => {
    setCart((prev) => {
      const prod = products.find((p) => p.id === productId);
      const maxStock = prod ? Number(prod.stock) : 99;
      const next = Math.min(maxStock, Math.max(0, (prev[productId] || 0) + delta));
      if (next <= 0) {
        const clone = { ...prev };
        delete clone[productId];
        return clone;
      }
      return { ...prev, [productId]: next };
    });
  }, [products]);

  const handleAddFromDetail = (productId, qty) => {
    setCart((prev) => {
      const prod = products.find((p) => p.id === productId);
      const maxStock = prod ? Number(prod.stock) : 99;
      return { ...prev, [productId]: Math.min(maxStock, qty) };
    });
    navigate("cart");
  };

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const product = products.find((p) => p.id === id);
        if (!product) return null;
        return { product, qty, lineTotal: product.price * qty };
      })
      .filter(Boolean);
  }, [cart, products]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.qty, 0),
    [cartItems]
  );

  const cartSubtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [cartItems]
  );

  const categoryProducts = useMemo(() => {
    if (selectedCategory === "all") return products;
    return products.filter(
      (p) =>
        p.category === selectedCategory ||
        (Array.isArray(p.extraCategories) && p.extraCategories.includes(selectedCategory))
    );
  }, [products, selectedCategory]);

  const activeCategoryTitle = useMemo(() => {
    if (selectedCategory === "all") return "All Fresh Produce";
    return categories.find((c) => c.id === selectedCategory)?.name || "Fresh Produce";
  }, [categories, selectedCategory]);

  const activeProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  );

  const handleLogin = async (creds) => {
    const { token, user: logged } = await api.login(creds);
    setStoredToken(token);
    setUser(logged);
    if (logged.role === "customer") {
      const [ords, notifs] = await Promise.all([api.getMyOrders(), api.getMyNotifications()]);
      setMyOrders(ords);
      setNotifications(notifs);
    }
    return logged;
  };

  const handleRegister = async (payload) => {
    const { token, user: created } = await api.register(payload);
    setStoredToken(token);
    setUser(created);
    setMyOrders([]);
    setNotifications([]);
    return created;
  };

  const handleLogout = () => {
    setStoredToken("");
    setUser(null);
    setMyOrders([]);
    setNotifications([]);
    if (screen === "admin") navigate("home");
  };

  const handlePlaceOrder = async (payload) => {
    const { order } = await api.placeOrder(payload);
    setCart({});
    setActiveOrder(order);
    await refreshStorefront();
    if (user?.role === "customer") {
      const [ords, notifs] = await Promise.all([api.getMyOrders(), api.getMyNotifications()]);
      setMyOrders(ords);
      setNotifications(notifs);
    }
    navigate("order_success");
  };

  const handleRefreshTrack = async (orderId) => {
    const updated = await api.trackOrder(orderId);
    setActiveOrder(updated);
  };

  const handleSearch = (query, stayOnPage = false) => {
    setSearchQuery(query);
    if (!stayOnPage && query.trim()) {
      setSelectedCategory("all");
      navigate("products");
    }
  };

  const screenFallback = (
    <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm font-black text-white">
      Loading...
    </div>
  );

  if (screen === "admin") {
    return (
      <Suspense fallback={screenFallback}>
        <AdminDashboard
          user={user}
          onAdminLogin={handleLogin}
          onLogout={handleLogout}
          onBackToStore={() => navigate("home")}
          onDataChanged={refreshStorefront}
        />
      </Suspense>
    );
  }

  return (
    <div className="relative min-h-screen bg-transparent text-[#0b2413]">
      <Background4DGreen />
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      <TopBar
        activeScreen={screen}
        onNavigate={navigate}
        cartCount={cartCount}
        unreadNotifs={notifications.filter((n) => !n.read).length}
        onOpenNotifs={() => setNotifsOpen(true)}
        onOpenAdmin={() => navigate("admin")}
        searchQuery={searchQuery}
        onSearchSubmit={handleSearch}
        storeSettings={settings}
      />

      {loadingStore ? (
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 text-center text-sm font-black text-white">
          Loading Sabzi – Fresh &amp; Healthy catalog...
        </div>
      ) : (
        <main className="relative z-10">
          <Suspense fallback={screenFallback}>
            {screen === "home" && (
              <HomeScreen
                categories={categories}
                products={products}
                cart={cart}
                searchQuery={searchQuery}
                onSearchChange={(val) => {
                  setSearchQuery(val);
                  if (val.trim().length > 0) {
                    setSelectedCategory("all");
                    navigate("products");
                  }
                }}
                onSelectCategory={handleSelectCategory}
                onOpenProduct={handleOpenProduct}
                onUpdateCart={handleUpdateCart}
                onViewAllDeals={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                  navigate("products");
                }}
                settings={settings}
              />
            )}

            {screen === "categories" && (
              <CategoriesScreen
                categories={categories}
                products={products}
                onSelectCategory={handleSelectCategory}
                onBack={() => navigate("home")}
              />
            )}

            {screen === "products" && (
              <ProductsListScreen
                categoryTitle={activeCategoryTitle}
                products={categoryProducts}
                cart={cart}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onBack={() => navigate(prevScreen === "categories" ? "categories" : "home")}
                onOpenProduct={handleOpenProduct}
                onUpdateCart={handleUpdateCart}
              />
            )}

            {screen === "detail" && (
              <ProductDetailScreen
                product={activeProduct}
                inCartQty={cart[activeProduct?.id] || 0}
                isFavorite={favorites.includes(activeProduct?.id)}
                onToggleFavorite={(id) =>
                  setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))
                }
                onBack={() => navigate(prevScreen === "products" ? "products" : "home")}
                onAddQty={handleAddFromDetail}
              />
            )}

            {screen === "cart" && (
              <CartScreen
                items={cartItems}
                subtotal={cartSubtotal}
                onBack={() => navigate("home")}
                onUpdateQty={handleUpdateCart}
                onClearCart={() => setCart({})}
                onCheckout={() => navigate("checkout")}
                onBrowse={() => navigate("categories")}
              />
            )}

            {screen === "checkout" && (
              <CheckoutScreen
                items={cartItems}
                subtotal={cartSubtotal}
                deliveryAreas={deliveryAreas}
                user={user}
                settings={settings}
                onBack={() => navigate("cart")}
                onPlaceOrder={handlePlaceOrder}
              />
            )}

            {screen === "order_success" && (
              <OrderSuccessScreen
                order={activeOrder}
                onRefreshTrack={handleRefreshTrack}
                onContinueShopping={() => navigate("home")}
              />
            )}

            {screen === "account" && (
              <AccountScreen
                user={user}
                orders={myOrders}
                notifications={notifications}
                deliveryAreas={deliveryAreas}
                settings={settings}
                onLogin={handleLogin}
                onRegister={handleRegister}
                onLogout={handleLogout}
                onTrackOrder={(ord) => {
                  setActiveOrder(ord);
                  navigate("order_success");
                }}
                onAddAddress={async (addr) => {
                  const { user: updated } = await api.addAddress(addr);
                  setUser(updated);
                }}
                onSetDefaultAddress={async (id) => {
                  const { user: updated } = await api.setDefaultAddress(id);
                  setUser(updated);
                }}
                onDeleteAddress={async (id) => {
                  const { user: updated } = await api.deleteAddress(id);
                  setUser(updated);
                }}
                onOpenNotifications={() => setNotifsOpen(true)}
                onOpenAdmin={() => navigate("admin")}
              />
            )}
          </Suspense>
        </main>
      )}

      <BottomNav activeScreen={screen} onNavigate={navigate} cartCount={cartCount} />

      {notifsOpen && (
        <Suspense fallback={null}>
          <NotificationsModal
            open={notifsOpen}
            notifications={notifications}
            onClose={() => setNotifsOpen(false)}
            onMarkAllRead={async () => {
              if (!user) return;
              await api.markNotificationsRead();
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
