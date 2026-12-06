import "dotenv/config";
import express from "express";
import cors from "cors";
import { z } from "zod";
import { prisma } from "./db";
import { taskQueue } from "./queue";
import { publish, taskEvents } from "./events";
import { validateTargetUrl } from "./security";
const app = express();
app.use(cors({ origin: process.env.WEB_ORIGIN || "http://localhost:3000" }));
app.use(express.json({ limit:"1mb" }));
// Demo identity middleware. Replace with verified JWT/session auth before multi-user deployment.
app.use((req:any,_res,next)=>{ req.userId = req.header("x-demo-user") || "local-demo-user"; next(); });
app.get("/api/health", async (_req,res)=>res.json({ok:true, service:"browserpilot-api"}));
app.post("/api/tasks", async (req:any,res)=>{
  const body = z.object({instruction:z.string().min(5).max(4000), startUrl:z.string().url().optional()}).parse(req.body);
  if(body.startUrl) validateTargetUrl(body.startUrl);
  await prisma.user.upsert({
    where:{id:req.userId},
    update:{},
    create:{id:req.userId,email:"local-demo@example.local",passwordHash:"local-demo-disabled"}
  });
  const task = await prisma.task.create({data:{userId:req.userId,instruction:body.instruction}});
  await taskQueue.add("execute", {taskId:task.id, userId:req.userId, startUrl:body.startUrl}, { attempts:2, backoff:{type:"exponential",delay:1500}, removeOnComplete:100, removeOnFail:200 });
  publish(task.id,"task.queued",{taskId:task.id});
  res.status(202).json(task);
});
app.get("/api/tasks", async (req:any,res)=>{
  const tasks = await prisma.task.findMany({where:{userId:req.userId},orderBy:{createdAt:"desc"},take:50});
  res.json(tasks);
});
app.get("/api/tasks/:id", async (req:any,res)=>{
  const task = await prisma.task.findFirst({where:{id:req.params.id,userId:req.userId},include:{steps:true,approvals:true,logs:{orderBy:{createdAt:"asc"}}}});
  if(!task) return res.status(404).json({error:"Task not found"});
  res.json(task);
});
app.get("/api/tasks/:id/events", async (req:any,res)=>{
  const task = await prisma.task.findFirst({where:{id:req.params.id,userId:req.userId},select:{id:true}});
  if(!task) return res.sendStatus(404);
  res.setHeader("Content-Type","text/event-stream"); res.setHeader("Cache-Control","no-cache"); res.setHeader("Connection","keep-alive"); res.flushHeaders?.();
  const listener=(payload:any)=>res.write(`data: ${JSON.stringify(payload)}\n\n`);
  taskEvents.on(task.id,listener);
  const keep=setInterval(()=>res.write(": keep-alive\n\n"),15000);
  req.on("close",()=>{clearInterval(keep);taskEvents.off(task.id,listener);});
});
app.post("/api/tasks/:id/cancel", async (req:any,res)=>{
  const task=await prisma.task.findFirst({where:{id:req.params.id,userId:req.userId}});
  if(!task) return res.sendStatus(404);
  await prisma.task.update({where:{id:task.id},data:{status:"CANCELLED"}});
  publish(task.id,"task.cancelled",{});
  res.json({ok:true});
});
app.get("/api/approvals", async (req:any,res)=>{
  const approvals=await prisma.approval.findMany({
    where:{task:{userId:req.userId}},include:{task:true},orderBy:{createdAt:"desc"},take:100
  });
  res.json(approvals);
});
app.post("/api/approvals/:id/decision", async (req:any,res)=>{
  const body=z.object({decision:z.enum(["APPROVED","REJECTED"])}).parse(req.body);
  const approval=await prisma.approval.findUnique({where:{id:req.params.id},include:{task:true}});
  if(!approval || approval.task.userId!==req.userId) return res.sendStatus(404);
  if(approval.status!=="PENDING") return res.status(409).json({error:"Approval already decided"});
  const updated=await prisma.approval.update({where:{id:approval.id},data:{status:body.decision,decidedAt:new Date(),decidedBy:req.userId}});
  publish(approval.taskId,"approval.decided",updated);
  res.json(updated);
});
app.get("/api/analytics", async (req:any,res)=>{
  const [total,completed,failed,running]=await Promise.all([
    prisma.task.count({where:{userId:req.userId}}),prisma.task.count({where:{userId:req.userId,status:"COMPLETED"}}),
    prisma.task.count({where:{userId:req.userId,status:"FAILED"}}),prisma.task.count({where:{userId:req.userId,status:"RUNNING"}})
  ]);
  res.json({total,completed,failed,running,successRate:total?Math.round(completed/total*100):0});
});
app.get("/api/workflows", async(req:any,res)=>res.json(await prisma.workflow.findMany({where:{userId:req.userId},orderBy:{updatedAt:"desc"}})));
app.post("/api/workflows", async(req:any,res)=>{
  const body=z.object({name:z.string().min(2),description:z.string().optional(),instructionTemplate:z.string().min(5)}).parse(req.body);
  res.status(201).json(await prisma.workflow.create({data:{...body,userId:req.userId}}));
});
app.get("/api/sessions", async(req:any,res)=>res.json(await prisma.browserSession.findMany({where:{userId:req.userId},orderBy:{createdAt:"desc"},take:50})));
app.listen(Number(process.env.PORT||4000),()=>console.log("BrowserPilot API listening on",process.env.PORT||4000));
