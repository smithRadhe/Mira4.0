 "use client";
import { useEffect, useMemo, useState } from "react";
import { initialChats, type Chat, type ChatMessage } from "@/lib/demo";
import { Search, MessageCircle, CircleDot, Phone, MoreVertical, Paperclip, Smile, Mic, Send, Video, ArrowLeft, UserRound, Sparkles, X, Image, FileText, Link2, Heart, Check, CheckCheck, Clock3, Plus, Download, WifiOff, ShieldCheck, ChevronLeft, ChevronRight, Eye, Play, Pause } from "lucide-react";
import { savePendingMessage, listPendingMessages, markMessageSent } from "@/lib/offline";

function StatusIcon({ status }: {status?:ChatMessage["status"]}) {
 if(status==="pending") return <Clock3 size={12}/>;
 if(status==="sent") return <Check size={13}/>;
 return <CheckCheck size={13} color={status==="read"?"#63c8ff":"#8bb5a5"}/>;
}
export default function Messenger() {
 const [chats,setChats]=useState<Chat[]>(initialChats);
 const [active,setActive]=useState("mira");
 const [tab,setTab]=useState<"Chats"|"Status"|"Calls">("Chats");
 const [query,setQuery]=useState("");
 const [draft,setDraft]=useState("");
 const [panel,setPanel]=useState(false);
 const [reply,setReply]=useState<string|null>(null);
 const [mobileChat,setMobileChat]=useState(false);
 const [loading,setLoading]=useState(false);
 const [online,setOnline]=useState(true);
 const [installPrompt,setInstallPrompt]=useState<any>(null);
 const [story,setStory]=useState<number|null>(null);
 const [storyPaused,setStoryPaused]=useState(false);
 const [infoTab,setInfoTab]=useState<"Media"|"Docs"|"Links">("Media");
 const [showInfo,setShowInfo]=useState(false);
 useMemo(()=>undefined,[]);
 useEffect(()=> {
  const sync=()=>setOnline(navigator.onLine);
  window.addEventListener("online",sync); window.addEventListener("offline",sync); sync();
  const install=(e:Event)=>{e.preventDefault();setInstallPrompt(e);};
  window.addEventListener("beforeinstallprompt",install);
  return ()=>{window.removeEventListener("online",sync);window.removeEventListener("offline",sync);window.removeEventListener("beforeinstallprompt",install);};
 },[]);
 useEffect(()=> {
  if(story===null || storyPaused) return;
  const timer=window.setTimeout(()=>setStory(v=>v===null?null:(v+1)%4),5000);
  return ()=>window.clearTimeout(timer);
 },[story,storyPaused]);
 const current=chats.find(c=>c.id===active)!;
 const filtered=useMemo(()=>chats.filter(c=>c.name.toLowerCase().includes(query.toLowerCase())),[chats,query]);
 async function send() {
  if(!draft.trim()) return;
  const id=crypto.randomUUID();
  const message:ChatMessage={id,text:draft.trim(),mine:true,time:new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}),status:online?"sent":"pending",reply:reply||undefined};
  try { await savePendingMessage({id,conversationId:active,text:message.text,createdAt:Date.now(),status:"pending"}); } catch {}
  setChats(prev=>prev.map(c=>c.id===active?{...c,messages:[...c.messages,message],preview:message.text,time:"now"}:c));
  setDraft("");setReply(null);
  if(online) { try { await markMessageSent(id); } catch {} }
 }
 async function askCompanion() {
  if(!draft.trim()||current.kind!=="ai") {send();return;}
  const text=draft.trim(); const localId=crypto.randomUUID(); const outgoing:ChatMessage={id:localId,text,mine:true,time:new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}),status:online?"sent":"pending"};
  try { await savePendingMessage({id:localId,conversationId:active,text,createdAt:Date.now(),status:"pending"}); } catch {}
  if(!online) { setChats(prev=>prev.map(c=>c.id===active?{...c,messages:[...c.messages,outgoing],preview:text}:c));setDraft("");return; }
  setChats(prev=>prev.map(c=>c.id===active?{...c,messages:[...c.messages,outgoing],preview:text}:c));setDraft("");setLoading(true);
  try {
   const res=await fetch("/api/companion/respond",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({characterId:current.id,message:text,recentMessages:current.messages.slice(-12).map(m=>({role:m.mine?"user":"assistant",content:m.text}))})});
   const data=await res.json();
   const answer=data.reply||data.error||"I’m here. Tell me a little more.";
   const incoming:ChatMessage={id:crypto.randomUUID(),text:answer,mine:false,time:new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})};
   setChats(prev=>prev.map(c=>c.id===active?{...c,messages:[...c.messages,incoming],preview:answer}:c));
  } catch { setChats(prev=>prev.map(c=>c.id===active?{...c,messages:[...c.messages,{id:crypto.randomUUID(),text:"I couldn't reach the AI service just now. Your message is still here—please try again.",mine:false,time:"now"}]}:c)); }
  finally {setLoading(false);}
 }
 return <div className={`app-shell`}><div className={`messenger ${mobileChat?"":"show-list"}`}>
  <aside className="sidebar">
   <div className="brand"><div className="brand-mark"><div className="logo"><MessageCircle size={19}/></div><span>mira<span style={{color:"#20c997"}}>.</span></span></div><div style={{display:"flex",gap:4}}><button className="icon-btn" title="New chat"><Plus size={18}/></button>{installPrompt&&<button className="icon-btn" title="Install Mira" onClick={async()=>{await installPrompt.prompt();setInstallPrompt(null)}}><Download size={17}/></button>}<button className="icon-btn" onClick={()=>setPanel(true)} title="Settings"><MoreVertical size={18}/></button></div></div>
   <div className="tabs">{(["Chats","Status","Calls"] as const).map(t=><button key={t} className={tab===t?"active":""} onClick={()=>setTab(t)}>{t}</button>)}</div>
   <div className="search"><Search size={16}/><input placeholder={tab==="Chats"?"Search conversations":"Search"} value={query} onChange={e=>setQuery(e.target.value)}/></div>
   {tab==="Chats"?<>
    <div className="story-strip">
     {[["Your status","＋",false],["Mira","M",false],["Alex","A",false],["Sana","S",true],["Noah","N",true]].map(([name,initial,seen])=><div className="story" key={name as string} onClick={()=>setStory(name==="Your status"?0:1)}><div className={`story-ring ${seen?"seen":""}`}><div className="avatar">{initial}</div></div>{name}</div>)}
    </div>
    <div className="section-label">Messages · {chats.length}</div>
    <div className="chat-list">{filtered.map(c=><div key={c.id} className={`chat-row ${active===c.id?"selected":""}`} onClick={()=>{setActive(c.id);setMobileChat(true)}}><div className="chat-avatar" style={{background:c.color}}>{c.initials}{c.online&&<span className="online-dot"/>}</div><div className="chat-meta"><div className="chat-top"><span className="chat-name">{c.name}{c.kind==="ai"?" ✦":""}</span><span className="chat-time">{c.time}</span></div><div className="chat-bottom"><span className="chat-preview">{c.preview}</span>{c.unread>0&&<span className="unread">{c.unread}</span>}</div></div></div>)}</div>
   </>:<><div className="section-label">{tab==="Status"?"Recent updates":"Recent calls"}</div><div className="chat-list">{(tab==="Status"?["Mira · 12 min ago","Alex Morgan · 1 hour ago","Sana · Yesterday"]:["Alex Morgan · Incoming","Sana · Outgoing","Noah · Missed call"]).map(x=><div className="chat-row" key={x}><div className="chat-avatar"><CircleDot size={18}/></div><div className="chat-meta"><div className="chat-name">{x}</div><div className="chat-preview">{tab==="Status"?"Tap to view update":"Voice call"}</div></div></div>)}</div></>}
   <div className="mobile-tabs"><button className={tab==="Chats"?"active":""} onClick={()=>setTab("Chats")}><MessageCircle size={18}/>Chats</button><button className={tab==="Status"?"active":""} onClick={()=>setTab("Status")}><CircleDot size={18}/>Status</button><button className={tab==="Calls"?"active":""} onClick={()=>setTab("Calls")}><Phone size={18}/>Calls</button></div>
  </aside>
  <main className="main">
   <header className="chat-header"><div className="header-person"><button className="icon-btn mobile-back" onClick={()=>setMobileChat(false)} aria-label="Back to chats"><ArrowLeft/></button><div className="chat-avatar" style={{background:current.color,width:42,height:42,flexBasis:42}}>{current.initials}{current.online&&<span className="online-dot"/>}</div><div><div className="header-title">{current.name}{current.kind==="ai"?" ✦":""}</div><div className="header-sub">{current.kind==="ai"?"Your AI companion · "+(loading?"thinking…":"Usually replies instantly"):current.online?"online":"last seen recently"}</div></div></div><div className="header-actions"><button className="icon-btn hide-mobile"><Video size={18}/></button><button className="icon-btn hide-mobile"><Phone size={17}/></button><button className="icon-btn" onClick={()=>{setPanel(true);setShowInfo(true)}}><UserRound size={18}/></button><button className="icon-btn"><Search size={18}/></button></div></header>
   <div className="chat-body"><div className="day-chip">TODAY</div>{current.messages.map(m=><div key={m.id} className={`message ${m.mine?"mine":"theirs"}`} onDoubleClick={()=>setReply(m.text)}><p>{m.reply&&<span style={{display:"block",borderLeft:"2px solid #20c997",paddingLeft:8,marginBottom:7,color:"#a7c5b8",fontSize:11}}>↳ {m.reply}</span>}{m.text}</p><div className="message-foot"><span>{m.time}</span>{m.mine&&<StatusIcon status={m.status}/>}</div></div>)}{loading&&<div className="message theirs"><p style={{color:"#91b5a5"}}>Mira is thinking<span className="animate-pulse"> ···</span></p></div>}</div>
   <div className="composer-wrap">{reply&&<div className="reply-preview"><span>Replying to: {reply.slice(0,80)}</span><button className="icon-btn" onClick={()=>setReply(null)}><X size={14}/></button></div>}<div className="composer"><button className="icon-btn"><Smile size={20}/></button><button className="icon-btn hide-mobile"><Paperclip size={19}/></button><input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();askCompanion()}}} placeholder="Type a message…" /><button className="icon-btn hide-mobile" title="Voice note"><Mic size={19}/></button><button className="send-btn" onClick={askCompanion} disabled={loading}><Send size={18}/></button></div></div>
  </main>
 </div>
 {panel&&<><div className="panel-backdrop" onClick={()=>setPanel(false)}/><aside className="companion-panel"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><b style={{fontSize:14}}>Companion profile</b><button className="icon-btn" onClick={()=>setPanel(false)}><X size={18}/></button></div><div className="panel-avatar">M</div><div style={{textAlign:"center"}}><div style={{fontWeight:750,fontSize:18}}>Mira</div><div style={{fontSize:11,color:"#8ba99d",marginTop:4}}>Your thoughtful companion</div></div><div style={{marginTop:25,borderTop:"1px solid #29483b",paddingTop:17}}><div style={{fontSize:11,color:"#91b1a2",fontWeight:700,letterSpacing:1}}>CURRENT MOOD</div><p style={{fontSize:13,margin:"8px 0",color:"#d5e9df"}}>Warm · Curious · Relaxed</p>{[["Affection",76],["Trust",84],["Energy",62],["Imagination",91]].map(([label,value])=><div className="metric" key={label as string}><div className="metric-line"><span>{label}</span><span>{value}%</span></div><div className="metric-bar"><span style={{width:`${value}%`}}/></div></div>)}</div><div style={{borderTop:"1px solid #29483b",paddingTop:16,marginTop:22}}><div style={{fontSize:11,color:"#91b1a2",fontWeight:700,letterSpacing:1}}>MEMORY & NOTES</div><p style={{fontSize:12,color:"#a8beb4",lineHeight:1.6}}>A private mind map and shared notes will live here. You control what is remembered and can edit or delete it at any time.</p><button style={{width:"100%",padding:11,borderRadius:10,border:"1px solid #356451",background:"#17392d",color:"#dfffee",fontSize:12,cursor:"pointer"}}><Sparkles size={14} style={{display:"inline",verticalAlign:"middle",marginRight:6}}/>Open mind map</button></div><div style={{marginTop:20,fontSize:10,color:"#6f8e81"}}>Demo mood values · not a psychological assessment</div></aside></>}
 </div>
 {story!==null&&<div style={{position:"fixed",inset:0,zIndex:20,background:"#020806",display:"flex",alignItems:"center",justifyContent:"center"}} onTouchStart={()=>{}}><div style={{position:"absolute",top:18,left:18,right:18,display:"flex",gap:5}}>{[0,1,2,3].map((n)=><div key={n} style={{height:3,flex:1,borderRadius:5,background:n<=story?"#20c997":"#42554d"}}/>)}</div><button className="icon-btn" style={{position:"absolute",top:28,right:18,color:"white"}} onClick={()=>setStory(null)}><X/></button><div style={{width:"min(420px,100vw)",height:"min(760px,100dvh)",display:"grid",placeItems:"center",background:["linear-gradient(150deg,#1d4c3d,#0a1512)","linear-gradient(150deg,#3c526e,#101d2a)","linear-gradient(150deg,#735043,#241914)","linear-gradient(150deg,#514477,#171225)"][story],borderRadius:18,padding:30,textAlign:"center",touchAction:"pan-y"}} onClick={()=>setStory(v=>v===null?null:(v+1)%4)} onPointerDown={()=>setStoryPaused(true)} onPointerUp={()=>setStoryPaused(false)} onPointerCancel={()=>setStoryPaused(false)} onContextMenu={e=>e.preventDefault()}><div><div style={{fontSize:56,marginBottom:16}}>{["🌅","🌊","☕","✨"][story]}</div><div style={{fontSize:20,fontWeight:700}}>{["A little morning calm","Somewhere by the sea","Coffee break thoughts","Make room for wonder"][story]}</div><div style={{fontSize:12,color:"#c2d7cd",marginTop:12}}>Mira · Today</div></div></div><div style={{position:"absolute",bottom:28,display:"flex",gap:20,alignItems:"center",color:"#d8e9e1"}}><button className="icon-btn" onClick={e=>{e.stopPropagation();setStoryPaused(v=>!v)}}>{storyPaused?<Play/>:<Pause/>}</button><span style={{fontSize:11}}>Tap story to skip · Hold to pause</span><button className="icon-btn" onClick={()=>setStory(v=>v===null?null:(v+1)%4)}><ChevronRight/></button></div></div>}
 {showInfo&&<><div className="panel-backdrop" onClick={()=>setShowInfo(false)}/><aside className="companion-panel" style={{width:"min(360px,calc(100vw - 20px))"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><b style={{fontSize:14}}>Contact info</b><button className="icon-btn" onClick={()=>setShowInfo(false)}><X size={18}/></button></div><div className="panel-avatar">{current.initials}</div><div style={{textAlign:"center"}}><div style={{fontWeight:750,fontSize:18}}>{current.name}</div><div style={{fontSize:11,color:"#8ba99d",marginTop:4}}>{current.kind==="ai"?"AI companion":"Mira contact"}</div></div><div style={{display:"flex",gap:4,marginTop:24,background:"#07130f",padding:4,borderRadius:10}}>{(["Media","Docs","Links"] as const).map(t=><button key={t} onClick={()=>setInfoTab(t)} style={{flex:1,padding:9,border:0,borderRadius:8,background:infoTab===t?"#1b4938":"transparent",color:infoTab===t?"#e4fff3":"#89a499",fontSize:11}}>{t}</button>)}</div>{infoTab==="Media"?<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:5,marginTop:14}}>{["🌄","🌿","🌊","☕","🌙","✨"].map((v,i)=><div key={i} style={{aspectRatio:"1",borderRadius:8,display:"grid",placeItems:"center",fontSize:25,background:"#1b392e"}}>{v}</div>)}</div>:infoTab==="Docs"?<div style={{marginTop:14,color:"#a9c0b5",fontSize:12}}><div style={{padding:12,borderBottom:"1px solid #29483b"}}><FileText size={16} style={{display:"inline",marginRight:8}}/>No shared documents yet</div></div>:<div style={{marginTop:14,color:"#a9c0b5",fontSize:12}}><div style={{padding:12,borderBottom:"1px solid #29483b"}}><Link2 size={16} style={{display:"inline",marginRight:8}}/>No shared links yet</div></div>}<div style={{marginTop:18,color:"#78968a",fontSize:10}}>Items shown here are demo placeholders. Production gallery will read from local media indexes.</div></aside></>}
 </div>;
}
