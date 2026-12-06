import { describe,it,expect } from "vitest";
import { isSensitiveAction,validateTargetUrl } from "./security";
describe("browser security helpers",()=>{
  it("allows configured domains",()=>{process.env.BROWSER_ALLOWED_DOMAINS="example.com";expect(validateTargetUrl("https://app.example.com").hostname).toBe("app.example.com");});
  it("blocks non-http protocols",()=>expect(()=>validateTargetUrl("file:///etc/passwd")).toThrow());
  it("identifies irreversible actions",()=>expect(isSensitiveAction("delete")).toBe(true));
});
