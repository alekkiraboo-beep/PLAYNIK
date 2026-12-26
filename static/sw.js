const RELEASE='playnik-admin-3.0.0';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('playnik-')&&key!==RELEASE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('push',e=>{let d={title:'PLAYNIK',body:'Новое уведомление'};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.title,{body:d.body,icon:'/static/icon-192.png',tag:'playnik-'+Date.now()}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(c=>c.length?c[0].focus():self.clients.openWindow('/')))});
