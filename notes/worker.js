// A page for leaving notes. Two keys: GUEST_KEY can post and read, OWNER_KEY can also approve.
// /key/name serves a page out of the pages table, to anyone holding a key. sw.js keeps those pages for when there is no signal.
// Replies are written straight into the database, never through this page. Needs a D1 binding, DB, a second one, ASKS, for questions from the public website, and a Workers AI binding, AI, for dictation.
const PAGE = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Garage Notes</title><style>
:root{--bg:#e9e6dc;--card:#fbfaf5;--ink:#22252b;--dim:#5d615f;--line:#c4c0b2;--go:#1f5a3c;--mark:#9a3324}
@media(prefers-color-scheme:dark){:root{--bg:#191b1e;--card:#24272b;--ink:#ecebe4;--dim:#a5a8a4;--line:#41454a;--go:#7fc79f;--mark:#e58a78}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif}main{max-width:640px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:26px;margin:0 0 4px}p{margin:0}.dim{color:var(--dim);font-size:15px}form{margin:20px 0 28px}label{font-weight:600;display:block;margin-bottom:6px}
textarea{width:100%;min-height:120px;padding:12px;font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:6px;resize:vertical}
button{font:inherit;font-weight:600;min-height:46px;padding:8px 18px;border-radius:6px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
button.go{background:var(--go);border-color:var(--go);color:var(--bg)}button:disabled{opacity:.5}:focus-visible{outline:3px solid var(--mark);outline-offset:2px}
form button{margin-top:8px}a.tool{flex:1 1 220px;padding:14px 16px;border-radius:6px;background:#f0c23b;color:#1d1a10;font-weight:700;text-decoration:none}article{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:14px 16px;margin-bottom:14px}
.t{white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0}.r{border-top:1px dashed var(--line);margin-top:12px;padding-top:10px}.r b,.c{color:var(--go)}.m p,.m ul,.m ol{margin:8px 0}.m ul,.m ol{padding-left:22px}.m li{margin:6px 0}.m h2{font-size:18px;margin:20px 0 6px}.b{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#asks h2{font-size:20px;margin:0 0 10px}#asks{margin-bottom:8px}#msg{color:var(--mark);min-height:1.5em;margin-top:6px}
.grp{flex:1 1 100%;background:var(--card);border:1px solid var(--line);border-radius:6px;padding:0 12px}.grp summary{font-weight:700;font-size:18px;padding:14px 4px;cursor:pointer}.grp .b{margin:0 0 12px}#tabs button,#subs button,#box button{flex:1}#tabs button[aria-pressed=true],#box button[aria-pressed=true],#subs button[aria-pressed=true]{background:var(--ink);color:var(--card);border-color:var(--ink)}#subs button[aria-pressed=true]{background:var(--go);border-color:var(--go);color:var(--bg)}
button.rec{background:#b3261e;border-color:#b3261e;color:#fff}[hidden]{display:none!important}
.jf{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:4px 0 8px}.jf label{font-size:15px;margin:0}.jf .w{grid-column:1/-1}.jf input,.jf select{font:inherit;color:inherit;width:100%;min-width:0;min-height:48px;padding:8px 10px;margin-top:4px;background:var(--bg);border:1px solid var(--line);border-radius:6px}.jf p{grid-column:1/-1;font-weight:600}#nd,.jd{margin:8px 0}#nd summary,.jd summary{cursor:pointer;padding:10px 0;font-weight:600;text-decoration:underline}.jd{border-top:1px dashed var(--line)}
</style></head><body><main><h1>Garage Notes</h1><p class="dim" id="intro"></p><form id="f" hidden><label for="x">New note</label><textarea id="x" maxlength="4000" placeholder="What did it do? What did you check? What was it really?"></textarea><details id="nd"><summary>Add job details: time, parts, labor</summary><div id="ndb"></div></details><button class="go">Post note</button> <button type="button" id="mic" hidden>Dictate</button></form><p id="msg" role="status"></p><div id="tabs" class="b" role="group" aria-label="Kind of vehicle" style="margin:0 0 12px" hidden></div><div id="subs" class="b" role="group" aria-label="Which truck" style="margin:0 0 12px" hidden></div><div id="tools" class="b" style="margin:0 0 20px"></div><details class="grp" id="jobs" hidden style="margin:0 0 12px"><summary></summary><div id="jl" style="padding:0 4px 12px"></div></details><details class="grp" id="site" hidden><summary>How the website is doing</summary><div id="stats" style="padding:0 4px 8px"></div></details><div id="asks"></div><div id="box" class="b" role="group" aria-label="Messages" style="margin:0 0 12px" hidden></div><div id="list"></div></main><script>
const $=i=>document.getElementById(i);let key=location.hash.slice(1);try{if(key)localStorage.gn=key;else key=location.pathname.split('/')[1]||localStorage.gn||''}catch(e){key=key||location.pathname.split('/')[1]}
// Claude's text only: ## headings, - lists, **bold**. Everything goes in as text, never as HTML.
const fmt=(s,c)=>{const o=el('div',c);let ul;for(const l of s.split('\\n')){if(!l.trim()){ul=null;continue}const m=l.match(/^(## |- |\\d+\\. )?(.*)$/),h=m[1]==='## ',li=m[1]&&!h;let e;if(li){const t=m[1]==='- '?'ul':'ol';if(!ul||ul.localName!==t){ul=el(t);o.append(ul)}e=el('li');ul.append(e)}else{ul=null;e=el(h?'h2':'p');o.append(e)}m[2].split('**').forEach((x,i)=>x&&e.append(i%2?el('strong','',x):x))}return o};
let last='';const api=async(p,b)=>{const r=await fetch(p,{method:b?'POST':'GET',headers:{'x-key':key,'content-type':'application/json'},body:b&&JSON.stringify(b)});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Something went wrong. Try again.');return d};
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e},when=t=>new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
// The start of a page's name picks its tab. Tabs with no pages do not show.
const TABS=[['NGDV',/^ngdv/],['11 Accord',/^tacohonda/],['11 Frontier',/^taconissan/],['03 Tacoma',/^taco/],['Ram 3.6',/^penta/],['99 Wrangler',/^jeep/],['Mack',/^cascmack/],['Cascadia',/^casc/],['Utility trucks',/^util/],['Practice',/^prac|^case1/],['Pitches',/^pitch/],['LLV',/^/]];
// Top row. A group with more than one truck shows a second row under it.
const SETS=[['Postal vehicles','LLV','NGDV','Ram 3.6'],['Heavy trucks','Cascadia','Mack'],['Utility trucks'],['Personal vehicles','03 Tacoma','99 Wrangler','11 Accord','11 Frontier'],['Practice'],['Pitches']],was={};
// Tabs with a lot of pages: lists that open, hardest to figure out first. A page not named here goes in Extras. Other tabs show plain buttons.
const TOP='start',GROUPS={LLV:[['Engine','idle card nostart cooling charge nocrank'],['Lights and electric','gauges signals column blower wipers lights horn dome'],['Extras','']],
'03 Tacoma':[['Engine','tacoidle tacocard taconostart tacocooling tacocharge taconocrank'],['Lights and electric','tacogauges tacosignals tacoblower tacowipers tacolights tacohorn tacodome'],['Steering and brakes','tacosteer tacobrakesdraft'],['Extras','']],
'Ram 3.6':[['Running and starting','pentamiss pentanostart pentanocrank'],['Noise, oil and heat','pentatick pentaoil pentahot'],['Extras','']]},open={};
let tab='LLV';try{tab=localStorage.gntab||tab}catch(e){}
function tools(all){const cp=all.filter(p=>p.name==='connect'||p.name==='knowngood'),ps=all.filter(p=>!cp.includes(p)),g={LLV:[]};for(const p of ps){const n=TABS.find(t=>t[1].test(p.name))[0];(g[n]=g[n]||[]).push(p)}const two=Object.keys(g).length>1;if(!g[tab])tab='LLV';$('tabs').hidden=!two;
const row=(id,l,on,go)=>$(id).replaceChildren(...l.map(n=>{const b=el('button','',n);b.type='button';b.setAttribute('aria-pressed',n===on);b.onclick=()=>{tab=go(n);try{localStorage.gntab=tab}catch(e){}tools(all);$(id).querySelector('[aria-pressed=true]').focus()};return b}));
const sets=SETS.map(([n,...l])=>[n,(l.length?l:[n]).filter(x=>g[x])]).filter(x=>x[1].length),cur=sets.find(x=>x[1].includes(tab));was[cur[0]]=tab;row('tabs',sets.map(x=>x[0]),cur[0],n=>was[n]||sets.find(x=>x[0]===n)[1][0]);row('subs',cur[1],tab,n=>n);$('subs').hidden=!two||cur[1].length<2;
const link=p=>{const a=el('a','tool',p.title);a.href='/'+key+'/'+p.name;return a},now=two?g[tab]:ps,cl=['Cascadia','Mack','Utility trucks','11 Accord','11 Frontier','Practice','Pitches'].includes(tab)?[]:cp.map(link);for(const a of cl){a.href+={LLV:'#llv','03 Tacoma':'#taco','Ram 3.6':'#penta','99 Wrangler':'#jeep',NGDV:'#ngdv'}[tab]||'';a.style.flexBasis='100%'}if(!GROUPS[tab])return $('tools').replaceChildren(...cl,...now.map(link));
const left=new Map(now.map(p=>[p.name,p])),take=n=>{const p=left.get(n);left.delete(n);return p},o=[],t=take(TOP);if(t){const a=link(t);a.style.flexBasis='100%';o.push(a)}o.push(...cl);
for(const[n,w]of GROUPS[tab]){const l=w?w.split(' ').map(take).filter(Boolean):[...left.values()];if(!l.length)continue;const d=el('details','grp'),b=el('div','b');const k=tab+n;d.open=!!open[k];d.ontoggle=()=>open[k]=d.open;d.append(el('summary','',n+' ('+l.length+')'));b.append(...l.map(link));d.append(b);o.push(d)}$('tools').replaceChildren(...o)}
// Counts from the public website, by shop link. Loads when the list is opened.
const NAMES={visit:'Visits',login:'Logged in','job:leak':'Sample job: answered test 1','job:jump':'Answered test 2','job:pump':'Answered test 3','job:psi':'Answered test 4','job:spark':'Answered test 5','job:coil':'Answered test 6','job:end':'Finished it'},TR=['LLV','NGDV','Tacoma','Ram','Jeep'];
async function stats(){const S=$('stats');let d;try{d=await api('/api/site')}catch(e){return S.replaceChildren(el('p','',e.message))}const nm=k=>NAMES[k]||(k.startsWith('truck:')?'Tapped '+(TR[k.slice(6)]||k):d.titles[k.slice(5)]||k),list=(h,rows)=>{if(!rows.length)return[];const u=el('ul');u.append(...rows.map(x=>el('li','',nm(x.k)+': '+x.n)));return[el('h3','',h),u]},o=[];
const all={};for(const x of d.hits)all[x.k]=(all[x.k]||0)+x.n;const A=Object.entries(all).map(([k,n])=>({k,n})),by=(a,b)=>b.n-a.n;if(!A.length)o.push(el('p','dim','Nobody has come by yet.'));o.push(...list('Everybody',['visit','login'].flatMap(k=>A.filter(x=>x.k===k))),...list('Sample job, how far they got',Object.keys(NAMES).slice(2).flatMap(k=>A.filter(x=>x.k===k))),...list('Trucks',A.filter(x=>x.k.startsWith('truck:')).sort(by)),...list('Guides opened',A.filter(x=>x.k.startsWith('card:')).sort(by).slice(0,15)));
o.push(el('h3','','Did it help?'));if(!d.feedback.length)o.push(el('p','dim','No answers yet.'));for(const f of d.feedback){const a=el('article');a.append(el('p','dim',when(f.at)+(f.shop?', '+(d.links.find(l=>l.code===f.shop)?.name||f.shop):'')),el('p','t',(f.yes?'Yes. ':'No. ')+(f.k==='job'?'Sample job':nm(f.k))+(f.text?'\\n'+f.text:'')));const b=el('button','','Hide');b.onclick=async()=>{b.disabled=true;try{await api('/api/site',{hide:f.id});await stats()}catch(e){$('msg').textContent=e.message;b.disabled=false}};a.append(b);o.push(a)}
o.push(el('h3','','Shop links'),el('p','dim','Give each shop its own link, and you can see how that shop is doing. Use the shop, not a person.'));for(const l of d.links){const v=d.hits.filter(x=>x.shop===l.code),a=el('p','t',l.name+'\\npauls-garage.pages.dev/?s='+l.code+'\\n'+(v.find(x=>x.k==='visit')?.n||0)+' visits, '+v.filter(x=>x.k.startsWith('card:')).reduce((t,x)=>t+x.n,0)+' guides opened'),c=el('button','','Copy link');c.onclick=async()=>{try{await navigator.clipboard.writeText('https://pauls-garage.pages.dev/?s='+l.code);c.textContent='Copied'}catch(e){c.textContent='Could not copy'}};o.push(a,c)}
const fm=el('form'),lb=el('label','','New shop link'),i=el('input'),g=el('button','go','Make a link');i.id=lb.htmlFor='shopn';i.maxLength=40;i.placeholder='Main Street Auto';i.style.cssText='font:inherit;width:100%;min-height:48px;padding:8px 10px;margin:4px 0 8px;background:transparent;color:inherit;border:2px solid var(--line);border-radius:6px';fm.append(lb,i,g);fm.onsubmit=async e=>{e.preventDefault();if(!i.value.trim())return i.focus();g.disabled=true;try{await api('/api/site',{name:i.value.trim()});await stats()}catch(e){$('msg').textContent=e.message;$('msg').scrollIntoView({block:'center'});g.disabled=false}};o.push(fm);S.replaceChildren(...o)}
$('site').ontoggle=()=>{if($('site').open)stats()};
// Questions from the public website. Paul answers here. What he is typing is kept if the page refreshes.
const typed={};function asks(d,own){const L=$('asks');L.replaceChildren();if(!d.asks||!d.asks.length)return;L.append(el('h2','',"Questions from the website"));for(const q of d.asks){const a=el('article');a.append(el('p','dim','Asked '+when(q.at)),el('p','t',q.text));if(q.answer){const r=el('div','r');r.append(el('b','','Your answer'),el('p','t',q.answer));a.append(r)}
if(!own){const go=async(b,x)=>{b.disabled=true;try{await api('/api/ask',{id:q.id,...x});if('answer'in x)delete typed[q.id];await load();$('msg').textContent=x.help?'Sent to Claude. The answer will show up in the notes below.':x.hide?'Hidden.':'Answered. They will see it on the website.'}catch(e){$('msg').textContent=e.message;b.disabled=false}$('msg').scrollIntoView({block:'center'})},b=el('div','b');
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
const BOX=['New','Saved for later','Past messages'];let box=0,data;const mark=async(b,ids,m,say)=>{b.disabled=true;try{await api('/api/mark',{ids,m});await load();$('msg').textContent=say}catch(e){$('msg').textContent=e.message;b.disabled=false}};
const canMark=n=>n.post||!!n.reply;
function marks(n){const b=el('div','b'),add=(t,m,say,c)=>{const q=el('button',c||'',t);q.type='button';q.onclick=()=>mark(q,[n.id],m,say);b.append(q)},m=n.mark||0;
if(m!==2)add('\u2713 Done',2,'Checked off. It is in Past messages.','go');if(m===0)add('Save for later',1,'Saved for later.');if(m)add(m===1?'Move back to New':'Bring it back',0,'Moved back to New.');return b}
function draw(d){const own=d.role==='owner';$('f').hidden=own;$('intro').textContent=own?'Notes you allow can be answered by Claude, and the answer shows up on the other page too.':'Claude checks these notes a few times a day, and every few minutes once it sees you are posting a lot. It answers here if they are about the game or fixing things. Anything else waits for approval first.';
const s=JSON.stringify(d);if(s===last)return;last=s;$('site').hidden=!d.site;tools(d.pages||[]);const f=document.activeElement?.id;asks(d,own);if(!own&&!$('ndb').firstChild)$('ndb').append(jobForm('new'));for(const n of d.notes)n.job=(d.jobs||[]).find(j=>j.id===n.id);jobs(d,own);const caret=document.activeElement?.selectionStart;const L=$('list');L.replaceChildren();data=d;const of=i=>d.notes.filter(n=>(n.mark||0)===i),N=own?d.notes:of(box);
$('box').hidden=own||!d.notes.length;if(!own)$('box').replaceChildren(...BOX.map((t,i)=>{const b=el('button','',t+' ('+of(i).length+')');b.type='button';b.setAttribute('aria-pressed',i===box);b.onclick=()=>{box=i;last='';$('msg').textContent='';draw(data);$('box').children[i].focus()};return b}));
if(!N.length)L.append(el('p','dim',!d.notes.length?'No notes yet.':['Nothing new. You are caught up.','Nothing saved.','Nothing checked off yet.'][box]));const all=N.filter(canMark);if(!own&&box===0&&all.length>5){const b=el('button','','Check off all '+all.length);b.type='button';b.style.marginBottom='12px';b.onclick=()=>confirm('Move all '+all.length+' to Past messages? You can still read them there.')&&mark(b,all.map(n=>n.id),2,'All checked off. They are in Past messages.');L.append(b)}
for(const n of N){const a=el('article');if(n.post){a.append(el('b','c','Claude'),el('p','dim',when(n.at)+(n.state==='posthid'?', hidden':'')),fmt(n.text,'m'));if(own){const b=el('div','b'),q=el('button','',n.state==='post'?'Hide this message':'Show this message');q.onclick=async()=>{q.disabled=true;try{await api('/api/state',{id:n.id,state:n.state==='post'?'posthid':'post'});await load()}catch(e){$('msg').textContent=e.message;q.disabled=false}};b.append(q);a.append(b);if(n.mark)a.append(el('p','dim',BOX[n.mark]))}else a.append(marks(n));L.append(a);continue}a.append(el('p','dim','#'+n.id+', '+when(n.at)),el('p','t',n.text));if(n.reply){const r=el('div','r');r.append(el('b','','Claude'),fmt(n.reply,'m'));a.append(r)}
else a.append(el('p','dim',own?{new:'Waiting for you',allowed:'Allowed. Tell Claude to check the notes.',held:'Not allowed'}[n.state]:'Not answered yet'));
if(own){const b=el('div','b');for(const[st,t]of[['allowed','Allow'],['held',n.reply?'Hide the answer':"Don't allow"]])if(n.state!==st){const q=el('button',st==='allowed'?'go':'',t);q.onclick=async()=>{q.disabled=true;try{await api('/api/state',{id:n.id,state:st});await load()}catch(e){$('msg').textContent=e.message;q.disabled=false}};b.append(q)}a.append(b)}a.append(jobBox(n,own));if(own){if(n.mark)a.append(el('p','dim',BOX[n.mark]))}else if(canMark(n))a.append(marks(n));L.append(a)}const F=/^(ask|jb)/.test(f)&&$(f);if(F&&F!==document.activeElement){F.focus();if(caret!=null&&F.setSelectionRange)F.setSelectionRange(caret,caret)}}
async function load(){if(!key){$('intro').textContent='Open this page with the full link you were sent.';return}try{draw(await api('/api'));if($('msg').dataset.k){$('msg').textContent='';delete $('msg').dataset.k}}catch(e){$('msg').textContent=e.message;$('msg').dataset.k=1}}
$('f').onsubmit=async e=>{e.preventDefault();const t=$('x').value.trim();if(!t)return;const b=$('f').querySelector('button.go');b.disabled=true;$('msg').textContent='';try{await api('/api',{text:t,job:jobData('new')});$('x').value='';delete jt.new;$('ndb').replaceChildren(jobForm('new'));$('nd').open=false;await load();$('msg').textContent='Posted.'}catch(e){$('msg').textContent=e.message}b.disabled=false};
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
load();setInterval(()=>document.hidden||load(),20000);document.addEventListener('visibilitychange',()=>document.hidden||load());
</script></body></html>`;
const H = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex',
  'content-security-policy': "default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';connect-src 'self';worker-src 'self';base-uri 'none';form-action 'none';frame-ancestors 'none'" };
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
const out = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { ...H, 'content-type': 'application/json' } });
const same = async (a, b) => { // compare hashes, so timing says nothing about the key
  if (!a || !b) return false;
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = [await h(a), await h(b)]; let d = 0; for (let i = 0; i < 32; i++) d |= x[i] ^ y[i]; return d === 0;
};
// Wakes Claude when a note comes in. It never sends the note, only that there is one. Off until the secret PING_TOKEN is set.
// At most one every 2 minutes and 40 a day. Claude checks again before it stops, so a note that lands in between still gets read.
const PING_URL = 'https://api.anthropic.com/v1/claude_code/routines/trig_01WS99wqsWWsna2kHVUitTjk/fire'; // useless without the token
async function ping(env) {
  if (!env.PING_TOKEN) return;
  const now = Date.now();
  try {
    const got = await env.DB.prepare('INSERT INTO pings (at) SELECT ?1 WHERE NOT EXISTS (SELECT 1 FROM pings WHERE at > ?2) AND (SELECT COUNT(*) FROM pings WHERE at > ?3) < 80').bind(now, now - 12e4, now - 864e5).run();
    if (!got.meta.changes) return;
    const r = await fetch(env.PING_URL || PING_URL, { method: 'POST', headers: { authorization: 'Bearer ' + env.PING_TOKEN, 'anthropic-version': '2023-06-01', 'anthropic-beta': 'experimental-cc-routine-2026-04-01', 'content-type': 'application/json' }, body: '{}' });
    if (!r.ok) console.log('ping', r.status);
  } catch (e) { console.log('ping', e.message); }
}
export default { async fetch(req, env, ctx) {
  const p = new URL(req.url).pathname, m = p.match(/^\/([a-z0-9]+)\/([a-z0-9]+|sw\.js)$/i);
  if (m && m[1] !== 'api' && req.method === 'GET') {
    const k = m[1].toLowerCase();
    if (!(await same(k, env.OWNER_KEY) || await same(k, env.GUEST_KEY))) return out({ error: 'Not found.' }, 404);
    if (m[2] === 'sw.js') return new Response(SW, { headers: { ...H, 'content-type': 'text/javascript;charset=utf-8' } });
    const g = await env.DB.prepare('SELECT html FROM pages WHERE name = ?').bind(m[2].toLowerCase()).first();
    return g ? new Response(/id="say"/.test(g.html) ? g.html.replace('</body>', () => SHOP + '</body>') : g.html, { headers: { ...H, 'content-type': 'text/html;charset=utf-8' } }) : out({ error: 'Not found.' }, 404);
  }
  if (/^\/[a-z0-9]*\/?$/i.test(p) && p !== '/api' && req.method === 'GET') // the key can be the path: /name
     return new Response(PAGE, { headers: { ...H, 'content-type': 'text/html;charset=utf-8' } });
  if (p !== '/api' && p !== '/api/state' && p !== '/api/say' && p !== '/api/ask' && p !== '/api/site' && p !== '/api/job' && p !== '/api/good' && p !== '/api/map' && p !== '/api/mark') return out({ error: 'Not found.' }, 404);
  const k = (req.headers.get('x-key') || '').trim().toLowerCase(), role = await same(k, env.OWNER_KEY) ? 'owner' : await same(k, env.GUEST_KEY) ? 'guest' : null;
  if (!role) return out({ error: 'That link is not right. Ask for it again.' }, 403);
  const own = role === 'owner';
  if (p === '/api' && req.method === 'GET') {
    const { results } = await env.DB.prepare('SELECT * FROM notes ORDER BY id DESC LIMIT 1000').all();
    const mk = Object.fromEntries((await env.DB.prepare('SELECT note_id, m FROM marks').all().catch(() => ({ results: [] }))).results.map(r => [r.note_id, r.m]));
    const pg = await env.DB.prepare('SELECT name, title FROM pages ORDER BY pos').all();
    const aq = env.ASKS ? (await env.ASKS.prepare('SELECT id, at, text, answer, helped FROM asks WHERE hidden = 0 ORDER BY answer IS NOT NULL, id DESC LIMIT 30').all().catch(() => ({ results: [] }))).results : []; // the notes still load if this one is down
    const jb = (await env.DB.prepare('SELECT note_id AS id, at, veh, hours, rate, cost, parts, found, back, back_at, back_text FROM jobs ORDER BY note_id DESC LIMIT 300').all().catch(() => ({ results: [] }))).results;
    return out({ role, jobs: jb, site: env.ASKS ? 1 : 0, asks: aq, pages: pg.results, notes: results.filter(n => own || n.state !== 'posthid').map(n => own || n.state === 'post' ? { ...n, mark: mk[n.id], post: n.state.startsWith('post') } : { id: n.id, mark: mk[n.id], at: n.at, text: n.text, reply: n.state === 'allowed' ? n.reply : null }) });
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
        initial_prompt: 'A mechanic\'s notes on a Grumman LLV mail truck with the 2.5 Iron Duke: MAP sensor, TPS, idle air valve, EGR, PCV, ECM, distributor, ignition module, pick-up coil, injector, fuel pump, scan tool, vacuum, volts, PSI, RPM, Jasper, Wheeler Bros.' });
    } catch (e) { console.log('dictation', e.message); return out({ error: 'Dictation is not answering. Your recording is still here, so try again.' }, 502); }
    await env.DB.prepare('UPDATE dictation SET secs = ? WHERE id = ?').bind(Math.ceil(r.transcription_info?.duration || 180), row.id).run();
    const text = (r.text || '').trim();
    return text ? out({ text }) : out({ error: 'I did not hear any words. Try again, closer to the phone.', drop: 1 }, 422);
  }
  let b; try { b = await req.json(); } catch { b = null; }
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
    if (j) await env.DB.prepare('INSERT INTO jobs (note_id, at, veh, hours, rate, cost, parts, found) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(row.id, now, ...j).run();
    if (mp) await env.DB.prepare('INSERT INTO proof (note_id, v, clues, end) VALUES (?, ?, ?, ?)').bind(row.id, mp.v, mp.clues.join(' '), mp.end).run();
    ctx?.waitUntil(ping(env));
    return out({ ok: 1 });
  }
  const long = s => /(^|\D)\d([ -]?\d){6}(?!\d)/.test(s); // looks like a truck number or a VIN tail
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
