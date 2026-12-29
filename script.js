"use strict";
const config=window.TOURNAMENT;
const $=id=>document.getElementById(id);
const date=new Date(config.countdownTo).getTime();
// Seven-segment digital clock: visible segments plus an accessible text value.
const digitSegments=["abcdef","bc","abdeg","abcdg","bcfg","acdfg","acdefg","abc","abcdefg","abcdfg"];
function showDigital(el,value){
 const text=String(value).padStart(2,"0");
 if(el.dataset.value===text)return;
 el.dataset.value=text;
 const digits=document.createElement("span");digits.className="digital-digits";digits.setAttribute("aria-hidden","true");
 for(const character of text){
  const digit=document.createElement("span");digit.className="digital-digit";
  for(const segment of "abcdefg"){const bar=document.createElement("i");bar.className="segment seg-"+segment+(digitSegments[Number(character)].includes(segment)?" on":"");digit.append(bar)}
  digits.append(digit);
 }
 const accessible=document.createElement("span");accessible.className="sr-only";accessible.textContent=text;el.replaceChildren(accessible,digits);
}
function countdown(){
  const remaining=Math.max(0,date-Date.now()); const seconds=Math.floor(remaining/1000);
  for(const [id,value] of Object.entries({days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,mins:Math.floor(seconds/60)%60,secs:seconds%60})) showDigital($(id),value);
  if(remaining===0) $("countNote").textContent="Waktu permulaan sesi pertama telah tiba atau berlalu.";
}
if($("days")){countdown();setInterval(countdown,1000)}
function tabs(id,fn){const element=$(id);if(!element)return;element.addEventListener("click",e=>{const b=e.target.closest("button[data-cat]");if(!b)return;for(const x of element.querySelectorAll("button")){const active=x===b;x.classList.toggle("active",active);x.setAttribute("aria-pressed",String(active))}fn(b.dataset.cat)})}
function empty(target,title,desc){target.replaceChildren();const root=document.createElement("div");root.className="empty";const icon=document.createElement("span");icon.className="symbol";icon.setAttribute("aria-hidden","true");icon.textContent="◇";const strong=document.createElement("strong");strong.textContent=title;const p=document.createElement("span");p.textContent=desc;root.append(icon,strong,p);target.append(root)}
function table(target,headings,rows){target.replaceChildren();const t=document.createElement("table");t.className="data-table";const h=t.createTHead().insertRow();headings.forEach(x=>{const c=document.createElement("th");c.scope="col";c.textContent=x;h.append(c)});const body=t.createTBody();rows.forEach(row=>{const tr=body.insertRow();row.forEach(x=>{tr.insertCell().textContent=x})});target.append(t)}
// Product photography: supplied event assets and matching web listings.
const productPhotos={
 "CX-20":{name:"Customize Set C",src:"assets/products/cx-20.webp",source:"assets/products/cx-20.webp"},
 "CX-16":{name:"Start Dash Set C",src:"assets/products/cx-16.png",source:"https://item.rakuten.co.jp/kindness/compass1777126768/"},
 "UX-10":{name:"Customize Set U",src:"assets/products/ux-10.png",source:"https://www.ebay.com.sg/itm/116394401054"},
 "BX-54":{name:"BX-54",src:"assets/products/bx-54.webp",source:"assets/products/bx-54.webp"},
 "UX-15":{name:"Shark Scale Deck Set",src:"assets/products/ux-15.webp",source:"assets/products/ux-15.webp"},
 "UX-03":{name:"Wizard Rod",src:"assets/products/ux-03.png",source:"https://en.chitoroshop.com/products/beyblade-x-ux-03-wizard-rod-5-70db"},
 "CX-20 parts":{name:"Komponen rawak sahaja (gambar set rujukan)",src:"assets/products/cx-20.webp",source:"assets/products/cx-20.webp"}
};
const prizeModels={U12:[["CX-20","CX-16"],["UX-10","BX-54"],["UX-15","BX-54"],["UX-03"]],Open:[["CX-20"],["UX-10"],["UX-15"],["CX-20 parts"]]};
function productGallery(codes){
 const gallery=document.createElement("div");gallery.className="product-gallery";
 codes.forEach(code=>{
   const product=productPhotos[code];const link=document.createElement("a");link.className="product-card";link.href=product.source;link.target="_blank";link.rel="noopener";link.title=product.crop?"Lihat gambar pada poster rasmi":"Lihat sumber gambar produk";
   const tile=document.createElement("div");tile.className="product-photo"+(product.crop?" crop-"+product.crop:"");const img=document.createElement("img");img.src=product.src;img.alt="Beyblade X "+code+" "+product.name;img.loading="lazy";tile.append(img);
   const label=document.createElement("strong");label.textContent=code==="CX-20 parts"?"CX-20 (Random parts)":code;
   const sub=document.createElement("span");sub.textContent=product.crop?"Gambar poster rasmi":product.name;
   link.append(tile,label,sub);gallery.append(link);
 });return gallery;
}
function prizes(cat){
  const root=$("podium"), extra=$("prizeExtra");root.replaceChildren();extra.replaceChildren();
  const data=config.prizes[cat]||[];
  $("prizeNote").textContent=cat==="U12"?"Hadiah rasmi kategori U12, mengikut poster kejohanan.":"Hadiah rasmi kategori OPEN, mengikut poster kejohanan.";
  root.classList.toggle("with-artwork",cat==="U12");
  function card(x){
    const a=document.createElement("article");a.className="prize prize-artwork";
    const h=document.createElement("h3");h.textContent=x.label;
    const link=document.createElement("a");link.href=x.image;link.target="_blank";link.rel="noopener";link.className="prize-image";
    const img=document.createElement("img");img.src=x.image;img.alt=(x.rank<=3?"Trofi ":"Medal ")+x.label+" U12 KING PERAJA 2026";img.loading="lazy";img.width=1254;img.height=1254;link.append(img);
    const cash=document.createElement("strong");cash.className="prize-cash";cash.textContent=x.cash;
    const p=document.createElement("p");p.textContent=x.items.join(" + ");
    a.append(h,link,cash,p);if(x.rank<=3)a.append(productGallery(prizeModels.U12[x.rank-1]));return a;
  }
  if(cat==="U12"){
    data.slice(0,3).forEach(x=>root.append(card(x)));
    const heading=document.createElement("h3");heading.className="medal-heading";heading.textContent="Kedudukan ke-4 hingga ke-8";
    const note=document.createElement("p");note.className="medal-note";note.textContent="Setiap pemenang menerima RM50 + UX03 + Medal.";
    const grid=document.createElement("div");grid.className="medal-grid";data.slice(3).forEach(x=>grid.append(card(x)));
    const poster=document.createElement("a");poster.className="button secondary poster-link";poster.href="assets/u12/poster.webp";poster.target="_blank";poster.rel="noopener";poster.textContent="Lihat poster rasmi U12";
    const shared=document.createElement("div");shared.className="shared-product";shared.append(productGallery(prizeModels.U12[3]));extra.append(heading,note,shared,grid,poster);
  }else{
    data.slice(0,3).forEach((x,i)=>{
      const a=document.createElement("article");a.className="prize open-prize";
      const h=document.createElement("h3");h.textContent=x.label;
      const cash=document.createElement("strong");cash.className="prize-cash";cash.textContent=x.cash;
      const p=document.createElement("p");p.textContent=x.items.join(" + ");
      a.append(h,cash,p,productGallery(prizeModels.Open[i]));root.append(a);
    });
    const rest=document.createElement("article");rest.className="open-extra-prize";
    const heading=document.createElement("h3");heading.textContent="4th–8th Place";
    const note=document.createElement("p");note.textContent=data[3].items.join(" + ");
    rest.append(heading,note,productGallery(prizeModels.Open[3]));
    const official=document.createElement("div");official.className="open-poster";
    const link=document.createElement("a");link.href="assets/open/poster.webp";link.target="_blank";link.rel="noopener";link.className="open-poster-image";
    const img=document.createElement("img");img.src="assets/open/poster.webp";img.alt="Poster rasmi KING PERAJA 2026 OPEN Category, termasuk hadiah dan kod QR pendaftaran";img.loading="lazy";img.width=663;img.height=943;link.append(img);
    const caption=document.createElement("p");caption.textContent="Poster rasmi kategori OPEN";
    official.append(link,caption);
    extra.append(rest,official);
  }
}
function results(cat){const rows=config.results.filter(x=>x.category===cat).sort((a,b)=>a.place-b.place);if(!rows.length)empty($("results"),"Keputusan belum diumumkan","Keputusan rasmi akan dikemas kini di sini.");else table($("results"),["Kedudukan","Nama peserta"],rows.map(x=>[x.place,x.name]))}
tabs("prizeTabs",prizes);tabs("resultTabs",results);
if($("podium"))prizes("U12");
if($("results"))results("U12");

$("menuBtn").addEventListener("click",()=>{const active=$("nav").classList.toggle("show");$("menuBtn").setAttribute("aria-expanded",String(active))});document.querySelectorAll("nav a").forEach(a=>a.addEventListener("click",()=>{$("nav").classList.remove("show");$("menuBtn").setAttribute("aria-expanded","false")}));
$("calendar")?.addEventListener("click",()=>{const stamp=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//KING PERAJA//Tournament//MS","BEGIN:VEVENT","UID:king-peraja-2026@tournament","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:20261231","DTEND;VALUE=DATE:20270101","SUMMARY:KING PERAJA 2026 Beyblade X Tournament","LOCATION:Pusat Aktiviti Pelajar (PAP) UMPSA Kampus Pekan\\, Pahang","END:VEVENT","END:VCALENDAR",""].join("\r\n");const url=URL.createObjectURL(new Blob([ics],{type:"text/calendar;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="KING-PERAJA-2026.ics";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$("share").addEventListener("click",async()=>{try{if(navigator.share){await navigator.share({title:"KING PERAJA 2026",url:location.href});return}if(navigator.clipboard){await navigator.clipboard.writeText(location.href);$("shareStatus").textContent="Pautan telah disalin.";return}}catch(e){if(e.name==="AbortError")return}$("shareStatus").textContent="Salin pautan daripada bar alamat pelayar untuk dikongsi."});

// Four official Challonge links supplied by the organiser.
for(const mount of document.querySelectorAll("[data-challonge]")){
 const value=config.challonge?.[mount.dataset.challonge];
 if(!value)continue;
 try{
  const url=new URL(value);
  if(url.protocol!=="https:"||!(url.hostname==="challonge.com"||url.hostname.endsWith(".challonge.com")))continue;
  const link=document.createElement("a");link.className="button";link.href=url.href;link.target="_blank";link.rel="noopener";link.textContent="Lihat kedudukan di Challonge";
  mount.replaceChildren(link);
 }catch{}
}

// One modal, three tickets; open immediately and rotate every three seconds.
const lucky=$("luckyDraw");
if(lucky){
 const tickets=Array.from(lucky.querySelectorAll("[data-ticket]"));
 const label=$("luckyLabel"),pause=$("luckyPause"),closeButton=$("luckyClose");
 const titles=["GOLDEN TICKET","SILVER TICKET","EMERALD TICKET"];
 let active=0,paused=false,timer=null;
 const isOpen=()=>lucky.hasAttribute("open");
 function stop(){if(timer!==null){clearInterval(timer);timer=null}}
 function schedule(){stop();if(isOpen()&&!paused&&document.visibilityState!=="hidden")timer=setInterval(()=>select(active+1),3000)}
 function select(i){active=(i+tickets.length)%tickets.length;tickets.forEach((img,n)=>{img.hidden=n!==active});label.textContent=titles[active]+" · "+(active+1)+"/"+tickets.length}
 function setPaused(value){paused=value;pause.textContent=paused?"SAMBUNG":"JEDA";pause.setAttribute("aria-pressed",String(paused));pause.setAttribute("aria-label",paused?"Sambung pertukaran automatik":"Jeda pertukaran automatik");schedule()}
 function show(){
  if(isOpen())return;
  select(0);
  try{if(typeof lucky.showModal==="function")lucky.showModal();else lucky.setAttribute("open","")}catch{lucky.setAttribute("open","")}
  setPaused(false);closeButton.focus();
 }
 function afterClose(){stop();$("luckyOpen").focus({preventScroll:true})}
 function close(){if(!isOpen())return;if(typeof lucky.close==="function")lucky.close();else {lucky.removeAttribute("open");afterClose()}}
 closeButton.addEventListener("click",close);
 $("luckyOpen").addEventListener("click",show);
 $("luckyPrev").addEventListener("click",()=>{select(active-1);schedule()});
 $("luckyNext").addEventListener("click",()=>{select(active+1);schedule()});
 pause.addEventListener("click",()=>setPaused(!paused));
 lucky.addEventListener("click",e=>{if(e.target===lucky)close()});
 lucky.addEventListener("cancel",e=>{e.preventDefault();close()});
 lucky.addEventListener("close",afterClose);
 document.addEventListener("visibilitychange",schedule);
 // Do not block the modal on an image load event, including cached or slow images.
 function welcome(){try{if(sessionStorage.getItem("kingPerajaLuckyDrawV26"))return;sessionStorage.setItem("kingPerajaLuckyDrawV26","1")}catch{}show()}
 welcome();
}
