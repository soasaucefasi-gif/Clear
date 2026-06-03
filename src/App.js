import React from "react";
import "./style.css";

export default function App() {
  return (
    <div>
      <h1>Hello StackBlitz!</h1>
      <p>Start editing to see some magic happen :)</p>
    </div>
  );
}
import { useState, useEffect } from "react";

const KEY = "clearBeta_v2";
const load = () => { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : { users:[], checkins:[] }; } catch { return { users:[], checkins:[] }; } };
const save = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} };
const tod = () => new Date().toISOString().split("T")[0];
const fmtDate = d => new Date(d).toLocaleDateString("en-AU",{day:"numeric",month:"short",year:"numeric"});
const dBetween = (a,b) => { const x=new Date(a),y=new Date(b); x.setHours(0,0,0,0); y.setHours(0,0,0,0); return Math.max(0,Math.floor((y-x)/86400000)); };
const ADMIN_PASS = "risetodayCLEAR2026";
const FEATURES = ["Urge Timer","Breathing","AI Coach","Journal","Financial Calc","CBT Sessions","Milestones"];
const OPENS = ["1–2","3–5","6–10","10+"];

export default function App() {
  const [db, setDb] = useState(load);
  const [screen, setScreen] = useState("home");
  const [passInput, setPassInput] = useState("");
  const [passErr, setPassErr] = useState(false);
  const [toast, setToast] = useState(null);
  const [selUser, setSelUser] = useState("");
  const [newU, setNewU] = useState({name:"",startDate:"",dailySpend:"",age:"",location:""});
  const [form, setForm] = useState({
    userId:"", daysFree:0,
    urgesExperienced:0, urgesLogged:0, urgesResisted:0,
    topFeature:"", appOpens:"", helpedAvoid:null, helpedAvoidStory:"",
    mostHelpful:"", frustrations:"", recommend:null, comments:""
  });

  const upd = p => { const d={...db,...p}; setDb(d); save(d); };
  const msg = t => { setToast(t); setTimeout(()=>setToast(null),2800); };

  // ── AGGREGATE METRICS ──────────────────────────────────────────────────
  const C = db.checkins;
  const totalUsers = db.users.length;
  const totalCheckins = C.length;

  // Engagement metrics (what ChatGPT said to lead with)
  const weeklyActiveUsers = db.users.filter(u => {
    const last = [...C].filter(c=>c.userId===u.id).sort((a,b)=>new Date(b.date)-new Date(a.date))[0];
    if(!last) return false;
    return dBetween(last.date, tod()) <= 7;
  }).length;

  const opensMap = {"1–2":1.5,"3–5":4,"6–10":8,"10+":11};
  const totalSessions = C.reduce((a,c)=>a+(opensMap[c.appOpens]||0),0);
  const avgSessions = totalCheckins>0 ? (totalSessions/totalUsers).toFixed(1) : 0;

  const totalUrgesLogged = C.reduce((a,c)=>a+(parseInt(c.urgesLogged)||0),0);
  const totalUrgesResisted = C.reduce((a,c)=>a+(parseInt(c.urgesResisted)||0),0);
  const totalUrgesExp = C.reduce((a,c)=>a+(parseInt(c.urgesExperienced)||0),0);
  const resistRate = totalUrgesLogged>0 ? Math.round((totalUrgesResisted/totalUrgesLogged)*100) : 0;
  const logRate = totalUrgesExp>0 ? Math.round((totalUrgesLogged/totalUrgesExp)*100) : 0;

  const avoidCount = C.filter(c=>c.helpedAvoid===true).length;
  const avoidRate = totalCheckins>0 ? Math.round((avoidCount/totalCheckins)*100) : 0;

  const recScores = C.filter(c=>c.recommend!==null).map(c=>c.recommend);
  const avgRec = recScores.length>0 ? (recScores.reduce((a,b)=>a+b,0)/recScores.length).toFixed(1) : 0;
  const promoters = recScores.filter(s=>s>=9).length;
  const promoterPct = recScores.length>0 ? Math.round((promoters/recScores.length)*100) : 0;

  const avgDaysFree = totalCheckins>0 ? Math.round(C.reduce((a,c)=>a+(c.daysFree||0),0)/totalCheckins) : 0;

  const featureCounts = {};
  C.forEach(c=>{if(c.topFeature)featureCounts[c.topFeature]=(featureCounts[c.topFeature]||0)+1;});
  const topFeatures = Object.entries(featureCounts).sort((a,b)=>b[1]-a[1]).slice(0,4);

  const avoidStories = C.filter(c=>c.helpedAvoid&&c.helpedAvoidStory&&c.helpedAvoidStory.trim().length>10).slice(-5);
  const testimonials = C.filter(c=>c.mostHelpful&&c.mostHelpful.trim().length>15).slice(-5);

  const startCheckin = uid => {
    const u = db.users.find(x=>x.id===uid);
    if(!u) return;
    setForm({userId:uid,daysFree:dBetween(u.startDate,tod()),urgesExperienced:0,urgesLogged:0,urgesResisted:0,topFeature:"",appOpens:"",helpedAvoid:null,helpedAvoidStory:"",mostHelpful:"",frustrations:"",recommend:null,comments:""});
    setScreen("checkin");
  };

  const submitCheckin = () => {
    if(form.recommend===null){msg("Please complete the recommendation score.");return;}
    upd({checkins:[...db.checkins,{...form,date:new Date().toISOString()}]});
    setScreen("done");
  };

  const addUser = () => {
    if(!newU.name||!newU.startDate){msg("Name and start date required.");return;}
    upd({users:[...db.users,{id:Date.now().toString(),...newU,addedDate:tod()}]});
    setNewU({name:"",startDate:"",dailySpend:"",age:"",location:""});
    msg("User added ✓");
  };

  const S = {
    root:{minHeight:"100vh",background:"#060608",color:"#f0f0f0",fontFamily:"Georgia,serif",maxWidth:520,margin:"0 auto"},
    hdr:{padding:"24px 18px 14px",borderBottom:"1px solid #0f0f1a"},
    logo:{fontSize:20,fontWeight:900,letterSpacing:5,color:"#10b981",margin:0},
    sub:{fontSize:9,color:"#333",margin:0,letterSpacing:3,fontFamily:"sans-serif"},
    card:{background:"#0a0a15",border:"1px solid #111122",borderRadius:14,padding:18,marginBottom:10},
    cardG:{background:"#071410",border:"1px solid #10b98133",borderRadius:14,padding:18,marginBottom:10},
    inp:{width:"100%",background:"#0d0d1e",border:"1px solid #1a1a30",borderRadius:8,padding:"10px 13px",color:"#fff",fontSize:13,boxSizing:"border-box",outline:"none",fontFamily:"sans-serif",marginBottom:10},
    ta:{width:"100%",background:"#0d0d1e",border:"1px solid #1a1a30",borderRadius:8,padding:"10px 13px",color:"#fff",fontSize:13,boxSizing:"border-box",outline:"none",fontFamily:"sans-serif",resize:"vertical",marginBottom:10},
    lbl:{fontSize:11,color:"#555",display:"block",marginBottom:5,fontFamily:"sans-serif",letterSpacing:0.3},
    btn:{width:"100%",background:"#10b981",color:"#fff",border:"none",borderRadius:10,padding:13,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"sans-serif",display:"block",marginBottom:8},
    ghost:{width:"100%",background:"none",border:"1px solid #1a1a30",color:"#555",borderRadius:10,padding:11,fontSize:13,cursor:"pointer",fontFamily:"sans-serif",marginBottom:8},
    chips:{display:"flex",flexWrap:"wrap",gap:6,marginBottom:12},
    chip:{background:"#0d0d1e",border:"1px solid #1a1a30",color:"#555",borderRadius:20,padding:"5px 11px",fontSize:11,cursor:"pointer",fontFamily:"sans-serif"},
    chipOn:{background:"#10b98122",border:"1px solid #10b981",color:"#10b981"},
    statRow:{display:"flex",gap:8,marginBottom:8},
    stat:{flex:1,background:"#0a0a15",border:"1px solid #111122",borderRadius:10,padding:"12px 6px",textAlign:"center"},
    sVal:{fontSize:20,fontWeight:700,color:"#10b981",marginBottom:1},
    sLbl:{fontSize:8,color:"#333",letterSpacing:0.8,fontFamily:"sans-serif"},
    title:{fontSize:14,fontWeight:700,color:"#fff",margin:"0 0 12px"},
  };

  const NumStepper = ({label,val,onChange}) => (
    <div style={{marginBottom:12}}>
      <span style={S.lbl}>{label}</span>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <button style={{background:"#0d0d1e",border:"1px solid #1a1a30",color:"#fff",borderRadius:8,width:36,height:36,fontSize:18,cursor:"pointer"}} onClick={()=>onChange(Math.max(0,val-1))}>−</button>
        <span style={{fontSize:22,fontWeight:700,color:"#fff",minWidth:32,textAlign:"center"}}>{val}</span>
        <button style={{background:"#0d0d1e",border:"1px solid #1a1a30",color:"#fff",borderRadius:8,width:36,height:36,fontSize:18,cursor:"pointer"}} onClick={()=>onChange(val+1)}>+</button>
      </div>
    </div>
  );

  const RecommendScale = ({val,onChange}) => (
    <div>
      <span style={S.lbl}>Would you recommend CLEAR to someone struggling with gambling? (0–10)</span>
      <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:4}}>
        {[0,1,2,3,4,5,6,7,8,9,10].map(n=>(
          <button key={n} style={{...S.chip,...(val===n?S.chipOn:{}),padding:"7px 10px",minWidth:32,textAlign:"center",borderRadius:8}} onClick={()=>onChange(n)}>{n}</button>
        ))}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
        <span style={{fontSize:10,color:"#333",fontFamily:"sans-serif"}}>Not at all</span>
        <span style={{fontSize:10,color:"#333",fontFamily:"sans-serif"}}>Definitely yes</span>
      </div>
    </div>
  );

  // ── HOME ────────────────────────────────────────────────────────────────
  if(screen==="home") return (
    <div style={S.root}>
      {toast&&<div style={{position:"fixed",top:20,left:"50%",transform:"translateX(-50%)",background:"#10b981",color:"#fff",borderRadius:30,padding:"10px 20px",fontSize:13,fontWeight:600,zIndex:300,fontFamily:"sans-serif",whiteSpace:"nowrap"}}>{toast}</div>}
      <div style={S.hdr}>
        <h1 style={S.logo}>CLEAR</h1>
        <p style={S.sub}>BETA OUTCOMES TRACKER · RISE TODAY PTY LTD</p>
      </div>
      <div style={{padding:"18px 16px"}}>
        <div style={S.cardG}>
          <p style={{fontSize:11,color:"#10b981",letterSpacing:2,margin:"0 0 6px",fontFamily:"sans-serif"}}>WEEKLY CHECK-IN</p>
          <p style={{fontSize:17,fontWeight:700,color:"#fff",margin:"0 0 6px"}}>How's your recovery going?</p>
          <p style={{fontSize:12,color:"#555",margin:"0 0 18px",fontFamily:"sans-serif",lineHeight:1.6}}>Takes 3 minutes. Helps us prove CLEAR works — and helps more people like you.</p>
          {db.users.length===0 ? (
            <p style={{fontSize:13,color:"#444",fontFamily:"sans-serif"}}>No users registered yet. Contact your program coordinator.</p>
          ):(
            <>
              <span style={S.lbl}>Your name</span>
              <select style={{...S.inp,marginBottom:14}} value={selUser} onChange={e=>setSelUser(e.target.value)}>
                <option value="">Select your name...</option>
                {db.users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <button style={S.btn} onClick={()=>selUser?startCheckin(selUser):msg("Select your name first.")}>Start Weekly Check-In →</button>
            </>
          )}
        </div>
        <div style={S.card}>
          <p style={{fontSize:12,color:"#555",margin:0,fontFamily:"sans-serif",lineHeight:1.7}}>Need support now?<br/><strong style={{color:"#93c5fd"}}>Gambling Help Online: 1800 858 858</strong><br/>Free · 24/7 · Confidential</p>
        </div>
        <button style={S.ghost} onClick={()=>setScreen("login")}>Admin Dashboard →</button>
      </div>
    </div>
  );

  // ── CHECK-IN ─────────────────────────────────────────────────────────────
  if(screen==="checkin") {
    const user = db.users.find(u=>u.id===form.userId);
    return (
      <div style={S.root}>
        <div style={S.hdr}>
          <h1 style={S.logo}>CLEAR</h1>
          <p style={S.sub}>WEEKLY CHECK-IN · {user?.name?.toUpperCase()}</p>
        </div>
        <div style={{padding:"16px 16px 60px"}}>

          <div style={S.cardG}>
            <p style={{fontSize:36,fontWeight:900,color:"#10b981",margin:"0 0 2px",lineHeight:1}}>{form.daysFree}</p>
            <p style={{fontSize:11,color:"#10b98188",letterSpacing:3,fontFamily:"sans-serif"}}>DAYS FREE</p>
          </div>

          {/* SECTION 1 — GAMBLING BEHAVIOUR */}
          <div style={S.card}>
            <p style={S.title}>1 · Gambling Behaviour This Week</p>
            <NumStepper label="Days gamble-free this week (out of 7)" val={form.daysFree%8} onChange={v=>setForm(f=>({...f,daysFree:v}))} />
            <NumStepper label="Number of gambling urges you experienced" val={form.urgesExperienced} onChange={v=>setForm(f=>({...f,urgesExperienced:v}))} />
            <NumStepper label="Number of urges you logged in CLEAR" val={form.urgesLogged} onChange={v=>setForm(f=>({...f,urgesLogged:v}))} />
            <NumStepper label="Number of urges you successfully resisted" val={form.urgesResisted} onChange={v=>setForm(f=>({...f,urgesResisted:v}))} />
          </div>

          {/* SECTION 2 — APP ENGAGEMENT */}
          <div style={S.card}>
            <p style={S.title}>2 · App Engagement</p>
            <span style={S.lbl}>Which feature did you use most this week?</span>
            <div style={S.chips}>
              {FEATURES.map(f=>(
                <button key={f} style={{...S.chip,...(form.topFeature===f?S.chipOn:{})}} onClick={()=>setForm(fr=>({...fr,topFeature:f}))}>{f}</button>
              ))}
            </div>
            <span style={S.lbl}>How many times did you open CLEAR this week?</span>
            <div style={{...S.chips,marginBottom:14}}>
              {OPENS.map(o=>(
                <button key={o} style={{...S.chip,...(form.appOpens===o?S.chipOn:{}),padding:"6px 14px"}} onClick={()=>setForm(f=>({...f,appOpens:o}))}>{o}</button>
              ))}
            </div>
          </div>

          {/* SECTION 3 — KEY OUTCOME QUESTION */}
          <div style={{...S.card,border:"1px solid #10b98133",background:"#071a10"}}>
            <p style={S.title}>3 · The Key Question</p>
            <span style={S.lbl}>Did CLEAR help you avoid a gambling session this week?</span>
            <div style={{display:"flex",gap:8,marginBottom:12}}>
              {[{v:true,l:"Yes — it helped"},{v:false,l:"No / didn't need it"}].map(opt=>(
                <button key={String(opt.v)} style={{flex:1,background:form.helpedAvoid===opt.v?"#10b98122":"#0d0d1e",border:`1px solid ${form.helpedAvoid===opt.v?"#10b981":"#1a1a30"}`,color:form.helpedAvoid===opt.v?"#10b981":"#555",borderRadius:8,padding:"10px",fontSize:13,cursor:"pointer",fontFamily:"sans-serif"}} onClick={()=>setForm(f=>({...f,helpedAvoid:opt.v}))}>{opt.l}</button>
              ))}
            </div>
            {form.helpedAvoid===true&&(
              <>
                <span style={S.lbl}>Briefly describe what happened — what were you about to do and how did CLEAR help?</span>
                <textarea style={S.ta} rows={3} value={form.helpedAvoidStory} onChange={e=>setForm(f=>({...f,helpedAvoidStory:e.target.value}))} placeholder="e.g. I was about to open the app at 11pm and used the urge timer instead..." />
              </>
            )}
          </div>

          {/* SECTION 4 — QUALITATIVE */}
          <div style={S.card}>
            <p style={S.title}>4 · In Your Own Words</p>
            <span style={S.lbl}>What was the most helpful part of CLEAR this week?</span>
            <textarea style={S.ta} rows={2} value={form.mostHelpful} onChange={e=>setForm(f=>({...f,mostHelpful:e.target.value}))} placeholder="Be specific — which feature, which moment..." />
            <span style={S.lbl}>What frustrated you or could be improved?</span>
            <textarea style={S.ta} rows={2} value={form.frustrations} onChange={e=>setForm(f=>({...f,frustrations:e.target.value}))} placeholder="Anything at all — we want the honest feedback..." />
          </div>

          {/* SECTION 5 — NPS */}
          <div style={S.card}>
            <p style={S.title}>5 · Recommendation Score</p>
            <RecommendScale val={form.recommend} onChange={v=>setForm(f=>({...f,recommend:v}))} />
            <span style={S.lbl}>Any other comments? (optional)</span>
            <textarea style={S.ta} rows={2} value={form.comments} onChange={e=>setForm(f=>({...f,comments:e.target.value}))} placeholder="Anything else you want us to know..." />
          </div>

          <button style={S.btn} onClick={submitCheckin}>Submit Check-In ✓</button>
          <button style={S.ghost} onClick={()=>setScreen("home")}>Cancel</button>
        </div>
      </div>
    );
  }

  // ── DONE ────────────────────────────────────────────────────────────────
  if(screen==="done") return (
    <div style={{...S.root,display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{textAlign:"center",maxWidth:340}}>
        <div style={{fontSize:56,marginBottom:16}}>✅</div>
        <h2 style={{fontSize:22,fontWeight:700,color:"#fff",margin:"0 0 10px"}}>Check-in saved.</h2>
        <p style={{fontSize:14,color:"#555",lineHeight:1.7,margin:"0 0 28px",fontFamily:"sans-serif"}}>Thank you. Your data helps us prove CLEAR works and reach more people who need it.</p>
        <p style={{fontSize:12,color:"#333",margin:"0 0 28px",fontFamily:"sans-serif"}}>Need support before next week?<br/><strong style={{color:"#93c5fd"}}>1800 858 858</strong> · Free · 24/7</p>
        <button style={S.btn} onClick={()=>setScreen("home")}>Done</button>
      </div>
    </div>
  );

  // ── LOGIN ────────────────────────────────────────────────────────────────
  if(screen==="login") return (
    <div style={{...S.root,display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{maxWidth:340,width:"100%"}}>
        <h2 style={{fontSize:20,fontWeight:700,color:"#fff",margin:"0 0 6px"}}>Admin Access</h2>
        <p style={{fontSize:12,color:"#555",margin:"0 0 20px",fontFamily:"sans-serif"}}>Rise Today Pty Ltd — Internal only</p>
        <input type="password" style={S.inp} placeholder="Password" value={passInput} onChange={e=>{setPassInput(e.target.value);setPassErr(false);}} onKeyDown={e=>e.key==="Enter"&&(passInput===ADMIN_PASS?(setScreen("admin")):setPassErr(true))} />
        {passErr&&<p style={{fontSize:11,color:"#ef4444",margin:"-6px 0 10px",fontFamily:"sans-serif"}}>Incorrect password.</p>}
        <button style={S.btn} onClick={()=>passInput===ADMIN_PASS?setScreen("admin"):setPassErr(true)}>Enter →</button>
        <button style={S.ghost} onClick={()=>setScreen("home")}>Back</button>
      </div>
    </div>
  );

  // ── ADMIN ────────────────────────────────────────────────────────────────
  if(screen==="admin") return (
    <div style={S.root}>
      {toast&&<div style={{position:"fixed",top:20,left:"50%",transform:"translateX(-50%)",background:"#10b981",color:"#fff",borderRadius:30,padding:"10px 20px",fontSize:13,fontWeight:600,zIndex:300,fontFamily:"sans-serif",whiteSpace:"nowrap"}}>{toast}</div>}
      <div style={{...S.hdr,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div><h1 style={S.logo}>CLEAR</h1><p style={S.sub}>ADMIN · OUTCOMES DASHBOARD</p></div>
        <button style={{background:"#10b98118",border:"1px solid #10b98133",color:"#10b981",borderRadius:8,padding:"6px 12px",fontSize:11,cursor:"pointer",fontFamily:"sans-serif"}} onClick={()=>setScreen("home")}>← Exit</button>
      </div>
      <div style={{padding:"16px 16px 60px"}}>

        {/* ENGAGEMENT METRICS — lead with these */}
        <div style={S.cardG}>
          <p style={{fontSize:11,color:"#10b981",letterSpacing:2,margin:"0 0 12px",fontFamily:"sans-serif"}}>PITCH-READY METRICS</p>
          <div style={S.statRow}>
            <div style={S.stat}><div style={S.sVal}>{totalUsers}</div><div style={S.sLbl}>BETA USERS</div></div>
            <div style={S.stat}><div style={S.sVal}>{weeklyActiveUsers}</div><div style={S.sLbl}>WEEKLY ACTIVE</div></div>
            <div style={S.stat}><div style={S.sVal}>{avgSessions}</div><div style={S.sLbl}>AVG SESSIONS/USER</div></div>
          </div>
          <div style={S.statRow}>
            <div style={S.stat}><div style={S.sVal}>{totalUrgesLogged}</div><div style={S.sLbl}>URGES LOGGED</div></div>
            <div style={S.stat}><div style={S.sVal}>{totalUrgesResisted}</div><div style={S.sLbl}>RESISTED</div></div>
            <div style={S.stat}><div style={S.sVal}>{resistRate}%</div><div style={S.sLbl}>RESIST RATE</div></div>
          </div>
          <div style={S.statRow}>
            <div style={S.stat}><div style={S.sVal}>{avoidRate}%</div><div style={S.sLbl}>AVOIDED GAMBLING</div></div>
            <div style={S.stat}><div style={S.sVal}>{avgRec}/10</div><div style={S.sLbl}>RECOMMEND SCORE</div></div>
            <div style={S.stat}><div style={S.sVal}>{promoterPct}%</div><div style={S.sLbl}>PROMOTERS (9–10)</div></div>
          </div>
          <div style={{background:"#0a0a15",borderRadius:10,padding:"12px 14px",marginTop:4,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div>
              <p style={{fontSize:11,color:"#10b981",fontWeight:700,margin:"0 0 2px",fontFamily:"sans-serif"}}>Avg Days Free</p>
              <p style={{fontSize:22,fontWeight:900,color:"#fff",margin:0}}>{avgDaysFree} days</p>
            </div>
            <div style={{textAlign:"right"}}>
              <p style={{fontSize:11,color:"#10b981",fontWeight:700,margin:"0 0 2px",fontFamily:"sans-serif"}}>Total Check-ins</p>
              <p style={{fontSize:22,fontWeight:900,color:"#fff",margin:0}}>{totalCheckins}</p>
            </div>
          </div>
        </div>

        {/* PITCH STATEMENT — auto-generated */}
        {totalCheckins>=3&&(
          <div style={{...S.card,border:"1px solid #4c1d9533",background:"#0d0820"}}>
            <p style={{fontSize:11,color:"#a78bfa",letterSpacing:2,margin:"0 0 10px",fontFamily:"sans-serif"}}>AUTO-GENERATED PITCH STATEMENT</p>
            <p style={{fontSize:13,color:"#ccc",lineHeight:1.8,margin:0,fontFamily:"sans-serif",fontStyle:"italic"}}>
              "{totalUsers} people used CLEAR over the beta period. They logged {totalUrgesLogged} gambling urges and reported resisting {totalUrgesResisted} of them — a {resistRate}% resist rate. {avoidRate}% said CLEAR directly helped them avoid a gambling session. The app scored {avgRec}/10 on recommendation, with {promoterPct}% of users rating it 9 or 10."
            </p>
          </div>
        )}

        {/* FEATURE USAGE */}
        {topFeatures.length>0&&(
          <div style={S.card}>
            <p style={S.title}>Most Used Features</p>
            {topFeatures.map(([f,n])=>(
              <div key={f} style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                <span style={{fontSize:12,color:"#666",width:120,flexShrink:0,fontFamily:"sans-serif"}}>{f}</span>
                <div style={{flex:1,height:5,background:"#111122",borderRadius:2,overflow:"hidden"}}>
                  <div style={{height:"100%",background:"#10b981",width:`${(n/totalCheckins)*100}%`,borderRadius:2}}/>
                </div>
                <span style={{fontSize:11,color:"#444",fontFamily:"sans-serif"}}>{n}x</span>
              </div>
            ))}
          </div>
        )}

        {/* AVOID STORIES — strongest evidence */}
        {avoidStories.length>0&&(
          <div style={S.card}>
            <p style={S.title}>Avoided Gambling — User Stories</p>
            <p style={{fontSize:11,color:"#555",margin:"-8px 0 12px",fontFamily:"sans-serif"}}>These are your most powerful pitch evidence. Use them verbatim.</p>
            {avoidStories.map((c,i)=>{
              const u=db.users.find(x=>x.id===c.userId);
              return(
                <div key={i} style={{borderBottom:"1px solid #111122",paddingBottom:12,marginBottom:12}}>
                  <p style={{fontSize:13,color:"#ccc",margin:"0 0 4px",lineHeight:1.6,fontFamily:"sans-serif",fontStyle:"italic"}}>"{c.helpedAvoidStory}"</p>
                  <p style={{fontSize:10,color:"#444",margin:0,fontFamily:"sans-serif"}}>{u?.name||"Beta user"} · Day {c.daysFree} · {fmtDate(c.date)}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* MOST HELPFUL — testimonials */}
        {testimonials.length>0&&(
          <div style={S.card}>
            <p style={S.title}>What Users Found Most Helpful</p>
            {testimonials.map((c,i)=>{
              const u=db.users.find(x=>x.id===c.userId);
              return(
                <div key={i} style={{borderBottom:"1px solid #111122",paddingBottom:12,marginBottom:12}}>
                  <p style={{fontSize:13,color:"#ccc",margin:"0 0 4px",lineHeight:1.6,fontFamily:"sans-serif",fontStyle:"italic"}}>"{c.mostHelpful}"</p>
                  <p style={{fontSize:10,color:"#444",margin:0,fontFamily:"sans-serif"}}>{u?.name||"Beta user"} · {fmtDate(c.date)}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* ADD USER */}
        <div style={S.card}>
          <p style={S.title}>Add Beta User</p>
          <span style={S.lbl}>Full name</span>
          <input style={S.inp} value={newU.name} onChange={e=>setNewU(f=>({...f,name:e.target.value}))} placeholder="e.g. James K." />
          <span style={S.lbl}>Program start date (when they stopped gambling)</span>
          <input type="date" style={S.inp} value={newU.startDate} max={tod()} onChange={e=>setNewU(f=>({...f,startDate:e.target.value}))} />
          <span style={S.lbl}>Est. daily spend ($AUD)</span>
          <input type="number" style={S.inp} value={newU.dailySpend} onChange={e=>setNewU(f=>({...f,dailySpend:e.target.value}))} placeholder="50" />
          <span style={S.lbl}>Age (optional)</span>
          <input type="number" style={S.inp} value={newU.age} onChange={e=>setNewU(f=>({...f,age:e.target.value}))} placeholder="34" />
          <span style={S.lbl}>Location (optional)</span>
          <input style={S.inp} value={newU.location} onChange={e=>setNewU(f=>({...f,location:e.target.value}))} placeholder="Ballarat VIC" />
          <button style={S.btn} onClick={addUser}>Add User +</button>
        </div>

        {/* USER LIST */}
        {db.users.length>0&&(
          <div style={S.card}>
            <p style={S.title}>Beta Users ({db.users.length})</p>
            {db.users.map(u=>{
              const uC=C.filter(c=>c.userId===u.id);
              const days=dBetween(u.startDate,tod());
              const last=uC.length>0?uC[uC.length-1]:null;
              const active=last&&dBetween(last.date,tod())<=7;
              return(
                <div key={u.id} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid #111122",alignItems:"center"}}>
                  <div>
                    <p style={{fontSize:13,fontWeight:700,margin:0,color:"#fff"}}>{u.name}</p>
                    <p style={{fontSize:10,color:"#444",margin:"2px 0 0",fontFamily:"sans-serif"}}>Day {days} · {uC.length} check-in{uC.length!==1?"s":""}  {last?`· Last: ${fmtDate(last.date)}`:""}</p>
                  </div>
                  <span style={{fontSize:11,fontWeight:700,color:active?"#10b981":"#333",fontFamily:"sans-serif"}}>{active?"ACTIVE":"—"}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* EXPORT */}
        <div style={S.card}>
          <p style={S.title}>Export — Copy Into Pitch or Grant Application</p>
          <div style={{background:"#060608",borderRadius:8,padding:12,border:"1px solid #10b98122"}}>
            <pre style={{fontSize:11,color:"#10b981",fontFamily:"'Courier New',monospace",margin:0,lineHeight:1.9,whiteSpace:"pre-wrap"}}>{
`CLEAR Beta Program — Outcomes Report
Generated: ${fmtDate(new Date().toISOString())}
Rise Today Pty Ltd

ENGAGEMENT
Beta Users: ${totalUsers}
Weekly Active Users: ${weeklyActiveUsers}
Avg Sessions Per User: ${avgSessions}
Total Check-ins: ${totalCheckins}

URGE DATA
Total Urges Logged: ${totalUrgesLogged}
Urges Resisted: ${totalUrgesResisted}
Resist Rate: ${resistRate}%
Users Who Avoided Gambling: ${avoidRate}%

RECOVERY
Avg Days Free: ${avgDaysFree}

USER RATINGS
Recommendation Score: ${avgRec}/10
Promoters (9–10): ${promoterPct}%

Top Features: ${topFeatures.map(([f,n])=>`${f} (${n}x)`).join(", ")||"N/A"}`}
            </pre>
          </div>
          <button style={{...S.btn,marginTop:10,background:"#10b98118",color:"#10b981",border:"1px solid #10b98133"}}
            onClick={()=>{
              const t=`CLEAR Beta Program — Outcomes Report\nGenerated: ${fmtDate(new Date().toISOString())}\nRise Today Pty Ltd\n\nENGAGEMENT\nBeta Users: ${totalUsers}\nWeekly Active Users: ${weeklyActiveUsers}\nAvg Sessions Per User: ${avgSessions}\nTotal Check-ins: ${totalCheckins}\n\nURGE DATA\nTotal Urges Logged: ${totalUrgesLogged}\nUrges Resisted: ${totalUrgesResisted}\nResist Rate: ${resistRate}%\nUsers Who Avoided Gambling: ${avoidRate}%\n\nRECOVERY\nAvg Days Free: ${avgDaysFree}\n\nUSER RATINGS\nRecommendation Score: ${avgRec}/10\nPromotors (9-10): ${promoterPct}%\n\nTop Features: ${topFeatures.map(([f,n])=>`${f} (${n}x)`).join(", ")||"N/A"}`;
              navigator.clipboard?.writeText(t).then(()=>msg("Copied ✓")).catch(()=>msg("Select and copy manually."));
            }}>Copy to Clipboard</button>
        </div>

      </div>
    </div>
  );

  return null;
}
