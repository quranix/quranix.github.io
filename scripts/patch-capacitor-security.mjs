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
  const replacements = [
    ['Logger.error("sendResponseMessage: error: " + ex);', 'Logger.error("sendResponseMessage failed");'],
    ['Logger.error("Post message error:", ex);', 'Logger.error("Post message failed");']
  ];
  let updated = source;
  for (const [unsafeLog, safeLog] of replacements) {
    updated = updated.replace(unsafeLog, safeLog);
  }
  if (updated !== source) {
    await writeFile(target, updated, "utf8");
    console.log("Applied Capacitor MessageHandler error-log redaction.");
  } else if (!replacements.every(([, safeLog]) => updated.includes(safeLog))) {
    console.warn("Capacitor MessageHandler source changed; review its exception logging.");
  }
} catch (error) {
  if (error && error.code === "ENOENT") {
    // Web-only installs may not include the native Android package.
    process.exit(0);
  }
  throw error;
}

const restoreReceiver = path.join(
  root,
  "node_modules",
  "@capacitor",
  "local-notifications",
  "android",
  "src",
  "main",
  "kotlin",
  "com",
  "capacitorjs",
  "plugins",
  "localnotifications",
  "LocalNotificationRestoreReceiver.kt"
);

try {
  const source = await readFile(restoreReceiver, "utf8");
  const receiverEntry = "    override fun onReceive(context: Context, intent: Intent) {";
  const verifiedEntry = `    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        if (action != Intent.ACTION_BOOT_COMPLETED &&
            action != Intent.ACTION_LOCKED_BOOT_COMPLETED &&
            action != "android.intent.action.QUICKBOOT_POWERON") return`;

  if (source.includes(receiverEntry) && !source.includes("val action = intent.action")) {
    await writeFile(restoreReceiver, source.replace(receiverEntry, verifiedEntry), "utf8");
    console.log("Applied LocalNotificationRestoreReceiver action verification.");
  } else if (!source.includes("val action = intent.action")) {
    console.warn("Local notification restore receiver source changed; review its intent validation.");
  }
} catch (error) {
  if (!error || error.code !== "ENOENT") throw error;
}
