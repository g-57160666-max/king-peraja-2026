"use strict";
(()=>{
const q=id=>document.getElementById(id),cv=q("boothCanvas"),ctx=cv.getContext("2d");
const design={
 landscape:{crop:[38,164,862,704],area:{x:18,y:165,w:826,h:451},header:164},
 portrait:{crop:[931,94,571,801],area:{x:18,y:157,w:535,h:562},header:156}
};
const drawings={};
const files={board:"approved-frame.png",king:"king-peraja.webp",club:"peraja-bladers.webp",mabc:"mabc.webp"};
const assets={};
let photo=null, offX=0,offY=0,drag=null,fileURL=null,ready=false;
const video=q("cameraVideo"),cameraPanel=q("cameraPanel"),cameraStatus=q("cameraStatus");
let stream=null,requestId=0,facing="environment",cameraPending=false,liveRAF=0,lastDraw=0;
const liveSource=()=>stream&&video.readyState>=2&&video.videoWidth&&video.videoHeight?video:null;
const orientation=()=>q("boothOrientation").value;
const selected=()=>design[orientation()];
function line(c,points,color,width=1,glow=0){c.save();c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=width;c.strokeStyle=color;c.shadowColor=color;c.shadowBlur=glow;c.stroke();c.restore()}
function path(c,pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function logoHeader(c,w,h){
  // Rebuild the top plate in the approved geometry using the ORIGINAL supplied logos.
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#101915");g.addColorStop(.65,"#070b09");g.addColorStop(1,"#111a0c");
  c.fillStyle=g;c.fillRect(2,2,w-4,h-2);
  c.fillStyle="#121c16";path(c,[[3,54],[54,3],[w*.34,3],[w*.22,h],[3,h]]);c.fill();
  c.fillStyle="#0a100b";path(c,[[w-3,54],[w-54,3],[w*.66,3],[w*.78,h],[w-3,h]]);c.fill();
  line(c,[[3,3],[w-3,3],[w-3,h]],"#b4ff24",3,5);
  line(c,[[3,h],[3,3]],"#b4ff24",3,5);
  line(c,[[3,h-2],[48,h-34],[w*.31,h-34],[w*.36,h-4],[w*.64,h-4],[w*.69,h-34],[w-48,h-34],[w-3,h-2]],"#a5ff00",3,4);
  line(c,[[3,54],[54,3]],"#448b1a",1.4);
  line(c,[[w-3,54],[w-54,3]],"#448b1a",1.4);
  const center=w/2, crownW=Math.min(w*.38,h*1.32),crownH=crownW*495/700;
  // Crops remove only surrounding background; original artwork stays undistorted.
  c.save();c.globalCompositeOperation="screen";c.drawImage(assets.king,10,90,700,495,center-crownW/2,(h-crownH)/2,crownW,crownH);c.restore();
  const clubW=Math.min(w*.20,h*.88),clubX=w*.19-clubW/2,clubY=(h-clubW)/2;
  c.save();c.beginPath();c.ellipse(clubX+clubW/2,clubY+clubW/2,clubW/2,clubW/2,0,0,Math.PI*2);c.clip();c.drawImage(assets.club,13,8,1228,1190,clubX,clubY,clubW,clubW);c.restore();
  const mW=Math.min(w*.23,h*1.16),mH=mW*1040/1240,mX=w*.81-mW/2,mY=(h-mH)/2;
  c.save();c.translate(mX,mY);c.scale(mW/1240,mH/1040);
  path(c,[[2,310],[124,400],[144,245],[150,120],[330,42],[620,3],[900,43],[1090,120],[1105,260],[1125,400],[1238,310],[1204,525],[1125,700],[1200,750],[1135,920],[1000,917],[830,1000],[620,1040],[410,1000],[240,917],[105,920],[40,750],[115,700],[30,525]]);
  c.clip();c.drawImage(assets.mabc,20,125,1240,1040,0,0,1240,1040);c.restore();
}
function createFrame(key){
 const d=design[key], [sx,sy,w,h]=d.crop,c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(assets.board,sx,sy,w,h,0,0,w,h);
 // The approved proposal shows the photo window as a light checkerboard.
 // Remove only the connected neutral pixels of this window so the approved
 // black panther and spinning top stay in front of the uploaded photo.
 const im=x.getImageData(0,0,w,h),p=im.data,n=w*h,seen=new Uint8Array(n),queue=new Int32Array(n);
 let start=0,end=0;
 const a=d.area;
 function visit(i){
  if(i<0||i>=n||seen[i])return;seen[i]=1;
  const xx=i%w,yy=Math.floor(i/w);
  if(xx<10||xx>w-11||yy<d.header-17||yy>a.y+a.h+10)return;
  const b=i*4,r=p[b],g=p[b+1],bl=p[b+2],min=Math.min(r,g,bl),max=Math.max(r,g,bl);
  if(min<152||max-min>24)return;
  queue[end++]=i;p[b+3]=0;
 }
 visit(Math.floor(a.y+a.h*.45)*w+Math.floor(w/2));
 while(start<end){const i=queue[start++];if(i%w>0)visit(i-1);if(i%w<w-1)visit(i+1);visit(i-w);visit(i+w)}
 x.putImageData(im,0,0);
 logoHeader(x,w,d.header);
 return c;
}
function fit(a,source){const sw=source.videoWidth||source.width,sh=source.videoHeight||source.height,scale=Math.max(a.w/sw,a.h/sh)*Number(q("boothZoom").value),w=sw*scale,h=sh*scale;offX=Math.max(-(w-a.w)/2,Math.min((w-a.w)/2,offX));offY=Math.max(-(h-a.h)/2,Math.min((h-a.h)/2,offY));return{x:a.x+(a.w-w)/2+offX,y:a.y+(a.h-h)/2+offY,w,h}}
function render(frameOnly=false){
 const key=orientation(),d=selected();if(!d)return;const [,,w,h]=d.crop,scale=2;
 if(cv.width!==w*scale||cv.height!==h*scale){cv.width=w*scale;cv.height=h*scale}
 cv.parentElement.dataset.orientation=key;
 ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);
 if(!ready){ctx.fillStyle="#101b16";ctx.fillRect(0,0,w,h);ctx.fillStyle="#bdff32";ctx.textAlign="center";ctx.font="bold 19px Arial";ctx.fillText("Memuatkan bingkai…",w/2,h/2);return}
 // Draw the photo first, then lay the approved frame over it.
 if(!frameOnly){
  const a=d.area;
  ctx.save();ctx.beginPath();ctx.rect(a.x-17,a.y-18,a.w+34,a.h+37);ctx.clip();
  ctx.fillStyle="#14231b";ctx.fillRect(0,0,w,h);
  const source=liveSource()||photo;
  if(source){const f=fit(a,source);ctx.drawImage(source,f.x,f.y,f.w,f.h)}
  else{
   ctx.fillStyle="#202e26";ctx.fillRect(a.x,a.y,a.w,a.h);
   ctx.strokeStyle="#647a63";ctx.lineWidth=1.5;ctx.setLineDash([6,8]);ctx.strokeRect(a.x+22,a.y+22,a.w-44,a.h-44);ctx.setLineDash([]);
   ctx.fillStyle="#d7e8cc";ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 27px Arial";ctx.fillText("FOTO ANDA",w/2,a.y+a.h/2-8);
   ctx.font="15px Arial";ctx.fillStyle="#b3c7b0";ctx.fillText("Buka kamera atau pilih gambar",w/2,a.y+a.h/2+22);
  }
  ctx.restore();
 }
 ctx.drawImage(drawings[key],0,0);
}
function img(name){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>{assets[name]=i;res()};i.onerror=()=>rej(new Error(name));i.src="assets/booth/"+files[name]})}
function syncControls(){
 const chosen=!!selected(),busy=!!stream||cameraPending;
 q("boothLayout").hidden=!chosen;
 q("boothOrientation").disabled=busy;
 q("cameraStart").disabled=!chosen||!ready||busy;
 q("cameraCancel").hidden=!cameraPending;
 q("photo").disabled=q("nativePhoto").disabled=!chosen||busy;
 q("boothFrame").disabled=!chosen||!ready||busy;
 q("boothDownload").disabled=q("boothShare").disabled=!chosen||!ready||!photo||busy;
 q("cameraCapture").disabled=!ready||!liveSource();
 q("cameraSwitch").disabled=!liveSource();
 q("boothZoom").disabled=!chosen||(!photo&&!liveSource());
 cameraPanel.hidden=!stream;
 q("livePreviewNote").hidden=!stream;
 q("boothPreview").classList.toggle("is-live",!!stream);
}
syncControls();
Promise.all(Object.keys(files).map(img)).then(()=>{for(const key of Object.keys(design))drawings[key]=createFrame(key);ready=true;syncControls();render()}).catch(()=>{q("boothStatus").textContent="Bingkai tidak dapat dimuatkan. Sila muat semula halaman."});
// Draw the camera through the exact same canvas and crop as the final photo.
function drawLive(t=0){
 if(!stream){liveRAF=0;return}
 if(!lastDraw||t-lastDraw>=33){render();lastDraw=t}
 liveRAF=requestAnimationFrame(drawLive);
}
function stopCamera(message="Kamera telah ditutup."){
 requestId++;cameraPending=false;
 if(liveRAF){cancelAnimationFrame(liveRAF);liveRAF=0}lastDraw=0;
 if(stream){const old=stream;stream=null;old.getTracks().forEach(t=>t.stop())}
 video.pause();video.srcObject=null;
 cameraStatus.textContent=message;
 syncControls();render();
}
async function startCamera(){
 if(!selected()||!ready||cameraPending)return;
 stopCamera("Memohon kebenaran akses kamera…");
 const id=requestId;
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
  cameraStatus.textContent="Kamera langsung tidak disokong. Gunakan pilihan kamera telefon atau pilih gambar.";
  return;
 }
 cameraPending=true;syncControls();
 try{
  const incoming=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1920},height:{ideal:1080}}});
  if(id!==requestId){incoming.getTracks().forEach(t=>t.stop());return}
  stream=incoming;cameraPending=false;video.srcObject=stream;offX=offY=0;drag=null;q("boothZoom").value="1";
  syncControls();await video.play();
  if(id!==requestId)return;
  syncControls();
  cameraStatus.textContent="Kamera aktif dengan bingkai pilihan. Tekan Ambil gambar apabila bersedia.";
  drawLive();
  if(window.matchMedia("(max-width:720px)").matches)q("boothPreview").scrollIntoView({block:"start",behavior:"auto"});
  stream.getVideoTracks().forEach(t=>t.addEventListener("ended",()=>{if(id===requestId)stopCamera("Kamera tidak lagi tersedia. Buka semula jika perlu.")},{once:true}));
 }catch(e){
  if(id!==requestId)return;
  stopCamera(e.name==="NotAllowedError"?"Akses kamera tidak dibenarkan. Benarkan kamera di tetapan pelayar atau gunakan pilihan kamera telefon.":e.name==="NotFoundError"?"Kamera tidak dijumpai. Pilih gambar atau gunakan peranti yang mempunyai kamera.":"Kamera tidak dapat dibuka. Cuba semula atau pilih gambar.");
 }
}
video.addEventListener("loadeddata",()=>{if(stream)syncControls()});
video.addEventListener("resize",()=>{if(stream)syncControls()});
q("cameraStart").addEventListener("click",startCamera);
q("cameraStop").addEventListener("click",()=>stopCamera());
q("cameraCancel").addEventListener("click",()=>stopCamera("Permintaan kamera dibatalkan."));
q("cameraSwitch").addEventListener("click",()=>{facing=facing==="environment"?"user":"environment";startCamera()});
function setPhoto(source,preservePosition=false){
 if(fileURL){URL.revokeObjectURL(fileURL);fileURL=null}
 photo=source;drag=null;if(!preservePosition){offX=offY=0;q("boothZoom").value="1";}syncControls();
 q("boothStatus").textContent="Foto sedia untuk dimuat turun.";render();
}
q("cameraCapture").addEventListener("click",()=>{
 if(!ready||!liveSource())return;
 const still=document.createElement("canvas");still.width=video.videoWidth;still.height=video.videoHeight;
 try{still.getContext("2d").drawImage(video,0,0,still.width,still.height)}
 catch{cameraStatus.textContent="Gambar tidak dapat diambil. Cuba sekali lagi.";return}
 const position={x:offX,y:offY,zoom:q("boothZoom").value};
 stopCamera("Gambar telah diambil. Laraskan bingkai atau ambil gambar baharu.");
 offX=position.x;offY=position.y;q("boothZoom").value=position.zoom;
 q("photo").value=q("nativePhoto").value="";setPhoto(still,true);
});
function loadFile(input){
 const f=input.files[0];if(!selected()||!f)return;
 stopCamera("Gambar dipilih daripada peranti.");
 if(fileURL)URL.revokeObjectURL(fileURL);photo=null;offX=offY=0;
 q("boothDownload").disabled=q("boothShare").disabled=true;q("boothStatus").textContent="Memuatkan gambar…";render();
 const selectedURL=URL.createObjectURL(f);fileURL=selectedURL;const i=new Image();
 i.onload=()=>{if(fileURL!==selectedURL)return;setPhoto(i)};
 i.onerror=()=>{if(fileURL!==selectedURL)return;URL.revokeObjectURL(selectedURL);fileURL=null;input.value="";q("boothStatus").textContent="Format foto tidak dapat dibaca. Cuba JPG atau PNG.";render()};
 i.src=selectedURL;
}
q("photo").addEventListener("change",()=>loadFile(q("photo")));
q("nativePhoto").addEventListener("change",()=>loadFile(q("nativePhoto")));
window.addEventListener("pagehide",()=>stopCamera());

q("boothOrientation").addEventListener("change",()=>{if(stream||cameraPending)return;offX=offY=0;syncControls();cameraStatus.textContent="Bingkai dipilih. Buka kamera atau pilih gambar.";render()});
q("boothZoom").addEventListener("input",()=>render());
cv.addEventListener("pointerdown",e=>{if((!photo&&!liveSource())||!ready)return;drag={x:e.clientX,y:e.clientY,ox:offX,oy:offY};cv.setPointerCapture(e.pointerId)});
cv.addEventListener("pointermove",e=>{if(!drag)return;const factor=selected().crop[2]/cv.getBoundingClientRect().width;offX=drag.ox+(e.clientX-drag.x)*factor;offY=drag.oy+(e.clientY-drag.y)*factor;render()});
["pointerup","pointercancel","lostpointercapture"].forEach(t=>cv.addEventListener(t,()=>drag=null));
q("boothReset").onclick=()=>{stopCamera();q("nativePhoto").value="";if(fileURL)URL.revokeObjectURL(fileURL);photo=null;fileURL=null;offX=offY=0;q("photo").value="";q("boothZoom").value="1";q("boothDownload").disabled=q("boothShare").disabled=true;q("boothStatus").textContent="";syncControls();render()};
function blob(){return new Promise(resolve=>cv.toBlob(resolve,"image/png"))}
function save(b,name){const a=document.createElement("a"),u=URL.createObjectURL(b);a.href=u;a.download=name;a.style.display="none";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
const name=(kind)=>"KING-PERAJA-2026-"+orientation()+"-"+kind+".png";
q("boothDownload").onclick=async()=>{if(!ready||!photo||stream||cameraPending)return;const b=await blob();if(b){save(b,name("Photo"));q("boothStatus").textContent="Fail PNG sedia melalui muat turun pelayar."}else q("boothStatus").textContent="Gagal menghasilkan foto. Sila cuba semula."};
q("boothShare").onclick=async()=>{if(!ready||!photo||stream||cameraPending)return;try{const b=await blob();if(!b)return;const f=new File([b],name("Photo"),{type:"image/png"});if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f],title:"KING PERAJA 2026"});else{save(b,f.name);q("boothStatus").textContent="Foto dimuat turun untuk dikongsi secara manual."}}catch(e){if(e.name!=="AbortError")q("boothStatus").textContent="Gunakan pilihan muat turun untuk berkongsi."}};
q("boothFrame").onclick=async()=>{if(!ready||!selected()||stream||cameraPending)return;render(true);const b=await blob();render();if(b){save(b,name("Frame"));q("boothStatus").textContent="Bingkai PNG sedia melalui muat turun pelayar."}else q("boothStatus").textContent="Gagal menghasilkan bingkai. Sila cuba semula."};
})();
