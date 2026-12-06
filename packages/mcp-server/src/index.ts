// MCP tool contract starter. Connect these tools to an authenticated BrowserPilot API client
// before exposing the server to external agents.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
const server=new McpServer({name:"browserpilot",version:"0.1.0"});
server.tool("browserpilot_create_task","Create a supervised browser automation task",
 {instruction:z.string().min(5).max(4000),startUrl:z.string().url().optional()},
 async ({instruction,startUrl})=>({content:[{type:"text",text:JSON.stringify({status:"not_connected",instruction,startUrl,detail:"Configure authenticated BrowserPilot API client before enabling remote execution."})}]}));
server.tool("browserpilot_task_status","Get a browser task status",{taskId:z.string()},
 async ({taskId})=>({content:[{type:"text",text:JSON.stringify({taskId,status:"API client not configured"})}]}));
const transport=new StdioServerTransport();
server.connect(transport);
