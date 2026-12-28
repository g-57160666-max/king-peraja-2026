"use strict";
(function(){
const SHEET_ID="1QsjUOcupOri89SmyKEAzH2rGTGJ0mv4F7RsITx4MH-g";
const GIDS={u12:"1950531016",open:"1051496094"};
const CAPACITY=128;
const root=document.getElementById("rosterResults");if(!root)return;
const tabs=document.getElementById("rosterTabs"),search=document.getElementById("rosterSearch"),
refresh=document.getElementById("rosterRefresh"),status=document.getElementById("rosterStatus"),count=document.getElementById("rosterCount"),notice=document.getElementById("rosterNotice");
const params=new URLSearchParams(location.search);
let selected=({OPEN:"open",S2:"s2",S1:"s1",U12:"s1"})[(params.get("category")||"").toUpperCase()]||"s1";
let datasets={u12:null,open:null},errors={},loaded={},busy=false,sequence=0;
const caps=value=>String(value??"").trim().toUpperCase();
function quantity(value){const m=String(value??"").trim().match(/^([12])(?:\D|$)/);return m?Number(m[1]):0}
function readSheet(gid){
 return new Promise((resolve,reject)=>{
  const callback="kpRoster_"+Date.now()+"_"+(++sequence),script=document.createElement("script");
  let timeout;
  function clean(){clearTimeout(timeout);script.remove();delete window[callback]}
  function fail(){clean();reject(new Error("Google Sheets tidak dapat dibaca"))}
  window[callback]=response=>{
   clean();
   if(!response||response.status!=="ok"||!Array.isArray(response.table?.rows)){reject(new Error("Format Google Sheets tidak sah"));return}
   const get=(row,i)=>row.c?.[i]?.f??row.c?.[i]?.v;
   const rows=response.table.rows.map(row=>({name:caps(get(row,0)),quantity:quantity(get(row,1)),code:caps(get(row,2))}))
     .filter(row=>row.name&&row.name!=="NAMA PESERTA"&&row.name!=="NAMA");
   resolve(rows);
  };
  const url=new URL("https://docs.google.com/spreadsheets/d/"+SHEET_ID+"/gviz/tq");
  url.searchParams.set("gid",gid);url.searchParams.set("headers","1");
  // Name, slot quantity, participation code; neither the quantity text nor code is put into the public list.
  url.searchParams.set("tq","select B,C,D");
  url.searchParams.set("tqx","out:json;responseHandler:"+callback);
  url.searchParams.set("_",String(Date.now()));
  script.src=url.href;script.async=true;script.onerror=fail;timeout=setTimeout(fail,15000);document.head.append(script);
 });
}
function codeParts(code){
 if(!code)return [];
 const parts=code.split(/\s*(?:[,;\n\/|+&]+)\s*(?=(?:S[12]|T)[\s-]*\d)|\s+(?=(?:S[12]|T)[\s-]*\d)/i).map(caps).filter(Boolean);
 return [...new Set(parts)];
}
// Aggregate by source row, not by display name: two different players can share a name.
// A declared second slot is counted for a single identified session; do not guess its session if ambiguous.
function summarise(rows,source){
 const result={s1:{names:[],slots:0,uncertain:false},s2:{names:[],slots:0,uncertain:false},open:{names:[],slots:0,uncertain:false}};
 if(!rows)return result;
 const seen={s1:new Set(),s2:new Set(),open:new Set()};
 for(const row of rows){
  const codes=codeParts(row.code);
  if(source==="open"){
   if(!codes.length&&!row.quantity){result.open.uncertain=true;continue}
   const unique=codes.filter(c=>!seen.open.has(c));
   if(unique.length!==codes.length)result.open.uncertain=true;
   unique.forEach(code=>seen.open.add(code));
   const slots=codes.length?Math.max(unique.length,row.quantity-codes.length+unique.length):row.quantity;
   if(slots>0){result.open.names.push(row.name);result.open.slots+=slots}
   continue;
  }
  const s1=codes.filter(c=>c.startsWith("S1")),s2=codes.filter(c=>c.startsWith("S2"));
  const total=s1.length+s2.length;
  if(!total||codes.length!==total){result.s1.uncertain=true;result.s2.uncertain=true}
  if(s1.length&&s2.length&&row.quantity>total){result.s1.uncertain=true;result.s2.uncertain=true}
  for(const [key,group] of [["s1",s1],["s2",s2]]){
   if(!group.length)continue;
   const unique=group.filter(c=>!seen[key].has(c));
   if(unique.length!==group.length)result[key].uncertain=true;
   unique.forEach(code=>seen[key].add(code));
   let slots=unique.length;
   if(total===group.length&&codes.length===total&&row.quantity>total&&unique.length===group.length)slots+=row.quantity-total;
   if(slots>0){result[key].names.push(row.name);result[key].slots+=slots}
  }
 }
 return result;
}
function showStats(){
 const out={};
 for(const source of ["u12","open"]){
  if(!datasets[source])continue;
  const summary=summarise(datasets[source],source);
  if(source==="u12"){out.s1=summary.s1;out.s2=summary.s2}else out.open=summary.open;
 }
 for(const key of ["s1","s2","open"]){
  const source=key==="open"?"open":"u12",entry=out[key],registered=tabs.querySelector('[data-registration="'+key+'"]'),vacancy=tabs.querySelector('[data-vacancy="'+key+'"]');
  if(!entry){registered.textContent="— / "+CAPACITY+" PENYERTAAN";vacancy.textContent=errors[source]?"DATA TIDAK TERSEDIA":"— BAKI SLOT";vacancy.classList.remove("full");continue}
  const remaining=Math.max(0,CAPACITY-entry.slots);
  registered.textContent=(entry.uncertain?"≥ ":"")+entry.slots+" / "+CAPACITY+" PENYERTAAN"+(errors[source]?" *":"");
  vacancy.textContent=entry.slots>CAPACITY?"LEBIH "+(entry.slots-CAPACITY)+" SLOT":remaining===0?"PENUH · 0 BAKI":remaining+(entry.uncertain?" BAKI MAKS.":" BAKI SLOT");
  vacancy.classList.toggle("full",remaining===0);
 }
 return out;
}
function message(title,detail){
 const card=document.createElement("div");card.className="empty roster-empty";
 const h=document.createElement("strong");h.textContent=title;
 const p=document.createElement("span");p.textContent=detail;card.append(h,p);root.replaceChildren(card);
}
function render(){
 const source=selected==="open"?"open":"u12";
 tabs.querySelectorAll("button").forEach(b=>{const active=b.dataset.cat===selected;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});
 const summary=showStats();
 count.textContent="";notice.hidden=true;notice.textContent="";
 if(!datasets[source]){
  status.textContent=errors[source]?"GAGAL MEMUATKAN DATA":"MEMUATKAN SENARAI PESERTA...";
  message(errors[source]?"SENARAI TIDAK DAPAT DIMUATKAN":"SEDANG MEMUATKAN...",errors[source]?"SILA TEKAN MUAT SEMULA.":"SILA TUNGGU SEBENTAR.");return;
 }
 const time=loaded[source].toLocaleString("ms-MY",{timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",minute:"2-digit",second:"2-digit"});
 status.textContent=(errors[source]?"DATA TERAKHIR (SEMAKAN GAGAL) · ":"DISEMAK · ")+time+" MYT";
 const entry=summary[selected],all=entry.names;
 const q=caps(search.value),rows=all.filter(name=>name.includes(q));
 count.textContent=q?rows.length+" / "+all.length+" NAMA":all.length+" REKOD NAMA";
 const warnings=[];
 if(Object.keys(errors).some(k=>datasets[k]))warnings.push("* SEBAHAGIAN KIRAAN IALAH DATA TERAKHIR; SEMAKAN TERKINI GAGAL.");
 if(entry.uncertain)warnings.push("SEBAHAGIAN REKOD MEMERLUKAN SEMAKAN PENGANJUR. BAKI MAKSIMUM BUKAN ANGKA MUKTAMAD.");
 if(warnings.length){notice.textContent=warnings.join(" ");notice.hidden=false}
 if(!rows.length){message(all.length?"TIADA PADANAN":"TIADA REKOD",all.length?"CUBA NAMA LAIN.":"BELUM ADA REKOD YANG SEPADAN UNTUK SESI INI.");return}
 const table=document.createElement("table");table.className="data-table roster-table";
 const header=table.createTHead().insertRow(),th=document.createElement("th");th.scope="col";th.textContent="NAMA PESERTA";header.append(th);
 const body=table.createTBody();
 rows.forEach(name=>{const tr=body.insertRow();tr.insertCell().textContent=name});
 root.replaceChildren(table);
}
async function load(){
 if(busy)return;busy=true;refresh.disabled=true;
 await Promise.all(Object.entries(GIDS).map(async ([key,gid])=>{
  try{datasets[key]=await readSheet(gid);loaded[key]=new Date();delete errors[key]}catch(e){errors[key]=true}render();
 }));
 busy=false;refresh.disabled=false;
}
tabs.addEventListener("click",e=>{const b=e.target.closest("button[data-cat]");if(!b)return;selected=b.dataset.cat;render()});
search.addEventListener("input",render);refresh.addEventListener("click",load);
render();load();setInterval(()=>{if(document.visibilityState==="visible")load()},60000);
})();
