/* Lets the app open without signal. */
const C="logbook-v2",FB="https://www.gstatic.com/firebasejs/13.5.1/";
const SHELL=["./","manifest.json","icon-192.png","icon-512.png"],LIBS=["app","auth","firestore"].map(x=>FB+"firebase-"+x+".js");
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})));await Promise.all(LIBS.concat("firebase-config.txt").map(u=>c.add(u).catch(()=>{})));self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("logbook-")&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
  const own=u.origin===location.origin,lib=r.url.startsWith(FB),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!own&&!lib&&!font)return;
  const key=r.mode==="navigate"?"./":r;
  e.respondWith((async()=>{const c=await caches.open(C),hit=await c.match(key);
    const net=()=>fetch(own?(r.mode==="navigate"?r.url:r):r,own?{cache:"no-cache"}:{}).then(x=>{if(x.ok||x.type==="opaque")c.put(key,x.clone());return x});
    if(r.mode==="navigate"||u.pathname.endsWith("firebase-config.txt")){ /* newest first, so updates show straight away; the saved copy if signal is slow or gone */
      try{return await(hit?Promise.race([net(),new Promise((_,j)=>setTimeout(j,3000))]):net())}catch(x){return hit||Response.error()}}
    if(hit){if(own)e.waitUntil(net().catch(()=>{}));return hit}
    return net()})())});
