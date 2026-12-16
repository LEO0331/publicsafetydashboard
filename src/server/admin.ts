import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { jsonNoStore } from "./http";
import {
  adminSessions,
  assertAdminMutation,
  sessionIdentifier,
} from "./admin-session";
import { emitInvalidSessionAudit } from "./auth-audit";

const execFileAsync = promisify(execFile);

export function assertAdmin(request: Request) {
  if (!adminSessions().configured()) {
    return jsonNoStore(
      { error: "Admin token is not configured" },
      { status: 503 },
    );
  }
  const identifier = sessionIdentifier(request);
  if (!adminSessions().lookup(identifier, false)) {
    emitInvalidSessionAudit();
    return jsonNoStore({ error: "Unauthorized" }, { status: 401 });
  }
  const forbidden = assertAdminMutation(request);
  if (forbidden) return forbidden;
  adminSessions().lookup(identifier);
  return null;
}

export async function runPythonScript(args: string[], timeout = 120_000) {
  const { stdout, stderr } = await execFileAsync("python3", args, {
    cwd: process.cwd(),
    timeout,
    maxBuffer: 1024 * 1024,
  });
  return { stdout, stderr };
}
