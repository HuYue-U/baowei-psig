const integrity='sha256-a1K1Sa762gmzps4NdNjmD5md6EO9pAsz5ySrExsxIBk=';
// 只接管本游戏的入口。缓存完整且校验通过的版本，不拦截同一域名下的其他网站。
const home = self.registration.scope;
const cacheName = 'wanyao-laixi-home';
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    // 首次访问尽量复用刚下载的网页。旧缓存与新版本不符时才回源。
    const index = await fetch(home,{cache:'force-cache',integrity})
      .catch(()=>fetch(home,{cache:'no-cache',integrity}));
    if (!index.ok || index.redirected) throw Error('入口未就绪');
    await (await caches.open(cacheName)).put(home,index);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const {request} = event;
  if (request.method!=='GET' || request.mode!=='navigate') return;
  if (request.url!==home && request.url!==home+'index.html') return;
  event.respondWith(caches.match(home,{cacheName}).then(hit=>hit || fetch(request)));
});
