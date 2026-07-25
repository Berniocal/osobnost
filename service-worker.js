const CACHE_VERSION='osobnosti-pwa-v2';
const SHELL=[
  './',
  './index.html',
  './manifest.webmanifest',
  './enhancements.css',
  './enhancements.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-192.png',
  './icons/maskable-512.png'
];
const REMOTE_CACHE='osobnosti-remote-v1';

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_VERSION).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==CACHE_VERSION&&key!==REMOTE_CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
      .then(()=>self.clients.matchAll({type:'window'}))
      .then(clients=>Promise.all(clients.map(client=>client.navigate(client.url).catch(()=>null))))
  );
});

async function trimCache(cacheName,maxItems){
  const cache=await caches.open(cacheName);
  const keys=await cache.keys();
  while(keys.length>maxItems)await cache.delete(keys.shift());
}

async function addEnhancements(response){
  const text=await response.text();
  let html=text;
  if(!html.includes('enhancements.css'))html=html.replace('</head>','<link rel="stylesheet" href="./enhancements.css"></head>');
  if(!html.includes('enhancements.js'))html=html.replace('</body>','<script src="./enhancements.js"></script></body>');
  const headers=new Headers(response.headers);
  headers.set('content-type','text/html; charset=utf-8');
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('etag');
  return new Response(html,{status:response.status,statusText:response.statusText,headers});
}

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);

  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      let response;
      try{
        response=await fetch(request);
        if(response.ok)caches.open(CACHE_VERSION).then(cache=>cache.put('./index.html',response.clone()));
      }catch{
        response=await caches.match('./index.html');
      }
      return response?addEnhancements(response):Response.error();
    })());
    return;
  }

  if(url.origin===self.location.origin){
    event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
      if(response.ok)caches.open(CACHE_VERSION).then(cache=>cache.put(request,response.clone()));
      return response;
    })));
    return;
  }

  if(/(^|\.)wikipedia\.org$|(^|\.)wikimedia\.org$|(^|\.)wikidata\.org$/.test(url.hostname)){
    event.respondWith(caches.match(request).then(cached=>{
      const network=fetch(request).then(response=>{
        if(response.ok||response.type==='opaque')caches.open(REMOTE_CACHE).then(cache=>cache.put(request,response.clone())).then(()=>trimCache(REMOTE_CACHE,100));
        return response;
      });
      return cached||network;
    }));
  }
});
