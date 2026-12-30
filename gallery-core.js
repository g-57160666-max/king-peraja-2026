(function(root){
"use strict";
const MB=1024*1024, LIMITS={image:10*MB,caption:200,page:12,edge:1600,target:500*1024,thumb:150*1024};
const SOURCE="king-peraja-official-booth-v33";
function validateDraft(d){
 if(!d||d.source!==SOURCE||!["portrait","landscape"].includes(d.orientation)||!(d.blob instanceof Blob)||d.blob.type!=="image/png"||d.blob.size<=0||d.blob.size>LIMITS.image)throw Error("Gunakan gambar berbingkai daripada Photo Booth rasmi sahaja.");
}
function validate(d,caption=""){
 validateDraft(d);
 if(typeof caption!=="string"||!caption.trim())throw Error("Sila masukkan caption.");
 if(caption.trim().length>LIMITS.caption)throw Error("Caption melebihi 200 aksara.");
}
function fit(w,h,edge){const scale=Math.min(1,edge/Math.max(w,h));return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))]}
async function budget(encode,edge,max){for(const e of [edge,Math.round(edge*.8),Math.round(edge*.64),Math.round(edge*.5)])for(const q of [.82,.68,.54,.42]){const b=await encode(e,q);if(b&&b.size<=max)return b}throw Error("Gambar tidak dapat dimampatkan kepada had saiz.")}
function open(){return new Promise((resolve,reject)=>{const r=indexedDB.open("king-peraja-framed-gallery-demo-v2",1);r.onupgradeneeded=()=>{const db=r.result;db.createObjectStore("meta",{keyPath:"id"});db.createObjectStore("media",{keyPath:"id"});db.createObjectStore("draft")};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function tx(stores,mode,fn){const db=await open();return new Promise((resolve,reject)=>{const t=db.transaction(stores,mode);let val;try{val=fn(t)}catch(e){t.abort();reject(e)}t.oncomplete=()=>{db.close();resolve(typeof val==="function"?val():val)};t.onerror=t.onabort=()=>{db.close();reject(t.error||Error("Storan peranti tidak tersedia."))}})}
function get(store,key){return tx([store],"readonly",t=>{let r=t.objectStore(store).get(key);return ()=>r.result})}
function saveFramed(d,caption,x){validate(d,caption);if(x.blob.type!=="image/jpeg"||x.thumb.type!=="image/jpeg"||x.blob.size>LIMITS.target||x.thumb.size>LIMITS.thumb)throw Error("Format gambar atau saiz tidak sah.");const id=Date.now().toString().padStart(14,"0")+"-"+crypto.randomUUID();return tx(["meta","media","draft"],"readwrite",t=>{t.objectStore("meta").put({id,kind:"image",source:SOURCE,orientation:d.orientation,caption:caption.trim()});t.objectStore("media").put({id,blob:x.blob,thumb:x.thumb});t.objectStore("draft").delete("booth")})}
function list(before){return tx(["meta"],"readonly",t=>{let items=[];const r=t.objectStore("meta").openCursor(before?IDBKeyRange.upperBound(before,true):null,"prev");r.onsuccess=()=>{let c=r.result;if(c&&items.length<12){items.push(c.value);c.continue()}};return ()=>items})}
function remove(id){return tx(["meta","media"],"readwrite",t=>{t.objectStore("meta").delete(id);t.objectStore("media").delete(id)})}
function draft(blob,orientation){const d={blob,orientation,source:SOURCE};validateDraft(d);return tx(["draft"],"readwrite",t=>{t.objectStore("draft").put(d,"booth")})}
function clearDraft(){return tx(["draft"],"readwrite",t=>{t.objectStore("draft").delete("booth")})}
const api={LIMITS,SOURCE,validateDraft,validate,fit,budget,get,saveFramed,list,remove,draft,clearDraft};
if(typeof module==="object"&&module.exports)module.exports=api;else root.KPGallery=api;
})(typeof window==="undefined"?this:window);
