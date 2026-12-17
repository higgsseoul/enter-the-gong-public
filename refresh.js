const documents=["/space/enter-the-gong/resonance/","/space/enter-the-gong/monument/","/","/start/","/space/","/work/","/project/","/scenes/","/composition/","/artists/","/performance/","/philosophy/","/process/","/lab/","/archive/","/visit/","/contact/","/site/enter-the-gong/home/","/site/enter-the-gong/enter/","/site/enter-the-gong/the-work/","/site/enter-the-gong/return-to-one/","/site/enter-the-gong/composition/","/site/enter-the-gong/artists/","/site/enter-the-gong/performance/","/site/enter-the-gong/philosophy/","/site/enter-the-gong/process/","/site/enter-the-gong/lab/","/site/enter-the-gong/archive/","/site/enter-the-gong/visit/","/site/enter-the-gong/contact/"];
// Only revalidate public top-level page navigations. Leave audio, textures and subframes alone.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||req.mode!=='navigate'||req.destination!=='document')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin)return;
 const path=url.pathname.replace(/index\.html$/,'').replace(/\/?$/,'/');
 if(!documents.includes(path))return;
 event.respondWith(fetch(req,{cache:'reload'}).catch(()=>fetch(req)));
});
