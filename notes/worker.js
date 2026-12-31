// A page for leaving notes. Two keys: GUEST_KEY can post and read, OWNER_KEY can also approve.
// /key/name serves a page out of the pages table, to anyone holding a key. sw.js keeps those pages for when there is no signal.
// Replies are written straight into the database, never through this page. Needs a D1 binding, DB, a second one, ASKS, for questions from the public website, and a Workers AI binding, AI, for dictation.
const PAGE = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Garage Notes</title><style>
:root{--bg:#e9e6dc;--card:#fbfaf5;--ink:#22252b;--dim:#5d615f;--line:#c4c0b2;--go:#1f5a3c;--mark:#9a3324;--amber:#f0c23b;--top:#22252b;--hair:color-mix(in srgb,var(--line) 55%,transparent);--lift:0 1px 2px #22252b14,0 6px 18px #22252b0f}
@media(prefers-color-scheme:dark){:root{--bg:#191b1e;--card:#24272b;--ink:#ecebe4;--dim:#a5a8a4;--line:#41454a;--go:#7fc79f;--mark:#e58a78;--top:#24272b;--lift:none}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 system-ui,sans-serif;-webkit-text-size-adjust:100%}
header{background:var(--top);color:#fbfaf5;border-bottom:3px solid var(--amber)}header div{max-width:1160px;margin:0 auto;padding:18px 20px 16px}h1{font-size:24px;line-height:1.2;letter-spacing:-.02em;margin:0}header p{color:#c4c0b2;font-size:14px;line-height:1.45;margin-top:4px;max-width:70ch}
main{max-width:1160px;margin:0 auto;padding:20px 16px 88px;display:grid;gap:28px;grid-template-columns:minmax(0,1fr)}main>div{min-width:0}@media(min-width:960px){main{grid-template-columns:400px minmax(0,1fr);gap:36px;padding-top:28px}}
p{margin:0}h2{line-height:1.3;letter-spacing:-.01em}.dim{color:var(--dim);font-size:15px}label{font-weight:600;display:block;margin-bottom:6px}
textarea{width:100%;min-height:104px;padding:12px;font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:10px;resize:vertical}
button{font:inherit;font-size:16px;font-weight:600;min-height:44px;padding:8px 16px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer}@media(hover:hover){button:hover{border-color:var(--dim)}}
button.go{background:var(--go);border-color:var(--go);color:var(--bg)}button:disabled{opacity:.5}:focus-visible{outline:3px solid var(--mark);outline-offset:2px}button.rec{background:#b3261e;border-color:#b3261e;color:#fff}
#f,article,.panel,.grp.solo{background:var(--card);border:1px solid var(--hair);border-radius:14px;box-shadow:var(--lift)}#f{padding:16px;margin:0 0 20px}#x{border:0;padding:0;border-radius:0;background:none;outline-offset:6px}.act{display:flex;gap:8px;border-top:1px solid var(--hair);padding-top:12px}.act .go{flex:1}
article{padding:18px;margin-bottom:14px}#list,#asks{overflow-wrap:anywhere}.t{white-space:pre-wrap;margin:4px 0}.r{border-top:1px solid var(--hair);margin-top:14px;padding-top:12px}.r b,.c{color:var(--go)}.m{max-width:68ch}.m p,.m ul,.m ol{margin:10px 0}.m ul,.m ol{padding-left:22px}.m li{margin:7px 0}.m h2{font-size:19px;margin:24px 0 6px}
.b{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}#asks h2{font-size:20px;margin:0 0 10px}
.seg{display:flex;gap:2px;padding:4px;border-radius:12px;background:color-mix(in srgb,var(--line) 45%,transparent)}.seg button{flex:1 1 auto;border:0;min-height:44px;padding:6px 8px;font-size:15px;line-height:1.2;color:var(--ink);border-radius:9px}.seg button[aria-pressed=true]{background:var(--ink);color:var(--card)}
#st{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;align-items:center;background:var(--card);border:1px solid var(--hair);border-left:4px solid var(--amber);border-radius:14px;box-shadow:var(--lift);padding:14px 16px;margin:-8px 0 20px}#st b{font-size:18px;line-height:1.3}#st span{grid-column:2;color:var(--dim);font-size:15px}#st i{width:14px;height:14px;border-radius:50%;background:var(--amber);animation:pulse 1.4s ease-in-out infinite}#st u{grid-column:1/-1;height:6px;margin-top:10px;border-radius:3px;overflow:hidden;background:var(--hair);text-decoration:none}#st u::after{content:"";display:block;height:100%;width:var(--w,0%);background:var(--amber);border-radius:3px;transition:width 1s linear}#st.off i{animation:none;background:var(--dim)}#st.off u,#st.done u{display:none}#st.done{border-left-color:var(--go)}#st.done i{animation:none;background:var(--go)}#st button{grid-column:1/-1;margin-top:10px}@keyframes pulse{50%{opacity:.3;transform:scale(.75)}}@media(prefers-reduced-motion:reduce){#st i{animation:none}#st u::after{transition:none}}
#hey{display:block;background:#060504;color:#f2eee8;border:1px solid #3a322c;border-radius:14px;padding:18px;margin:0 0 20px;text-decoration:none}#hey b{display:block;font-size:30px;line-height:1.1;letter-spacing:-.04em;margin:4px 0}#hey small{color:#e08a52;font-size:15px;font-weight:600}#hey span{color:#a59c92;font-size:15px}@media(max-width:480px){#tabs{flex-wrap:wrap}#tabs button{flex:1 0 30%}}#film{position:fixed;inset:0;z-index:99;background:#000;color:#fff;display:grid;place-items:center;overscroll-behavior:contain;touch-action:none}#film video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}#film button{position:relative;min-width:200px;min-height:72px;font-size:24px;background:#fff;color:#000;border-color:#fff}#film p{position:relative;font-size:18px}body.film{overflow:hidden}#todo{background:var(--card);border:1px solid var(--hair);border-top:4px solid var(--amber);border-radius:14px;box-shadow:var(--lift);padding:16px;margin:0 0 20px;overflow-wrap:anywhere}#todo h2{font-size:15px;margin:0;color:var(--dim)}#todo .now{font-size:23px;line-height:1.25;font-weight:650;margin:4px 0 12px;white-space:pre-wrap}#todo ol{list-style:none;margin:16px 0 0;padding:0}#todo li{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--hair)}#todo li span{flex:1;min-width:0;white-space:pre-wrap}#todo li button{flex:none;padding:6px 12px}#todo form{display:flex;gap:8px;margin-top:12px}#todo input{flex:1;min-width:0;font:inherit;min-height:44px;padding:8px 12px;color:inherit;background:var(--bg);border:1px solid var(--line);border-radius:10px}#todo summary{min-height:44px;display:flex;align-items:center;cursor:pointer;color:var(--dim)}#todo s{color:var(--dim)}#todom:not(:empty){margin-top:8px}#dayl{display:inline-flex;align-items:center;min-height:44px;margin-top:8px;font-weight:650;color:inherit}#real{background:var(--card);border:1px solid var(--hair);border-radius:14px;box-shadow:var(--lift);padding:16px;margin:0 0 20px}#real h2{font-size:20px;margin:0}#real p{color:var(--dim);margin:4px 0 12px}#real div{display:grid;grid-template-columns:1fr 1fr;gap:8px}#real a{display:flex;align-items:center;min-height:52px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;font-weight:650;line-height:1.25;color:inherit;text-decoration:none}#look{margin:0 0 12px}a.big{display:block;background:var(--amber);color:#1d1a10;font-weight:700;padding:15px 16px;text-decoration:none;overflow-wrap:anywhere}#look label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#find{font:inherit;width:100%;min-height:56px;font-size:19px;padding:8px 16px;color:inherit;background:var(--card);border:2px solid var(--amber);border-radius:12px}#find::placeholder,#x::placeholder{color:var(--dim);opacity:1}
#tools{margin:12px 0 20px}.top{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.top a{background:var(--amber);color:#1d1a10;font-weight:700;line-height:1.3;text-decoration:none;border-radius:12px;padding:13px 14px}.top a:first-child:nth-last-child(odd){grid-column:1/-1;font-size:19px;padding:16px 14px}
.panel{overflow:hidden}.panel>*+*{border-top:1px solid var(--hair)}summary{cursor:pointer}.grp>summary{display:flex;align-items:center;gap:10px;list-style:none;font-weight:650;min-height:54px;padding:12px 16px}.grp>summary::-webkit-details-marker{display:none}.grp>summary::after{content:"";flex:none;width:8px;height:8px;margin-left:4px;border:solid var(--dim);border-width:0 2px 2px 0;transform:rotate(45deg) translate(-2px,-2px)}.grp[open]>summary::after{transform:rotate(-135deg) translate(-2px,-2px)}.grp>summary .n{margin-left:auto;color:var(--dim);font-weight:500;font-size:15px}.grp.solo{margin:0 0 12px}.grp.solo>summary::after{margin-left:auto}
a.tool{display:block;color:var(--ink);text-decoration:none;line-height:1.35;padding:13px 16px;border-left:4px solid var(--amber)}a.tool+a.tool{border-top:1px solid var(--hair)}@media(hover:hover){a.tool:hover{background:color-mix(in srgb,var(--amber) 18%,transparent)}.top a:hover{filter:brightness(1.05)}}a.tool small{display:block;color:var(--dim);font-size:14px}.panel>.dim{padding:12px 16px}
#msg{position:fixed;z-index:5;left:50%;bottom:16px;transform:translateX(-50%);width:max-content;max-width:min(92vw,520px);background:var(--ink);color:var(--card);font-weight:600;border-radius:12px;box-shadow:0 6px 24px #0005;cursor:pointer}#msg:not(:empty){padding:12px 18px}@media(max-width:359px){#tabs button{padding-inline:4px;font-size:14px}}[hidden]{display:none!important}
.jf{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:4px 0 8px}.jf label{font-size:15px;margin:0}.jf .w{grid-column:1/-1}.jf input,.jf select{font:inherit;color:inherit;width:100%;min-width:0;min-height:48px;padding:8px 10px;margin-top:4px;background:var(--bg);border:1px solid var(--line);border-radius:10px}.jf p{grid-column:1/-1;font-weight:600}#nd{margin:4px 0 10px}.jd{margin:14px 0 0;border-top:1px solid var(--hair)}#nd summary,.jd summary{padding:10px 0;font-size:15px;font-weight:600;color:var(--dim)}

body[data-v=chat] .v-tools,body[data-v=tools] .v-chat{display:none!important}
header>div{padding-top:10px!important;padding-bottom:10px!important}
header h1{font-size:20px!important;margin:0!important;display:inline}
#motto{display:inline!important;margin:0 0 0 8px!important;font-size:12px!important}
#intro{display:none}
main{gap:12px!important;padding-top:12px!important}
#views{margin:0!important}
#f{padding:12px!important;margin:0 0 12px!important}
#f label[for=x]{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
#x{min-height:44px!important;height:44px}
#x:focus,#x.has{height:110px}
#nd>summary{font-size:13px}
#views{margin:0 0 14px;position:sticky;top:0;z-index:5;background:var(--card);box-shadow:0 2px 8px rgba(0,0,0,.15)}
#f .act{flex-wrap:wrap}
#startw{flex:1 1 100%;order:-1;font-weight:700;background:var(--amber);color:#1d1a10;border-color:var(--amber)}
#startw[data-on='1']{background:none;color:var(--ink);border-color:var(--line)}
#tools .panel{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:none;border:0;box-shadow:none;overflow:visible}
#tools .panel>*+*{border-top:0}
#tools .panel>.grp{background:var(--card);border:1px solid var(--hair);border-radius:12px;min-width:0}
#tools .panel>.grp>summary{min-height:48px;padding:8px 10px;font-size:15px;line-height:1.25}
#tools .panel>.grp>summary::after{display:none}
#tools .panel>.grp[open]{grid-column:1/-1}
#tools .panel>.dim,#tools .panel>:not(.grp){grid-column:1/-1}
#tools .top a{font-size:15px;padding:10px 12px}
#tools .top a:first-child:nth-last-child(odd){font-size:16px;padding:12px}
</style></head><body><header><div><h1>Garage Notes</h1><p id="motto" style="font-size:.95em;font-weight:700;color:#f2c230;margin:2px 0 4px">We make good things better and safe things safer.</p><p id="intro"></p></div></header><main><div id="notice" hidden style="border:5px solid #c4161c;border-radius:10px;padding:14px 16px;margin:0 0 16px;background:#fff1f1;color:#1a1a1a;font-size:1.08em"></div><nav id="views" class="seg" role="group" aria-label="Pages"><button type="button" data-v="chat">Chat</button><button type="button" data-v="tools">Cards and tools</button></nav><div class="v-chat"><form id="f" hidden><label for="x">New note</label><textarea id="x" maxlength="4000" placeholder="Message Claude"></textarea><details id="nd"><summary>Add job details: time, parts, labor</summary><div id="ndb"></div></details><div class="act"><button class="go">Post note</button><button type="button" id="startw">Start working</button><button type="button" id="mic" hidden>Dictate</button></div></form><div id="st" hidden><i aria-hidden="true"></i><b role="status"></b><span></span><u aria-hidden="true"></u><button type="button" class="go" hidden>Read the answer</button></div><p id="msg" role="status"></p></div><div class="v-tools"><section id="todo" aria-label="Today's list" hidden><div id="todol"></div><form id="todof"><input id="todot" maxlength="200" aria-label="Add something to the list" placeholder="Add a stop or a task" autocomplete="off"><button>Add</button></form><p id="todom" role="status"></p><a id="dayl" href="/~/day">End of day write-up</a></section><section id="real" aria-labelledby="realh" hidden><h2 id="realh">What does the truck really do?</h2><p>LLV. Ask this before you believe the work order.</p><div><a href="/~/start#1">Won't crank</a><a href="/~/start#2">Cranks, won't start</a><a href="/~/start#3">Starts, won't move</a><a href="/~/start#4">Runs bad or dies</a><a href="/~/start#5">Brakes feel wrong</a><a href="/~/start">Something else</a></div></section><a id="hey" href="https://known-good.pages.dev/" target="_blank" rel="noopener" hidden><small>Hey Paul, check this</small><b>KNOWN GOOD</b><span>The big-company site. Tap to see it.</span></a><div id="look" hidden><label for="find">What is it doing?</label><input id="find" type="search" enterkeyhint="search" autocomplete="off" maxlength="200" placeholder="What is it doing?"></div><div id="tabs" class="seg" role="group" aria-label="Kind of vehicle" hidden></div><div id="tools"></div><details class="grp solo" id="jobs" hidden><summary></summary><div id="jl" style="padding:0 16px 14px"></div></details><details class="grp solo" id="site" hidden><summary>How the website is doing</summary><div id="stats" style="padding:0 16px 14px"></div></details></div><div class="v-chat"><div id="asks"></div><div id="box" class="seg" role="group" aria-label="Messages" style="margin:0 0 14px" hidden></div><div id="list"></div></div></main><script>
let VIEW='chat';try{VIEW=localStorage.gnview||'chat'}catch(e){}const setView=v=>{VIEW=v;document.body.dataset.v=v;document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));try{localStorage.gnview=v}catch(e){}};document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>{setView(b.dataset.v);scrollTo(0,0)});setView(VIEW);
const $=i=>document.getElementById(i);let key=location.hash.slice(1);try{if(key)localStorage.gn=key;else key=location.pathname.split('/')[1]||localStorage.gn||''}catch(e){key=key||location.pathname.split('/')[1]}
document.querySelectorAll('a[href^="/~/"]').forEach(a=>a.href='/'+key+a.getAttribute('href').slice(2));
// Claude's text only: ## headings, - lists, **bold**. Everything goes in as text, never as HTML.
const fmt=(s,c)=>{const o=el('div',c);let ul;for(const l of s.split('\\n')){if(!l.trim()){ul=null;continue}const m=l.match(/^(## |- |\\d+\\. )?(.*)$/),h=m[1]==='## ',li=m[1]&&!h;let e;if(li){const t=m[1]==='- '?'ul':'ol';if(!ul||ul.localName!==t){ul=el(t);o.append(ul)}e=el('li');ul.append(e)}else{ul=null;e=el(h?'h2':'p');o.append(e)}m[2].split('**').forEach((x,i)=>x&&e.append(i%2?el('strong','',x):x))}return o};
let last='';const api=async(p,b)=>{const r=await fetch(p,{method:b?'POST':'GET',headers:{'x-key':key,'content-type':'application/json'},body:b&&JSON.stringify(b)});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Something went wrong. Try again.');return d};
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e},when=t=>new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
// One row of tabs. Under it, one list that opens for each truck or kind of trouble. Each line is page names in order, or a pattern. A page nobody claims goes in the one marked *.
const TOOLS=[['Cascadia','#casc',[['Cascadia: recalls and forum fixes','cascrecall cascforum'],['Cascadia: starting and electric','casccrank cascnostart cascpower casccodes'],['Cascadia: engine and exhaust','cascegr casccool cascdpf cascdef'],['Cascadia: body and glass','cascglass caschood cascfair cascmirror'],['Cascadia: cab and radar',/^casc(?!mack)/],['Air brakes and ABS',/^airchk|^airabs/],['Wheel ends',/^whl/],['Trailers',/^trl/],['Flatbeds',/^flat/],['Reefers',/^reef/],['APUs',/^apu/],['Dollies',/^dolly/]]],
['Other trucks','',[['Mack',/^cascmack/],['Ford Super Duty',/^ford/],['Chevy and GMC HD',/^gm/],['Ram HD',/^ram/],['Medium trucks',/^med/],['Bucket trucks, cranes and lift gates',/^util/]]],
['More','',[['After a job, and the website','sendjob sitequiz logos'],['Practice trucks',/^prac|^case1/],['ASE tests',/^ase/],['Research',/^res/],['Company pitches',/^pitch/]]],
['Postal and personal','#llv',[['LLV: engine','llvrattle idle card nostart cooling charge nocrank llvmove'],['LLV: lights and electric','gauges signals column blower wipers lights horn dome'],['LLV: the rest','*'],['NGDV',/^ngdv/],['Ram 3.6',/^penta/],['2003 Tacoma: engine','tacoidle tacocard taconostart tacocooling tacocharge taconocrank'],['2003 Tacoma: the rest',/^taco(?!honda|nissan)/],['1999 Wrangler',/^jeep/],['2011 Accord',/^tacohonda/],['2011 Frontier',/^taconissan/]]],
['Swarm','',[['Assigned','mera'],['Other',/^sw/]]]],TOP=['start','makecard','connect','knowngood'],ASK='ask',SHELF='shelf',SHOPT='cascbook wire volts prove triage trainer held pocket shopbox'.split(' '),SHOPN='Shop tools';
let tab='',open={},seen=[];try{tab=localStorage.gntab||'';open=JSON.parse(localStorage.gnopen||'{}')||{}}catch(e){}
const plain=t=>t.toLowerCase().replace(/[^a-z0-9 ]/g,'');
function link(p,hash,where){const m=p.title.split(' (first draft)'),a=el('a','tool',m[0]);a.href='/'+key+'/'+p.name+(hash||'');const n=[where,m.length>1&&'First draft'].filter(Boolean).join(', ');if(n)a.append(el('small','',n));return a}
function tools(all){seen=all;const left=new Map(all.filter(p=>p.name!==ASK&&p.name!==SHELF&&!TOP.includes(p.name)&&!SHOPT.includes(p.name)).map(p=>[p.name,p])),take=w=>{const l=(w instanceof RegExp?[...left.keys()].filter(n=>w.test(n)):w.split(' ')).map(n=>left.get(n)).filter(Boolean);for(const p of l)left.delete(p.name);return l};
const sets=TOOLS.map(([n,h,g])=>[n,h,g.map(([t,w])=>[t,w==='*'?null:take(w)])]);for(const t of sets){for(const g of t[2])g[1]=g[1]||[...left.values()];t[2]=t[2].filter(g=>g[1].length)}
const on=sets.filter(t=>t[2].length),q=plain($('find').value).split(' ').filter(Boolean),T=$('tools'),pan=el('div','panel');$('look').hidden=all.length<9;$('tabs').hidden=on.length<2||q.length>0;
if(q.length){const hit=[],has=x=>q.every(w=>plain(x).includes(w));if(all.some(p=>p.name===ASK)){const a=el('a','big','Look in everything for "'+$('find').value.trim()+'"');a.href='/'+key+'/ask#'+encodeURIComponent($('find').value.trim());pan.append(a)}for(const p of all)if(TOP.includes(p.name)&&has(p.title)||SHOPT.includes(p.name)&&(has(p.title)||has(SHOPN)))hit.push(link(p));for(const t of on)for(const[n,l]of t[2])for(const p of l)if(has(t[0]+' '+n+' '+p.title))hit.push(link(p,'',n.split(':')[0]));
pan.append(el('p','dim',hit.length?hit.length+(hit.length>1?' pages':' page'):'No page by that name.'),...hit);return T.replaceChildren(pan)}
if(!on.length)return T.replaceChildren();const cur=on.find(t=>t[0]===tab)||on[0];$('tabs').replaceChildren(...on.map(([n])=>{const b=el('button','',n);b.type='button';b.setAttribute('aria-pressed',n===cur[0]);b.onclick=()=>{tab=n;try{localStorage.gntab=n}catch(e){}tools(seen);$('tabs').querySelector('[aria-pressed=true]').focus()};return b}));if(all.some(p=>p.name===SHELF)){const b=el('button','','Ideas');b.type='button';b.onclick=()=>location.href='/'+key+'/'+SHELF;$('tabs').append(b)}
const top=el('div','top');if(cur[1])for(const n of TOP){const p=all.find(p=>p.name===n);if(!p||n==='start'&&cur[1]!=='#llv')continue;const a=link(p,n==='start'||n==='makecard'?'':cur[1]);a.className='';a.querySelector('small')?.remove();top.append(a)}
const swarm=cur[0]==='Swarm',shop=swarm?[]:SHOPT.map(n=>all.find(p=>p.name===n)).filter(Boolean);pan.append(...(shop.length?[[SHOPN,shop]]:[]).concat(cur[2]).map(([n,l])=>{const d=el('details','grp'),h=el('summary','',n);h.append(el('span','n',String(l.length)));d.open=open[n]??(swarm||n===SHOPN);d.ontoggle=()=>{open[n]=d.open;try{localStorage.gnopen=JSON.stringify(open)}catch(e){}};d.append(h,...l.map(p=>link(p,n===SHOPN?cur[1]:'')));return d}));T.replaceChildren(...top.firstChild?[top]:[],pan)}
$('find').oninput=()=>tools(seen);$('find').onkeydown=e=>{const a=$('tools').querySelector('a.big');if(e.key==='Enter'&&a){e.preventDefault();a.click()}};
// The status line floats at the bottom. Tap it to close it. It closes by itself after 10 seconds, except when the page cannot load.
let gone;new MutationObserver(()=>{clearTimeout(gone);if($('msg').textContent)gone=setTimeout(()=>{if(!$('msg').dataset.k)$('msg').textContent=''},1e4)}).observe($('msg'),{childList:true});$('msg').onclick=()=>$('msg').textContent='';
// Counts from the public website, by shop link. Loads when the list is opened.
const NAMES={visit:'Visits',login:'Logged in','job:leak':'Sample job: answered test 1','job:jump':'Answered test 2','job:pump':'Answered test 3','job:psi':'Answered test 4','job:spark':'Answered test 5','job:coil':'Answered test 6','job:end':'Finished it'},TR=['LLV','NGDV','Tacoma','Ram','Jeep'];
async function stats(){const S=$('stats');let d;try{d=await api('/api/site')}catch(e){return S.replaceChildren(el('p','',e.message))}const nm=k=>NAMES[k]||(k.startsWith('truck:')?'Tapped '+(TR[k.slice(6)]||k):d.titles[k.slice(5)]||k),list=(h,rows)=>{if(!rows.length)return[];const u=el('ul');u.append(...rows.map(x=>el('li','',nm(x.k)+': '+x.n)));return[el('h3','',h),u]},o=[];
const all={};for(const x of d.hits)all[x.k]=(all[x.k]||0)+x.n;const A=Object.entries(all).map(([k,n])=>({k,n})),by=(a,b)=>b.n-a.n;if(!A.length)o.push(el('p','dim','Nobody has come by yet.'));o.push(...list('Everybody',['visit','login'].flatMap(k=>A.filter(x=>x.k===k))),...list('Sample job, how far they got',Object.keys(NAMES).slice(2).flatMap(k=>A.filter(x=>x.k===k))),...list('Trucks',A.filter(x=>x.k.startsWith('truck:')).sort(by)),...list('Guides opened',A.filter(x=>x.k.startsWith('card:')).sort(by).slice(0,15)));
o.push(el('h3','','Did it help?'));if(!d.feedback.length)o.push(el('p','dim','No answers yet.'));for(const f of d.feedback){const a=el('article');a.append(el('p','dim',when(f.at)+(f.shop?', '+(d.links.find(l=>l.code===f.shop)?.name||f.shop):'')),el('p','t',(f.yes?'Yes. ':'No. ')+(f.k==='job'?'Sample job':nm(f.k))+(f.text?'\\n'+f.text:'')));const b=el('button','','Hide');b.onclick=async()=>{b.disabled=true;try{await api('/api/site',{hide:f.id});await stats()}catch(e){$('msg').textContent=e.message;b.disabled=false}};a.append(b);o.push(a)}
o.push(el('h3','','Shop links'),el('p','dim','Give each shop its own link, and you can see how that shop is doing. Use the shop, not a person.'));for(const l of d.links){const v=d.hits.filter(x=>x.shop===l.code),a=el('p','t',l.name+'\\npauls-garage.pages.dev/?s='+l.code+'\\n'+(v.find(x=>x.k==='visit')?.n||0)+' visits, '+v.filter(x=>x.k.startsWith('card:')).reduce((t,x)=>t+x.n,0)+' guides opened'),c=el('button','','Copy link');c.onclick=async()=>{try{await navigator.clipboard.writeText('https://pauls-garage.pages.dev/?s='+l.code);c.textContent='Copied'}catch(e){c.textContent='Could not copy'}};o.push(a,c)}
const fm=el('form'),lb=el('label','','New shop link'),i=el('input'),g=el('button','go','Make a link');i.id=lb.htmlFor='shopn';i.maxLength=40;i.placeholder='Main Street Auto';i.style.cssText='font:inherit;width:100%;min-height:48px;padding:8px 10px;margin:4px 0 8px;background:transparent;color:inherit;border:2px solid var(--line);border-radius:6px';fm.append(lb,i,g);fm.onsubmit=async e=>{e.preventDefault();if(!i.value.trim())return i.focus();g.disabled=true;try{await api('/api/site',{name:i.value.trim()});await stats()}catch(e){$('msg').textContent=e.message;g.disabled=false}};o.push(fm);S.replaceChildren(...o)}
$('site').ontoggle=()=>{if($('site').open)stats()};
// Questions from the public website. Paul answers here. What he is typing is kept if the page refreshes.
const typed={};function asks(d,own){const L=$('asks');L.replaceChildren();if(!d.asks||!d.asks.length)return;L.append(el('h2','',"Questions from the website"));for(const q of d.asks){const a=el('article');a.append(el('p','dim','Asked '+when(q.at)),el('p','t',q.text));if(q.answer){const r=el('div','r');r.append(el('b','','Your answer'),el('p','t',q.answer));a.append(r)}
if(!own){const go=async(b,x)=>{b.disabled=true;try{await api('/api/ask',{id:q.id,...x});if('answer'in x)delete typed[q.id];await load();$('msg').textContent=x.help?'Sent to Claude. The answer will show up in the notes below.':x.hide?'Hidden.':'Answered. They will see it on the website.'}catch(e){$('msg').textContent=e.message;b.disabled=false}},b=el('div','b');
if(!q.answer){const l=el('label','','Your answer'),t=el('textarea');l.htmlFor=t.id='ask'+q.id;l.style.marginTop='12px';t.maxLength=2000;t.value=typed[q.id]||'';t.oninput=()=>typed[q.id]=t.value;a.append(l,t);const s=el('button','go','Send answer');s.onclick=()=>t.value.trim()?go(s,{answer:t.value.trim()}):t.focus();b.append(s);if(!q.helped){const h=el('button','','Ask Claude about it');h.onclick=()=>go(h,{help:1});b.append(h)}}
const h=el('button','','Hide');h.onclick=()=>go(h,{hide:1});b.append(h);a.append(b)}L.append(a)}L.append(el('h2','','Notes'))}
// Job details: time, parts and labor on a note, and whether the fix held. What is half typed is kept if the page refreshes.
const VEH=['LLV 2.5','LLV 2.2','NGDV gas','NGDV electric','03 Tacoma','Ram 3.6','99 Wrangler','Something else'],usd=n=>'$'+(Math.round(n*100)/100).toLocaleString([],{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}),jt={},jo={};
function jobForm(id,j){let r='';try{r=localStorage.gnrate||''}catch(e){}const v=jt[id]=jt[id]||(j?{veh:j.veh,hours:j.hours??'',rate:j.rate??r,cost:j.cost??'',parts:j.parts,found:j.found}:{veh:'',hours:'',rate:r,cost:'',parts:'',found:''}),g=el('div','jf'),sum=el('p','');if(!j&&v.rate==='')v.rate=r;
const calc=()=>{const h=parseFloat(v.hours),q=parseFloat(v.rate),c=parseFloat(v.cost)||0,l=h>=0&&q>=0?h*q:null;sum.textContent=l==null?'':'Labor about '+usd(l)+(c?', '+usd(l+c)+' with parts':'')+'.'};
const f=(k,t,w,a,o)=>{const l=el('label',w?'w':'',t),i=el(o?'select':'input');i.id='jb'+k+id;if(o)for(const x of o){const p=el('option','',x[1]);p.value=x[0];i.append(p)}else Object.assign(i,a);i.value=v[k];i.oninput=()=>{v[k]=i.value;if(k==='rate')try{localStorage.gnrate=i.value}catch(e){}calc()};l.append(i);g.append(l)};
f('veh','Vehicle',1,0,[['','Pick one'],...VEH.map(x=>[x,x])]);const n={inputMode:'decimal',maxLength:12,autocomplete:'off'};f('hours','Hours on it',0,n);f('rate','Labor, $ an hour',0,n);f('cost','Parts cost, $',1,n);f('parts','Parts used',1,{maxLength:200,autocomplete:'off'});f('found','Did a card find it?',1,0,[['','No answer'],['yes','Yes'],['no','No, it missed'],['none','Did not use one']]);g.append(sum);calc();return g}
const jobData=id=>{const v=jt[id];if(!v)return null;const typed=v.veh||String(v.hours).trim()||String(v.cost).trim()||v.parts.trim()||v.found;return typed?v:null};
const back=async(b,id,x,box)=>{b.disabled=true;try{await api('/api/job',{id,back:x,text:box?box.value.trim():''});delete jt['b'+id];await load();$('msg').textContent=''}catch(e){$('msg').textContent=e.message;b.disabled=false}};
// Did it hold? Two buttons, and room to say what happened if it came back.
function held(j,own){const d=el('div');if(j.back)d.append(el('p',j.back===1?'c':'',(j.back===1?'Stayed fixed':'Came back')+', '+when(j.back_at)+(j.back_text?'. '+j.back_text:'')));if(own)return d;const b=el('div','b'),s=el('button','',j.back===2?'Fixed now, and it held':'Stayed fixed'),c=el('button','','It came back');if(j.back!==1){s.onclick=()=>back(s,j.id,1);b.append(s)}
if(j.back!==2){c.onclick=()=>{const l=el('label','','What happened?'),t=el('textarea'),g=el('button','go','Save');l.htmlFor=t.id='jbk'+j.id;t.maxLength=500;t.style.minHeight='70px';t.value=jt['b'+j.id]||'';t.oninput=()=>jt['b'+j.id]=t.value;g.onclick=()=>back(g,j.id,2,t);d.append(l,t,g);c.remove();t.focus()};b.append(c)}d.append(b);if(jt['b'+j.id]!=null&&j.back!==2)c.onclick();return d}
const line=j=>[j.veh,j.hours!=null&&j.hours+(j.hours===1?' hour':' hours'),j.cost!=null&&usd(j.cost)+' in parts',j.hours!=null&&j.rate!=null&&'labor about '+usd(j.hours*j.rate),j.parts,{yes:'a card found it',no:'the card missed it',none:'no card used'}[j.found]].filter(Boolean).join(', ')+'.';
function jobBox(n,own){const j=n.job,d=el('details','jd');if(own&&!j)return'';d.open=!!jo[n.id];d.ontoggle=()=>jo[n.id]=d.open;d.append(el('summary','',j?'Job details':'Add job details'));if(j)d.append(el('p','',line(j)),held(j,own));if(!own){const s=el('button','go',j?'Save changes':'Save job details'),m=el('p','dim');d.append(jobForm(n.id,j),s,m);
s.onclick=async()=>{const v=jobData(n.id);if(!v)return m.textContent='Fill in at least one box.';s.disabled=true;try{await api('/api/job',{id:n.id,job:v});delete jt[n.id];await load()}catch(e){m.textContent=e.message;s.disabled=false}}}return d}
function jobs(d,own){const J=(d.jobs||[]).map(j=>({...j,text:d.notes.find(n=>n.id===j.id)?.text||''})),S=$('jobs');S.hidden=!J.length;if(!J.length)return;S.querySelector('summary').textContent='Jobs ('+J.length+')';const sum=f=>J.reduce((a,j)=>a+(f(j)||0),0),hr=sum(j=>j.hours),pc=sum(j=>j.cost),lb=sum(j=>j.hours!=null&&j.rate!=null?j.hours*j.rate:0),k=x=>J.filter(x).length,o=[],used=k(j=>j.found==='yes'||j.found==='no');
o.push(el('p','',Math.round(hr*10)/10+' hours, '+usd(pc)+' in parts, about '+usd(lb)+' in labor.'));if(used)o.push(el('p','','A card found it on '+k(j=>j.found==='yes')+' of '+used+'.'));o.push(el('p','',k(j=>j.back===1)+' stayed fixed, '+k(j=>j.back===2)+' came back, '+k(j=>!j.back)+' not checked yet.'));
const due=J.filter(j=>!j.back&&Date.now()-j.at>12096e5);if(due.length)o.push(el('h3','','Two weeks or more. Did it hold?'));for(const j of due){const a=el('article');a.append(el('p','dim','#'+j.id+', '+when(j.at)),el('p','t',j.text.slice(0,140)),el('p','',line(j)),held(j,own));o.push(a)}$('jl').replaceChildren(...o)}
// Messages: he can save one for later or check it off. Checked ones move to Past messages. Nothing is deleted.
const BOX=['New','Saved','Past'];let box=0,data;const mark=async(b,ids,m,say)=>{b.disabled=true;try{await api('/api/mark',{ids,m});await load();$('msg').textContent=say}catch(e){$('msg').textContent=e.message;b.disabled=false}};
const canMark=n=>n.post||!!n.reply;
function marks(n){const b=el('div','b'),add=(t,m,say,c)=>{const q=el('button',c||'',t);q.type='button';q.onclick=()=>mark(q,[n.id],m,say);b.append(q)},m=n.mark||0;
if(m!==2)add('\u2713 Done',2,'Checked off. It is in Past.','go');if(m===0)add('Save for later',1,'Saved for later.');if(m)add(m===1?'Move back to New':'Bring it back',0,'Moved back to New.');return b}
// Under the Post button: what is happening with the newest note that has no answer. The server says if Claude was really woken.
let S0,skew=0,wait=0;try{wait=+localStorage.gnwait||0}catch(e){}const setWait=i=>{wait=i;try{localStorage.gnwait=i}catch(e){}};
function status(d,own){if(d){S0=own?null:d;skew=d.st.now-Date.now()}const B=$('st');if(!S0)return B.hidden=true;const mine=S0.notes.filter(n=>!n.post),n=mine.find(n=>!n.reply&&S0.st.now-n.at<432e5),[,t,l,,go]=B.children,put=(c,a,b,w)=>{B.className=c;if(t.textContent!==a)t.textContent=a;l.textContent=b;B.style.setProperty('--w',w+'%');go.hidden=c!=='done';B.hidden=false};
if(!n){const a=mine.find(n=>n.id===wait&&n.reply);if(!a)return B.hidden=true;go.onclick=()=>{setWait(0);B.hidden=true;box=a.mark||0;last='';draw(S0);const e=document.getElementById('n'+a.id);if(e){e.tabIndex=-1;e.focus({preventScroll:true});e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};return put('done','Answered.','Note #'+a.id+' has an answer.',100)}
if(wait!==n.id)setWait(n.id);const age=Math.max(0,Date.now()+skew-n.at),m=Math.floor(age/6e4),ago=m?m+' min so far.':'Just posted.',up=S0.st.woke>n.at-36e4,w=Math.min(95,4+age/48e4*91);
if(S0.st.chat)put('','Claude is here, working with you.','Got your note. Answers come every few minutes, longer if something is being built. '+ago,w);
else if(age>15e5)put('off','Not answered yet.','Your note is saved. Claude reads anything missed at the next regular check, every 3 hours in the daytime.',0);
else if(up&&age>6e5)put('','This one is taking longer.','Hard ones do. You can close the page. Your note is saved. '+ago,95);
else if(up)put('','Got it. Claude is awake.','Most answers take 2 to 8 minutes. '+ago,w);
else if(age<3e4)put('','Saved. Waking Claude up...','This takes a few seconds.',2);
else put('off','Saved. Claude is not awake right now.','Your note is safe. It gets read at the next regular check, every 3 hours in the daytime.',0)}
function draw(d){const own=d.role==='owner';{const b=$('notice'),n=d.notice;b.hidden=!n;if(n){const a=el('a','',n.link);a.href=n.link;a.style.cssText='display:block;font-size:1.15em;font-weight:700;word-break:break-all;margin-top:10px;color:#c4161c';b.replaceChildren(fmt(n.text),a)}}$('f').hidden=own;$('hey').hidden=true;$('intro').textContent=own?'Notes you allow can be answered by Claude, and the answer shows up on the other page too.':'Tap Start working to build. Tap Stop working when you are done.';
status(d,own);{const on=!!d.st?.chat;$('startw').textContent=on?'Stop working':'Start working';$('startw').dataset.on=on?'1':''}const s=JSON.stringify({...d,st:0});if(s===last)return;last=s;$('site').hidden=!d.site;$('todo').hidden=true;$('real').hidden=true;if(!own&&d.tasks)todo(d.tasks);if(own&&d.site&&!$('trl')){const a=el('a','','Traffic report');a.id='trl';a.href='/'+key+'/traffic';a.style.cssText='display:flex;align-items:center;min-height:56px;padding:8px 16px;margin:0 0 14px;font-weight:600;color:inherit;background:var(--card);border:1px solid var(--hair);border-radius:14px';$('site').before(a)}tools(d.pages||[]);const f=document.activeElement?.id;asks(d,own);if(!own&&!$('ndb').firstChild)$('ndb').append(jobForm('new'));for(const n of d.notes)n.job=(d.jobs||[]).find(j=>j.id===n.id);jobs(d,own);const caret=document.activeElement?.selectionStart;const L=$('list');L.replaceChildren();data=d;const fresh=new Set(d.notes.filter(n=>!n.mark).slice(0,5).map(n=>n.id)),mk=n=>n.mark||(fresh.has(n.id)?0:2),of=i=>d.notes.filter(n=>mk(n)===i),N=own?d.notes:of(box);
$('box').hidden=own||!d.notes.length;if(!own)$('box').replaceChildren(...BOX.map((t,i)=>{const b=el('button','',t+' ('+of(i).length+')');b.type='button';b.setAttribute('aria-pressed',i===box);b.onclick=()=>{box=i;last='';$('msg').textContent='';draw(data);$('box').children[i].focus()};return b}));
if(!N.length)L.append(el('p','dim',!d.notes.length?'No notes yet.':['Nothing new. You are caught up.','Nothing saved.','Nothing checked off yet.'][box]));const all=N.filter(canMark);if(!own&&box===0&&all.length>5){const b=el('button','','Check off all '+all.length);b.type='button';b.style.margin='0 0 14px';b.onclick=()=>confirm('Move all '+all.length+' to Past? You can still read them there.')&&mark(b,all.map(n=>n.id),2,'All checked off. They are in Past.');L.append(b)}
for(const n of N.slice(0,own?1e9:LIM)){const a=el('article');if(n.post){a.append(el('b','c','Claude'),el('p','dim',when(n.at)+(n.state==='posthid'?', hidden':'')),fmt(n.text,'m'));if(own){const b=el('div','b'),q=el('button','',n.state==='post'?'Hide this message':'Show this message');q.onclick=async()=>{q.disabled=true;try{await api('/api/state',{id:n.id,state:n.state==='post'?'posthid':'post'});await load()}catch(e){$('msg').textContent=e.message;q.disabled=false}};b.append(q);a.append(b);if(n.mark)a.append(el('p','dim',BOX[n.mark]))}else a.append(marks(n));L.append(a);continue}a.id='n'+n.id;a.append(el('p','dim','#'+n.id+', '+when(n.at)),el('p','t',n.text));if(n.reply){const r=el('div','r');r.append(el('b','','Claude'),fmt(n.reply,'m'));a.append(r)}
else a.append(el('p','dim',own?{new:'Waiting for you',allowed:'Allowed. Tell Claude to check the notes.',held:'Not allowed'}[n.state]:'Not answered yet'));
if(own){const b=el('div','b');for(const[st,t]of[['allowed','Allow'],['held',n.reply?'Hide the answer':"Don't allow"]])if(n.state!==st){const q=el('button',st==='allowed'?'go':'',t);q.onclick=async()=>{q.disabled=true;try{await api('/api/state',{id:n.id,state:st});await load()}catch(e){$('msg').textContent=e.message;q.disabled=false}};b.append(q)}a.append(b)}a.append(jobBox(n,own));if(own){if(n.mark)a.append(el('p','dim',BOX[n.mark]))}else if(canMark(n))a.append(marks(n));L.append(a)}if(!own&&N.length>LIM){const b=el('button','','Show older notes ('+(N.length-LIM)+' more)');b.type='button';b.style.margin='0 0 14px';b.onclick=()=>{LIM+=15;last='';draw(data)};L.append(b)}const F=/^(ask|jb)/.test(f)&&$(f);if(F&&F!==document.activeElement){F.focus();if(caret!=null&&F.setSelectionRange)F.setSelectionRange(caret,caret)}}
let LIM=15;async function load(){if(!key){$('intro').textContent='Open this page with the full link you were sent.';return}try{draw(await api('/api'));if($('msg').dataset.k){$('msg').textContent='';delete $('msg').dataset.k}}catch(e){$('msg').textContent=e.message;$('msg').dataset.k=1}}
// Today's list. The first one is what to do now. Claude can add to it too.
let tl='';async function task(b,q){if(q)q.disabled=true;$('todom').textContent='';try{const d=await api('/api/task',b);todo(d.tasks);return true}catch(e){$('todom').textContent=e instanceof TypeError?'No signal. Not saved yet, so try it again.':e.message;if(q)q.disabled=false}}
function todo(T){const k=JSON.stringify(T);if(k===tl)return;tl=k;const o=$('todol'),D=T.filter(t=>t.done),N=T.filter(t=>!t.done),was=o.querySelector('details')?.open,B=(x,b,c)=>{const q=el('button',c,x);q.type='button';q.onclick=()=>task(b,q);return q};o.replaceChildren(el('h2','',N.length?'Do this now':D.length?'List is done. Nice work.':"Today's list"));
if(N.length){const g=B('Done',{id:N[0].id,done:1},'go');g.style.minWidth='120px';o.append(el('p','now',N[0].text));if(N[0].card){const a=el('a','','Open the card for this job');a.href='/'+key+'/'+N[0].card;a.style.cssText='display:flex;align-items:center;min-height:44px;font-weight:700';o.append(a)}o.append(g)}if(N.length>1){const l=el('ol');for(const t of N.slice(1)){const i=el('li'),f=B('Do first',{id:t.id,first:1}),y=B('Done',{id:t.id,done:1});f.setAttribute('aria-label','Do first: '+t.text);y.setAttribute('aria-label','Done: '+t.text);i.append(el('span','',t.text),f,y);l.append(i)}o.append(l)}
if(D.length){const d=el('details'),l=el('ol');d.open=!!was;l.style.marginTop=0;d.append(el('summary','','Done: '+D.length));for(const t of D){const i=el('li'),w=el('span'),b=B('Undo',{id:t.id,done:0});w.append(el('s','',t.text));b.setAttribute('aria-label','Undo: '+t.text);i.append(w,b);l.append(i)}d.append(l);o.append(d)}}
$('todof').onsubmit=async e=>{e.preventDefault();const i=$('todot'),x=i.value.trim(),q=e.target.querySelector('button');if(!x)return i.focus();if(await task({text:x},q))i.value='';q.disabled=false};
$('x').addEventListener('input',()=>$('x').classList.toggle('has',!!$('x').value));$('startw').onclick=()=>{const on=!!$('startw').dataset.on;if(on&&!confirm('Stop working? Claude wraps up and powers down.'))return;$('x').value=on?'We\u2019re done.':($('x').value.trim()||'We\u2019re live.');$('f').requestSubmit()};$('f').onsubmit=async e=>{e.preventDefault();const t=$('x').value.trim();if(!t)return;const b=$('f').querySelector('button.go');b.disabled=true;$('msg').textContent='';try{await api('/api',{text:t,job:jobData('new')});$('x').value='';delete jt.new;$('ndb').replaceChildren(jobForm('new'));$('nd').open=false;await load();$('msg').textContent='Posted.';setTimeout(load,3e3);setTimeout(load,9e3)}catch(e){$('msg').textContent=e.message}b.disabled=false};
// Dictation: record, send to /api/say, add the words to the box. The recording stays in memory until it has been written down.
function mic(b,box,msg,key){if(!window.MediaRecorder||!navigator.mediaDevices)return;b.hidden=false;let r,t0,iv,clip;const say=s=>msg.textContent=s,idle=()=>{b.disabled=false;b.classList.remove('rec');b.textContent=clip?'Try sending it again':'Dictate'};
const send=async()=>{b.disabled=true;b.textContent='Writing it down...';say('');try{const a=await new Promise((y,n)=>{const f=new FileReader();f.onload=()=>y(f.result.split(',').pop());f.onerror=n;f.readAsDataURL(clip)});
const q=await fetch('/api/say',{method:'POST',headers:{'x-key':key},body:a}),d=await q.json().catch(()=>({}));if(!q.ok){if(d.drop)clip=null;throw Error(d.error||'That did not work. Your recording is still here.')}clip=null;const o=box.value.trimEnd();box.value=o?o+' '+d.text:d.text;box.dispatchEvent(new Event('input',{bubbles:true}));say('Read it over before you post it.')}
catch(e){say(e instanceof TypeError?'No signal. Your recording is kept while this page is open.':e.message)}idle()};
b.onclick=async()=>{if(r)return r.stop();if(clip)return send();b.disabled=true;say('');let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){say('The microphone is blocked. Allow it for this site in your phone settings.');return idle()}
const c=[],k=['audio/webm;codecs=opus','audio/mp4'].find(x=>MediaRecorder.isTypeSupported(x));try{r=new MediaRecorder(s,{mimeType:k,audioBitsPerSecond:32000})}catch(e){r=new MediaRecorder(s)}
r.ondataavailable=e=>e.data.size&&c.push(e.data);r.onstop=()=>{clearInterval(iv);s.getTracks().forEach(t=>t.stop());const y=r.mimeType;r=null;clip=new Blob(c,{type:y});if(Date.now()-t0<700||!clip.size){clip=null;say('Too short. Tap, talk, then tap again.');return idle()}send()};
r.start(1000);t0=Date.now();b.disabled=false;b.classList.add('rec');const tick=()=>{const n=Math.floor((Date.now()-t0)/1000);b.textContent='Stop, '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(n>=180&&r)r.stop()};tick();iv=setInterval(tick,500)};idle()}
mic($('mic'),$('x'),$('msg'),key);
// A clip that plays once on each phone, before the page can be used. If it cannot load, the page opens as normal.
const FILMAT=Infinity,FILM='gnfilm1';async function film(){try{if(localStorage[FILM])return;localStorage[FILM+'t']=1;delete localStorage[FILM+'t']}catch(e){return}
const f=el('div'),p=el('p','','Loading...');f.id='film';f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label','Video');const rest=[...document.body.children].filter(x=>x.localName!=='script');let v,u,wd;
const end=ok=>{clearTimeout(wd);if(ok)try{localStorage[FILM]=1}catch(e){}f.remove();rest.forEach(x=>x.inert=false);document.body.classList.remove('film');if(u)URL.revokeObjectURL(u)},alive=()=>{clearTimeout(wd);wd=setTimeout(()=>end(false),20000)};
try{const get=async(i,k)=>{try{const r=await fetch('/api/clip?n='+i,{headers:{'x-key':key}});if(!r.ok)throw r.status;return r}catch(e){if(k>2||e===404)throw e;await new Promise(y=>setTimeout(y,k*800));return get(i,k+1)}},part=async i=>{const r=await get(i,1);const b=atob(await r.text()),a=new Uint8Array(b.length);for(let j=0;j<b.length;j++)a[j]=b.charCodeAt(j);alive();return[a,+r.headers.get('x-parts')]};
f.append(p);document.body.append(f);rest.forEach(x=>x.inert=true);document.body.classList.add('film');alive();
const[a,n]=await part(0),all=[a];for(let i=1;i<n;i+=3){all.push(...(await Promise.all([i,i+1,i+2].filter(k=>k<n).map(part))).map(x=>x[0]));p.textContent='Loading... '+Math.round(all.length/n*100)+'%'}if(!f.isConnected)return;clearTimeout(wd);
u=URL.createObjectURL(new Blob(all,{type:'video/mp4'}));v=el('video');v.playsInline=true;v.src=u;v.disablePictureInPicture=true;const b=el('button','','Play');b.type='button';
const go=async()=>{b.hidden=true;try{await v.play()}catch(e){b.hidden=false}};b.onclick=go;v.onended=()=>end(true);v.onerror=()=>end(false);v.onpause=()=>{if(!v.ended){b.textContent='Keep watching';b.hidden=false;b.focus()}};document.addEventListener('visibilitychange',()=>document.hidden&&v.pause());
f.replaceChildren(v,b);b.focus()}catch(e){end(false)}}
load().then(()=>{if(Date.now()>=FILMAT&&data?.role==='guest')film()});setInterval(()=>status(),5000);setInterval(()=>document.hidden||load(),20000);document.addEventListener('visibilitychange',()=>document.hidden||load());
</script></body></html>`;
// The traffic report. Owner only. Counts from the public sites: visits by day, how far people got, and which link was opened.
const REPORT = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Traffic</title><style>
:root{color-scheme:light dark;--bg:light-dark(#e9e6dc,#191b1e);--ink:light-dark(#22252b,#ecebe4);--dim:light-dark(#5d615f,#a5a8a4);--line:light-dark(#c4c0b2,#41454a);--bar:light-dark(#1f5a3c,#7fc79f);--card:light-dark(#fbfaf5,#24272b)}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif}main{max-width:820px;margin:0 auto;padding:20px 16px 72px}a{color:inherit}h1{font-size:34px;line-height:1.1;letter-spacing:-.02em;margin:14px 0 6px}h2{font-size:23px;line-height:1.2;margin:0}h3{font-size:17px;margin:24px 0 6px}p{margin:0}.dim{color:var(--dim);font-size:15px}
section{border-top:3px solid var(--ink);margin-top:36px;padding-top:14px}.top{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 0}button{font:inherit;font-size:16px;font-weight:600;min-height:44px;padding:8px 16px;border-radius:10px;border:1px solid var(--line);background:transparent;color:inherit;cursor:pointer}button[aria-pressed=true]{background:var(--ink);color:var(--card)}:focus-visible{outline:3px solid light-dark(#9a3324,#e58a78);outline-offset:2px}
.big{font-size:52px;font-weight:650;line-height:1.1;letter-spacing:-.03em;margin-top:8px}.plot{position:relative;display:flex;gap:2px;height:132px;border-bottom:1px solid var(--line);margin-top:26px}.plot i{position:absolute;left:0;right:0;border-top:1px solid var(--line);opacity:.5}.plot i span{position:absolute;right:0;top:-22px;font:13px system-ui,sans-serif;color:var(--dim)}
.d{flex:1;position:relative;display:flex;align-items:flex-end;justify-content:center;min-height:0;height:100%;padding:0;border:0;border-radius:0;background:none}.d b{display:block;width:100%;max-width:24px;background:var(--bar);border-radius:4px 4px 0 0}.d:hover b,.d:focus b{opacity:.7}.ax{display:flex;justify-content:space-between;font-size:13px;color:var(--dim);margin-top:4px}.say{min-height:24px;font-size:15px;margin-top:4px}
.row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;padding:7px 0}.row u{grid-column:1/-1;height:8px;border-radius:0 4px 4px 0;background:var(--bar);min-width:2px;text-decoration:none}.row.z u{visibility:hidden}.row span:nth-child(2){font-weight:600;font-variant-numeric:tabular-nums}
summary{min-height:44px;display:flex;align-items:center;font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:3px}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:7px 0;border-top:1px solid var(--line);font-weight:400;overflow-wrap:anywhere}td:not(:first-child),th:not(:first-child){text-align:right}
.co{border-top:1px solid var(--line);padding:12px 0}.co .top{margin-top:8px}input{font:inherit;width:100%;min-height:48px;padding:8px 10px;margin:4px 0 8px;background:var(--card);color:inherit;border:1px solid var(--line);border-radius:10px}label{font-weight:600}ul{margin:8px 0 0;padding-left:20px}li{margin:6px 0}li a{display:inline-block;padding:8px 0}
</style></head><body><main><a href="./" id="back">Back to Garage Notes</a><h1>Traffic</h1><p class="dim" id="sub">Loading...</p><div id="o"></div></main><script>
const $=i=>document.getElementById(i),key=location.pathname.split('/')[1],E=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},api=async(p,b)=>{const r=await fetch(p,{method:b?'POST':'GET',headers:{'x-key':key,'content-type':'application/json'},body:b&&JSON.stringify(b)}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'It did not load. Try again.');return d};$('back').href='/'+key;
let D,n=7;const SITES=[['Known Good','the pitch site','known-good.pages.dev','kg:visit',[['Opened it',['kg:visit']],['Tapped a truck system',['kg:truck']],['Put in their own numbers',['kg:math']],['Got to the bottom',['kg:end']]]],['Demo site','the guides','pauls-garage.pages.dev','visit',[['Opened it',['visit']],['Started the sample job',['job:leak']],['Finished the sample job',['job:end']]]],['Dead Letter Office','the game','deadletter.pages.dev','dlo:visit',null]];
const DAY=864e5,iso=i=>new Date(Date.parse(D.today)-i*DAY).toISOString().slice(0,10),nice=d=>new Date(d+'T12:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}),s=(k,a,b,shop)=>D.hits.reduce((t,x)=>t+(x.k===k&&(shop==null||x.shop===shop)&&x.day>=a&&x.day<=b?x.n:0),0),now=k=>s(k,iso(n-1),iso(0)),before=k=>s(k,iso(2*n-1),iso(n)),pl=(x,w)=>x.toLocaleString('en-US')+' '+w+(x===1?'':'s');
const versus=k=>{const a=now(k),b=before(k);return iso(2*n-1)<D.since?'Too new to compare yet.':a===b?'Same as the '+n+' days before.':(a>b?'Up from ':'Down from ')+b+' the '+n+' days before.'};
function row(t,v,max,x){const r=E('div',null,'row'+(v?'':' z')),u=E('u');u.style.width=(max?Math.min(1,v/max)*100:0)+'%';r.append(E('span',t),E('span',x??String(v)),u);return r}
function chart(k,name){const w=E('div'),p=E('div',null,'plot'),say=E('p','Tap a bar for that day.','say dim'),v=[];for(let i=n-1;i>=0;i--)v.push([iso(i),s(k,iso(i),iso(i))]);const m=Math.max(...v.map(x=>x[1])),top=m<5?5:Math.ceil(m/(10**Math.floor(Math.log10(m))/2))*(10**Math.floor(Math.log10(m))/2);const g=E('i'),gl=E('span',String(top));g.style.top='0';g.append(gl);p.append(g);p.setAttribute('role','group');p.setAttribute('aria-label',name+', visits each day');
for(const[d,x]of v){const b=E('button',null,'d'),c=E('b'),t=nice(d)+': '+pl(x,'visit');c.style.height=x/top*100+'%';b.type='button';b.setAttribute('aria-label',t);b.onclick=b.onmouseenter=b.onfocus=()=>say.textContent=t;b.append(c);p.append(b)}const ax=E('div',null,'ax');ax.append(E('span',nice(v[0][0])),E('span','Today'));w.append(p,ax,say);return w}
const guides=()=>Object.entries(D.hits.filter(x=>x.k.startsWith('card:')&&x.day>=iso(n-1)).reduce((o,x)=>(o[x.k]=(o[x.k]||0)+x.n,o),{})).map(([k,v])=>[D.titles[k.slice(5)]||k.slice(5),v]).sort((a,b)=>b[1]-a[1]);
const link=l=>({kg:s('kg:visit','0','9',l.code),demo:s('visit','0','9',l.code),end:s('kg:end','0','9',l.code),math:s('kg:math','0','9',l.code),last:D.hits.filter(x=>x.shop===l.code).map(x=>x.day).sort().pop()});
function text(){const L=['TRAFFIC REPORT, '+nice(iso(n-1))+' to '+nice(iso(0)),''];for(const[a,b,,k,f]of SITES){L.push(a+' ('+b+'): '+pl(now(k),'visit')+'. '+versus(k));if(f)for(const[t,q]of f.slice(1))L.push('  '+t+': '+now(q[0]))}const g=guides().slice(0,5);if(g.length)L.push('','Guides opened most:',...g.map(x=>'  '+x[0]+': '+x[1]));if(D.links.length)L.push('','Links we gave out, all time:',...D.links.map(l=>{const x=link(l);return'  '+l.name+': '+(x.last?'Known Good '+x.kg+', demo '+x.demo+', last opened '+nice(x.last):'not opened yet')}));L.push('','Counting since '+nice(D.since)+'.','Visits, not people. One person can visit twice.');return L.join('\\n')}
const copy=(b,t)=>async()=>{const o=b.textContent;try{await navigator.clipboard.writeText(t());b.textContent='Copied'}catch(e){b.textContent='Could not copy'}setTimeout(()=>b.textContent=o,1800)};
function draw(){const o=$('o');o.replaceChildren();$('sub').textContent='Visits, not people, and never who. Counting since '+nice(D.since)+'. Days are US Central time.';const c=E('div',null,'top');for(const x of[7,30]){const b=E('button','Last '+x+' days');b.setAttribute('aria-pressed',n===x);b.onclick=()=>{n=x;draw()};c.append(b)}const cp=E('button','Copy the report');cp.onclick=copy(cp,text);c.append(cp);o.append(c);
for(const[a,b,u,k,f]of SITES){const S=E('section'),v=now(k);S.append(E('h2',a),E('p','Visits to '+b+', '+u,'dim'),E('div',v.toLocaleString('en-US'),'big'),E('p',versus(k)),chart(k,a));if(f){S.append(E('h3','How far they got'));const base=now(f[0][1][0]);for(const[t,q]of f){const x=now(q[0]);S.append(row(t,x,Math.max(base,1)))}}
if(k==='visit'){const g=guides();S.append(E('h3','Guides opened'));if(!g.length)S.append(E('p','None yet.','dim'));for(const[t,x]of g.slice(0,8))S.append(row(t,x,g[0][1]))}o.append(S)}
const S=E('section');S.append(E('h2','Who opened their link'),E('p','Make one for each company you pitch. You will see if anybody there opened it. Use the company, not a person.','dim'));for(const l of D.links){const x=link(l),w=E('div',null,'co'),t=E('div',null,'top');w.append(E('b',l.name),E('p',x.last?'Known Good: '+pl(x.kg,'visit')+(x.end?', got to the bottom':'')+(x.math?', put in their own numbers':'')+'. Demo: '+pl(x.demo,'visit')+'. Last opened '+nice(x.last)+'.':'Not opened yet.'));for(const[h,z]of[['Copy Known Good link','known-good'],['Copy demo link','pauls-garage']]){const b=E('button',h);b.onclick=copy(b,()=>'https://'+z+'.pages.dev/?s='+l.code);t.append(b)}w.append(t);S.append(w)}
const F=E('form'),lb=E('label','Company or shop'),i=E('input'),g=E('button','Make a link'),m=E('p');F.style.marginTop='14px';lb.htmlFor=i.id='co';i.maxLength=40;m.setAttribute('role','status');F.append(lb,i,g,m);F.onsubmit=async e=>{e.preventDefault();if(!i.value.trim())return i.focus();g.disabled=true;try{await api('/api/site',{name:i.value.trim()});await load()}catch(e){m.textContent=e.message;g.disabled=false}};S.append(F);o.append(S);
const X=E('section');X.append(E('h2','Leave yourself out'),E('p','Open each of these once on your own phone and computer. After that, your visits do not count there.','dim'));const ul=E('ul');for(const[a,,u]of SITES){const q=E('li'),z=E('a',a);z.href='https://'+u+'/?me=1';z.target='_blank';z.rel='noopener';q.append(z);ul.append(q)}X.append(ul);const dt=E('details'),tb=E('table'),h=E('tr');dt.append(E('summary','Daily numbers'));h.append(...['Day',...SITES.map(x=>x[0])].map(x=>E('th',x)));tb.append(h);for(let j=0;j<n;j++){const r=E('tr');r.append(...[nice(iso(j)),...SITES.map(x=>s(x[3],iso(j),iso(j)))].map(x=>E('td',String(x))));tb.append(r)}dt.append(tb);X.append(dt);if(D.old)X.append(E('p',pl(D.old,'older demo visit')+' left out. They were mixed in with our own testing.','dim'));o.append(X)}
async function load(){try{D=await api('/api/traffic');draw()}catch(e){$('sub').textContent=e.message}}load();
</script></body></html>
`;
const H = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex',
  'content-security-policy': "default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';connect-src 'self';media-src blob:;worker-src 'self';base-uri 'none';form-action 'none';frame-ancestors 'none'" };
const SW = `const C='pages-1';addEventListener('install',e=>skipWaiting());addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('message',e=>e.waitUntil(keep(e.data)));const keep=async u=>{const r=await fetch(u);if(r.ok)await(await caches.open(C)).put(u,r)};
addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.mode!=='navigate'||!/^\\/[^/]+\\/[a-z0-9]+$/.test(new URL(e.request.url).pathname))return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(k=>k.put(e.request.url,c)))}return r}).catch(async x=>{const r=await caches.match(e.request.url);if(r)return r;throw x}))});`;
// Job boxes. Returns the values to store, or a string saying what is wrong.
const cleanJob = j => {
  const n = (v, hi) => { if (v == null || String(v).trim() === '') return null; const x = Number(String(v).replace(/[$,\s]/g, '')); return x >= 0 && x <= hi ? Math.round(x * 100) / 100 : NaN; };
  const hours = n(j.hours, 500), rate = n(j.rate, 1000), cost = n(j.cost, 100000), t = v => typeof v === 'string' ? v.trim() : '';
  if ([hours, rate, cost].some(Number.isNaN)) return 'Hours and costs have to be plain numbers.';
  const veh = t(j.veh), parts = t(j.parts), found = t(j.found);
  if (veh.length > 30 || parts.length > 200 || !['', 'yes', 'no', 'none'].includes(found)) return 'Something in the job details is too long.';
  return [veh, hours, hours == null ? null : rate, cost, parts, found];
};
// Added to a card when it is opened here: what healthy trucks read in this shop, next to the book number. The public copies never get this.
const SHOP = `<script>{const K='gnr',c=location.pathname.split('/')[2],show=l=>{for(const s of document.querySelectorAll('section[id^="s-"]')){const r=l.filter(x=>x.k.split(' ').includes(c+':'+s.id.slice(2)));if(!r.length||s.querySelector('.good'))continue;const v=r.map(x=>x.v),a=Math.min(...v),b=Math.max(...v),p=document.createElement('p');p.className='want good';p.style.color='var(--ok)';p.textContent='Good ones in your shop: '+(a===b?a:a+' to '+b)+' '+r[0].u+' ('+v.length+(v.length>1?' readings':' reading')+')';(s.querySelector('.want')||s.querySelector('h2')).after(p)}};
fetch('/api/good',{headers:{'x-key':location.pathname.split('/')[1]}}).then(r=>r.ok?r.json():0).then(d=>{if(!d)return;try{localStorage[K]=JSON.stringify(d.list)}catch(e){}show(d.list)}).catch(()=>{try{show(JSON.parse(localStorage[K]||'[]'))}catch(e){}})}</script>`;
// Goes on every step by step card: hands-free voice, the work order, and the handoff link. All of it runs on the phone.
// Also on every step by step card: the basics, and proved against guessed.
const BASIC = String.raw`<style>
#kfirst,#kstuck{background:var(--card);border:1px solid var(--line);border-left:8px solid var(--tag);border-radius:6px;padding:0 14px;margin:12px 0}#kfirst>summary,#kstuck>summary{min-height:52px;display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer}#kfirst[open],#kstuck[open]{padding-bottom:12px}#kfirst.done{border-left-color:var(--ok)}#kfirst>summary span{margin-left:auto;color:var(--dim);font-size:15px}
#kfirst label{display:flex;align-items:center;gap:12px;min-height:46px;padding:4px 0;border-top:1px solid var(--line);font-weight:500;cursor:pointer}#kfirst input{flex:none;width:24px;height:24px;margin:0;accent-color:var(--ok)}#kstuck h4{font-size:17px;margin:12px 0 2px}#kstuck ul{margin:0;padding-left:20px}
</style>
<script>{
const $=i=>document.getElementById(i),E=(t,s)=>{const e=document.createElement(t);if(s!=null)e.textContent=s;return e},K='gnbasic-'+location.pathname.split('/')[2],get=(k,d)=>{try{return JSON.parse(localStorage[k])??d}catch(e){return d}},put=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
const L=['I saw it act up myself','I know what was worked on last','Battery, fuses and grounds are good','It has fuel, and the fluids are right','I looked for loose plugs, rubbed wires and leaks'];let on=get(K,[]);
const secs=()=>[...document.querySelectorAll('section[id^="s-"]')].filter(s=>!s.hidden),name=s=>s.querySelector('h2').textContent.trim();
// Basics first. It folds itself once they are all checked, and stays the way it was left.
const d=E('details');d.id='kfirst';const h=E('summary','Basics first'),n=E('span');h.append(n);d.append(h);const show=()=>{n.textContent=on.length+' of '+L.length;d.classList.toggle('done',on.length===L.length)};
const box=L.map((t,i)=>{const l=E('label'),c=E('input');c.type='checkbox';c.checked=on.includes(i);c.onchange=()=>{on=on.filter(x=>x!==i);if(c.checked)on.push(i);put(K,on);show();if(on.length===L.length)d.open=false};l.append(c,t);d.append(l);return c});
d.open=on.length<L.length&&get('gnbasicopen',true);h.onclick=()=>put('gnbasicopen',!d.open);show();
// Stuck: what the readings prove, and what is still a guess.
const s=E('details');s.id='kstuck';const w=E('div');s.append(E('summary','Stuck? Sort it out'),w);
const fill=()=>{w.replaceChildren();const g=(t,l,none)=>{w.append(E('h4',t));if(!l.length)return w.append(E('p',none));const u=E('ul');l.slice(0,12).forEach(x=>u.append(E('li',name(x))));if(l.length>12)u.append(E('li','And '+(l.length-12)+' more'));w.append(u)},S=secs(),k=c=>S.filter(x=>x.classList.contains(c));
g('You proved these are good',k('ok'),'Nothing yet.');g('These read wrong',[...k('bad'),...k('warn')],'Nothing yet.');g('Still a guess',S.filter(x=>!['ok','bad','warn'].some(c=>x.classList.contains(c))),'Nothing. You checked it all.');
const p=E('p','If the part you want to buy is not backed up by the top two lists, you are guessing. Go back to the last thing you know for sure and take one step from there.');p.style.cssText='margin-top:12px;font-weight:600';w.append(p)};s.firstChild.onclick=fill;$('list').addEventListener('click',()=>setTimeout(()=>s.open&&fill()));$('list').addEventListener('input',()=>setTimeout(()=>s.open&&fill()));
$('list').before(d,s);
if([...document.querySelectorAll('section[id^="s-"] .in span')].some(x=>/^(V|A|ohms?|volts|amps)$/i.test(x.textContent.trim()))){const a=E('a','Volts, amps and ohms: do the math');a.href='./volts';a.style.cssText='display:flex;align-items:center;min-height:44px';s.after(a)}
$('new')?.addEventListener('click',()=>setTimeout(()=>{if(secs().some(x=>x.className)||document.querySelector('#new').textContent.startsWith('Tap'))return;on=[];put(K,on);box.forEach(c=>c.checked=false);show();d.open=get('gnbasicopen',true);s.open=false}));
}</script>`;
const KIT = String.raw`<style>
#kbar{display:flex;gap:8px;margin:12px 0 4px;flex-wrap:wrap}#kbar button{flex:1 1 30%;min-height:52px;padding:8px 6px;font-size:16px;line-height:1.15}#kbar .kt{flex-basis:100%;background:var(--tag);color:var(--tagink);border-color:var(--tagink);font-size:18px}
#kin{border-left-color:var(--tag)}
#kv,#kw,#kh{border:0;padding:0;margin:0;width:100%;max-width:none;height:100%;max-height:none;color:var(--ink);background:var(--bg)}#kv::backdrop{background:var(--bg)}
#kv{background:#17191c;color:#f3f1e9}.kwrap{max-width:640px;min-height:100%;margin:0 auto;padding:16px 16px 28px;display:flex;flex-direction:column;gap:12px}
#kv button{background:#24272b;color:#f3f1e9;border-color:#5b6066}#kv .kbig{min-height:68px;font-size:21px;text-align:left}#kv .kn{color:#f0c23b;margin-right:10px}
#kv h2{font-size:30px;line-height:1.15}#kv .kwant{font-size:21px;color:#f0c23b;font-weight:600}#kv .kd{background:#5c1d14;color:#fff;border-radius:6px;padding:10px 12px;font-weight:600}#kv .khow{color:#c9cac4;font-size:17px}#kv .kres{font-size:22px;font-weight:700;min-height:1.4em}
#kear{display:flex;align-items:center;gap:12px;font-weight:600;min-height:44px}#kear i{flex:none;width:18px;height:18px;border-radius:50%;background:#5b6066}#kear.on i{background:#f0c23b;animation:kp 1.2s ease-in-out infinite}#kear.talk i{background:#7fc79f}@keyframes kp{50%{transform:scale(1.5);opacity:.5}}@media(prefers-reduced-motion:reduce){#kear i{animation:none!important}}
.krow{display:flex;gap:8px;flex-wrap:wrap}.krow>*{flex:1 1 40%}#kv input{width:100%;height:68px;font-size:30px;background:#24272b;color:#f3f1e9;border-color:#5b6066}.kfoot{margin-top:auto;padding-top:14px}
#kw textarea,#kh textarea{min-height:64px}#kw pre{white-space:pre-wrap;overflow-wrap:anywhere;font:16px/1.5 ui-monospace,monospace;background:var(--card);border:1px solid var(--line);border-radius:6px;padding:14px;margin:0}#kw label,#kh label{font-weight:600}
@media print{body>*:not(#kw){display:none!important}#kw{position:static;height:auto}#kw .noprint{display:none!important}}
</style>
<script>{
const $=i=>document.getElementById(i),E=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e},B=(t,f,c)=>{const b=E('button',c||'',t);b.type='button';b.onclick=f;return b};
const card=location.pathname.split('/')[2],K='gnkit-'+card,title=document.querySelector('h1').textContent.trim(),secs=()=>[...document.querySelectorAll('section[id^="s-"]')].filter(s=>!s.hidden),key=s=>s.id.slice(2);
let M={};try{M=JSON.parse(localStorage[K]||'{}')||{}}catch(e){}const keep=()=>{try{localStorage[K]=JSON.stringify(M)}catch(e){}};
const long=t=>/(^|\D)\d([ -]?\d){6}(?!\d)/.test(t),LONG='That looks like a truck number. Take it out first.';
const T=(s,c)=>[...s.querySelectorAll(c)].map(e=>e.textContent.trim()).join(' '),head=s=>s.querySelector('h2').textContent.trim(),unit=s=>s.querySelector('.in span')?.textContent.trim()||'';
const field=s=>s.querySelector('.in input'),opts=s=>[...s.querySelectorAll('.in button')],val=s=>{const p=opts(s).find(b=>b.getAttribute('aria-pressed')==='true');return p?p.textContent:(field(s)?.value.trim()||'')},wantOf=s=>(s.querySelector('.want')?.textContent||'').replace(/^Want: /,''),kind=s=>['ok','bad','warn'].find(c=>s.classList.contains(c))||'';
const put=(s,v)=>{const b=opts(s).find(b=>b.textContent===v);if(b){if(b.getAttribute('aria-pressed')!=='true')b.click();return true}const i=field(s);if(!i||!v)return false;i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));return true};
const wipe=s=>{const b=opts(s).find(b=>b.getAttribute('aria-pressed')==='true');if(b)b.click();else if(field(s)){field(s).value='';field(s).dispatchEvent(new Event('input',{bubbles:true}))}};
const same=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const dlg=(id,label)=>{const d=E('dialog');d.id=id;d.setAttribute('aria-label',label);const w=E('div','kwrap');d.append(w);document.body.append(d);d.w=w;return d};

// ---- 1. Talk me through it
const V=dlg('kv','Talk me through it'),SR=window.SpeechRecognition||window.webkitSpeechRecognition,syn=window.speechSynthesis;let ear=null,mode='',cur=null,hist=[],mute=false,open=false,turn=0,quiet=0;
const spoken=t=>t.replace(/\bPSI\b/g,'P S I').replace(/(\d)\s*V\b/g,'$1 volts').replace(/(\d)\s*A\b/g,'$1 amps').replace(/(\d)\s*F\b/g,'$1 degrees').replace(/\bRPM\b/g,'R P M').replace(/\bTPS\b/g,'throttle sensor').replace(/\binHg\b/g,'inches');
function say(t,then){const me=++turn;stopEar();if(!open)return;if(mute||!syn||!window.SpeechSynthesisUtterance){then&&then();return}syn.cancel();const parts=spoken(t).match(/[^.!?]+[.!?]*/g)||[];status('talk','Talking. Tap an answer any time.');let i=0;const nxt=()=>{if(me!==turn||!open)return;if(i>=parts.length)return then&&then();const u=new SpeechSynthesisUtterance(parts[i++].trim());u.lang='en-US';u.rate=1;u.onend=u.onerror=()=>setTimeout(nxt,60);syn.speak(u)};nxt()}
let earLine;function status(c,t){if(!earLine)return;earLine.className=c;earLine.lastChild.textContent=t}
function stopEar(){if(ear){const e=ear;ear=null;e.onend=e.onresult=e.onerror=null;try{e.abort()}catch(x){}}}
function listen(){if(!open)return;if(!SR||mode==='tap')return status('','Tap your answer.');stopEar();const me=turn,r=ear=new SR();r.lang='en-US';r.interimResults=false;r.maxAlternatives=3;r.continuous=false;let got=false;
r.onresult=e=>{got=true;quiet=0;const alts=[...e.results[0]].map(a=>a.transcript);ear=null;if(me===turn)heard(alts)};
r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){mode='tap';ear=null;status('','This phone will not let me listen. Tap your answer. I will keep reading out loud.')}};
r.onend=()=>{if(ear!==r)return;ear=null;if(got||me!==turn||!open||mode==='tap')return;if(++quiet>9){status('','I stopped listening to save your battery. Tap Listen again.');return}setTimeout(()=>me===turn&&listen(),250)};
try{r.start();status('on','Listening. Say it, or tap it.')}catch(x){status('','Tap your answer.')}}
const N={zero:0,oh:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
function number(t){t=' '+t.toLowerCase().replace(/,(?=\d{3}\b)/g,'').replace(/-/g,' ')+' ';if(/\b(minus|negative)\b/.test(t))return null;t=t.replace(/(\d+) point (\d+)/g,'$1.$2');const dg=t.match(/\d+(?:\.\d+)?|\.\d+/g);if(dg){if(dg.length>1)return null;let n=dg[0];const m=t.match(/(\d+) point ((?:\w+ ?)+)/);if(m){const d=m[2].trim().split(' ').map(w=>N[w]).filter(x=>x!=null&&x<10);if(d.length)n=m[1]+'.'+d.join('')}if(/\d and a half\b/.test(t))n=String(+n+.5);return n}
if(/\bhalf (a|of a|an)\b|\bone half\b/.test(t)&&!/\band a half\b/.test(t))return'0.5';const w=t.trim().split(/\s+/);let tot=0,part=0,any=false,dec=null;for(const x of w){if(x==='point'){dec='';continue}if(N[x]!=null){if(dec!=null){if(N[x]>9)return null;dec+=N[x]}else{if(any&&part%10&&N[x]<10)return null;part+=N[x]}any=true}else if(x==='hundred'&&any)part*=100;else if(x==='thousand'&&any){tot+=part*1000;part=0}}if(!any)return null;let n=tot+part;if(/\band a half\b/.test(t))n+=.5;return dec?n+'.'+dec:String(n)}
const ORD=[['one','1','first'],['two','2','to','too','second'],['three','3','third'],['four','4','for','fourth'],['five','5','fifth']];
function pick(s,t){const o=opts(s),h=same(t);if(!o.length)return null;const ex=o.filter(b=>same(b.textContent)===h);if(ex.length===1)return ex[0];const bare=h.replace(/^(number|option|answer|choice|its|it is|the) /,'');const n=ORD.findIndex(l=>l.includes(bare));if(n>=0&&o[n])return o[n];
if(/^(good|fine|ok|okay|all good|looks good|its good|it is good)$/.test(h)){const w=o.filter(b=>same(b.textContent)===same(wantOf(s)));return w.length===1?w[0]:null}
const W=new Set(h.split(' ')),neg=x=>/\b(no|not|never|nothing|won t|doesn t|isn t|can t|cant|wont|dont|don t|doesnt|isnt)\b/.test(x),sc=o.map(b=>{const l=same(b.textContent).split(' ');return neg(same(b.textContent))!==neg(h)?0:l.filter(w=>W.has(w)).length/l.length}),m=Math.max(...sc);return m>=.6&&sc.filter(x=>x===m).length===1?o[sc.indexOf(m)]:null}
function heard(alts){if(!open)return;status('','I heard: "'+alts[0]+'"');for(const a of alts){const h=same(a);
if(/^(stop|quit|close|im done|i m done|stop talking)$/.test(h))return shut();if(/^(repeat|say again|say that again|again|what|say it again|repeat that)$/.test(h))return show();if(/^(back|go back|undo|wrong|thats wrong|that s wrong|no wrong|scratch that)$/.test(h))return back();if(/^(skip|skip it|skip that|not now)$/.test(h))return skip();if(/^(next|keep going|go on|continue|done|keep checking|next one)$/.test(h)&&!cur)return more()}
if(!cur)return say('Say next, or back.',listen);
if(opts(cur).length)for(const a of alts){const b=pick(cur,a);if(b)return answer(b.textContent)}
if(field(cur))for(const a of alts){const n=number(a);if(n!=null)return answer(n)}
say(field(cur)?'I did not get a number. Say it again.':'I did not match that. Say the number in front of your answer.',listen)}
const skipped=new Set();
function here(){const L=secs(),t=same($('say').textContent),m=L.find(s=>!kind(s)&&same(head(s))===t);if(m&&!skipped.has(m))return m;return null}
function show(first){if(!open)return;cur=here();draw();const s=cur;let t=first?'Okay. '+title+'. ':'';if(s){const x=T(s,'.danger');t+=(x?'Safety first. '+x+' ':'')+head(s).replace(/([^.?!])$/,'$1.')+' '+T(s,'.how')+' You want: '+wantOf(s)+'. ';const o=opts(s);if(o.length)t+=(field(s)?'Or say: ':'Say: ')+o.map((b,i)=>(i+1)+', '+b.textContent).join('. ')+'. ';if(field(s))t+='Tell me the number'+(unit(s)?', in '+unit(s):'')+'.'}else t+=$('say').textContent+' '+$('why').textContent+(next1()?' Say next to keep checking.':' Say stop when you are done.');say(t,listen)}
const next1=()=>secs().find(s=>!kind(s)&&!skipped.has(s));
function force(s){cur=s;draw();const x=T(s,'.danger'),o=opts(s);say((x?'Safety first. '+x+' ':'')+head(s)+'. '+T(s,'.how')+' You want: '+wantOf(s)+'. '+(o.length?'Say: '+o.map((b,i)=>(i+1)+', '+b.textContent).join('. ')+'. ':'')+(field(s)?'Tell me the number.':''),listen)}
function more(){const s=next1();s?force(s):show()}
function skip(){if(cur)skipped.add(cur);more()}
function answer(v){const s=cur;hist.push(s);skipped.delete(s);if(!put(s,String(v)))return show();const r=s.querySelector('.res')?.textContent||'',k=kind(s);draw(k,v+(field(s)&&!opts(s).some(b=>b.textContent===v)?' '+unit(s):'')+'. '+r);navigator.vibrate&&navigator.vibrate(k==='ok'?60:[120,80,120]);say('Got '+v+(field(s)&&!opts(s).some(b=>b.textContent===v)?' '+unit(s):'')+'. '+r,()=>setTimeout(()=>open&&show(),350))}
function back(){const s=hist.pop();if(!s)return say('Nothing to undo.',listen);wipe(s);s.hidden?show():force(s)}
function draw(k,res){const w=V.w,s=cur;w.replaceChildren();const top=E('div','krow'),L=secs();top.append(E('p','khow',L.filter(kind).length+' of '+L.length+' checks done'));w.append(top);
if(s){const x=T(s,'.danger');if(x)w.append(E('p','kd',x));const h=E('h2','',head(s));h.tabIndex=-1;w.append(h,E('p','kwant','You want: '+wantOf(s)));if(T(s,'.how'))w.append(E('p','khow',T(s,'.how')));if(res){const r=E('p','kres',res);r.style.color=k==='ok'?'#7fc79f':k==='bad'?'#ff9d8a':'#f0c23b';w.append(r)}else{for(const[i,b]of opts(s).entries()){const q=B('',()=>answer(b.textContent),'kbig');q.append(E('span','kn',String(i+1)),b.textContent);w.append(q)}
if(field(s)){const f=E('form','krow'),i=E('input');i.type='text';i.inputMode='decimal';i.maxLength=6;i.setAttribute('aria-label',head(s)+(unit(s)?', in '+unit(s):''));i.placeholder=unit(s);i.onfocus=()=>{turn++;stopEar();syn&&syn.cancel();status('','Type it, then tap Enter it.')};const g=E('button','','Enter it');f.append(i,g);f.onsubmit=e=>{e.preventDefault();if(i.value.trim())answer(i.value.trim())};w.append(f)}}}
else{const h=E('h2','',$('say').textContent);w.append(h,E('p','khow',$('why').textContent));if(next1())w.append(B('Next check',more,'kbig'))}
earLine=E('div');earLine.id='kear';earLine.setAttribute('role','status');earLine.append(E('i'),E('span','',''));w.append(earLine);
const f=E('div','krow kfoot');f.append(B('Say it again',()=>cur&&!here()?force(cur):show()),B('Back',back),B('Skip',skip),B(mode==='tap'||!SR?(mute?'Voice on':'Voice off'):'Listen again',()=>{if(mode==='tap'||!SR){mute=!mute;if(mute)syn&&syn.cancel();draw();if(!mute)show()}else{quiet=0;turn++;syn&&syn.cancel();listen()}}),B('Stop',shut));w.append(f);V.scrollTop=0}
function shut(){open=false;turn++;stopEar();syn&&syn.cancel();lock&&lock.release().catch(()=>{});lock=null;if(V.open)V.close();$('next')?.scrollIntoView({block:'start'})}
let lock=null;const wake=()=>navigator.wakeLock?.request('screen').then(l=>open?lock=l:l.release()).catch(()=>{});V.addEventListener('close',()=>open&&shut());V.addEventListener('cancel',()=>{open=false});document.addEventListener('visibilitychange',()=>{if(!open)return;if(document.hidden){turn++;stopEar();syn&&syn.cancel()}else{wake();draw();status('','Welcome back. Tap Say it again.')}});
function talk(){open=true;quiet=0;hist=[];skipped.clear();cur=null;V.showModal();wake();show(true)}

// ---- 3. The write-up writes itself
const W=dlg('kw','Write it up');
function text(){const L=secs(),l=s=>{const v=val(s),n=field(s)&&!opts(s).some(b=>b.textContent===v);return'- '+head(s).replace(/[?.]$/,'')+': '+v+(n&&unit(s)?' '+unit(s):'')},bad=L.filter(s=>/bad|warn/.test(kind(s))),ok=L.filter(s=>kind(s)==='ok'),cause=$('fix')?.value.trim();
return['COMPLAINT',M.c?.trim()||title,'','WHAT WE FOUND',...(bad.length?bad.map(s=>l(s)+'. Should be: '+wantOf(s)+'.'):['- Nothing read wrong yet.']),'','CAUSE',cause||'Not filled in yet.','','REPAIR',M.r?.trim()||'Not filled in yet.','',...(ok.length?['CHECKED AND GOOD',...ok.map(l),'']:[]),$('time')?.textContent?'TIME: '+$('time').textContent.replace(/^Card open for /,'about ').replace(/\.$/,''):'TIME: not tracked'].join('\n')}
function writeup(){const w=W.w;w.replaceChildren();const h=E('h1','','Work order');w.append(h,E('p','dim noprint','Built from the answers on this card. Fill in the three boxes and it is ready. No names, plates or truck numbers.'));const pre=E('pre'),m=E('p','noprint');m.setAttribute('role','status');m.style.fontWeight=600;const up=()=>{pre.textContent=text()};
const box=(id,lab,get,set)=>{const l=E('label','noprint',lab),t=E('textarea','noprint');l.htmlFor=t.id=id;t.maxLength=600;t.value=get()||'';t.oninput=()=>{set(t.value);up()};w.append(l,t)};
box('kwc','What was it doing?',()=>M.c,v=>{M.c=v;keep()});if($('fix'))box('kwf','What was really wrong?',()=>$('fix').value,v=>{$('fix').value=v;$('fix').dispatchEvent(new Event('input',{bubbles:true}))});box('kwr','What did you do to fix it?',()=>M.r,v=>{M.r=v;keep()});up();
const ok=f=>()=>{if(long(M.c||'')||long(M.r||'')||long($('fix')?.value||''))return m.textContent=LONG;f()},r=E('div','krow noprint');r.append(B('Copy it',ok(async()=>{try{await navigator.clipboard.writeText(text());m.textContent='Copied. Paste it in your work order.'}catch(e){m.textContent='This phone would not let it copy. Press and hold the text instead.'}})));if(navigator.share)r.append(B('Send it',ok(()=>navigator.share({text:text()}).catch(()=>{}))));r.append(B('Print it',ok(()=>print())),B('Close',()=>W.close()));w.append(pre,m,r);W.showModal();h.tabIndex=-1;h.focus()}

// ---- 4. Shift handoff
const HD=dlg('kh','Hand it off'),enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),dec=t=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
const link=()=>location.origin+location.pathname+'#h='+enc({c:card,t:Date.now(),a:secs().filter(kind).map(s=>[key(s),val(s)]),f:($('fix')?.value||'').slice(0,600),n:(M.n||'').slice(0,400)});
function hand(){const w=HD.w;w.replaceChildren();const h=E('h1','','Hand it off');h.tabIndex=-1;const n=secs().filter(kind).length,m=E('p');m.setAttribute('role','status');m.style.fontWeight=600;const l=E('label','','Anything the next person should know?'),t=E('textarea');l.htmlFor=t.id='khn';t.maxLength=400;t.placeholder='Battery is on the charger. Starter bolts are loose.';t.value=M.n||'';t.oninput=()=>{M.n=t.value;keep()};
w.append(h,E('p','',n?'The next mechanic opens your link and lands right here, with all '+n+' of your answers already in.':'You have not answered anything on this card yet. Do a check or two first.'),l,t);
const warn=E('section','warn');warn.append(E('p','',"Only send this to somebody in your shop. The link opens your own Garage Notes, so they can see your notes and post on it. Anybody else gets the plain text instead."));w.append(warn);
const ok=f=>()=>{if(long(M.n||'')||long($('fix')?.value||''))return m.textContent=LONG;f()},copy=(v,s)=>navigator.clipboard.writeText(v).then(()=>m.textContent=s,()=>m.textContent='This phone would not let it copy.'),r=E('div','krow');
if(n){if(navigator.share)r.append(B('Send the link',ok(()=>navigator.share({title,url:link()}).catch(()=>{}))));r.append(B('Copy the link',ok(()=>copy(link(),'Copied. Send it to the next shift.'))),B('Copy as plain text',ok(()=>copy('HANDOFF: '+title+'\n'+(M.n?.trim()?'NOTE: '+M.n.trim()+'\n':'')+'NEXT: '+$('say').textContent+'\n\n'+text(),'Copied as plain text.'))))}r.append(B('Close',()=>HD.close()));w.append(m,r);HD.showModal();h.focus()}
function arrive(){const g=location.hash.match(/^#h=([\w-]{10,8000})$/);if(!g)return;let d;try{d=dec(g[1])}catch(e){}history.replaceState(null,'',location.pathname);const all=new Map([...document.querySelectorAll('section[id^="s-"]')].map(s=>[key(s),s])),ok=d&&d.c===card&&Array.isArray(d.a)&&d.a.length<80;const s=E('section');s.id='kin';s.setAttribute('role','status');$('list')?.before(s);if(!ok)return s.append(E('h2','','That handoff link is broken.'),E('p','how','Ask for it again.'));
const a=d.a.filter(x=>Array.isArray(x)&&all.has(x[0])&&typeof x[1]==='string'&&x[1].length<120),mine=secs().filter(kind).length,ago=Math.max(0,Math.round((Date.now()-Number(d.t||0))/6e4));s.append(E('h2','','Somebody handed you this truck.'),E('p','',a.length+(a.length===1?' check':' checks')+' done, '+(ago<2?'just now':ago<90?ago+' min ago':ago<2880?Math.round(ago/60)+' hours ago':Math.round(ago/1440)+' days ago')+'.'));if(typeof d.n==='string'&&d.n.trim())s.append(E('p','want','They said: '+d.n.slice(0,400)));if(mine)s.append(E('p','danger','You already have '+mine+(mine===1?' answer':' answers')+' on this card. Taking this one replaces them.'));
const r=E('div','in');r.append(B('Pick up where they left off',()=>{if(mine){$('new').click();$('new').click()}for(let i=0;i<6;i++)for(const[k,v]of a){const x=all.get(k);if(!x.hidden&&val(x)!==v)put(x,v)}if($('fix')&&typeof d.f==='string'&&d.f){$('fix').value=d.f.slice(0,600);$('fix').dispatchEvent(new Event('input',{bubbles:true}))}const n=a.filter(([k,v])=>val(all.get(k))===v).length;s.replaceChildren(E('h2','',n===a.length?'You have it. All '+n+' checks are in.':n+' of '+a.length+' checks came over. The card changed since then, so look them over.'));if(typeof d.n==='string'&&d.n.trim())s.append(E('p','want','They said: '+d.n.slice(0,400)));s.append(E('p','how','The yellow bar tells you what is next. Check anything you are not sure of yourself.'))},'go'),B('No thanks',()=>s.remove()));s.append(r);s.scrollIntoView({block:'center'})}

const bar=E('div');bar.id='kbar';bar.append(B('Talk me through it',talk,'kt'),B('Write it up',writeup),B('Hand it off',hand));$('list').before(bar);
bar.after(E('p','how','Talk me through it reads each check out loud and takes your answer by voice. Your phone\'s maker turns your voice into words. We do not keep it.'));$('new')?.addEventListener('click',()=>setTimeout(()=>{if(!secs().some(kind)&&!$('fix')?.value){M={};keep()}},50));arrive();window.__kit={number,pick,heard};
}</script>`;
const out = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...H, 'content-type': 'application/json' } });
const same = async (a, b) => { // compare hashes, so timing says nothing about the key
  if (!a || !b) return false;
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = [await h(a), await h(b)]; let d = 0; for (let i = 0; i < 32; i++) d |= x[i] ^ y[i]; return d === 0;
};
// Wakes Claude when a note comes in. It never sends the note, only that there is one. Off until the secret PING_TOKEN is set.
// At most one every 5 minutes (2 while Paul is live) and 100 a day. Claude checks again before it stops, so a note that lands in between still gets read.
// The main chat takes over by hand with a row for a time still to come, who='main'. Until that time nothing else is woken, and the page says Claude is here.
const PING_URL = 'https://api.anthropic.com/v1/claude_code/routines/trig_01WS99wqsWWsna2kHVUitTjk/fire'; // useless without the token
// Paul posts "we're live" and it speeds up. "We're done", or 30 minutes with no notes, slows it down again.
// While he is live it wakes the main chat, which can build things, if TAKEOVER_TOKEN is set. Without it the answerer keeps going.
// It goes back to the answerer if that ping fails, or if a note has already waited 15 minutes for the main chat.
const TAKEOVER_URL = 'https://api.anthropic.com/v1/claude_code/routines/trig_018zDkBqGe3wev1VrEnKCwfS/fire';
const fire = async (url, token) => { try { const r = await fetch(url, { method: 'POST', headers: { authorization: 'Bearer ' + token, 'anthropic-version': '2023-06-01', 'anthropic-beta': 'experimental-cc-routine-2026-04-01', 'content-type': 'application/json' }, body: '{}' }); if (!r.ok) console.log('ping', r.status); return r.ok; } catch (e) { console.log('ping', e.message); return false; } };
const said = (t, w) => new RegExp("^(?:.{0,20}\\b)?we(?:'|\u2019)?(?: a)?re (?:" + w + ")\\b", 'i').test(t.trim()) && t.trim().length <= 80;
export function live(rows, now) { // rows: notes from the last 12 hours, oldest first
  let on = false, last = 0;
  for (const n of rows) { if (n.at - last > 18e5) on = false; if (said(n.text, 'live')) on = true; else if (said(n.text, 'done|off')) on = false; last = n.at; }
  return on && now - last <= 18e5;
}
export async function ping(env) {
  if (!env.PING_TOKEN) return;
  const now = Date.now();
  try {
    const rows = (await env.DB.prepare("SELECT at, text, state, reply FROM notes WHERE at > ?1 AND state NOT LIKE 'post%' ORDER BY at, id").bind(now - 432e5).all()).results;
    const on = live(rows, now), gap = !on ? 3e5 : said(rows.at(-1).text, 'live') ? 0 : 12e4; // the code itself always gets through
    const got = await env.DB.prepare("INSERT INTO pings (at) SELECT ?1 WHERE NOT EXISTS (SELECT 1 FROM pings WHERE at > ?2 AND who IS NULL) AND (SELECT COUNT(*) FROM pings WHERE at > ?3) < 100").bind(now, now - gap, now - 864e5).run();
    if (!got.meta.changes) return;
    // Dec 31 rebuild: one builder session does everything. While it is on it keeps a heartbeat row (who='main', at in the future), so we don't wake a second one.
    if (await env.DB.prepare("SELECT 1 AS x FROM pings WHERE who = 'main' AND at > ?1").bind(now).first()) { await env.DB.prepare('UPDATE pings SET ok = 1 WHERE at = ?1').bind(now).run(); return; }
    if (await fire(env.PING_URL || PING_URL, env.PING_TOKEN)) await env.DB.prepare('UPDATE pings SET ok = 1 WHERE at = ?1').bind(now).run(); // the page shows Paul that it worked
  } catch (e) { console.log('ping', e.message); }
}
// Today's list: what is left, then what got done in the last 16 hours.
const tasks = async env => (await env.DB.prepare('SELECT id, text, done, card FROM tasks WHERE done IS NULL OR done > ? ORDER BY done IS NOT NULL, done DESC, pos, id').bind(Date.now() - 576e5).all().catch(() => ({ results: null }))).results;
// On every card, at Paul's request (Dec 30): eyes and ears.
const PPE = '<p class="danger" style="margin-top:8px"><b>Eyes and ears.</b> Safety glasses under the truck, grinding, drilling, with compressed air or spray cleaner, and around batteries, fuel, coolant and springs. Ear plugs for air tools, grinding and hammering, or if you have to raise your voice to talk to somebody an arm\'s length away.</p>';
// The Maverick showroom (Dec 31, user picked a secret link): only cards Paul marked checked. Keys live in the showkeys table and can be switched off.
const showKey = async (env, k) => /^[a-z0-9]{24}$/.test(k) && !!(await env.DB.prepare('SELECT 1 AS x FROM showkeys WHERE k = ? AND off = 0').bind(k).first().catch(() => null));
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = t => String(t).replace(/\s*\((first draft|Paul to check)[^)]*\)/gi, '');
const SHOW = (k, rows) => '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Garage Notes</title><style>body{margin:0;font:17px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#ece9e0;color:#1a1a1a}header{background:#22262b;color:#fff;padding:20px 16px;border-bottom:4px solid #f2c230}h1{margin:0 0 6px;font-size:1.6em}header p{margin:0;color:#cfd2d6}main{padding:16px;max-width:720px;margin:0 auto}ul{list-style:none;margin:0;padding:0}li a{display:block;background:#fff;border-radius:12px;padding:14px 16px;margin:0 0 10px;color:#1a1a1a;text-decoration:none;font-weight:600;border-left:8px solid #2e6b46}li small{display:block;font-weight:400;color:#2e6b46}.soon{background:#fff;border-radius:12px;padding:16px}</style></head><body><header><h1>Garage Notes</h1><p>Check-first repair cards for Freightliner Cascadia fleets. Every card here was walked on a real truck by a working fleet tech.</p></header><main>' + (rows.length ? '<ul>' + rows.map(r => '<li><a href="/' + k + '/' + esc(r.name) + '">' + esc(clean(r.title)) + '<small>Checked on a real truck</small></a></li>').join('') + '</ul>' : '<p class="soon">Cards are being checked on real trucks right now. Check back soon.</p>') + '</main></body></html>';
const SHOWCARD = h => clean(h).replace(/<b>First draft[^<]*<\/b>/gi, '').replace('</head>', () => '<style>#say,#kbar,#pchk{display:none!important}</style></head>').replace('</div></header>', () => '<p style="margin-top:8px;font-weight:700;color:#2e6b46;background:#fff;display:inline-block;padding:4px 10px;border-radius:8px">Checked on a real truck by a working fleet tech</p>' + PPE + '</div></header>');
const CHK = (n, on) => '<div id="pchk" style="max-width:760px;margin:16px auto;padding:0 14px"><button type="button" id="pchkb" style="font:inherit;font-weight:700;padding:12px 16px;border-radius:10px;border:2px solid #22262b;background:#fff;width:100%"></button><p id="pchkm" role="status" style="margin:6px 0 0"></p></div><script>{const b=document.getElementById(\'pchkb\'),k=location.pathname.split(\'/\')[1],n=' + JSON.stringify(n) + ';let on=' + (on ? 'true' : 'false') + ';const d=()=>{b.textContent=on?\'Paul checked. Tap to undo\':\'I walked this on a real truck: mark it Paul checked\';b.style.background=on?\'#2e6b46\':\'#fff\';b.style.color=on?\'#fff\':\'#1a1a1a\'};d();b.onclick=async()=>{if(!on&&!confirm(\'Mark this card Paul checked? It will show on the Maverick page.\'))return;b.disabled=true;try{const r=await fetch(\'/api/check\',{method:\'POST\',headers:{\'x-key\':k,\'content-type\':\'application/json\'},body:JSON.stringify({name:n,on:!on})});if(!r.ok)throw 0;on=!on;d();document.getElementById(\'pchkm\').textContent=on?\'Done. It is on the Maverick page now.\':\'Taken off the Maverick page.\'}catch(e){document.getElementById(\'pchkm\').textContent=\'That did not save. Try again.\'}b.disabled=false}}</script>';
export default { async fetch(req, env, ctx) {
  const p = new URL(req.url).pathname, m = p.match(/^\/([a-z0-9]+)\/([a-z0-9]+|sw\.js)$/i);
  if (m && m[1] !== 'api' && req.method === 'GET') {
    const k = m[1].toLowerCase();
    if (!(await same(k, env.OWNER_KEY) || await same(k, env.GUEST_KEY) || (env.GUEST_KEY2 && await same(k, env.GUEST_KEY2)))) {
      if (!(await showKey(env, k)) || !/^[a-z0-9]+$/i.test(m[2])) return out({ error: 'Not found.' }, 404);
      const c = await env.DB.prepare('SELECT p.html FROM pages p JOIN checked c ON c.name = p.name WHERE p.name = ?').bind(m[2].toLowerCase()).first();
      return c ? new Response(SHOWCARD(c.html), { headers: { ...H, 'content-type': 'text/html;charset=utf-8' } }) : out({ error: 'Not found.' }, 404);
    }
    if (m[2] === 'sw.js') return new Response(SW, { headers: { ...H, 'content-type': 'text/javascript;charset=utf-8' } });
    if (m[2].toLowerCase() === 'traffic') return await same(k, env.OWNER_KEY) ? new Response(REPORT, { headers: { ...H, 'content-type': 'text/html;charset=utf-8' } }) : out({ error: 'Not found.' }, 404);
    const g = await env.DB.prepare('SELECT html, (SELECT 1 FROM checked WHERE checked.name = pages.name) AS ck FROM pages WHERE name = ?').bind(m[2].toLowerCase()).first();
    return g ? new Response(/id="say"/.test(g.html) ? g.html.replace('</div></header>', () => PPE + '</div></header>').replace('</body>', () => (g.html.includes("s.id='s-'+q.k") && g.html.includes('id="list"') ? KIT + BASIC : '') + SHOP + CHK(m[2].toLowerCase(), g.ck) + '</body>') : g.html, { headers: { ...H, 'content-type': 'text/html;charset=utf-8' } }) : out({ error: 'Not found.' }, 404);
  }
  if (/^\/[a-z0-9]*\/?$/i.test(p) && p !== '/api' && req.method === 'GET') { // the key can be the path: /name
    const sk = p.split('/')[1].toLowerCase();
    if (sk.length === 24 && await showKey(env, sk)) return new Response(SHOW(sk, (await env.DB.prepare('SELECT p.name, p.title FROM checked c JOIN pages p ON p.name = c.name ORDER BY p.pos').all()).results), { headers: { ...H, 'content-type': 'text/html;charset=utf-8' } });
    return new Response(PAGE, { headers: { ...H, 'content-type': 'text/html;charset=utf-8' } });
  }
  if (p !== '/api' && p !== '/api/state' && p !== '/api/say' && p !== '/api/ask' && p !== '/api/site' && p !== '/api/job' && p !== '/api/good' && p !== '/api/map' && p !== '/api/mark' && p !== '/api/clip' && p !== '/api/traffic' && p !== '/api/task' && p !== '/api/day' && p !== '/api/check') return out({ error: 'Not found.' }, 404);
  const k = (req.headers.get('x-key') || '').trim().toLowerCase(), role = await same(k, env.OWNER_KEY) ? 'owner' : (await same(k, env.GUEST_KEY) || (env.GUEST_KEY2 && await same(k, env.GUEST_KEY2))) ? 'guest' : null;
  if (!role) return out({ error: 'That link is not right. Ask for it again.' }, 403);
  const own = role === 'owner';
  if (p === '/api/check' && req.method === 'POST') { // Paul marks a card checked on a real truck; it then shows on the Maverick page
    const b = await req.json().catch(() => ({})), n = typeof b.name === 'string' ? b.name.toLowerCase() : '';
    if (!/^[a-z0-9]{1,40}$/.test(n) || !(await env.DB.prepare('SELECT 1 AS x FROM pages WHERE name = ?').bind(n).first())) return out({ error: 'Not found.' }, 404);
    if (b.on) await env.DB.prepare('INSERT OR REPLACE INTO checked (name, at) VALUES (?, ?)').bind(n, Date.now()).run();
    else await env.DB.prepare('DELETE FROM checked WHERE name = ?').bind(n).run();
    return out({ ok: 1, on: !!b.on });
  }
  const day = async d => out({ rows: (await env.DB.prepare('SELECT * FROM day WHERE day = ? ORDER BY pos, id').bind(d).all().catch(() => ({ results: [] }))).results, days: (await env.DB.prepare('SELECT DISTINCT day FROM day ORDER BY day DESC LIMIT 60').all().catch(() => ({ results: [] }))).results.map(r => r.day) }), isDay = d => typeof d === 'string' && /^20\d\d-[01]\d-[0-3]\d$/.test(d);
  if (p === '/api/day' && !own && req.method === 'GET') { const d = new URL(req.url).searchParams.get('d'); return isDay(d) ? day(d) : out({ error: 'Not found.' }, 404); }
  if (p === '/api/clip' && req.method === 'GET') { // one piece of the video, as base64 text. Off for now
    if (true) return out({ error: 'Not found.' }, 404);
    const c = await env.DB.prepare('SELECT data, (SELECT COUNT(*) FROM clip) AS parts FROM clip WHERE n = ?').bind(Number(new URL(req.url).searchParams.get('n')) || 0).first().catch(() => null);
    return c ? new Response(c.data, { headers: { ...H, 'content-type': 'text/plain', 'x-parts': String(c.parts) } }) : out({ error: 'Not found.' }, 404);
  }
  if (p === '/api' && req.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM notes ORDER BY id DESC LIMIT 1000').all();
    const mk = Object.fromEntries((await env.DB.prepare('SELECT note_id, m FROM marks').all().catch(() => ({ results: [] }))).results.map(r => [r.note_id, r.m]));
    const pg = await env.DB.prepare("SELECT name, title FROM pages WHERE name <> 'swfilm' ORDER BY pos").all();
    const aq = env.ASKS ? (await env.ASKS.prepare('SELECT id, at, text, answer, helped FROM asks WHERE hidden = 0 ORDER BY answer IS NOT NULL, id DESC LIMIT 30').all().catch(() => ({ results: [] }))).results : []; // the notes still load if this one is down
    const jb = (await env.DB.prepare('SELECT note_id AS id, at, veh, hours, rate, cost, parts, found, back, back_at, back_text FROM jobs ORDER BY note_id DESC LIMIT 300').all().catch(() => ({ results: [] }))).results;
    const now = Date.now(), pn = await env.DB.prepare("SELECT MAX(CASE WHEN ok = 1 AND at <= ?1 THEN at END) AS woke, MAX(CASE WHEN who = 'main' AND at > ?1 THEN 1 END) AS chat FROM pings").bind(now).first().catch(() => null);
    const tk = own ? null : await tasks(env);
    const nt = own ? null : await env.DB.prepare('SELECT text, link FROM notice WHERE until > ? ORDER BY id DESC').bind(now).first().catch(() => null);
    return out({ role, notice: nt, tasks: tk, st: { now, woke: pn?.woke || 0, chat: pn?.chat || 0 }, jobs: jb, site: env.ASKS ? 1 : 0, asks: aq, pages: pg.results, notes: results.filter(n => own || n.state !== 'posthid').map(n => own || n.state === 'post' ? { ...n, mark: mk[n.id], post: n.state.startsWith('post') } : { id: n.id, mark: mk[n.id], at: n.at, text: n.text, reply: n.state === 'allowed' ? n.reply : null }) });
  }
  if (p === '/api/traffic' && env.ASKS && req.method === 'GET') { // rows marked _old are from before we could leave our own testing out
    if (!own) return out({ error: 'Not found.' }, 404);
    const all = async s => (await env.ASKS.prepare(s).all()).results, [hits, links, cards, old] = await Promise.all([all("SELECT day, shop, k, n FROM hits WHERE shop <> '_old'"), all('SELECT code, name FROM links ORDER BY at DESC'), all("SELECT name, title FROM cards WHERE name <> '_index'"), all("SELECT SUM(n) AS n FROM hits WHERE shop = '_old' AND k = 'visit'")]);
    return out({ hits, links, titles: Object.fromEntries(cards.map(c => [c.name, c.title])), old: old[0]?.n || 0, since: '2026-12-30', today: new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }) });
  }
  if (p === '/api/site' && env.ASKS) { // how the public website is doing: counts, feedback and shop links
    const A = env.ASKS;
    if (req.method === 'GET') {
      const all = async s => (await A.prepare(s).all()).results, t = {};
      const [hits, feedback, links, cards] = await Promise.all([all('SELECT shop, k, SUM(n) AS n FROM hits GROUP BY shop, k'), all('SELECT id, at, shop, k, yes, text FROM feedback WHERE hidden = 0 ORDER BY id DESC LIMIT 40'), all('SELECT code, name FROM links ORDER BY at DESC'), all("SELECT name, title FROM cards WHERE name <> '_index'")]);
      for (const c of cards) t[c.name] = c.title;
      return out({ hits, feedback, links, titles: t });
    }
    let b; try { b = await req.json(); } catch { b = null; }
    if (Number.isInteger(b?.hide)) { await A.prepare('UPDATE feedback SET hidden = 1 WHERE id = ?').bind(b.hide).run(); return out({ ok: 1 }); }
    const n = typeof b?.name === 'string' ? b.name.trim() : '';
    if (!n || n.length > 40 || /\S@\S|\d([ ().-]*\d){6}/.test(n)) return out({ error: 'Type a shop name, 40 letters or less. No email or phone number.' }, 400);
    const code = [...crypto.getRandomValues(new Uint8Array(6))].map(v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join('');
    const r = await A.prepare('INSERT INTO links (code, name, at) SELECT ?1, ?2, ?3 WHERE (SELECT COUNT(*) FROM links) < 50').bind(code, n, Date.now()).run();
    return r.meta.changes ? out({ code }) : out({ error: 'There are already 50 links.' }, 429);
  }
  if (p === '/api/good' && req.method === 'GET')
    return out({ list: (await env.DB.prepare('SELECT id, at, k, v, u, note FROM readings WHERE hidden = 0 ORDER BY id DESC LIMIT 2000').all()).results });
  if (p === '/api/map' && req.method === 'GET') // finished jobs sent from the clue map, with whether the fix held. Hidden notes do not count.
    return out({ list: (await env.DB.prepare("SELECT p.v, p.clues, p.end, COALESCE(j.back, 0) AS back FROM proof p JOIN notes n ON n.id = p.note_id LEFT JOIN jobs j ON j.note_id = p.note_id WHERE n.state != 'held' ORDER BY p.note_id DESC LIMIT 1000").all()).results.map(r => ({ ...r, clues: r.clues.split(' ') })) });
  if (req.method !== 'POST') return out({ error: 'Not found.' }, 404);
  if (p === '/api/say') { // speech to text. The body is base64 audio. The sound is never stored, only how many seconds it was, to stay inside the free daily allowance.
    if (+req.headers.get('content-length') > 8e6) return out({ error: 'That recording is too long. Keep it under 3 minutes.', drop: 1 }, 413);
    const audio = await req.text();
    if (audio.length > 8e6 || audio.length < 200 || !/^[A-Za-z0-9+/=]+$/.test(audio.slice(0, 200))) return out({ error: 'That recording did not come through. Try it again.', drop: 1 }, 400);
    const now = Date.now(), u = await env.DB.prepare('SELECT COALESCE(SUM(secs), 0) AS s FROM dictation WHERE at > ?').bind(now - 864e5).first();
    if (u.s >= 6000) return out({ error: 'Dictation is used up for today. Type this one.', drop: 1 }, 429);
    const row = await env.DB.prepare('INSERT INTO dictation (at, secs) VALUES (?, 180) RETURNING id').bind(now).first(); // counted as full length until we know
    let r; try {
      r = await env.AI.run('@cf/openai/whisper-large-v3-turbo', { audio, language: 'en', vad_filter: true,
        initial_prompt: 'A mechanic\'s notes on trucks: Grumman LLV mail truck with the 2.5 Iron Duke, Freightliner Cascadia, Detroit DD13, CPC, DEF, NOx, SCR, DPF regen, SPN, FMI, PTO, MAP sensor, TPS, idle air valve, EGR, PCV, ECM, distributor, ignition module, pick-up coil, injector, fuel pump, scan tool, vacuum, volts, PSI, RPM, Jasper, Wheeler Bros.' });
    } catch (e) { console.log('dictation', e.message); return out({ error: 'Dictation is not answering. Your recording is still here, so try again.' }, 502); }
    await env.DB.prepare('UPDATE dictation SET secs = ? WHERE id = ?').bind(Math.ceil(r.transcription_info?.duration || 180), row.id).run();
    const text = (r.text || '').trim();
    return text ? out({ text }) : out({ error: 'I did not hear any words. Try again, closer to the phone.', drop: 1 }, 422);
  }
  let b; try { b = await req.json(); } catch { b = null; }
  if (p === '/api/day' && !own && isDay(b?.day)) { // his end of day write-up, one row for each truck
    if (Number.isInteger(b.del)) await env.DB.prepare('DELETE FROM day WHERE id = ? AND day = ?').bind(b.del, b.day).run();
    else {
      const T = ['truck', 'said', 'found', 'did', 'parts', 'open'].map(k => typeof b[k] === 'string' ? b[k].trim() : ''), N = ['hours', 'travel'].map(k => b[k] === '' || b[k] == null ? null : Number(b[k]));
      if (!T.some(Boolean)) return out({ error: 'Type something first.' }, 400);
      if (T[0].length > 40 || T.some(x => x.length > 600)) return out({ error: 'That is too long for one box.' }, 400);
      if (T.some((x, i) => i !== 4 && /(^|\D)\d([ -]?\d){6}(?!\d)/.test(x))) return out({ error: 'That looks like a truck number. Use the last four instead.' }, 400); // part numbers can be that long, so that box is not checked
      if (N.some(x => x !== null && !(x >= 0 && x <= 24))) return out({ error: 'Hours have to be a number from 0 to 24.' }, 400);
      const v = [...T, ...N, b.done ? 1 : 0];
      if (Number.isInteger(b.id)) await env.DB.prepare('UPDATE day SET truck = ?, said = ?, found = ?, did = ?, parts = ?, open = ?, hours = ?, travel = ?, done = ? WHERE id = ? AND day = ?').bind(...v, b.id, b.day).run();
      else { const r = await env.DB.prepare('INSERT INTO day (truck, said, found, did, parts, open, hours, travel, done, day, pos) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, (SELECT COALESCE(MAX(pos), 0) + 1 FROM day WHERE day = ?10) WHERE (SELECT COUNT(*) FROM day WHERE day = ?10) < 40').bind(...v, b.day).run(); if (!r.meta.changes) return out({ error: 'That is 40 trucks already.' }, 400); }
    }
    return day(b.day);
  }
  if (p === '/api' && !own) {
    const t = typeof b?.text === 'string' ? b.text.trim() : '';
    if (!t || t.length > 4000) return out({ error: 'A note has to be 1 to 4000 characters.' }, 400);
    const c = await env.DB.prepare('SELECT COUNT(*) AS c FROM notes WHERE at > ?').bind(Date.now() - 36e5).first();
    if (c.c >= 40) return out({ error: 'That is a lot of notes for one hour. Try again later.' }, 429);
    const j = b.job && typeof b.job === 'object' ? cleanJob(b.job) : null;
    if (typeof j === 'string') return out({ error: j }, 400);
    const mp = b.map && typeof b.map === 'object' ? b.map : null, word = v => typeof v === 'string' && /^[a-z0-9]{1,8}$/.test(v);
    if (mp && !(typeof mp.v === 'string' && mp.v.length < 30 && word(mp.end) && Array.isArray(mp.clues) && mp.clues.length < 20 && mp.clues.every(word))) return out({ error: 'Those clues did not come through. Try again.' }, 400);
    const now = Date.now(), row = await env.DB.prepare("INSERT INTO notes (at, text, state) VALUES (?, ?, 'new') RETURNING id").bind(now, t).first();
    if (said(t, 'done')) await env.DB.prepare("DELETE FROM pings WHERE who = 'main'").run(); // Stop working: power down now, so the next Start working wakes a fresh builder
    if (j) await env.DB.prepare('INSERT INTO jobs (note_id, at, veh, hours, rate, cost, parts, found) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(row.id, now, ...j).run();
    if (mp) await env.DB.prepare('INSERT INTO proof (note_id, v, clues, end) VALUES (?, ?, ?, ?)').bind(row.id, mp.v, mp.clues.join(' '), mp.end).run();
    ctx?.waitUntil(ping(env));
    return out({ ok: 1 });
  }
  const long = s => /(^|\D)\d([ -]?\d){6}(?!\d)/.test(s); // looks like a truck number or a VIN tail
  if (p === '/api/task' && !own) {
    const t = typeof b?.text === 'string' ? b.text.trim() : '', now = Date.now();
    if (t) {
      if (t.length > 200) return out({ error: 'Keep it under 200 letters.' }, 400);
      if (long(t)) return out({ error: 'That looks like a truck number. Use the last four instead.' }, 400);
      const r = await env.DB.prepare('INSERT INTO tasks (at, text, pos) SELECT ?1, ?2, (SELECT COALESCE(MAX(pos), 0) + 1 FROM tasks) WHERE (SELECT COUNT(*) FROM tasks WHERE done IS NULL) < 40').bind(now, t).run();
      if (!r.meta.changes) return out({ error: 'That is 40 already. Knock some out first.' }, 400);
    } else if (Number.isInteger(b?.id) && (b.done === 1 || b.done === 0)) await env.DB.prepare('UPDATE tasks SET done = ? WHERE id = ?').bind(b.done ? now : null, b.id).run();
    else if (Number.isInteger(b?.id) && b.first === 1) await env.DB.prepare('UPDATE tasks SET pos = (SELECT MIN(pos) - 1 FROM tasks) WHERE id = ?').bind(b.id).run();
    else return out({ error: 'Type something first.' }, 400);
    return out({ tasks: await tasks(env) });
  }
  if (p === '/api/mark' && !own && Array.isArray(b?.ids) && b.ids.length && b.ids.length <= 1000 && b.ids.every(Number.isInteger) && [0, 1, 2].includes(b.m)) { // 1 saved for later, 2 checked off, 0 back to new. Only a message or an answered note.
    const ids = JSON.stringify(b.ids);
    if (b.m === 0) await env.DB.prepare('DELETE FROM marks WHERE note_id IN (SELECT value FROM json_each(?))').bind(ids).run();
    else await env.DB.prepare("INSERT INTO marks (note_id, m, at) SELECT id, ?2, ?3 FROM notes WHERE id IN (SELECT value FROM json_each(?1)) AND (state = 'post' OR (state = 'allowed' AND reply IS NOT NULL)) ON CONFLICT(note_id) DO UPDATE SET m = excluded.m, at = excluded.at").bind(ids, b.m, Date.now()).run();
    return out({ ok: 1 });
  }
  if (p === '/api/job' && !own && Number.isInteger(b?.id)) { // time and cost on one of his own notes, or whether the fix held
    if (b.back === 1 || b.back === 2) {
      const t = typeof b.text === 'string' ? b.text.trim().slice(0, 500) : '';
      if (long(t)) return out({ error: 'That looks like a truck number. Take it out first.' }, 400);
      const r = await env.DB.prepare('UPDATE jobs SET back = ?, back_at = ?, back_text = ? WHERE note_id = ?').bind(b.back, Date.now(), t, b.id).run();
      return r.meta.changes ? out({ ok: 1 }) : out({ error: 'That job is gone.' }, 404);
    }
    const j = b.job && typeof b.job === 'object' ? cleanJob(b.job) : 'Nothing to save.';
    if (typeof j === 'string') return out({ error: j }, 400);
    const r = await env.DB.prepare("INSERT INTO jobs (note_id, at, veh, hours, rate, cost, parts, found) SELECT id, at, ?2, ?3, ?4, ?5, ?6, ?7 FROM notes WHERE id = ?1 AND state NOT LIKE 'post%' ON CONFLICT(note_id) DO UPDATE SET veh = excluded.veh, hours = excluded.hours, rate = excluded.rate, cost = excluded.cost, parts = excluded.parts, found = excluded.found").bind(b.id, ...j).run();
    return r.meta.changes ? out({ ok: 1 }) : out({ error: 'That note is gone.' }, 404);
  }
  if (p === '/api/good' && !own) { // a reading off a truck that runs right. k names the card steps it belongs to.
    if (Number.isInteger(b?.hide)) { await env.DB.prepare('UPDATE readings SET hidden = 1 WHERE id = ?').bind(b.hide).run(); return out({ ok: 1 }); }
    const v = Number(b?.v), note = typeof b?.note === 'string' ? b.note.trim() : '';
    if (typeof b?.v !== 'number' || !(v >= 0 && v <= 1e6) || !/^[a-z0-9]+:[A-Za-z0-9]+( [a-z0-9]+:[A-Za-z0-9]+){0,9}$/.test(b.k || '') || typeof b.u !== 'string' || b.u.length > 8) return out({ error: 'Type a plain number.' }, 400);
    if (note.length > 120 || long(note)) return out({ error: 'Keep the note short, with no truck number.' }, 400);
    const r = await env.DB.prepare('INSERT INTO readings (at, k, v, u, note) SELECT ?1, ?2, ?3, ?4, ?5 WHERE (SELECT COUNT(*) FROM readings WHERE at > ?6) < 300').bind(Date.now(), b.k, v, b.u, note, Date.now() - 864e5).run();
    return r.meta.changes ? out({ ok: 1 }) : out({ error: 'That is a lot for one day. Try again tomorrow.' }, 429);
  }
  if (p === '/api/ask' && !own && env.ASKS && Number.isInteger(b?.id)) { // a question a stranger typed on the public website. It never wakes Claude unless it is sent over from here.
    const q = await env.ASKS.prepare('SELECT text, helped FROM asks WHERE id = ? AND hidden = 0').bind(b.id).first();
    if (!q) return out({ error: 'That question is gone.' }, 404);
    if (b.hide) await env.ASKS.prepare('UPDATE asks SET hidden = 1 WHERE id = ?').bind(b.id).run();
    else if (b.help) {
      const c = await env.DB.prepare('SELECT COUNT(*) AS c FROM notes WHERE at > ?').bind(Date.now() - 36e5).first();
      if (c.c >= 40) return out({ error: 'That is a lot of notes for one hour. Try again later.' }, 429);
      const got = await env.ASKS.prepare('UPDATE asks SET helped = 1 WHERE id = ? AND helped = 0').bind(b.id).run();
      if (got.meta.changes) {
        await env.DB.prepare("INSERT INTO notes (at, text, state) VALUES (?, ?, 'new')").bind(Date.now(), 'A stranger asked this on the website. What would you tell them?\n\n"' + q.text + '"').run();
        ctx?.waitUntil(ping(env));
      }
    } else {
      const t = typeof b.answer === 'string' ? b.answer.trim() : '';
      if (!t || t.length > 2000) return out({ error: 'An answer has to be 1 to 2000 characters.' }, 400);
      await env.ASKS.prepare('UPDATE asks SET answer = ?, answer_at = ? WHERE id = ?').bind(t, Date.now(), b.id).run();
    }
    return out({ ok: 1 });
  }
  if (p === '/api/state' && own && Number.isInteger(b?.id) && ['allowed', 'held', 'post', 'posthid'].includes(b.state)) { // a message from Claude can only be shown or hidden, never turned into a note
    await env.DB.prepare('UPDATE notes SET state = ? WHERE id = ? AND (state LIKE \'post%\') = ?').bind(b.state, b.id, b.state.startsWith('post') ? 1 : 0).run();
    return out({ ok: 1 });
  }
  return out({ error: 'Not allowed.' }, 403);
} };
