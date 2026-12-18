import fs from "node:fs";
import path from "node:path";

const IS_VERCEL = Boolean(process.env.VERCEL);
const LOG_DIR = path.resolve(process.cwd(), "server", "logs");
const LOG_FILE = path.join(LOG_DIR, "app.log");

function writeLog(level, message, meta = null) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    message,
    ...(meta ? { meta } : {}),
  };

  if (level === "ERROR") {
    console.error(`[${entry.ts}] ERROR: ${message}`, meta || "");
  } else if (level === "WARN") {
    console.warn(`[${entry.ts}] WARN: ${message}`, meta || "");
  } else {
    console.log(`[${entry.ts}] INFO: ${message}`);
  }

  if (IS_VERCEL) return;

  try {
    if (!fs.existsSync(LOG_DIR)) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
    }
    fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + "\n", "utf8");
  } catch {
    // Avoid crashing app if local log file write fails
  }
}

export const logger = {
  info: (msg, meta) => writeLog("INFO", msg, meta),
  warn: (msg, meta) => writeLog("WARN", msg, meta),
  error: (msg, meta) => writeLog("ERROR", msg, meta),
};
