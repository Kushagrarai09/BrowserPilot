import {describe,it,expect} from "vitest";
import {validateTargetUrl,requiresApproval} from "./security";
describe("browser security helpers",()=>{
 it("accepts allowlisted hosts",()=>expect(validateTargetUrl("http://localhost:3000")).toContain("localhost"));
 it("rejects unlisted hosts",()=>expect(()=>validateTargetUrl("https://example.org")).toThrow());
 it("flags destructive actions",()=>expect(requiresApproval("delete_record")).toBe(true));
 it("does not flag read actions",()=>expect(requiresApproval("extract_table")).toBe(false));
});
