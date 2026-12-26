self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.url.includes('supabase.co'))return;
e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open('agenda-v1').then(k=>k.put(r,c));return x}).catch(()=>caches.match(r)))});
