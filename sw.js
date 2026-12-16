/* Iktashif's opt-in offline copy. Never stores student work or external URLs. */
importScripts('./offline-list.js');
const {id, bytes, assets, packs} = self.IKTASHIF_OFFLINE;
const scope = self.registration.scope;
const prefix = `iktashif-offline:${new URL(scope).pathname}:`;
const active = prefix + id;
const marker = new URL('__offline_ready__', scope).href;
const urls = new Set(assets.map(([path]) => new URL(path, scope).href));
const full = 'full';
const choices = [full, ...Object.keys(packs)];
const cacheName = pack => pack === full ? active : `${active}:${pack}`;
let download;

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

async function readyCaches() {
  const names = (await caches.keys()).filter(name => name.startsWith(prefix)).reverse();
  const ordered = [...choices.map(cacheName), ...names];
  const result = [];
  for (const name of new Set(ordered)) {
    if (!names.includes(name)) continue;
    const cache = await caches.open(name);
    if (await cache.match(marker)) result.push({name, cache});
  }
  return result;
}

async function status() {
  const all = await readyCaches();
  const state = {};
  const isFull = name => !name.slice(prefix.length).includes(':');
  for (const pack of choices) {
    state[pack] = {
      bytes: pack === full ? bytes : packs[pack],
      ready: all.some(({name}) => isFull(name) || (pack !== full && name.endsWith(':'+pack))),
      current: all.some(({name}) => name === active || name === cacheName(pack)),
    };
  }
  return {type:'status', state, ...state[full]};
}

async function save(pack, report) {
  const name = cacheName(pack);
  const cache = await caches.open(name);
  if (await cache.match(marker)) return;
  const files = pack === full ? assets : assets.filter(item => !item[3] || item[3] === pack);
  const total = pack === full ? bytes : packs[pack];
  const reusable = (await readyCaches()).filter(x => choices.some(choice => x.name === cacheName(choice)));
  let next = 0, count = 0, saved = 0, failure;
  const abort = new AbortController();
  await Promise.all(Array.from({length:6}, async () => {
    while (!failure && next < files.length) {
      const [path, source, size] = files[next++];
      const key = new URL(path, scope).href;
      let timer;
      try {
        if (!await cache.match(key)) {
          const signal = AbortSignal.any ? AbortSignal.any([abort.signal, AbortSignal.timeout(60000)]) : abort.signal;
          if (!AbortSignal.any) timer = setTimeout(() => abort.abort(), 60000);
          let response;
          for (const entry of reusable) {
            response = await entry.cache.match(key);
            if (response) break;
          }
          response ||= await fetch(new URL(source, scope), {cache:'reload', mode:'same-origin', redirect:'error', signal});
          if (response.status !== 200) throw new Error('Offline asset unavailable');
          await cache.put(key, response);
        }
        saved += size;
        if (++count % 10 === 0 || count === files.length) report({type:'progress', saved, bytes:total});
      } catch (error) {
        failure ||= error;
        abort.abort();
      } finally { clearTimeout(timer); }
    }
  }));
  if (failure) throw failure;
  await cache.put(marker, new Response(id));
  const obsolete = other => {
    if (!other.startsWith(prefix) || other === name) return false;
    return pack === full || other.endsWith(':'+pack);
  };
  await Promise.all((await caches.keys()).filter(obsolete).map(other => caches.delete(other)));
}

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (!port || !event.source?.url?.startsWith(scope)) return;
  if (event.data === 'status') {
    event.waitUntil(status().then(x => port.postMessage(x), () => port.postMessage({type:'error'})));
    return;
  }
  const pack = event.data === 'download' ? full : event.data?.pack;
  if (!(event.data === 'download' || event.data?.type === 'download') || !choices.includes(pack)) return;
  if (download) { port.postMessage({type:'busy'}); return; }
  download = save(pack, x => port.postMessage(x)).finally(() => { download = null; });
  event.waitUntil(download.then(status).then(x => port.postMessage(x), () => port.postMessage({type:'error'})));
});

async function ranged(response, header) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  const body = await response.arrayBuffer();
  const length = body.byteLength;
  const unsatisfiable = () => new Response(null, {status:416, headers:{'Content-Range':`bytes */${length}`}});
  if (!match || (!match[1] && !match[2])) return unsatisfiable();
  const from = match[1] ? Number(match[1]) : Math.max(0,length - Number(match[2]));
  const to = match[1] && match[2] ? Math.min(Number(match[2]),length - 1) : length - 1;
  if (from > to || from >= length) return unsatisfiable();
  return new Response(body.slice(from,to+1), {status:206, headers:{
    'Content-Type':response.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Range':`bytes ${from}-${to}/${length}`, 'Content-Length':String(to-from+1), 'Accept-Ranges':'bytes'
  }});
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const key = new URL(request.url);
  key.search = '';
  key.hash = '';
  if (key.pathname.endsWith('/')) key.pathname += 'index.html';
  if (!urls.has(key.href)) return;
  event.respondWith((async () => {
    let networkError;
    try { return await fetch(request); } catch (error) { networkError = error; }
    let cached;
    for (const {cache} of await readyCaches()) {
      cached = await cache.match(key.href);
      if (cached) break;
    }
    if (!cached) throw networkError;
    const range = request.headers.get('Range');
    return range ? ranged(cached, range) : cached;
  })());
});
