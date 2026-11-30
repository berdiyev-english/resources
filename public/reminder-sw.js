self.addEventListener('install',event=>{event.waitUntil(self.skipWaiting());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>/^bemat[-_]/i.test(key)).map(key=>caches.delete(key)));await self.clients.claim();})());});
// Keep navigation and API responses on the network. Do not keep an old index.html
// or cache personal learning data in a shared offline cache.
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.mode==='navigate'&&url.origin===self.location.origin&&url.pathname==='/index.html')event.respondWith(Promise.resolve(Response.redirect(new URL('/dashboard',self.location.origin).href,302)));});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});const tab=tabs.find(t=>new URL(t.url).origin===self.location.origin);if(tab){await tab.navigate('/dashboard');return tab.focus();}return self.clients.openWindow('/dashboard');})());});
