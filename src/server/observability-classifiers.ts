export const CLIENTS = [
  "browser_like",
  "claimed_bot",
  "automated_client",
  "suspected_scanner",
  "unknown",
] as const;
export const PROBES = [
  "environment",
  "git",
  "traversal",
  "credentials",
  "wordpress",
  "configuration",
  "backup",
  "administration",
  "none",
] as const;
export function classifyClient(raw: string | null): (typeof CLIENTS)[number] {
  const ua =
    raw && raw.length <= 1024 && !/[\x00-\x1f\x7f]/.test(raw) ? raw : "";
  if (/\b(?:sqlmap|nikto|nuclei|masscan|nmap|zgrab)\b/i.test(ua))
    return "suspected_scanner";
  if (
    /\b(?:googlebot|bingbot|duckduckbot|gptbot|claudebot|oai-searchbot|perplexitybot)\b/i.test(
      ua,
    )
  )
    return "claimed_bot";
  if (
    /\b(?:curl|wget|python-requests|go-http-client|postmanruntime|headlesschrome)\b/i.test(
      ua,
    )
  )
    return "automated_client";
  if (/mozilla\//i.test(ua) && /chrome\/|firefox\/|safari\/|edg\//i.test(ua))
    return "browser_like";
  return "unknown";
}
export function classifyProbe(pathname: string): (typeof PROBES)[number] {
  if (pathname.length > 4096) return "none";
  let path = pathname;
  try {
    for (let i = 0; i < 2 && path.includes("%"); i++)
      path = decodeURIComponent(path);
  } catch {
    return "none";
  }
  const segments = path.replaceAll("\\", "/").toLowerCase().split("/");
  if (segments.includes("..")) return "traversal";
  if (segments.some((s) => /^\.env(?:\.[a-z0-9_-]+)*$/.test(s)))
    return "environment";
  if (segments.includes(".git")) return "git";
  if (
    segments.some((s) =>
      /^(?:\.aws|\.ssh|\.htpasswd|id_rsa|credentials(?:\.json)?|secrets\.(?:json|ya?ml))$/.test(
        s,
      ),
    )
  )
    return "credentials";
  if (
    segments.some((s) =>
      /^(?:wp-admin|wp-login\.php|xmlrpc\.php|wp-config\.php)$/.test(s),
    )
  )
    return "wordpress";
  if (
    segments.some((s) =>
      /^(?:config\.(?:php|json|ini|ya?ml)|web\.config|\.htaccess|appsettings\.json)$/.test(
        s,
      ),
    )
  )
    return "configuration";
  if (
    segments.some((s) =>
      /^(?:backup|dump|database|site)\.(?:sql|zip|tar|tgz|bak)$/.test(s),
    )
  )
    return "backup";
  if (
    segments.some((s) =>
      /^(?:phpmyadmin|adminer\.php|phpinfo\.php|server-status|actuator)$/.test(
        s,
      ),
    )
  )
    return "administration";
  return "none";
}
