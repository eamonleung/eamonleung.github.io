const CACHE='private-atlas-v1-20261225';
const SHELL=['./','./index.html','./style.css','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./itinerary.enc.json'];
const absolute=p=>new URL(p,self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(SHELL.map(absolute));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('private-atlas-v')&&name!==CACHE)await caches.delete(name);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 const url=new URL(e.request.url);const plain=url.origin+url.pathname;
 const asset=SHELL.map(absolute).includes(plain);
 if(!asset&&e.request.mode!=='navigate')return;
 e.respondWith((async()=>{const cache=await caches.open(CACHE);const key=e.request.mode==='navigate'?absolute('./index.html'):plain;
  // New ciphertext when online, encrypted cached copy while offline.
  if(plain===absolute('./itinerary.enc.json')){try{const fresh=await fetch(e.request,{cache:'no-store'});if(fresh.ok){const test=await fresh.clone().json();if(test.v===1&&typeof test.ct==='string'){await cache.put(key,fresh.clone());return fresh}}}catch{}}
  return await cache.match(key)||await fetch(e.request);
 })());
});
self.addEventListener('message',e=>{if(e.data==='OFFLINE_CHECK')e.waitUntil((async()=>{const c=await caches.open(CACHE);let missing=[];for(const item of SHELL)if(!await c.match(absolute(item)))missing.push(item);e.ports[0]?.postMessage({ready:missing.length===0,missing})})())});
