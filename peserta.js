"use strict";
(function(){
const SHEET_ID="1QsjUOcupOri89SmyKEAzH2rGTGJ0mv4F7RsITx4MH-g";
const GIDS={s1:"1950531016",s2:"1720398925",open:"1051496094"};
const CAPACITY=128;
const root=document.getElementById("rosterResults");if(!root)return;
const tabs=document.getElementById("rosterTabs"),search=document.getElementById("rosterSearch"),
refresh=document.getElementById("rosterRefresh"),status=document.getElementById("rosterStatus"),count=document.getElementById("rosterCount"),notice=document.getElementById("rosterNotice");
const params=new URLSearchParams(location.search);
let selected=({OPEN:"open",S2:"s2",S1:"s1",U12:"s1"})[(params.get("category")||"").toUpperCase()]||"s1";
let datasets={s1:null,s2:null,open:null},errors={},loaded={},busy=false,sequence=0;
const caps=value=>String(value??"").trim().toUpperCase();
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
   const rows=response.table.rows.map(row=>({name:caps(get(row,0)),code:caps(get(row,1))}))
     .filter(row=>row.name&&row.name!=="NAMA PESERTA"&&row.name!=="NAMA");
   resolve(rows);
  };
  const url=new URL("https://docs.google.com/spreadsheets/d/"+SHEET_ID+"/gviz/tq");
  url.searchParams.set("gid",gid);url.searchParams.set("headers","1");
  // Read only names and participation codes. No emails or other columns are requested.
  url.searchParams.set("tq","select B,D");
  url.searchParams.set("tqx","out:json;responseHandler:"+callback);
  url.searchParams.set("_",String(Date.now()));
  script.src=url.href;script.async=true;script.onerror=fail;timeout=setTimeout(fail,15000);document.head.append(script);
 });
}
function codeParts(code){
 if(!code)return [];
 return code.split(/[\s,;\/|+&]+/).map(caps).filter(Boolean);
}
// Each session has its own source tab. One distinct valid participation code = one slot.
// A blank, malformed, misplaced or duplicate code is flagged; not guessed or double-counted.
function summarise(rows,source){
 const result={names:[],slots:0,uncertain:false};
 const seen=new Set();
 const pattern=source==="open"?/^T\d+$/:source==="s1"?/^S1\d+$/:/^S2\d+$/;
 for(const row of rows||[]){
  const codes=codeParts(row.code);
  if(!codes.length)result.uncertain=true;
  let slots=0;
  for(const code of codes){
   if(!pattern.test(code)||seen.has(code)){result.uncertain=true;continue}
   seen.add(code);slots++;
  }
  if(slots>0){result.names.push(row.name);result.slots+=slots}
 }
 return result;
}
function updateCapacity(key,entry){
 const card=tabs.querySelector('button[data-cat="'+key+'"]');
 if(!card)return;
 const fill=card.querySelector(".capacity-fill");
 if(!fill)return;
 card.classList.toggle("capacity-unavailable",!entry);
 fill.style.width=entry?Math.min(100,Math.max(0,entry.slots/CAPACITY*100))+"%":"0%";
}
function showStats(){
 const out={};
 for(const key of ["s1","s2","open"]){
  if(datasets[key])out[key]=summarise(datasets[key],key);
 }
 for(const key of ["s1","s2","open"]){
  const source=key,entry=out[key],registered=tabs.querySelector('[data-registration="'+key+'"]'),vacancy=tabs.querySelector('[data-vacancy="'+key+'"]');
  updateCapacity(key,entry);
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
 const source=selected;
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
