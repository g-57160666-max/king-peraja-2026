"use strict";
(function(){
const SHEET_ID="1QsjUOcupOri89SmyKEAzH2rGTGJ0mv4F7RsITx4MH-g";
const GIDS={u12:"1950531016",open:"1051496094"};
const root=document.getElementById("rosterResults");
if(!root)return;
const tabs=document.getElementById("rosterTabs"),search=document.getElementById("rosterSearch"),
refresh=document.getElementById("rosterRefresh"),status=document.getElementById("rosterStatus"),count=document.getElementById("rosterCount");
const params=new URLSearchParams(location.search);
let selected=({OPEN:"open",S2:"s2",S1:"s1",U12:"s1"})[(params.get("category")||"").toUpperCase()]||"s1";
let datasets={u12:null,open:null},errors={},loaded={},busy=false,sequence=0;
const caps=value=>String(value??"").trim().toUpperCase();
// Restrict the read request to name and participation code. No writes or credentials.
function readSheet(gid){
 return new Promise((resolve,reject)=>{
  const callback="kpRoster_"+Date.now()+"_"+(++sequence);
  const script=document.createElement("script");
  let timeout;
  function clean(){clearTimeout(timeout);script.remove();delete window[callback]}
  function fail(){clean();reject(new Error("Google Sheets tidak dapat dibaca"))}
  window[callback]=response=>{
   clean();
   if(!response||response.status!=="ok"||!Array.isArray(response.table?.rows)){reject(new Error("Format Google Sheets tidak sah"));return}
   const rows=response.table.rows.map(row=>({name:caps(row.c?.[0]?.f??row.c?.[0]?.v),code:caps(row.c?.[1]?.f??row.c?.[1]?.v)}))
     .filter(row=>row.name&&row.code&&row.name!=="NAMA PESERTA"&&row.code!=="KOD PENYERTAAN");
   resolve(rows);
  };
  const url=new URL("https://docs.google.com/spreadsheets/d/"+SHEET_ID+"/gviz/tq");
  url.searchParams.set("gid",gid);url.searchParams.set("headers","1");
  url.searchParams.set("tq","select B,D");
  url.searchParams.set("tqx","out:json;responseHandler:"+callback);
  url.searchParams.set("_",String(Date.now()));
  script.src=url.href;script.async=true;script.onerror=fail;timeout=setTimeout(fail,15000);document.head.append(script);
 });
}
// Retain individual participation codes, including multiple codes stored in one cell.
function codeParts(code){
 const parts=code.split(/\s*(?:[,;\n\/|+&]+)\s*(?=(?:S[12]|T)[\s-]*\d)|\s+(?=(?:S[12]|T)[\s-]*\d)/i).map(caps).filter(Boolean);
 return parts.length?parts:[code];
}
function rowsFor(category,rows){
 if(!rows)return [];
 return rows.flatMap(row=>codeParts(row.code).filter(code=>category==="open"||code.startsWith(category.toUpperCase())).map(code=>({name:row.name,code})));
}
function message(title,detail){
 const card=document.createElement("div");card.className="empty roster-empty";
 const h=document.createElement("strong");h.textContent=title;
 const p=document.createElement("span");p.textContent=detail;card.append(h,p);root.replaceChildren(card);
}
function render(){
 const source=selected==="open"?"open":"u12";
 tabs.querySelectorAll("button").forEach(b=>{const active=b.dataset.cat===selected;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});
 count.textContent="";
 if(!datasets[source]){
  status.textContent=errors[source]?"GAGAL MEMUATKAN DATA":"MEMUATKAN SENARAI PESERTA...";
  message(errors[source]?"SENARAI TIDAK DAPAT DIMUATKAN":"SEDANG MEMUATKAN...",errors[source]?"SILA TEKAN MUAT SEMULA.":"SILA TUNGGU SEBENTAR.");return;
 }
 const time=loaded[source].toLocaleString("ms-MY",{timeZone:"Asia/Kuala_Lumpur",hour:"2-digit",minute:"2-digit",second:"2-digit"});
 status.textContent=(errors[source]?"DATA TERAKHIR (SEMAKAN GAGAL) · ":"DISEMAK · ")+time+" MYT";
 const all=rowsFor(selected,datasets[source]);
 const q=caps(search.value);const rows=all.filter(row=>row.name.includes(q)||row.code.includes(q));
 count.textContent=q?rows.length+" / "+all.length+" REKOD":all.length+" REKOD";
 if(!rows.length){message(all.length?"TIADA PADANAN":"TIADA REKOD",all.length?"CUBA NAMA ATAU KOD LAIN.":"BELUM ADA REKOD YANG SEPADAN UNTUK SESI INI.");return}
 const table=document.createElement("table");table.className="data-table roster-table";
 const header=table.createTHead().insertRow();
 ["NAMA PESERTA","KOD PENYERTAAN"].forEach(label=>{const th=document.createElement("th");th.scope="col";th.textContent=label;header.append(th)});
 const body=table.createTBody();
 rows.forEach(row=>{const tr=body.insertRow();tr.insertCell().textContent=row.name;tr.insertCell().textContent=row.code});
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
render();load();
// Refresh on the next minute while the page remains visible.
setInterval(()=>{if(document.visibilityState==="visible")load()},60000);
})();
