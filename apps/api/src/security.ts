import { isIP } from "node:net";
const blocked = ["localhost.localdomain"];
export function validateTargetUrl(raw:string) {
  const url=new URL(raw);
  if(!["http:","https:"].includes(url.protocol)) throw new Error("Only HTTP(S) URLs are allowed");
  const host=url.hostname.toLowerCase();
  if(blocked.includes(host) || host.endsWith(".localhost") || host==="169.254.169.254") throw new Error("Target host is not allowed");
  if(isIP(host)===4 && (host.startsWith("10.") || host.startsWith("192.168.") || /^172\.(1[6-9]|2\d|3[01])\./.test(host))) throw new Error("Private network targets are blocked");
  const allowed=(process.env.BROWSER_ALLOWED_DOMAINS||"example.com,localhost,127.0.0.1").split(",").map(x=>x.trim()).filter(Boolean);
  if(!allowed.some(domain=>host===domain || host.endsWith("."+domain))) throw new Error("Target domain is not in BROWSER_ALLOWED_DOMAINS");
  return url;
}
export function isSensitiveAction(action:string) {
  return ["submit","send","delete","purchase","checkout"].includes(action.toLowerCase());
}
