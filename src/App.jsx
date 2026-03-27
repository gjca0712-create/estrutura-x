import { useState, useRef, useEffect } from "react";

const FontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    :root{--bg:#07090d;--card:#0d1117;--green:#00ff9d;--blue:#00bfff;--text:#ffffff;--muted:#8b949e;--border:rgba(255,255,255,0.07);--font:'Inter',sans-serif;}
    html,body,#root{height:100%;background:var(--bg);color:var(--text);font-family:var(--font)}
    ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:var(--bg)}::-webkit-scrollbar-thumb{background:#1e2733;border-radius:999px}
    @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
    @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
    .spin{animation:spin .9s linear infinite}
    button{cursor:pointer;border:none;outline:none;font-family:'Inter',sans-serif}
    input,textarea,select{font-family:'Inter',sans-serif;outline:none}
  `}</style>
);

const FORMATS = ["Post de Venda","Thread de Valor","Anúncio Facebook/Instagram","Landing Page","E-mail de Venda","E-mail de Nutrição","Story (série)","Bio de Perfil","Descrição de Produto","Roteiro de Vídeo","Script de Reels","Headline de Anúncio","Página de Captura","Sequência de E-mails","WhatsApp/SMS","Push Notification"];
const FRAMEWORKS = ["AIDA","PAS","BAB","4U","PPPP","FAB","StoryBrand"];
const CONSCIENCIAS = ["Inconsciente do Problema","Consciente do Problema","Consciente da Solução","Consciente do Produto","Totalmente Consciente"];
const TONS = ["Autoritário","Empático","Urgente","Inspirador","Conversacional"];
const SLIDE_TONES = ["Direto","Motivacional","Educativo","Provocativo","Emocional"];
const TEMAS = {
  "X Clássico":{ bg:"#ffffff",text:"#000000",accent:"#000000",sub:"#555555" },
  "Dark Mode": { bg:"#0f0f0f",text:"#ffffff",accent:"#ffffff",sub:"#aaaaaa" },
  "Oceano":    { bg:"#0a1628",text:"#e8f4ff",accent:"#00bfff",sub:"#7ab8d8" },
  "Floresta":  { bg:"#0d1f0d",text:"#e8ffe8",accent:"#00ff9d",sub:"#7abf7a" },
  "Púrpura":   { bg:"#12082a",text:"#f0e8ff",accent:"#c084fc",sub:"#9a6bc0" },
  "Editorial": { bg:"#faf8f3",text:"#1a1a1a",accent:"#c8a84b",sub:"#666666" },
};
const FONTES = ["Inter","Arial","Georgia","Trebuchet MS","Verdana","Courier New"];
const EMOJIS = ["🔥","⚡","🚀","💡","✅","❌","💰","🎯","📈","💎","🏆","👑","🌟","💪","🤔","😱","🙌","👀","⚠️","🔑","📣","🎉","💥","🛡️","⏰","📊"];

const SYS_COPY = `Você é especialista em copywriting. Retorne APENAS JSON válido sem markdown:\n{"headline":"string","hook":"string","body":"string","cta":"string","score":número_0_a_100,"justificativa_score":"string"}`;
const SYS_CAR  = `Você é especialista em carrosséis virais. Retorne APENAS JSON válido sem markdown:\n{"titulo_carrossel":"string","slides":[{"numero":1,"tipo":"CAPA|CONTEUDO|CTA","titulo":"string curto","texto":"string 1-2 frases","emoji":"único emoji"}],"score":número_0_a_100}`;
const SYS_IMP  = `Você é revisor de copy expert. Retorne APENAS JSON válido sem markdown:\n{"nota_original":número,"problemas":["strings"],"copy_melhorado":"string","nota_melhorado":número,"principais_mudancas":["strings"]}`;

async function callClaude(apiKey, system, user) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey.trim(),
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    method: "POST",
    headers: { "Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true" },
    body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:2000, system, messages:[{role:"user",content:user}] }),
  });
  if (!res.ok) { const e = await res.json().catch(()=>({})); throw new Error(e?.error?.message||`HTTP ${res.status}`); }
  const d = await res.json();
  const raw = (d.content?.[0]?.text||"").replace(/```json|```/g,"").trim();
  try { return JSON.parse(raw); } catch { throw new Error("Resposta inválida. Tente novamente."); }
}

const Spinner = () => (
  <svg className="spin" width="18" height="18" viewBox="0 0 18 18">
    <circle cx="9" cy="9" r="7" fill="none" stroke="rgba(7,9,13,.25)" strokeWidth="2"/>
    <path d="M9 2A7 7 0 0 1 16 9" fill="none" stroke="#07090d" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

const inp = { background:"#060a0f", border:"1px solid rgba(255,255,255,.09)", borderRadius:8, color:"#fff", padding:"9px 13px", fontSize:13, width:"100%", transition:"border .2s" };
const foc = e => e.target.style.borderColor="rgba(0,255,157,.4)";
const blu = e => e.target.style.borderColor="rgba(255,255,255,.09)";

function Field({ label, value, onChange, placeholder, multi, rows=3 }) {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:5}}>
      <label style={{fontSize:11,fontWeight:700,color:"#8b949e",textTransform:"uppercase",letterSpacing:".07em"}}>{label}</label>
      {multi
        ? <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} rows={rows} style={{...inp,resize:"vertical",lineHeight:1.6}} onFocus={foc} onBlur={blu}/>
        : <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={inp} onFocus={foc} onBlur={blu}/>
      }
    </div>
  );
}

function Sel({ label, value, onChange, options }) {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:5}}>
      <label style={{fontSize:11,fontWeight:700,color:"#8b949e",textTransform:"uppercase",letterSpacing:".07em"}}>{label}</label>
      <select value={value} onChange={e=>onChange(e.target.value)} style={{...inp,appearance:"none",backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='7'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%238b949e' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,backgroundRepeat:"no-repeat",backgroundPosition:"right 10px center"}}>
        {options.map(o=><option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function Btn({ children, onClick, disabled, variant="primary", style:s={} }) {
  const v = {
    primary:   {background:"#00ff9d",color:"#07090d",fontWeight:700,border:"none"},
    secondary: {background:"transparent",color:"#00ff9d",border:"1px solid rgba(0,255,157,.35)",fontWeight:600},
    blue:      {background:"#00bfff",color:"#07090d",fontWeight:700,border:"none"},
    ghost:     {background:"transparent",color:"#8b949e",border:"1px solid rgba(255,255,255,.1)",fontWeight:500},
  };
  return <button disabled={disabled} onClick={onClick} style={{padding:"10px 18px",borderRadius:8,fontSize:13,display:"inline-flex",alignItems:"center",gap:7,transition:"opacity .2s",opacity:disabled?.45:1,...v[variant],...s}}>{children}</button>;
}

function CopyBlock({ label, content }) {
  const [copied,setCopied]=useState(false);
  return (
    <div style={{background:"#060a0f",border:"1px solid rgba(255,255,255,.07)",borderRadius:10,overflow:"hidden"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 14px",background:"#0a0f16",borderBottom:"1px solid rgba(255,255,255,.05)"}}>
        <span style={{fontSize:10,fontWeight:700,color:"#00ff9d",textTransform:"uppercase",letterSpacing:".08em"}}>{label}</span>
        <button onClick={()=>{navigator.clipboard.writeText(content);setCopied(true);setTimeout(()=>setCopied(false),1800);}} style={{background:copied?"rgba(0,255,157,.12)":"transparent",border:"1px solid rgba(255,255,255,.1)",borderRadius:6,padding:"3px 9px",fontSize:11,color:copied?"#00ff9d":"#8b949e",cursor:"pointer",transition:"all .2s"}}>{copied?"✓ Copiado":"Copiar"}</button>
      </div>
      <p style={{padding:"12px 14px",fontSize:13,lineHeight:1.7,color:"#e6edf3",whiteSpace:"pre-wrap"}}>{content}</p>
    </div>
  );
}

function ScoreRing({ score }) {
  const r=42,c=2*Math.PI*r,off=c-(score/100)*c;
  const col=score>=75?"#00ff9d":score>=50?"#00bfff":"#ff6b6b";
  return (
    <div style={{position:"relative",width:110,height:110,flexShrink:0}}>
      <svg width="110" height="110" viewBox="0 0 110 110" style={{transform:"rotate(-90deg)"}}>
        <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="8"/>
        <circle cx="55" cy="55" r={r} fill="none" stroke={col} strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={off} style={{transition:"stroke-dashoffset .9s ease"}}/>
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
        <span style={{fontSize:24,fontWeight:800,color:col,fontFamily:"monospace"}}>{score}</span>
        <span style={{fontSize:9,color:"#8b949e",textTransform:"uppercase",letterSpacing:".08em"}}>score</span>
      </div>
    </div>
  );
}

function MetricBar({ label, value, color="#00ff9d" }) {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:4}}>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:12}}>
        <span style={{color:"#8b949e"}}>{label}</span>
        <span style={{color,fontWeight:700,fontFamily:"monospace"}}>{value}%</span>
      </div>
      <div style={{background:"rgba(255,255,255,.06)",borderRadius:99,height:4}}>
        <div style={{width:`${value}%`,height:"100%",background:color,borderRadius:99,transition:"width 1s ease"}}/>
      </div>
    </div>
  );
}

function card(extra={}) { return {background:"#0d1117",border:"1px solid rgba(255,255,255,.07)",borderRadius:13,padding:20,...extra}; }
function secLabel() { return {fontSize:12,fontWeight:700,color:"#00ff9d",textTransform:"uppercase",letterSpacing:".1em",marginBottom:14}; }

/* ── TAB COPY ── */
function TabCopy({ apiKey }) {
  const [f,setF]=useState({formato:FORMATS[0],framework:FRAMEWORKS[0],consciencia:CONSCIENCIAS[0],tom:TONS[0],produto:"",publico:"",dor:"",transformacao:"",preco:"",diferencial:"",objecao:"",garantia:"",urgencia:""});
  const [result,setResult]=useState(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const set=k=>v=>setF(p=>({...p,[k]:v}));

  const gen=async()=>{
    if(!apiKey)return setError("Insira sua API Key no topo.");
    setLoading(true);setError("");setResult(null);
    try{
      const d=await callClaude(apiKey,SYS_COPY,`Formato:${f.formato}\nFramework:${f.framework}\nConsciência:${f.consciencia}\nTom:${f.tom}\nProduto:${f.produto}\nPúblico:${f.publico}\nDor:${f.dor}\nTransformação:${f.transformacao}\nPreço:${f.preco}\nDiferencial:${f.diferencial}\nObjeção:${f.objecao}\nGarantia:${f.garantia}\nUrgência:${f.urgencia}`);
      setResult(d);
    }catch(e){setError(e.message);}
    setLoading(false);
  };

  const metrics=result?[{label:"Clareza",value:Math.min(100,Math.round(result.score*.92+5))},{label:"Persuasão",value:result.score},{label:"Urgência",value:Math.min(100,Math.round(result.score*.85+8))},{label:"Emoção",value:Math.min(100,Math.round(result.score*.78+12))}]:[];

  return (
    <div style={{display:"grid",gridTemplateColumns:result?"1fr 1fr":"1fr",gap:22}}>
      <div style={{display:"flex",flexDirection:"column",gap:16}}>
        <div style={card()}>
          <div style={secLabel()}>Configurações</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Sel label="Formato" value={f.formato} onChange={set("formato")} options={FORMATS}/>
            <Sel label="Framework" value={f.framework} onChange={set("framework")} options={FRAMEWORKS}/>
            <Sel label="Consciência" value={f.consciencia} onChange={set("consciencia")} options={CONSCIENCIAS}/>
            <Sel label="Tom" value={f.tom} onChange={set("tom")} options={TONS}/>
          </div>
        </div>
        <div style={card()}>
          <div style={secLabel()}>Dados do Produto</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <Field label="Produto" value={f.produto} onChange={set("produto")} placeholder="Ex: Curso de Copy"/>
            <Field label="Público-alvo" value={f.publico} onChange={set("publico")} placeholder="Ex: Empreendedores"/>
            <Field label="Dor principal" value={f.dor} onChange={set("dor")} placeholder="Ex: Não consegue vender"/>
            <Field label="Transformação" value={f.transformacao} onChange={set("transformacao")} placeholder="Ex: R$10k/mês"/>
            <Field label="Preço" value={f.preco} onChange={set("preco")} placeholder="Ex: R$ 497"/>
            <Field label="Diferencial" value={f.diferencial} onChange={set("diferencial")} placeholder="Ex: Método em 7 dias"/>
            <Field label="Objeção" value={f.objecao} onChange={set("objecao")} placeholder="Ex: Não tenho tempo"/>
            <Field label="Garantia" value={f.garantia} onChange={set("garantia")} placeholder="Ex: 30 dias"/>
          </div>
          <div style={{marginTop:12}}><Field label="Urgência / Escassez" value={f.urgencia} onChange={set("urgencia")} placeholder="Ex: 50 vagas até domingo"/></div>
        </div>
        {error&&<div style={{background:"rgba(255,80,80,.1)",border:"1px solid rgba(255,80,80,.25)",borderRadius:9,padding:"11px 14px",color:"#ff8080",fontSize:13}}>⚠ {error}</div>}
        <Btn onClick={gen} disabled={loading} style={{width:"100%",justifyContent:"center",padding:"13px",fontSize:14,borderRadius:10}}>
          {loading?<><Spinner/> Gerando...</>:"⚡ Gerar Copy Agora"}
        </Btn>
      </div>
      {result&&(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={card()}>
            <div style={{display:"flex",gap:28,alignItems:"center",marginBottom:18}}>
              <ScoreRing score={result.score}/>
              <div style={{flex:1,display:"flex",flexDirection:"column",gap:10}}>{metrics.map(m=><MetricBar key={m.label} {...m}/>)}</div>
            </div>
            <p style={{fontSize:12,color:"#8b949e",lineHeight:1.6,background:"rgba(0,255,157,.04)",borderLeft:"3px solid rgba(0,255,157,.3)",padding:"9px 12px",borderRadius:"0 6px 6px 0"}}>{result.justificativa_score}</p>
          </div>
          <CopyBlock label="Headline" content={result.headline}/>
          <CopyBlock label="Hook" content={result.hook}/>
          <CopyBlock label="Body" content={result.body}/>
          <CopyBlock label="CTA" content={result.cta}/>
          <Btn variant="secondary" onClick={()=>navigator.clipboard.writeText(JSON.stringify(result,null,2))} style={{justifyContent:"center"}}>Copiar JSON Completo</Btn>
        </div>
      )}
    </div>
  );
}

/* ── CANVAS ── */
function drawSlide(canvas,slide,cfg,tema,fonte,verificado){
  const W=1080,H=1080;canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext("2d"),t=TEMAS[tema];
  ctx.fillStyle=t.bg;ctx.fillRect(0,0,W,H);
  ctx.fillStyle=t.accent;ctx.fillRect(0,0,W,8);
  ctx.font=`bold 26px ${fonte},sans-serif`;ctx.fillStyle=t.accent;ctx.textAlign="right";
  ctx.fillText(String(slide.numero).padStart(2,"0"),W-56,76);
  if(slide.tipo==="CTA"){
    ctx.fillStyle=t.accent;ctx.beginPath();ctx.roundRect(W/2-130,86,260,40,20);ctx.fill();
    ctx.fillStyle=t.bg;ctx.font=`bold 17px ${fonte},sans-serif`;ctx.textAlign="center";
    ctx.fillText("SIGA PARA MAIS ↓",W/2,112);
  }
  ctx.font="110px serif";ctx.textAlign="center";ctx.fillText(slide.emoji||"🔥",W/2,310);
  const tw=wrapT(slide.titulo||"",W-120,64);
  ctx.font=`bold 64px ${fonte},sans-serif`;ctx.fillStyle=t.text;ctx.textAlign="center";
  tw.forEach((l,i)=>ctx.fillText(l,W/2,420+i*78));
  const by=420+tw.length*78+24;
  const bw=wrapT(slide.texto||"",W-160,36);
  ctx.font=`normal 36px ${fonte},sans-serif`;ctx.fillStyle=t.sub||t.text+"bb";
  bw.slice(0,3).forEach((l,i)=>ctx.fillText(l,W/2,by+i*52));
  ctx.fillStyle=t.sub||"rgba(255,255,255,.15)";ctx.fillRect(56,H-118,W-112,1.5);
  const ax=56+34,ay=H-68;
  ctx.beginPath();ctx.arc(ax,ay,34,0,Math.PI*2);ctx.fillStyle=t.accent;ctx.fill();
  ctx.font=`bold 28px ${fonte},sans-serif`;ctx.fillStyle=t.bg;ctx.textAlign="center";
  ctx.fillText((cfg.nomeAutor||"A")[0].toUpperCase(),ax,ay+9);
  ctx.font=`700 26px ${fonte},sans-serif`;ctx.fillStyle=t.text;ctx.textAlign="left";
  ctx.fillText(cfg.nomeAutor||"",ax+44,ay-4);
  ctx.font=`400 22px ${fonte},sans-serif`;ctx.fillStyle=t.accent;
  ctx.fillText(`@${cfg.autorAt||""}`,ax+44,ay+22);
  if(verificado){
    const atW=ctx.measureText(`@${cfg.autorAt||""}`).width;
    const bx=ax+44+atW+8,by2=ay+22-13;
    ctx.beginPath();ctx.arc(bx+10,by2+7,10,0,Math.PI*2);ctx.fillStyle="#0095f6";ctx.fill();
    ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.lineCap="round";ctx.lineJoin="round";
    ctx.beginPath();ctx.moveTo(bx+4,by2+7);ctx.lineTo(bx+9,by2+12);ctx.lineTo(bx+16,by2+2);ctx.stroke();
  }
}
function wrapT(text,maxW,fs){
  const words=text.split(" ");const lines=[];let cur="";
  const cpl=Math.max(6,Math.floor(maxW/(fs*.52)));
  words.forEach(w=>{if((cur+w).length>cpl){if(cur)lines.push(cur.trim());cur=w+" ";}else cur+=w+" ";});
  if(cur.trim())lines.push(cur.trim());return lines.slice(0,3);
}

/* ── TAB CAROUSEL ── */
function TabCarousel({ apiKey }) {
  const [cfg,setCfg]=useState({produto:"",publico:"",dor:"",transformacao:"",diferencial:"",nomeAutor:"",autorAt:"",qtdSlides:7,tom:SLIDE_TONES[0]});
  const [tema,setTema]=useState("Dark Mode");
  const [fonte,setFonte]=useState("Inter");
  const [verificado,setVerificado]=useState(false);
  const [result,setResult]=useState(null);
  const [slides,setSlides]=useState([]);
  const [active,setActive]=useState(0);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [showEmoji,setShowEmoji]=useState(false);
  const canvasRef=useRef(null);
  const set=k=>v=>setCfg(p=>({...p,[k]:v}));

  useEffect(()=>{
    if(slides.length&&canvasRef.current)drawSlide(canvasRef.current,slides[active],cfg,tema,fonte,verificado);
  },[slides,active,tema,fonte,verificado,cfg]);

  const gen=async()=>{
    if(!apiKey)return setError("Insira sua API Key no topo.");
    setLoading(true);setError("");setResult(null);
    try{
      const d=await callClaude(apiKey,SYS_CAR,`Produto:${cfg.produto}\nPúblico:${cfg.publico}\nDor:${cfg.dor}\nTransformação:${cfg.transformacao}\nDiferencial:${cfg.diferencial}\nQtd slides:${cfg.qtdSlides}\nTom:${cfg.tom}\nGere exatamente ${cfg.qtdSlides} slides. Primeiro=CAPA, último=CTA, demais=CONTEUDO.`);
      setResult(d);setSlides(d.slides||[]);setActive(0);
    }catch(e){setError(e.message);}
    setLoading(false);
  };

  const dlSlide=idx=>{
    const cvs=document.createElement("canvas");
    drawSlide(cvs,slides[idx],cfg,tema,fonte,verificado);
    const a=document.createElement("a");a.href=cvs.toDataURL("image/png");a.download=`slide-${idx+1}.png`;a.click();
  };
  const dlAll=async()=>{for(let i=0;i<slides.length;i++){await new Promise(r=>setTimeout(r,180));dlSlide(i);}};
  const upd=(k,v)=>setSlides(p=>p.map((s,i)=>i===active?{...s,[k]:v}:s));
  const t=TEMAS[tema];
  const cur=slides[active];

  return (
    <div style={{display:"grid",gridTemplateColumns:slides.length?"280px 1fr 240px":"1fr",gap:18}}>
      {/* Config */}
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div style={card({display:"flex",flexDirection:"column",gap:11})}>
          <div style={secLabel()}>Conteúdo</div>
          <Field label="Produto" value={cfg.produto} onChange={set("produto")} placeholder="Seu produto"/>
          <Field label="Público" value={cfg.publico} onChange={set("publico")} placeholder="Quem vai ver"/>
          <Field label="Dor" value={cfg.dor} onChange={set("dor")} placeholder="Problema principal"/>
          <Field label="Transformação" value={cfg.transformacao} onChange={set("transformacao")} placeholder="Resultado prometido"/>
          <Field label="Diferencial" value={cfg.diferencial} onChange={set("diferencial")} placeholder="Por que você"/>
          <Field label="Nome do Autor" value={cfg.nomeAutor} onChange={set("nomeAutor")} placeholder="Seu nome"/>
          <Field label="@ do Autor" value={cfg.autorAt} onChange={set("autorAt")} placeholder="sem o @"/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9}}>
            <div>
              <label style={{fontSize:11,fontWeight:700,color:"#8b949e",textTransform:"uppercase",letterSpacing:".07em",display:"block",marginBottom:5}}>Slides</label>
              <input type="number" min={5} max={15} value={cfg.qtdSlides} onChange={e=>set("qtdSlides")(+e.target.value)} style={inp}/>
            </div>
            <Sel label="Tom" value={cfg.tom} onChange={set("tom")} options={SLIDE_TONES}/>
          </div>
        </div>
        {error&&<div style={{background:"rgba(255,80,80,.1)",border:"1px solid rgba(255,80,80,.25)",borderRadius:9,padding:"11px 14px",color:"#ff8080",fontSize:13}}>⚠ {error}</div>}
        <Btn onClick={gen} disabled={loading} style={{width:"100%",justifyContent:"center",padding:"12px",borderRadius:10}}>
          {loading?<><Spinner/> Gerando...</>:"🎴 Gerar Carrossel"}
        </Btn>
      </div>

      {/* Preview */}
      {slides.length>0&&(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {result&&(
            <div style={{...card(),display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:11,color:"#8b949e"}}>Título</div>
                <div style={{fontSize:14,fontWeight:700}}>{result.titulo_carrossel}</div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:14}}>
                <ScoreRing score={result.score}/>
                <div style={{display:"flex",gap:7}}>
                  <Btn variant="secondary" onClick={()=>dlSlide(active)} style={{fontSize:12,padding:"7px 13px"}}>↓ Slide</Btn>
                  <Btn variant="blue" onClick={dlAll} style={{fontSize:12,padding:"7px 13px"}}>↓ Todos</Btn>
                </div>
              </div>
            </div>
          )}
          <div style={{display:"flex",justifyContent:"center"}}>
            <div style={{borderRadius:14,overflow:"hidden",border:`2px solid ${t.accent}40`,boxShadow:`0 0 36px ${t.accent}12`}}>
              <canvas ref={canvasRef} style={{display:"block",width:480,height:480}}/>
            </div>
          </div>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",justifyContent:"center"}}>
            {slides.map((_,i)=>(
              <button key={i} onClick={()=>setActive(i)} style={{width:34,height:34,borderRadius:7,border:`2px solid ${i===active?t.accent:"rgba(255,255,255,.1)"}`,background:i===active?`${t.accent}20`:"transparent",color:i===active?t.accent:"#8b949e",fontWeight:700,fontSize:12,cursor:"pointer",transition:"all .2s"}}>{i+1}</button>
            ))}
          </div>
        </div>
      )}

      {/* Edit */}
      {slides.length>0&&cur&&(
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <div style={card({display:"flex",flexDirection:"column",gap:11})}>
            <div style={{...secLabel(),color:"#00bfff"}}>Editar Slide {active+1}</div>
            <div style={{position:"relative"}}>
              <label style={{fontSize:11,fontWeight:700,color:"#8b949e",textTransform:"uppercase",display:"block",marginBottom:5}}>Emoji</label>
              <button onClick={()=>setShowEmoji(v=>!v)} style={{background:"#060a0f",border:"1px solid rgba(255,255,255,.09)",borderRadius:8,padding:"7px",fontSize:22,cursor:"pointer",width:"100%"}}>{cur.emoji||"🔥"}</button>
              {showEmoji&&(
                <div style={{position:"absolute",top:"calc(100% + 5px)",left:0,right:0,background:"#111820",border:"1px solid rgba(255,255,255,.1)",borderRadius:9,padding:9,zIndex:99,display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:3}}>
                  {EMOJIS.map(e=><button key={e} onClick={()=>{upd("emoji",e);setShowEmoji(false);}} style={{background:"transparent",border:"none",fontSize:19,cursor:"pointer",padding:3,borderRadius:5}}>{e}</button>)}
                </div>
              )}
            </div>
            <Field label="Título" value={cur.titulo||""} onChange={v=>upd("titulo",v)} placeholder="Título"/>
            <Field label="Texto" value={cur.texto||""} onChange={v=>upd("texto",v)} multi rows={3} placeholder="Corpo"/>

            <div style={{...secLabel(),color:"#00bfff",marginTop:4}}>Tema</div>
            <div style={{display:"flex",flexDirection:"column",gap:5}}>
              {Object.keys(TEMAS).map(nm=>(
                <button key={nm} onClick={()=>setTema(nm)} style={{background:tema===nm?"rgba(0,255,157,.1)":"transparent",border:`1px solid ${tema===nm?"rgba(0,255,157,.4)":"rgba(255,255,255,.08)"}`,borderRadius:7,padding:"7px 10px",color:tema===nm?"#00ff9d":"#8b949e",fontSize:12,cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",gap:7,transition:"all .2s"}}>
                  <span style={{width:11,height:11,borderRadius:"50%",background:TEMAS[nm].accent,flexShrink:0}}/>{nm}
                </button>
              ))}
            </div>

            <div style={{...secLabel(),color:"#00bfff",marginTop:4}}>Fonte</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
              {FONTES.map(f=>(
                <button key={f} onClick={()=>setFonte(f)} style={{padding:"4px 8px",borderRadius:6,fontSize:11,cursor:"pointer",background:fonte===f?"rgba(0,255,157,.12)":"transparent",border:`1px solid ${fonte===f?"rgba(0,255,157,.4)":"rgba(255,255,255,.08)"}`,color:fonte===f?"#00ff9d":"#8b949e",transition:"all .2s"}}>{f}</button>
              ))}
            </div>

            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 0",borderTop:"1px solid rgba(255,255,255,.06)"}}>
              <div><div style={{fontSize:12,fontWeight:700,color:"#fff"}}>Verificado</div><div style={{fontSize:11,color:"#8b949e"}}>Badge azul ao lado do @</div></div>
              <button onClick={()=>setVerificado(v=>!v)} style={{width:42,height:22,borderRadius:11,background:verificado?"#0095f6":"rgba(255,255,255,.1)",border:"none",cursor:"pointer",position:"relative",transition:"background .3s"}}>
                <span style={{position:"absolute",top:2,left:verificado?21:2,width:18,height:18,background:"#fff",borderRadius:"50%",transition:"left .3s",display:"block"}}/>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── TAB IMPROVE ── */
function TabImprove({ apiKey }) {
  const [input,setInput]=useState("");
  const [result,setResult]=useState(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const sc=s=>s>=75?"#00ff9d":s>=50?"#00bfff":"#ff6b6b";

  const analyze=async()=>{
    if(!apiKey)return setError("Insira sua API Key no topo.");
    if(!input.trim())return setError("Cole uma copy para analisar.");
    setLoading(true);setError("");setResult(null);
    try{const d=await callClaude(apiKey,SYS_IMP,"Analise e melhore:\n\n"+input);setResult(d);}
    catch(e){setError(e.message);}
    setLoading(false);
  };

  return (
    <div style={{display:"grid",gridTemplateColumns:result?"1fr 1fr":"1fr",gap:22}}>
      <div style={{display:"flex",flexDirection:"column",gap:16}}>
        <div style={card()}>
          <div style={secLabel()}>Cola sua copy aqui</div>
          <textarea value={input} onChange={e=>setInput(e.target.value)} rows={16} placeholder="Qualquer copy — anúncio, post, landing page, e-mail..." style={{...inp,resize:"vertical",lineHeight:1.7,fontSize:13}} onFocus={foc} onBlur={blu}/>
          <div style={{fontSize:11,color:"#8b949e",textAlign:"right",marginTop:6}}>{input.length} caracteres</div>
        </div>
        {error&&<div style={{background:"rgba(255,80,80,.1)",border:"1px solid rgba(255,80,80,.25)",borderRadius:9,padding:"11px 14px",color:"#ff8080",fontSize:13}}>⚠ {error}</div>}
        <Btn onClick={analyze} disabled={loading} style={{width:"100%",justifyContent:"center",padding:"13px",fontSize:14,borderRadius:10}}>
          {loading?<><Spinner/> Analisando...</>:"🔬 Analisar e Melhorar"}
        </Btn>
      </div>
      {result&&(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div style={{...card(),display:"flex",gap:28,justifyContent:"center",alignItems:"center"}}>
            {[{label:"Original",nota:result.nota_original},{label:"Melhorada",nota:result.nota_melhorado}].map((x,i)=>(
              <div key={i} style={{textAlign:"center"}}>
                <div style={{fontSize:10,color:"#8b949e",textTransform:"uppercase",letterSpacing:".08em",marginBottom:6}}>{x.label}</div>
                <div style={{fontSize:48,fontWeight:900,color:sc(x.nota),fontFamily:"monospace",lineHeight:1}}>{x.nota}</div>
                <div style={{fontSize:10,color:"#8b949e",marginTop:3}}>/ 100</div>
              </div>
            )).reduce((a,b)=>[a,<div key="arr" style={{fontSize:24,color:"#8b949e"}}>→</div>,b])}
          </div>
          {result.problemas?.length>0&&(
            <div style={{...card(),border:"1px solid rgba(255,80,80,.15)"}}>
              <div style={{fontSize:11,fontWeight:700,color:"#ff8080",textTransform:"uppercase",letterSpacing:".08em",marginBottom:10}}>⚠ Problemas</div>
              <ul style={{display:"flex",flexDirection:"column",gap:7}}>
                {result.problemas.map((p,i)=><li key={i} style={{fontSize:13,color:"#e6edf3",lineHeight:1.5,paddingLeft:14,position:"relative"}}><span style={{position:"absolute",left:0,color:"#ff8080"}}>•</span>{p}</li>)}
              </ul>
            </div>
          )}
          <CopyBlock label="Copy Melhorada" content={result.copy_melhorado}/>
          {result.principais_mudancas?.length>0&&(
            <div style={{...card(),border:"1px solid rgba(0,255,157,.12)"}}>
              <div style={{fontSize:11,fontWeight:700,color:"#00ff9d",textTransform:"uppercase",letterSpacing:".08em",marginBottom:10}}>✓ Melhorias aplicadas</div>
              <ul style={{display:"flex",flexDirection:"column",gap:7}}>
                {result.principais_mudancas.map((m,i)=><li key={i} style={{fontSize:13,color:"#e6edf3",lineHeight:1.5,paddingLeft:14,position:"relative"}}><span style={{position:"absolute",left:0,color:"#00ff9d"}}>✓</span>{m}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── ROOT ── */
export default function EstruturaX() {
  const [apiKey,setApiKey]=useState("");
  const [showKey,setShowKey]=useState(false);
  const [tab,setTab]=useState("copy");
  const TABS=[{id:"copy",label:"⚡ Gerar Copy"},{id:"carousel",label:"🎴 Carrossel X"},{id:"improve",label:"🔬 Melhorar Copy"}];

  return (
    <>
      <FontLoader/>
      <div style={{minHeight:"100vh",background:"#07090d"}}>
        <header style={{background:"rgba(13,17,23,.97)",borderBottom:"1px solid rgba(255,255,255,.06)",padding:"0 22px",height:58,display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:100}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:30,height:30,background:"#00ff9d",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:15,color:"#07090d",fontFamily:"monospace"}}>X</div>
            <span style={{fontSize:17,fontWeight:800,letterSpacing:"-.02em"}}>Estrutura<span style={{color:"#00ff9d"}}>X</span></span>
            <span style={{fontSize:10,fontWeight:700,color:"#00ff9d",background:"rgba(0,255,157,.1)",border:"1px solid rgba(0,255,157,.2)",borderRadius:4,padding:"2px 7px",letterSpacing:".08em"}}>BETA</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:9}}>
            <span style={{fontSize:12,color:"#8b949e"}}>API Key</span>
            <input type={showKey?"text":"password"} value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="sk-ant-..." style={{...inp,width:210,padding:"7px 11px",fontSize:12}}/>
            <button onClick={()=>setShowKey(v=>!v)} style={{background:"transparent",border:"1px solid rgba(255,255,255,.1)",borderRadius:6,padding:"5px 10px",color:"#8b949e",fontSize:11,cursor:"pointer"}}>{showKey?"Ocultar":"Ver"}</button>
            {apiKey&&<span style={{width:7,height:7,borderRadius:"50%",background:"#00ff9d",boxShadow:"0 0 5px #00ff9d"}}/>}
          </div>
        </header>
        <main style={{maxWidth:1380,margin:"0 auto",padding:"22px 22px"}}>
          <div style={{marginBottom:20,display:"flex",gap:3,background:"#0d1117",padding:4,borderRadius:10,border:"1px solid rgba(255,255,255,.07)",width:"fit-content"}}>
            {TABS.map(t=>(
              <button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"8px 18px",borderRadius:7,fontSize:13,fontWeight:600,cursor:"pointer",background:tab===t.id?"#00ff9d":"transparent",color:tab===t.id?"#07090d":"#8b949e",border:"none",transition:"all .2s"}}>{t.label}</button>
            ))}
          </div>
          {tab==="copy"&&<TabCopy apiKey={apiKey}/>}
          {tab==="carousel"&&<TabCarousel apiKey={apiKey}/>}
          {tab==="improve"&&<TabImprove apiKey={apiKey}/>}
        </main>
      </div>
    </>
  );
}