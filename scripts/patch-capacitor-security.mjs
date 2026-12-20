import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = path.join(
  root,
  "node_modules",
  "@capacitor",
  "android",
  "capacitor",
  "src",
  "main",
  "java",
  "com",
  "getcapacitor",
  "MessageHandler.java"
);

try {
  const source = await readFile(target, "utf8");
  const unsafeLog = 'Logger.error("sendResponseMessage: error: " + ex);';
  const safeLog = 'Logger.error("sendResponseMessage failed");';

  if (source.includes(unsafeLog)) {
    await writeFile(target, source.replace(unsafeLog, safeLog), "utf8");
    console.log("Applied Capacitor MessageHandler error-log redaction.");
  } else if (!source.includes(safeLog)) {
    console.warn("Capacitor MessageHandler source changed; review its exception logging.");
  }
} catch (error) {
  if (error && error.code === "ENOENT") {
    // Web-only installs may not include the native Android package.
    process.exit(0);
  }
  throw error;
}
