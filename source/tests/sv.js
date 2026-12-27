const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:320,height:400}})).newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,300)));
await p.addInitScript(()=>{const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>f(t*6));const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:o.call(this,k,...a)}});
const U='file://'+__dirname+'/lite.html',g=(e,a)=>p.evaluate(e,a),lab=()=>g('DLO.spots.map(s=>s.label).join(" / ")');
const idle=async()=>{for(let i=0;i<900;i++){const q=await g('({b:DLO.busy,n:DLO.spots.length})');if(!q.b&&q.n)break;await p.mouse.click(150,8);await p.waitForTimeout(30)}await p.waitForTimeout(60)};
const act=async re=>{await idle();const s=await g('DLO.spots'),q=s.find(q=>re.test(q.label));if(!q)throw Error('no '+re+' in '+await lab());await p.mouse.click(q.x+q.w/2,q.y+q.h/2);await p.waitForTimeout(80)};
const toBay=async()=>{for(let i=0;i<500&&await g('DLO.view')!=='punch';i++){await p.mouse.click(150,8);await p.waitForTimeout(30)}await act(/Swipe/);for(let i=0;i<500&&await g('DLO.view')!=='bay';i++){await p.mouse.click(150,8);await p.waitForTimeout(30)}await idle()};
const ST='JSON.stringify({n:S.night,min:S.min,f:S.faults,cured:S.cured,used:S.used,hand:S.hand,log:S.log,stock:S.stock.inj,mode:G.mode,m:S.m})';
// an old single save moves over
await p.goto(U);await g(`localStorage.setItem('dlo.run',JSON.stringify({mode:'easy',step:'n3',rec:{n1:{fixed:true},n2:{fixed:true}}}))`);await p.reload();await p.waitForTimeout(500);console.log('old save:',await lab());
await act(/EXPERT/);await toBay();await g(`S.faults=S.fault&&['inj','vac'],S.case=0,S.fault='inj'`);
await act(/shelf/);await act(/MORE PARTS/);await act(/TAKE INJECTOR/);await act(/Back/);await act(/Look at the engine|Open the hood/);await act(/Throttle/);await act(/REPLACE INJ/);await idle();await act(/Back/);await act(/^Meter/);await act(/ENGINE BLOCK/);await act(/BATTERY -/);await act(/Turn the key/);await act(/Write/);await p.waitForTimeout(3300);
const a=await g(ST);await p.reload();await p.waitForTimeout(500);console.log('title:',await lab());await act(/EXPERT/);await p.waitForTimeout(200);console.log('menu:',await lab());await act(/CONTINUE/);await idle();const c=await g(ST);
console.log('view',await g('DLO.view'));console.log(a);console.log(a.replace('"key":"on"','"key":"off"')===c?'SAME AFTER RELOAD':'DIFFERENT '+c);
await act(/Look at the engine|Open the hood/);await act(/Back/);
// realistic run beside it, then start over wipes only that one
await p.reload();await p.waitForTimeout(500);await act(/REALISTIC/);await toBay();await p.waitForTimeout(3200);await p.reload();await p.waitForTimeout(500);console.log('three saves:',await lab());
await act(/REALISTIC/);await act(/START OVER/);console.log('sure:',await lab());await act(/START OVER/);await toBay();await p.waitForTimeout(3200);await p.reload();await p.waitForTimeout(500);console.log('after:',await lab());
await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
