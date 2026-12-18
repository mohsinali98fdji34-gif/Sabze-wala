import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import multer from "multer";
import {
  attachUser,
  hashPassword,
  requireAdmin,
  requireAuth,
  sanitizeUser,
  signToken,
  verifyPassword,
} from "./auth.js";
import {
  deleteOne,
  findOne,
  getDbMode,
  initDatabase,
  insertOne,
  readAll,
  updateOne,
} from "./db.js";
import { logger } from "./logger.js";

const PORT = Number(process.env.PORT) || 4000;
const IS_VERCEL = Boolean(process.env.VERCEL);
const UPLOADS_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), "sabzi-fresh", "uploads")
  : path.resolve(process.cwd(), "server", "uploads");
const DIST_DIR = path.resolve(process.cwd(), "dist");

function ensureUploadsDir() {
  if (!IS_VERCEL && !fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const storage = IS_VERCEL
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => {
        ensureUploadsDir();
        cb(null, UPLOADS_DIR);
      },
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname || "").toLowerCase();
        const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext) ? ext : ".jpg";
        cb(null, `sabzi-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${safeExt}`);
      },
    });

const upload = multer({
  storage,
  limits: { fileSize: IS_VERCEL ? 2.5 * 1024 * 1024 : 4 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, WebP, or GIF images are allowed."));
    }
  },
});

const STATUS_LABELS = {
  new: "Order Received",
  accepted: "Order Accepted",
  preparing: "Freshly Packed",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const VALID_ORDER_STATUSES = new Set(Object.keys(STATUS_LABELS));

function buildSlugId(prefix, text) {
  const clean = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${prefix}-${clean || crypto.randomBytes(3).toString("hex")}-${Date.now().toString(36).slice(-4)}`;
}

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "2mb" }));
  if (!IS_VERCEL) {
    app.use("/uploads", express.static(UPLOADS_DIR));
  }
  app.use(attachUser);
  app.use(async (_req, _res, next) => {
    try {
      await initDatabase();
      next();
    } catch (err) {
      next(err);
    }
  });

  // Health
  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      dbMode: getDbMode(),
      vercel: IS_VERCEL,
      timestamp: new Date().toISOString(),
    });
  });

  // Public Storefront Bootstrap
  app.get("/api/storefront", async (_req, res, next) => {
    try {
      const [categories, products, deliveryAreas, settingsList] = await Promise.all([
        readAll("categories"),
        readAll("products"),
        readAll("deliveryAreas"),
        readAll("settings"),
      ]);

      res.json({
        categories: categories.filter((c) => c.active !== false).sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99)),
        products: products.filter((p) => p.active !== false),
        deliveryAreas: deliveryAreas.filter((d) => d.active !== false),
        settings: settingsList[0] || null,
      });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/categories", async (_req, res, next) => {
    try {
      const categories = await readAll("categories");
      res.json(
        categories
          .filter((c) => c.active !== false)
          .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99))
      );
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/products", async (req, res, next) => {
    try {
      const { category, search, sort, inStock } = req.query;
      let products = (await readAll("products")).filter((p) => p.active !== false);

      if (category && category !== "all") {
        products = products.filter(
          (p) => p.category === category || (Array.isArray(p.extraCategories) && p.extraCategories.includes(category))
        );
      }

      if (search && String(search).trim()) {
        const q = String(search).trim().toLowerCase();
        products = products.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.description || "").toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        );
      }

      if (inStock === "true") {
        products = products.filter((p) => Number(p.stock) > 0);
      }

      if (sort === "price_asc") {
        products.sort((a, b) => a.price - b.price);
      } else if (sort === "price_desc") {
        products.sort((a, b) => b.price - a.price);
      } else if (sort === "rating") {
        products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      }

      res.json(products);
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/products/:id", async (req, res, next) => {
    try {
      const product = await findOne("products", { id: req.params.id });
      if (!product || product.active === false) {
        return res.status(404).json({ error: "Product not found." });
      }
      res.json(product);
    } catch (err) {
      next(err);
    }
  });

  // Authentication Routes
  app.post("/api/auth/register", async (req, res, next) => {
    try {
      const { name, email, phone, password } = req.body || {};
      const cleanEmail = String(email || "").trim().toLowerCase();
      const cleanName = String(name || "").trim();
      const cleanPhone = String(phone || "").trim();

      if (!cleanName || !cleanEmail || !password || String(password).length < 6) {
        return res.status(400).json({ error: "Name, valid email, and password (min 6 chars) are required." });
      }

      const existing = await findOne("users", { email: cleanEmail });
      if (existing) {
        return res.status(409).json({ error: "An account with this email already exists." });
      }

      const newUser = {
        id: `usr-${crypto.randomBytes(5).toString("hex")}`,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: "customer", // Strictly enforce customer role on public registration
        passwordHash: hashPassword(password),
        addresses: [],
        createdAt: new Date().toISOString(),
      };

      await insertOne("users", newUser);
      const token = signToken(newUser);
      res.status(201).json({ token, user: sanitizeUser(newUser) });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/auth/login", async (req, res, next) => {
    try {
      const { email, password } = req.body || {};
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!cleanEmail || !password) {
        return res.status(400).json({ error: "Email and password are required." });
      }

      const user = await findOne("users", { email: cleanEmail });
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return res.status(401).json({ error: "Invalid email or password." });
      }

      const token = signToken(user);
      res.json({ token, user: sanitizeUser(user) });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/auth/me", requireAuth, async (req, res, next) => {
    try {
      const user = await findOne("users", { id: req.user.sub });
      if (!user) return res.status(404).json({ error: "Account not found." });
      res.json({ user: sanitizeUser(user) });
    } catch (err) {
      next(err);
    }
  });

  // Customer Account Routes
  app.get("/api/account/orders", requireAuth, async (req, res, next) => {
    try {
      const orders = await readAll("orders");
      const mine = orders
        .filter((o) => o.userId === req.user.sub)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      res.json(mine);
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/account/notifications", requireAuth, async (req, res, next) => {
    try {
      const all = await readAll("notifications");
      const mine = all
        .filter((n) => n.userId === req.user.sub)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      res.json(mine);
    } catch (err) {
      next(err);
    }
  });

  app.patch("/api/account/notifications/read", requireAuth, async (req, res, next) => {
    try {
      const all = await readAll("notifications");
      const mine = all.filter((n) => n.userId === req.user.sub && !n.read);
      for (const n of mine) {
        await updateOne("notifications", n.id, { read: true });
      }
      res.json({ updated: mine.length });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/account/addresses", requireAuth, async (req, res, next) => {
    try {
      const { label, street, areaId, city, phone } = req.body || {};
      if (!street || !String(street).trim()) {
        return res.status(400).json({ error: "Street address is required." });
      }
      const addrId = `addr-${crypto.randomBytes(4).toString("hex")}`;
      const updated = await updateOne("users", req.user.sub, (u) => {
        const list = Array.isArray(u.addresses) ? [...u.addresses] : [];
        const isFirst = list.length === 0;
        list.push({
          id: addrId,
          label: String(label || "Home").trim(),
          street: String(street).trim(),
          areaId: areaId || "lahore-central",
          city: String(city || "Lahore, Pakistan").trim(),
          phone: String(phone || u.phone || "").trim(),
          isDefault: isFirst,
        });
        return { ...u, addresses: list };
      });
      if (!updated) return res.status(404).json({ error: "User not found." });
      res.status(201).json({ user: sanitizeUser(updated) });
    } catch (err) {
      next(err);
    }
  });

  app.patch("/api/account/addresses/:addrId/default", requireAuth, async (req, res, next) => {
    try {
      const updated = await updateOne("users", req.user.sub, (u) => {
        const list = (u.addresses || []).map((a) => ({
          ...a,
          isDefault: a.id === req.params.addrId,
        }));
        return { ...u, addresses: list };
      });
      if (!updated) return res.status(404).json({ error: "User not found." });
      res.json({ user: sanitizeUser(updated) });
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/account/addresses/:addrId", requireAuth, async (req, res, next) => {
    try {
      const updated = await updateOne("users", req.user.sub, (u) => {
        const list = (u.addresses || []).filter((a) => a.id !== req.params.addrId);
        if (list.length > 0 && !list.some((a) => a.isDefault)) {
          list[0].isDefault = true;
        }
        return { ...u, addresses: list };
      });
      if (!updated) return res.status(404).json({ error: "User not found." });
      res.json({ user: sanitizeUser(updated) });
    } catch (err) {
      next(err);
    }
  });

  // Order Placement (Server-side Price, Stock & Delivery Verification)
  app.post("/api/orders", async (req, res, next) => {
    try {
      const { items, customerName, customerPhone, address, areaId, paymentMethod } = req.body || {};

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Cart cannot be empty." });
      }
      if (!String(customerName || "").trim() || !String(customerPhone || "").trim() || !String(address || "").trim()) {
        return res.status(400).json({ error: "Customer name, phone, and delivery address are required." });
      }
      const allowedPayments = new Set(["cod", "online", "wallet"]);
      if (!allowedPayments.has(paymentMethod)) {
        return res.status(400).json({ error: "Invalid payment method selected." });
      }

      const [allProducts, allAreas] = await Promise.all([readAll("products"), readAll("deliveryAreas")]);
      const area = allAreas.find((a) => a.id === areaId && a.active !== false) || allAreas.find((a) => a.active !== false);
      if (!area) {
        return res.status(400).json({ error: "No active delivery area configured." });
      }

      const mergedQtyByProduct = new Map();
      for (const reqItem of items) {
        const qty = Math.floor(Number(reqItem.qty));
        if (!reqItem.productId || !Number.isFinite(qty) || qty < 1) {
          return res.status(400).json({ error: "Invalid item quantity." });
        }
        mergedQtyByProduct.set(
          reqItem.productId,
          (mergedQtyByProduct.get(reqItem.productId) || 0) + qty
        );
      }

      const verifiedItems = [];
      let subtotal = 0;

      for (const [productId, qty] of mergedQtyByProduct.entries()) {
        const prod = allProducts.find((p) => p.id === productId && p.active !== false);
        if (!prod) {
          return res.status(404).json({ error: `Product "${productId}" is unavailable.` });
        }
        if (Number(prod.stock) < qty) {
          return res.status(400).json({
            error: `Insufficient stock for ${prod.name} (only ${prod.stock} ${prod.unit} available).`,
          });
        }
        const lineSubtotal = Number(prod.price) * qty;
        subtotal += lineSubtotal;
        verifiedItems.push({
          productId: prod.id,
          name: prod.name,
          unit: prod.unit,
          unitPrice: Number(prod.price),
          qty,
          subtotal: lineSubtotal,
          image: prod.image,
        });
      }

      if (subtotal < Number(area.minOrder || 0)) {
        return res.status(400).json({
          error: `Minimum order for ${area.name} is Rs. ${area.minOrder}. Current subtotal is Rs. ${subtotal}.`,
        });
      }

      // Atomically decrement product stock
      for (const item of verifiedItems) {
        await updateOne("products", item.productId, (p) => ({
          ...p,
          stock: Math.max(0, Number(p.stock) - item.qty),
        }));
      }

      const deliveryFee = Number(area.charge || 0);
      const total = subtotal + deliveryFee;
      const now = new Date().toISOString();
      const existingOrders = await readAll("orders");
      const orderNum = 1001 + existingOrders.length;
      const orderId = `SBZ-${orderNum}`;

      const orderDoc = {
        id: orderId,
        userId: req.user?.sub || null,
        customerName: String(customerName).trim(),
        customerEmail: req.user?.email || null,
        customerPhone: String(customerPhone).trim(),
        address: String(address).trim(),
        areaId: area.id,
        areaName: area.name,
        eta: area.eta || "35 – 50 mins",
        paymentMethod,
        status: "new",
        items: verifiedItems,
        subtotal,
        deliveryFee,
        total,
        timeline: [{ status: "new", label: STATUS_LABELS.new, at: now }],
        createdAt: now,
        updatedAt: now,
      };

      await insertOne("orders", orderDoc);

      if (req.user?.sub) {
        await insertOne("notifications", {
          id: `notif-${crypto.randomBytes(4).toString("hex")}`,
          userId: req.user.sub,
          orderId,
          title: "Order Received",
          message: `Order #${orderId} (Rs. ${total}) has been received and is awaiting confirmation.`,
          status: "new",
          read: false,
          createdAt: now,
        });
      }

      res.status(201).json({ order: orderDoc });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/orders/track/:orderId", async (req, res, next) => {
    try {
      const order = await findOne("orders", { id: req.params.orderId });
      if (!order) {
        return res.status(404).json({ error: "Order not found." });
      }
      const isOwnerOrAdmin =
        req.user && (req.user.role === "admin" || (order.userId && order.userId === req.user.sub));

      res.json({
        id: order.id,
        status: order.status,
        areaName: order.areaName,
        eta: order.eta || "35 – 50 mins",
        items: order.items,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        total: order.total,
        paymentMethod: order.paymentMethod,
        timeline: order.timeline,
        createdAt: order.createdAt,
        ...(isOwnerOrAdmin
          ? {
              customerName: order.customerName,
              customerPhone: order.customerPhone,
              address: order.address,
            }
          : {}),
      });
    } catch (err) {
      next(err);
    }
  });

  // ================== PROTECTED ADMIN ROUTES ==================
  app.get("/api/admin/overview", requireAdmin, async (_req, res, next) => {
    try {
      const [orders, products, users, settingsList] = await Promise.all([
        readAll("orders"),
        readAll("products"),
        readAll("users"),
        readAll("settings"),
      ]);
      const settings = settingsList[0] || { lowStockThreshold: 15 };
      const threshold = Number(settings.lowStockThreshold || 15);

      const todayKey = new Date().toISOString().slice(0, 10);
      const activeOrders = orders.filter((o) => o.status !== "cancelled");
      const todayOrders = activeOrders.filter((o) => (o.createdAt || "").slice(0, 10) === todayKey);

      const totalSales = activeOrders.reduce((s, o) => s + Number(o.total || 0), 0);
      const todaySales = todayOrders.reduce((s, o) => s + Number(o.total || 0), 0);

      // Best-selling products report
      const productSalesMap = {};
      for (const order of activeOrders) {
        for (const item of order.items || []) {
          if (!productSalesMap[item.productId]) {
            productSalesMap[item.productId] = {
              productId: item.productId,
              name: item.name,
              unit: item.unit,
              qtySold: 0,
              revenue: 0,
            };
          }
          productSalesMap[item.productId].qtySold += Number(item.qty || 0);
          productSalesMap[item.productId].revenue += Number(item.subtotal || 0);
        }
      }

      const bestSelling = Object.values(productSalesMap).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
      const lowStockProducts = products.filter((p) => Number(p.stock) <= threshold);
      const customers = users.filter((u) => u.role === "customer");

      res.json({
        kpis: {
          todayOrders: todayOrders.length,
          todaySales,
          totalOrders: orders.length,
          totalSales,
          customerCount: customers.length,
          lowStockCount: lowStockProducts.length,
        },
        lowStockProducts,
        bestSelling,
        recentOrders: [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8),
      });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/admin/upload", requireAdmin, (req, res, next) => {
    upload.single("image")(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided." });
      }
      if (IS_VERCEL && req.file.buffer) {
        const b64 = req.file.buffer.toString("base64");
        return res.status(201).json({ url: `data:${req.file.mimetype};base64,${b64}` });
      }
      res.status(201).json({ url: `/uploads/${req.file.filename}` });
    });
  });

  // Admin Products CRUD
  app.get("/api/admin/products", requireAdmin, async (_req, res, next) => {
    try {
      res.json(await readAll("products"));
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/admin/products", requireAdmin, async (req, res, next) => {
    try {
      const { name, category, price, unit, stock, image, description, featured, active } = req.body || {};
      if (!name || !category || Number(price) <= 0) {
        return res.status(400).json({ error: "Product name, category, and positive price are required." });
      }
      const doc = {
        id: buildSlugId("prod", name),
        name: String(name).trim(),
        category: String(category).trim(),
        extraCategories: [],
        price: Number(price),
        unit: String(unit || "kg").trim(),
        stock: Math.max(0, Number(stock || 0)),
        image: String(image || "/images/prod-tomato.jpg").trim(),
        description: String(description || "Fresh farm-selected produce.").trim(),
        rating: 4.8,
        reviewCount: 0,
        featured: Boolean(featured),
        active: active !== false,
      };
      await insertOne("products", doc);
      res.status(201).json(doc);
    } catch (err) {
      next(err);
    }
  });

  app.put("/api/admin/products/:id", requireAdmin, async (req, res, next) => {
    try {
      const updates = { ...req.body };
      delete updates.id;
      if (updates.price !== undefined) updates.price = Math.max(1, Number(updates.price));
      if (updates.stock !== undefined) updates.stock = Math.max(0, Number(updates.stock));
      const updated = await updateOne("products", req.params.id, updates);
      if (!updated) return res.status(404).json({ error: "Product not found." });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/admin/products/:id", requireAdmin, async (req, res, next) => {
    try {
      const ok = await deleteOne("products", req.params.id);
      if (!ok) return res.status(404).json({ error: "Product not found." });
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  // Admin Categories CRUD
  app.get("/api/admin/categories", requireAdmin, async (_req, res, next) => {
    try {
      res.json(await readAll("categories"));
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/admin/categories", requireAdmin, async (req, res, next) => {
    try {
      const { name, image, sortOrder, active } = req.body || {};
      if (!name) return res.status(400).json({ error: "Category name is required." });
      const id = String(name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const existing = await findOne("categories", { id });
      if (existing) return res.status(409).json({ error: "Category already exists." });
      const doc = {
        id,
        name: String(name).trim(),
        image: String(image || "/images/hero-produce.jpg").trim(),
        sortOrder: Number(sortOrder || 99),
        active: active !== false,
      };
      await insertOne("categories", doc);
      res.status(201).json(doc);
    } catch (err) {
      next(err);
    }
  });

  app.put("/api/admin/categories/:id", requireAdmin, async (req, res, next) => {
    try {
      const updates = { ...req.body };
      delete updates.id;
      const updated = await updateOne("categories", req.params.id, updates);
      if (!updated) return res.status(404).json({ error: "Category not found." });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/admin/categories/:id", requireAdmin, async (req, res, next) => {
    try {
      const ok = await deleteOne("categories", req.params.id);
      if (!ok) return res.status(404).json({ error: "Category not found." });
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  // Admin Orders Management
  app.get("/api/admin/orders", requireAdmin, async (_req, res, next) => {
    try {
      const orders = await readAll("orders");
      res.json([...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    } catch (err) {
      next(err);
    }
  });

  app.patch("/api/admin/orders/:id/status", requireAdmin, async (req, res, next) => {
    try {
      const { status } = req.body || {};
      if (!VALID_ORDER_STATUSES.has(status)) {
        return res.status(400).json({ error: "Invalid order status." });
      }
      const existing = await findOne("orders", { id: req.params.id });
      if (!existing) return res.status(404).json({ error: "Order not found." });

      const now = new Date().toISOString();
      // Restore stock if newly cancelled
      if (status === "cancelled" && existing.status !== "cancelled") {
        for (const item of existing.items || []) {
          await updateOne("products", item.productId, (p) => ({
            ...p,
            stock: Number(p.stock || 0) + Number(item.qty || 0),
          }));
        }
      }

      const updated = await updateOne("orders", req.params.id, (o) => ({
        ...o,
        status,
        updatedAt: now,
        timeline: [...(o.timeline || []), { status, label: STATUS_LABELS[status], at: now }],
      }));

      if (existing.userId) {
        await insertOne("notifications", {
          id: `notif-${crypto.randomBytes(4).toString("hex")}`,
          userId: existing.userId,
          orderId: existing.id,
          title: STATUS_LABELS[status],
          message: `Order #${existing.id} is now: ${STATUS_LABELS[status]}.`,
          status,
          read: false,
          createdAt: now,
        });
      }

      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  // Admin Customers
  app.get("/api/admin/customers", requireAdmin, async (_req, res, next) => {
    try {
      const [users, orders] = await Promise.all([readAll("users"), readAll("orders")]);
      const customers = users
        .filter((u) => u.role === "customer")
        .map((u) => {
          const custOrders = orders.filter((o) => o.userId === u.id);
          const totalSpent = custOrders
            .filter((o) => o.status !== "cancelled")
            .reduce((s, o) => s + Number(o.total || 0), 0);
          return {
            ...sanitizeUser(u),
            orderCount: custOrders.length,
            totalSpent,
          };
        });
      res.json(customers);
    } catch (err) {
      next(err);
    }
  });

  // Admin Delivery Areas
  app.get("/api/admin/delivery", requireAdmin, async (_req, res, next) => {
    try {
      res.json(await readAll("deliveryAreas"));
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/admin/delivery", requireAdmin, async (req, res, next) => {
    try {
      const { name, charge, minOrder, eta, active } = req.body || {};
      if (!name) return res.status(400).json({ error: "Delivery area name is required." });
      const doc = {
        id: buildSlugId("area", name),
        name: String(name).trim(),
        charge: Math.max(0, Number(charge || 0)),
        minOrder: Math.max(0, Number(minOrder || 0)),
        eta: String(eta || "40 – 60 mins").trim(),
        active: active !== false,
      };
      await insertOne("deliveryAreas", doc);
      res.status(201).json(doc);
    } catch (err) {
      next(err);
    }
  });

  app.put("/api/admin/delivery/:id", requireAdmin, async (req, res, next) => {
    try {
      const updates = { ...req.body };
      delete updates.id;
      if (updates.charge !== undefined) updates.charge = Math.max(0, Number(updates.charge));
      if (updates.minOrder !== undefined) updates.minOrder = Math.max(0, Number(updates.minOrder));
      const updated = await updateOne("deliveryAreas", req.params.id, updates);
      if (!updated) return res.status(404).json({ error: "Delivery area not found." });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/admin/delivery/:id", requireAdmin, async (req, res, next) => {
    try {
      const ok = await deleteOne("deliveryAreas", req.params.id);
      if (!ok) return res.status(404).json({ error: "Delivery area not found." });
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  // Admin Settings
  app.get("/api/admin/settings", requireAdmin, async (_req, res, next) => {
    try {
      const list = await readAll("settings");
      res.json(list[0] || {});
    } catch (err) {
      next(err);
    }
  });

  app.put("/api/admin/settings", requireAdmin, async (req, res, next) => {
    try {
      const updated = await updateOne("settings", "store-settings", req.body || {});
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  // Serve production frontend build locally when available
  if (!IS_VERCEL && fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get("*", (req, res, next) => {
      if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) return next();
      res.sendFile(path.join(DIST_DIR, "index.html"));
    });
  }

  // Error Handler
  app.use((err, req, res, _next) => {
    logger.error(err.message || "Unhandled API error", { path: req.path, method: req.method });
    res.status(err.status || 500).json({ error: err.message || "Internal server error." });
  });

  return app;
}

export async function startServer() {
  ensureUploadsDir();
  await initDatabase();
  const app = createApp();
  return app.listen(PORT, () => {
    logger.info(`Sabzi Fresh & Healthy API running at http://localhost:${PORT} (DB: ${getDbMode()})`);
  });
}

const isDirectRun =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  startServer().catch((err) => {
    logger.error("Failed to start server", { error: err.message });
    process.exit(1);
  });
}
