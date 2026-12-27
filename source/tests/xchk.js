const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/lite.html');await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{const o=[];G.mode='expert';for(const id of ORDER){resetShift(id);const n=N();
 const run=(fs)=>{S.faults=fs;S.cured=[];S.charged=1;S.driven=1;S.hotAt=S.min;S.adj=1;const r={};for(const t of n.tests){S.modn=1;const q=t.r(ailing);r[t.id]=q;if(q.n.length>33)o.push('LONG note '+q.n);if(wrap(q.t,36).length>4)o.push('LONG '+q.t)}return r};
 const H=run([]);for(const k in H)if(H[k].bad)o.push('HEALTHY BAD '+id+k);{const c=n.scan().codes;if(c.length)o.push('healthy codes '+c)}if(n.vb(ailing))o.push('healthy vb');
 n.cases.forEach((c,i)=>{const show=fs=>{const r=run(fs),s=n.scan();return Object.keys(r).filter(k=>r[k].bad).join(',')+' | codes '+s.codes+' | '+s.rows.filter(q=>/LEARN|IDLE|O2|MANI|THR|BATT/.test(q[0])).map(q=>q[1].split(' ')[0]).join(' ')+' | road: '+(n.vb(ailing)||'PASS')};
  o.push(id+' case '+i+' '+c.join('+')+'\n   both: '+show(c)+'\n   only '+c[0]+': '+show([c[0]])+'\n   only '+c[1]+': '+show([c[1]]));for(const f of c)if(!n.parts[partFor(f)])o.push('NO PART '+f);
  for(const f of c)if(!Object.values(run([f])).some(q=>q.bad))o.push('UNSEEN '+f);S.case=i;S.faults=c;for(const q of n.q())if(q[0].length>34||q[1].length!==2&&typeof q[1]!=='function')o.push('q '+q[0])});
 for(const t of n.tests)if((t.l+' '+t.m+'M').length>34)o.push('LONG label '+t.l);for(const t of n.tests)if(!LABEL[t.w])o.push('no label '+t.w);for(const k in n.parts)if(!n.tests.some(t=>t.w===n.parts[k].w))o.push('part with no view test '+k);
 for(let k=0;k<pages().length;k++){let y=58;for(const x of pages()[k].slice(1))y+=wrap(x,32).length*(k?15:18)+(k?8:14);if(y>328)o.push('page '+k+' '+y)}}
 return o.join('\n')}));await b.close()})()
