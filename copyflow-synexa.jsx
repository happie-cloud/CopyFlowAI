import { useState } from "react";

const WEBHOOK = "https://hook.eu1.make.com/gdyryye8yd5dbxftbvuxken4ojxd8tks";
const API = "https://api.anthropic.com/v1/messages";
const MDL = "claude-sonnet-4-20250514";

const TYPES = [
  {id:"email",  icon:"📧", label:"Email Sequence",    desc:"Sales & nurture flows"},
  {id:"ad",     icon:"🎯", label:"Ad Copy",           desc:"FB, IG, Google, TikTok"},
  {id:"headline",icon:"✦", label:"Headlines & Hooks", desc:"Scroll-stopping openers"},
  {id:"bio",    icon:"👤", label:"Bio & About",       desc:"Profile & page copy"},
  {id:"offer",  icon:"💰", label:"Offer & Sales Page",desc:"High-ticket conversions"},
  {id:"social", icon:"📱", label:"Social Caption",    desc:"Instagram, LinkedIn, X"},
  {id:"cold",   icon:"🤝", label:"Cold Outreach",     desc:"DMs, pitches & emails"},
  {id:"product",icon:"🏷", label:"Product Description",desc:"E-commerce & listings"},
];

const TONES = ["Persuasive","Professional","Conversational","Urgent","Bold","Inspiring","Witty","Empathetic"];
const FWS = [
  {id:"pas",  l:"PAS",  f:"Problem → Agitate → Solution"},
  {id:"aida", l:"AIDA", f:"Attention → Interest → Desire → Action"},
  {id:"bab",  l:"BAB",  f:"Before → After → Bridge"},
  {id:"4ps",  l:"4P's", f:"Promise → Picture → Proof → Push"},
  {id:"star", l:"STAR", f:"Situation → Task → Action → Result"},
  {id:"fab",  l:"FAB",  f:"Features → Advantages → Benefits"},
];

const NICHES = ["Content Creator","Coach / Mentor","Brand / Startup","Entrepreneur","E-commerce","Freelancer","Agency","SaaS / Tech"];

async function callAI(prompt, maxTok=1200) {
  const r = await fetch(API, {
    method:"POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({model:MDL, max_tokens:maxTok, messages:[{role:"user",content:prompt}]})
  });
  const d = await r.json();
  return d.content?.[0]?.text || "Error. Try again.";
}

export default function App() {
  const [tab,setTab]       = useState("home");
  const [menu,setMenu]     = useState(false);
  // Copy state
  const [ctype,setCtype]   = useState("social");
  const [tone,setTone]     = useState("Persuasive");
  const [fw,setFw]         = useState("pas");
  const [niche,setNiche]   = useState("Content Creator");
  const [product,setProd]  = useState("");
  const [audience,setAud]  = useState("");
  const [goal,setGoal]     = useState("");
  const [copy,setCopy]     = useState("");
  const [cpBusy,setCpBusy] = useState(false);
  const [cpCopied,setCpCopied] = useState(false);
  // Image state
  const [imgPrompt,setImgPrompt] = useState("");
  const [imgStyle,setImgStyle]   = useState("Photorealistic");
  const [imgUrl,setImgUrl]       = useState("");
  const [imgBusy,setImgBusy]     = useState(false);
  // Posts state
  const [postTopic,setPostTopic] = useState("");
  const [postCtx,setPostCtx]     = useState("");
  const [posts,setPosts]         = useState(null);
  const [postBusy,setPostBusy]   = useState(false);
  const [activePost,setActivePost] = useState("linkedin");
  const [postCopied,setPostCopied] = useState(false);
  // Lead
  const [lead,setLead]    = useState({name:"",email:"",biz:""});
  const [leadOK,setLeadOK]= useState(false);
  const [leadBusy,setLeadBusy] = useState(false);
  const [modal,setModal]  = useState(false);
  // History
  const [hist,setHist]    = useState([]);

  const addHist = (type,data) => setHist(p=>[{id:Date.now(),type,...data},...p.slice(0,19)]);

  // ── Copy Generation
  async function genCopy() {
    if(!product.trim()||!audience.trim()) return;
    setCpBusy(true); setCopy(""); setTab("copy");
    const T = TYPES.find(t=>t.id===ctype);
    const F = FWS.find(f=>f.id===fw);
    const prompt = `You are CopyFlow AI, a world-class conversion copywriter used by ${niche}s.\nGenerate ${T.label} using the ${F.l} framework (${F.f}).\n\nProduct/Service: ${product}\nTarget Audience: ${audience}\nGoal: ${goal||"Maximize engagement and conversions"}\nTone: ${tone}\nNiche: ${niche}\n\nWrite ONLY the copy. No labels, no preamble. Every word must earn its place. Use line breaks for scannability.`;
    const text = await callAI(prompt).catch(()=>"Connection error.");
    setCopy(text);
    addHist("Copy",{label:T.label,fw:F.l,tone,product,audience,result:text});
    setCpBusy(false);
  }

  // ── Image Generation (Pollinations.ai — free, no key)
  async function genImage() {
    if(!imgPrompt.trim()) return;
    setImgBusy(true); setImgUrl("");
    const enhanced = await callAI(`Enhance this image prompt for AI generation, add style: "${imgPrompt}" — style: ${imgStyle}. Return ONLY the enhanced prompt, max 120 words.`).catch(()=>imgPrompt);
    const seed = Math.floor(Math.random()*99999);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(enhanced)}?width=1024&height=768&seed=${seed}&nologo=true&model=flux`;
    setImgUrl(url);
    addHist("Image",{label:imgStyle,product:imgPrompt,result:url});
    setImgBusy(false);
  }

  // ── Social Posts Generation
  async function genPosts() {
    if(!postTopic.trim()) return;
    setPostBusy(true); setPosts(null);
    const prompt = `You are a viral content strategist. Generate social media posts about:\nTopic: ${postTopic}\nContext: ${postCtx||"Building in public, sharing what I've built"}\nAuthor: Happie (Sunday Oladele) — freelance copywriter, content creator, building Synexa (AI SaaS studio).\n\nGenerate ALL of the following. Respond ONLY in this exact JSON format:\n{\n"linkedin": "Full LinkedIn post (300-400 words). Start with a STRONG pattern-interrupt opening line that makes someone stop scrolling. Show their pain/weakness. Present the solution. End with converting CTA. Add 'PS: I'm Happie and I can help you build something like this — DM me BUILD'",\n"linkedin_comments": ["Pinned comment 1 (engagement question)", "Pinned comment 2 (resource or next step)"],\n"x_thread": ["Tweet 1 hook (max 140 chars — strong opener)", "Tweet 2 (problem/insight)", "Tweet 3 (solution/reveal)", "Tweet 4 (CTA — max 140 chars)"],\n"whatsapp": "WhatsApp status (280-300 words). Start with a POWERFUL opening line. Show the weak point. Solution. Strong CTA. 'PS: I'm Happie — I can help build the same for you'"\n}\nRespond with ONLY valid JSON, no markdown, no extra text.`;
    const raw = await callAI(prompt, 2000).catch(()=>"{}");
    try {
      const clean = raw.replace(/```json|```/g,"").trim();
      const data = JSON.parse(clean);
      setPosts(data);
      addHist("Posts",{label:postTopic,product:postTopic,result:JSON.stringify(data)});
    } catch { setPosts({error:"Generation failed. Try again."}); }
    setPostBusy(false);
  }

  // ── Lead Capture
  async function sendLead() {
    if(!lead.name||!lead.email||!lead.biz) return;
    setLeadBusy(true);
    try { await fetch(WEBHOOK,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...lead,source:"CopyFlow AI by Synexa",ts:new Date().toISOString()})}); } catch{}
    setLeadOK(true); setLeadBusy(false);
    setTimeout(()=>{setModal(false);setTab("copy");},1600);
  }

  const NAV = [{id:"home",i:"⚡",l:"Home"},{id:"copy",i:"✦",l:"Copy"},{id:"image",i:"◈",l:"Images"},{id:"posts",i:"◎",l:"Posts"},{id:"hist",i:"▣",l:"History"}];

  return (
    <>
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;0,9..144,600;0,9..144,700;0,9..144,800;1,9..144,300;1,9..144,500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
      *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
      :root{
        --bg:#FAFAF7;--w:#FFFFFF;--card:#F5F2EC;--b:#E7E3D8;--b2:#D5CFC2;
        --t:#1C1916;--m:#6B6560;--dim:#A09890;
        --a:#C2530C;--al:rgba(194,83,12,0.09);--ah:rgba(194,83,12,0.15);
        --blue:#1D4ED8;--green:#15803D;
        --H:'Fraunces',serif;--B:'Plus Jakarta Sans',sans-serif;
        --r:14px;--sh:0 2px 16px rgba(0,0,0,0.07);
        --shl:0 1px 6px rgba(0,0,0,0.05);
      }
      html,body{background:var(--bg);color:var(--t);font-family:var(--B);-webkit-font-smoothing:antialiased;min-height:100%}
      input,textarea,select,button{font-family:var(--B)}
      @keyframes spin{to{transform:rotate(360deg)}}
      @keyframes blink{0%,80%,100%{opacity:.15}40%{opacity:1}}
      @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
      .ani{animation:fadeIn .3s ease both}
      .dots span{display:inline-block;width:5px;height:5px;border-radius:50%;background:var(--a);animation:blink 1.2s infinite;margin:0 2px}
      .dots span:nth-child(2){animation-delay:.2s}.dots span:nth-child(3){animation-delay:.4s}
    `}</style>

    <div style={{minHeight:"100vh",background:"var(--bg)"}}>

      {/* ── NAV ── */}
      <header style={{position:"sticky",top:0,zIndex:100,height:64,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 28px",background:"rgba(250,250,247,0.95)",backdropFilter:"blur(20px)",borderBottom:"1px solid var(--b)",boxShadow:"var(--shl)"}}>
        <div style={{display:"flex",alignItems:"center",gap:11}}>
          <div style={{width:36,height:36,borderRadius:10,background:"var(--a)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,boxShadow:"0 3px 10px rgba(194,83,12,0.4)"}}>⚡</div>
          <div>
            <div style={{fontFamily:"var(--H)",fontSize:16,fontWeight:700,letterSpacing:"-0.3px"}}><span style={{color:"var(--a)"}}>CopyFlow</span> AI</div>
            <div style={{fontSize:9,letterSpacing:"2.5px",textTransform:"uppercase",color:"var(--a)",fontWeight:600}}>by Synexa</div>
          </div>
        </div>
        <nav style={{display:"flex",gap:2}}>
          {NAV.map(n=><button key={n.id} onClick={()=>setTab(n.id)} style={{display:"flex",alignItems:"center",gap:6,padding:"7px 13px",borderRadius:9,border:"none",background:tab===n.id?"var(--al)":"none",color:tab===n.id?"var(--a)":n.id==="home"?"var(--m)":"var(--m)",fontSize:12.5,fontWeight:tab===n.id?700:500,cursor:"pointer",transition:"all .18s"}}>
            <span style={{fontSize:13,opacity:0.85}}>{n.i}</span>{n.l}
          </button>)}
        </nav>
        <button onClick={()=>setModal(true)} style={{padding:"8px 18px",borderRadius:9,background:"var(--a)",color:"#fff",border:"none",fontSize:12.5,fontWeight:700,cursor:"pointer",boxShadow:"0 2px 10px rgba(194,83,12,0.3)"}}>
          Get Free Access
        </button>
      </header>

      {/* ── LEAD MODAL ── */}
      {modal&&<div style={{position:"fixed",inset:0,background:"rgba(28,25,22,0.6)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20,backdropFilter:"blur(4px)"}} onClick={()=>setModal(false)}>
        <div style={{background:"var(--w)",borderRadius:20,padding:"38px 34px",maxWidth:440,width:"100%",boxShadow:"0 28px 60px rgba(0,0,0,0.2)"}} onClick={e=>e.stopPropagation()}>
          {leadOK?<div style={{textAlign:"center",padding:"24px 0"}}>
            <div style={{fontSize:48,marginBottom:12}}>✅</div>
            <div style={{fontFamily:"var(--H)",fontSize:22,fontWeight:700,marginBottom:8}}>You're in!</div>
            <div style={{fontSize:14,color:"var(--m)"}}>Access unlocked. Opening the generator...</div>
          </div>:<>
            <div style={{fontFamily:"var(--H)",fontSize:24,fontWeight:700,marginBottom:6}}>Unlock Free Access</div>
            <div style={{fontSize:13.5,color:"var(--m)",lineHeight:1.75,marginBottom:26}}>Join content creators, coaches, and brands using CopyFlow AI to write better copy, faster.</div>
            {[["Full Name","name","e.g. Amara Johnson","text"],["Email Address","email","you@email.com","email"],["Your Niche / Business","biz","e.g. Coach, Creator, E-commerce","text"]].map(([lbl,k,ph,tp])=><div key={k} style={{marginBottom:14}}>
              <label style={{display:"block",fontSize:10,letterSpacing:"2px",textTransform:"uppercase",color:"var(--m)",fontWeight:700,marginBottom:7}}>{lbl}</label>
              <input type={tp} placeholder={ph} value={lead[k]} onChange={e=>setLead({...lead,[k]:e.target.value})} style={{width:"100%",padding:"12px 14px",background:"var(--bg)",border:"1.5px solid var(--b)",borderRadius:10,color:"var(--t)",fontSize:14,outline:"none"}}/>
            </div>)}
            <button disabled={leadBusy||!lead.name||!lead.email||!lead.biz} onClick={sendLead} style={{width:"100%",padding:14,borderRadius:11,border:"none",background:"var(--a)",color:"#fff",fontFamily:"var(--H)",fontWeight:700,fontSize:15,cursor:"pointer",marginTop:4,opacity:(!lead.name||!lead.email||!lead.biz||leadBusy)?.55:1}}>
              {leadBusy?"Unlocking...":"⚡ Unlock Free Access"}
            </button>
            <div style={{textAlign:"center",marginTop:14,fontSize:13,color:"var(--dim)",cursor:"pointer"}} onClick={()=>{setModal(false);setTab("copy");}}>Skip for now →</div>
          </>}
        </div>
      </div>}

      <div style={{padding:"0 28px 60px",maxWidth:1140,margin:"0 auto",width:"100%"}}>

        {/* ── HOME ── */}
        {tab==="home"&&<div className="ani" style={{paddingTop:60,textAlign:"center",display:"flex",flexDirection:"column",alignItems:"center"}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:7,background:"var(--al)",border:"1px solid rgba(194,83,12,0.2)",borderRadius:100,padding:"5px 16px",fontSize:11.5,color:"var(--a)",fontWeight:700,marginBottom:28,letterSpacing:"0.3px"}}>
            ⚡ AI Copy · Images · Content Posts
          </div>
          <h1 style={{fontFamily:"var(--H)",fontSize:"clamp(36px,6vw,68px)",fontWeight:700,lineHeight:1.06,letterSpacing:"-2px",marginBottom:20,maxWidth:760}}>
            The AI toolkit for<br/><em style={{fontStyle:"italic",color:"var(--a)"}}>creators who convert.</em>
          </h1>
          <p style={{color:"var(--m)",fontSize:17,lineHeight:1.85,maxWidth:520,marginBottom:40}}>
            CopyFlow AI by Synexa writes your copy, generates your visuals, and crafts your social posts — so you can focus on growing, not grinding.
          </p>
          <div style={{display:"flex",gap:14,flexWrap:"wrap",justifyContent:"center",marginBottom:56}}>
            <button onClick={()=>setModal(true)} style={{padding:"14px 32px",borderRadius:12,background:"var(--a)",color:"#fff",fontFamily:"var(--H)",fontWeight:700,fontSize:16,border:"none",cursor:"pointer",boxShadow:"0 6px 24px rgba(194,83,12,0.35)"}}>
              🚀 Start Free — No Card
            </button>
            <button onClick={()=>setTab("copy")} style={{padding:"14px 32px",borderRadius:12,border:"1.5px solid var(--b2)",background:"var(--w)",color:"var(--t)",fontFamily:"var(--H)",fontWeight:600,fontSize:16,cursor:"pointer"}}>
              Try it now →
            </button>
          </div>
          <div style={{display:"flex",gap:24,flexWrap:"wrap",justifyContent:"center",marginBottom:60}}>
            {["Real Claude AI","8 Copy Formats","AI Image Gen","Post Generator","6 Frameworks"].map(p=><div key={p} style={{display:"flex",alignItems:"center",gap:7,fontSize:13,color:"var(--m)"}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:"#15803D"}}/>
              {p}
            </div>)}
          </div>
          {/* Feature cards */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:16,width:"100%",maxWidth:900}}>
            {[
              {icon:"✦",title:"Copy that converts",desc:"8 copy types, 6 frameworks, 8 tones. Built for every niche from coaches to e-commerce.",col:"#C2530C"},
              {icon:"◈",title:"AI Image Generation",desc:"Describe your vision, get a polished visual in seconds. Powered by Flux — no credits needed.",col:"#1D4ED8"},
              {icon:"◎",title:"Social Post Studio",desc:"One topic → LinkedIn post, X thread, and WhatsApp status. All optimised to stop the scroll.",col:"#15803D"},
            ].map(f=><div key={f.title} style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:18,padding:28,textAlign:"left",boxShadow:"var(--shl)",transition:"all .2s"}}>
              <div style={{width:44,height:44,borderRadius:12,background:`${f.col}15`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,color:f.col,marginBottom:16,fontWeight:700}}>{f.icon}</div>
              <div style={{fontFamily:"var(--H)",fontSize:17,fontWeight:600,marginBottom:8}}>{f.title}</div>
              <div style={{fontSize:13,color:"var(--m)",lineHeight:1.75}}>{f.desc}</div>
            </div>)}
          </div>
          {/* Who it's for */}
          <div style={{marginTop:56,background:"var(--w)",border:"1px solid var(--b)",borderRadius:20,padding:"32px 36px",width:"100%",maxWidth:900,textAlign:"left"}}>
            <div style={{fontSize:10,letterSpacing:"3px",textTransform:"uppercase",color:"var(--a)",fontWeight:700,marginBottom:12}}>Built for every creator</div>
            <div style={{fontFamily:"var(--H)",fontSize:22,fontWeight:700,marginBottom:16}}>Whether you write daily or never know what to post — CopyFlow AI has you covered.</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {["Content Creator","Brand Owner","Life Coach","Startup Founder","Entrepreneur","E-commerce","Freelancer","Marketing Agency","Course Creator","Real Estate Agent"].map(n=><span key={n} style={{fontSize:12.5,padding:"5px 13px",borderRadius:100,border:"1px solid var(--b)",background:"var(--card)",color:"var(--m)",fontWeight:500}}>{n}</span>)}
            </div>
          </div>
        </div>}

        {/* ── COPY GENERATOR ── */}
        {tab==="copy"&&<div className="ani" style={{paddingTop:40}}>
          <div style={{fontSize:10,letterSpacing:"3px",textTransform:"uppercase",color:"var(--a)",fontWeight:700,marginBottom:10}}>AI Copy Studio</div>
          <h2 style={{fontFamily:"var(--H)",fontSize:"clamp(26px,4vw,38px)",fontWeight:700,letterSpacing:"-1px",marginBottom:6}}>Write copy that converts.</h2>
          <p style={{color:"var(--m)",fontSize:14.5,marginBottom:32}}>Pick a format, set your tone, describe your offer — get ready-to-use copy in seconds.</p>

          <div style={{display:"grid",gridTemplateColumns:"300px 1fr",gap:20,alignItems:"start"}}>
            {/* Settings */}
            <div style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:var_r,padding:22,boxShadow:"var(--sh)",position:"sticky",top:84}}>
              <div style={{fontSize:10,letterSpacing:"2px",textTransform:"uppercase",color:"var(--m)",fontWeight:700,marginBottom:14}}>⚙ Settings</div>

              <div style={{fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:"var(--dim)",fontWeight:700,marginBottom:8}}>Niche</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:18}}>
                {NICHES.map(n=><button key={n} onClick={()=>setNiche(n)} style={{padding:"4px 10px",borderRadius:100,border:`1px solid ${niche===n?"var(--a)":"var(--b)"}`,background:niche===n?"var(--al)":"var(--bg)",color:niche===n?"var(--a)":"var(--m)",fontSize:11,fontWeight:niche===n?700:400,cursor:"pointer"}}>{n}</button>)}
              </div>

              <div style={{fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:"var(--dim)",fontWeight:700,marginBottom:8}}>Copy Type</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:18}}>
                {TYPES.map(t=><div key={t.id} onClick={()=>setCtype(t.id)} style={{background:ctype===t.id?"var(--al)":"var(--bg)",border:`1.5px solid ${ctype===t.id?"var(--a)":"var(--b)"}`,borderRadius:10,padding:"9px 10px",cursor:"pointer"}}>
                  <div style={{fontSize:16,marginBottom:3}}>{t.icon}</div>
                  <div style={{fontSize:11,fontWeight:700,color:"var(--t)",marginBottom:1}}>{t.label}</div>
                  <div style={{fontSize:9.5,color:"var(--dim)"}}>{t.desc}</div>
                </div>)}
              </div>

              <div style={{fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:"var(--dim)",fontWeight:700,marginBottom:8}}>Tone</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:18}}>
                {TONES.map(t=><button key={t} onClick={()=>setTone(t)} style={{padding:"5px 11px",borderRadius:100,border:`1px solid ${tone===t?"var(--a)":"var(--b)"}`,background:tone===t?"var(--a)":"var(--bg)",color:tone===t?"#fff":"var(--m)",fontSize:11,fontWeight:tone===t?700:400,cursor:"pointer"}}>{t}</button>)}
              </div>

              <div style={{fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:"var(--dim)",fontWeight:700,marginBottom:8}}>Framework</div>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                {FWS.map(f=><div key={f.id} onClick={()=>setFw(f.id)} style={{display:"flex",alignItems:"center",gap:9,padding:"8px 10px",borderRadius:9,border:`1px solid ${fw===f.id?"var(--a)":"var(--b)"}`,background:fw===f.id?"var(--al)":"var(--bg)",cursor:"pointer"}}>
                  <span style={{fontSize:10,fontWeight:800,padding:"2px 7px",borderRadius:4,background:fw===f.id?"var(--a)":"rgba(194,83,12,0.1)",color:fw===f.id?"#fff":"var(--a)",minWidth:33,textAlign:"center"}}>{f.l}</span>
                  <span style={{fontSize:10.5,color:"var(--m)",flex:1}}>{f.f}</span>
                </div>)}
              </div>
            </div>

            {/* Brief + Result */}
            <div style={{display:"flex",flexDirection:"column",gap:16}}>
              <div style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:var_r,padding:24,boxShadow:"var(--sh)"}}>
                <div style={{fontSize:10,letterSpacing:"2px",textTransform:"uppercase",color:"var(--m)",fontWeight:700,marginBottom:16}}>✍ Brief</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:14}}>
                  {[["Product / Service *","What are you promoting?",product,setProd],["Target Audience *","Who is this for? Be specific.",audience,setAud]].map(([l,ph,v,s])=><div key={l}>
                    <label style={{display:"block",fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:"var(--dim)",fontWeight:700,marginBottom:7}}>{l}</label>
                    <textarea rows={2} placeholder={ph} value={v} onChange={e=>s(e.target.value)} style={{background:"var(--bg)",border:"1.5px solid var(--b)",borderRadius:10,padding:"11px 13px",color:"var(--t)",fontSize:13.5,outline:"none",resize:"vertical",width:"100%",minHeight:64}}/>
                  </div>)}
                </div>
                <div style={{marginBottom:16}}>
                  <label style={{display:"block",fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:"var(--dim)",fontWeight:700,marginBottom:7}}>Desired Outcome (optional)</label>
                  <textarea rows={2} placeholder="e.g. Book a discovery call, buy now, download the guide, grow my email list..." value={goal} onChange={e=>setGoal(e.target.value)} style={{background:"var(--bg)",border:"1.5px solid var(--b)",borderRadius:10,padding:"11px 13px",color:"var(--t)",fontSize:13.5,outline:"none",resize:"vertical",width:"100%",minHeight:60}}/>
                </div>
                <button disabled={!product.trim()||!audience.trim()||cpBusy} onClick={genCopy} style={{width:"100%",padding:14,borderRadius:11,border:"none",background:"var(--a)",color:"#fff",fontFamily:"var(--H)",fontWeight:700,fontSize:15,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10,boxShadow:"0 4px 18px rgba(194,83,12,0.3)",opacity:(!product||!audience||cpBusy)?.5:1}}>
                  {cpBusy?<><div className="dots"><span/><span/><span/></div>Generating...</>:<>✦ Generate Copy</>}
                </button>
              </div>

              <div style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:var_r,overflow:"hidden",boxShadow:"var(--sh)"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 22px",borderBottom:"1px solid var(--b)"}}>
                  <div style={{fontFamily:"var(--H)",fontSize:14,fontWeight:600,color:"var(--t)"}}>
                    {cpBusy?"Writing your copy...":copy?"✅ Generated Copy":"📄 Output"}
                  </div>
                  {copy&&<div style={{display:"flex",gap:7}}>
                    <button onClick={()=>{navigator.clipboard.writeText(copy);setCpCopied(true);setTimeout(()=>setCpCopied(false),2e3)}} style={{padding:"6px 13px",borderRadius:8,border:"1px solid var(--b)",background:cpCopied?"#15803D":"none",color:cpCopied?"#fff":"var(--m)",fontSize:12,fontWeight:600,cursor:"pointer"}}>{cpCopied?"✓ Copied":"Copy"}</button>
                    <button onClick={genCopy} style={{padding:"6px 13px",borderRadius:8,border:"1px solid var(--b)",background:"none",color:"var(--m)",fontSize:12,fontWeight:600,cursor:"pointer"}}>Regenerate</button>
                  </div>}
                </div>
                <div style={{padding:24,minHeight:copy||cpBusy?undefined:200,display:!copy&&!cpBusy?"flex":"block",alignItems:"center",justifyContent:"center",textAlign:!copy&&!cpBusy?"center":"left",whiteSpace:"pre-wrap",fontSize:14.5,lineHeight:1.9,color:"var(--t)"}}>
                  {cpBusy&&<div style={{display:"flex",alignItems:"center",gap:10,color:"var(--a)",fontSize:13}}><div className="dots"><span/><span/><span/></div>CopyFlow AI is writing...</div>}
                  {!cpBusy&&!copy&&<div><div style={{fontSize:40,marginBottom:10}}>✦</div><div style={{color:"var(--m)",fontSize:14}}>Fill in your brief and hit Generate</div></div>}
                  {!cpBusy&&copy&&copy}
                </div>
                {copy&&<div style={{padding:"10px 22px",borderTop:"1px solid var(--b)",display:"flex",justifyContent:"space-between",fontSize:11.5,color:"var(--dim)"}}>
                  <span>{TYPES.find(t=>t.id===ctype)?.label} · {FWS.find(f=>f.id===fw)?.l} · {tone}</span>
                  <span>{copy.length.toLocaleString()} chars</span>
                </div>}
              </div>
            </div>
          </div>
        </div>}

        {/* ── IMAGE GENERATOR ── */}
        {tab==="image"&&<div className="ani" style={{paddingTop:40}}>
          <div style={{fontSize:10,letterSpacing:"3px",textTransform:"uppercase",color:"#1D4ED8",fontWeight:700,marginBottom:10}}>AI Image Studio</div>
          <h2 style={{fontFamily:"var(--H)",fontSize:"clamp(26px,4vw,38px)",fontWeight:700,letterSpacing:"-1px",marginBottom:6}}>Create scroll-stopping visuals.</h2>
          <p style={{color:"var(--m)",fontSize:14.5,marginBottom:36}}>Describe your image, pick a style, generate — powered by Flux AI. Free, unlimited.</p>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
            {/* Input */}
            <div style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:var_r,padding:26,boxShadow:"var(--sh)"}}>
              <div style={{fontSize:10,letterSpacing:"2px",textTransform:"uppercase",color:"var(--m)",fontWeight:700,marginBottom:16}}>◈ Image Brief</div>
              <div style={{marginBottom:16}}>
                <label style={{display:"block",fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:"var(--dim)",fontWeight:700,marginBottom:8}}>Describe your image *</label>
                <textarea rows={4} placeholder="e.g. A confident Black woman entrepreneur working on her laptop in a bright modern office, golden hour light, cinematic..." value={imgPrompt} onChange={e=>setImgPrompt(e.target.value)} style={{background:"var(--bg)",border:"1.5px solid var(--b)",borderRadius:10,padding:"13px",color:"var(--t)",fontSize:14,outline:"none",resize:"vertical",width:"100%",minHeight:100}}/>
              </div>
              <div style={{marginBottom:20}}>
                <label style={{display:"block",fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:"var(--dim)",fontWeight:700,marginBottom:8}}>Visual Style</label>
                <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
                  {["Photorealistic","Cinematic","Editorial","Minimalist","Illustration","Abstract","3D Render","Brand Visual"].map(s=><button key={s} onClick={()=>setImgStyle(s)} style={{padding:"6px 13px",borderRadius:100,border:`1px solid ${imgStyle===s?"#1D4ED8":"var(--b)"}`,background:imgStyle===s?"rgba(29,78,216,0.1)":"var(--bg)",color:imgStyle===s?"#1D4ED8":"var(--m)",fontSize:12,fontWeight:imgStyle===s?700:400,cursor:"pointer"}}>{s}</button>)}
                </div>
              </div>
              <button disabled={!imgPrompt.trim()||imgBusy} onClick={genImage} style={{width:"100%",padding:14,borderRadius:11,border:"none",background:"#1D4ED8",color:"#fff",fontFamily:"var(--H)",fontWeight:700,fontSize:15,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10,boxShadow:"0 4px 18px rgba(29,78,216,0.3)",opacity:(!imgPrompt||imgBusy)?.5:1}}>
                {imgBusy?<><div className="dots"><span style={{background:"#fff"}}/><span style={{background:"#fff"}}/><span style={{background:"#fff"}}/></div>Generating Image...</>:<>◈ Generate Image</>}
              </button>
              <p style={{fontSize:11,color:"var(--dim)",marginTop:10,textAlign:"center"}}>Powered by Flux AI · Free · No credits needed</p>
            </div>

            {/* Output */}
            <div style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:var_r,overflow:"hidden",boxShadow:"var(--sh)",display:"flex",flexDirection:"column"}}>
              <div style={{padding:"16px 22px",borderBottom:"1px solid var(--b)",fontFamily:"var(--H)",fontSize:14,fontWeight:600}}>
                {imgBusy?"Generating your image...":imgUrl?"✅ Generated Image":"◈ Output"}
              </div>
              <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:imgUrl?0:40,minHeight:340,background:"var(--bg)"}}>
                {imgBusy&&<div style={{textAlign:"center"}}><div style={{width:36,height:36,border:"3px solid var(--b)",borderTopColor:"#1D4ED8",borderRadius:"50%",animation:"spin 1s linear infinite",margin:"0 auto 12px"}}/><div style={{fontSize:13,color:"var(--m)"}}>Your image is being created...</div><div style={{fontSize:11,color:"var(--dim)",marginTop:4}}>This takes about 5–15 seconds</div></div>}
                {!imgBusy&&!imgUrl&&<div style={{textAlign:"center"}}><div style={{fontSize:48,marginBottom:10,opacity:.3}}>◈</div><div style={{color:"var(--m)",fontSize:14}}>Your image will appear here</div></div>}
                {!imgBusy&&imgUrl&&<img src={imgUrl} alt="Generated" onLoad={()=>setImgBusy(false)} style={{width:"100%",display:"block",objectFit:"cover"}}/>}
              </div>
              {imgUrl&&<div style={{padding:"12px 22px",borderTop:"1px solid var(--b)",display:"flex",gap:8}}>
                <a href={imgUrl} download="copyflow-image.jpg" target="_blank" rel="noopener" style={{flex:1,padding:"9px 0",borderRadius:9,border:"1px solid var(--b)",background:"none",color:"var(--t)",fontSize:12.5,fontWeight:600,cursor:"pointer",textAlign:"center",textDecoration:"none"}}>⬇ Download</a>
                <button onClick={genImage} style={{flex:1,padding:"9px 0",borderRadius:9,border:"1px solid var(--b)",background:"none",color:"var(--m)",fontSize:12.5,fontWeight:600,cursor:"pointer"}}>Regenerate</button>
              </div>}
            </div>
          </div>
        </div>}

        {/* ── POSTS GENERATOR ── */}
        {tab==="posts"&&<div className="ani" style={{paddingTop:40}}>
          <div style={{fontSize:10,letterSpacing:"3px",textTransform:"uppercase",color:"#15803D",fontWeight:700,marginBottom:10}}>Social Post Studio</div>
          <h2 style={{fontFamily:"var(--H)",fontSize:"clamp(26px,4vw,38px)",fontWeight:700,letterSpacing:"-1px",marginBottom:6}}>One topic. Three platforms. Done.</h2>
          <p style={{color:"var(--m)",fontSize:14.5,marginBottom:36}}>Describe what you built or want to share — get a LinkedIn post, X thread, and WhatsApp status that stop the scroll.</p>

          <div style={{display:"grid",gridTemplateColumns:"380px 1fr",gap:20,alignItems:"start"}}>
            <div style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:var_r,padding:26,boxShadow:"var(--sh)"}}>
              <div style={{fontSize:10,letterSpacing:"2px",textTransform:"uppercase",color:"var(--m)",fontWeight:700,marginBottom:16}}>◎ What are you posting about?</div>
              <div style={{marginBottom:14}}>
                <label style={{display:"block",fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:"var(--dim)",fontWeight:700,marginBottom:8}}>Topic / What you built *</label>
                <textarea rows={3} placeholder="e.g. I built a full AI copywriting SaaS app called CopyFlow AI by Synexa — from my phone using Claude" value={postTopic} onChange={e=>setPostTopic(e.target.value)} style={{background:"var(--bg)",border:"1.5px solid var(--b)",borderRadius:10,padding:12,color:"var(--t)",fontSize:13.5,outline:"none",resize:"vertical",width:"100%",minHeight:80}}/>
              </div>
              <div style={{marginBottom:20}}>
                <label style={{display:"block",fontSize:10,letterSpacing:"1.5px",textTransform:"uppercase",color:"var(--dim)",fontWeight:700,marginBottom:8}}>Additional Context (optional)</label>
                <textarea rows={2} placeholder="e.g. Features built, target audience, your CTA, special details..." value={postCtx} onChange={e=>setPostCtx(e.target.value)} style={{background:"var(--bg)",border:"1.5px solid var(--b)",borderRadius:10,padding:12,color:"var(--t)",fontSize:13.5,outline:"none",resize:"vertical",width:"100%",minHeight:60}}/>
              </div>
              <button disabled={!postTopic.trim()||postBusy} onClick={genPosts} style={{width:"100%",padding:14,borderRadius:11,border:"none",background:"#15803D",color:"#fff",fontFamily:"var(--H)",fontWeight:700,fontSize:15,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:10,boxShadow:"0 4px 18px rgba(21,128,61,0.3)",opacity:(!postTopic||postBusy)?.5:1}}>
                {postBusy?<><div className="dots"><span style={{background:"#fff"}}/><span style={{background:"#fff"}}/><span style={{background:"#fff"}}/></div>Generating Posts...</>:<>◎ Generate All Posts</>}
              </button>
            </div>

            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              {postBusy&&<div style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:var_r,padding:40,textAlign:"center",boxShadow:"var(--sh)"}}>
                <div style={{display:"flex",alignItems:"center",gap:10,color:"#15803D",fontSize:14,justifyContent:"center"}}><div className="dots"><span style={{background:"#15803D"}}/><span style={{background:"#15803D"}}/><span style={{background:"#15803D"}}/></div>Creating your posts for all 3 platforms...</div>
                <div style={{fontSize:12,color:"var(--dim)",marginTop:8}}>LinkedIn · X Thread · WhatsApp — takes ~15 seconds</div>
              </div>}

              {posts&&!posts.error&&<>
                {/* Platform tabs */}
                <div style={{display:"flex",gap:8}}>
                  {[{id:"linkedin",l:"LinkedIn",col:"#0A66C2"},{id:"x_thread",l:"X Thread",col:"#000"},{id:"whatsapp",l:"WhatsApp",col:"#25D366"}].map(p=><button key={p.id} onClick={()=>setActivePost(p.id)} style={{padding:"9px 20px",borderRadius:100,border:`1.5px solid ${activePost===p.id?p.col:"var(--b)"}`,background:activePost===p.id?`${p.col}12`:"var(--bg)",color:activePost===p.id?p.col:"var(--m)",fontSize:13,fontWeight:activePost===p.id?700:500,cursor:"pointer"}}>{p.l}</button>)}
                </div>

                {/* Post output */}
                <div style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:var_r,overflow:"hidden",boxShadow:"var(--sh)"}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 22px",borderBottom:"1px solid var(--b)"}}>
                    <div style={{fontFamily:"var(--H)",fontSize:14,fontWeight:600}}>
                      {activePost==="linkedin"?"LinkedIn Post":activePost==="x_thread"?"X Thread":"WhatsApp Status"}
                    </div>
                    <button onClick={()=>{
                      const txt = activePost==="x_thread"?posts.x_thread?.join("\n\n"):posts[activePost]||"";
                      navigator.clipboard.writeText(txt);setPostCopied(true);setTimeout(()=>setPostCopied(false),2e3);
                    }} style={{padding:"6px 14px",borderRadius:8,border:"1px solid var(--b)",background:postCopied?"#15803D":"none",color:postCopied?"#fff":"var(--m)",fontSize:12,fontWeight:600,cursor:"pointer"}}>
                      {postCopied?"✓ Copied":"Copy"}
                    </button>
                  </div>
                  <div style={{padding:24,whiteSpace:"pre-wrap",fontSize:14,lineHeight:1.85,color:"var(--t)",maxHeight:400,overflowY:"auto"}}>
                    {activePost==="x_thread"
                      ? posts.x_thread?.map((t,i)=><div key={i} style={{padding:"12px 0",borderBottom:i<posts.x_thread.length-1?"1px solid var(--b)":"none"}}><div style={{fontSize:11,color:"var(--a)",fontWeight:700,marginBottom:4}}>Tweet {i+1}</div>{t}</div>)
                      : posts[activePost]}
                  </div>
                  {activePost==="linkedin"&&posts.linkedin_comments&&<div style={{padding:"0 22px 18px"}}>
                    <div style={{fontSize:10,letterSpacing:"2px",textTransform:"uppercase",color:"var(--m)",fontWeight:700,marginBottom:10}}>📌 Pinned Comments</div>
                    {posts.linkedin_comments.map((c,i)=><div key={i} style={{background:"var(--bg)",border:"1px solid var(--b)",borderRadius:10,padding:"10px 14px",marginBottom:8,fontSize:13,color:"var(--t)"}}>💬 {c}</div>)}
                  </div>}
                </div>
              </>}

              {!postBusy&&!posts&&<div style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:var_r,padding:60,textAlign:"center",boxShadow:"var(--sh)"}}>
                <div style={{fontSize:40,marginBottom:10,opacity:.25}}>◎</div>
                <div style={{color:"var(--m)",fontSize:14}}>Fill in your topic and click Generate All Posts</div>
                <div style={{fontSize:12,color:"var(--dim)",marginTop:4}}>LinkedIn · X Thread · WhatsApp Status</div>
              </div>}
            </div>
          </div>
        </div>}

        {/* ── HISTORY ── */}
        {tab==="hist"&&<div className="ani" style={{paddingTop:40}}>
          <div style={{fontSize:10,letterSpacing:"3px",textTransform:"uppercase",color:"var(--a)",fontWeight:700,marginBottom:10}}>Session Log</div>
          <h2 style={{fontFamily:"var(--H)",fontSize:"clamp(22px,4vw,32px)",fontWeight:700,letterSpacing:"-0.8px",marginBottom:6}}>History</h2>
          <p style={{color:"var(--m)",fontSize:14,marginBottom:28}}>Everything generated this session. Resets when you close the tab.</p>
          {hist.length===0?<div style={{textAlign:"center",padding:"80px 20px",color:"var(--dim)"}}>
            <div style={{fontSize:40,marginBottom:12,opacity:.25}}>▣</div>
            <div>Nothing generated yet — start with Copy, Images, or Posts.</div>
          </div>:<div style={{display:"flex",flexDirection:"column",gap:10}}>
            {hist.map(h=><div key={h.id} style={{background:"var(--w)",border:"1px solid var(--b)",borderRadius:14,overflow:"hidden",boxShadow:"var(--shl)"}}>
              <div style={{padding:"13px 18px",display:"flex",alignItems:"center",gap:12,borderBottom:"1px solid var(--b)"}}>
                <div style={{width:32,height:32,borderRadius:8,background:"var(--al)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"var(--a)",fontWeight:700,flexShrink:0}}>{h.type==="Copy"?"✦":h.type==="Image"?"◈":"◎"}</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontFamily:"var(--H)",fontSize:13,fontWeight:600}}>{h.type} · {h.label}</div>
                  <div style={{fontSize:11.5,color:"var(--dim)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{h.product}</div>
                </div>
                {h.fw&&<span style={{fontSize:10.5,padding:"2px 9px",borderRadius:100,border:"1px solid rgba(194,83,12,0.25)",background:"var(--al)",color:"var(--a)",fontWeight:600}}>{h.fw}</span>}
              </div>
              <div style={{padding:"12px 18px",fontSize:12.5,color:"var(--m)",lineHeight:1.7,maxHeight:80,overflow:"hidden"}}>
                {h.type==="Image"?<img src={h.result} alt="" style={{height:60,borderRadius:6}}/>:h.result?.slice(0,200)}
                {h.result?.length>200&&"..."}
              </div>
            </div>)}
          </div>}
        </div>}

      </div>
    </div>
    </>
  );
}

const var_r = "var(--r)";
