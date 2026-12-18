import fs from "node:fs";
import path from "node:path";

const LOG_DIR = path.resolve(process.cwd(), "server", "logs");
const LOG_FILE = path.join(LOG_DIR, "app.log");

function writeLog(level, message, meta = null) {
  try {
    if (!fs.existsSync(LOG_DIR)) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
    }
    const entry = {
      ts: new Date().toISOString(),
      level,
      message,
      ...(meta ? { meta } : {}),
    };
    const line = JSON.stringify(entry) + "\n";
    fs.appendFileSync(LOG_FILE, line, "utf8");
    if (level === "ERROR") {
      console.error(`[${entry.ts}] ERROR: ${message}`, meta || "");
    } else if (level === "WARN") {
      console.warn(`[${entry.ts}] WARN: ${message}`);
    } else {
      console.log(`[${entry.ts}] INFO: ${message}`);
    }
  } catch {
    // Avoid crashing app if log write fails
  }
}

export const logger = {
  info: (msg, meta) => writeLog("INFO", msg, meta),
  warn: (msg, meta) => writeLog("WARN", msg, meta),
  error: (msg, meta) => writeLog("ERROR", msg, meta),
};
