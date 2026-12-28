"""One page per night, for testing a single truck: python3 source/cases.py OUTDIR
Pick a difficulty and a cause, start in the garage, finish on the shift record, back to the menu."""
import re, sys, pathlib
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
src = (pathlib.Path(__file__).parent.parent / 'nights.html').read_text()

def swap(s, old, new):
    assert s.count(old) == 1, (s.count(old), old[:70])
    return s.replace(old, new)

def between(s, a, b, new):
    assert s.count(a) == 1, a
    i = s.index(a); j = s.index(b, i + len(a))
    return s[:i] + new + s[j:]

for n, title, word in (('n1', 'Smells gasoline', 'fuel'), ('n2', 'Brakes are grinding', 'brakes'), ('n3', 'Dead battery', 'battery'),
                       ('n4', "Starts but won't run", 'engine'), ('n5', 'Keeps dying', 'ignition')):
    s = src
    s = swap(s, '<title>DEAD LETTER OFFICE</title>', f'<title>Truck {n[1]}: {title}</title>')
    s = re.sub(r'<meta name="claude:search" content="[^"]*">', f'<meta name="claude:search" content="Dead Letter Office, one truck on its own for testing. {title}. Pick the difficulty and the cause and start in the garage.">', s, count=1)
    s = swap(s, "const store={get(k){try{return JSON.parse(localStorage.getItem(k))", f"const ONLY='{n}',store={{get(k){{k=ONLY+k;try{{return JSON.parse(localStorage.getItem(k))")
    s = swap(s, "set(k,v){try{localStorage", "set(k,v){k=ONLY+k;try{localStorage")
    # the menu: difficulty, then cause
    s = between(s, "spots(){const r=[],sv=A.pick&&loadRun(A.pick)", "return r.map((q,i)=>row(", """spots(){const r=[],sv=A.pick&&!A.sure&&loadRun(A.pick),go=f=>{newRun(A.pick);TEST.f=f;resolveEnd('go')},back=['BACK',()=>{A.pick=null;A.sure=0}];
      if(sv)r.push(['CONTINUE, '+clock(sv.snap?sv.snap.min:120),()=>{G=sv;resolveEnd('go')}],['START OVER',()=>{A.sure=1}],back);
      else if(A.pick){const x=A.pick==='expert',n=(x?XN:NIGHTS)[ONLY];r.push(['SURPRISE ME',()=>go(null)]);
        if(x)n.cases.forEach((c,i)=>r.push([c.map(k=>n.parts[partFor(k)].n).join(', '),()=>go(String(i))]));
        else for(const k of A.pick==='real'?n.faults:n.easy)r.push([n.parts[k].n,()=>go(k)]);r.push(back)}
      else for(const m in MODES)r.push([MODES[m],()=>{A.pick=m;A.sure=0;sfx.tick()}]);
      """)
    s = swap(s, "TC(e.length?'ENDINGS: '+e.length+' OF 3':'FIVE NIGHTS',160,122,C.dim)", "TC(NIGHTS[ONLY].title,160,122,C.dim)")
    # straight to the truck, and home after the record
    s = between(s, "busy++;view=VIEWS.card;amb({});", "S.on=1;await go('bay')}", "busy++;await tween('fade',1,.01);busy--;\n  ")
    s = between(s, "  if(id==='n5'){busy--;return}", "}\n\nasync function finale()", "  await tween('fade',1,.4);busy--;\n")
    s = swap(s, "await tween('fade',0,.6);\n    await choice();", "const picked=choice();await tween('fade',0,.6);await picked;")
    s = between(s, "    if(TEST.n){G.mode=", "  }\n}\n\n// ----", "    G.step=ONLY;for(const k of ORDER)if(k<ONLY&&!G.rec[k])G.rec[k]={fixed:true,truck:NIGHTS[k].truck,fault:NIGHTS[k].easy[0],case:0,cured:[],used:1};\n    await shift(ONLY);clearRun();TEST.f=null;\n")
    (out / f'{n}.html').write_text(s)
