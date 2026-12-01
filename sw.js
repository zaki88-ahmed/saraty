/* Old Arabic-only Saraty: this URL now redirects to ../saraty-en/. This worker only cleans up the old caches. */
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.map(function(x){return caches.delete(x)}))}).then(function(){return self.registration.unregister()}).then(function(){return self.clients.matchAll({type:'window'})}).then(function(cs){cs.forEach(function(c){try{c.navigate('../saraty-en/?from=old')}catch(e){}})}))});
