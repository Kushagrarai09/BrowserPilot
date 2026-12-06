"use client";
import { useEffect,useState } from "react";
type Task={id:string;instruction:string;status:string;createdAt:string};
const API=process.env.NEXT_PUBLIC_API_URL||"http://localhost:4000";
export default function Home(){
 const [instruction,setInstruction]=useState("Open my demo CRM and extract the pending orders.");
 const [startUrl,setStartUrl]=useState("http://localhost:3000/demo");
 const [tasks,setTasks]=useState<Task[]>([]);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 async function refresh(){
  try{const r=await fetch(API+"/api/tasks",{headers:{"x-demo-user":"local-demo-user"},cache:"no-store"});if(r.ok)setTasks(await r.json());}
  catch{setError("API unavailable. Start the API service and refresh.");}
 }
 useEffect(()=>{refresh();const t=setInterval(refresh,5000);return()=>clearInterval(t);},[]);
 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setError("");
  try{const r=await fetch(API+"/api/tasks",{method:"POST",headers:{"Content-Type":"application/json","x-demo-user":"local-demo-user"},body:JSON.stringify({instruction,startUrl})});if(!r.ok)throw new Error(await r.text());await refresh();}
  catch(err){setError(err instanceof Error?err.message:"Unable to create task");}
  finally{setBusy(false);}
 }
 const count=(s:string)=>tasks.filter(t=>t.status===s).length;
 return <div className="shell">
  <aside className="sidebar"><div className="brand">◈ BrowserPilot</div><p className="muted small">AUTONOMOUS WORKSPACE</p><nav className="nav"><a href="/">Overview</a><a href="/demo">Demo CRM</a><a href="#tasks">Executions</a><a href="#approvals">Approvals</a><a href="#settings">Settings</a></nav><div style={{marginTop:60}} className="small muted">Local development · Demo identity</div></aside>
  <main className="main"><div className="top"><div><div className="eyebrow">Control plane</div><h1 className="title">Automation overview</h1><div className="muted">Plan, run and inspect browser tasks from one workspace.</div></div><span className="status">● System workspace</span></div>
   <section className="grid"><div className="panel"><div className="muted small">Total tasks</div><div className="metric">{tasks.length}</div></div><div className="panel"><div className="muted small">Completed</div><div className="metric">{count("COMPLETED")}</div></div><div className="panel"><div className="muted small">Running</div><div className="metric">{count("RUNNING")}</div></div><div className="panel"><div className="muted small">Failed</div><div className="metric">{count("FAILED")}</div></div></section>
   <section className="panel"><div className="eyebrow">New execution</div><h2 style={{margin:"8px 0"}}>What should BrowserPilot do?</h2><form className="composer" onSubmit={submit}><textarea value={instruction} onChange={e=>setInstruction(e.target.value)} minLength={5} maxLength={4000} required/><label className="small muted">Starting URL</label><input type="url" value={startUrl} onChange={e=>setStartUrl(e.target.value)}/><div><button className="button" disabled={busy}>{busy?"Queueing…":"Create execution →"}</button></div></form>{error&&<p className="small" style={{color:"#ff9a9a"}}>{error}</p>}</section>
   <section className="two" id="tasks"><div className="panel"><div className="top"><h2 style={{margin:0}}>Recent executions</h2><span className="small muted">Auto-refreshes every 5s</span></div>{tasks.length?tasks.map(t=><div className="task" key={t.id}><div><strong>{t.instruction}</strong><div className="small muted">{new Date(t.createdAt).toLocaleString()}</div></div><span className="status">{t.status}</span></div>):<p className="muted">No tasks yet. Create your first execution above.</p>}</div><div className="panel"><div className="eyebrow">Platform modules</div><h3>Connected foundations</h3><p className="small muted">Task planning · Browser worker · Queueing · Data model · Approval records · Execution logs · Workflow API · MCP starter</p><a className="button" href="/demo">Open demo CRM</a></div></section>
  </main>
 </div>
}
