"use strict";
(function(){
 const SHEET_ID="1QsjUOcupOri89SmyKEAzH2rGTGJ0mv4F7RsITx4MH-g";
 const sessions=[
  {gid:"1950531016",label:"U12 · SESI 1",pattern:/^S1\d+$/},
  {gid:"1720398925",label:"U12 · SESI 2",pattern:/^S2\d+$/},
  {gid:"1051496094",label:"OPEN",pattern:/^T\d+$/}
 ];
 const form=document.getElementById("codeLookupForm"),input=document.getElementById("codeEmail"),button=document.getElementById("codeLookupSubmit"),result=document.getElementById("codeLookupResults");
 if(!form||!input||!button||!result)return;
 let seq=0,revision=0,busy=false;
 function query(gid,statement){
  return new Promise((resolve,reject)=>{
   const callback="kpCodeLookup_"+Date.now()+"_"+(++seq),script=document.createElement("script");
   let timeout;
   function finish(){clearTimeout(timeout);script.remove();delete window[callback]}
   function fail(){finish();reject(new Error("Google Sheets tidak dapat diperiksa"))}
   window[callback]=response=>{
    finish();
    if(!response||response.status!=="ok"||!Array.isArray(response.table?.rows)){reject(new Error("Respons Google Sheets tidak sah"));return}
    resolve(response.table);
   };
   const url=new URL("https://docs.google.com/spreadsheets/d/"+SHEET_ID+"/gviz/tq");
   url.searchParams.set("gid",gid);url.searchParams.set("headers","1");
   url.searchParams.set("tq",statement);
   url.searchParams.set("tqx","out:json;responseHandler:"+callback);
   url.searchParams.set("_",String(Date.now()));
   script.src=url.href;script.async=true;script.referrerPolicy="no-referrer";script.onerror=fail;
   timeout=setTimeout(fail,15000);document.head.append(script);
  });
 }
 const norm=value=>String(value??"").trim().toLowerCase().replace(/[\s_-]+/g,"");
 function findColumn(columns,labels){return columns.find(c=>labels.includes(norm(c.label))&&/^[A-Z]+$/.test(c.id))?.id}
 // Only headers are requested initially. The next query filters on the source server,
 // returning matched names and participation codes only: never the email column or unrelated rows.
 async function lookup(session,email){
  const metadata=await query(session.gid,"select * limit 0");
  const cols=metadata.cols||[];
  const emailCol=findColumn(cols,["email","emel","alamatemail","alamatemel","emailaddress","registeredemail"]);
  const nameCol=findColumn(cols,["namapeserta","nama","participantname"]);
  const codeCol=findColumn(cols,["kodpenyertaan","kodpeserta","participationcode","kodpendaftaran","registrationcode"]);
  if(!emailCol||!nameCol||!codeCol)return {session,unavailable:true};
  const data=await query(session.gid,"select "+nameCol+","+codeCol+" where lower("+emailCol+") = '"+email+"'");
  const matches=new Map(),ambiguous=new Set();
  let invalid=false;
  for(const row of data.rows){
   const nameCell=row.c?.[0],codeCell=row.c?.[1];
   const name=String(nameCell?.f??nameCell?.v??"").trim().toUpperCase();
   const raw=String(codeCell?.f??codeCell?.v??"").trim().toUpperCase();
   const parts=raw.split(/[\s,;\/|+&]+/).filter(Boolean);
   if(!name||!parts.length){invalid=true;continue}
   for(const code of parts){
    if(!session.pattern.test(code)){invalid=true;continue}
    if(matches.has(code)&&matches.get(code)!==name){ambiguous.add(code);invalid=true}
    else matches.set(code,name);
   }
  }
  return {session,matches:[...matches].filter(([code])=>!ambiguous.has(code)).map(([code,name])=>({code,name})),invalid};
 }
 function show(title,details,rows=[]){
  const h=document.createElement("strong");h.textContent=title;
  result.replaceChildren(h);
  if(rows.length){
   const ul=document.createElement("ul");
   for(const row of rows){
    const li=document.createElement("li"),identity=document.createElement("div"),name=document.createElement("span"),label=document.createElement("span"),code=document.createElement("b");
    identity.className="code-lookup-identity";name.className="code-lookup-name";label.className="code-lookup-session";
    name.textContent=row.name;label.textContent=row.label;code.textContent=row.code;
    identity.append(name,label);li.append(identity,code);ul.append(li);
   }
   result.append(ul);
  }
  for(const detail of details){const p=document.createElement("p");p.textContent=detail;result.append(p)}
  result.hidden=false;
 }
 input.addEventListener("input",()=>{revision++;result.hidden=true;result.replaceChildren()});
 form.addEventListener("submit",async e=>{
  e.preventDefault();if(busy)return;
  const email=input.value.trim().toLowerCase();
  // Reject quotes and backslashes, preventing query syntax injection.
  if(!/^[a-z0-9.!#$%&*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z0-9-]+$/.test(email)||email.length>254){
   show("E-MEL TIDAK SAH",["Sila masukkan alamat e-mel yang lengkap dan tepat."]);return
  }
  const id=++revision;busy=true;button.disabled=true;button.textContent="MENYEMAK...";
  show("MENYEMAK KOD PENYERTAAN",["Sila tunggu sebentar."]);
  try{
   const outcomes=await Promise.allSettled(sessions.map(session=>lookup(session,email)));
   if(id!==revision)return;
   const rows=[],notes=[];
   let unavailable=0,errors=0,invalid=false;
   outcomes.forEach((r,i)=>{
    if(r.status==="rejected"){errors++;notes.push(sessions[i].label+": Semakan gagal. Cuba lagi.");return}
    const v=r.value;
    if(v.unavailable){unavailable++;notes.push(v.session.label+": Carian e-mel belum tersedia dalam sumber penganjur.");return}
    if(v.invalid)invalid=true;
    for(const m of v.matches)rows.push({label:v.session.label,name:m.name,code:m.code});
   });
   if(invalid)notes.push("Sebahagian kod memerlukan semakan penganjur.");
   if(rows.length)show("KOD PENYERTAAN DIJUMPAI",notes,rows);
   else if(errors||unavailable===sessions.length||invalid)show("SEMAKAN BELUM LENGKAP",["Tiada kod sah ditemukan dalam sumber yang berjaya disemak.",...notes]);
   else show("TIADA PADANAN E-MEL",["Tiada padanan dalam sesi yang dapat disemak. Pastikan e-mel sama seperti pendaftaran.",...notes]);
  }finally{
   busy=false;button.disabled=false;button.textContent="CARI KOD";
  }
 });
})();
