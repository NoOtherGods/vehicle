// ---------------------------------------------------------------- 6a the five trucks, as machines
// One kind of vehicle: the 1988 Grumman LLV. S-10 chassis, 2.5L four with
// throttle body injection, three-speed automatic, right-hand drive. The tools
// only ever report what is really there. S.fault is the part that has failed.
// Easy uses two possible faults a night and says what a reading means. Realistic
// uses all four, new parts that can be bad, tests that need the right conditions, and a clock.
// Expert (section 6a2) has two faults at once and works every reading out from both.
const expert=()=>G.mode==='expert',real=()=>G.mode!=='easy';
const ailing=k=>S.faults.includes(k)&&!S.cured.includes(k),isF=k=>S.faults.includes(k),fault=()=>S.faults.find(ailing)||null,pick=(f,o,d)=>f in o?o[f]:d;
const wob1=(a,r)=>a+Math.sin(now*r)*.5+Math.sin(now*r*2.7+1)*.5;
const CODES={15:'COOLANT CIRCUIT',32:'EGR',35:'IDLE SPEED',42:'SPARK TIMING',44:'EXHAUST LEAN',45:'EXHAUST RICH'};
const baseScan=()=>[['ENGINE SPEED',Math.round(750+wob1(0,1.7)*14)+' RPM'],['COOLANT TEMP','197 F'],['INTAKE AIR TEMP','61 F'],['MANIFOLD PRES','36 KPA'],['INJ PULSE','1.4 MS'],['THROTTLE','0.54 V'],['SPARK ADVANCE','14 DEG'],['FUEL LOOP','CLOSED'],['BLOCK LEARN','128'],['IDLE AIR','18 COUNTS'],['BATTERY','14.1 V']];
const withRows=o=>baseScan().map(([a,b])=>[a,a in o?o[a]:b]);

const NIGHTS={
n1:{day:'MONDAY',truck:'221727',order:'221728',title:'SMELLS GASOLINE',concern:'Carrier smells gasoline while driving Thanks for all you do!!!',
  clock:['ALREADY IN','SINCE 10:00 PM','HAVE A GOOD NIGHT'],out:['ERROR','NOT CLOCKED IN'],
  intro:[['S',"You're already here."],['M','I just walked in.'],['S',"Clock says ten. You've been working."],['S',"Here. You don't pick. I pick."]],
  sup:()=>[['The truck number is wrong.',S.swap?['You said 221727.','So I changed it.']:["It's one digit.","It's fine."]],['Who else is on tonight?',['You.',"We're understaffed."]],['Are there any better parts?',['Those were the lowest bid.','There was one bid.']]],
  areas:['engine'],faults:['inj','reg','purge','ect'],easy:['inj','ect'],posts:[0,0,1,1,2,2,3,4],
  hello:['I smell gasoline when I drive.',"Is that bad? I don't know anything about it."],
  q:()=>[['When do you smell it?',["When I'm driving.",'Also at home.']],['Does it run all right?',['Runs great.','It drinks a lot.']],['Who worked on it last?',['You did.','You said it was fixed.']],['Is the check engine light on?',['Since I got it.','I thought that was the engine saying it was there.']],['Did you write the thank-you?',['No.','I thought you did.']]],
  parts:{inj:{n:'INJECTOR',s:'INJ',w:'throttle',k:2,b:'INJECT'},reg:{n:'PRESSURE REGULATOR',s:'REG',w:'fuel',k:2,b:'REGULR'},ect:{n:'COOLANT SENSOR',s:'COOL',w:'coolant',k:2,b:'COOLNT'},purge:{n:'PURGE VALVE',s:'PURGE',w:'canister',k:2,b:'PURGE'},o2:{n:'OXYGEN SENSOR',s:'O2',w:'exhaust',k:1,b:'OXYGEN'}},
  tests:[
    {id:'unplug',w:'throttle',l:'UNPLUG INJECTOR, CRANK',m:10,e:1,s:'crank',tip:'Start at the throttle body. Unplug the injector and crank it. If gas still drips, that is your leak.',r:f=>f==='inj'?{bad:1,t:'(Unplugged. It is still dripping fuel.)',n:'INJECTOR UNPLUGGED: DRIPS'}:{t:'(Unplugged. Dry.)',n:'INJECTOR UNPLUGGED: DRY'}},
    {id:'psi',w:'fuel',l:'HOOK UP PRESSURE GAUGE',m:12,r:f=>{const p=f==='reg'?21:11;return{bad:p>13,psi:p,t:'(Fuel pressure: '+p+' PSI.)',n:'FUEL PRESSURE: '+p+' PSI'}}},
    {id:'heat',w:'coolant',l:'HEAT GUN ON THE HOUSING',m:5,e:1,s:'beep',tip:'Use the heat gun on the coolant housing. Then look at COOLANT TEMP on the scan tool. They should match.',r:f=>({bad:f==='ect',lcd:'196F',t:f==='ect'&&!real()?'(Housing: 196 degrees F. The computer thinks it is -12.)':'(Housing: 196 degrees F.)',n:'HOUSING TEMP: 196 F'})},
    {id:'clamp',w:'canister',l:'CLAMP THE PURGE LINE',m:8,s:'tick',r:f=>f==='purge'?{bad:1,t:'(O2 falls. It starts to switch.)',n:'PURGE CLAMPED: O2 RECOVERS'}:{t:'(O2 does not change.)',n:'PURGE CLAMPED: NO CHANGE'}},
    {id:'vac',w:'exhaust',l:'PULL A VACUUM HOSE',m:8,s:'hissy',r:()=>({t:'(More air. O2 drops to 110 mV.)',n:'EXTRA AIR: O2 DROPS TO 110'})}],
  scan:f=>{const cold=f==='ect',trim=pick(f,{inj:108,reg:110,purge:114},128),o2=!f?465+Math.sin(now*3.4)*320:cold?905+wob1(0,2)*12:({inj:848,reg:862,purge:804}[f]+wob1(0,2)*22);
    return{rows:[...withRows({'COOLANT TEMP':cold?'-12 F':'197 F','INJ PULSE':cold?'2.6 MS':(1.4*trim/128).toFixed(1)+' MS','FUEL LOOP':cold?'OPEN':'CLOSED','BLOCK LEARN':String(trim)}).filter(r=>r[0]!=='BATTERY'),['O2 SENSOR',Math.round(o2)+' MV']],code:!f?0:cold?15:45,
      lab:'O2 SENSOR, LAST 8 SECONDS',tr:t=>(!f?465+Math.sin(t*3.4)*320:({inj:848,reg:862,purge:804,ect:905}[f])+Math.sin(t*2)*16)/1000}},
  vl:'ROAD TEST AND VERIFY',vm:15,vbad:()=>'Still smells.',vgood:'(No codes. No smell.)',
  hints:{inj:'Shut it off and it should stop. Mine never did stop.',reg:'Everything on this truck pushes too hard.',purge:'The tank breathes. It should hold its breath at idle.',ect:'Ask it how warm it is. Then touch it.'},
  lid:['R.T. 3/94','2nd engine','J. 11/02 3rd engine','still smells','D.W. 6/15  not the tank','asked about it. thanked me.'],red:'replaced it again',
  end:{ok:[['D',"I don't smell it anymore."],['D','I sort of miss it.']],no:[['D','I still smell it.'],['D',"It's nice that somebody looked."]]},
  bye:[['S',"There's another one tomorrow."],['M',"I'm going home."]],clk:[['S','You never clocked in.'],['S','Same time tomorrow.']],
  man:[['AIR AND FUEL','The computer aims for 14.7 to 1 by weight, air to fuel.','O2 sensor above 450 mV: rich, too much fuel. Below 450: lean.','A warm healthy engine crosses 450 over and over. A line that stays high is always rich.'],['FUEL CORRECTION','Block learn shows what the computer is doing about it.','128: no correction. Below 128: taking fuel away. Above 128: adding fuel.','Below 118 at idle: fuel is getting in that the computer did not ask for.'],['THROTTLE BODY','One injector sprays above the throttle plate. The computer opens it.','TEST: unplug it and crank. It should be dry. If it drips, it leaks inside.','Fuel pressure: 9 to 13 PSI. Higher than that: the regulator.'],['COOLANT SENSOR','A cold engine needs extra fuel. The computer only knows what the sensor says.','TEST: compare the scan tool to a heat gun. Within 10 degrees is good.','Reads cold on a warm engine: loop stays OPEN, runs rich, code 15.'],['FUEL VAPOR','The canister stores tank vapor. The purge valve lets the engine burn it. It is shut at idle.','TEST: clamp the purge line. If O2 recovers, the valve is stuck open.'],['OXYGEN SENSOR','Code 45: exhaust rich. This is a report from the sensor. It is not the sensor.','TEST: give it more air. If the reading drops, the sensor is good.']],last:'Do not worry about the smell. You get used to it.'},

n2:{day:'TUESDAY',truck:'221728',order:'221729',title:'BRAKES ARE GRINDING',concern:'Brakes are grinding. Not when I am stopped. Thanks for all you do!!!',
  clock:['ALREADY IN','SINCE MONDAY','GOOD MORNING'],out:['ERROR','CARD IS IN USE'],
  intro:[['S','You stayed late.'],['M','I went home.'],['S','Okay.'],['S',"Brakes. We don't have drums."]],
  sup:()=>[['The truck number is wrong.',["That's the next one.","You'll get there."]],['When do the drums come in?',["They're on the list.",'The list is on order.']],S.boots?['Who was behind the truck?',['You were under it.','So not you.']]:['Who had this job before me?',['R.T. Then J. Then D.W.','Then you, a few times.']]],
  areas:['front','rear','under'],faults:['shoe','pad','hub','cable'],easy:['shoe','pad'],posts:[1,1,1,1,1,1,1,1],
  hello:['Hey there! Good to see you again.','The brakes are grinding. I turn the radio up.'],
  q:f=>[['When does it grind?',f==='hub'||f==='cable'?['The whole time.',"I thought that was the road."]:['When I stop.','So I try not to.']],['Front or back?',f==='pad'||f==='hub'?['In front of me.','Everything is in front of me.']:['Behind me.',"I don't look back there."]],['How long has it done it?',['Since the other driver had it.','They said I would get used to it.']],['What happened to the other driver?',['Smelled gas all the time.',"They don't come in anymore."]],["There's no radio in these.",['Okay!']]],
  parts:{shoe:{n:'BRAKE SHOES',s:'SHOES',w:'rear',k:2,b:'SHOES'},pad:{n:'BRAKE PADS',s:'PADS',w:'front',k:2,b:'PADS'},hub:{n:'WHEEL BEARING',s:'BEARING',w:'front',k:2,b:'BEARNG'},cable:{n:'PARKING CABLE',s:'CABLE',w:'ucable',k:2,b:'CABLE'},drum:{n:'BRAKE DRUM',s:'DRUM',w:'rear',k:0,b:'DRUMS'}},
  tests:[
    {id:'pads',w:'front',l:'PULL WHEEL, MEASURE PADS',m:20,e:1,s:'ratchet',open:'front',tip:'Pull the front wheel and measure the pads. Metal on metal is what grinding is.',r:f=>f==='pad'?{bad:1,lcd:'0.00IN',t:'(Front pads: 0.00 inches. The rotor is grooved.)',n:'FRONT PADS: 0.00 IN'}:{lcd:'0.31IN',t:'(Front pads: 0.31 inches.)',n:'FRONT PADS: 0.31 IN'}},
    {id:'spin',w:'front',l:'SPIN AND ROCK THE HUB',m:10,s:'creak',open:'front',r:f=>f==='hub'?{bad:1,t:'(It rumbles. It rocks in your hands.)',n:'FRONT HUB: ROUGH, LOOSE'}:{t:'(Smooth. No play.)',n:'FRONT HUB: SMOOTH, TIGHT'}},
    {id:'shoes',w:'rear',l:'PULL DRUM, MEASURE SHOES',m:25,e:1,s:'ratchet',open:'rear',tip:'Pull the rear drum and measure the shoes. If you see shiny rivets, they are gone.',pre:()=>S.adj?null:(S.adj=1,{t:"(The drum won't come off. You back off the adjuster. Try again.)"}),r:f=>f==='shoe'?{bad:1,lcd:'0.00IN',t:'(Rear shoes: 0.00 inches. Rivets.)',n:'REAR SHOES: 0.00 IN'}:{lcd:'0.15IN',t:'(Rear shoes: 0.15 inches.)',n:'REAR SHOES: 0.15 IN'}},
    {id:'drumt',w:'ucable',l:'HEAT GUN ON BOTH REAR DRUMS',m:8,s:'beep',pre:()=>S.min-S.hotAt<=45?null:{t:'(Both 64 degrees. It has to be driven first.)'},r:f=>f==='cable'?{bad:1,lcd:'412F',t:'(Left: 128 degrees. Right: 412. The cable never let go.)',n:'REAR DRUMS: L 128 F, R 412 F'}:{lcd:'131F',t:'(Left: 128 degrees. Right: 131.)',n:'REAR DRUMS: L 128 F, R 131 F'}}],
  scan:f=>({rows:withRows({}),code:0,lab:'WHEEL SPEED, 25 MPH',tr:t=>.55+(f?(h1(Math.floor(t*30))-.5)*(f==='cable'?.35:.16):0)-(f==='cable'?.12:0)}),
  vl:'ROAD TEST AND LISTEN',vm:15,vbad:f=>({pad:'Grinds in front. Only on the brakes.',hub:'Grinds in front. On or off the brakes.',shoe:'Grinds in back. Only on the brakes.',cable:'Drags. Grinds in back the whole way.'}[f]),vgood:'(No grinding. It stops.)',
  hints:{shoe:'Listen for which end. Then only take that end apart.',pad:'Listen for which end. Then only take that end apart.',hub:'If it grinds with your foot off the brake, it was never the brakes.',cable:'Drive it. Feel the wheels. One of them is angry.'},
  end:{ok:[['D',"It's quiet now."],['D','Now I can hear the other thing.']],no:[['D',"It's still grinding."],['D',"That's okay. It's company."]]},
  bye:[['S','See you tonight.'],['M',"It's morning."],['S','Okay.']],clk:[['S',"Somebody's using that card."],['M',"I'm using it."],['S','Then I guess we found them.']],
  man:[['WHICH END','Grinds only on the brakes: pads or shoes.','Grinds all the time: a bearing, or a brake that never lets go.','Road test it first. Listen for front or back.'],['FRONT DISC BRAKES','Two pads squeeze a steel rotor.','New pad lining: about 0.40 inches. Replace at 0.030 or less.','0.00 means the steel backing is touching the rotor.'],['FRONT WHEEL BEARING','TEST: lift it. Spin the hub. Rock it top to bottom.','Good is smooth, with almost no play. A bad one rumbles in your hand.'],['REAR DRUM BRAKES','Two shoes push out against the inside of a drum. Drum: 9.5 inches. Discard at 9.59.','Replace shoes at the rivets, or 0.030.','If the drum sticks, back off the star adjuster.'],['PARKING BRAKE','One pedal, one cable, two rear drums. A rusted cable can hold a brake on.','TEST: drive it, then compare both rear drums with a heat gun. They should be close.','Over 100 degrees apart: the hot one is dragging.']],last:'If you hear footsteps, stop. If they stop too, that is an echo.'},

n3:{day:'TUESDAY',truck:'221729',order:'221730',title:'DEAD BATTERY',concern:'Battery dead every morning. We put in new ones. Thanks for all you do!!!',
  clock:['TUESDAY','TUESDAY','HAVE A GOOD NIGHT'],out:['GOOD NIGHT','SEE YOU IN 0 MIN'],
  intro:[['S',"It's Tuesday."],['M','It was Tuesday yesterday.'],['S','That was a long one.'],['S','Dead battery. They put in a new one. It dies.']],
  sup:()=>[['The truck number is wrong.',["It's one ahead.","It's always one ahead."]],['Is it still Tuesday?',["Until it's done."]],['Where is everybody?',['On the route.','Same route.']]],
  areas:['engine','cab'],faults:['bat','alt','sw','gnd'],easy:['bat','sw'],posts:[0,0,0,0,0,3,3,3],off:1,
  hello:["You're the one who fixed it last time.",'It was dead by morning.'],
  q:f=>[['When does it die?',f==='alt'?['On the route.','It gets slower. Then everybody waits.']:['At night.',"When nobody's in it."]],['Did you leave anything on?',f==='sw'?['I turn it all off.','Then the light in the back is on.']:['No.','I check. Then I go back and check.']],['How old is the battery?',["It's new.","They're all new."]],['How do you get it started?',f==='gnd'?['Some guy jumps it. It just clicks.','I thought it was you.']:['Some guy jumps it.','I thought it was you.']],['Does anybody else drive it?',['No.','The seat gets moved.']]],
  parts:{bat:{n:'BATTERY',s:'BATT',w:'battery',k:2,b:'BATTRY'},alt:{n:'ALTERNATOR',s:'ALT',w:'alternator',k:2,b:'ALTERN'},sw:{n:'CARGO LAMP SWITCH',s:'SWITCH',w:'lamp',k:2,b:'SWITCH'},gnd:{n:'GROUND CABLE',s:'GROUND',w:'ground',k:2,b:'GROUND'}},
  tests:[
    {id:'charge',w:'battery',l:'CHARGE IT',m:30,realOnly:1,s:'beep',r:()=>(S.charged=1,{t:'(Charged. 12.6 volts.)',n:'CHARGED: 12.6 V'})},
    {id:'load',w:'battery',l:'LOAD TEST THE BATTERY',m:10,e:1,s:'crank',tip:'Load test the battery. A good one stays above 9.6 volts while it works.',pre:()=>S.charged?null:{t:'(8.2 volts. Too flat to test. Charge it first.)'},r:f=>f==='bat'?{bad:1,lcd:'6.10V',t:'(Under load: 6.1 volts.)',n:'BATTERY LOAD TEST: 6.1 V'}:{lcd:'10.4V',t:'(Under load: 10.4 volts.)',n:'BATTERY LOAD TEST: 10.4 V'}},
    {id:'volts',w:'alternator',l:'VOLTS WITH IT RUNNING',m:8,s:'starter',pre:()=>S.charged?null:{t:'(It only clicks. Charge the battery first.)'},r:f=>f==='alt'?{bad:1,lcd:'12.1V',t:'(Running: 12.1 volts. Falling.)',n:'CHARGING: 12.1 V'}:{lcd:'14.2V',t:'(Running: 14.2 volts.)',n:'CHARGING: 14.2 V'}},
    {id:'drop',w:'ground',l:'VOLTAGE DROP, CRANKING',m:8,s:'crank',pre:()=>S.charged?null:{t:'(It only clicks. Charge the battery first.)'},r:f=>f==='gnd'?{bad:1,lcd:'3.10V',t:'(Across the ground cable: 3.1 volts.)',n:'GROUND DROP: 3.1 V'}:{lcd:'0.08V',t:'(Across the ground cable: 0.08 volts.)',n:'GROUND DROP: 0.08 V'}},
    {id:'draw',w:'fuse',l:'MEASURE THE DRAW, KEY OFF',m:15,s:'tick',r:f=>f==='sw'?{bad:1,lcd:'1.84A',t:'(Key off: 1.84 amps. Something is on.)',n:'KEY OFF DRAW: 1.84 A'}:{lcd:'0.02A',t:'(Key off: 0.02 amps.)',n:'KEY OFF DRAW: 0.02 A'}},
    {id:'pull',w:'fuse',l:'PULL FUSES ONE AT A TIME',m:15,s:'tick',r:f=>f==='sw'?{bad:1,lcd:'0.02A',t:'(The draw stops at fuse 6. CARGO LAMP.)',n:'FUSE 6 STOPS THE DRAW'}:{lcd:'0.02A',t:'(No change on any of them.)',n:'FUSES PULLED: NO CHANGE'}},
    {id:'lampt',w:'lamp',l:'TURN IT OFF, LOOK BACK',m:2,e:1,s:'tick',tip:'Get in the cab. Turn the cargo lamp off. Then look behind you. It should be dark.',r:f=>f==='sw'?{bad:1,t:'(Off. The light in the back is still on.)',n:'CARGO LAMP OFF: STAYS LIT'}:{t:'(Off. It is dark back there.)',n:'CARGO LAMP OFF: DARK'}}],
  scan:f=>({rows:withRows({'BATTERY':(f==='alt'?12.1:14.2)+' V'}),code:0,lab:'BATTERY VOLTS',tr:t=>f==='alt'?.36+Math.sin(t*3)*.01:.66+Math.sin(t*3)*.012}),
  vl:'SHUT IT OFF, WAIT, START IT',vm:20,vbad:f=>f==='alt'?'Started. Died on the route.':'Click.',vgood:'(It starts.)',
  hints:{bat:'New is not the same as good. Make it work for it.',alt:'It can only spend what somebody puts back.',sw:'It dies when nobody is in it. So something is on when nobody is in it.',gnd:'Plenty of battery. It just cannot get out.'},
  lid:['R.T. 11/97','new battery','J. 4/03  new battery','','D.W. 9/16  new battery','sorry'],red:'new battery',
  end:{ok:[['D','It started.'],['D',"I wasn't in it yet."]],no:[['D',"It's dead."],['D',"At least it's on time."]]},
  bye:[['S','Good. Tuesday.'],['M','What about it.'],['S',"That's all."]],clk:[['S','You can just wait here.'],['S',"If it's easier."]],
  man:[['BATTERY','Fully charged and resting: 12.6 volts. A flat battery cannot be tested. Charge it.','TEST: load it for 15 seconds. It must stay above 9.6 volts.'],['CHARGING','The alternator refills the battery while the engine runs.','TEST: measure at the back of it, running. 13.8 to 14.7 volts is good.','Around 12 and falling: it is not charging.'],['CABLES','The battery can be fine and the cable can be bad.','TEST: measure across the ground cable while cranking. Under 0.5 volts is good.','Green powder is not a good sign.'],['DRAW','A parked truck should use almost nothing. Under 0.05 amps.','TEST: key off, meter in line. If it is high, pull fuses until it drops.','The fuse that stops it tells you the circuit.'],['CARGO LAMP','One lamp, one switch on the dash. Fuse 6.','A switch can fail closed. Then the lamp never goes out.']],last:'If the lamp is off and you can still see back there, wait for your eyes to adjust.'},

n4:{day:'TUESDAY',truck:'221730',order:'221731',title:"STARTS BUT WON'T RUN",concern:"Starts but wont run. It wants to. Thanks for all you do!!!",
  clock:['NOT ON SCHEDULE','COME IN','HAVE A GOOD NIGHT'],out:['THANKS','FOR ALL YOU DO'],
  intro:[['S',"You're not on tonight."],['M',"I'm here."],['S',"Then you're on."],['S',"Starts. Won't run."]],
  sup:()=>[['The truck number is wrong.',['Which one do you like?']],['Am I on the schedule?',["You're every slot.",'I thought you asked for that.']],S.boots?['Whose boots are those?',["They're standard issue."]]:['Is that driver new?',['First day.','They watched the video. You were good in it.']]],
  areas:['engine','under'],faults:['filt','pump','iac','egr'],easy:['filt','iac'],posts:[4,4,4,4,4,4,4,4],dip:1,
  hello:["Sorry. It's my first day.",'It was my first day yesterday, too.'],
  q:f=>[['What does it do?',['It starts.','Then it thinks about it.']],['How long does it run?',['Long enough to get to the gate.',"I haven't seen past the gate."]],['Does it run if you hold the gas?',f==='iac'||f==='egr'?['Yes.',"I've been holding the gas."]:['No. It quits faster.','Sorry.']],['Did anybody train you?',['There was a video.','You were in it.']],['How many are on your route?',['Five of us.',"I've only seen their boots."]]],
  parts:{filt:{n:'FUEL FILTER',s:'FILTER',w:'ufilter',k:2,b:'FILTER'},pump:{n:'FUEL PUMP',s:'PUMP',w:'utank',k:2,b:'F.PUMP'},iac:{n:'IDLE AIR VALVE',s:'IAC',w:'iac',k:2,b:'IDLE'},egr:{n:'EGR VALVE',s:'EGR',w:'egr',k:2,b:'E.G.R.'}},
  tests:[
    {id:'psi',w:'fuel',l:'FUEL PRESSURE AT THE ENGINE',m:12,e:1,tip:'It dies because it is missing air or missing fuel. Check fuel first. Hook up the pressure gauge at the fuel line. 9 to 13 is good.',r:f=>{const p=pick(f,{filt:3,pump:4},11);return{bad:p<9,psi:p,t:'(It starts. '+p+' PSI. It dies.)'.replace(f?'':' It dies.',''),n:'PRESSURE AT ENGINE: '+p+' PSI'}}},
    {id:'before',w:'ufilter',l:'PRESSURE BEFORE THE FILTER',m:12,r:f=>{const p=pick(f,{filt:13,pump:4},12);return{bad:p<9,psi:p,t:'(Before the filter: '+p+' PSI.)',n:'BEFORE FILTER: '+p+' PSI'}}},
    {id:'listen',w:'utank',l:'LISTEN TO THE PUMP',m:3,s:'hum',r:f=>f==='pump'?{bad:1,t:'(It whines. Then it slows down.)',n:'PUMP: WHINES, SLOWS'}:{t:'(Two seconds. Steady. It stops.)',n:'PUMP: STEADY, 2 SECONDS'}},
    {id:'prop',w:'iac',l:'PROP THE THROTTLE OPEN',m:5,e:1,s:'starter',tip:'Fuel is fine? Then it is air. Prop the throttle open a little. If it stays running, the idle air valve is stuck shut.',r:f=>f==='iac'||f==='egr'?{bad:1,t:'(Propped open, it runs. Let go, it dies.)',n:'THROTTLE PROPPED: RUNS'}:f?{t:'(Propped open, it dies faster.)',n:'THROTTLE PROPPED: DIES'}:{t:'(It runs either way.)',n:'THROTTLE PROPPED: NO CHANGE'}},
    {id:'egrt',w:'egr',l:'PUSH THE EGR VALVE SHUT',m:8,s:'tick',r:f=>f==='egr'?{bad:1,psi:0,t:'(It was open. Hold it shut and the engine idles.)',n:'EGR HELD SHUT: IDLES'}:{psi:0,t:'(It was already shut.)',n:'EGR: ALREADY SHUT'}}],
  scan:f=>{const u=now%7,rpm=!f?750+wob1(0,1.7)*14:u<1.2?180:u<4.2?820-Math.max(0,u-2)*300+wob1(0,9)*50:0;return{rows:withRows({'ENGINE SPEED':Math.round(Math.max(0,rpm))+' RPM','COOLANT TEMP':f?'74 F':'197 F','FUEL LOOP':f?'OPEN':'CLOSED','MANIFOLD PRES':pick(f,{egr:'71 KPA',iac:'44 KPA'},'36 KPA'),'BLOCK LEARN':pick(f,{filt:'151',pump:'154'},'128'),'IDLE AIR':pick(f,{iac:'160 COUNTS',egr:'145 COUNTS'},'18 COUNTS')}),
    code:pick(f,{iac:35,egr:32,filt:44,pump:44},0),lab:'ENGINE SPEED',tr:t=>{const v=((t%7)+7)%7;return!f?.5+Math.sin(t*2)*.01:v<1.2?.12:v<4.2?Math.max(0,.55-Math.max(0,v-2)*.2):0}}},
  vl:'START IT, DRIVE IT, VERIFY',vm:15,vbad:()=>'Started. Died at the gate.',vgood:'(It runs. It keeps running.)',
  hints:{filt:'Measure in two places. The trouble is between them.',pump:'Measure at the front. Then measure at the back. If both are low, listen to it.',iac:'It can breathe when you hold its mouth open.',egr:'It is breathing its own exhaust. Look behind the throttle body.'},
  lid:['R.T. 1/95','ran fine for me','J. 8/04  ran fine for me','','D.W. 2/17  ran for a while.','went with it.'],red:'it waits for me',
  end:{ok:[['D',"It's still going."],['D','How do I make it stop?']],no:[['D','It stopped.'],['D',"I'll wait in it."]]},
  bye:[['S','One more.'],['M','You said that yesterday.'],['S','It was one more yesterday, too.']],clk:[['S',"It's never said that before."]],
  man:[['WHY IT DIES','It starts, so it has spark. It dies because it runs out of air or fuel.','TEST: prop the throttle open a little. If it stays running, the trouble is idle air.'],['FUEL SUPPLY','Tank, pump, filter, engine, in that order. 9 to 13 PSI all the way.','TEST: measure before the filter and at the engine. If only the engine is low, the filter is plugged.','If both are low: the pump.'],['FUEL PUMP','Key on: it runs two seconds and stops. That is normal.','A tired pump whines and slows.'],['IDLE AIR VALVE','Lets air around the shut throttle so it can idle. Normal idle: 5 to 30 counts.','Over 100 counts: the computer is asking for air and not getting it. Code 35.'],['EGR VALVE','Lets a little exhaust back in on the road. At idle it must be shut.','Stuck open: it dies at idle, manifold pressure goes over 60 KPA, code 32.','TEST: push it shut by hand.']],last:'If it starts by itself, let it finish.'},

n5:{day:'MONDAY',truck:'221731',order:'221727',title:'KEEPS DYING',concern:'Keeps dying. Thanks for all you do!!!',
  clock:['ALREADY IN','SINCE 03/88','HAVE A GOOD NIGHT'],out:['',''],
  intro:[['S','Last one.'],['M','Where are you?'],['S','In the back.'],['S','Keeps dying. Put down the right number. It matters this time.']],
  sup:()=>[['The truck number is wrong.',["That's the first one.","Don't put that."]],['Why is it dark in there?',["I'm on break."]],['What happens after this one?',['You clock out.',"I haven't seen anybody do it."]]],
  areas:['engine','cab'],faults:['mod','pick','coil','ign'],easy:['mod','ign'],posts:[-1,-1,-1,-1,-1,-1,-1,-1],dip:1,face:1,
  q:f=>[['When does it die?',['When it gets warm.','Then it gets cold. Then it starts.']],['What goes out first?',f==='ign'?['Everything. All at once.','The lights, too.']:['Just the engine.','The lights stay on.']],['How many times has it died?',()=>{const k=Object.values(G.rec).filter(q=>q.fixed).length;return['Five.',k?'You fixed '+['none','one','two','three','four'][k]+'.':"You didn't fix any."]}],['Do you want to wait inside?',['This is inside.']]],
  parts:{mod:{n:'IGNITION MODULE',s:'MODULE',w:'dist',k:2,b:'MODULE'},pick:{n:'PICKUP COIL',s:'PICKUP',w:'dist',k:2,b:'PICKUP'},coil:{n:'IGNITION COIL',s:'COIL',w:'coil',k:2,b:'COIL'},ign:{n:'IGNITION SWITCH',s:'IGN SW',w:'key',k:2,b:'IGN SW'}},
  tests:[
    {id:'pickt',w:'dist',l:'PICKUP COIL, WIGGLE WIRES',m:10,hot:1,s:'tick',r:f=>f==='pick'?{bad:1,lcd:'OL',t:'(Pickup coil: 920 ohms. You move the wires. No reading.)',n:'PICKUP: OPEN WHEN MOVED'}:{lcd:'920',t:'(Pickup coil: 920 ohms. Steady.)',n:'PICKUP: 920 OHMS'}},
    {id:'modt',w:'dist',l:'TEST THE MODULE',m:10,hot:1,e:1,s:'beep',tip:'It dies warm. Test the ignition module, at the distributor, on the engine. They quit when they get hot.',r:f=>f==='mod'?{bad:1,lcd:'FAIL',t:'(Module: FAIL.)',n:'MODULE: FAIL'}:{lcd:'PASS',t:'(Module: PASS.)',n:'MODULE: PASS'}},
    {id:'coilt',w:'coil',l:'COIL RESISTANCE',m:8,hot:1,s:'tick',r:f=>f==='coil'?{bad:1,lcd:'OL',t:'(Secondary: no reading. It is open.)',n:'COIL: OPEN'}:{lcd:'8.2K',t:'(Secondary: 8,200 ohms.)',n:'COIL: 8200 OHMS'}},
    {id:'wig',w:'key',l:'RUN IT, WIGGLE THE KEY',m:5,e:1,s:'starter',tip:'Get in the cab. Run it and wiggle the key. If everything goes out, it is the switch.',r:f=>f==='ign'?{bad:1,t:'(You touch the key. Everything goes out.)',n:'KEY WIGGLED: ALL POWER LOST'}:{t:'(Nothing happens.)',n:'KEY WIGGLED: NO CHANGE'}}],
  scan:f=>({rows:withRows({'COOLANT TEMP':isHot()||!real()?'214 F':'104 F'}),code:f==='mod'||f==='pick'?42:0,lab:'ENGINE SPEED',tr:t=>.5+Math.sin(t*2)*.01+(f&&h1(Math.floor(t*4))>.96?-.2:0)}),
  vl:"DRIVE IT UNTIL IT DOESN'T",vm:20,vbad:f=>f==='ign'?'Died. Everything went out.':'Died warm. Lights stayed on.',vgood:'(It gets warm. It keeps going.)',
  hints:{mod:'It passes cold. Everything passes cold.',pick:'Move the wires. That is where I found it.',coil:'Let it get warm and measure again. It has a hole in it.',ign:'When it dies, look at the scan tool. If that died too, it was never the engine.'},
  lid:['R.T.','last one','J.  last one','','D.W.  last one',''],red:'last one',
  man:[['DIES WARM','Many electrical parts work cold and fail hot. A cold test proves nothing.','Let it idle until it dies. Then test it right away. It stays warm about an hour.'],['WHAT WENT OUT','Engine speed drops to 0 and the scan tool stays on: ignition parts.','The scan tool goes out too: the whole truck lost power. Ignition switch.'],['PICKUP COIL','Tells the module when to fire. In the distributor.','TEST: 500 to 1500 ohms. Move the wires. The reading must not jump.'],['IGNITION MODULE','Fires the coil. Under the distributor cap. The usual one.','TEST: on the tester, hot. PASS or FAIL.','Code 42 can be the module or the pickup.'],['IGNITION COIL','Turns 12 volts into about 30,000.','TEST: secondary, 6,000 to 30,000 ohms, hot. No reading: it is open.']],last:'When you are finished, clock out.'}
};
const ORDER=['n1','n2','n3','n4','n5'];
// ---------------------------------------------------------------- 6a2 expert: the whole truck at once
// Every engine night uses one model of the truck. A case is two faults, and each
// reading is worked out from everything that is wrong, so faults can hide each
// other. No verdicts, no hints, three parts a night, and a road test that can pass
// with something still broken. h(id) is true while that fault is still there.
const XPART={vac:'gasket',o2f:'o2',diode:'alt',ecmg:'ecmg',pwire:'pwire'}; // fault -> part, where the names differ
const partFor=f=>XPART[f]||f;
const XTRIM=h=>{let t=128;if(h('inj'))t-=20;if(h('reg'))t-=18;if(h('vac'))t+=23;if(h('pwire'))t+=24;if(h('o2f'))t=154;return t};
const XPSI=h=>h('reg')?21:h('pwire')?6:11;
const XO2=(h,t)=>{const k=XTRIM(h);if(h('o2f'))return 190+Math.sin(t*1.3)*22;if(Math.abs(k-128)<9)return 465+Math.sin(t*3.4)*320;return k<128?850+Math.sin(t*2)*16:95+Math.sin(t*2)*18};
const XCODES=h=>{const t=XTRIM(h),c=[];if(h('ecmg'))c.push(33);if(h('egr'))c.push(32);if(h('iac'))c.push(35);if(h('pick')||h('mod'))c.push(42);if(t>=150)c.push(44);if(t<=110)c.push(45);return c};
Object.assign(CODES,{33:'MAP SIGNAL HIGH'});
const xscan=(lab,tr)=>()=>{const h=ailing,g=h('ecmg'),t=XTRIM(h),c=XCODES(h),night=S.night;
  return{rows:withRows({'COOLANT TEMP':g?'184 F':'197 F','MANIFOLD PRES':h('egr')?'71 KPA':g?'44 KPA':h('vac')?'39 KPA':'36 KPA','INJ PULSE':(1.4*t/128).toFixed(1)+' MS','THROTTLE':g?'0.71 V':'0.54 V','BLOCK LEARN':String(t),
      'IDLE AIR':h('iac')?'160 COUNTS':h('egr')?'145 COUNTS':h('vac')?'2 COUNTS':'18 COUNTS','BATTERY':(h('diode')?'13.1':g?'13.4':'14.1')+' V'}).map(r=>r[0]==='INTAKE AIR TEMP'?['O2 SENSOR',Math.round(XO2(h,now))+' MV']:r),
    code:c[0]||0,codes:c,lab,tr:t=>tr(h,t)}};
const xRpm=(h,t)=>.5+Math.sin(t*2)*.01+(h('vac')?Math.sin(t*5)*.03:0)+((h('pick')||h('mod')||h('ign')||h('ecmg'))&&h1(Math.floor(t*4))>.97?-.2:0);
const xt=(id,w,l,m,s,r,o={})=>({id,w,l,m,s,r,...o});
const flat12=()=>S.charged?null:{t:'(It only clicks. The battery is flat.)'};
const XTESTS=[
  xt('unplug','throttle','UNPLUG INJECTOR, CRANK',10,'crank',h=>h('inj')?{bad:1,t:'(Unplugged. It is still dripping fuel.)',n:'INJECTOR UNPLUGGED: DRIPS'}:{t:'(Unplugged. Dry.)',n:'INJECTOR UNPLUGGED: DRY'},{pre:flat12}),
  xt('psi','fuel','FUEL PRESSURE',12,'',h=>{const p=XPSI(h);return{bad:p<9||p>13,psi:p,t:'(Running: '+p+' PSI.)',n:'FUEL PRESSURE: '+p+' PSI'}},{pre:flat12}),
  xt('clamp','canister','CLAMP THE PURGE LINE',8,'tick',()=>({t:'(Nothing changes.)',n:'PURGE CLAMPED: NO CHANGE'}),{pre:flat12}),
  xt('gas','exhaust','ADD PROPANE, WATCH O2',8,'hissy',h=>h('o2f')?{bad:1,t:'(The engine loads up. O2 stays at 190 mV.)',n:'PROPANE ADDED: O2 STAYS 190'}:{t:'(O2 goes to 910 mV right away.)',n:'PROPANE ADDED: O2 GOES TO 910'},{pre:flat12}),
  xt('charge','battery','CHARGE IT',30,'beep',()=>(S.charged=1,{lcd:'12.6V',t:'(Charged. 12.6 volts.)',n:'CHARGED: 12.6 V'})),
  xt('load','battery','LOAD TEST THE BATTERY',10,'crank',h=>h('bat')?{bad:1,lcd:'6.10V',t:'(Under load: 6.1 volts.)',n:'BATTERY LOAD TEST: 6.1 V'}:{lcd:'10.4V',t:'(Under load: 10.4 volts.)',n:'BATTERY LOAD TEST: 10.4 V'},{pre:()=>S.charged?null:{t:'(8.2 volts. The number means nothing until it is charged.)'}}),
  xt('prop','iac','PROP THE THROTTLE OPEN',5,'starter',h=>h('iac')||h('egr')?{bad:1,t:'(Propped open, it runs. Let go, it dies.)',n:'THROTTLE PROPPED: RUNS'}:h('pwire')?{t:'(Propped open, it dies faster.)',n:'THROTTLE PROPPED: DIES'}:{t:'(It runs either way.)',n:'THROTTLE PROPPED: NO CHANGE'},{pre:flat12}),
  xt('egrt','egr','PUSH THE EGR VALVE SHUT',8,'tick',h=>h('egr')?{bad:1,t:'(It was open. It moves about a quarter inch.)',n:'EGR: WAS OPEN AT IDLE'}:{t:'(It was already shut.)',n:'EGR: ALREADY SHUT'}),
  xt('modt','dist','TEST THE MODULE',10,'beep',h=>{if(!h('mod'))return{lcd:'PASS',t:'(Module: PASS.)',n:'MODULE: PASS'};S.modn=(S.modn||0)+1;return S.modn<2?{lcd:'PASS',t:'(Module: PASS.)',n:'MODULE: PASS'}:{bad:1,lcd:'FAIL',t:'(Module: PASS. PASS. FAIL.)',n:'MODULE: PASS, PASS, FAIL'}},{hot:1}),
  xt('prime','relay','KEY ON, FEEL THE RELAY',3,'tick',h=>h('relay')?{bad:1,t:'(Nothing. You crank it nine seconds. Then it starts.)',n:'PUMP RELAY: NO CLICK'}:{t:'(It clicks. Two seconds later it clicks again.)',n:'PUMP RELAY: CLICKS TWICE'},{pre:flat12}),
  xt('before','ufilter','PRESSURE BEFORE THE FILTER',12,'',h=>{const p=XPSI(h);return{bad:p<9||p>13,psi:p,t:'(Before the filter: '+p+' PSI.)',n:'BEFORE FILTER: '+p+' PSI'}},{pre:flat12}),
  xt('lampt','lamp','TURN IT OFF, LOOK BACK',2,'tick',h=>h('sw')&&S.driven?{bad:1,t:'(Off. The light in the back is still on.)',n:'CARGO LAMP OFF: STAYS LIT'}:{t:'(Off. It is dark back there.)',n:'CARGO LAMP OFF: DARK'}),
  xt('wig','key','RUN IT, WIGGLE THE KEY',5,'starter',h=>h('ign')?{bad:1,t:'(You touch the key. Everything goes out.)',n:'KEY WIGGLED: ALL POWER LOST'}:{t:'(Nothing happens.)',n:'KEY WIGGLED: NO CHANGE'},{pre:flat12})
];
const xDraw=h=>(.02+(h('diode')?.41:0)+(h('sw')&&S.driven?1.82:0)).toFixed(2); // the lamp switch only sticks after the truck has been driven
const xp=(n,s,w,b)=>({n,s,w,k:2,b});
const XPARTS={bat:xp('BATTERY','BATT','battery','BATTRY'),alt:xp('ALTERNATOR','ALT','alternator','ALTERN'),gnd:xp('GROUND CABLE','GROUND','ground','GROUND'),relay:xp('FUEL PUMP RELAY','RELAY','relay','RELAY'),
  inj:xp('INJECTOR','INJ','throttle','INJECT'),gasket:xp('THROTTLE BASE GASKET','GASKET','throttle','GASKET'),reg:xp('PRESSURE REGULATOR','REG','fuel','REGULR'),iac:xp('IDLE AIR VALVE','IAC','iac','IDLE'),
  o2:xp('OXYGEN SENSOR','O2','exhaust','OXYGEN'),ect:xp('COOLANT SENSOR','COOL','coolant','COOLNT'),ecmg:xp('COMPUTER GROUND WIRE','ECM GND','coolant','GROUND'),egr:xp('EGR VALVE','EGR','egr','E.G.R.'),
  pick:xp('PICKUP COIL','PICKUP','dist','PICKUP'),mod:xp('IGNITION MODULE','MODULE','dist','MODULE'),coil:xp('IGNITION COIL','COIL','coil','COIL'),ign:xp('IGNITION SWITCH','IGN SW','key','IGN SW'),
  filt:xp('FUEL FILTER','FILTER','ufilter','FILTER'),pump:xp('FUEL PUMP','PUMP','utank','F.PUMP'),pwire:xp('PUMP WIRING','PMP WIRE','utank','WIRING'),sw:xp('CARGO LAMP SWITCH','SWITCH','lamp','SWITCH'),
  purge:xp('PURGE VALVE','PURGE','canister','PURGE')};
const fresh=()=>S.min-S.hotAt<=45?null:{t:'(Everything is 64 degrees. It has to be driven first.)'};
const XBTESTS=[
  xt('pads','front','PULL WHEELS, MEASURE PADS',20,'ratchet',h=>h('pad')?{bad:1,lcd:'0.00IN',t:'(Left: 0.29 inches. Right: 0.00.)',n:'FRONT PADS: L 0.29, R 0.00'}:{lcd:used('pad')?'0.40IN':'0.31IN',t:used('pad')?'(Left: 0.40 inches. Right: 0.40.)':'(Left: 0.31 inches. Right: 0.30.)',n:'FRONT PADS: EVEN'},{open:'front'}),
  xt('bleed','front','OPEN THE RIGHT BLEEDER',10,'hissy',h=>h('hose')?{bad:1,t:'(It squirts. The wheel lets go.)',n:'BLEEDER OPENED: WHEEL FREED'}:{t:'(It dribbles. Nothing changes.)',n:'BLEEDER OPENED: NO CHANGE'},{open:'front'}),
  xt('shoes','rear','PULL DRUMS, MEASURE SHOES',25,'ratchet',h=>h('shoe')?{bad:1,lcd:'0.15IN',t:'(0.15 inches. The right ones are wet.)',n:'REAR SHOES: 0.15 IN, R WET'}:{lcd:'0.15IN',t:'(0.15 inches. Dry.)',n:'REAR SHOES: 0.15 IN, DRY'},{open:'rear',pre:()=>S.adj?null:(S.adj=1,{t:"(The drum won't come off. You back off the adjuster. Try again.)"})}),
  xt('boot','rear','LIFT THE CYLINDER BOOTS',8,'tick',h=>h('cyl')?{bad:1,t:'(Left: dry. Right: it runs down your wrist.)',n:'WHEEL CYLINDERS: R LEAKS'}:{t:'(Dry.)',n:'WHEEL CYLINDERS: DRY'},{open:'rear'}),
];
const XBPARTS={pad:xp('BRAKE PADS','PADS','front','PADS'),shoe:xp('BRAKE SHOES','SHOES','rear','SHOES'),hub:xp('WHEEL BEARING','BEARING','front','BEARNG'),cable:xp('PARKING CABLE','CABLE','ucable','CABLE'),
  hose:xp('FRONT BRAKE HOSE','HOSE','front','HOSE'),cyl:xp('WHEEL CYLINDER','CYLINDER','rear','CYLNDR'),drum:{...xp('BRAKE DRUM','DRUM','rear','DRUMS'),k:0}};
const SPEC=[['FUEL AND SENSORS','Fuel pressure 9 to 13 PSI','Block learn 128, limits 108-160','Idle air 5 to 30 counts','Manifold, idle 30 to 40 KPA','Throttle, idle 0.45 to 0.60 V','O2 crosses 450 mV when warm','Computer ground under 0.10 V','Pump voltage within 1 V of battery'],
  ['ELECTRICAL','Load test over 9.6 V','Charging 13.8 to 14.7 V','AC at alternator under 0.40 V','Key off draw under 0.05 A','Ground drop, cranking under 0.50 V','Pickup coil 500 to 1500 ohms','Coil secondary 6000 to 30000 ohms','Module: test it hot, more than once'],
  ['THE METER','Amps go in line, engine off. Never across.','A cable can measure fine with nothing going through it.','Measure while it is working.','Tap the number to write it down.','One minute for everything you touch.'],
  ['TAPED IN: THE METER','Volts: measured between two places. R.T.','12.6 is full. 12.0 is half. J.','Over 13.8 running, it is being fed. J.','Test a cable while it cranks. Under 0.50 V is good. D.W.','Ohms: only with it off. Near 0 is a good wire. OL is a broken one. R.T.','Amps: through the meter, not across the battery. R.T.'],
  ['BRAKES','Pads, discard 0.030 IN','Shoes, discard 0.030 IN','Drum 9.50 IN, discard 9.59 IN','Side to side, hot within 100 F','Wet linings are not reused']];
const symptom=a=>h=>{for(const[k,t]of a)if(h(k))return t;return''};
const xn=(id,o)=>({...NIGHTS[id],man:SPEC,parts:XPARTS,tests:XTESTS,areas:['engine','under','cab'],...o});
// cases: the two faults. d: what the driver says, by question number, right or wrong.
const XN={
  n1:xn('n1',{bye:[['S',"There's another one tomorrow."],['M',"We don't have a night shift."],['S','I know.']],cases:[['inj','vac'],['reg','o2f']],scan:xscan('O2 SENSOR, LAST 8 SECONDS',(h,t)=>XO2(h,t)/1000),
    d:[{0:['When I park.','It gets in the mail.'],1:['It idles fast.','I thought it was excited.']},{0:["When I'm driving.",'Mostly the left side.'],1:['Runs great.','People wave at the smoke.']}],
    vb:symptom([['inj','Still smells.'],['reg','Still smells.'],['o2f','Less smell. Black smoke.'],['vac','No smell. It idles by itself, high.']])}),
  n2:xn('n2',{cases:[['hub','cable'],['cyl','shoe'],['hose','pad']],tests:XBTESTS,parts:XBPARTS,areas:['front','rear','under'],scan:()=>{const f=ailing('hub')||ailing('cable')||ailing('pad')||ailing('shoe');return{...NIGHTS.n2.scan(f?'pad':null),codes:[]}},
    d:[{0:['When I stop.','And when I go.'],1:['In front of me.','Everything is in front of me.']},{0:['In the morning.','Then it pulls.'],1:['It sounds like the front.',"I've never been back there."]},{0:['When I stop.','So I try not to.'],1:['Behind me.','Everything sounds like it is behind me.']}],
    vb:symptom([['pad','Grinds in front. Only on the brakes.'],['hub','Grinds in front. On or off the brakes.'],['cable','Drags. Something is hot in back.'],['shoe','Grabs in back. Pulls right.'],['cyl','Pedal is lower than it was.']])}),
  n3:xn('n3',{cases:[['bat','diode'],['sw','gnd']],scan:xscan('BATTERY VOLTS',(h,t)=>.66-(h('diode')?.1:0)+Math.sin(t*3)*.012+(h('diode')?Math.sin(t*41)*.07:0)),
    d:[{0:['At night.','Also on weekends.'],1:['I leave the radio on.',"There isn't one."],3:['Some guy jumps it.','I thought it was you.']},{0:["Not when it's been sitting here.",'When I bring it back.'],1:['No.','I check. Then I go back and check.'],3:['Some guy jumps it. It just clicks.','I thought it was you.']}],
    vb:symptom([['bat','Click.'],['gnd','Cranks slow. Then a click.'],['sw','Started. Slower than before.']])}),
  n4:xn('n4',{cases:[['relay','egr'],['pwire','iac']],scan:xscan('ENGINE SPEED',(h,t)=>{const v=((t%7)+7)%7,d=h('egr')||h('iac')||h('pwire');return!d?xRpm(h,t):v<1.2?.12:v<4.2?Math.max(0,.55-Math.max(0,v-2)*.2):0}),
    d:[{0:['It takes a long time.','Then it changes its mind.'],2:['No.','I was told not to touch the gas.']},{0:['It starts.','Then it thinks about it.'],2:['Yes.','Then no.']}],
    vb:symptom([['egr','Started. Died at the gate.'],['iac','Started. Died at the gate.'],['pwire','Ran. Died on the hill.'],['relay','Cranked nine seconds. Then it ran.']])}),
  n5:xn('n5',{cases:[['ecmg','pick'],['mod','ign']],scan:xscan('ENGINE SPEED',xRpm),
    d:[{0:['Any time.','More at night. When the lights are on.'],1:['Just the engine.','The needles move first.']},{0:['When it gets warm.','And over bumps.'],1:['The engine.','And sometimes everything.']}],
    vb:symptom([['mod','Died warm. Lights stayed on.'],['pick','Died warm. Lights stayed on.'],['ign','Died on a bump. Everything went out.'],['ecmg','It stumbles when the lights go on.']])})
};
for(const k in XN)XN[k].q=()=>NIGHTS[k].q(S.fault).map((q,i)=>{const d=(XN[k].d[S.case]||{})[i];return d?[q[0],d]:q});
const N=()=>(expert()?XN:NIGHTS)[S.night],P_=id=>N().parts[id];
const isHot=()=>S.min-S.warmAt<=60;
const testsAt=w=>N().tests.filter(t=>t.w===w&&(real()||t.e)&&!(t.realOnly&&!real()));
const partIds=()=>{const a=Object.keys(N().parts);if(real())return a;const e=N().easy,x=a.find(k=>!e.includes(k)&&(S.night!=='n1'||k==='o2'));return a.filter(k=>e.includes(k)||k===x)};
const shelfIds=()=>{const a=partIds(),p=A.shelf||0;return a.length>5?a.slice(p*4,p*4+4):a}; // expert: the whole shelf, four at a time
const partsAt=w=>partIds().filter(k=>P_(k).w===w);
const used=id=>S.used.includes(id);
const note=t=>{const k=t.split(':')[0];S.log=S.log.filter(l=>l.split(':')[0]!==k);S.log.push(t);announce(t)};
const cost=m=>real()?m:Math.max(2,Math.round(m/2));
async function spend(m){A.spend=m;await tween('fade',1,.35);await wait(.75);S.min+=m;if(!real())S.min=Math.min(S.min,354);S.away=true;A.spend=0;await tween('fade',0,.35)}
async function late(){ // realistic only: the shift ends at six whether the truck is finished or not
  if(!real()||S.min<360||S.ending)return false;
  S.ending='late';await say('SUPERVISOR',"It's six. Leave it.");resolveEnd();return true;
}
async function runTest(t){
  A.test=null;await spend(cost(t.m));
  const b=real()&&t.pre&&t.pre();if(b){sfx.tick();await say(null,b.t);return late()}
  const cold=real()&&t.hot&&!isHot(),f=cold?null:fault(),o=t.r(!expert()?f:cold?()=>false:ailing);
  if(t.open)S.open[t.open]=1;
  A.lcd=o.lcd||'';A.psi=o.psi||0;A.tid=t.id;A.test=t.w;if(sfx[t.s])sfx[t.s]();await wait(1.5,true);
  await say(null,o.t);note(o.n+(cold?' COLD':''));S.done[t.id]={bad:!!o.bad,cold};
  if(cold&&!S.toldCold){S.toldCold=1;await say(null,'(The engine is cold.)')}
  if(!real()&&!(t.id==='charge'))await say(null,o.bad?'(That is not normal. It needs a new '+P_(S.fault).n.toLowerCase()+'.)':'(That is normal.)');
  return late();
}
async function install(id){
  if(S.m)S.m.key='off';
  const p=P_(id);
  if(S.hand!==id){await say('MECHANIC',S.hand?"Wrong part. I'm holding the "+P_(S.hand).n.toLowerCase()+'.':'I need the part first.');return}
  A.test=null;sfx.ratchet();await spend(cost(30));S.hand=null;S.used.push(id);S.running=false;S.verified=false;
  if(expert()){const c=S.faults.filter(k=>ailing(k)&&partFor(k)===id&&!(k==='shoe'&&ailing('cyl')));S.cured.push(...c);if(!c.length)S.wasted++;S.fixed=!fault()} // new shoes under a leaking cylinder are wet shoes
  else if(id===S.fault&&!S.fixed){if(S.duds>0){S.duds--;S.badOnes++}else{S.fixed=true;S.cured=[S.fault]}}
  if(p.w==='front'||p.w==='rear')S.open[p.w]=1;
  note('REPLACED: '+S.used.map(k=>P_(k).s).join(' ').slice(-21));
  await say(null,'('+p.n[0]+p.n.slice(1).toLowerCase()+(expert()?' replaced.)':' replaced. Verify it.)'));await late();
}
async function verify(){
  S.altOff=0;S.fuse=0;if(S.m){S.m.key='off';S.m.red=S.m.blk=null}
  if(!S.running)sfx.starter();S.open={};await spend(cost(N().vm));S.running=true;S.hotAt=S.warmAt=S.min;S.driven=1;const f=fault();if(expert())return verifyX();
  if(f){S.verified=false;const c=N().scan(f).code,b=N().vbad(f);note('ROAD TEST: '+b.toUpperCase().split('.')[0].slice(0,21));
    await say(null,'('+b+(c?' Code '+c+' came back.':'')+')');if(S.used.length)await say(null,'(Wrong part, or a bad one.)')}
  else{S.verified=true;note('ROAD TEST: GOOD');await say(null,N().vgood)}
  await late();
}
async function verifyX(){ // says only what you would notice. It can feel fine and not be.
  const b=N().vb(ailing),c=N().scan().codes;S.verified=!b;note('ROAD TEST: '+(b?b.toUpperCase().split('.')[0].slice(0,21):'GOOD'));
  await say(null,b?'('+b+(c.length?' Code '+c.join(' and ')+'.':'')+')':N().vgood);await late();
}
async function idleHot(){await spend(20);S.warmAt=S.min;S.running=true;S.idles=(S.idles||0)+1;
  const f=expert()&&ailing('mod')&&ailing('ign')?(S.idles%2?'mod':'ign'):fault();if(f==='ecmg'&&!ailing('pick'))return void(await say(null,'(It idles. It does not die. The needles move.)'),await late());
  if(!f)await say(null,'(It idles. It does not die.)');
  else if(f==='ign'){A.dead=1;await say(null,'(It died. The scan tool went out with it.)');note('DIED, ALL OF IT: NO POWER');A.dead=0}
  else{await say(null,'(It died. Engine speed: 0. The scan tool stayed on.)');note('DIED WARM: SCAN TOOL STAYED ON')}
  await late()}

// What is written inside the cover of the manual. This is where the help is.
function cover(){
  const h=[],bad=Object.keys(S.done).find(k=>S.done[k].bad&&!S.done[k].cold),n=Object.keys(S.done).length;
  if(!real()){
    if(S.verified)return['It is fixed. Go to the supervisor and close the work order.','Sign for the number that is on the TRUCK. Not the one on the paper.'];
    if(S.used.includes(S.fault))return['You changed it. Now go to the scan tool, in the garage, and test drive it.'];
    if(bad)return[S.hand===S.fault?'You have the part. Take it to where you found the problem and put it in.':'You found it. Get a new '+P_(S.fault).n.toLowerCase()+' from the parts shelf.','Then put it in the truck, and test drive it.'];
    const t=N().tests.find(t=>t.e&&!S.done[t.id]);return[t?t.tip:'Look again.',({engine:'Open the hood.',front:'Tap the front wheel.',rear:'Tap the rear wheel.',cab:'Get in the cab.',under:'Get under it.'})[t&&areaOf(t.w)]||''];
  }
  if(expert())return['You know where everything is.',['You always find one of them. R.T.','It drove fine when it left. J.','Three parts. I asked. D.W.'][ORDER.indexOf(S.night)%3]];
  h.push(['Look at all of it before you change any of it. R.T.','It has always been this truck. J.','Do not trust the first new one. D.W.'][ORDER.indexOf(S.night)%3]);
  if(n>=3||S.min>=210)h.push(N().hints[S.fault]);
  if(S.used.length>=2&&!S.fixed)h.push('I tried that one. Twice.');
  return h;
}
const areaOf=w=>({under:'under',cab:'cab',ufilter:'under',utank:'under',ucable:'under',fuse:'cab',lamp:'cab',key:'cab',dash:'cab',front:'front',rear:'rear'})[w]||'engine';

// Which 3D pieces are in view, and what the labels and dials say.
const TOOL={psi:'gauge',heat:'gun',clamp:'clamp',load:'mBat',charge:'mBat',volts:'mAlt',drop:'mGnd',prop:'prop',pickt:'mDis',modt:'mDis',coilt:'mCoi',pads:'fVern',shoes:'rVern',drumt:'uGun',before:'uGauge',draw:'cMeter',pull:'cMeter',egnd:'mEcm',ripple:'mAlt',unalt:'mAlt',pvolt:'uMeter',rot:'fGun'};
const odometer=()=>{const b=S.night==='n5'?388.4:S.night==='n4'?20417.2:S.night==='n3'?61180.9:88214.6;return Math.max(0,b-(S.min-120)*.93-S.visits*1.7).toFixed(1).padStart(7,'0')};
function sceneState(name){
  const v=id=>id+(used(id)?'1':'0'),on=A.test===name,tool=on&&TOOL[A.tid],f=fault(),a=areaOf(name);let g;
  if(name==='face')g=['face'];
  else if(a==='under')g=['uBase','uTank',v('filt'),used('pump')||used('pwire')?'pump1':'pump0',v('cable'),...(S.bootsOn?[S.bootsOn]:[])];
  else if(a==='cab')g=['cBase',v('sw'),v('ign')];
  else if(a==='front')g=S.open.front?['fBase','fOpen',used('pad')?'pad1':isF('pad')&&S.night==='n2'?'pad0':'padOk',...(used('hub')?['hub1']:[])]:['fBase','fWheel'];
  else if(a==='rear')g=S.open.rear?['rBase','rOpen',used('shoe')?'shoe1':isF('shoe')&&!expert()?'shoe0':'shoeOk']:['rBase','rWheel'];
  else{g=['base',...['inj','reg','ect','purge','o2','bat','alt','coil','egr','iac','gnd'].map(v),used('mod')||used('pick')?'mod1':'mod0',v('relay'),'pv',on&&A.tid==='unplug'?'conOut':'conIn',on&&A.tid==='vac'?'vacOff':'vacOn'];if(isF('gnd')&&!used('gnd'))g.push('corr');if(/engine|lid|battery|relay/.test(name))g.push('ac');if(/engine|lid/.test(name))g.push('lines');if(A.dip&&name==='engine')g.push('dip')}
  if(tool)g.push(tool);
  return{g,no:N().truck,lid:N().lid,red:S.used.length>0,redT:N().red,psi:on?A.psi:0,lcd:on?A.lcd:'',cab:a==='cab',odo:a==='cab'?odometer():0,fuel:.35,volt:S.running?(f==='alt'?.38:.62):.4,cel:S.running?N().scan(f).code>0:true,brk:S.night==='n2'};
}
const sceneFx={drip:()=>A.tid==='unplug'&&ailing('inj')};

// ---------------------------------------------------------------- 6b views
const SIGN=[0,8,5,-6,9,7,14,-9,18,6,23,-2,28,5,34,-7,40,4,58,1]; // your signature
const signature=(x,y,c=C.paperInk,k=1)=>L(c,SIGN.map((v,i)=>i%2?y+v*k:x+v*k),2,.3);
// Where the driver is standing. Only ever changes while you are in another view.
const POST=[[46,236,.6],[72,262,.82],[96,304,1.12],[272,392,2.1]];
const LCD=hex('#0c1a14'),LCDT=hex('#8fd6a0'),LCDD=hex('#47735a');
const DRV=()=>+S.night[1];
const unfixed=()=>ORDER.filter(k=>G.rec[k]&&!G.rec[k].fixed&&k!==S.night);

const stackRows=a=>a.map((q,i)=>row(i+1,356-30*(a.length-i),q[0],q[1],q[2]||{}));
const LABEL={throttle:'Throttle body',fuel:'Fuel line',coolant:'Coolant sensor',canister:'Vapor canister',exhaust:'Exhaust',battery:'Battery',alternator:'Alternator',ground:'Ground cable',iac:'Idle air valve',egr:'EGR valve',dist:'Distributor',coil:'Ignition coil',ufilter:'Fuel filter',utank:'Fuel tank',ucable:'Parking brake',fuse:'Fuse panel',lamp:'Lamp switch',key:'Ignition',relay:'Fuel pump relay',front:'Front wheel',rear:'Rear wheel'};
// Where things are if there is no 3D: x, y, w, h on the drawn version.
const FLAT={throttle:[114,112,92,50],fuel:[208,66,30,56],coolant:[122,250,78,44],canister:[20,196,60,70],exhaust:[222,236,60,60],lid:[20,88,78,84],battery:[250,90,56,52],alternator:[216,282,60,40],ground:[222,150,50,40],iac:[150,168,48,24],egr:[150,82,46,26],dist:[86,206,50,38],coil:[92,166,44,30],relay:[250,56,50,28],dip:[186,270,30,30],ufilter:[30,90,90,60],utank:[30,170,110,70],ucable:[190,200,100,70],fuse:[220,190,80,60],lamp:[220,120,80,50],key:[150,250,60,60],dash:[90,110,110,60]};
const flat=k=>{const[x,y,w,h]=FLAT[k];return{x,y,w,h}};
const overSpots=(over,list)=>list.filter(k=>testsAt(k).length||partsAt(k).length||expert()&&k==='fuse').map(k=>({...BAY.spot(k,flat(k),over),label:LABEL[k],act:()=>go(k,false)}));
const partView=(w,over)=>({title:LABEL[w],
  spots:()=>[...stackRows([...testsAt(w).map(t=>[t.l+' '+cost(t.m)+'M',()=>runTest(t),{done:!!S.done[t.id]}]),...partsAt(w).filter(id=>!expert()||S.hand===id).map(id=>['REPLACE '+P_(id).n+' '+cost(30)+'M',()=>install(id),{done:S.hand!==id}])]),backTo(over),...paper()],
  enter(){A.test=null;amb({hum:.05})},
  draw(){ // only seen without 3D
    clear(C.dark);const on=A.test===w;P(C.steelD,[24,40,296,34,300,226,20,230]);
    const kind={front:1,rear:1}[w]?'wheel':/fuel|before|ufilter|egr/.test(w)?'pipe':'box';
    if(kind==='wheel'){E(C.black,160,136,92,92);E(S.open[w]?C.rust:C.whiteD,160,136,66,66);E(C.steelD,160,136,22,22)}
    else if(kind==='pipe'){L(C.ink,[-10,150,120,140,200,150,330,130],26);L(C.brass,[-10,150,120,140,200,150,330,130],20);E(C.steelD,160,140,40,30)}
    else{R(C.dark2,96,80,128,104);R(C.steel,112,96,96,40);L(C.ink,[160,80,176,44,300,30],7)}
    TC(LABEL[w].toUpperCase(),160,44,C.text);
    if(on&&(A.lcd||A.tid==='psi'||A.tid==='before')){R(C.yellowD,98,184,124,44);box(LCD,106,192,108,28);TC(A.lcd||A.psi+' PSI',160,200,LCDT)}
  }});

const VIEWS={
  title:{title:'Dead Letter Office. Vehicle maintenance.',spots(){const r=[],sv=A.pick&&loadRun(A.pick),start=m=>{newRun(m);resolveEnd('go')};
      if(sv)r.push([saveName(sv),()=>{G=sv;resolveEnd('go')}],[A.sure?'START OVER: TAP AGAIN TO ERASE IT':'START OVER',()=>{if(A.sure)start(A.pick);else A.sure=1}],['BACK',()=>{A.pick=null;A.sure=0}]);
      else for(const m in MODES){const q=loadRun(m);r.push([MODES[m].split(':')[0]+(q?saveName(q).replace('CONTINUE',''):MODES[m].slice(MODES[m].indexOf(':'))),()=>{if(q){A.pick=m;A.sure=0;sfx.tick()}else start(m)}])}
      return r.map((q,i)=>row(i+1,396-31*(r.length-i),q[0],q[1]))},draw(){
    sky([C.sky0,C.sky1,C.sky2],0,230);stars(0,0,160);
    P(C.hill2,[-5,214,60,200,140,212,230,196,325,212,325,250,-5,250],{w:1});box(C.road,0,244,W,H);
    P(C.whiteD,[24,150,296,150,296,262,24,262]);R(C.steelD,18,140,284,14);
    for(let i=0;i<3;i++){R(i===1?C.amberD:C.dark2,40+i*84,176,66,86);if(i!==1)for(let k=0;k<5;k++)L(C.ink,[42+i*84,190+k*15,104+i*84,190+k*15],1)}
    mailTruck(157,262,.27,{});glow(C.amber,157,264,100,40,.35);
    TC('VEHICLE MAINTENANCE',160,158,C.sky0);TC('DEAD LETTER',160,36,C.text,3,C.redD);TC('OFFICE',160,78,C.text,3,C.redD);
    const e=loadEnds();TC(e.length?'ENDINGS: '+e.length+' OF 3':'FIVE NIGHTS',160,122,C.dim);
  }},
  card:{title:'',spots:()=>[],draw(){clear(C.black);TC(S.back?'TUESDAY':N().day,160,150,C.text,3);TC('2:00 AM',160,200,C.dim,2);TC(S.back?'COMEBACK':'TRUCK '+DRV()+' OF 5',160,244,C.whiteD)}},

  punch:{title:'The time clock',spots(){return A.punch?[]:[{x:206,y:214,w:98,h:120,label:'Swipe your card',act:async()=>{
      await tween('card',1,.45);sfx.beep();A.punch=1;await wait(.5);await tween('card',0,.4);await wait(1.2,true);resolveEnd()}}]},draw(){
    clear(C.steelD);for(let i=0;i<9;i++)for(let k=0;k<6;k++)R(C.whiteD,(k-.5)*62+(i%2)*31-20,i*46,60,44,{w:1});
    R(C.dark2,30,50,212,250);R(C.dark,40,66,162,82);box(LCD,48,74,146,66);
    const c=S.back?['WELCOME BACK','TUESDAY','HAVE A GOOD NIGHT']:N().clock,o=S.back?['OUT 6:00 AM','IN  6:00 AM']:N().out;
    if(!A.punch){TC(clock(S.min),121,82,LCDT,2);TC('SWIPE CARD',121,116,LCDD)}
    else if(S.over){TC(o[0],121,84,LCDT,o[0].length<8?2:1);TC(o[1],121,116,LCDT)}
    else{TC(c[0],121,82,LCDT);TC(c[1],121,98,LCDT);TC(c[2],121,120,LCDD)}
    for(let i=0;i<12;i++)R(C.steel,72+(i%3)*28,164+Math.floor(i/3)*28,22,20,{w:1});
    R(C.black,212,62,16,238);R(C.ink,216,60,8,242,{w:0});
    const y=214-Math.sin(A.card*Math.PI)*130,x=206-Math.min(1,A.card*3)*40*(A.card>0&&A.card<1?1:0);
    push(x,y);R(C.paper,0,0,98,120);R(C.blue,0,0,98,20,{w:1});T('U.S.P.S.',ox+18,oy+4,C.paper);pop();
    push(x,y);T('UNIT 9',ox+10,oy+26,C.paperInk);R(C.sky2,12,46,32,38,{w:1});if(S.night!=='n5'){P(C.beanie,[17,56,28,48,39,56]);R(C.skin2,19,57,18,16,{w:1})}signature(20,102);pop();
  }},

  office:{title:'The supervisor',
    enter(){amb({hum:.05})},
    spots(){const s=S.back?[['The truck number is wrong.',["It's right this time."]],['Who drove it here?',['Nobody signed for it.']],['Is it the same problem?',['It says so.','You said it was closed.']]]:N().sup();
      return[...s.map(([q,a],i)=>row(i+1,238+i*30,q,async()=>{await say('MECHANIC',q);for(const l of a)await say('SUPERVISOR',l);S.asked['s'+q]=1},{done:S.asked['s'+q]})),
        row(4,328,'CLOSE THE WORK ORDER',async()=>{
          if(!S.used.length&&!S.sure){S.sure=1;await say('SUPERVISOR',"You didn't change anything.");await say('SUPERVISOR',"I don't mind.");return}
          if(S.used.length&&!S.verified&&!S.sure){S.sure=1;await say('SUPERVISOR',"You didn't verify it.");await say('SUPERVISOR',"I don't mind.");return}
          await go('close',false)}),backTo('bay'),...paper()]},
    draw(){const gone=S.night==='n5';
      clear(C.steelD);R(C.dark2,-5,-5,330,40);P(gone?C.dark:C.paperS,[24,40,296,40,296,300,24,300]);
      for(let i=0;i<5;i++)R(gone?C.dark2:C.paper,40+i*46,54+h1(i+3)*8,34,26,{w:1}); // schedule: every slot is the same name
      for(let i=0;i<5;i++)signature(43+i*46,66+h1(i+3)*8,C.paperInk,.45);
      if(gone){P(C.black,[118,226,122,120,198,120,202,226]);R(C.dark2,130,130,60,70)} // the chair
      else{push(160,178,1.05);bust('SUPERVISOR',{talk:D&&D.who==='SUPERVISOR'&&D.n<D.text.length});pop()}
      L(C.ink,[24,40,296,40,296,300,24,300,24,40],5);P(C.white,[60,42,96,42,40,230,26,230],{w:0,a:.12});
      R(C.brown,-5,226,330,22);if(!busy&&!D)box(C.black,0,234,W,H);
    }},

  order:{title:'The work order',enter(){if(expert()&&S.on&&S.night==='n5'&&!seen('order')&&S.log.length>3){did('order');S.log.splice(S.log.length-1,0,'UNIT 9: 61 F')}},spots:()=>[{...backTo(A.from||'bay'),bar:'< BACK'}],draw(){
    clear(C.dark);R(C.brown,10,14,300,344);R(C.paper,20,34,280,318);R(C.steelL,124,8,72,22);
    TC('WORK ORDER',160,40,C.paperInk,2);const f=S.finalOrder;
    T('TRUCK   '+(f?'NONE':orderNo()),32,74,C.paperInk);T('CONCERN',32,92,C.brownD);
    L(C.paperS,[30,90,290,89],1,.4);
    wrap(f?'Somebody is in the garage at night. Thanks for all you do!!!':(S.back?'COMEBACK. ':'')+N().concern,31).forEach((l,i)=>T(l,40,108+i*16,C.paperInk));
    L(C.paperS,[30,176,290,175],1,.4);if(f)return;T('FOUND SO FAR',32,181,C.brownD);
    if(!S.log.length)T('NOTHING',40,200,C.brownD);
    S.log.slice(-7).forEach((l,i)=>T(l.slice(0,33),30,200+i*17,C.paperInk));
    if(S.hand)T('IN HAND: '+P_(S.hand).n,32,332,C.redD);
  }},

  manual:{title:'The service manual',spots(){const n=pages().length;return[{...backTo(A.from||'bay')},
      {x:82,y:366,w:72,h:32,label:'Previous page',bar:'< PREV',act:()=>{A.page=(A.page+n-1)%n;sfx.paper();announce(pages()[A.page].join(' '))}},
      {x:158,y:366,w:64,h:32,label:'Next page',bar:'NEXT >',act:()=>{A.page=(A.page+1)%n;sfx.paper();announce(pages()[A.page].join(' '))}}]},
    draw(){clear(C.dark2);R(C.redD,6,12,308,344);const pg=pages(),c0=A.page===0;R(c0?C.brown:C.paper,14,18,292,330);L(C.paperS,[20,18,20,346],2);
      const p=pg[A.page];T(p[0],30,30,c0?C.ink:C.redD);L(C.paperInk,[28,47,294,46],2);let y=c0?64:58;
      for(const para of p.slice(1)){for(const l of wrap(para,32)){T(l,32+(c0?Math.sin(y)*1.5:0),y,c0?C.blueD:C.paperInk);y+=c0?18:15}y+=c0?14:8}
      T((A.page+1)+' OF '+pg.length,32,328,c0?C.brownD:C.paperS);
      if(A.page===pg.length-1||c0)signature(216,326,C.blueD);
    }},

  bay:{title:'The garage',
    enter(){ // nothing here moves while you can see it
      if(S.away){S.away=false;S.visits++;const was=S.post;if(!S.back)S.post=N().posts[Math.min(7,S.visits)];S.still=S.post!==was;
        if(S.used.length&&S.night==='n1'&&!S.back)S.swap=true;if(S.night==='n1'&&(S.visits===4||S.post===4&&was!==4))S.hood=false}
      amb({hum:S.still?0:S.night==='n5'?.03:.07,wind:S.still?0:.05}); // when something has changed, the lights stop humming
    },
    async arrive(){if(!G.told){G.told=1;await run(()=>say(null,'(Somebody left notes inside the manual. Tap MANUAL when you are stuck.)'))}},
    spots(){const f=POST[S.post],a=N().areas,s=[];if(expert()&&S.night==='n2')s.push(btn(92,334,220,'WALK AROUND IT',()=>go('corners',false),'Walk around it',26));
      if(a.includes('engine'))s.push({x:112,y:212,w:102,h:62,label:S.hood?'Look at the engine':'Open the hood',act:async()=>{if(!S.hood){sfx.creak();S.hood=true;await wait(.7)}await go('engine')}});
      if(a.includes('front'))s.push({x:88,y:266,w:38,h:40,label:'Front wheel',act:()=>go('front')});
      if(a.includes('rear'))s.push({x:200,y:266,w:38,h:40,label:'Rear wheel',act:()=>go('rear')});
      if(a.includes('under'))s.push({x:130,y:280,w:66,h:28,label:'Get under it',act:()=>go('under')});
      if(a.includes('cab'))s.push({x:166,y:150,w:52,h:54,label:'Get in the cab',act:()=>go(N().face&&!S.faced&&!S.back?'face':'cab')});
      if(S.post===4)s.push({x:98,y:152,w:60,h:52,label:'Talk to the driver',act:()=>go('talk')});
      else if(f){const y=f[1]-102*f[2];s.push({x:Math.max(2,f[0]-26*f[2]),y,w:52*f[2],h:Math.min(102*f[2],354-y),label:'Talk to the driver',act:()=>go('talk')})}
      return[...s,{x:242,y:140,w:74,h:112,label:'Parts shelf',act:()=>go('shelf')},
        {x:236,y:50,w:78,h:66,label:'Supervisor',act:()=>go('office')},
        {x:8,y:300,w:78,h:56,label:'Scan tool, test drive',act:async()=>{if(!S.scanned){await say(null,'(Plugging in.)');await spend(cost(5));S.scanned=true}await go('scan',false);await late()}},
        ...paper()]},
    draw(){
      clear(C.steelD);for(let i=0;i<6;i++)L(C.dark2,[0,20+i*36,W,20+i*36],1);
      R(C.dark2,-5,-5,330,18);
      const o=clip;clip=[10,86,84,236];sky([C.sky0,C.sky1,C.sky2],86,200);stars(0,86,170);box(C.road,0,200,90,40);
      unfixed().forEach((k,i)=>mailTruck(24+i*17,212+i*3,.115,{lights:S.night==='n5',cab:true}));clip=o; // the ones you left broken
      L(C.ink,[10,238,10,86,84,86,84,238],4);
      P(C.steel,[-5,234,325,234,325,405,-5,405]);for(const x of[70,250])L(C.yellowD,[x,236,x+(x-160)*.9,400],3);
      E(C.steelD,150,340,60,12,{w:0});
      R(S.night==='n5'?C.dark:C.paperS,240,54,70,56);if(S.night!=='n5'){const c=clip;clip=[241,55,310,110];push(276,92,.36);bust('SUPERVISOR');pop();clip=c}box(C.steelD,241,111,72,12);L(C.ink,[240,54,310,54,310,110,240,110,240,54],3);
      R(C.dark2,100,60,60,28);box(LCD,104,64,52,20);T(clock(S.min).slice(0,-3).padStart(5),108,68,LCDT);
      R(C.dark,246,142,66,118);for(let k=0;k<3;k++){R(C.brown,244,172+k*36,70,6,{w:1});for(let i=0;i<4;i++)if(h1(k*9+i)>.25)R(i%2?C.paperS:C.brownD,249+i*15,158+k*36+h1(i+k)*4,12,14-h1(i+k)*4,{w:1})}
      const p=S.post,fig=()=>{const f=POST[p];if(f)figure(f[0],f[1],f[2],false)};
      if(p<2)fig();
      const lift=S.open.front||S.open.rear?8:0;if(lift)for(const x of[108,216])R(C.red,x-8,286,16,16);
      mailTruck(162,302-lift,.72,{hood:S.hood,no:N().truck,cab:false,noL:S.open.front,noR:S.open.rear});
      if(p===4){const c=clip;clip=[100,152,222,S.hood?165:210];push(134,186,.3);bust('DRIVER',{v:DRV()});pop();clip=c}
      const lit=S.night==='n5'?[226]:[100,226];for(const x of[100,226])R(lit.includes(x)&&!(S.night==='n4'&&x===100&&h1(Math.floor(now*7))>.7)?C.white:C.steelD,x-34,14,68,6,{w:1});glow(C.white,162,150,170,190,S.night==='n5'?.04:.09);
      if(p===2)fig();
      R(C.red,12,322,78,60);R(C.redD,12,346,78,6,{w:1});R(C.dark2,26,300,46,26);box(LCD,31,304,36,14);for(let i=0;i<3;i++)box(LCDT,33,306+i*4,14+h1(i+Math.floor(now*3))*16,1);
      if(p===3)fig();if(S.night==='n5')shade(C.black,.22);
    }},

  talk:{title:'The driver',
    enter(){amb({hum:.03})},
    async arrive(){
      if(S.post>=3&&!S.close&&S.met){S.close=1;await run(async()=>{await say('MECHANIC',S.night==='n1'?'You were by the door.':'You were outside.');await say('DRIVER',S.post===4?"I'm in my truck.":"I haven't moved.")})}
      else if(!S.met){S.met=1;if(S.post>=3)S.close=1;await run(async()=>{for(const l of N().hello)await say('DRIVER',l)})}
    },
    spots:()=>[...N().q(S.fault).map((q,i)=>row(i+1,214+i*29,q[0],async()=>{await say('MECHANIC',q[0]);for(const l of q[1])await say('DRIVER',l);S.asked['d'+i]=1},{done:S.asked['d'+i]})),backTo('bay'),...paper()],
    draw(){
      const p=S.post,close=p===3?.22:0,lift=busy||D?0:-30;clear(C.steelD);
      if(p===0){sky([C.sky0,C.sky1,C.sky2],0,260);stars(0,0,170);box(C.road,0,250,W,H);R(C.ink,-5,-5,24,410);R(C.steelD,300,-5,30,410)}
      else if(p===4){R(C.white,-5,-5,330,40);P(C.dark,[14,34,306,34,320,330,0,330]);R(C.dark2,60,120,200,220)}
      else{for(let i=0;i<8;i++)L(C.dark2,[0,20+i*40,W,20+i*40],1);mailTruck(20,300,1.05,{hood:S.hood,no:N().truck})}
      push(172,184+lift+close*40,1.38+close);bust('DRIVER',{v:DRV(),talk:D&&D.who==='DRIVER'&&D.n<D.text.length,look:0});pop();
      if(!busy&&!D)box(C.black,0,210,W,H);
    }},

  face:{title:'The driver',
    enter(){amb({})},
    async arrive(){if(!S.met){S.met=1;await run(async()=>{await wait(1.6,true);await say('DRIVER','Hi.');await say('MECHANIC',"I didn't see you.");await say('DRIVER','You had the light in your eyes.')})}},
    spots:()=>[...N().q(S.fault).map((q,i)=>row(i+1,236+i*30,q[0],async()=>{await say('MECHANIC',q[0]);for(const l of typeof q[1]==='function'?q[1]():q[1])await say('DRIVER',l);S.asked['d'+i]=1},{done:S.asked['d'+i]})),
      {...backTo('cab'),bar:'SIT',label:'Sit down',act:async()=>{await say('MECHANIC','I need the seat.');await say('DRIVER','Okay.');S.faced=1;await go('cab');await say(null,'(There is nobody in the back.)')}}],
    draw(){clear(C.dark);push(160,190,1.6);bust('DRIVER',{v:5});pop();if(!busy&&!D)box(C.black,0,232,W,H)}},

  shelf:{title:'The parts shelf',
    enter(){amb({hum:.06})},
    spots:()=>[...shelfIds().map((id,i)=>row(i+1,206+i*29,(S.hand===id?'PUT BACK ':'TAKE ')+P_(id).n+(S.hand===id?'':'  ('+S.stock[id]+')'),async()=>{
        if(S.hand===id){S.stock[id]++;S.hand=null;sfx.tick();return}
        if(!S.stock[id]){await say(null,id==='drum'?'(Drums: no.)':'(Out of stock.)');return}
        if(expert()&&S.used.length>=3){await say('SUPERVISOR',"That's three. You get three.");return}
        if(S.hand)S.stock[S.hand]++;S.stock[id]--;S.hand=id;sfx.paper();
        if(real()&&!expert()&&!S.dudNote&&S.used.length){S.dudNote=1;await say(null,'(Written on the shelf: FIRST ONE IS USUALLY BAD.)')}
      },{done:!S.stock[id]&&S.hand!==id})),...(partIds().length>5?[row(5,322,'MORE PARTS  ('+((A.shelf||0)+1)+' OF '+Math.ceil(partIds().length/4)+')',()=>{A.shelf=((A.shelf||0)+1)%Math.ceil(partIds().length/4);sfx.tick()})]:[]),backTo('bay'),...paper()],
    draw(){
      clear(C.dark);R(C.brownD,-5,-5,330,220);for(let k=0;k<2;k++){R(C.dark,10,20+k*92,300,80);R(C.brown,4,96+k*92,312,10)}
      shelfIds().forEach((id,i)=>{for(let n=0;n<S.stock[id];n++){const x=20+(i%3)*98+n*7,y=48+Math.floor(i/3)*92-n*6;R(n?C.paperS:C.brown,x,y,74,48);if(n===S.stock[id]-1){R(C.paper,x+6,y+10,60,18,{w:1});T(P_(id).b,x+11,y+12,C.paperInk);T('LOW BID',x+9,y+31,C.redD)}}});
      R(C.paper,216,136,84,40,{w:1});T('BRAKE',238,139,C.paperInk);T('DRUMS: NO',222,155,C.red);box(C.black,0,202,W,H);
    }},

  engine:{title:'The engine',
    enter(){A.test=null;A.dip=0;amb({hum:.05})},
    spots:()=>[...overSpots('engine',['egr','ground','throttle','fuel','coolant','canister','exhaust','battery','alternator','iac','dist','coil','relay']),
      {...BAY.spot('lid',flat('lid')),label:'Air cleaner lid',act:()=>go('lid',false)},
      ...(N().dip?[{...BAY.spot('dip',flat('dip')),label:'Dipstick',act:async()=>{await say(null,'(You pull the dipstick.)');A.dip=1;sfx.creak();await wait(1.2,true);await say(null,'(It keeps coming.)');await say(null,'(It is dry the whole way.)');A.dip=0;await say(null,'(You put it back.)');if(S.night==='n5'&&!S.dipped)await say('MECHANIC','Same as the other one.');S.dipped=1}}]:[]),
      backTo('bay',true),...paper()],
    draw(){
      clear(C.black);P(C.dark2,[-5,-5,325,-5,325,58,286,70,34,70,-5,58]);R(C.steelL,104,36,112,24);TC(N().truck,160,41,C.paperInk);
      P(C.whiteD,[-5,-5,14,40,8,330,-5,405]);P(C.whiteD,[325,-5,306,40,312,330,325,405]);P(C.dark,[18,74,302,74,312,360,8,360]);
      P(C.steelD,[100,96,232,96,240,340,92,340]);P(C.rust,[206,92,240,92,250,300,212,300]);P(C.steel,[104,104,204,104,206,204,102,204]);lidArt(58,130,36,false);throttleArt(160,152,34);
      R(C.black,236,84,70,60);R(C.black,34,210,46,74);E(C.dark,240,328,28,20);E(C.rust,118,216,20,18);
    }},

  under:{title:'Under the truck',
    enter(){A.test=null;amb({hum:.02});if(!S.back&&(S.night==='n2'||S.night==='n4')){S.unders++;S.bootsOn=S.unders===(real()?2:1)?(S.night==='n4'?'boots2':'boots'):null}}, // one look only
    spots:()=>[...overSpots('under',['ufilter','utank','ucable']),...(S.bootsOn&&BAY.ok?[{...(S.bootsOn==='boots2'?{x:120,y:214,w:46,h:86}:{x:184,y:212,w:46,h:86}),label:'Boots',act:async()=>{S.boots=1;await say('MECHANIC','You can wait in the break room.');await say(null,'(They do not move.)')}}]:[]),backTo('bay',true),...paper()],
    draw(){clear(C.black);box(C.dark,0,250,W,H);R(C.steelD,134,30,40,190);R(C.steelD,30,196,260,18);for(const s of[-1,1])E(C.ink,160+s*132,214,24,46);R(C.rust,190,40,30,150);R(C.dark2,34,150,90,60)}},

  cab:{title:'The cab',
    enter(){A.test=null;amb({hum:.02})},
    spots:()=>[...overSpots('cab',['fuse','lamp','key']),{...BAY.spot('dash',flat('dash'),'cab'),label:'Dash',act:()=>go('dash',false)},backTo('bay',true),...paper()],
    draw(){clear(C.dark);R(C.sky0,20,20,280,90);R(C.dark2,0,110,320,90);E(C.black,160,270,70,70);E(C.dark,160,270,56,56);R(C.steelD,0,160,80,120);R(C.steelD,222,122,76,46)}},
  dash:{title:'The dash',enter(){amb({hum:.02})},spots:()=>[backTo('cab'),...paper()],
    async arrive(){if(!S.dashed){S.dashed=1;await run(()=>wait(.8,true))}},
    draw(){clear(C.dark);R(C.black,40,70,240,120);box(LCD,110,150,100,24);TC(odometer(),160,156,C.text);TC('SERVICE ENGINE SOON',160,100,C.amber)}},

  lid:{title:'The air cleaner lid',spots:()=>[backTo('engine'),...paper()],
    async arrive(){if(S.used.length&&!G.mine){G.mine=1;await run(async()=>{await wait(2.2,true);await say('MECHANIC',"That's my signature.")})}},
    draw(){clear(C.dark);lidArt(160,186,150,true);const w=(s,x,y,c)=>TC(s.toUpperCase(),x,y,c,1,C.ink),l=N().lid;
      l.forEach((t,i)=>w(t,160,[76,92,122,138,218,234][i],[C.white,C.white,C.yellow,C.yellow,C.steelL,C.steelL][i]));
      if(S.used.length){w('TOMORROW',160,258,C.red);w(N().red,160,273,C.red);signature(138,297,C.red,.8)}}},

  scan:{title:'The scan tool',
    enter(){amb({motor:S.running?.09:0,hum:.03})},
    spots:()=>[...stackRows([...(S.night==='n5'&&real()?[['LET IT IDLE UNTIL IT DIES 20M',idleHot]]:[]),[N().vl+' '+cost(N().vm)+'M',verify]]),backTo('bay'),...paper()],
    draw(){
      clear(C.redD);R(C.dark2,14,8,292,284);box(LCD,28,22,264,250);L(C.ink,[28,22,292,22,292,272,28,272,28,22],3);
      if(A.dead){box(C.black,28,22,264,250);return}
      if(!S.running){TC('ENGINE OFF',160,120,LCDT,2);TC('TEST DRIVE IT TO VERIFY',160,156,LCDD);return}
      const f=fault(),d=N().scan(f);
      d.rows.forEach(([a,b],i)=>{T(a,36,26+i*14,LCDD);T(b,284-b.length*8,26+i*14,LCDT)});
      box(LCDD,36,183,248,1);T(d.lab,36,186,LCDD);const t0=Math.floor(now*30);
      for(let x=0;x<248;x++){box(LCDT,36+x,246-d.tr((t0-248+x)/30)*42,1,2);if(S.night==='n1'&&x%6===0)box(LCDD,36+x,246-.45*42,2,1)}
      T(d.codes&&d.codes.length>1?'CODES '+d.codes.join('  '):d.code?'CODE '+d.code+'  '+CODES[d.code]:'NO CODES',36,255,LCDT);
    }},

  close:{title:'Closing the work order',spots(){const f=async n=>{sfx.stamp();S.filed=n;await wait(.5);
        if(S.night==='n5')await say('SUPERVISOR',n===N().truck?'Good.':"That's not that one.");
        else{await say('SUPERVISOR',n===orderNo()?"That's the one.":"That's not the one I gave you.");if(n!==orderNo())await say('SUPERVISOR','I like that one better.')}
        S.ending=S.verified?'verified':'closed';resolveEnd()},a=[N().truck,S.back?String(+N().truck+1):N().order].sort();
      return[row(1,290,'TRUCK '+a[0],()=>f(a[0])),row(2,320,'TRUCK '+a[1],()=>f(a[1])),backTo('office')]},
    draw(){clear(C.brownD);R(C.paper,20,20,280,262);TC('WORK ORDER',160,32,C.paperInk,2);TC('WHICH TRUCK DID YOU FIX?',160,76,C.paperInk);
      wrap('CONCERN: '+N().concern,32).forEach((l,i)=>T(l,32,102+i*16,C.brownD));
      T('TRUCK',44,190,C.paperInk);T(S.filed||'_______',110,176,C.red,2);T('SIGNED',44,238,C.paperInk);signature(116,240,C.blueD,1.3)}},

  sheet:{title:'The finished work order',spots:()=>[],draw(){
    clear(C.brownD);R(C.paper,14,14,292,372);TC('SHIFT RECORD',160,26,C.paperInk,2);L(C.paperInk,[28,58,292,57],2);
    const t=S.min-120,ok=S.fixed;
    const rows=[['TRUCK',S.filed||'NOT SAID'],['CONCERN',N().title.slice(0,21)],['CAUSE',expert()?(ok?S.faults.map(k=>P_(partFor(k)).s).join(' + '):S.cured.length?'HALF OF IT':'NOT FOUND'):ok?P_(S.fault).n:'NOT FOUND'],['PARTS USED',String(S.used.length)],expert()?['WASTED',String(S.wasted)]:['PARTS BAD',S.badOnes?S.badOnes+' (NEW)':'0'],
      ['VERIFIED',S.verified?'YES':'NO'],['TIME',Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+' OF 4:00'],['ADDRESSED',ok?'YES':'NO'],['MECHANIC','']];
    rows.forEach(([a,b],i)=>{if(A.sheet>i){T(a,30,70+i*27,C.brownD);T(b,124,70+i*27,C.paperInk);if(i===8){signature(128,292,C.blueD);signature(206,292,C.blueD)}}});
    if(A.sheet>9){R(null,86,328,150,32,{ink:C.red,w:3});TC('THANK YOU !!!',161,337,C.red)}
  }},

  choice:{title:'Six in the morning',spots:()=>A.choose?stackRows([['TAKE THE NEXT WORK ORDER',()=>resolveEnd('stay')],['TAKE THE TRUCK OUT',()=>resolveEnd('leave')]]):[],draw(){VIEWS.bay.draw()}},

  // the windshield, from the driver's side
  drive:{title:'The road',spots:()=>[],draw(){
    const d=A.dawn,m=(a,b)=>mix(a,b,d);sky([m(C.sky0,C.sky3),m(C.sky1,hex('#8a5a5c')),m(C.sky2,C.amber)],0,190);if(d<.6)stars(0,0,150,40);
    if(d>.05)glow(C.yellow,176,200,150,90,d*.6);P(m(C.hill,C.hill2),[-5,186,70,172,150,186,240,168,325,184,325,210,-5,210],{w:1});box(m(C.grass,C.grass2),0,196,W,H);
    P(m(C.road,C.road2),[150,196,172,196,420,400,-120,400]);const s=A.roll;for(let i=0;i<8;i++){const z=((i+1-(s%1))/8),q=z*z,y=196+q*150;box(C.line,160+(z-.5)*2,y,1+q*7,2+q*16)}
    for(let i=0;i<5;i++){const z=((i+1-((s*.5)%1))/5),q=z*z*z,x=182+q*210,y=198+q*80,k=.08+q*1.1;push(x,y,k);R(C.brownD,-4,0,8,60);P(C.steelL,[-16,-22,-10,-32,10,-32,16,-22,16,4,-16,4]);R(C.red,14,-30,4,16);pop()}
    if(A.behind)for(let i=0;i<A.behind;i++){glow(C.yellow,40+i*12,70,14,12,.8);box(C.yellow,38+i*12,69,2,2);box(C.yellow,43+i*12,69,2,2)}
    // pillars, wheel, dash
    P(C.ink,[-5,-5,26,-5,10,250,-5,250]);P(C.ink,[325,-5,296,-5,312,250,325,250]);R(C.dark2,22,48,62,44,{w:3});if(A.behind){box(C.black,25,51,56,38);for(let i=0;i<A.behind;i++){box(C.yellow,31+i*12,68,3,3);box(C.yellow,37+i*12,68,3,3)}}
    P(C.dark,[-5,262,60,248,260,248,325,262,325,405,-5,405]);R(C.black,96,262,128,50);TC(A.odo.toFixed(1).padStart(7,'0'),160,268,C.text);if(A.cel)TC('SERVICE ENGINE',160,290,C.amber);
    E(null,160,372,96,72,{w:9,ink:C.black});R(C.black,70,364,180,12,{w:0});
    if(A.dim)shade(C.black,A.dim);
  }},
  // the shoulder of the road. Somebody has come to help.
  shoulder:{title:'The side of the road',spots(){const q=A.ask;return q?stackRows(q.map(t=>[t,()=>resolveEnd(t)])):[]},draw(){
    sky([C.sky0,C.sky1,C.sky2],0,200);stars(0,0,150);P(C.hill2,[-5,206,90,190,200,206,325,186,325,230,-5,230],{w:1});box(C.road,0,222,W,H);
    push(52,238,.42);R(C.redD,-60,-70,90,62);R(C.red,-84,-46,28,38);P(C.steelD,[20,-68,90,-120,96,-112,30,-52]);E(C.ink,-60,-6,16,16);E(C.ink,10,-6,16,16);pop();if(blink())glow(C.amber,38,206,90,70,.6);
    if(A.mech){push(190,(busy||D?206:178),1.3);bust('MECHANIC',{talk:D&&D.who==='MECHANIC'&&D.n<D.text.length,closed:A.sigh});pop()}
  }},
  end:{title:'The end',spots:()=>A.sheet>6?[{x:60,y:352,w:200,h:34,row:true,mid:true,label:'Clock in again',text:'CLOCK IN AGAIN',act:()=>resolveEnd()}]:[],draw(){
    clear(C.black);const e=ENDS[A.end];TC(e[0],160,40,C.text,e[0].length>13?2:3,C.redD);TC(e[1],160,86,C.dim);
    ORDER.forEach((k,i)=>{if(A.sheet>i){const r=G.rec[k]||{};T(NIGHTS[k].truck,24,126+i*32,C.dim);T(NIGHTS[k].title,92,126+i*32,C.text);T(r.fixed?'ADDRESSED':'NOT ADDRESSED',92,140+i*32,r.fixed?C.green:C.red)}});
    if(A.sheet>5){TC('MECHANIC',120,304,C.dim);signature(164,308,C.white)}if(A.sheet>6)TC('ENDINGS: '+loadEnds().length+' OF 3',160,330,C.whiteD);
  }}
};
for(const w of['throttle','fuel','coolant','canister','exhaust','battery','alternator','ground','iac','egr','dist','coil','relay'])VIEWS[w]=partView(w,'engine');
for(const w of['ufilter','utank','ucable'])VIEWS[w]=partView(w,'under');
for(const w of['fuse','lamp','key'])VIEWS[w]=partView(w,'cab');
for(const w of['front','rear'])VIEWS[w]=partView(w,'bay');
const ENDS={stay:['COULD NOT DUPLICATE','You took the next one.'],die:['KEEPS DYING','You got as far as the gate.'],out:['DELIVERED','You took it out.']};
const orderNo=()=>S.back?N().truck:S.swap?N().truck:N().order;
const pages=()=>expert()?[['INSIDE THE COVER',...cover()],...N().man.map((p,i)=>[(i+1)+'. '+p[0],...p.slice(1)]),['6. EVERYTHING ELSE','(These pages have been cut out.)',N().last]]:[['INSIDE THE COVER',...cover()],...N().man.map((p,i)=>[(i+1)+'. '+p[0],...p.slice(1)]),[(N().man.length+1)+'. REPLACING PARTS','Change one thing. Test drive it. Look again.','If it comes back, repeat the test. If it fails the same way, the new part is bad.',N().last]];
function lidArt(x,y,r,big){E(C.steelD,x,y,r,r*.96,{n:big?28:18});E(C.dark2,x,y,r*.92,r*.88,{w:big?2:1,n:big?28:18});E(C.steelD,x,y,r*.12,r*.12)}
function throttleArt(x,y,r){E(C.steelL,x,y,r*1.15,r,{n:24});E(C.steelD,x,y,r*.9,r*.76,{n:24});E(C.black,x,y+r*.1,r*.66,r*.52);L(C.brass,[x-r*.6,y+r*.14,x+r*.6,y+r*.14],2);R(C.steel,x-r*.2,y-r*.62,r*.4,r*.62)}

// ---------------------------------------------------------------- 6c expert: tools you use by hand
// The meter works out real node voltages from what is wrong with the truck, then
// shows red minus black. Nothing here knows the answer. Every move costs a minute.
// points: name, short name, and where it is on the screen in each view
const PT={bpos:['BATTERY +','BAT+',{engine:[60,167]}],bneg:['BATTERY -','BAT-',{engine:[50,216]}],block:['ENGINE BLOCK','BLOCK',{engine:[134,266]}],body:['BODY BOLT','BODY',{engine:[17,150],under:[160,96],cab:[168,162]}],
  alt:['ALTERNATOR POST','ALT',{engine:[92,268]}],ecm:['COMPUTER GROUND','ECM GND',{engine:[172,238]}],coilp:['COIL +','COIL+',{engine:[88,186]}],tower:['COIL TOWER','TOWER',{engine:[120,192]}],
  pk1:['PICKUP WIRE 1','PICK 1',{engine:[94,232]}],pk2:['PICKUP WIRE 2','PICK 2',{engine:[126,226]}],pump:['PUMP PLUG','PUMP',{under:null}],ign:['IGNITION FEED','IGN',{cab:null}]};
const GND={bneg:1,block:1,body:1,ecm:1},HOTN={bpos:1,alt:1,coilp:1,ign:1,pump:1};
const TOOLV={engine:1,under:1,cab:1},DIAL=['DC VOLTS','AC VOLTS','OHMS','AMPS'];
const mtr=()=>S.m||(S.m={d:0,red:null,blk:null,next:'red',key:'off'});
function nodes(h,k){ // volts at each point, measured from the battery's negative post
  const dead=!S.charged,B=k==='crank'?(h('bat')?6.1:10.4):k==='run'?(S.altOff?12.3:h('diode')?13.1:14.2):dead?8.2:h('bat')?12.4:12.6;
  const bl=k==='crank'?(h('gnd')?1.9:.08):k==='run'?(h('gnd')?.28:.03):0,on=k!=='off',fz=S.fuse===3,ig=on&&!fz?B-(h('ign')?2.4:.2):0;
  return{bpos:B,bneg:0,block:bl,body:bl+(on?.02:0),ecm:bl+(on?(h('ecmg')?.62:.02):0),alt:k==='run'&&!S.altOff?B+.06:B,ign:ig,coilp:ig?ig-.1:0,pump:k==='run'?B-(h('pwire')?6.1:.6):k==='crank'&&!h('relay')?B-.8:0};
}
const series=(a,b)=>a==='bneg'&&(b==='block'||b==='body')||b==='bneg'&&(a==='block'||a==='body'); // the cable off and the meter in its place
function reading(h=ailing){
  const m=mtr(),a=m.red,b=m.blk,k=m.key;if(!a||!b||a===b)return'----';
  const n=nodes(h,k),wig=now-(A.wig||-9)<1.6,pair=(x,y)=>a===x&&b===y||a===y&&b===x,fl=Math.floor(now*7)%3===0;
  if(m.d===0){if(!(a in n&&b in n))return'0.00V';let v=n[a]-n[b];if(wig&&h('ign')&&(HOTN[a]&&/ign|coilp/.test(a)||/ign|coilp/.test(b)))v=0;return(v+(Math.abs(v)>.3&&fl?.01:0)).toFixed(2)+'V'}
  if(m.d===1){const x=HOTN[a]&&GND[b]||HOTN[b]&&GND[a];return(x&&k==='run'&&!S.altOff?(h('diode')?.92:.03):0).toFixed(2)+'V'}
  if(m.d===2){if(pair('pk1','pk2'))return wig&&h('pick')&&isHot()?'OL':'920';if(pair('coilp','tower'))return'8.2K';if(k!=='off')return fl?'OL':'-1.7';if(GND[a]&&GND[b])return'0.2';if(pair('bpos','alt'))return'0.1';return HOTN[a]&&GND[b]||HOTN[b]&&GND[a]?(a==='bpos'||b==='bpos'||a==='alt'||b==='alt'?'OL':'4.6'):'OL'} // a bad cable still measures fine with nothing going through it
  if(series(a,b)&&k==='off')return (S.fuse===6?+xDraw(q=>q!=='sw'&&h(q)):+xDraw(h)-(S.altOff&&h('diode')?0:0)).toFixed(2)+'A';
  return'0.00A';
}
const drawNow=()=>{const h=q=>ailing(q)&&!(q==='diode'&&S.altOff);return reading(m0=>mtr().d===3?h(m0):ailing(m0))};
const ghost=()=>now<(A.ghost||0)&&!mtr().red&&!mtr().blk; // nothing is hooked up
const lcdNow=()=>ghost()?'0.03V':A.held&&now<A.heldT?A.held:drawNow();
async function minute(n=1){if(lesson())return late();S.min+=n;return late()}
async function popCheck(){const m=mtr(),a=m.red,b=m.blk;if(m.d!==3||!a||!b||a===b)return;
  if(series(a,b)?m.key!=='off':(HOTN[a]&&GND[b]||HOTN[b]&&GND[a])&&(a==='bpos'||b==='bpos'||a==='alt'||b==='alt'||m.key!=='off')){sfx.clunk();m.red=m.blk=null;S.pops=(S.pops||0)+1;await say(null,S.pops>1?'(Pop. The meter wants another fuse. 10 minutes.)':'(Pop. The meter wants a new fuse. 10 minutes.)');await minute(10)}}
async function setKey(k){const m=mtr();if(k!=='off'&&k!=='on'){
    if(!S.charged){sfx.tick();await say(null,'(Click.)');return minute()}
    if(k==='crank'){sfx.crank();m.key='crank';A.crankT=now+6;await popCheck();return minute()}
    if(live4('relay')){sfx.crank();await wait(1.2,true);await say(null,'(Nine seconds. Then it starts.)')}else sfx.starter();
    A.dieT=live4('egr')||live4('iac')||live4('pwire')?now+9:0}
  else sfx.tick();
  m.key=k;S.running=k==='run'||S.running;await popCheck();amb({hum:.03,motor:k==='run'?.09:0});return minute()}
const live4=ailing;
// Small wrong things, once each in a run. None of them ever touches a reading that is about the truck.
const seen=k=>(G.sc||(G.sc={}))[k],did=k=>{seen(k);G.sc[k]=1};
function haunt(){
  if(busy||D||!S.on)return;const v=here();
  if(!seen('meter')&&S.night!=='n1'&&v==='engine'&&S.tool==='meter'&&!mtr().red&&!mtr().blk){A.g0=A.g0||now;if(now-A.g0>7){did('meter');A.ghost=now+2.6}}else A.g0=0;
  if(S.fuse&&S.fuse!==6&&S.fuse!==3){if(A.fz!==S.fuse){A.fz=S.fuse;A.fzT=now;S.pulls=(S.pulls||0)+1}if(!seen('fuse')&&S.pulls>2&&now-A.fzT>4){did('fuse');S.fuse=0;sfx.tick()}}else if(!S.fuse)A.fz=0;
}
function tickTools(){if(!expert())return;haunt();if(!S.m)return;const m=S.m; // the key does not stay in crank, and some of these will not idle
  if(m.key==='crank'&&now>A.crankT){A.held=reading();A.heldK='crank';A.heldT=now+8;m.key='on'}
  if(m.key==='run'&&A.dieT&&now>A.dieT){A.held=reading();A.heldK='run';A.heldT=now+8;A.dieT=0;m.key='on';sfx.clunk();amb({hum:.03})}
  if(m.key==='run'&&live4('ign')&&/ign|coilp/.test(m.red+m.blk)&&now-(A.wig||-9)>1.6&&now-(A.wig||-9)<2){m.key='on';sfx.clunk();amb({hum:.03})}}
const ptBox=(id,v)=>{const p=PT[id][2][v];if(p)return{x:p[0]-14,y:p[1]-13,w:28,h:26};const q=BAY.spot(id==='pump'?'utank':'fuse',flat(id==='pump'?'utank':'fuse'),v);return{x:Math.round(q.x+q.w/2-14),y:Math.round(q.y+q.h/2-13),w:28,h:26}};
const panelX=v=>v==='cab'?4:236;
const btn=(x,y,w,text,act,label,h=22)=>({x,y,w,h,row:true,mid:true,label:label||text,text,act});
const toolBar=()=>{const t=(id,n,x,w)=>btn(x,334,w,S.tool===id?'>'+n+'<':n,async()=>{S.tool=S.tool===id?null:id;A.ear=null;A.gunv=null;sfx.tick();if(id==='meter'&&S.tool&&S.night==='n1'&&here()==='engine'&&!S.lesSeen){S.lesSeen=1;await say(null,'(A note is taped to the meter. Three people wrote on it.)')}},n[0]+n.slice(1).toLowerCase(),26);
  return S.night==='n2'?[btn(8,334,304,'WALK AROUND IT',()=>go('corners',false),'Walk around it',26)]:[t('meter','METER',8,96),t('ear','LISTEN',112,96),t('gun','HEAT GUN',216,96)]};
// The note taped to the meter: a lesson on real readings. Only on the first night, where nothing
// electrical is ever wrong, so practising gives nothing away. It takes no time off the clock.
const LES=[
  {t:['Volts is a push. You measure it','between two places. Never one.','R.T.'],d:'TAP BATTERY +',p:/^BATTERY \+$/,ok:m=>m.red==='bpos'},
  {t:['That was the red lead. The black one','goes where the push comes back.','R.T.'],d:'TAP BATTERY -',p:/^BATTERY -$/,ok:m=>m.blk==='bneg'},
  {t:['12.6 is full. 12.0 is half. Lower,','charge it before you believe it. J.'],d:'TAP KEY TO START IT',p:/^Turn the key$/,key:'run',ok:m=>m.key==='run'},
  {t:['Over 13.8 running, the alternator is','feeding it. Under, nobody is.','Now see what gets lost on the way. J.'],d:'TAP ENGINE BLOCK',p:/^ENGINE BLOCK$/,ok:m=>m.red==='block'},
  {t:['Two ends of one cable. Should read','about nothing. Nothing is good. But','it is not working yet. Make it. D.W.'],d:'TAP CRANK IT',p:/^Crank it$/,ok:m=>m.key==='crank'},
  {t:['Under 0.50 while it cranks, the cable','is fine. A bad one only shows when it','is working. Like anybody. D.W.'],d:'TAP KEY TO TURN IT OFF',p:/^Turn the key$/,key:'off',ok:m=>m.key==='off'},
  {t:['Ohms is for things that are off.','Any other time it makes things up.','R.T.'],d:'TAP THE DIAL UNTIL OHMS',p:/^Meter dial/,ok:m=>m.d===2},
  {t:['Near 0 is one good wire. OL is a','broken one. A bad cable can still say','0.2. Cranking volts will not. J.'],d:'TAP THE DIAL FOR AMPS',p:/^Meter dial/,ok:m=>m.d===3},
  {t:['Amps go through the meter, key off.','Never across the battery. 0.02 is a','truck asleep. More, something is up.','I bought four fuses. R.T.'],d:'TAP THE NUMBER TO WRITE IT DOWN',p:/^Write it down$/,ok:()=>1}];
const lesson=()=>S.night==='n1'&&A.les!=null&&S.tool==='meter'&&here()==='engine';
async function lesEnd(done){A.les=null;const m=S.m;m.red=m.blk=null;m.next='red';m.d=0;m.key='off';A.held=null;amb({hum:.03});if(done){S.lesDone=1;await say(null,'(There is one more line at the bottom.)');await say(null,'"If it reads with nothing hooked up, put it away."');await say(null,'(It is not signed. It is your handwriting.)')}}
function lesSpots(all){const m=mtr(),q=LES[A.les];return[...all.filter(z=>q.p.test(z.label)).map(z=>({...z,act:async()=>{await(q.key?setKey(q.key):z.act());if(A.les==null||!q.ok(mtr()))return;if(++A.les>=LES.length)await lesEnd(1)}})),btn(8,334,304,'PUT THE NOTE BACK',()=>lesEnd(0),'Put the note back',26)]}
function lesDraw(){const q=LES[A.les],h=q.t.length*14+30,r=lcdNow(); // the reading, the dial and the key stay in sight even when they are not the thing to tap
  const row=(y,h,t,c)=>{box(C.ink,236,y,80,h);T(t,276-t.length*4,y+h/2-7,c)};
  if(!q.p.test('Write it down'))row(184,28,r,LCDT);if(!q.p.test('Meter dial'))row(216,22,DIAL[S.m.d],C.dim);if(!q.p.test('Turn the key'))row(264,22,'KEY: '+(S.m.key==='crank'?'...':S.m.key.toUpperCase()),C.dim);
  R(C.paper,6,70,308,h,{w:1});box('#c9b46a',140,64,40,10);q.t.forEach((t,i)=>T(t,14,78+i*14,C.paperInk));T(q.d,14,82+q.t.length*14,C.red)}
function toolSpots(v){
  if(lesson())return lesSpots(meterSpots(v));
  if(S.tool==='meter')return[...meterSpots(v),...(S.night==='n1'&&v==='engine'?[btn(236,156,80,S.lesDone?'NOTE':'>NOTE<',()=>{A.les=0;Object.assign(mtr(),{d:0,red:null,blk:null,next:'red',key:'off'});A.held=null;amb({hum:.03});sfx.paper()},'Read the note on the meter')]:[])];
  return otherSpots(v)}
function meterSpots(v){const m=mtr(),x=panelX(v),w=80;
    return[...Object.keys(PT).filter(k=>v in PT[k][2]).map(k=>({...ptBox(k,v),label:PT[k][0],act:async()=>{if(m[m.next==='red'?'blk':'red']===k)m[m.next==='red'?'blk':'red']=null;m[m.next]=k;m.next=m.next==='red'?'blk':'red';A.held=null;sfx.tick();await popCheck();await minute()}})),
      btn(x,184,w,lcdNow(),()=>{const r=lcdNow();if(r==='----'||ghost())return;note(PT[m.red][1]+' TO '+PT[m.blk][1]+', '+String(A.held&&now<A.heldT?A.heldK:m.key).toUpperCase()+': '+r+(m.d===1?' AC':''));sfx.paper()},'Write it down',28),
      btn(x,216,w,DIAL[m.d],async()=>{m.d=(m.d+1)%4;A.held=null;sfx.tick();await popCheck()},'Meter dial: '+DIAL[m.d]),
      btn(x,240,w,m.next==='red'?'RED NEXT':'BLK NEXT',()=>{m.next=m.next==='red'?'blk':'red';sfx.tick()},'Swap leads'),
      btn(x,264,w,'KEY: '+(m.key==='crank'?'...':m.key.toUpperCase()),()=>setKey(m.key==='off'?'on':m.key==='run'?'off':'run'),'Turn the key'),
      btn(x,288,w,'CRANK IT',()=>setKey('crank'),'Crank it'),btn(x,312,w,'WIGGLE',async()=>{A.wig=now;sfx.tick();await minute()},'Wiggle the wires',20)]}
function otherSpots(v){
  const P=S.tool==='ear'?EAR:GUNP;return Object.keys(P).filter(k=>P[k].v===v).map(k=>{const p=P[k],q=p.at?{x:p.at[0]-17,y:p.at[1]-15,w:34,h:30}:(()=>{const z=BAY.spot(p.a,flat(p.a),v);return{x:Math.round(z.x+z.w/2-17),y:Math.round(z.y+z.h/2-15),w:34,h:30}})();
    return{...q,label:p.n,act:async()=>{
      if(S.tool==='gun'){A.gunv=p.f(ailing);A.gunp=p.n;sfx.beep();note(p.n.toUpperCase()+': '+A.gunv+' F');return minute()}
      if(!p.quiet&&mtr().key!=='run'){if(!S.charged){sfx.tick();await say(null,'(It has to be running. It only clicks.)');return}await setKey('run')}
      const o=p.f(ailing);A.ear={o,n:p.n,t:now};o.s();await say(null,o.t);return minute()}}});
}
const whine=(f,n=5)=>{for(let i=0;i<n;i++)tone(f+(i%2)*f*.12,.7,{to:f*1.08,type:'sawtooth',f:f*2,q:5,v:.09,at:i*.5,atk:.1})},purr=f=>tone(f,2.6,{type:'triangle',v:.12,atk:.2}),
  ticks=(n,d,odd=0)=>{for(let i=0;i<n;i++)hiss(.02,{f:3000,q:5,v:.2,at:i*d+(odd&&i%3===2?d*.4:0)})},blow=()=>hiss(2.6,{f:4200,q:.8,v:.2,atk:.2});
// w: the line on the little screen: speed, height, roughness
const once=k=>S['o'+k]?0:(S['o'+k]=1);
const EAR={mail:{n:'Mail trays',v:'cab',at:[62,206],quiet:1,f:()=>S.night==='n5'?{s:()=>hiss(.5,{f:2600,q:.8,v:.12}),t:'(Paper. It stops when you lean in.)',w:[2,.1,.3]}:{s:()=>hiss(1.4,{f:2600,q:.8,v:.05,atk:.4}),t:'(Paper, settling.)',w:[2,.1,.15]}},
  alt:{n:'Alternator',v:'engine',at:[96,290],f:h=>h('diode')?{s:()=>whine(520),t:'(It whines. It drops when the lights go on.)',w:[14,.8,.1]}:{s:()=>purr(148),t:'(It hums.)',w:[7,.35,.05]}},
  inj:{n:'Injector',v:'engine',at:[134,152],f:h=>({s:()=>ticks(16,.16),t:h('inj')?'(It ticks. Even. Something is wet under it.)':'(It ticks. Even.)',w:[9,.6,.02,1]})},
  base:{n:'Throttle base',v:'engine',at:[134,108],f:h=>h('vac')?{s:blow,t:'(It hisses. Toward the back.)',w:[30,.6,.9]}:{s:()=>purr(70),t:'(Air going in where it should.)',w:[5,.25,.2]}},
  cover:{n:'Valve cover',v:'engine',at:[200,150],f:()=>S.night==='n5'&&once('knock')?{s:()=>{for(const a of[0,.4,.8])tone(70,.12,{to:48,v:.5,at:a})},t:'(Knocking. It stops when you do.)',w:[2,1,.02,1]}:{s:()=>ticks(22,.12),t:'(Ticking. All of them do that.)',w:[12,.4,.1,1]}},
  exh:{n:'Exhaust',v:'engine',at:[230,185],f:h=>({s:()=>ticks(12,.2,h('egr')||h('mod')?1:0),t:h('egr')?'(It chuffs. It loses one now and then.)':'(It chuffs. Even.)',w:[6,.7,h('egr')?.6:.05]})},
  pump:{n:'Fuel tank',v:'under',a:'utank',f:h=>S.night==='n4'&&once('hum')?{s:()=>{purr(112);tone(113.5,2.6,{v:.08,atk:.6})},t:'(It hums. Somebody else is humming.)',w:[7,.4,.05]}:h('pwire')?{s:()=>purr(74),t:'(It runs. Slow.)',w:[3,.4,.1]}:{s:()=>purr(112),t:'(It hums. Steady.)',w:[7,.4,.03]}}};
// the seat is only ever warm the first time. The new driver is the same temperature as the garage.
const GUNP={seat:{n:"Driver's seat",v:'cab',at:[112,300],f:()=>(S.night==='n3'||S.night==='n5')&&!seen('seat'+S.night)?(did('seat'+S.night),98.6):61},
  hous:{n:'Coolant housing',v:'engine',at:[152,248],f:()=>196},hose:{n:'Radiator hose',v:'engine',at:[214,292],f:()=>188},bat:{n:'Battery',v:'engine',at:[48,190],f:h=>h('bat')&&S.charged?104:71},alt:{n:'Alternator',v:'engine',at:[96,290],f:h=>h('diode')?231:148},
  dist:{n:'Distributor',v:'engine',at:[108,228],f:h=>isHot()?h('mod')?219:151:88},exh:{n:'Exhaust',v:'engine',at:[230,185],f:()=>isHot()?544:192},pump:{n:'Pump plug',v:'under',a:'utank',f:h=>h('pwire')?173:74},filt:{n:'Fuel filter',v:'under',a:'ufilter',f:()=>70},
  fuse:{n:'Fuse panel',v:'cab',a:'fuse',f:()=>68},key:{n:'Ignition switch',v:'cab',a:'key',f:h=>h('ign')?142:72}};
const lcdBox=(x,y,w,t,top)=>{box(C.ink,x-3,y-3,w+6,top?48:34);R(C.yellowD,x,y,w,top?42:28,{w:1});box(LCD,x+4,y+4,w-8,20);T(t,x+w-8-t.length*8,y+8,LCDT);if(top)T(top,x+5,y+27,C.ink)};
const lead=(c,x0,y0,x1,y1)=>{const p=[];for(let i=0;i<=10;i++){const t=i/10;p.push(x0+(x1-x0)*t,y0+(y1-y0)*t+Math.sin(t*Math.PI)*34)}L(C.ink,p,6,0);L(c,p,3,0);box(C.ink,x1-4,y1-4,8,8);box(c,x1-3,y1-3,6,6)};
function toolOver(v){
  if(busy&&A.fade>.5||!expert())return;
  if(S.tool==='meter'){const m=mtr(),x=panelX(v);for(const[k,c]of[['blk',C.dark2],['red',C.red]])if(m[k]&&v in PT[m[k]][2]){const q=ptBox(m[k],v);lead(c,x+(k==='red'?52:28),184,q.x+14,q.y+13)}
    box(C.ink,2,28,206,38);T('RED '+(m.red?PT[m.red][0]:'----'),8,32,C.red);T('BLK '+(m.blk?PT[m.blk][0]:'----'),8,48,C.steelL);R(C.yellowD,x-3,181,86,154,{w:2});if(lesson()&&v==='engine')lesDraw()}
  if(S.tool==='gun'&&A.gunv)lcdBox(8,32,96,A.gunv+' F');
  if(S.tool==='ear'&&A.ear&&now-A.ear.t<9){const o=A.ear.o.w;box(C.ink,6,28,120,36);for(let i=0;i<116;i++){const t=now*3+i/18,s=o[3]?(Math.sin(t*o[0]*.7)>.86?1:.06):Math.sin(t*o[0]*.6);box(LCDT,8+i,46-(s*o[1]+(h1(Math.floor(t*30))-.5)*o[2])*14,1,2)}}
}
for(const v of['engine','under','cab']){const o=VIEWS[v],s=o.spots,en=o.enter;
  o.spots=()=>{if(!expert())return s();if(!S.tool||S.night==='n2')return[...s(),...toolBar()];if(v==='engine'&&lesson())return toolSpots(v);return[...toolSpots(v),...toolBar(),...s().filter(q=>q.bar)]};
  o.enter=()=>{en();if(S.fuse){S.fuse=0}A.held=null;if(expert()&&S.m&&S.m.key==='run')amb({hum:.03,motor:.09})};o.over=()=>toolOver(v)}

// the spray can: watch the idle
const SPR={back:['Back edge',[-1,3.0,-1.3]],left:['Left edge',[-2.0,3.0,-.2]],right:['Right edge',[.0,3.0,-.2]],front:['Front edge',[-1,3.0,1.0]]};
{const o=VIEWS.throttle,s=o.spots;o.spots=()=>!expert()?s():[...s(),...Object.keys(SPR).map((k,i)=>({...BAY.spot('spr_'+k,{x:[146,96,196,146][i],y:[90,140,140,196][i],w:34,h:30},'throttle'),label:'Spray '+SPR[k][0].toLowerCase(),act:async()=>{
    if(!S.charged)return void await say(null,'(It has to be running. It only clicks.)');if(mtr().key!=='run')await setKey('run');sfx.hissy();const hit=k==='back'&&ailing('vac');A.sprT=now;A.spr=hit?1:0;if(hit)tone(60,1.6,{to:92,type:'sawtooth',f:240,v:.3,at:.4});note('SPRAYED '+SPR[k][0].toUpperCase()+': '+(hit?'IDLE UP 190':'NO CHANGE'));await wait(1.8,true);await minute()}}))];
  o.over=()=>{if(expert()&&A.sprT&&now-A.sprT<9){const t=now-A.sprT,b=ailing('vac')?870:750;lcdBox(206,30,104,Math.round(b+(A.spr&&t>.4&&t<3?190:0)+wob1(0,2)*8)+' RPM')}}}

// the fuse panel: one at a time, with the meter still hooked up in the engine
const FUSES=['HAZARD','WIPERS','ENGINE','GAUGES','HEATER','CARGO LAMP','FAN','LIGHTS'];
{const o=VIEWS.fuse,s=o.spots;o.spots=()=>!expert()?s():[...s().filter(q=>q.bar),...FUSES.map((n,i)=>btn(8+(i%2)*154,238+Math.floor(i/2)*28,150,(i+1)+' '+(S.fuse===i+1?'- OUT -':n),async()=>{S.fuse=S.fuse===i+1?0:i+1;sfx.tick();if(S.fuse===3&&S.m&&S.m.key==='run')S.m.key='on';await minute()},'Fuse '+(i+1)+', '+n.toLowerCase(),25))];
  o.over=()=>{if(!expert())return;const m=mtr();if(m.red&&m.blk)lcdBox(206,30,104,lcdNow(),DIAL[m.d]);else{box(C.ink,120,28,196,20);T('NO METER HOOKED UP',140,32,C.dim)}}}
// the alternator plug
{const o=VIEWS.alternator,s=o.spots;o.spots=()=>{const r=s();if(!expert())return r;const n=r.filter(q=>q.key).length;return[...r,row(n+1,356-30*(n+1),S.altOff?'PLUG IT BACK IN':'UNPLUG IT',async()=>{S.altOff=!S.altOff;sfx.tick();await minute()})]};
  o.over=()=>{if(expert()&&S.m&&S.m.red&&S.m.blk)lcdBox(206,30,104,lcdNow(),DIAL[S.m.d])}}

// night two: all four corners, from above
const CRN={lf:['Left front',[62,96]],rf:['Right front',[258,96]],lr:['Left rear',[62,262]],rr:['Right rear',[258,262]]};
const crnT=k=>{if(fresh())return 64;const h=ailing;return{lf:142,rf:h('hose')?388:h('hub')?214:145,lr:128,rr:h('cable')?412:131}[k]};
const crnS=k=>{const h=ailing;if(k==='rf'&&h('hub'))return{t:'(It rumbles. It rocks in your hands.)',s:()=>{for(let i=0;i<9;i++)tone(48+i%3*9,.3,{type:'sawtooth',f:160,v:.3,at:i*.22})},turns:4};
  if(k==='rf'&&h('hose'))return{t:'(Half a turn. It stops by itself.)',s:()=>hiss(.7,{f:700,q:2,v:.2}),turns:.5};if(k==='rr'&&h('cable'))return{t:'(It does not turn.)',s:()=>sfx.creak(),turns:0};if(k==='rr'&&h('shoe'))return{t:'(It turns. It sticks in one place.)',s:()=>hiss(.9,{f:500,q:2,v:.2}),turns:2};
  return{t:'(It spins. It is quiet.)',s:()=>hiss(1.6,{f:260,q:1,v:.1}),turns:6}};
VIEWS.corners={title:'All four wheels',enter(){A.crn=A.crn||{};S.walks=(S.walks||0)+1;if(S.walks>1&&!seen('wheel')){did('wheel');A.crnR='lr';A.crnT0=now+1.2;A.crnN=9}amb({hum:.03})},
  spots:()=>[...Object.keys(CRN).map(k=>({x:CRN[k][1][0]-30,y:CRN[k][1][1]-36,w:60,h:72,label:CRN[k][0]+(S.spinT?': spin it':': heat gun'),act:async()=>{
      if(S.spinT){const o=crnS(k);A.crnR=k;A.crnT0=now;A.crnN=o.turns;o.s();note(k.toUpperCase()+' WHEEL: '+(o.turns>5?'SPINS, QUIET':o.turns===4?'ROUGH, LOOSE':o.turns===0?'WILL NOT TURN':o.turns<1?'DRAGS':'STICKS'));await wait(1.4,true);await say(null,o.t);return minute(3)}
      const f=crnT(k);A.crn[k]=f;sfx.beep();note(k.toUpperCase()+' BRAKE: '+f+' F');return minute()}})),
    btn(8,334,150,S.spinT?'HEAT GUN':'>HEAT GUN<',()=>{S.spinT=0;sfx.tick()},'Heat gun',26),btn(162,334,150,S.spinT?'>SPIN IT<':'SPIN IT',()=>{S.spinT=1;sfx.tick()},'Spin it by hand',26),backTo('bay'),...paper()],
  draw(){clear(C.steelD);for(let i=0;i<10;i++)L(C.dark2,[0,i*40,W,i*40],1);R(C.white,96,34,128,292);R(C.dark,108,66,104,40);R(C.whiteD,104,116,112,196);for(let i=0;i<5;i++)L(C.whiteS,[106,136+i*38,214,136+i*38],1);T('FRONT',140,44,C.dark);T(N().truck,136,196,C.dark);
    for(const k in CRN){const[x,y]=CRN[k][1];R(C.black,x-16,y-34,32,68);const turn=A.crnR===k&&A.crnN&&now>A.crnT0?Math.max(0,1-(now-A.crnT0)/(A.crnN*.5))*A.crnN*20*(now-A.crnT0):0;for(let i=0;i<5;i++)box(C.steelD,x-14,y-32+((i*14+turn)%64),28,2);const f=A.crn&&A.crn[k];if(f)T(f+' F',x-22,y+38,f>250?C.red:f>100?C.amber:C.text)}}};

BAY.init();

// ---------------------------------------------------------------- 7 script
const WHO={S:'SUPERVISOR',M:'MECHANIC',D:'DRIVER'};
const lines=async a=>{for(const[w,t]of a)await say(WHO[w]||null,t)};
const choice=()=>new Promise(r=>resolveEnd=r);
const cut=async(v,o,a={})=>{await tween('fade',1,o||.4);view=VIEWS[v];amb(a);for(let i=0;i<40&&!BAY.ready(v);i++)await wait(.05);await tween('fade',0,o||.4)};
async function record(){A.sheet=0;await cut('sheet',.4,{hum:.03});for(let i=1;i<=9;i++){A.sheet=i;sfx.tick();await wait(.35,true)}await wait(.4,true);A.sheet=10;sfx.stamp();
  announce('Shift record. Cause: '+(S.fixed?S.faults.map(k=>P_(expert()?partFor(k):k).n).join(' and '):'not found')+'. Addressed: '+(S.fixed?'yes':'no')+'.');await wait(8,true)}

async function shift(id,back){
  const old=G.rec[id],snap=G.snap&&G.snap.night===id&&!!G.snap.back===!!back?G.snap:null;resetShift(id,back);const n=N(),pool=real()?n.faults:n.easy;
  S.fault=back?old.fault:pool.includes(TEST.f)?TEST.f:pool[Math.floor(Math.random()*pool.length)];S.duds=real()&&(id==='n1'||Math.random()<.5)?1:0;if(TEST.f)S.duds=real()?1:0;
  if(expert()){const c=n.cases,i=back?old.case:TEST.f in c?+TEST.f:Math.floor(Math.random()*c.length);S.case=i;S.faults=[...c[i]];S.cured=back?[...(old.cured||[])]:[];S.fault=S.faults[0];S.duds=0;S.charged=id!=='n3'}
  else S.faults=[S.fault];
  if(snap){Object.assign(S,snap);busy++;await tween('fade',1,.01);busy--;await go('bay')} // back to where you were standing
  else{
  G.step=back?'back':id;G.snap=null;saveRun();
  busy++;view=VIEWS.card;amb({});await tween('fade',0,.5);sfx.clunk();await wait(2.2,true);await cut('punch',.4,{hum:.06});busy--;
  await choice();busy++;
  await cut('office',.35,{hum:.05});
  await lines(back?[['S','That one came back.'],['M','Which one.'],['S','The one you said was finished.'],['S','Nobody drove it in.']]:n.intro);
  sfx.paper();A.from='bay';await cut('order',.25,{hum:.05});await wait(5,true);busy--;
  S.on=1;await go('bay')}
  await choice();busy++;S.on=0;
  G.rec[id]={fixed:S.fixed,filed:S.filed,truck:n.truck,fault:S.fault,case:S.case,cured:S.cured,used:(old?old.used:0)+S.used.length};
  await record();
  if(id==='n5'){busy--;return}
  S.post=back?-1:2;S.hood=false;S.open={};await cut('choice',.4,{});await wait(.8,true);
  if(back)await lines(S.fixed?[['S','Okay.'],['S',"It'll stay gone this time."]]:[['S',"It's still here."],['S','Leave it with the others.']]);
  else await lines([...(S.fixed?n.end.ok:n.end.no),...n.bye]);
  A.punch=0;A.card=0;S.over=1;await cut('punch',.4,{hum:.05});busy--;
  await choice();busy++;await wait(.8,true);await lines(back?[['S',"That's close enough."]]:n.clk);await tween('fade',1,.5);busy--;
}

async function finale(){
  busy++;S.min=358;S.post=-1;S.hood=false;S.open={};A.choose=0;await cut('choice',.4,{hum:.03,wind:.05});await wait(.8,true);
  await lines([['S',"That's all of them."],['S','That truck goes out at six.'],['M','Where is the driver?'],['S',"There isn't one on the list."],['S',"There's also another work order."]]);
  A.choose=1;busy--;const c=await choice();busy++;const r=G.rec.n5;let end;
  if(c==='stay'){end='stay';
    await lines([['S','Good.']]);sfx.paper();S.finalOrder=1;await cut('order',.4,{hum:.05});await wait(6,true);
    await cut('office',.4,{hum:.05});await lines([['M',"There's nobody in here at night."],['S','Did you look?'],['M','I was here.'],['S',"I'll put could not duplicate."]]);
    S.over=0;A.card=0;A.punch=1;await cut('punch',.5,{hum:.06});await wait(3.5,true);
  }else{
    const ok=r.fixed&&r.filed===r.truck,k=ORDER.filter(q=>q!=='n5'&&!G.rec[q].fixed).length;
    A.dawn=0;A.roll=0;A.odo=ok?31.4:Math.max(1,+odometer());A.cel=0;A.behind=0;A.dim=0;sfx.door();await cut('drive',.6,{motor:.12,road:.1});
    tween('roll',ok?74:14,ok?40:11);tween('odo',ok?0:A.odo-1.2,ok?26:11);await wait(1.5,true);await say(null,'(The gate is open.)');
    if(ok){end='out';await say('MECHANIC','Huh.');tween('dawn',1,16);await wait(3,true);
      if(k){A.behind=k;sfx.starter();await say(null,'(Behind you, '+['','one truck starts','two trucks start','three trucks start','four trucks start'][k]+'.)')}else await say(null,'(There is nobody behind you.)');
      await wait(4,true);await say(null,'(You deliver the mail.)');A.odo=0;for(let i=tweens.length;i--;)if(tweens[i].k==='odo')tweens.splice(i,1);await say(null,'(The odometer gets to zero. It stays there.)');await wait(2.5,true);A.cel=1;sfx.beep();await wait(1.6,true);await say('MECHANIC','I smell gasoline.');await wait(1.2,true);
    }else{end='die';await wait(2,true);
      if(r.fixed)await say(null,r.filed?'(The paperwork says you fixed the other one.)':'(Nobody signed for this one.)');
      amb({wind:.12});sfx.clunk();for(let i=tweens.length;i--;)if(tweens[i].k==='roll'||tweens[i].k==='odo')tweens.splice(i,1);await say(null,'(It dies.)');await tween('dim',.75,1.5);await wait(1.2,true);
      A.mech=0;A.sigh=0;A.ask=null;await cut('shoulder',.6,{wind:.14,motor:.04});await wait(2,true);sfx.door();await wait(1.2,true);A.mech=1;sfx.step();await wait(1,true);
      const q=async(t,a)=>{await say('MECHANIC',t);A.ask=a;busy--;const x=await choice();busy++;A.ask=null;await say('DRIVER',x)};
      await q('When does it die?',["When I'm driving.",'When it gets warm.',"I don't know anything about it."]);
      await q('Who worked on it last?',['You did.']);
      await q('Did it make it through the gate?',['Which gate?','I thought this was through it.']);
      A.sigh=1;sfx.sigh();await wait(3.6,true);A.sigh=0;await say('MECHANIC',"I'll write it up.");await say(null,'(They hand you a work order. It is already signed.)');
    }
  }
  addEnd(end);clearRun();A.end=end;A.sheet=0;await cut('end',.8,{wind:.05});for(let i=1;i<=7;i++){A.sheet=i;(i<7?sfx.tick:sfx.stamp)();await wait(.5,true)}
  busy--;announce(ENDS[end].join('. '));await choice();await tween('fade',1,.5);
}

// saved progress: this browser only
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const MODES={easy:'EASY: SAYS WHAT IT MEANS',real:'REALISTIC: READ THE MANUAL',expert:'EXPERT: YOU WORK HERE'};
const loadRun=m=>{const r=store.get('dlo.run.'+m);return r&&r.rec&&r.mode===m&&(r.step==='back'||NIGHTS[r.step])?r:null},saveRun=()=>store.set('dlo.run.'+G.mode,G),clearRun=()=>store.set('dlo.run.'+G.mode,null);
{const o=store.get('dlo.run');if(o&&MODES[o.mode]&&!store.get('dlo.run.'+o.mode))store.set('dlo.run.'+o.mode,o);if(o)store.set('dlo.run',null)} // from when there was only one save
// The shift itself is saved every few seconds while the player has control, and when the page is put away.
const saveShift=()=>{if(!S.on||S.ending||busy||D||K||!view)return;G.snap=JSON.parse(JSON.stringify(S));if(G.snap.m)G.snap.m.key='off';G.snap.fuse=0;saveRun()};
setInterval(saveShift,3000);addEventListener('pagehide',saveShift);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveShift()});
const saveName=r=>'CONTINUE: '+(r.step==='back'?'COMEBACK':'NIGHT '+r.step[1])+', '+clock(r.snap?r.snap.min:120);
const loadEnds=()=>store.get('dlo.ends')||[],addEnd=e=>{const a=loadEnds();if(!a.includes(e))store.set('dlo.ends',[...a,e])};
const newRun=mode=>{G={mode,step:'n1',rec:{}}};
// For testing: #real,n3,alt in the address starts that night with that fault. #expert,n3,1 starts it with case 1.
const TEST={};{const[m,n,f]=location.hash.slice(1).split(',');if(NIGHTS[n])Object.assign(TEST,{m,n,f})}
async function game(){
  for(;;){
    D=K=null;sel=-1;resetShift('n1');view=VIEWS.title;amb({wind:.12,hum:.02});await tween('fade',0,.6);
    await choice();busy++;await tween('fade',1,.3);busy--;
    if(TEST.n){G.mode=['real','expert'].includes(TEST.m)?TEST.m:'easy';G.step=TEST.n;for(const k of ORDER)if(k<TEST.n&&!G.rec[k])G.rec[k]={fixed:k!=='n2',truck:NIGHTS[k].truck,fault:NIGHTS[k].easy[0],case:0,cured:[],used:1}}
    const from=G.step;
    for(const id of ORDER.slice(0,4))if(from!=='back'&&id>=from)await shift(id);
    const b=ORDER.slice(0,4).find(k=>!G.rec[k].fixed);
    if(from!=='n5'&&b)await shift(b,true);
    await shift('n5');await finale();TEST.n=TEST.f=null;
  }
}
