// node tbot.js <touch|mouse> <gl|nogl> cases...   finds each fault by hand, with real taps, then fixes it
const {chromium}=require('playwright');const [,,dev,gfx,...cs]=process.argv;
const M=(d,r,b,k,want)=>({d,r,b,k,want});
const DO={ 'n1,0':[['spray','back',/IDLE UP/],['spray','left',/NO CHANGE/],['test','throttle','UNPLUG',/DRIPS/]],'n1,1':[['test','fuel','FUEL PRESSURE',/21 PSI/],['test','exhaust','ADD PROPANE',/STAYS/]],
 'n2,0':[['drive'],['corner','rr',/412/],['spin','rf',/ROUGH/]],'n2,1':[['test','rear','PULL DRUMS',/WET/],['test','rear','LIFT',/LEAKS/]],'n2,2':[['drive'],['corner','rf',/388/],['spin','rf',/DRAGS/],['test','front','PULL WHEELS',/0.00/]],
 'n3,0':[['test','battery','CHARGE',/12.6/],['test','battery','LOAD',/6.1/],['meter',1,'alt','block','run',/0.92/],['meter',3,'block','bneg','off',/0.43/],['unalt',/0.02/]],
 'n3,1':[['test','battery','CHARGE',/12.6/],['drive'],['meter',0,'block','bneg','crank',/1.9/],['meter',3,'block','bneg','off',/1.84/],['fuse',2,/1.84/],['fuse',6,/0.02/],['meter',2,'block','bneg','off',/0.2/]],
 'n4,0':[['test','egr','PUSH',/OPEN/],['test','relay','KEY ON',/NO CLICK/]],'n4,1':[['test','iac','PROP',/RUNS/],['meter',0,'pump','body','run',/8.0/],['gun','under','Pump plug',/173/]],
 'n5,0':[['meter',0,'ecm','bneg','run',/0.65/],['idle'],['wiggle',2,'pk1','pk2','off',/OL/]],'n5,1':[['idle'],['gun','engine','Distributor',/219/],['test','dist','TEST THE MODULE',/PASS/],['test','dist','TEST THE MODULE',/FAIL/],['meter',0,'ign','body','on',/9.98|10.0|10.1/]]};
const V={alt:'engine',block:'engine',bneg:'engine',bpos:'engine',ecm:'engine',pk1:'engine',pk2:'engine',pump:'under',ign:'cab',body:'engine'};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await Promise.all(cs.map(async c=>{const ctx=await b.newContext(dev==='touch'?{viewport:{width:330,height:480},hasTouch:true,isMobile:true}:{viewport:{width:320,height:400}}),p=await ctx.newPage(),errs=[],out=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.addInitScript(()=>{const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>f(t*4))});
if(gfx==='nogl')await p.addInitScript(()=>{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:o.call(this,k,...a)}});
await p.goto('file://'+__dirname+'/lite.html#expert,'+c);const g=(e,a)=>p.evaluate(e,a);
const hit=async(x,y)=>{const r=await p.locator('#c').boundingBox(),X=r.x+x/320*r.width,Y=r.y+y/400*r.height;dev==='touch'?await p.touchscreen.tap(X,Y):await p.mouse.click(X,Y)};
const idle=async()=>{const t=Date.now();for(;;){const i=await g('({b:DLO.busy,n:DLO.spots.length})');if(!i.b&&i.n)break;if(Date.now()-t>50000)throw Error('stuck '+await g('DLO.view'));await hit(150,12);await p.waitForTimeout(40)}await p.waitForTimeout(50)};
const act=async(re,quick)=>{if(!quick)await idle();const s=await g('DLO.spots'),q=s.find(q=>re.test(q.label));if(!q)throw Error('no '+re+' in '+await g('DLO.view')+': '+s.map(q=>q.label));await hit(q.x+q.w/2,q.y+q.h/2);await p.waitForTimeout(60)};
const view=()=>g('DLO.view');const home=async()=>{await idle();for(let i=0;i<7&&await view()!=='bay';i++){await act(await view()==='face'?/Sit down/:/^Back$/);await idle()}};
const area=async a=>{await idle();if(await view()===a)return;await home();await act({engine:/engine|hood/,under:/Get under/,cab:/Get in the cab/,front:/Front wheel/,rear:/Rear wheel/}[a]);await idle();if(await view()==='face'){await act(/Sit down/);await idle()}};
const tool=async t=>{const s=await g('S.tool||""');if(s!==t){await act({meter:/^Meter$|^>?meter<?$/i,ear:/listen/i,gun:/heat gun/i}[t]);await idle()}};
const noTool=async()=>{const s=await g('S.tool||""');if(s)await tool0(s)};const tool0=async s=>{await act({meter:/^meter$/i,ear:/^listen$/i,gun:/^heat gun$/i}[s]);await idle()};
const part=async w=>{const a=await g(`areaOf('${w}')`);await area(a);if(['engine','under','cab'].includes(a)&&!/n2/.test(c))await noTool();if(a!==w){await act(new RegExp('^'+await g(`LABEL['${w}']`)+'$'));await idle()}};
const log=()=>g('S.log.slice(-1)[0]||""');const chk=(n,v,re)=>{out.push((re.test(v)?'ok   ':'BAD  ')+n+' -> '+v);if(!re.test(v))errs.push('wrong '+n)};
const setM=async(d,r,bk)=>{for(const[lead,k]of[['red',r],['blk',bk]]){if(await g(`mtr().${lead}`)===k)continue;await area(V[k]);await tool('meter');if(await g('mtr().next')!==lead){await act(/^Swap leads/);await idle()}await act(new RegExp('^'+(await g(`PT['${k}'][0]`)).replace(/[+]/g,'\\+')+'$'));await idle()}await area(V[r]==='engine'?'engine':V[r]);await tool('meter');};
const dial=async d=>{for(let i=0;i<4&&await g('mtr().d')!==d;i++){await act(/^Meter dial/);await idle()}};
const key=async k=>{for(let i=0;i<4&&await g('mtr().key')!==k&&k!=='crank';i++){await act(/^Turn the key/);await idle()}if(k==='crank'){await act(/^Crank it/);await idle()}};
try{await p.waitForTimeout(300);await act(/EXPERT/);for(let i=0;i<400&&await view()!=='punch';i++){await hit(150,12);await p.waitForTimeout(40)}await act(/Swipe/);for(let i=0;i<400&&await view()!=='order';i++){await hit(150,12);await p.waitForTimeout(30)}await idle();
 for(const s of DO[c]){const n=s[0];
  if(n==='test'){await part(s[1]);for(let k=0;k<2;k++){await act(new RegExp('^'+s[2]));await idle();if(s[3].test((await g('S.log')).join('|')))break}chk(s[2],(await g('S.log')).filter(l=>s[3].test(l)).join('|')||await log(),s[3])}
  if(n==='spray'){await part('throttle');await act(new RegExp('^Spray '+s[1]));await idle();chk('spray '+s[1],await log(),s[2])}
  if(n==='meter'||n==='wiggle'){if(s[1]===3||s[1]===2){if(await g('mtr().key')!=='off'){await area('engine');await tool('meter');await key('off')}}await setM(s[1]===3&&await g('mtr().d')!==3?3:s[1],s[2],s[3]);await dial(s[1]);if(n==='wiggle'){await key('off');await act(/^Wiggle/);let v='';for(let i=0;i<12&&!s[5].test(v);i++){v=await g('lcdNow()');await p.waitForTimeout(15)}chk('wiggle',v,s[5]);await idle()}else{await key(s[4]);await p.waitForTimeout(80);let v=await g('lcdNow()');chk([s[2],s[3],s[4]].join(' '),v,s[5]);await act(/^Write it down/);await idle();out.push('     wrote '+await log())}}
  if(n==='unalt'){await part('alternator');await act(/UNPLUG/);await idle();chk('draw, alt unplugged',await g('lcdNow()'),s[1])}
  if(n==='fuse'){await part('fuse');await act(new RegExp('^Fuse '+s[1]));await idle();chk('fuse '+s[1]+' out',await g('lcdNow()'),s[2])}
  if(n==='gun'){await area(s[1]);await tool('gun');await act(new RegExp('^'+s[2]));await idle();chk('gun '+s[2],await log(),s[3])}
  if(n==='corner'||n==='spin'){await home();await act(/Walk around/);await idle();await act(n==='spin'?/^Spin it by hand/:/^Heat gun/);await idle();await act(new RegExp('^'+await g(`CRN['${s[1]}'][0]`)));await idle();chk(n+' '+s[1],await log(),s[2])}
  if(n==='drive'||n==='idle'){await home();await act(/Scan tool/);await idle();await act(n==='idle'?/IDLE/:/^\d? *(ROAD|SHUT|START|DRIVE)/);await idle()}}
 for(const f of await g('S.faults')){const id=await g(`partFor('${f}')`);await home();await act(/shelf/);for(let i=0;i<8;i++){await idle();if((await g('DLO.spots')).some(q=>q.label==='TAKE '+0||new RegExp('TAKE '+'').test(q.label))&&(await g('shelfIds()')).includes(id))break;await act(/MORE PARTS/)}await act(new RegExp('TAKE '+await g(`P_('${id}').n`)));await part(await g(`P_('${id}').w`));await act(new RegExp('REPLACE '+await g(`P_('${id}').n`)));await idle()}
 await home();await act(/Scan tool/);await idle();await act(/^(ROAD|SHUT|START|DRIVE)/);await idle();const q=await g('DLO.state');out.push('fixed '+q.fixed+' verified '+q.verified+' at minute '+q.min+' of 360');
}catch(e){errs.push('FAIL '+e.message.slice(0,200)+' '+JSON.stringify(await g('({hand:S.hand,used:S.used,stock:S.stock,cured:S.cured,min:S.min,shelf:A.shelf,end:S.ending})')))}
console.log('=== '+c+' '+dev+' '+gfx+'\n  '+out.join('\n  ')+(errs.length?'\n  ERRORS '+errs.join('\n'):''));await ctx.close()}));await b.close()})()
