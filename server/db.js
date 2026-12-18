import fs from "node:fs";
import path from "node:path";
import { MongoClient } from "mongodb";
import { createInitialSeedData } from "./seed.js";
import { logger } from "./logger.js";

const DATA_DIR = path.resolve(process.cwd(), "server", "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let mode = "json";
let mongoDb = null;
let jsonState = null;
let writeChain = Promise.resolve();

function persistJsonSync(state) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
}

export async function initDatabase() {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (mongoUri) {
    try {
      const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 4000 });
      await client.connect();
      mongoDb = client.db();
      mode = "mongodb";
      logger.info("Connected to MongoDB database");

      const prodCount = await mongoDb.collection("products").countDocuments();
      if (prodCount === 0) {
        const seed = createInitialSeedData();
        await mongoDb.collection("categories").insertMany(seed.categories);
        await mongoDb.collection("products").insertMany(seed.products);
        await mongoDb.collection("deliveryAreas").insertMany(seed.deliveryAreas);
        await mongoDb.collection("users").insertMany(seed.users);
        await mongoDb.collection("orders").insertMany(seed.orders);
        await mongoDb.collection("notifications").insertMany(seed.notifications);
        await mongoDb.collection("settings").insertOne(seed.settings);
        logger.info("Seeded initial MongoDB collections");
      }
      return;
    } catch (err) {
      logger.warn(`MongoDB unavailable (${err.message}); using persistent JSON store`);
      mongoDb = null;
      mode = "json";
    }
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      jsonState = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
      logger.info("Loaded persistent JSON database", { file: DB_FILE });
      return;
    } catch (err) {
      logger.warn(`Corrupted db.json (${err.message}); re-seeding`);
    }
  }

  jsonState = createInitialSeedData();
  persistJsonSync(jsonState);
  logger.info("Initialized fresh seeded JSON database", { file: DB_FILE });
}

export function getDbMode() {
  return mode;
}

export async function readAll(collection) {
  if (mode === "mongodb" && mongoDb) {
    return mongoDb.collection(collection).find({}, { projection: { _id: 0 } }).toArray();
  }
  if (collection === "settings") {
    return jsonState.settings ? [jsonState.settings] : [];
  }
  return Array.isArray(jsonState[collection]) ? [...jsonState[collection]] : [];
}

export async function findOne(collection, predicateOrQuery) {
  if (mode === "mongodb" && mongoDb && typeof predicateOrQuery === "object") {
    return mongoDb.collection(collection).findOne(predicateOrQuery, { projection: { _id: 0 } });
  }
  const items = await readAll(collection);
  if (typeof predicateOrQuery === "function") {
    return items.find(predicateOrQuery) || null;
  }
  return items.find((item) =>
    Object.entries(predicateOrQuery).every(([k, v]) => item[k] === v)
  ) || null;
}

export async function insertOne(collection, doc) {
  if (mode === "mongodb" && mongoDb) {
    await mongoDb.collection(collection).insertOne({ ...doc });
    return doc;
  }
  writeChain = writeChain.then(() => {
    if (!Array.isArray(jsonState[collection])) jsonState[collection] = [];
    jsonState[collection].push(doc);
    persistJsonSync(jsonState);
  });
  await writeChain;
  return doc;
}

export async function updateOne(collection, id, updater) {
  if (mode === "mongodb" && mongoDb) {
    if (collection === "settings") {
      const current = await mongoDb.collection("settings").findOne({ id: "store-settings" }, { projection: { _id: 0 } });
      const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
      await mongoDb.collection("settings").replaceOne({ id: "store-settings" }, next, { upsert: true });
      return next;
    }
    const current = await mongoDb.collection(collection).findOne({ id }, { projection: { _id: 0 } });
    if (!current) return null;
    const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
    await mongoDb.collection(collection).replaceOne({ id }, next);
    return next;
  }

  let updated = null;
  writeChain = writeChain.then(() => {
    if (collection === "settings") {
      const next = typeof updater === "function" ? updater(jsonState.settings) : { ...jsonState.settings, ...updater };
      jsonState.settings = next;
      persistJsonSync(jsonState);
      updated = next;
      return;
    }
    const list = jsonState[collection] || [];
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return;
    const next = typeof updater === "function" ? updater(list[idx]) : { ...list[idx], ...updater };
    list[idx] = next;
    persistJsonSync(jsonState);
    updated = next;
  });
  await writeChain;
  return updated;
}

export async function deleteOne(collection, id) {
  if (mode === "mongodb" && mongoDb) {
    const res = await mongoDb.collection(collection).deleteOne({ id });
    return res.deletedCount > 0;
  }

  let removed = false;
  writeChain = writeChain.then(() => {
    const list = jsonState[collection] || [];
    const idx = list.findIndex((item) => item.id === id);
    if (idx === -1) return;
    list.splice(idx, 1);
    persistJsonSync(jsonState);
    removed = true;
  });
  await writeChain;
  return removed;
}
