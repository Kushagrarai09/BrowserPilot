import { isIP } from "node:net";
export function validateTargetUrl(raw:string) {
  const url = new URL(raw);
  if (!["http:","https:"].includes(url.protocol)) throw new Error("Only HTTP(S) URLs are allowed");
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host === "127.0.0.1" || host === "::1" || host === "169.254.169.254") {
    const allowed = (process.env.BROWSER_ALLOWED_DOMAINS || "localhost,127.0.0.1").split(",").map(x=>x.trim());
    if (!allowed.includes(host)) throw new Error("Target host is not allowlisted");
  }
  const allowed = (process.env.BROWSER_ALLOWED_DOMAINS || "example.com,localhost,127.0.0.1").split(",").map(x=>x.trim()).filter(Boolean);
  if (!allowed.some(domain => host === domain || host.endsWith("." + domain))) throw new Error("Target domain is not allowlisted");
  if (isIP(host) === 4 && (host.startsWith("10.") || host.startsWith("192.168.") || /^172\.(1[6-9]|2\d|3[01])\./.test(host))) throw new Error("Private network targets are blocked");
  return url.toString();
}
export function requiresApproval(action:string) {
  return /(submit|send|delete|purchase|checkout|transfer|publish|update_record)/i.test(action);
}
