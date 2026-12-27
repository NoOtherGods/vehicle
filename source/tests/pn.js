// node pn.js <mouse|touch|keys> <gl|nogl> <easy|real> <startNight> <fault|-> <plan> <ending: stay|leave|-> [shots]
// plan: good, skip (closes n1-n4 without fixing), wrong (signs the wrong number), one (stop after this night)
const {chromium}=require('playwright'),fs=require('fs');const [,,dev,gfx,mode,start,fault,plan,ending,shots]=process.argv;const tag=[dev,mode,start,fault,plan,ending].join('-');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext(dev==='touch'?{viewport:{width:330,height:480},hasTouch:true,isMobile:true}:{viewport:{width:320,height:400}});const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,900)));p.on('console',m=>/drawn version/.test(m.text())&&gfx==='gl'&&errs.push(m.text()));
await p.addInitScript(()=>{const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>f(t*9))});
if(gfx==='nogl')await p.addInitScript(()=>{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:o.call(this,k,...a)}});
const hash=start==='n1'&&fault==='-'?'':'#'+[mode,start,fault].join(',');await p.goto('file://'+__dirname+'/'+(process.env.PAGE||'lite.html')+hash);
const g=e=>p.evaluate(e),dir=__dirname+'/gs';fs.mkdirSync(dir,{recursive:true});let n=0,ll='';const said=[];
const shot=async t=>{if(shots)await p.locator('#c').page().screenshot({path:`${dir}/${tag}-${String(n++).padStart(2,'0')}-${t}.png`})};
const hitp=async(x,y)=>{const r=await p.locator('#c').boundingBox(),a=r.x+x/320*r.width,d=r.y+y/400*r.height;dev==='touch'?await p.touchscreen.tap(a,d):await p.mouse.click(a,d)};
const st=()=>g('DLO.state');const I=()=>g('({b:DLO.busy,n:DLO.spots.length,l:DLO.line,v:DLO.view})');
const adv=async i=>{if(i.l&&i.l!==ll&&!i.l.startsWith(ll)){said.push(i.l)}ll=i.l;dev==='keys'?await p.keyboard.press('Enter'):await hitp(316,300)};
const idle=async()=>{const t=Date.now();for(;;){const i=await I();if(!i.b&&i.n)break;if(Date.now()-t>40000)throw Error('stuck '+i.v+' '+i.l);await adv(i);await p.waitForTimeout(35)}await p.waitForTimeout(70)};
const act=async re=>{if(process.env.LATE&&(await st()).ending&&!/NEXT WORK|TRUCK OUT|again|^\.$/.test(re.source))return;await idle();if(process.env.LATE&&(await st()).ending&&!/NEXT WORK|TRUCK OUT|again|^\.$/.test(re.source))return;const s=await g('DLO.spots'),i=s.findIndex(q=>re.test(q.label));if(i<0)throw Error('no '+re+' in '+await g('DLO.view')+': '+s.map(q=>q.label));
 if(dev==='keys'){if(re.source==='^Back$')await p.keyboard.press('Escape');else{await p.mouse.move(1,1);for(let k=0;k<=i;k++)await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter')}}else{const q=s[i];await hitp(q.x+q.w/2,q.y+q.h/2)}await p.waitForTimeout(50)};
const has=async re=>{await idle();return(await g('DLO.spots')).some(q=>re.test(q.label))};
const L=async()=>{await idle();return g('DLO.spots')};const view=()=>g('DLO.view'),back=()=>act(/^Back$/);
const home=async()=>{for(let i=0;i<6&&await view()!=='bay'&&!(process.env.LATE&&(await st()).ending);i++){if(await view()==='face')await act(/Sit down/);else await back();await idle()}};
const AREA={engine:/engine|hood/,under:/Get under/,cab:/Get in the cab/,front:/Front wheel/,rear:/Rear wheel/};
const to=async w=>{await home();const a=await g(`areaOf('${w}')`);await act(AREA[a]);await idle();if(process.env.LATE&&(await st()).ending)return;if(await view()==='face'){await shot('face');for(const q of[1,2,3,4])await act(new RegExp('^'+(await L())[q-1].label.replace(/[?.]/g,'\\$&')+'$'));await act(/Sit down/);await idle();if(await view()!=='cab')throw Error('not in cab')}if(a!==w){await act(new RegExp('^'+await g(`LABEL['${w}']`)+'$'));await idle()}};
const swap=async id=>{await home();await act(/shelf/);for(let i=0;i<8&&!await has(new RegExp('TAKE '+await g(`P_('${id}').n`)));i++)await act(/MORE PARTS/);await act(new RegExp('TAKE '+await g(`P_('${id}').n`)));await to(await g(`P_('${id}').w`));await act(/^REPLACE/.test('x')?/./:new RegExp('^REPLACE '+await g(`P_('${id}').n`)));await home()};
const verify=async()=>{await home();await act(/Scan tool/);await act(new RegExp('^\\d?.*'+(await g('N().vl')).replace(/[?.]/g,'\\$&')));await idle()};
const report=[];
const night=async()=>{ // from the time card to the shift record
  for(let i=0;i<200&&await view()!=='punch';i++){await adv(await I());await p.waitForTimeout(40)}await act(/Swipe/);await shot('punch');
  for(let i=0;i<300&&await view()!=='order';i++){await adv(await I());await p.waitForTimeout(30)}await shot('order');await idle();if(await view()!=='bay')throw Error('not in bay '+await view());await shot('bay');
  if(process.env.LATE&&(await st()).night===process.env.LATE)await g('S.min=350');let s=await st();const skip=plan==='skip'&&s.night!=='n5'||plan==='skip1'&&s.night==='n2'&&!s.back;
  if(await has(/driver/)&&!skip){await act(/driver/);await idle();await shot('talk');for(let q=0;q<5;q++){const l=(await L())[q].label;await act(new RegExp('^'+l.replace(/[?."]/g,'\\$&')+'$'))}await back()}
  if(!skip){
    const T=await g(mode==='expert'&&process.env.T?`N().tests.filter(t=>'${process.env.T}'.split(' ').includes(t.id)).map(t=>({id:t.id,w:t.w,l:t.l}))`:`N().tests.filter(t=>testsAt(t.w).includes(t)).map(t=>({id:t.id,w:t.w,l:t.l}))`);
    if(mode!=='easy'&&s.night==='n5'){await act(/Scan tool/);await act(/IDLE/);await home()}
    if(mode!=='easy'&&(s.night==='n2'||s.night==='n3'&&s.charged))await verify();
    for(const t of T){if(mode!=='easy'&&s.night==='n5'&&!await g('isHot()')){await home();await act(/Scan tool/);await act(/IDLE/);await home()}
      await to(t.w);if(!shots||1)for(let k=0;k<3;k++){await act(new RegExp('^'+t.l.replace(/[?.]/g,'\\$&')));await idle();if((await st()).ending||(await g(`!!S.done['${t.id}']`)))break}await shot(t.w+'-'+t.id);if((await st()).ending)break}
    s=await st();const bad=Object.keys(s.done).filter(k=>s.done[k].bad);
    if(!s.ending){await home();await act(/Service manual/);await idle();await shot('cover');await back()}
    if(!s.ending){await act(/Scan tool/);await idle();await shot('scan');await back();
      if(mode==='expert'){for(const f of s.faults){if((await st()).ending)break;const id=await g(`partFor('${f}')`);await swap(id);await shot('swap-'+id);if(!(await st()).ending)await verify();const q=await st();report.push('   '+id+' -> cured='+q.cured+' verified='+q.verified+' '+q.log.filter(l=>/ROAD/.test(l))+' min='+q.min)}}
      else for(let k=0;k<2&&!(await st()).verified&&!(await st()).ending;k++){await swap(s.fault);if(k===0)await shot('swapped');if(!(await st()).ending)await verify()}}
    s=await st();report.push(`${s.night}${s.back?'(back)':''} fault=${s.fault} shownBy=${bad} fixed=${s.fixed} verified=${s.verified} min=${s.min} end=${s.ending}`);
  }else report.push(s.night+(s.back?'(back)':'')+' skipped');
  if(!(await st()).ending){await home();await act(/Supervisor/);await idle();await shot('office');for(let q=0;q<3&&!skip;q++){const l=(await L())[q].label;await act(new RegExp('^'+l.replace(/[?."]/g,'\\$&')+'$'))}await act(/CLOSE/);await idle();if(await view()==='office')await act(/CLOSE/);
    const n=await g('N().truck');await act(new RegExp(plan==='wrong'?'TRUCK (?!'+n+')':'TRUCK '+n))}
  for(let i=0;i<300&&!['sheet','choice'].includes(await view());i++){await adv(await I());await p.waitForTimeout(30)}await p.waitForTimeout(300);await shot('sheet');
  const cur=await st();if(cur.night==='n5')return 0;
  for(let i=0;i<300&&!(await view()==='punch'&&(await st()).over);i++){await adv(await I());await p.waitForTimeout(30)}await act(/Swipe/);await shot('out');await p.waitForTimeout(200);return 1};
try{await p.waitForTimeout(400);await shot('title');await act(mode==='expert'?/EXPERT/:mode==='real'?/REALISTIC/:/EASY/);
  while(await night())if(plan==='one')throw 0;if(plan==='one')throw 0;
  await act(ending==='stay'?/NEXT WORK/:/TRUCK OUT/);let k=0,seen='';for(let i=0;i<700&&await view()!=='end';i++){const v=await view();if(v==='drive'||v==='shoulder'||v==='order'){if(i%12===0&&k<14){k++;await shot('fin-'+v)}}const o=await I();if(!o.b&&o.n&&v==='shoulder'){await act(/./)}else await adv(o);await p.waitForTimeout(v==='drive'?90:40)}
  await p.waitForTimeout(900);await shot('end');report.push('ENDING '+await g('A.end'));await act(/Clock in again/);await p.waitForTimeout(500);report.push('restart '+await view()+' endings '+await g('localStorage.getItem("dlo.ends")')+' save '+await g('localStorage.getItem("dlo.run")'));
}catch(e){if(e){report.push('FAIL '+e.message);await shot('FAIL')}}
console.log(tag,gfx,'\n  '+report.join('\n  '),'\n  errors',errs);if(shots==='v')console.log(said.join('\n'));await b.close()})()
