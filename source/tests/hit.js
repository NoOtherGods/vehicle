// every spot's middle must belong to that spot; plus the expert traps, driven through the game's own functions
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const gl of[1,0]){const p=await b.newPage({viewport:{width:320,height:400}});p.on('pageerror',e=>console.log('ERR',e.message));
if(!gl)await p.addInitScript(()=>{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:o.call(this,k,...a)}});
await p.goto('file://'+__dirname+'/lite.html');await p.waitForTimeout(300);
console.log(gl?'3D':'flat',await p.evaluate(()=>{const o=[];for(const mode of['easy','real','expert'])for(const id of ORDER){G.mode=mode;resetShift(id);S.fault='inj';S.faults=['inj'];S.unders=0;for(const tl of mode==='expert'?[null,'meter','ear','gun']:[null])for(const v of['engine','under','cab','bay','shelf','title','throttle','fuse','alternator','corners']){S.tool=tl;A.les=null;view=VIEWS[v];if(v==='engine'||v==='bay')S.hood=true;let sp;try{sp=VIEWS[v].spots()}catch(e){o.push('ERR '+v+e.message);continue}
 sp.forEach((q,i)=>{const x=q.x+q.w/2,y=q.y+q.h/2;const inn=sp.map((r,k)=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h?k:-1).filter(k=>k>=0);const best=inn.reduce((a,k)=>sp[k].w*sp[k].h<sp[a].w*sp[a].h?k:a,inn[0]);if(inn[0]!==i)o.push([mode,id,v,q.label,'<',sp[inn[0]].label,'smallest',sp[best].label].join(' '))})}}return [...new Set(o)].join('\n')||'no overlaps'}))}
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(()=>{const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>f(t*9))});await p.goto('file://'+__dirname+'/lite.html');await p.waitForTimeout(300);
const go=p.evaluate(async()=>{const o=[];G.mode='expert';busy=1;
 const put=async id=>{S.hand=id;await install(id)};const start=(n,c)=>{resetShift(n);S.faults=[...XN[n].cases[c]];S.cured=[];S.fault=S.faults[0];S.charged=1};
 start('n2',1);await put('shoe');o.push('shoes first: cured ['+S.cured+'] wasted '+S.wasted);await put('cyl');await put('shoe');o.push('then cylinder, shoes: cured '+S.cured+' fixed '+S.fixed+' wasted '+S.wasted+' min '+S.min);
 await VIEWS.shelf.spots()[0].act();o.push('4th part in hand: '+S.hand);
 start('n2',2);await put('pad');await verify();o.push('pads only: verified '+S.verified+' fixed '+S.fixed);
 start('n3',1);S.driven=1;S.m={d:3,red:'bpos',blk:'block',next:'red',key:'off'};const t0=S.min;await popCheck();o.push('amps across battery: leads '+S.m.red+', +'+(S.min-t0)+' min');
 S.m={d:2,red:'bneg',blk:'block',next:'red',key:'off'};o.push('bad ground, ohms, sitting: '+reading());S.m.d=0;S.m.key='crank';o.push('bad ground, volts, cranking: '+reading());
 S.m={d:3,red:'bneg',blk:'block',next:'red',key:'off'};await setKey('run');o.push('starting it through the meter: leads '+S.m.red);S.charged=0;S.m.key='off';await setKey('run');o.push('flat battery, key: '+S.m.key);
 S.charged=1;S.min=359;S.m.key='off';await setKey('on');o.push('last minute: '+S.ending+' ');
 start('n5',1);await idleHot();await idleHot();o.push('idle twice: '+S.log);S.cured=['mod'];S.min=300;await idleHot();
 return o.join('\n')});let done=0;go.then(()=>done=1);while(!done){await p.keyboard.press('Enter');await p.waitForTimeout(40)}console.log(await go);await b.close()})()
