import { observe } from "../../../../src/server/observability";
import { open } from "node:fs/promises";
import path from "node:path";
import { jsonNoStore } from "../../../../src/server/http";

export const runtime = "nodejs";

export const GET = observe(
  "import_logs",
  async () => {
    const logPath = path.join(process.cwd(), "logs", "import.log");
    let text = "";
    const file = await open(logPath, "r").catch(() => null);
    if (file) {
      try {
        const { size } = await file.stat();
        const buffer = Buffer.alloc(Math.min(size, 128 * 1024));
        const { bytesRead } = await file.read(
          buffer,
          0,
          buffer.length,
          Math.max(0, size - buffer.length),
        );
        text = buffer.subarray(0, bytesRead).toString("utf8");
        if (size > buffer.length) text = text.slice(text.indexOf("\n") + 1);
      } finally {
        await file.close();
      }
    }
    return jsonNoStore({ logs: text.split("\n").filter(Boolean).slice(-200) });
  },
  { admin: true },
);
