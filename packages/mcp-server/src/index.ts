import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema,ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
const server=new Server({name:"browserpilot",version:"0.1.0"},{capabilities:{tools:{}}});
server.setRequestHandler(ListToolsRequestSchema,async()=>({tools:[
 {name:"browserpilot_health",description:"Check whether the BrowserPilot API is reachable",inputSchema:{type:"object",properties:{apiUrl:{type:"string"}},required:[]}},
 {name:"browserpilot_create_task",description:"Queue a browser automation instruction for user review and execution",inputSchema:{type:"object",properties:{instruction:{type:"string"},startUrl:{type:"string"}},required:["instruction"]}}
]}));
server.setRequestHandler(CallToolRequestSchema,async request=>{
 const args=request.params.arguments||{};
 const apiUrl=String(args.apiUrl||process.env.BROWSERPILOT_API_URL||"http://localhost:4000");
 if(request.params.name==="browserpilot_health"){
  const response=await fetch(apiUrl+"/api/health");
  return {content:[{type:"text",text:JSON.stringify(await response.json())}]};
 }
 if(request.params.name==="browserpilot_create_task"){
  const response=await fetch(apiUrl+"/api/tasks",{method:"POST",headers:{"Content-Type":"application/json","x-demo-user":"mcp-demo-user"},body:JSON.stringify({instruction:args.instruction,startUrl:args.startUrl})});
  const body=await response.text();
  return {content:[{type:"text",text:body}],isError:!response.ok};
 }
 throw new Error("Unknown BrowserPilot tool");
});
await server.connect(new StdioServerTransport());
