// A page for leaving notes. Two keys: GUEST_KEY can post and read, OWNER_KEY can also approve.
// /key/name serves a page out of the pages table, to anyone holding a key. sw.js keeps those pages for when there is no signal.
// Replies are written straight into the database, never through this page. Needs a D1 binding, DB.
const PAGE = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Garage Notes</title><style>
:root{--bg:#e9e6dc;--card:#fbfaf5;--ink:#22252b;--dim:#5d615f;--line:#c4c0b2;--go:#1f5a3c;--mark:#9a3324}
@media(prefers-color-scheme:dark){:root{--bg:#191b1e;--card:#24272b;--ink:#ecebe4;--dim:#a5a8a4;--line:#41454a;--go:#7fc79f;--mark:#e58a78}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif}main{max-width:640px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:26px;margin:0 0 4px}p{margin:0}.dim{color:var(--dim);font-size:15px}form{margin:20px 0 28px}label{font-weight:600;display:block;margin-bottom:6px}
textarea{width:100%;min-height:120px;padding:12px;font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:6px;resize:vertical}
button{font:inherit;font-weight:600;min-height:46px;padding:8px 18px;border-radius:6px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
button.go{background:var(--go);border-color:var(--go);color:var(--bg)}button:disabled{opacity:.5}:focus-visible{outline:3px solid var(--mark);outline-offset:2px}
form button{margin-top:8px}a.tool{flex:1 1 220px;padding:14px 16px;border-radius:6px;background:#f0c23b;color:#1d1a10;font-weight:700;text-decoration:none}article{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:14px 16px;margin-bottom:14px}
.t{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0}.r{border-top:1px dashed var(--line);margin-top:12px;padding-top:10px}.r b,.c{color:var(--go)}.m p,.m ul,.m ol{margin:8px 0}.m ul,.m ol{padding-left:22px}.m li{margin:6px 0}.m h2{font-size:18px;margin:20px 0 6px}.b{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#msg{color:var(--mark);min-height:1.5em;margin-top:6px}
</style></head><body><main><h1>Garage Notes</h1><p class="dim" id="intro"></p><form id="f" hidden><label for="x">New note</label><textarea id="x" maxlength="4000" placeholder="What did it do? What did you check? What was it really?"></textarea><button class="go">Post note</button></form><p id="msg" role="status"></p><div id="tools" class="b" style="margin:0 0 20px"></div><div id="list"></div></main><script>
const $=i=>document.getElementById(i);let key=location.hash.slice(1);try{if(key)localStorage.gn=key;else key=location.pathname.split('/')[1]||localStorage.gn||''}catch(e){key=key||location.pathname.split('/')[1]}
// Claude's text only: ## headings, - lists, **bold**. Everything goes in as text, never as HTML.
const fmt=(s,c)=>{const o=el('div',c);let ul;for(const l of s.split('\\n')){if(!l.trim()){ul=null;continue}const m=l.match(/^(## |- |\\d+\\. )?(.*)$/),h=m[1]==='## ',li=m[1]&&!h;let e;if(li){const t=m[1]==='- '?'ul':'ol';if(!ul||ul.localName!==t){ul=el(t);o.append(ul)}e=el('li');ul.append(e)}else{ul=null;e=el(h?'h2':'p');o.append(e)}m[2].split('**').forEach((x,i)=>x&&e.append(i%2?el('strong','',x):x))}return o};
let last='';const api=async(p,b)=>{const r=await fetch(p,{method:b?'POST':'GET',headers:{'x-key':key,'content-type':'application/json'},body:b&&JSON.stringify(b)});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Something went wrong. Try again.');return d};
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e},when=t=>new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
function draw(d){const own=d.role==='owner';$('f').hidden=own;$('intro').textContent=own?'Notes you allow can be answered by Claude, and the answer shows up on the other page too.':'Claude checks these notes a few times a day and answers here if they are about the game or fixing things. Anything else waits for approval first.';
const s=JSON.stringify(d);if(s===last)return;last=s;$('tools').replaceChildren(...(d.pages||[]).map(p=>{const a=el('a','tool',p.title);a.href='/'+key+'/'+p.name;return a}));const L=$('list');L.replaceChildren();if(!d.notes.length)L.append(el('p','dim','No notes yet.'));
for(const n of d.notes){const a=el('article');if(n.post){a.append(el('b','c','Claude'),el('p','dim',when(n.at)+(n.state==='posthid'?', hidden':'')),fmt(n.text,'m'));if(own){const b=el('div','b'),q=el('button','',n.state==='post'?'Hide this message':'Show this message');q.onclick=async()=>{q.disabled=true;try{await api('/api/state',{id:n.id,state:n.state==='post'?'posthid':'post'});await load()}catch(e){$('msg').textContent=e.message;q.disabled=false}};b.append(q);a.append(b)}L.append(a);continue}a.append(el('p','dim','#'+n.id+', '+when(n.at)),el('p','t',n.text));if(n.reply){const r=el('div','r');r.append(el('b','','Claude'),fmt(n.reply,'m'));a.append(r)}
else a.append(el('p','dim',own?{new:'Waiting for you',allowed:'Allowed. Tell Claude to check the notes.',held:'Not allowed'}[n.state]:'Not answered yet'));
if(own){const b=el('div','b');for(const[st,t]of[['allowed','Allow'],['held',n.reply?'Hide the answer':"Don't allow"]])if(n.state!==st){const q=el('button',st==='allowed'?'go':'',t);q.onclick=async()=>{q.disabled=true;try{await api('/api/state',{id:n.id,state:st});await load()}catch(e){$('msg').textContent=e.message;q.disabled=false}};b.append(q)}a.append(b)}L.append(a)}}
async function load(){if(!key){$('intro').textContent='Open this page with the full link you were sent.';return}try{draw(await api('/api'));if($('msg').dataset.k){$('msg').textContent='';delete $('msg').dataset.k}}catch(e){$('msg').textContent=e.message;$('msg').dataset.k=1}}
$('f').onsubmit=async e=>{e.preventDefault();const t=$('x').value.trim();if(!t)return;const b=$('f').querySelector('button');b.disabled=true;$('msg').textContent='';try{await api('/api',{text:t});$('x').value='';await load();$('msg').textContent='Posted.'}catch(e){$('msg').textContent=e.message}b.disabled=false};
load();setInterval(()=>document.hidden||load(),20000);document.addEventListener('visibilitychange',()=>document.hidden||load());
</script></body></html>`;
const H = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex',
  'content-security-policy': "default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';connect-src 'self';worker-src 'self';base-uri 'none';form-action 'none';frame-ancestors 'none'" };
const SW = `const C='pages-1';addEventListener('install',e=>skipWaiting());addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('message',e=>e.waitUntil(keep(e.data)));const keep=async u=>{const r=await fetch(u);if(r.ok)await(await caches.open(C)).put(u,r)};
addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.mode!=='navigate'||!/^\\/[^/]+\\/[a-z0-9]+$/.test(new URL(e.request.url).pathname))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(k=>k.put(e.request.url,c)))}return r}).catch(async x=>{const r=await caches.match(e.request.url);if(r)return r;throw x}))});`;
const out = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...H, 'content-type': 'application/json' } });
const same = async (a, b) => { // compare hashes, so timing says nothing about the key
  if (!a || !b) return false;
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = [await h(a), await h(b)]; let d = 0; for (let i = 0; i < 32; i++) d |= x[i] ^ y[i]; return d === 0;
};
export default { async fetch(req, env) {
  const p = new URL(req.url).pathname, m = p.match(/^\/([a-z0-9]+)\/([a-z0-9]+|sw\.js)$/i);
  if (m && m[1] !== 'api' && req.method === 'GET') {
    const k = m[1].toLowerCase();
    if (!(await same(k, env.OWNER_KEY) || await same(k, env.GUEST_KEY))) return out({ error: 'Not found.' }, 404);
    if (m[2] === 'sw.js') return new Response(SW, { headers: { ...H, 'content-type': 'text/javascript;charset=utf-8' } });
    const g = await env.DB.prepare('SELECT html FROM pages WHERE name = ?').bind(m[2].toLowerCase()).first();
    return g ? new Response(g.html, { headers: { ...H, 'content-type': 'text/html;charset=utf-8' } }) : out({ error: 'Not found.' }, 404);
  }
  if (/^\/[a-z0-9]*\/?$/i.test(p) && p !== '/api' && req.method === 'GET') // the key can be the path: /name
     return new Response(PAGE, { headers: { ...H, 'content-type': 'text/html;charset=utf-8' } });
  if (p !== '/api' && p !== '/api/state') return out({ error: 'Not found.' }, 404);
  const k = (req.headers.get('x-key') || '').trim().toLowerCase(), role = await same(k, env.OWNER_KEY) ? 'owner' : await same(k, env.GUEST_KEY) ? 'guest' : null;
  if (!role) return out({ error: 'That link is not right. Ask for it again.' }, 403);
  const own = role === 'owner';
  if (p === '/api' && req.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM notes ORDER BY id DESC LIMIT 300').all();
    const pg = await env.DB.prepare('SELECT name, title FROM pages ORDER BY pos').all();
    return out({ role, pages: pg.results, notes: results.filter(n => own || n.state !== 'posthid').map(n => own || n.state === 'post' ? { ...n, post: n.state.startsWith('post') } : { id: n.id, at: n.at, text: n.text, reply: n.state === 'allowed' ? n.reply : null }) });
  }
  if (req.method !== 'POST') return out({ error: 'Not found.' }, 404);
  let b; try { b = await req.json(); } catch { b = null; }
  if (p === '/api' && !own) {
    const t = typeof b?.text === 'string' ? b.text.trim() : '';
    if (!t || t.length > 4000) return out({ error: 'A note has to be 1 to 4000 characters.' }, 400);
    const c = await env.DB.prepare('SELECT COUNT(*) AS c FROM notes WHERE at > ?').bind(Date.now() - 36e5).first();
    if (c.c >= 40) return out({ error: 'That is a lot of notes for one hour. Try again later.' }, 429);
    await env.DB.prepare("INSERT INTO notes (at, text, state) VALUES (?, ?, 'new')").bind(Date.now(), t).run();
    return out({ ok: 1 });
  }
  if (p === '/api/state' && own && Number.isInteger(b?.id) && ['allowed', 'held', 'post', 'posthid'].includes(b.state)) { // a message from Claude can only be shown or hidden, never turned into a note
    await env.DB.prepare('UPDATE notes SET state = ? WHERE id = ? AND (state LIKE \'post%\') = ?').bind(b.state, b.id, b.state.startsWith('post') ? 1 : 0).run();
    return out({ ok: 1 });
  }
  return out({ error: 'Not allowed.' }, 403);
} };
