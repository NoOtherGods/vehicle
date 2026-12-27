# Joins the engine (from garage.html), the 3D scenes (bay.js) and the game (game.js) into nights.html.
# Also writes source/tests/lite.html, a faster copy for the tests. Run: python3 source/build.py
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
g=open('../garage.html').read()
def r(a,b,n=1):
    global g
    assert g.count(a)==n,(g.count(a),a[:80]); g=g.replace(a,b)
r('<title>SMELLS GASOLINE</title>','<title>DEAD LETTER OFFICE</title>')
i=g.index('<meta name="claude:search"');j=g.index('\n',i);g=g[:i]+'<meta name="claude:search" content="Dead Letter Office. A creepy, deadpan mechanic game. Five nights, five real mail truck complaints, three endings, easy, realistic and expert modes. Drawn and lit in code, played by touch, mouse or keyboard.">'+g[j:]
r('aria-label="Smells Gasoline, a Dead Letter Office demo.','aria-label="Dead Letter Office.')
i=g.index('/* ====');j=g.index('// ---------------------------------------------------------------- 1 screen')
g=g[:i]+'''/* =====================================================================
   DEAD LETTER OFFICE
   Five nights in a mail truck garage. One file. Everything is drawn, lit
   and heard from code. The trucks are 1988 Grumman LLVs.
   Keys: arrows choose, Enter acts, Esc back, 1-5 pick a row, M mute.
   Testing: #easy,n3,sw or #real,n5,ign starts that night with that fault. #expert,n3,1: case 1.
   ===================================================================== */

'''+g[j:]
i=g.index('let S,A; ');j=g.index('const waits=[],tweens=[];')
g=g[:i]+'''let S,A,G={mode:'easy',step:'n1',rec:{}}; // S: this shift. A: loose animation values. G: the whole run, saved between nights.
function resetShift(id,back=false){
  S={night:id,back,min:120,log:[],used:[],asked:{},done:{},open:{},stock:{},hand:null,fault:null,fixed:false,duds:0,badOnes:0,faults:[],cured:[],wasted:0,
    running:!NIGHTS[id].off,verified:false,scanned:false,hood:false,swap:false,post:back?-1:NIGHTS[id].posts[0],visits:0,unders:0,away:false,ending:null,filed:null,hotAt:-999,warmAt:-999};
  {const p=(G.mode==='expert'?XN:NIGHTS)[id].parts;for(const k in p)S.stock[k]=p[k].k}
  A={fade:1,card:0,punch:0,psi:0,lcd:'',sheet:0,page:0,spend:0,test:null,tid:null,from:'bay'};
}
'''+g[j:]
r("await tween('fade',0,.22);\n  announce(view.title+'. '","await tween('fade',0,.22);\n  announce(view.title+'. '")
# drivers
i=g.index("  }else{\n    P(C.hair,[-31,-62");j=g.index("  const b=-38;")
g=g[:i]+'''  }else{ // o.v: which of the drivers
    const v5=o.v||1,hr=[0,C.hair,C.steelL,C.ink,C.brownD,C.hair][v5],low=v5===4?7:0;
    if(v5===3){P(hr,[-34,-62,-25,-62,-27,6,-40,8]);P(hr,[34,-62,25,-62,27,6,40,8])}
    P(hr,[-31,-62,-26,-62,-28,-40,-32,-40],{w:1});P(hr,[31,-62,26,-62,28,-40,32,-40],{w:1});
    P(C.uniD,[-32,-62+low,-30,-84,-14,-94,16,-94,31,-84,33,-62+low]);P(C.blueD,[-38,-60+low,-30,-68+low,30,-68+low,38,-60+low,28,-55+low,-28,-55+low]);
    R(C.white,-9,-86+low,18,12,{w:1});
    if(v5===2)P(hr,[-15,-13,0,-18,15,-13,11,-9,0,-12,-11,-9],{w:1});
  }
'''+g[j:]
r("L(C.hair,[s*13-7,b-13,s*13+7,b-13],2);","L(o.v===2?C.steelL:C.hair,o.v===3?[s*4,b-8,s*20,b-13]:o.v===4?[s*6,b-15,s*20,b-10]:[s*13-7,b-13,s*13+7,b-13],2);")
r("if(talk)E(C.black,0,-8,7,4);else L(C.ink,[-8,-8,0,-7,8,-8],2);","if(talk)E(C.black,0,-6,7,4);else L(C.ink,o.v===2?[-11,-9,-5,-5,5,-5,11,-9]:o.v===3?[-8,-5,0,-7,8,-5]:[-8,-8,0,-7,8,-8],2);")
r("  R(C.dark,-88,-34,26,34);R(C.dark,62,-34,26,34);","  if(!o.noL)R(C.dark,-88,-34,26,34);if(!o.noR)R(C.dark,62,-34,26,34);")
r("sk=m?C.skin2:C.skin,ss=m?C.skin2S:C.skinS","dk=!m&&!v&&(o.v===3||o.v===5),sk=m||dk?C.skin2:C.skin,ss=m||dk?C.skin2S:C.skinS")
# the manual opens at the notes in easy, and at page one in realistic
r("act:()=>{A.from=here();return go('manual',false)}","act:()=>{A.from=here();A.page=real()?1:0;return go('manual',false)}")
i=g.index('// ---------------------------------------------------------------- 6a');j=g.index('// ---------------------------------------------------------------- loop')
b=open('bay.js').read()
g=g[:i]+'@@G1'+g[j:]
gm=open('game.js').read();k=gm.index('BAY.init();')
g=g.replace('@@G1',gm[:k]+b+gm[k:]+'\n')
r("  const real=view&&BAY.has(here());\n  if(real){","  const in3d=view&&BAY.has(here());\n  if(in3d){")
r("if(here()==='bay'&&!busy)BAY.warm()","if(here()==='bay'&&!busy){const a=N().areas.map(k=>k==='cab'&&N().face&&!S.faced&&!S.back?'face':k);const w=a.find(k=>BAY.progress(k)<1&&(k!=='engine'||S.night));if(w)BAY.warm(w)}")
r("if(!/order|manual|sheet|close|scan/.test","if(!/order|manual|sheet|close|scan|card|end/.test")
r("if(A.spend)TC(A.spend+' MINUTES'","if(view&&view.over&&!A.spend)view.over();tickTools();if(A.spend)TC(A.spend+' MINUTES'")
r("reset();game();","resetShift('n1');game();")
r("get state(){return JSON.parse(JSON.stringify(S))}","get state(){return JSON.parse(JSON.stringify(S))},get run(){return JSON.parse(JSON.stringify(G))}")
open('../nights.html','w').write(g)
i=g.index('<script>')+8;open('tests/out.js','w').write(g[i:g.rindex('</script>')])
open('tests/lite.html','w').write(g.replace('JIT=8,PER=14','JIT=1,PER=14').replace('SH=1024','SH=256'))
