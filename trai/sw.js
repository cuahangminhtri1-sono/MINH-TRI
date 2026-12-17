/* Trại Gà Pro · service worker · 2026-12-18-TGP11
   NETWORK-FIRST: luôn lấy bản mới, mất mạng dùng bản đã lưu. Phạm vi riêng /GA-NOI/trai/ — không đụng Gà Nòi.
   Chỉ xoá bộ đệm CŨ CỦA CHÍNH Trại (tên bắt đầu "trai-"), không xoá bộ đệm của app khác cùng tên miền. */
var CACHE = "trai-v11";
self.addEventListener("install", function(){ self.skipWaiting(); });
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.map(function(k){ return (k.indexOf("trai-") === 0 && k !== CACHE) ? caches.delete(k) : null; }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("message", function(e){ if(e && e.data === "capNhat") self.skipWaiting(); });
self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  var url; try{ url = new URL(req.url); }catch(err){ return; }
  if(url.origin !== self.location.origin) return;
  if(url.pathname.indexOf(new URL(self.registration.scope).pathname) !== 0) return;
  e.respondWith(
    fetch(req).then(function(res){
      if(res && res.ok){ var copy = res.clone(); caches.open(CACHE).then(function(c){ try{ c.put(req, copy); }catch(err){} }); }
      return res;
    }).catch(function(){
      return caches.match(req).then(function(hit){
        if(hit) return hit;
        if(req.mode === "navigate") return caches.match(self.registration.scope).then(function(h){ return h || caches.match(self.registration.scope + "index.html"); })
          .then(function(h){ return h || new Response("Mất mạng — mở lại khi có mạng", { status:503, headers:{ "Content-Type":"text/plain; charset=utf-8" } }); });
        return new Response("", { status:504, statusText:"offline" });
      });
    })
  );
});
