// ---------------------------------------------------------------- 6c the engine bay, for real
// Everything under the hood is a 3D model built below and lit with WebGL2.
// A still view is refined over about a hundred passes, each with its own light
// direction and shadow map, which gives soft shadows and real contact shading.
// The flashlight is live. If WebGL2 is missing, the drawn version is used.
const BAY=(()=>{
  const cg=document.getElementById('g');let gl=null,ok=false;
  // ---- vectors and matrices (column major)
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
  const mm=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
  const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
  const look=(e,t,up=[0,1,0])=>{const z=norm(sub(e,t)),x=norm(cross(up,z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]};
  const persp=(fx,asp,n,f,sx=0,sy=0)=>{const a=1/Math.tan(fx/2);return[a,0,0,0,0,a*asp,0,0,-sx,-sy,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]};
  const ortho=(r,n,f)=>[1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1];
  const inv=m=>{const o=[],a=m;const s=[];for(let i=0;i<4;i++){s[i]=[a[i],a[4+i],a[8+i],a[12+i],...[0,1,2,3].map(j=>+(i===j))]}
    for(let i=0;i<4;i++){let p=i;for(let r=i;r<4;r++)if(Math.abs(s[r][i])>Math.abs(s[p][i]))p=r;[s[i],s[p]]=[s[p],s[i]];const d=s[i][i];for(let c=0;c<8;c++)s[i][c]/=d;
      for(let r=0;r<4;r++)if(r!==i){const k=s[r][i];for(let c=0;c<8;c++)s[r][c]-=k*s[i][c]}}
    for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[c*4+r]=s[r][4+c];return o};
  const xf=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
  const xd=(m,p)=>norm([m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]]);
  const T3=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
  const RX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},RY=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]};

  // ---- materials: colour, r roughness, m metal, g grime and dust, u rust, b bump, f bump frequency
  const mat=(c,r,m,g,u=0,b=0,f=12)=>({c,r,m,g,u,b,f});
  const X={
    cast:mat([.16,.155,.15],.72,.55,.75,.35,.5,16),castAl:mat([.52,.52,.50],.5,.85,.5,0,.34,22),alu:mat([.72,.72,.70],.3,1,.32,0,.05,30),
    boxG:mat([.33,.35,.37],.55,.2,.3,.1,.15,8),resv:mat([.52,.50,.25],.45,0,.3,0,.25,12),blueF:mat([.16,.34,.52],.35,0,.3),redH:mat([.50,.075,.055],.5,0,.4,0,.2,14),cover:mat([.030,.034,.040],.38,.05,.4,.16,.07,8),steel:mat([.55,.54,.52],.33,1,.35,.14,.03,20),zinc:mat([.62,.57,.42],.34,1,.35,.12,.03,20),
    chrome:mat([.86,.86,.87],.12,1,.15),brass:mat([.78,.55,.24],.3,1,.28,0,.05,24),rust:mat([.30,.17,.11],.86,.15,.3,.95,.7,14),
    rubber:mat([.02,.02,.021],.55,0,.3,0,.05,26),hose:mat([.016,.016,.018],.46,0,.3,0,.04,18),plastic:mat([.026,.026,.028],.4,0,.32,0,.08,34),
    loom:mat([.018,.018,.019],.46,0,.28),paint:mat([.66,.67,.66],.26,0,.26,.14,.02,6),paintD:mat([.5,.51,.5],.36,0,.42,.2,.03,6),
    dark:mat([.05,.05,.052],.8,.1,.9,.35,.4,7),insul:mat([.045,.045,.045],.93,0,.7,0,.9,5),tank:mat([.66,.64,.52],.4,0,.4),amber:mat([.62,.36,.10],.35,0,.35),
    red:mat([.45,.03,.02],.42,0,.4),orange:mat([.75,.2,.03],.4,0,.15),yellow:mat([.78,.52,.04],.42,0,.28),blue:mat([.05,.12,.35],.42,0,.35),cap:mat([.09,.045,.03],.38,0,.35),
    fin:mat([.09,.09,.09],.6,.7,.6,0,.1,30),glass:mat([.8,.8,.76],.16,0,.05),clean:mat([.5,.5,.5],.3,0,.05)
  };
  const fresh=m=>({...m,g:0,u:0});

  // ---- mesh building. Groups can be switched on and off (old part, new part, test tools).
  const groups={};let G=null,Mx=I(),FR=false;const ms=[];
  const grp=n=>{G=groups[n]||(groups[n]={v:[],i:[]})};
  const rep=(n,f)=>{grp(n+'0');f();FR=true;grp(n+'1');f();FR=false}; // the part as found, then new out of the box
  const at=(m,f)=>{ms.push(Mx);Mx=mm(Mx,m);f();Mx=ms.pop()};
  const move=(x,y,z,f)=>at(T3(x,y,z),f);
  const vert=(p,n,m,uv)=>{const q=xf(Mx,p),d=xd(Mx,n);G.v.push(...q,...d,...m.c,m.r,m.m,FR?0:m.g,FR?0:m.u,m.b,m.f,uv?uv[0]:-1,uv?uv[1]:-1);return G.v.length/17-1};
  const quad=(a,b,c,d)=>G.i.push(a,b,c,a,c,d);
  function rbox(w,h,d,r,m,uvTop){ // rounded box, centred
    const H=[w/2,h/2,d/2];r=Math.min(r,...H.map(v=>v*.98));const st=[0,.42,1];
    const ax=k=>{const a=H[k]-r;return[-H[k],-a-r*(1-st[1])*.72,-a,a,a+r*(1-st[1])*.72,H[k]]};
    for(let k=0;k<3;k++)for(const s of[-1,1]){const u=(k+1)%3,v=(k+2)%3,U=ax(u),V=ax(v),id=[];
      for(let i=0;i<6;i++)for(let j=0;j<6;j++){const p=[0,0,0];p[k]=s*H[k];p[u]=U[i];p[v]=V[j];
        const q=p.map((x,z)=>Math.max(-(H[z]-r),Math.min(H[z]-r,x))),n=norm(sub(p,q));
        const uv=uvTop&&k===uvTop.k&&s===uvTop.s?uvTop.f(p[0]/w+.5,p[1]/h+.5,p[2]/d+.5):null;id.push(vert(add(q,mul(n,r)),n,m,uv))}
      for(let i=0;i<5;i++)for(let j=0;j<5;j++){const a=id[i*6+j],b=id[i*6+j+6],c=id[i*6+j+7],e=id[i*6+j+1];s>0?quad(a,b,c,e):quad(a,e,c,b)}}
  }
  const box3=(x,y,z,w,h,d,r,m,uv)=>move(x,y,z,()=>rbox(w,h,d,r,m,uv));
  function lathe(pr,m,seg=28,uvf=null,arc=Math.PI*2){ // profile of [radius,y], around y
    const ns=[];for(let i=0;i+1<pr.length;i++){const dr=pr[i+1][0]-pr[i][0],dy=pr[i+1][1]-pr[i][1],l=Math.hypot(dr,dy)||1;ns.push([dy/l,-dr/l])}
    for(let i=0;i+1<pr.length;i++){const f=(a,b)=>b&&a[0]*b[0]+a[1]*b[1]>.72?[a[0]+b[0],a[1]+b[1]]:a,n0=f(ns[i],ns[i-1]),n1=f(ns[i],ns[i+1]);let pa,pb;
      for(let s=0;s<=seg;s++){const t=s/seg*arc,c=Math.cos(t),q=Math.sin(t),P0=[pr[i][0]*c,pr[i][1],pr[i][0]*q],P1=[pr[i+1][0]*c,pr[i+1][1],pr[i+1][0]*q];
        const a=vert(P0,norm([n0[0]*c,n0[1],n0[0]*q]),m,uvf&&uvf(P0)),b=vert(P1,norm([n1[0]*c,n1[1],n1[0]*q]),m,uvf&&uvf(P1));if(s)quad(pa,pb,b,a);pa=a;pb=b}}
  }
  const cyl=(r,h,m,bv=.04,seg=26)=>lathe([[0,0],[r-bv,0],[r,bv],[r,h-bv],[r-bv,h],[0,h]],m,seg); // stands on y=0
  function hex(r,h,m){for(let i=0;i<6;i++){const a=i*Math.PI/3,b=a+Math.PI/3,n=[Math.cos(a+Math.PI/6),0,Math.sin(a+Math.PI/6)],p=(t,y,k=1)=>[Math.cos(t)*r*k,y,Math.sin(t)*r*k],n2=norm(add(n,[0,.9,0]));
      quad(vert(p(a,0),n,m),vert(p(a,h*.86),n,m),vert(p(b,h*.86),n,m),vert(p(b,0),n,m));quad(vert(p(a,h*.86),n2,m),vert(p(a,h,.86),n2,m),vert(p(b,h,.86),n2,m),vert(p(b,h*.86),n2,m));
      const c=vert([0,h,0],[0,1,0],m);G.i.push(c,vert(p(b,h,.86),[0,1,0],m),vert(p(a,h,.86),[0,1,0],m))}}
  const bolt=(x,y,z,r=.13,m=X.zinc,rot=null)=>at(rot?mm(T3(x,y,z),rot):T3(x,y,z),()=>{cyl(r*1.55,r*.3,m,.01,18);move(0,r*.3,0,()=>at(RY(x*7+z*3),()=>hex(r,r*1.1,m)))});
  const curve=(pts,n)=>{const o=[];for(let i=0;i+1<pts.length;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1,2].map(a=>.5*(2*p1[a]+(p2[a]-p0[a])*t+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*t2+(3*p1[a]-p0[a]-3*p2[a]+p3[a])*t3)))}}o.push(pts[pts.length-1]);return o};
  function tube(pts,r,m,{seg=12,n=10,rib=0,ribs=0,cap=true}={}){
    let c=curve(pts,n);
    if(rib){ // corrugated: resample evenly, then alternate the radius
      let L=0;const d=[0];for(let i=1;i<c.length;i++)d.push(L+=Math.hypot(...sub(c[i],c[i-1])));const N=Math.min(520,Math.floor(L/ribs*4)),o=[];let j=1;
      for(let i=0;i<=N;i++){const t=L*i/N;while(j<d.length-1&&d[j]<t)j++;const k=(t-d[j-1])/((d[j]-d[j-1])||1);o.push(add(c[j-1],mul(sub(c[j],c[j-1]),k)))}c=o}
    let u=null,prev=null;const first=[];
    for(let i=0;i<c.length;i++){const t=norm(sub(c[Math.min(c.length-1,i+1)],c[Math.max(0,i-1)]));u=norm(u?sub(u,mul(t,dot(u,t))):cross(t,Math.abs(t[1])<.9?[0,1,0]:[1,0,0]));const w=cross(t,u),rr=rib&&(i%4<2)?r-rib:r,row=[];
      const tilt=rib?[0,.5,0,-.5][i%4]:0;
      for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2,d=add(mul(u,Math.cos(a)),mul(w,Math.sin(a)));row.push(vert(add(c[i],mul(d,rr)),norm(add(d,mul(t,tilt))),m))}
      if(prev)for(let s=0;s<seg;s++)quad(prev[s],prev[s+1],row[s+1],row[s]);prev=row;
      if(cap&&(i===0||i===c.length-1)){const sg=i?1:-1,k=vert(c[i],mul(t,sg),m);let q=null;for(let s=0;s<=seg;s++){const a=s/seg*Math.PI*2,e=vert(add(c[i],mul(add(mul(u,Math.cos(a)),mul(w,Math.sin(a))),rr)),mul(t,sg),m);if(q!==null)i?G.i.push(k,q,e):G.i.push(k,e,q);q=e}}}
    return c;
  }
  const along=(p,d,f)=>{d=norm(d);const x=norm(cross(Math.abs(d[1])<.95?[0,1,0]:[1,0,0],d)),z=cross(x,d);at([...x,0,...d,0,...z,0,...p,1],f)}; // local +y runs along d
  const clamp3=(p,d,r)=>along(p,d,()=>{lathe([[r,-.09],[r+.035,-.09],[r+.035,.09],[r,.09]],X.steel,24);move(r+.08,0,0,()=>{rbox(.17,.2,.26,.03,X.steel);at(mm(T3(0,0,.12),RX(Math.PI/2)),()=>hex(.075,.12,X.zinc))})});
  function hoseC(pts,r,m,o){tube(pts,r,m,o);const n=pts.length,k=(a,b)=>{const d=norm(sub(b,a));clamp3(add(a,mul(d,.22)),d,r)};k(pts[0],pts[1]);k(pts[n-1],pts[n-2])}
  // a sheet of metal following a line, for the inner fenders
  function sheet(line,z0,z1,m,nz=1){for(let i=0;i+1<line.length;i++){const a=line[i],b=line[i+1],n=norm([-(b[1]-a[1]),b[0]-a[0],0]);for(let k=0;k<nz;k++){const s=z0+(z1-z0)*k/nz,e=z0+(z1-z0)*(k+1)/nz;
    quad(vert([a[0],a[1],s],n,m),vert([a[0],a[1],e],n,m),vert([b[0],b[1],e],n,m),vert([b[0],b[1],s],n,m))}}}
  // atlas rectangles, in 1024ths
  const AT={plate:[0,0,512,128],label:[512,0,512,256],lid:[0,256,768,768],dial:[768,256,256,256],lcd:[768,512,256,128],batt:[768,640,256,192],
    clus:[0,256,768,256],mail:[0,520,384,256],tag:[400,520,128,128],swl:[400,660,256,64]};
  const uvr=(k,u,v)=>{const r=AT[k];return[(r[0]+u*r[2])/1024,(r[1]+v*r[3])/1024]};
  const topUV=k=>({k:1,s:1,f:(x,y,z)=>uvr(k,x,z)}),frontUV=k=>({k:2,s:1,f:(x,y)=>uvr(k,x,1-y)});

  // ---- the parts you can replace, built twice: as found, and new out of the box
  const plug=(m=X.plastic,w=.42)=>{rbox(w,.42,.34,.05,m);move(0,.1,.19,()=>rbox(w*.5,.2,.07,.02,m));for(const s of[-.07,.07])tube([[s,.2,0],[s*1.2,.42,0]],.045,X.rubber,{seg:8,n:2})};
  const inject=M=>move(-1,3.28,-.3,()=>{cyl(.23,.62,M(X.steel),.03);move(0,.18,0,()=>lathe([[.23,0],[.27,.02],[.27,.08],[.23,.1]],M(X.rubber)));move(0,.6,0,()=>{cyl(.3,.2,M(X.plastic),.04);rbox(.3,.3,.24,.04,M(X.plastic))});move(0,-.12,0,()=>cyl(.1,.14,M(X.brass),.02))});
  const regul=M=>move(-1.95,3.42,-.62,()=>at(RZ(.35),()=>{cyl(.42,.16,M(X.zinc),.03);move(0,.16,0,()=>lathe([[.5,0],[.5,.06],[.4,.1],[.36,.3],[.2,.4],[0,.41]],M(X.steel)));for(let i=0;i<4;i++)bolt(Math.cos(i*1.57+.7)*.42,.2,Math.sin(i*1.57+.7)*.42,.055,M(X.zinc))}));
  const coolS=M=>move(-.62,3.02,2.95,()=>{hex(.24,.24,M(X.brass));move(0,.24,0,()=>cyl(.16,.16,M(X.brass)));move(0,.55,0,()=>plug(M(X.plastic),.4))});
  const purgeV=M=>move(-4.15,3.3,2.9,()=>{cyl(.36,.42,M(X.plastic),.05);move(0,.42,0,()=>cyl(.26,.16,M(X.blue),.04));move(.38,.2,-.1,()=>at(RZ(-1.57),()=>cyl(.12,.3,M(X.plastic))));move(-.32,.32,.2,()=>plug(M(X.plastic),.34))});
  const oxy=M=>along([2.86,2.42,1.35],[.22,1,.16],()=>{cyl(.17,.2,M(X.steel));move(0,.18,0,()=>hex(.27,.22,M(X.zinc)));move(0,.4,0,()=>{cyl(.17,.5,M(X.steel),.05);move(0,.5,0,()=>cyl(.1,.16,M(X.rubber)))})});

  let M9=I();
  // ---- shared helpers for the other scenes
  const Z2=()=>RX(Math.PI/2); // stand a lathe up so that it faces the camera
  const scl=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
  const ball=(r,m,seg=24,uvf)=>{const p=[];for(let i=0;i<=16;i++){const a=-Math.PI/2+i/16*Math.PI;p.push([Math.max(0,Math.cos(a)*r),Math.sin(a)*r])}lathe(p,m,seg,uvf)};
  const ring=(R0,r,m,seg=48,k=12,arc=Math.PI*2)=>{const p=[];for(let i=0;i<=k;i++){const a=-i/k*Math.PI*2;p.push([R0+Math.cos(a)*r,-Math.sin(a)*r])}lathe(p,m,seg,null,arc)};
  // a curved bar in the x/y plane: brake shoe, lining, pad
  function arcBar(r0,r1,a0,a1,z0,z1,m,n=26){let q=null;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,c=Math.cos(a),s=Math.sin(a),o=[c,s,0],inn=[-c,-s,0],f=[0,0,1],b=[0,0,-1],P=(r,z)=>[c*r,s*r,z];
      const v=[vert(P(r1,z0),o,m),vert(P(r1,z1),o,m),vert(P(r1,z1),f,m),vert(P(r0,z1),f,m),vert(P(r0,z1),inn,m),vert(P(r0,z0),inn,m),vert(P(r0,z0),b,m),vert(P(r1,z0),b,m)];
      if(q)for(let k=0;k<8;k+=2)quad(q[k],v[k],v[k+1],q[k+1]);
      if(i===0||i===n){const t=[s*(i?-1:1),c*(i?1:-1),0],e=[P(r0,z0),P(r1,z0),P(r1,z1),P(r0,z1)].map(p=>vert(p,t,m));i?quad(...e):quad(e[3],e[2],e[1],e[0])}q=v}}
  function coil3(a,b,r,turns,w,m){const d=sub(b,a),l=Math.hypot(...d),n=norm(d),u=norm(cross(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),v=cross(n,u),p=[a];const N=turns*8;for(let i=0;i<=N;i++){const t=i/N,g=.14+t*.72,k=i/8*Math.PI*2;p.push(add(add(a,mul(n,l*g)),add(mul(u,Math.cos(k)*r),mul(v,Math.sin(k)*r))))}p.push(b);tube(p,w,m,{seg:6,n:3})}
  function meter(M,p1,p2,k=1){at(mm(M,scl(k,k,k)),()=>{rbox(1.2,2.1,.5,.14,X.yellow);box3(0,.05,.16,1.0,1.8,.3,.08,X.plastic);box3(0,.56,.32,.82,.44,.03,.01,X.clean,frontUV('lcd'));at(mm(T3(0,-.32,.3),Z2()),()=>{cyl(.33,.1,X.plastic,.03,24);box3(0,.1,.02,.08,.08,.5,.02,X.clean)});for(const s of[-1,1])at(mm(T3(s*.3,-.86,.3),Z2()),()=>cyl(.1,.1,s<0?X.rubber:X.red,.02,14))});
    const o=xf(M,[-.3*k,-.86*k,.4*k]),q=xf(M,[.3*k,-.86*k,.4*k]);for(const[a,b,m]of[[o,p1,X.rubber],[q,p2,X.red]]){const e=add(b,[0,.62,.1]);tube([a,add(a,[0,-.3,.25]),add(mul(add(a,e),.5),[0,-.35,.4]),e],.045,m,{seg:8});along(b,sub(e,b),()=>{cyl(.025,.3,X.steel,.005,8);move(0,.28,0,()=>cyl(.075,.5,m,.03,12))})}}
  function vern(M){at(M,()=>{rbox(4.2,.34,.09,.02,X.steel);box3(-2,-.55,0,.24,.9,.1,.02,X.steel);box3(-1.4,-.5,.02,.22,.8,.12,.02,X.steel);box3(-.6,-.02,.06,1.7,.62,.18,.05,X.plastic);box3(-.6,.02,.155,1.15,.36,.02,.005,X.clean,frontUV('lcd'));move(.35,-.34,.06,()=>at(Z2(),()=>cyl(.12,.1,X.steel)))})}
  function gun(M){at(M,()=>{rbox(.72,.72,1.7,.16,X.yellow);box3(0,.02,-.9,.56,.56,.24,.1,X.plastic);at(mm(T3(0,0,-1.03),RX(-1.57)),()=>lathe([[.2,0],[.16,.06],[.1,-.05],[0,-.05]],X.chrome,20));box3(0,.37,.3,.6,.05,.78,.02,X.clean,topUV('lcd'));at(mm(T3(0,-.85,.6),RX(-.3)),()=>rbox(.5,1.4,.6,.16,X.plastic))})}
  function dialG(M,k=.86){at(mm(M,scl(k,k,k)),()=>{const uv=p=>uvr('dial',p[0]/1.9+.5,p[2]/1.9+.5);lathe([[0,-.3],[.9,-.3],[1,-.2],[1.02,.06],[.96,.12],[.92,.05]],X.chrome,48);lathe([[.93,.02],[0,.021]],X.clean,48,uv)})}
  Object.assign(X,{floor:mat([.17,.17,.165],.72,0,.85,0,.35,1.6),wall:mat([.2,.24,.24],.7,0,.6,0,.15,3),rotor:mat([.42,.41,.40],.42,1,.25,.32,.10,18),dust:mat([.085,.07,.06],.85,.1,.6,.35,.35,14),lining:mat([.12,.105,.09],.88,.05,.3,0,.4,24),
    wheelP:mat([.62,.63,.62],.38,0,.6,.35,.05,8),tire:mat([.025,.025,.026],.78,0,.5,0,.16,14),galv:mat([.45,.46,.46],.45,.9,.7,.25,.06,9),alu2:mat([.42,.43,.43],.42,.85,.6,.05,.05,5),tankS:mat([.13,.13,.13],.5,.6,.7,.55,.12,8),
    vinyl:mat([.045,.048,.055],.55,0,.32,0,.14,40),vinylL:mat([.11,.115,.12],.6,0,.4,0,.12,40),tub:mat([.7,.71,.7],.45,0,.3,0,.03,8),env:mat([.72,.70,.64],.8,0,.15,0,.02,20),manila:mat([.52,.38,.2],.8,0,.2,0,.03,20),cloth:mat([.045,.075,.14],.92,0,.25,0,.5,9),cloth2:mat([.16,.24,.36],.92,0,.1,0,.25,22),leather:mat([.03,.022,.018],.42,0,.6,0,.25,12)});

  function wheelWell(){ // body side, arch and floor. Shared by the front and rear wheel.
    box3(0,-6.15,2,60,.3,46,.02,X.floor);
    const n=26,edge=a=>{const c=Math.cos(a),s=Math.sin(a),k=Math.min(11/Math.max(.001,Math.abs(c)),9/Math.max(.001,s));return[c*k,s*k-1]};
    let q=null;for(let i=0;i<=n;i++){const a=i/n*Math.PI,p=[Math.cos(a)*5.7,Math.sin(a)*5.7-1,3.1],e=edge(a),v=[vert(p,[0,0,1],X.paint),vert([e[0],e[1],3.1],[0,0,1],X.paint)];if(q)quad(q[0],q[1],v[1],v[0]);q=v}
    for(const s of[-1,1])box3(s*8.35,-1.9,2.95,5.3,1.8,.3,.08,X.paint);
    arcBar(5.62,5.8,0,Math.PI,2.9,3.22,X.paint);q=null;for(let i=0;i<=n;i++){const a=i/n*Math.PI,c=Math.cos(a),s=Math.sin(a),v=[vert([c*5.75,s*5.75-1,3.1],[-c,-s,0],X.dark),vert([c*5.75,s*5.75-1,-4.5],[-c,-s,0],X.dark)];if(q)quad(q[0],v[0],v[1],q[1]);q=v}
    box3(0,1,-4.7,14,16,.3,.05,X.dark);box3(0,5.9,3.14,22,.16,.1,.04,X.rubber);
  }
  function tireW(z){move(0,0,z,()=>at(Z2(),()=>{const p=[[2.75,-.95],[3.1,-1.05],[4.2,-1.2],[4.75,-1.0]];for(let i=0;i<5;i++){const y=-.92+i*.4;p.push([4.88,y],[4.88,y+.27],[4.76,y+.29],[4.76,y+.38])}p.push([4.75,1.0],[4.2,1.2],[3.95,1.17],[3.9,1.21],[3.1,1.05],[2.75,.95]);lathe(p,X.tire,72);
      lathe([[2.72,-1],[2.86,-1],[2.9,.95],[2.98,1.02],[2.94,1.1],[2.72,1.02],[2.62,.6],[2.45,.35],[2.1,.62],[1.55,.82],[1.2,.72],[.82,.72],[.8,1.05],[0,1.08]],X.wheelP,64);
      for(let i=0;i<8;i++)at(RY(i*.785+.2),()=>box3(2.3,.5,0,.3,.14,.62,.06,X.dark));for(let i=0;i<5;i++)at(RY(i*1.2566),()=>move(1.18,.7,0,()=>{cyl(.24,.1,X.steel,.02,18);hex(.2,.34,X.zinc)}))}))}
  const hubF=()=>{at(Z2(),()=>{lathe([[0,-1.5],[1,-1.5],[1,-.2],[1.62,-.1],[1.62,.28],[1.1,.36],[.8,.4],[.78,.95],[.6,1.06],[0,1.08]],X.dust,40)});for(let i=0;i<5;i++){const a=i*1.2566+.4;at(mm(T3(Math.cos(a)*1.18,Math.sin(a)*1.18,.25),Z2()),()=>{cyl(.13,.95,X.steel,.05,14);for(let k=0;k<6;k++)move(0,.3+k*.1,0,()=>lathe([[.13,0],[.145,.03],[.13,.06]],X.steel,14))})}};

  function buildRear(){
    grp('rBase');wheelWell();at(mm(T3(0,0,-4.5),Z2()),()=>cyl(.8,3.6,X.dark,.1,28));for(let i=0;i<4;i++)box3(0,-1.05-i*.2,-2.9,13-i*2.4,.17,1.1,.05,X.rust);for(const s of[-1,1])tube([[s*.95,.5,-3.4],[s*.95,-1.7,-3.4]],.1,X.steel);
    tube([[3.8,5,-3.2],[2.4,1,-3.1],[1.7,-1.6,-3]],.42,X.dark,{seg:18});box3(-3.6,-4.7,-2.8,2.6,2.6,2.6,.2,X.red);box3(-3.6,-3,-2.8,.8,1.6,.8,.1,X.steel);tube([[2.3,1.6,-1.2],[3.6,2.4,-2],[4.3,3.7,-3.3]],.09,X.steel);
    grp('rWheel');tireW(1.4);
    grp('rDrum');at(Z2(),()=>{lathe([[3.35,-.35],[3.52,-.35],[3.52,.02],[3.42,.06],[3.42,.2],[3.52,.24],[3.52,.42],[3.42,.46],[3.42,.62],[3.5,.66],[3.46,.95],[3.2,1.12],[1.7,1.16],[1.62,1.06],[1.3,1.06]],{...X.rust,u:.7,b:.35},72)});hubF();
    grp('rOpen');move(0,0,-.55,()=>at(Z2(),()=>lathe([[0,-.12],[3.45,-.12],[3.62,0],[3.62,.2],[3.5,.2],[3.45,.05],[3.1,0],[2.6,.06],[2.2,0],[0,0]],X.dust,64)));hubF();
    for(const s of[-1,1]){const A=Math.PI/2-s*.36,B=-Math.PI/2+s*.3;const a0=s>0?B:Math.PI-(-.0)-A+0;const lo=s>0?-1.25:Math.PI-1.22,hi=s>0?1.22:Math.PI+1.25;arcBar(2.95,3.02,lo,hi,-.12,.75,X.dust,30);arcBar(2.35,2.96,lo+.04,hi-.04,.26,.36,X.dust,30);
      at(mm(T3(s*2.62,-.05,.36),Z2()),()=>{lathe([[.34,0],[.34,.14],[.27,.2],[.12,.2],[.1,.06],[0,.06]],X.zinc,22);box3(0,.12,0,.34,.07,.09,.02,X.steel)})}
    // wheel cylinder, star adjuster, strut, springs
    at(mm(T3(-.85,2.62,.18),RZ(-Math.PI/2)),()=>{cyl(.36,1.7,X.cast,.05,24);for(const y of[-.1,1.62])move(0,y,0,()=>lathe([[.3,0],[.38,.03],[.38,.16],[.24,.2],[0,.2]],X.rubber,22))});for(const s of[-1,1])tube([[s*.95,2.62,.2],[s*1.25,2.62,.26]],.1,X.steel);
    at(mm(T3(-1,-2.66,.2),RZ(-Math.PI/2)),()=>{cyl(.17,2,X.steel,.03,18);move(0,.7,0,()=>{cyl(.4,.13,X.steel,.02,28);for(let i=0;i<20;i++)at(RY(i*.314),()=>box3(.42,.065,0,.1,.12,.06,.015,X.steel))});move(0,1.1,0,()=>cyl(.24,.6,X.steel,.03,18))});
    box3(0,1.85,.5,4.2,.3,.08,.03,X.steel);tube([[2.1,2.2,.45],[2.25,.6,.5],[2.05,-1.4,.5]],.11,X.steel,{seg:8});
    at(mm(T3(0,3.02,.25),Z2()),()=>cyl(.2,.5,X.steel,.05,18));for(const s of[-1,1]){coil3([s*.08,3.05,.62],[s*2.35,1.4,.44],.15,9,.045,s>0?X.red:X.blue);}coil3([-1.75,-1.98,.44],[1.75,-1.98,.44],.14,13,.045,X.zinc);tube([[.05,3.1,.66],[-1.2,1.2,.62],[-1.9,-1.4,.56],[-1.1,-2.3,.5]],.04,X.steel,{seg:6});box3(-1.35,-2.2,.45,.9,.36,.07,.03,X.zinc);
    // the drum, off and leaning on the stand
    at(mm(T3(5.2,-3.9,3.9),mm(RY(-.55),RX(1.25))),()=>{lathe([[3.42,-.9],[3.5,-.9],[3.5,.5],[3.2,.62],[1.3,.62],[1.3,.52],[3.1,.5],[3.2,.4],[3.2,-.2],[3.16,-.26],[3.2,-.34],[3.15,-.48],[3.2,-.6],[3.2,-.88],[3.42,-.9]].map(p=>[p[0]*.62,p[1]*.62]),X.rotor,64)});
    grp('shoe1');for(const s of[-1,1])arcBar(3.02,3.27,s>0?-1.1:Math.PI-1.05,s>0?1.05:Math.PI+1.1,-.1,.73,fresh(X.lining),30);
    grp('shoe0');for(const s of[-1,1]){arcBar(3.02,3.035,s>0?-1.1:Math.PI-1.05,s>0?1.05:Math.PI+1.1,-.1,.73,X.rotor,30);for(let i=0;i<7;i++){const a=(s>0?-1:Math.PI-1)+i*.33;for(const z of[.1,.52])along([Math.cos(a)*3.02,Math.sin(a)*3.02,z],[Math.cos(a),Math.sin(a),0],()=>cyl(.08,.03,X.brass,.01,10))}}
    grp('shoeOk');for(const s of[-1,1])arcBar(3.02,3.17,s>0?-1.1:Math.PI-1.05,s>0?1.05:Math.PI+1.1,-.1,.73,X.lining,30);
    grp('rVern');vern(mm(T3(3.9,1.7,1.3),RZ(.35)));
    grp('rGun');gun(mm(T3(2.7,2.1,4.6),mm(RY(.5),RX(-.15))));
  }
  function buildFront(){
    grp('fBase');wheelWell();tube([[-5,-2.2,-3.4],[0,-2.5,-1.8],[5,-2.2,-3.4]],.4,X.dark,{seg:16});tube([[-4,2.6,-3.4],[0,2.9,-1.9],[4,2.6,-3.4]],.3,X.dark,{seg:16});coil3([-.3,-2.2,-2.8],[-.3,4.2,-2.8],.85,6,.2,X.rust);tube([[-.3,-2,-2.8],[-.3,4.5,-2.8]],.4,X.dark);
    tube([[0,-2.6,-1.7],[0,0,-1.5],[0,2.9,-1.8]],.45,X.cast,{seg:18});for(const y of[-2.6,2.9])move(0,y-.2,-1.7,()=>ball(.5,X.rubber));tube([[-1,-1.2,-1.8],[-4.5,-1.4,-3.6]],.18,X.steel);box3(3.9,-4.7,-2.8,2.6,2.6,2.6,.2,X.red);box3(3.9,-3,-2.8,.8,1.6,.8,.1,X.steel);
    grp('fWheel');tireW(1.4);
    grp('fOpen');at(Z2(),()=>{lathe([[1.9,-.42],[3.72,-.42],[3.74,-.38],[3.74,-.12],[3.5,-.1],[3.5,.06],[3.74,.08],[3.74,.36],[3.72,.4],[2.12,.4],[2.08,.46],[2.0,.98],[1.9,1.08],[1.3,1.1]],X.rotor,84);lathe([[1.62,.98],[1.1,1.0],[.8,1.05],[.78,1.6],[.7,1.72],[.62,1.75],[0,1.78]],X.zinc,36);for(let i=0;i<26;i++)at(RY(i*.2417),()=>box3(3.55,-.02,0,.3,.18,.1,.02,X.cast))});
    for(let i=0;i<5;i++){const a=i*1.2566+.4;at(mm(T3(Math.cos(a)*1.42,Math.sin(a)*1.42,.9),Z2()),()=>cyl(.13,.95,X.steel,.05,14))}
    at(mm(RZ(.5),T3(3.05,0,0)),()=>{box3(.5,0,.95,1.5,2.7,.62,.24,X.cast);box3(1.15,0,.1,.46,2.5,1.9,.18,X.cast);box3(.3,0,-1.05,1.7,2.5,.8,.26,X.cast);for(const s of[-1,1]){at(mm(T3(.95,s*1.5,-1.5),Z2()),()=>{cyl(.16,1.2,X.zinc,.03,16);hex(.2,.2,X.zinc)});box3(.95,s*1.45,-.9,.6,.5,.5,.1,X.cast)}box3(.55,0,1.24,.75,.5,.06,.02,X.dark)});
    tube([[2.6,2.3,-1.5],[3.3,3.6,-2.2],[1.6,4.4,-3.2]],.15,X.hose);
    grp('pad1');at(mm(RZ(.5),T3(3.05,0,0)),()=>{for(const s of[1,-1]){box3(-.05,0,s*.62,1.35,2.3,.09,.03,fresh(X.cast));box3(-.08,0,s*.5,1.2,2.2,.18,.03,fresh(X.lining))}});
    grp('padOk');at(mm(RZ(.5),T3(3.05,0,0)),()=>{for(const s of[1,-1]){box3(-.05,0,s*.6,1.35,2.3,.09,.03,X.cast);box3(-.08,0,s*.49,1.2,2.2,.13,.03,X.lining)}});
    grp('pad0');at(mm(RZ(.5),T3(3.05,0,0)),()=>{for(const s of[1,-1])box3(-.05,0,s*.47,1.35,2.3,.1,.03,X.rotor)});for(let i=0;i<9;i++)at(Z2(),()=>move(0,.402,0,()=>ring(2.35+i*.15,.012+(i%3)*.007,X.rust,64,6)));
    grp('fGun');gun(mm(T3(1.7,1.9,2.6),mm(RY(.5),RX(.1))));
    grp('fVern');vern(mm(T3(1.6,3.9,1.6),RZ(-.35)));
    grp('hub1');at(mm(T3(0,0,1),Z2()),()=>lathe([[.8,.05],[.8,.6],[.72,.74],[0,.8]],fresh(X.zinc),36));
  }
  function boots(x,z,ry){at(mm(T3(x,0,z),RY(ry)),()=>{for(const s of[-1,1])at(mm(T3(s*.62,0,s*.12),RY(s*.13)),()=>{box3(0,.12,.35,.82,.24,2.1,.11,X.rubber);at(mm(T3(0,.46,.95),scl(.41,.36,.55)),()=>ball(1,X.leather));at(mm(T3(0,.6,.15),scl(.4,.55,.75)),()=>ball(1,X.leather));move(0,.4,-.25,()=>lathe([[.42,0],[.44,.5],[.4,1.0],[.42,1.3]],X.leather,22));for(let i=0;i<4;i++)tube([[-.22,.78+i*.13,.75-i*.13],[0,.86+i*.13,.8-i*.13],[.22,.78+i*.13,.75-i*.13]],.028,X.rubber,{seg:6,n:3});
      tube([[0,1.05,-.2],[.02,1.7,-.16],[-.02,2.6,-.2],[0,5.5,-.25]],.6,X.cloth,{seg:22,n:8});move(0,1.0,-.2,()=>ring(.58,.07,X.cloth,24,8))})})}
  function buildUnder(){
    grp('uBase');box3(0,-.15,0,70,.3,70,.02,X.floor);box3(0,8,-19,60,17,.4,.1,X.wall);box3(-9,1.6,-17.6,4,3.2,2,.2,X.red);
    box3(0,5.35,-1,14.4,.2,28,.05,X.alu2);for(let i=0;i<11;i++)box3(0,5.12,-11+i*2.2,13.6,.34,.42,.08,X.alu2);for(const s of[-1,1]){box3(s*2.75,4.5,-1,.72,1.0,28,.12,X.dark);box3(s*7.15,4.7,-1,.16,1.6,28,.05,X.paint)}for(const z of[7.4,2.4,-8.6])box3(0,4.35,z,5.2,.7,.7,.12,X.dark);
    // driveline
    box3(0,3.7,9.4,1.7,1.5,3.6,.4,X.castAl);along([0,3.7,7.7],[0,-.06,-1],()=>{lathe([[.45,0],[.45,.3],[.62,.36],[.62,.7],[.42,.8],[.42,10.2],[.62,10.4],[.62,10.7],[0,10.75]],X.galv,30)});
    at(mm(T3(0,2.85,-4),scl(1.25,1.3,1.1)),()=>ball(1,X.dark,30));at(mm(T3(0,2.85,-4.9),RX(-Math.PI/2)),()=>{cyl(1.15,.35,X.rust,.1,30);for(let i=0;i<10;i++)bolt(Math.cos(i*.628)*1.0,.34,Math.sin(i*.628)*1.0,.09)});along([0,2.85,-2.2],[0,0,-1],()=>cyl(.6,1.4,X.dark,.12));at(mm(T3(-6.1,2.85,-4),RZ(-Math.PI/2)),()=>cyl(.46,12.2,X.dark,.05,24));
    for(const s of[-1,1]){at(mm(T3(s*6.9,2.55,-4),RZ(-Math.PI/2)),()=>{const p=[];for(const[r,y]of[[1.6,-.75],[2.2,-.85],[2.45,-.7]])p.push([r,y]);for(let i=0;i<4;i++)p.push([2.55,-.62+i*.34],[2.55,-.4+i*.34],[2.46,-.38+i*.34],[2.46,-.3+i*.34]);p.push([2.45,.72],[2.2,.85],[1.6,.75]);lathe(p,X.tire,54);lathe([[1.62,-.75],[1.62,.75]],X.wheelP,40);lathe([[1.6,.1],[0,.1]],X.wheelP,40);lathe([[1.6,-.1],[0,-.1]].reverse(),X.wheelP,40)});
      at(mm(T3(s*5.9,2.85,-4),RZ(-Math.PI/2)),()=>cyl(1.35,.5,X.rust,.08,34));for(let i=0;i<4;i++)box3(s*4.5,2.3-i*.15,-4,.62,.13,9.5-i*2,.04,X.rust);for(const d of[-.4,.4])tube([[s*4.5-.38,3.4,-4+d],[s*4.5-.38,1.6,-4+d],[s*4.5+.38,1.6,-4+d],[s*4.5+.38,3.4,-4+d]],.08,X.steel,{seg:8,n:6});box3(s*4.5,3.6,-8.8,.6,1.8,.5,.1,X.dark);box3(s*4.5,3.6,.8,.6,1.8,.5,.1,X.dark);tube([[s*3.6,2.6,-5],[s*3.3,5,-7]],.3,X.dark,{seg:16})}
    // exhaust with a muffler
    tube([[1.6,3.9,11],[1.7,3.7,6],[1.75,3.75,3.4]],.36,X.rust,{seg:18});at(mm(T3(1.75,3.75,-1),scl(1.25,.75,1)),()=>at(Z2(),()=>lathe([[.3,-.1],[.8,0],[.86,.12],[.86,4.1],[.8,4.3],[.3,4.4]],X.rust,34)));tube([[1.75,3.75,-.9],[1.8,4,-2.6],[2,4.3,-4],[2,3.6,-6],[2,3.4,-13]],.33,X.rust,{seg:18});for(const z of[3.2,-1.3])tube([[1.2,3.75,z],[1.2,4.9,z]],.05,X.steel);
    // brake line and parking cable, with the equaliser
    tube([[-2.2,4.1,11],[-2.2,3.95,4],[-2.1,3.95,-1],[-1,3.5,-3.6],[0,3.6,-4]],.07,X.brass);tube([[0,3.55,-4],[-3,3.35,-4.1],[-5.5,3.2,-4.3]],.06,X.brass);tube([[0,3.55,-4],[3,3.35,-4.1],[5.5,3.2,-4.3]],.06,X.brass);
    tube([[.9,3.1,11],[.9,2.9,3.2]],.07,X.steel);at(mm(T3(.9,2.85,3),Z2()),()=>cyl(.09,1.1,X.steel,.02,12));box3(.9,2.85,2.9,1.5,.34,.2,.06,X.zinc);for(const s of[-1,1])tube([[.9+s*.62,2.85,2.8],[.9+s*1.1,2.8,1],[s*3.6,2.4,-2],[s*5.3,2.3,-3.6],[s*5.7,2.5,-3.9]],.1,X.hose,{n:12});
    // fuel lines
    tube([[-3.75,4.0,11],[-3.75,3.85,7.3]],.1,X.steel);tube([[-3.75,3.85,5.4],[-3.75,3.85,4.4],[-4,3.85,3.6]],.1,X.steel);
    grp('uTank');box3(-4.9,3.45,-.0,2.9,2.0,6.2,.45,X.tankS);for(const z of[-2,2]){box3(-4.9,2.42,z,2.95,.05,.36,.02,X.galv);for(const s of[-1,1])box3(-4.9+s*1.47,3.5,z,.05,2,.36,.02,X.galv)}for(let i=0;i<3;i++)box3(-4.9,2.44,-1+i,2.2,.07,.24,.03,X.tankS);
    rep('filt',()=>{move(-3.75,3.85,5.4,()=>at(Z2(),()=>{lathe([[.12,0],[.12,.18],[.4,.24],[.44,.34],[.44,1.56],[.4,1.66],[.12,1.72],[.12,1.9]],X.steel,28);for(const y of[.02,1.72])move(0,y,0,()=>hex(.2,.18,X.brass))}));at(mm(T3(-3.75,3.85,6.15),Z2()),()=>lathe([[.45,0],[.5,0],[.5,.36],[.45,.36]],X.zinc,28))});
    rep('pump',()=>move(-4.4,3.85,3.3,()=>{rbox(1.1,.34,.7,.08,X.plastic);box3(0,.0,.4,.4,.24,.3,.05,X.brass);tube([[.3,0,.4],[.65,0,.7],[.65,0,1.6]],.09,X.hose);tube([[-.3,.1,.3],[-.5,.4,.9],[-.4,.9,1.2]],.05,X.rubber)}));
    rep('cable',()=>{for(const s of[-1,1])along([s*5.3,2.3,-3.55],[s*.6,.2,-.4],()=>cyl(.17,.55,X.steel,.03,16))});
    grp('uGauge');tube([[-3.75,3.75,5.0],[-3.6,3.0,5.2],[-2.6,2.5,6.2],[-2.3,2.5,6.7]],.1,X.rubber);dialG(mm(T3(-2.1,2.45,7.0),mm(RZ(.1),RX(1.35))),.72);
    grp('uMeter');meter(mm(T3(-3.5,2.0,4.3),mm(RY(.1),RX(1.2))),[-3.7,3.3,2.0],[-3.2,3.4,1.2],.8);
    grp('uGun');gun(mm(T3(3.1,1.7,-.2),mm(RY(.35),RX(.1))));
    grp('boots');boots(4.0,-11.5,.12);
    grp('boots2');boots(-1.6,-9.6,.0);
  }
  function buildCab(){
    grp('cBase');box3(0,-1,0,18,.3,20,.05,X.vinyl);box3(0,6,-22,60,24,.4,.1,X.wall);box3(0,-3.3,-14,60,.3,24,.05,X.floor);box3(-7,-.8,-19,5,5,2,.2,X.red);box3(6,2,-20,5,8,1.6,.1,X.galv);
    // shell: pillars, header, right door frame, bulkhead side
    box3(-6.4,8,-4.1,.7,9,.8,.2,X.paint);box3(5.6,8,-4.1,.7,9,.8,.2,X.paint);box3(0,11.1,-3.7,14,.9,1.6,.3,X.paint);box3(-1,7.6,-4.35,.3,7,.24,.08,X.rubber);box3(0,4.5,-4.6,13,.7,1.2,.2,X.paintD);
    box3(6.1,2.6,1,.4,6.4,10,.1,X.paint);box3(6.0,10.7,1,.5,.6,10,.1,X.paint);box3(-6.9,2.6,1,.4,6.4,10,.1,X.paint);tube([[5.85,5.9,-3.6],[5.85,5.9,0],[5.85,5.9,6]],.12,X.rubber);for(const[a,b]of[[-4.6,-1.4],[.2,4.6]])tube([[a,5.25,-4.0],[b,6.9,-4.15]],.06,X.rubber);
    // dash
    box3(0,3.5,-2.9,12.6,1.9,2.4,.4,X.vinyl);box3(0,2.1,-3.2,12.6,1.6,1.4,.3,X.vinyl);box3(1,4.62,-2.6,5,.7,2.3,.32,X.vinyl);box3(1,4.0,-1.72,4.5,1.5,.5,.2,X.plastic);
    at(mm(T3(1,4.06,-1.45),RX(-.12)),()=>{rbox(3.9,1.24,.05,.02,X.clean,frontUV('clus'))});
    // steering wheel and column (right-hand drive: you are sitting behind it)
    at(mm(T3(1,2.55,.75),RX(1.05)),()=>{ring(1.78,.15,X.vinyl,64,14);for(let i=0;i<3;i++)at(RY([.35,2.79,-1.57][i]),()=>box3(.95,-.1,0,1.6,.12,.34,.05,X.vinyl));lathe([[.0,.14],[.5,.12],[.62,0],[.56,-.2],[.4,-.4],[.4,-2.6]].reverse(),X.vinyl,34)});
    tube([[1.4,2.55,-.6],[2.3,2.8,-.5],[3.1,3.1,-.35]],.07,X.steel);move(3.15,3.1,-.35,()=>ball(.18,X.plastic));tube([[.6,2.6,-.7],[-.4,2.9,-.65],[-.9,3.0,-.6]],.07,X.plastic);
    at(mm(T3(2.25,2.35,-.75),mm(RZ(-.2),RX(1.3))),()=>{cyl(.34,.5,X.steel,.04,24);move(0,.5,0,()=>{box3(0,.2,0,.1,.4,.16,.02,X.brass);move(0,.55,0,()=>rbox(.12,.44,.5,.06,X.plastic))})});tube([[2.25,1.9,-.02],[2.32,1.5,.1],[2.3,1.2,.1]],.035,X.steel,{seg:6});box3(2.3,.95,.12,.62,.6,.06,.03,X.clean,frontUV('tag'));
    // tray with letter mail
    box3(-4.1,3.6,-.4,4.6,.12,5.4,.04,X.galv);for(const s of[-1,1])box3(-4.1+s*2.3,3.85,-.4,.1,.6,5.4,.04,X.galv);box3(-4.1,3.85,2.3,4.6,.6,.1,.04,X.galv);
    for(let t=0;t<2;t++)move(-5.15+t*2.15,3.68,-.3,()=>{box3(0,.06,0,1.9,.08,4.5,.03,X.tub);for(const s of[-1,1])box3(s*.92,.62,0,.08,1.15,4.5,.03,X.tub);for(const s of[-1,1])box3(0,.62,s*2.24,1.9,1.15,.08,.03,X.tub);for(let i=0;i<34;i++){if(h1(i+t*50)>.9)continue;const h=.95+h1(i*7+t)*.55;at(mm(T3((h1(i*3)-.5)*.12,.1+h/2,-2.05+i*.123),RX(-.16-h1(i*5)*.1)),()=>rbox(1.66,h,.035+h1(i*9)*.04,.01,h1(i*11+t)>.8?X.manila:X.env))}});
    at(mm(T3(-3.0,4.75,2.12),RX(-.22)),()=>rbox(1.66,1.1,.05,.01,X.clean,frontUV('mail')));
    // little fan, mirror
    move(-2.4,5.3,-2.5,()=>{cyl(.3,.2,X.plastic);tube([[0,.1,0],[0,.6,-.1]],.08,X.steel);at(mm(T3(0,1.25,0),RX(1.45)),()=>{for(let i=0;i<5;i++)move(0,.12+.05*Math.sin(i),0,()=>ring(.2+i*.15,.018,X.steel,30,6));for(let i=0;i<4;i++)at(RY(i*1.57),()=>at(mm(T3(.36,0,0),RX(.45)),()=>rbox(.6,.03,.42,.012,X.plastic)));move(0,-.4,0,()=>cyl(.26,.4,X.plastic));ring(.86,.03,X.steel,36,8)})});
    at(mm(T3(-1.6,9.4,-2.9),mm(RY(.18),RX(.1))),()=>{rbox(2.7,.85,.2,.1,X.plastic);box3(0,0,.105,2.5,.68,.02,.01,X.chrome);tube([[0,.3,-.1],[.1,1.3,-.3]],.08,X.steel)});
    // fuse panel and cargo lamp switch
    box3(4.7,2.45,-1.72,1.9,1.5,.5,.1,X.plastic);for(let i=0;i<12;i++){const x=4.08+(i%4)*.42,y=2.86-Math.floor(i/4)*.4;box3(x,y,-1.42,.3,.24,.2,.04,[X.red,X.blue,X.yellow,X.tub,X.orange][i*7%5])}
    box3(4.5,3.75,-1.66,1.1,.9,.1,.04,X.galv);box3(4.5,4.05,-1.6,.8,.2,.02,.005,X.clean,frontUV('swl'));tube([[-6,10.6,2],[-6,10.6,-3]],.08,X.loom);
    rep('sw',()=>{at(mm(T3(4.5,3.62,-1.6),Z2()),()=>{hex(.22,.12,X.zinc);cyl(.1,.2,X.steel,.02,14)});tube([[4.5,3.62,-1.42],[4.5,3.84,-1.05]],.07,X.chrome,{seg:12});move(4.5,3.87,-1.0,()=>ball(.1,X.chrome,14))});
    rep('ign',()=>at(mm(T3(2.25,2.35,-.75),mm(RZ(-.2),RX(1.3))),()=>{lathe([[.36,-.3],[.42,-.3],[.42,.36],[.36,.4]],X.zinc,26)}));
    grp('cMeter');meter(mm(T3(2.9,4.75,.3),mm(RY(-.25),RX(-.35))),[4.1,2.86,-1.3],[4.9,2.46,-1.3],.72);
  }

  // ---- one face
  function buildFace(){
    const g2=(x,y,cx,cy,sx,sy)=>Math.exp(-((x-cx)**2/(sx*sx)+(y-cy)**2/(sy*sy))/2),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
    const EX=.315,EY=.17,almond=(x,y)=>{const u=(Math.abs(x)-EX)/.17,v=(y-EY-.008*Math.sign(1)*0)/(y>EY?.072:.058);return u*u+Math.abs(v)**1.7}; // <1 inside the eye opening
    const shape=(X0,Y0,Z0)=>{let x=X0*.80,y=Y0*1.18,z=Z0*.92;const f=ss(.05,.5,Z0),ax=Math.abs(x);
      const jaw=ss(-.15,-1.12,y);x*=1-.20*jaw*jaw-.05*jaw;x*=1-.05*g2(0,y,0,.42,1,.2);z*=1-.10*jaw*(1-f);z+=f*jaw*.05;z-=f*ss(.35,1.1,y)*.05;
      const bx=Math.abs(x),s=(cx,cy,sx,sy)=>g2(bx,y,cx,cy,sx,sy);let d=0;
      d-=.150*s(EX,EY,.15,.095);d+=.040*s(.27,.36,.2,.085);d-=.03*s(0,.33,.06,.05);d+=.055*s(.46,-.05,.15,.11);d-=.045*s(.44,-.36,.14,.16);
      d+=.075*g2(x,y,0,.12,.085,.19);d+=.165*g2(x,y,0,-.09,.085,.14);d+=.13*g2(x,y,0,-.205,.085,.062);d+=.095*s(.108,-.235,.048,.045);d-=.09*s(.058,-.292,.026,.018);
      d-=.05*g2(x,y,0,-.36,.028,.05);d+=.028*g2(x,y,0,-.45,.24,.16);d+=.055*g2(x,y,0,-.45,.16,.036);d+=.085*g2(x,y,0,-.565,.135,.046);d-=.06*g2(x,y-.012*Math.cos(x*9),0,-.505,.15,.017);d-=.05*g2(x,y,0,-.66,.15,.05);d+=.10*g2(x,y,0,-.86,.2,.13);
      const fold=bx-(.17+(-.22-y)*.42);d-=.022*Math.exp(-fold*fold/.0032)*ss(-.18,-.26,y)*ss(-.62,-.48,y);d-=.018*Math.exp(-((y-(EY-.135)+.35*(bx-EX)**2)**2)/.0007)*ss(.2,.08,Math.abs(bx-EX));
      for(const q of[.56,.66,.77])d-=.008*Math.exp(-((y-q-.02*Math.cos(x*7))**2)/.0002)*ss(.5,.3,bx);
      const a=almond(x,y);d+=.030*Math.exp(-((a-1.5)**2)/.32)*(y>EY?1.35:.8);if(z>0)d-=.17*ss(1.12,.86,a);
      return[x,y,z+f*d]};
    const SK=[.50,.285,.20];
    const look=(x,y,z)=>{const bx=Math.abs(x),fr=ss(.1,.5,z),n=h1(Math.floor((x+3)*900)*7919+Math.floor((y+3)*900));let c=[...SK],r=.52;const to=(q,k)=>{c=c.map((v,i)=>v+(q[i]-v)*k)};
      to([.52,.17,.13],.42*fr*Math.max(g2(bx,y,.45,-.1,.16,.13),g2(x,y,0,-.17,.1,.1)));to([.20,.11,.13],.62*fr*g2(bx,y,EX,EY-.10,.14,.045));to([.24,.12,.11],.5*fr*g2(bx,y,EX,EY,.17,.1));to([.17,.13,.12],.34*fr*ss(-.32,-.62,y)*(.5+n*.9));
      const lip=fr*Math.min(1,1.25*Math.max(g2(x,y,0,-.462,.15,.027),g2(x,y,0,-.55,.13,.032)));to([.33,.12,.115],lip*.8);if(lip>.5)r=.4;to([.05,.02,.02],fr*g2(x,y-.012*Math.cos(x*9),0,-.505,.13,.009)*.9);to([.03,.015,.014],fr*g2(bx,y,.058,-.292,.024,.015)*.95);
      const br=EY+.215-.32*(bx-.27)**2*(bx>.27?2.2:1)-.02,bw=ss(.13,.17,bx)*ss(.52,.42,bx)*Math.exp(-((y-br)**2)/.00085);to([.035,.022,.018],fr*bw*(.55+n*.5));
      const a=almond(x,y);if(z>0)to([.05,.022,.02],ss(1.42,1.1,a)*(y>EY?.9:.45));return{...mat(c,r,0,.0,0,.035,26)}};
    grp('face');const NU=250,NV=250,wu=t=>{const s=t*2-1;return Math.PI*(s*.42+.58*s*s*s)},wv=t=>{const s=t*2-1;return Math.PI/2*(s*.72+.28*s*s*s)};
    const pos=[];for(let i=0;i<=NU;i++){pos.push([]);for(let j=0;j<=NV;j++){const a=wu(i/NU),b=wv(j/NV);pos[i].push(shape(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)))}}
    const id=[];for(let i=0;i<=NU;i++){id.push([]);for(let j=0;j<=NV;j++){const p=pos[i][j],a=pos[Math.min(NU,i+1)][j],b=pos[Math.max(0,i-1)][j],c=pos[i][Math.min(NV,j+1)],d=pos[i][Math.max(0,j-1)];let n=cross(sub(a,b),sub(c,d));n=Math.hypot(...n)<1e-9?norm(p):norm(n);if(dot(n,p)<0&&p[2]<.3)n=mul(n,-1);id[i].push(vert(p,n,look(...p)))}}
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++)quad(id[i][j],id[i+1][j],id[i+1][j+1],id[i][j+1]);
    // eyes: looking at you
    for(const s of[-1,1])move(s*EX,EY-.004,.585,()=>{const N=44;let q=null;for(let i=0;i<=N;i++){const a=i/N*Math.PI*.6,row=[];for(let k=0;k<=40;k++){const b=k/40*Math.PI*2,d=[Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)],w=h1(k*13+7),ir=a<.38,pu=a<.145;
        const c=pu?[.003,.003,.003]:a>.36&&ir?[.02,.025,.025]:ir?[.09+w*.05,.13+w*.06,.13+w*.05]:[.50-a*.10,.43-a*.17,.40-a*.17];row.push(vert(mul(d,.165+(ir?.006*Math.cos(a/.38*1.57):0)),d,mat(c,.07,0,0)))}if(q)for(let k=0;k<40;k++)quad(q[k],row[k],row[k+1],q[k+1]);q=row}});
    // ears, hair, neck, cap, shirt
    for(const s of[-1,1])at(mm(T3(s*.80,.06,-.08),mm(RY(s*.35),RZ(-s*.12))),()=>{at(scl(.055,.21,.13),()=>ball(1,mat(SK,.55,0,0,0,.03,30)));tube([[0,-.17,.02],[s*.03,-.05,-.12],[s*.045,.1,-.13],[s*.03,.21,-.02],[0,.15,.1]],.033,mat([.48,.24,.18],.55,0,0),{seg:10})});
    at(mm(T3(0,.10,-.16),scl(.80,1.0,.86)),()=>ball(1,mat([.022,.016,.014],.6,0,.0,0,.8,34),40));
    tube([[0,-.62,-.12],[0,-1.05,-.12],[0,-1.7,-.22]],.43,mat(SK.map(v=>v*.86),.58,0,0,0,.06,16),{seg:36});
    at(mm(T3(0,.60,-.05),RX(-.10)),()=>{at(scl(.88,.74,1.0),()=>lathe([[1.0,-.06],[1.01,.16],[1.0,.34],[.93,.62],[.76,.86],[.45,1.0],[0,1.04]],X.cloth,52));at(scl(.885,1,1.005),()=>lathe([[1.0,-.06],[1.015,-.05],[1.015,.12],[1.0,.13]],X.vinyl,52));
      for(const sd of[1,-1]){const n=26,mv=6;let pq=null;for(let i=0;i<=n;i++){const a=(i/n-.5)*2.1,row=[];for(let k=0;k<=mv;k++){const t=k/mv,r=.99+t*.44*Math.cos(a*.82),yy=-.05-.10*t-.17*Math.sin(a)**2*(.5+t*.5)+sd*.014;row.push(vert([Math.sin(a)*r*.9,yy,Math.cos(a)*r],[0,sd,.15],X.cloth))}if(pq)for(let k=0;k<mv;k++)sd>0?quad(pq[k],pq[k+1],row[k+1],row[k]):quad(row[k],row[k+1],pq[k+1],pq[k]);pq=row}}
      at(mm(T3(0,.27,.965),RX(-.18)),()=>{rbox(.42,.24,.04,.03,X.clean);box3(0,0,.02,.36,.05,.02,.01,X.blue);box3(0,-.06,.02,.36,.02,.02,.005,X.red)})});
    at(mm(T3(0,-2.35,-.25),scl(1.9,.95,.95)),()=>ball(1,X.cloth2,40));for(const s of[-1,1])at(mm(T3(s*.30,-1.34,.24),mm(RZ(s*.62),mm(RY(-s*.35),RX(-.5)))),()=>rbox(.62,.055,.40,.025,X.cloth2));tube([[-.5,-1.32,-.1],[0,-1.2,-.55],[.5,-1.32,-.1]],.12,X.cloth2,{seg:14});for(let i=0;i<3;i++)at(mm(T3(0,-1.62-i*.32,.62+i*.05),Z2()),()=>cyl(.04,.03,X.tub,.008,16));
    // the back of the truck: shelves and trays
    box3(0,0,-4.4,14,12,.2,.05,X.alu2);for(const y of[-1.6,1.1])box3(0,y,-3.4,12,.12,1.9,.04,X.galv);for(let i=0;i<9;i++){const x=-4.4+(i%5)*2.1,y=i<5?-1.5:1.2;box3(x,y+.45,-3.1,1.8,.85,1.4,.05,X.tub);for(let k=0;k<6;k++)box3(x-.6+k*.24,y+.85,-3.1,.08,.6+h1(i*9+k)*.3,1.2,.01,X.env)}for(const x of[-2.9,2.9])box3(x,0,-2.2,.18,12,.4,.05,X.galv);
  }

  function build(){
    grp('base');
    // body: floor, rails, inner fenders, firewall, cowl, radiator support
    box3(0,-2.6,0,18,.3,20,.05,X.dark);for(const s of[-1,1])box3(s*3.6,-1.2,0,.9,1.2,15,.12,X.dark);box3(0,-1.3,3.9,8,.7,1.2,.15,X.dark);
    const F=[[-9,4.7],[-6.5,4.7],[-6.2,4.62],[-6.05,4.35],[-5.95,3.5],[-5.35,3.35],[-5.2,3.15],[-5.15,1.2],[-4.3,-.6],[-4.1,-2.6]];
    sheet(F.map(p=>[p[0],p[1]]),-8,8.2,X.paintD,6);sheet(F.map(p=>[-p[0],p[1]]).reverse(),-8,8.2,X.paintD,6);
    for(const s of[-1,1]){for(let i=0;i<6;i++)bolt(s*5.65,3.44,-4.7+i*1.9,.12,X.zinc);for(let i=0;i<5;i++)box3(s*5.14,2.2,-4+i*2,.16,1.4,.5,.07,X.paintD);tube([[s*6.55,4.78,-8],[s*6.55,4.78,0],[s*6.55,4.78,8]],.13,X.rubber,{seg:8})}
    box3(0,1.6,-6.5,12.4,7.2,.4,.06,X.paintD);
    for(let i=0;i<5;i++)for(let k=0;k<2;k++)box3(-3.95+i*1.98,1.3+k*2,-6.22,1.96,1.98,.34,.16,X.insul);
    for(let i=0;i<5;i++)for(let k=0;k<2;k++)move(-3.95+i*1.98,1.3+k*2,-6.05,()=>at(RX(Math.PI/2),()=>cyl(.13,.04,X.steel,.01,14)));
    box3(0,5.05,-7.5,13.5,.34,2.3,.12,X.paint);for(let i=0;i<13;i++)box3(-3+i*.5,5.24,-8,.2,.06,.7,.03,X.rubber);tube([[-6.2,5.28,-6.42],[0,5.3,-6.42],[6.2,5.28,-6.42]],.13,X.rubber,{seg:10});
    at(mm(T3(0,5.3,-7.0),RX(.35)),()=>{rbox(3.3,.06,.82,.03,X.alu,topUV('plate'));for(const s of[-1,1])bolt(s*1.52,.02,0,.06,X.steel)});
    box3(0,3.75,7.2,12.6,.5,1.1,.14,X.plastic);box3(0,4.02,6.95,2,.1,.6,.04,X.steel);at(T3(0,4.05,6.95),()=>{tube([[-.5,.05,0],[-.3,.25,0],[.3,.25,0],[.5,.05,0]],.06,X.steel)});for(let i=0;i<7;i++)bolt(-4.8+i*1.6,4,7.35,.11);
    box3(3.6,4.015,7.05,2.2,.02,1.0,.005,X.clean,topUV('label'));
    // radiator, shroud, fan
    box3(-.2,1.2,6.2,8.6,3.6,.5,.05,X.fin);for(let i=0;i<70;i++)box3(-4.3+i*.119,2.95,6.2,.03,.5,.52,.008,X.fin);
    box3(-.2,3.32,6.2,9,.56,.78,.2,X.plastic);for(let i=0;i<17;i++)box3(-4.4+i*.525,3.32,5.8,.08,.5,.06,.02,X.plastic);move(-2.4,3.55,6.2,()=>{cyl(.36,.12,X.steel);move(0,.12,0,()=>lathe([[.42,0],[.44,.04],[.44,.13],[.36,.18],[0,.2]],X.steel,20));move(0,.36,0,()=>rbox(.95,.09,.2,.04,X.steel))});
    at(mm(T3(.4,1.55,5.55),RX(-Math.PI/2)),()=>{lathe([[2.18,-.25],[2.26,-.25],[2.26,.45],[2.5,.5],[2.5,.42],[2.18,.38],[2.18,-.25]],X.plastic,48)});
    at(mm(T3(.4,1.55,5.05),RX(Math.PI/2)),()=>{cyl(.62,.3,X.castAl,.06);for(let i=0;i<14;i++)at(RY(i*.449),()=>box3(.42,.32,0,.36,.12,.04,.01,X.castAl));for(let i=0;i<6;i++)at(mm(RY(i*1.047+.25),T3(1.3,.12,0)),()=>at(RX(.5),()=>rbox(1.5,.07,.72,.03,X.plastic)))});
    // block, head, valve cover
    box3(.9,.4,0,2.5,2.6,6.6,.2,X.cast);box3(1,2.1,0,2.0,.95,6.7,.14,X.cast);for(let i=0;i<4;i++)bolt(-.1,2.62,-2.7+i*1.75,.15,X.steel);
    box3(1,2.62,0,1.98,.1,6.6,.04,X.rubber);box3(1,2.73,0,2.0,.12,6.6,.05,X.cover);box3(1,3.13,0,1.62,.85,6.15,.32,X.cover);for(let i=0;i<3;i++)box3(1,3.56,-.6-i*.85,1.15,.07,.32,.034,X.cover);
    for(const s of[-1,1])for(let i=0;i<4;i++)bolt(1+s*.9,2.79,-2.75+i*1.84,.11,X.zinc);
    move(1,3.54,2.2,()=>{cyl(.42,.12,X.steel);move(0,.12,0,()=>{lathe([[.46,0],[.48,.05],[.48,.2],[.42,.26],[0,.28]],X.plastic,26);for(let i=0;i<12;i++)at(RY(i*.5236),()=>box3(.48,.12,0,.07,.18,.09,.025,X.plastic));box3(0,.33,0,.62,.14,.16,.05,X.plastic)})});
    move(.85,3.5,-2.55,()=>{lathe([[.24,0],[.24,.14],[.16,.18],[.16,.38],[0,.4]],X.rubber);tube([[0,.34,0],[-.1,.75,.1],[-.8,.85,.5],[-1.35,.45,1.15],[-1.5,.1,1.5]],.12,X.hose)});
    // intake manifold
    box3(-1,2.32,-.3,1.7,.75,1.9,.22,X.castAl);for(const z of[-2.3,-.85,.75,2.1])tube([[-1,2.2,-.3+z*.25],[-.75,2.3,z*.8],[-.2,2.15,z],[.15,2.05,z]],.36,X.castAl,{seg:16,n:7});box3(.02,2.05,-.1,.2,.95,5.6,.07,X.castAl);for(const z of[-3,-1.55,0,1.45,2.8])bolt(-.1,2.35,z,.14,X.zinc,RZ(1.57));
    // throttle body
    box3(-1,2.76,-.3,1.95,.16,1.75,.07,X.alu);for(const s of[-1,1])for(const q of[-1,1])bolt(-1+s*.8,2.84,-.3+q*.7,.12);
    move(-1,2.84,-.3,()=>{lathe([[.6,.05],[.62,.9],[.7,1.0],[.8,1.0],[.84,.95],[.84,.7],[.92,.64],[.92,.3],[.86,.2],[.9,0]],X.castAl,44);
      at(mm(T3(0,.12,0),RZ(.07)),()=>cyl(.6,.035,X.brass,.008,36));at(mm(T3(-1.05,.14,0),RZ(-1.57)),()=>cyl(.055,2.1,X.steel,.01,12));
      box3(0,.75,-.45,.34,.34,.72,.09,X.castAl);box3(0,.72,0,.54,.3,.54,.12,X.castAl);box3(0,.78,.5,.16,.14,.5,.04,X.castAl);
      box3(1.1,.16,0,.3,.55,.5,.07,X.plastic);move(1.1,.16,.36,()=>at(RX(1.57),()=>plug(X.plastic,.32)));
      box3(-.3,.5,.98,.62,.5,.36,.08,X.castAl);
      box3(-.98,.55,-.2,.4,.5,.6,.08,X.castAl);for(const z of[-.25,.18]){at(mm(T3(-1,.3,z-.45),RX(-1.57)),()=>{hex(.2,.26,X.brass);move(0,.26,0,()=>hex(.16,.22,X.steel))})}
      for(const a of[.7,2.4,3.9,5.5])at(RY(a),()=>bolt(.73,.99,0,.05,X.steel))});
    tube([[.12,3,-.3],[.3,3.15,-.9],[.0,3.4,-2.6],[-.5,3.6,-4.6],[-.7,3.4,-6.2]],.06,X.rubber);box3(.12,3,-.3,.07,.5,.34,.03,X.zinc); // throttle cable
    // steel fuel lines, rubber joints, the test port
    for(const[o,r]of[[0,.105],[.42,.085]]){tube([[-2.05+o,3.14,-1.15],[-2.05+o,3.12,-1.7],[-2.12+o*.8,2.85,-2.3],[-2.2+o,2.8,-3.3]],r,X.steel);hoseC([[-2.2+o,2.8,-3.2],[-2.25+o,2.78,-3.9],[-2.35+o,2.5,-4.8]],r+.07,X.hose);tube([[-2.35+o,2.52,-4.7],[-2.4+o,2.1,-5.4],[-2.4+o,1.2,-5.9]],r,X.steel)}
    move(-2.13,2.84,-2.62,()=>{rbox(.34,.36,.5,.06,X.brass);move(0,.16,0,()=>{hex(.16,.12,X.brass);move(0,.12,0,()=>cyl(.1,.2,X.brass,.02,16))})});box3(-1.96,2.72,-2.95,.95,.1,.24,.04,X.zinc);bolt(-1.55,2.78,-2.95,.1);
    // thermostat housing, sensor boss, radiator hose
    move(-.12,2.5,3.35,()=>{box3(0,.1,-.05,1.3,.3,1,.12,X.castAl);lathe([[.6,.2],[.56,.35],[.44,.55],[.42,.8],[0,.95]],X.castAl,26);bolt(.5,.25,-.35,.13);bolt(.42,.25,.32,.13)});box3(-.62,2.8,2.95,.62,.5,.6,.14,X.castAl);
    tube([[-.12,3.1,3.35],[.15,3.24,3.85],[.45,3.28,4.2]],.33,X.castAl,{seg:18});hoseC([[.35,3.27,4.05],[1.1,3.42,4.65],[2.2,3.42,5.1],[3.1,3.3,5.75]],.41,X.hose,{seg:20});tube([[2.95,3.3,5.6],[3.35,3.3,6]],.33,X.plastic);
    // distributor and leads
        for(let i=0;i<4;i++){const a=i*1.57,s=[-2.35+Math.cos(a)*.38,2.95,1.75+Math.sin(a)*.38],z=-2.5+i*1.5;tube([[s[0],s[1]-.25,s[2]],[s[0],s[1]+.22,s[2]],[-1.25+i*.05,3.62+i*.06,1.5+i*.22],[-.05,3.72,1.18+i*.2],[.6,3.78,1.05+i*.17],[1.5,3.74,.9+i*.17],[2.02,3.3,z*.55+.45],[2.12,2.5,z]],.095,X.rubber,{seg:10,n:9});along([2.1,2.75,z],[.05,-1,0],()=>cyl(.17,.55,X.rubber,.05,14))}
    box3(.95,3.68,1.32,.3,.24,.95,.06,X.plastic);
    tube([[-2.35,2.7,1.75],[-2.35,3.2,1.8],[-2.75,3.1,1.1],[-2.85,2.5,.5]],.1,X.rubber);
    // exhaust manifold
    for(const z of[-2.4,-.8,.8,2.3])tube([[1.95,2.05,z],[2.35,2.1,z],[2.75,1.9,z*.82]],.34,X.rust,{seg:16,n:7});tube([[2.8,1.8,-2.15],[2.85,1.85,-.6],[2.85,1.88,.8],[2.8,1.8,2.05]],.44,X.rust,{seg:20});tube([[2.85,1.7,.35],[3,1.1,.45],[3.05,.1,.2],[2.9,-1.6,-.8]],.42,X.rust,{seg:18});
    for(const z of[-3,-1.6,0,1.55,2.85])bolt(2.0,2.4,z,.15,X.rust,RZ(-1.2));box3(2.86,2.3,1.35,.6,.3,.6,.12,X.rust);
    at(mm(T3(2.9,2.38,-1),RZ(-.12)),()=>{rbox(.95,.05,2.4,.024,X.rust);for(let i=0;i<4;i++)box3(0,.05,-.85+i*.56,.7,.07,.14,.03,X.rust);bolt(0,.05,-.25,.12,X.rust)});
    // alternator, pulleys, belt
    box3(-2.35,2.95,3.9,.3,.4,1,.08,X.cast);bolt(-2.35,3.15,4.15,.14);
    at(mm(T3(.4,1.55,4.4),RX(Math.PI/2)),()=>lathe([[0,0],[.85,0],[.85,.08],[.68,.2],[.68,.3],[.85,.42],[.85,.5],[0,.5]],X.steel,34));
    for(const s of[0,1]){const pts=s?[[-2.35,2.29,4.98],[-1.1,2.36,4.8],[.4,2.28,4.66]]:[[-2.42,1.51,4.98],[-1.1,1.2,4.8],[.25,.85,4.66]];tube(pts,.13,X.rubber,{seg:8})}
    // battery
        // washer bottle, overflow tank
    at(mm(T3(4.4,2.75,2.3),scl(1.15,1.15,1.15)),()=>{const TK=[[0,-1.35],[.62,-1.3],[.95,-.7],[1.0,.35],[.72,1.0],[.4,1.2],[0,1.22]];at(scl(.98,1,1.25),()=>lathe(TK,X.tank,8));at(scl(.99,1,1.26),()=>lathe([[.63,-1.3],[.955,-.7],[.975,-.25]],X.blueF,8));move(-.1,1.2,.25,()=>{cyl(.36,.16,X.tank);move(0,.16,0,()=>lathe([[.42,0],[.42,.16],[.36,.2],[0,.21]],X.boxG,22))});tube([[-.5,1.0,-.3],[-.9,1.3,.4],[-.2,1.25,1.1],[.7,.9,.9]],.045,X.rubber)});
    box3(3.7,1.0,.6,1.5,.7,1.7,.08,X.plastic);for(let i=0;i<8;i++)box3(3.35+(i%2)*.3,1.4,.0+i*.18,.16,.12,.1,.02,[X.red,X.blue,X.orange,X.yellow][i%4]); // the fuse box, under the washer tank
    box3(3.05,2.75,-4.25,1.75,2.3,1.0,.05,X.boxG);box3(3.05,2.75,-4.8,1.9,2.4,.3,.05,X.plastic);at(mm(T3(3.3,3.9,-5.35),RX(1.57)),()=>lathe([[0,-.6],[1.0,-.6],[1.12,-.4],[1.12,.5],[0,.6]],X.plastic,32));
    box3(4.75,2.6,-4.3,1.2,2.4,1.9,.12,X.plastic);box3(4.75,3.85,-4.0,1.1,.06,.2,.02,X.steel);box3(-.55,4.15,-5.75,6.2,1.0,.75,.14,X.plastic);
    tube([[2.0,3.7,-4.6],[2.3,2.6,-3.3],[2.55,1.6,-2.4]],.1,X.steel);tube([[5.0,4.05,6.9],[4.95,5.2,1],[4.9,6.4,-6.4]],.05,X.steel); // brace, hood prop
    // brake booster and master cylinder (right-hand drive)
    at(mm(T3(-3.75,3.05,-6.0),RX(Math.PI/2)),()=>{lathe([[1.35,0],[1.38,.2],[1.38,.32],[1.2,.55],[.8,.78],[.4,.85],[0,.85]],X.cover,40);move(0,.8,0,()=>{cyl(.36,1.5,X.cast,.06);for(const s of[-1,1])move(s*.55,.02,0,()=>hex(.13,.16,X.zinc))})});
    for(const[x,y,z]of[[-3.85,3.75,-4.75],[-4.1,3.45,-3.55]])move(x,y,z,()=>{rbox(1.0,.5,.72,.16,X.resv);box3(0,.3,0,1.12,.16,.84,.07,X.plastic);box3(0,.4,0,.8,.08,.54,.04,X.plastic)});move(-3.2,2.9,-3.2,()=>{rbox(.4,.75,.5,.08,X.brass);for(const s of[-1,1])move(s*.12,.38,0,()=>hex(.11,.16,X.brass))});for(const k of[0,1,2])tube([[-3.75,3.1,-4.2+k*.3],[-3.4,3.6+k*.1,-3.9+k*.2],[-3.05+k*.1,3.6,-3.5+k*.1],[-3.2+k*.08,3.1,-3.2]],.05,X.brass);tube([[-3.4,3,-4.4],[-3.05,2.9,-4],[-2.95,2.2,-4.2],[-3.1,1,-5]],.06,X.brass);tube([[-3.4,3,-5],[-3.1,3.05,-4.6],[-2.8,2.4,-4.9],[-2.9,1,-5.4]],.06,X.brass);
    // vapor canister
    at(mm(T3(-4.25,1.15,4.45),mm(scl(.88,.88,.88),T3(4.15,-1.15,-2.9))),()=>{move(-4.15,1.15,2.9,()=>{lathe([[0,0],[.95,0],[1.02,.08],[1.02,1.75],[1.06,1.78],[1.06,1.9],[.98,1.97],[.6,2.05],[0,2.08]],X.plastic,40);for(let i=0;i<18;i++)at(RY(i*.349),()=>box3(1.02,.9,0,.05,1.5,.07,.02,X.plastic));lathe([[1.07,.95],[1.1,.95],[1.1,1.2],[1.07,1.2]],X.zinc,40);for(const[x,z]of[[.5,.45],[-.55,.5]])move(x,1.95,z,()=>cyl(.13,.4,X.plastic,.03,14))});
    tube([[-3.65,3.4,3.35],[-3.55,3.8,3.6],[-3.9,3.9,4.6],[-4.7,3.3,5.4]],.13,X.hose);tube([[-4.7,3.4,3.4],[-4.95,3.7,3.3],[-5.05,3.6,2],[-5,2.6,.6]],.13,X.hose);});
    // heater hoses, wiring, vacuum lines, dipstick
    hoseC([[.35,2.7,-3.35],[.4,3.15,-3.9],[1.1,3.5,-4.9],[1.5,3.4,-6.0]],.27,X.hose,{seg:16});hoseC([[1.4,2.4,-3.45],[1.7,2.8,-4],[2.2,3.1,-4.8],[2.35,3.05,-6.0]],.27,X.hose,{seg:16});
    tube([[-5.3,3.6,-5.9],[-2.6,4.35,-5.75],[.2,4.4,-5.75],[2.8,4.3,-5.75],[5.2,3.7,-5.2],[5.35,3.6,-1.5]],.2,X.loom,{rib:.03,ribs:.16,seg:12});
    tube([[-.6,4.36,-5.72],[-.35,4.1,-4.4],[-.35,3.75,-2.9],[-.05,3.5,-1.7],[.25,3.35,-.4],[.05,3.4,1.4],[-.25,3.55,2.4]],.14,X.loom,{rib:.024,ribs:.13,seg:10});
    tube([[2.6,4.3,-5.7],[3.3,3.6,-4.4],[3.25,3.2,-1.6],[3.42,3.0,.5],[3.4,3.0,2.4]],.13,X.loom,{rib:.024,ribs:.13,seg:10});
    tube([[-.25,3.5,2.35],[-.45,3.75,2.65],[-.62,3.75,2.92]],.06,X.rubber);tube([[3.42,3.0,1.8],[3.3,3.5,1.7],[3.1,3.55,1.55]],.05,X.rubber);
    for(const[a,b,c]of[[[-1.75,3.1,.35],[-2.5,3.7,.2],[-3.1,3.3,-1.2]],[[-1.6,3.0,.5],[-2.2,3.4,.95],[-3,2.8,.5]]])tube([a,b,c,add(c,[-.4,-1,-1])],.075,X.hose);
    tube([[2.25,.6,3.1],[2.35,2.2,3.15],[2.3,3.35,3.2]],.09,X.steel);tube([[2.3,3.3,3.2],[2.3,3.6,3.2],[2.08,3.85,3.2],[2.3,4.12,3.2],[2.52,3.85,3.2],[2.32,3.6,3.2]],.055,X.yellow,{seg:10});
    for(const p of[[-2.6,4.35,-5.75],[1.6,4.36,-5.75]])along(p,[1,0,0],()=>lathe([[.2,-.07],[.24,-.07],[.24,.07],[.2,.07]],X.plastic,18));
    // relays on the left fender, ground strap
    for(let i=0;i<3;i++){box3(-5.55,3.62,-3.4+i*-.62,.5,.5,.5,.06,i===1?X.steel:X.plastic);}
    // the air cleaner. It comes off when you work under it.
    grp('ac');at(T3(-1,4.8,-.3),()=>{const uv=p=>uvr('lid',p[0]/3.3+.5,p[2]/3.3+.5);lathe([[1.5,-.18],[1.62,-.16],[1.64,-.1],[1.64,0],[1.58,.07],[1.42,.08],[1.36,.03],[.42,.03],[.34,.09],[.2,.1],[0,.1]],X.cover,64,uv);cyl(.07,.24,X.steel,.02,14);move(0,.14,0,()=>{hex(.13,.1,X.zinc)})});
    move(-1,4.8,-.3,()=>{lathe([[.9,-1.0],[1.45,-.95],[1.55,-.85],[1.55,-.12]],X.cover,56);lathe([[1.56,-.5],[1.6,-.48],[1.6,-.42],[1.56,-.4]],X.cover,56)});
    at(mm(T3(1.35,4.28,.1),RY(-.12)),()=>{rbox(3.0,.62,1.05,.16,X.cover);for(let i=0;i<4;i++)box3(-.3,.32,-.33+i*.2,1.9,.05,.07,.02,X.cover);move(.9,.3,0,()=>{lathe([[.42,0],[.42,.14],[.34,.22],[0,.24]],X.cover,28);cyl(.07,.3,X.steel,.02,12)})});
    tube([[2.6,4.3,.3],[2.8,4.15,1.4],[2.78,3.95,2.9],[3.2,3.75,4.6],[3.9,3.5,6.6]],.42,X.hose,{rib:.035,ribs:.2,seg:24});tube([[-1.9,4.0,-.6],[-2.3,3.6,-1.6],[-2.6,3.0,-2.6]],.1,X.hose);
    // the two lines across the front, red and black
    grp('lines');tube([[-3.15,1.2,5.45],[-3.15,3.2,5.1],[-2.5,4.15,3.9],[-.8,4.35,2.9],[1.0,4.15,2.9],[2.3,3.7,3.4],[3.3,3.6,3.3]],.17,X.redH,{seg:16,n:14});tube([[-3.4,1.2,4.9],[-3.2,3.5,4.5],[-2.3,4.3,3.4],[-.6,4.5,2.45],[1.1,4.25,2.5],[2.3,3.8,3.0],[3.3,3.7,2.9]],.17,X.hose,{seg:16,n:14});box3(-1.5,4.45,2.95,.22,.55,1.0,.05,X.rust);for(const z of[3.3,2.9])move(3.3,3.6,z,()=>hex(.2,.2,X.zinc));
    // replaceable parts and what plugs into them
    rep('alt',()=>{at(mm(T3(-2.35,1.9,4.05),RX(Math.PI/2)),()=>{lathe([[0,-1],[.55,-1],[.8,-.85],[.92,-.6],[.92,-.12],[.98,-.08],[.98,.08],[.92,.12],[.92,.5],[.76,.72],[.4,.78],[0,.78]],X.castAl,34);for(let i=0;i<20;i++)at(RY(i*.314),()=>{box3(.88,.45,0,.16,.34,.07,.02,X.castAl);box3(.62,.7,0,.36,.12,.06,.02,X.castAl)});for(let i=0;i<4;i++)at(RY(i*1.57+.5),()=>bolt(.98,-.1,0,.08));move(0,.78,0,()=>lathe([[.2,0],[.5,.04],[.5,.1],[.36,.18],[.36,.3],[.5,.38],[.5,.44],[.15,.46],[.15,.6],[0,.6]],X.steel,28))});});
    rep('bat',()=>{move(-4.25,2.2,1.1,()=>{rbox(1.72,1.9,2.7,.07,X.plastic);box3(0,1,0,1.78,.16,2.76,.06,X.plastic);box3(.1,1.085,.15,1.1,.02,1.35,.004,X.clean,topUV('batt'));for(const[z,m]of[[-1.02,X.red],[1.05,null]])move(.45,1.08,z,()=>{cyl(.17,.26,X.steel,.03,18);box3(0,.18,0,.5,.18,.42,.06,X.brass);bolt(.24,.2,0,.09);if(m)tube([[0,.22,0],[.4,.42,z*.3],[.75,.1,z*.8],[.95,-1.1,z*1.2]],.13,m,{seg:12})});box3(0,1.16,1.02,.2,.09,.2,.03,X.plastic);tube([[-.95,1.18,.62],[0,1.22,.62],[.95,1.18,.62]],.05,X.zinc)});});
    rep('mod',()=>{move(-2.35,1.4,1.75,()=>{cyl(.4,.8,X.castAl);move(0,.8,0,()=>{lathe([[.64,0],[.66,.06],[.62,.4],[.5,.52],[0,.55]],X.cap,30);for(let i=0;i<5;i++){const a=i*1.2566,r=i===4?0:.36,q=i===4?0:a;move(Math.cos(i*1.57)*(i===4?0:.38),.5,Math.sin(i*1.57)*(i===4?0:.38),()=>cyl(.12,.32,X.cap,.03,14))}})});});
    rep('coil',()=>{box3(-2.85,2.1,.4,.8,.85,.7,.1,X.plastic);});
    rep('egr',()=>move(-.9,2.72,-1.75,()=>{box3(0,0,0,.8,.3,.7,.08,X.castAl);move(0,.12,0,()=>{cyl(.22,.42,X.castAl);move(0,.4,0,()=>lathe([[.2,0],[.55,.06],[.6,.12],[.6,.2],[.5,.32],[.2,.38],[0,.38]],X.zinc,34))});tube([[.1,.86,0],[.4,.96,.1],[.9,.8,.5]],.06,X.hose)}));
    rep('iac',()=>at(mm(T3(-1.3,3.34,.82),RX(1.57)),()=>{cyl(.27,.62,X.steel,.03);move(0,.6,0,()=>{lathe([[.28,0],[.28,.12],[.2,.18],[0,.18]],X.zinc,22);move(0,.2,0,()=>rbox(.36,.24,.3,.05,X.plastic))})}));
    rep('gnd',()=>{tube([[-3.75,3.62,2.1],[-3.2,3.75,2.45],[-2.3,3.45,2.95],[-1.35,2.6,3.2],[-.5,2.3,3.4]],.15,X.rubber,{seg:14});bolt(-.5,2.4,3.4,.15);move(-3.78,3.52,2.12,()=>{cyl(.2,.24,X.brass,.03,18)})});
    grp('corr');for(let i=0;i<46;i++){const a=h1(i)*6.28,r=.12+h1(i+99)*.26;move(-3.8+Math.cos(a)*r,3.48+h1(i*3)*.22,2.15+Math.sin(a)*r,()=>ball(.045+h1(i*7)*.06,mat([.34,.52,.44],.9,0,0,0,.4,30),8))}
    rep('relay',()=>{box3(-4.55,4.05,-2.1,.62,.5,.5,.06,X.plastic);box3(-4.55,3.72,-2.1,.5,.2,.4,.04,X.dark);bolt(-4.1,3.85,-2.1,.09);tube([[-4.55,3.7,-2.0],[-4.6,3.3,-1.75],[-4.2,2.9,-1.3]],.08,X.hose)});
    grp('mEcm');meter(mm(T3(-1.3,4.6,4.3),mm(RY(.1),RX(-.85))),[-.2,3.05,3.3],[1.95,2.75,2.95],.75);
    grp('mBat');meter(mm(T3(-2.0,4.9,2.9),mm(RY(-.1),RX(-.75))),[-3.8,3.75,2.15],[-3.8,3.75,.08],.85);
    grp('mAlt');meter(mm(T3(-.4,4.5,4.9),mm(RY(.1),RX(-.85))),[-1.7,2.3,5.0],[-2.35,3.15,3.6],.8);
    grp('mGnd');meter(mm(T3(-1.4,4.9,4.4),mm(RY(-.2),RX(-1.05))),[-.6,2.5,3.4],[-3.78,3.75,2.15],.8);
    grp('mDis');meter(mm(T3(-3.9,4.3,3.9),mm(RY(-.1),RX(-.85))),[-2.75,2.1,2.0],[-2.1,2.15,2.35],.8);
    grp('mCoi');meter(mm(T3(-4.1,4.5,1.9),mm(RY(-.1),RX(-.9))),[-3.1,2.55,.65],[-2.65,2.55,.65],.7);
    grp('dEgr');tube([[-.75,3.6,-1.7],[-.4,4.1,-1.4],[.3,4.3,-1.0]],.06,X.hose);dialG(mm(T3(.75,4.35,-.7),RX(.75)),.72);
    grp('prop');tube([[.12,3.25,-.1],[.5,3.9,.7],[1.2,4.3,1.4]],.12,X.orange);
    grp('dip');tube([[2.3,3.6,3.2],[2.5,6,3.6],[1.2,9,3.0],[-1.5,11.5,4.0]],.04,X.steel,{seg:8,n:14});
    for(const[k,f]of[['inj',inject],['reg',regul],['ect',coolS],['purge',purgeV],['o2',oxy]]){const g=k==='purge'?h=>at(mm(T3(-4.25,1.15,4.45),mm(scl(.88,.88,.88),T3(4.15,-1.15,-2.9))),h):h=>h();grp(k+'0');g(()=>f(m=>m));grp(k+'1');g(()=>f(fresh))}
    grp('conIn');move(-1,4.12,-.3,()=>{plug(X.plastic,.4);tube([[0,.4,0],[.1,.62,-.2],[.5,.5,-.9],[.35,.0,-1.5]],.07,X.rubber)});
    grp('conOut');at(mm(T3(.15,3.75,-1.25),mm(RZ(-1.1),RY(.5))),()=>plug(X.plastic,.4));tube([[.45,3.95,-1.35],[.6,4.05,-1.7],[.3,3.6,-2.2]],.07,X.rubber);
    grp('pv');tube([[-3.68,3.22,4.36],[-3.35,3.75,3.7],[-3.0,3.85,2.6],[-2.45,3.7,1.1],[-1.75,3.25,.3]],.13,X.hose,{seg:14});
    grp('vacOn');tube([[2.0,3.62,-.1],[2.5,3.6,.1],[3.0,3.3,.0],[3.4,3.1,-.6]],.085,X.hose);
    grp('vacOff');tube([[2.2,3.95,.75],[2.75,3.75,.35],[3.1,3.4,.0],[3.4,3.1,-.6]],.085,X.hose);move(2,3.5,-.1,()=>cyl(.06,.25,X.brass,.02,12));
    // test tools
    grp('gauge');tube([[-2.13,3.1,-2.62],[-2.13,3.5,-2.62],[-2.2,3.9,-2.75]],.12,X.rubber);move(-2.13,3.12,-2.62,()=>hex(.18,.2,X.brass));
    at(mm(T3(-2.2,4.2,-3.0),mm(RX(.62),[.86,0,0,0,0,.86,0,0,0,0,.86,0,0,0,0,1])),()=>{const uv=p=>uvr('dial',p[0]/1.9+.5,p[2]/1.9+.5);lathe([[0,-.3],[.9,-.3],[1,-.2],[1.02,.06],[.96,.12],[.92,.05]],X.chrome,48);lathe([[.93,.02],[0,.021]],X.clean,48,uv)});
    grp('gun');at(mm(T3(1.0,4.2,3.55),mm(mm(RY(-.45),RX(.42)),[.74,0,0,0,0,.74,0,0,0,0,.74,0,0,0,0,1])),()=>{rbox(.72,.72,1.7,.16,X.yellow);box3(0,.02,-.9,.56,.56,.24,.1,X.plastic);at(mm(T3(0,0,-1.03),RX(-1.57)),()=>lathe([[.2,0],[.16,.06],[.1,-.05],[0,-.05]],X.chrome,20));box3(0,.37,.3,.6,.05,.78,.02,X.clean,topUV('lcd'));at(mm(T3(0,-.85,.6),RX(-.3)),()=>rbox(.5,1.4,.6,.16,X.plastic));box3(0,-.5,.1,.2,.4,.2,.06,X.red)});
    grp('clamp');at(mm(T3(-3.05,3.86,2.75),RY(.35)),()=>{for(const s of[-1,1]){box3(s*.32,.17*s,0,1.0,.09,.3,.04,X.orange);tube([[s*.7,.17*s,0],[s*1.2,.3*s+.1,.05],[s*1.9,.42*s+.2,.1]],.12,X.orange,{seg:12})}cyl(.09,.5,X.steel,.02,14)});
  }

  // ---- text, dials and handwriting, painted on a hidden 2D canvas
  let at2=null;
  function atlas(st){
    if(!at2){at2=document.createElement('canvas');at2.width=at2.height=1024}
    const c=at2.getContext('2d'),R2=(k,f)=>{const r=AT[k];c.save();c.beginPath();c.rect(...r);c.clip();c.translate(r[0],r[1]);f(r[2],r[3]);c.restore()};
    c.clearRect(0,0,1024,1024);c.textBaseline='middle';c.textAlign='center';
    const speck=(w,h,n,col)=>{c.fillStyle=col;for(let i=0;i<n;i++)c.fillRect(h1(i*3+1)*w,h1(i*5+2)*h,1+h1(i)*3,1+h1(i+9)*2)};
    R2('plate',(w,h)=>{c.fillStyle='#b9bbb8';c.fillRect(0,0,w,h);c.strokeStyle='#44464a';c.lineWidth=5;c.strokeRect(14,14,w-28,h-28);c.fillStyle='#17181b';c.font='bold 74px "Courier New",monospace';c.fillText(st.no,w/2,h/2+5);speck(w,h,160,'rgba(60,50,40,.35)')});
    R2('label',(w,h)=>{c.fillStyle='#d9d4c0';c.fillRect(0,0,w,h);c.fillStyle='#1c1c1c';c.font='bold 30px Arial,sans-serif';c.fillText('VEHICLE EMISSION CONTROL',w/2,30);c.font='20px Arial,sans-serif';c.textAlign='left';['2.5 LITER   4 CYL   TBI','SPARK TIMING: ELECTRONIC','IDLE: 750 RPM   AIR/FUEL 14.7:1','FUEL PRESSURE: 9 - 13 PSI','CAUTION: DO NOT ADJUST'].forEach((t,i)=>c.fillText(t,28,72+i*32));c.strokeStyle='#1c1c1c';c.lineWidth=3;c.strokeRect(8,8,w-16,h-16);speck(w,h,260,'rgba(70,50,25,.4)')});
    R2('batt',(w,h)=>{c.fillStyle='#14306b';c.fillRect(0,0,w,h);c.fillStyle='#e8e6dc';c.font='bold 60px Arial,sans-serif';c.fillText('12V',w/2,54);c.font='bold 22px Arial,sans-serif';c.fillText('LOWEST BID',w/2,104);c.fillStyle='#c33';c.fillRect(0,128,w,64);c.fillStyle='#fff';c.font='bold 19px Arial,sans-serif';c.fillText('DANGER: CORROSIVE',w/2,160);speck(w,h,220,'rgba(40,30,20,.5)')});
    R2('dial',(w,h)=>{c.fillStyle='#ece9dc';c.fillRect(0,0,w,h);c.translate(w/2,h/2);c.strokeStyle='#161616';c.fillStyle='#161616';const an=v=>-3.93+Math.min(30,v)/30*4.71;c.strokeStyle='#3c9a53';c.lineWidth=12;c.beginPath();c.arc(0,0,84,an(9),an(13));c.stroke();c.strokeStyle='#161616';
      for(let i=0;i<=30;i++){const a=an(i),b=i%5?98:88;c.lineWidth=i%5?2:4;c.beginPath();c.moveTo(Math.cos(a)*b,Math.sin(a)*b);c.lineTo(Math.cos(a)*108,Math.sin(a)*108);c.stroke();if(i%5===0){c.font='bold 23px Arial,sans-serif';c.fillText(i,Math.cos(a)*64,Math.sin(a)*64)}}
      c.font='bold 20px Arial,sans-serif';c.fillText('PSI',0,42);const a=an(st.psi);c.strokeStyle='#c21f1a';c.lineWidth=6;c.beginPath();c.moveTo(-Math.cos(a)*20,-Math.sin(a)*20);c.lineTo(Math.cos(a)*92,Math.sin(a)*92);c.stroke();c.beginPath();c.arc(0,0,10,0,7);c.fill()});
    R2('lcd',(w,h)=>{c.fillStyle='#8fa27c';c.fillRect(0,0,w,h);c.fillStyle='#10160c';c.font='bold 82px "Courier New",monospace';c.fillText(st.lcd,w/2,h/2+6)});
    if(st.cab){
      R2('clus',(w,h)=>{c.fillStyle='#07080a';c.fillRect(0,0,w,h);const dial=(x,y,r,n,step,lab,v)=>{c.strokeStyle=c.fillStyle='#cfe0c8';for(let i=0;i<=n;i++){const a=-3.93+i/n*4.71;c.lineWidth=i%step?2:4;c.beginPath();c.moveTo(x+Math.cos(a)*r*.86,y+Math.sin(a)*r*.86);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.stroke();if(i%step===0&&lab){c.font='bold '+Math.round(r*.19)+'px Arial,sans-serif';c.fillText(lab(i),x+Math.cos(a)*r*.66,y+Math.sin(a)*r*.66)}}const a=-3.93+v*4.71;c.strokeStyle='#e2502c';c.lineWidth=5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8);c.stroke();c.fillStyle='#1a1c1e';c.beginPath();c.arc(x,y,r*.1,0,7);c.fill()};
        dial(384,124,108,16,2,i=>i*5,0);c.fillStyle='#cfe0c8';c.font='bold 15px Arial,sans-serif';c.fillText('MPH',384,98);c.fillStyle='#000';c.fillRect(326,160,116,30);c.fillStyle='#e9ecdf';c.font='bold 27px "Courier New",monospace';c.fillText(st.odo,384,176);
        dial(134,120,76,4,1,i=>['E','','','','F'][i],st.fuel);dial(634,120,76,4,1,i=>['8','','13','','18'][i],st.volt);c.fillStyle='#cfe0c8';c.font='bold 15px Arial,sans-serif';c.fillText('FUEL',134,160);c.fillText('VOLTS',634,160);
        c.font='bold 15px Arial,sans-serif';c.fillStyle=st.cel?'#ffb52e':'#3a2a10';c.fillText('SERVICE ENGINE SOON',384,240);c.fillStyle=st.brk?'#ff3a28':'#38100c';c.fillText('BRAKE',134,240);c.fillStyle=st.volt<.45?'#ff3a28':'#38100c';c.fillText('GEN',634,240)});
      R2('mail',(w,h)=>{c.fillStyle='#d8d2c0';c.fillRect(0,0,w,h);c.fillStyle='#2a2836';c.textAlign='left';c.font='17px "Courier New",monospace';['VEHICLE MAINTENANCE','ROUTE 9'].forEach((t,i)=>c.fillText(t,16,24+i*20));c.font='bold 25px "Courier New",monospace';['UNIT 9','NIGHT SHIFT','STILL THERE'].forEach((t,i)=>c.fillText(t,120,112+i*30));c.save();c.translate(250,62);c.rotate(-.12);c.strokeStyle=c.fillStyle='#a5252a';c.lineWidth=3;c.strokeRect(-104,-22,208,44);c.font='bold 21px Arial,sans-serif';c.textAlign='center';c.fillText('RETURN TO SENDER',0,1);c.restore();speck(w,h,90,'rgba(60,50,40,.3)')});
      R2('tag',(w,h)=>{c.fillStyle='#b9a24a';c.fillRect(0,0,w,h);c.fillStyle='#1c1a12';c.font='bold 90px Arial,sans-serif';c.fillText('9',w/2,h/2+8)});
      R2('swl',(w,h)=>{c.fillStyle='#15171a';c.fillRect(0,0,w,h);c.fillStyle='#e5e5dc';c.font='bold 34px Arial,sans-serif';c.fillText('CARGO LAMP',w/2,h/2+3)});
    }else R2('lid',(w,h)=>{const pen=(t,x,y,s,col,rot=0)=>{c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.font='bold '+s+'px "Marker Felt","Segoe Print","Bradley Hand","Comic Sans MS","Comic Neue",cursive';c.fillText(t,0,0);c.restore()};
      const L6=[[300,150,46],[312,202,46],[404,272,42],[470,320,42],[384,478,37],[384,524,33]];(st.lid||[]).forEach((t,i)=>{if(t)pen(t,...L6[i],i<2?'#dfe2e4':i<4?'#d9b93a':'#a9b4c4',i<2?-.05:i<4?.03:-.02)});
      if(st.red){pen('TOMORROW',384,582,42,'#cf2a22',.02);pen(st.redT||'',384,628,40,'#cf2a22',.02);c.strokeStyle='#cf2a22';c.lineWidth=5;c.lineJoin='round';c.beginPath();for(let i=0;i<SIGN.length;i+=2)c.lineTo(330+SIGN[i]*1.8,684+SIGN[i+1]*1.7);c.stroke()}});
  }

  // ---- shaders
  const HEAD='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n';
  const NOISE=`float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fb(vec3 p){return ns(p)*.5+ns(p*2.03+7.)*.27+ns(p*4.1+3.)*.15+ns(p*8.3+1.)*.08;}`;
  const ENV=`uniform vec3 ek;vec3 env(vec3 d,float r){vec3 c=mix(vec3(.012,.013,.017),vec3(.085,.1,.115),smoothstep(-.35,1.,d.y))*ek.z;
    if(d.y>.02){vec2 p=d.xz/d.y;float w=.035+r*.75,k=.9/(1.+r*26.);for(int i=0;i<2;i++){float z=i==0?.34:-.75;c+=ek.x*vec3(.86,1.,.95)*17.*k*smoothstep(w,0.,abs(p.y-z)-.05)*smoothstep(.12+r,0.,abs(p.x)-1.5);}}
    float s=max(dot(d,normalize(vec3(.78,.62,.42))),0.);float e=mix(420.,5.,sqrt(r));return c+ek.y*vec3(1.,.56,.24)*pow(s,e)*mix(26.,.42,pow(r,.45));}`;
  const BRDF=`vec3 brdf(vec3 N,vec3 V,vec3 L,vec3 al,float ro,float me){vec3 Hh=normalize(V+L);float nl=max(dot(N,L),0.),nv=max(dot(N,V),.03),nh=max(dot(N,Hh),0.),vh=max(dot(V,Hh),0.),a=max(ro*ro,.02),a2=a*a,d=nh*nh*(a2-1.)+1.;
    vec3 f0=mix(vec3(.04),al,me),F=f0+(1.-f0)*pow(1.-vh,5.);float D=a2/(3.1416*d*d),k=a*.5,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);return (al*(1.-me)*(1.-F)/3.1416+F*D*G)*nl;}`;
  const FS_TRI='const vec2 q[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3));out vec2 uv;void main(){uv=q[gl_VertexID]*.5+.5;gl_Position=vec4(q[gl_VertexID],0,1);}';
  const SRC={
    geo:[`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec4 m;layout(location=4)in vec4 b;uniform mat4 vp;out vec3 P,N,C;out vec4 M,B;void main(){P=p;N=n;C=c;M=m;B=b;gl_Position=vp*vec4(p,1);}`,
      `in vec3 P,N,C;in vec4 M,B;uniform sampler2D at;uniform vec3 eye;uniform float oy;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;${NOISE}
      void main(){vec3 n=normalize(N);if(dot(n,eye-P)<0.)n=-n;vec3 al=C;float ro=M.x,me=M.y,gr=M.z,ru=M.w,bp=B.x,fq=B.y;
        float n1=fb(P*.9+3.),n2=fb(P*3.1),n3=fb(P*fq);
        if(B.z>=0.){vec4 t=texture(at,B.zw);al=mix(al,pow(t.rgb/max(t.a,.01),vec3(2.2)),t.a);me*=1.-t.a*.7;}
        float rm=smoothstep(.80-ru*.62,.92-ru*.55,n2*.65+n3*.35+ru*.12);
        vec3 rc=mix(vec3(.06,.024,.012),vec3(.21,.085,.034),smoothstep(.3,.7,n3));rc=mix(rc,vec3(.15,.12,.10),smoothstep(.5,.72,n1)*.6);
        al=mix(al,rc,rm);me*=1.-rm*.9;ro=mix(ro,.88,rm);
        float hi=length(fwidth(P))*fq;float bb=(bp*.6+rm*.5)*(1.-smoothstep(.35,1.1,hi));
        if(bb>.01){float e=.4/fq;vec3 q=P;float a0=n3;vec3 g=vec3(fb((q+vec3(e,0,0))*fq)-a0,fb((q+vec3(0,e,0))*fq)-a0,fb((q+vec3(0,0,e))*fq)-a0)/.4;g-=n*dot(g,n);n=normalize(n-g*bb);}
        float low=smoothstep(oy,oy-3.9,P.y),oil=gr*smoothstep(.40,.86,n2*.45+n1*.55+low*.42);al=mix(al,vec3(.017,.013,.010),oil*.86);ro=mix(ro,.36+n3*.25,oil*.7);me*=1.-oil*.75;
        float du=gr*smoothstep(.25,.95,n.y)*smoothstep(.3,.66,n1*.6+n3*.4)*(1.-oil*.6);al=mix(al,vec3(.21,.18,.14),du*.55);ro=mix(ro,.92,du*.7);me*=1.-du*.6;
        ro=clamp(ro+(n3-.45)*.22*step(.001,gr),.09,1.);al*=.86+n2*.28;
        o0=vec4(sqrt(clamp(al,0.,1.)),ro);o1=vec4(n,me);}`],
    depth:[`layout(location=0)in vec3 p;uniform mat4 vp;void main(){gl_Position=vp*vec4(p,1);}`,`void main(){}`],
    light:[FS_TRI,`in vec2 uv;uniform sampler2D g0,g1,gz;uniform sampler2DShadow sh;uniform mat4 iv,lv;uniform vec3 eye,ld,lc;uniform float dome;out vec4 o;${ENV}${BRDF}
      void main(){float z=texture(gz,uv).r;if(z>=1.){o=vec4(0);return;}vec4 a=texture(g0,uv),b=texture(g1,uv),w=iv*vec4(vec3(uv,z)*2.-1.,1);vec3 P=w.xyz/w.w,N=normalize(b.xyz),V=normalize(eye-P),al=a.rgb*a.rgb;float ro=a.a,me=b.a;
        vec4 s=lv*vec4(P+N*.045+ld*.02,1);float vis=texture(sh,vec3(s.xy*.5+.5,s.z*.5+.5-.0008));vec3 c=vec3(0);
        if(dome>.5){c=al*(1.-me)*lc*max(dot(N,ld),0.)/max(ld.y,.18)*vis;vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.);vec3 f0=mix(vec3(.04),al,me);vec4 rr=ro*vec4(-1,-.0275,-.572,.022)+vec4(1,.0425,1.04,-.04);float a4=min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y;vec2 AB=vec2(-1.04,1.04)*a4+rr.zw;c+=env(R,ro)*(f0*AB.x+AB.y)*(vis*.86+.14);c+=al*vec3(.016,.015,.014);}
        else c=brdf(N,V,ld,al,max(ro,.3),me)*lc*vis;
        o=vec4(min(c,vec3(30)),1);}`],
    out:[FS_TRI,`in vec2 uv;uniform sampler2D ac,g0,g1,gz;uniform sampler2DShadow sh;uniform mat4 iv,lv;uniform vec3 eye,fp;uniform float cnt,fade,t,flick,on;uniform vec4 dr[4];uniform vec2 px;uniform vec3 dot3;out vec4 o;${ENV}${BRDF}
      vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec3 c=texture(ac,uv).rgb/cnt;vec3 bl=(textureLod(ac,uv,4.).rgb+textureLod(ac,uv,5.5).rgb)/cnt*.5;c=mix(c,bl,.07)*flick;
        float z=texture(gz,uv).r;if(z<1.&&on>0.){vec4 a=texture(g0,uv),b=texture(g1,uv),w=iv*vec4(vec3(uv,z)*2.-1.,1);vec3 P=w.xyz/w.w,N=normalize(b.xyz),V=normalize(eye-P),L=fp-P;float d=length(L);L/=d;vec4 s=lv*vec4(P+N*.05,1);vec3 q=s.xyz/s.w;float r=length(q.xy),cone=smoothstep(.82,.12,r)*.75+smoothstep(.3,.0,r)*.5+smoothstep(.06,.0,abs(r-.42))*.07;
          float v=0.;for(int i=0;i<4;i++)v+=texture(sh,vec3(q.xy*.5+.5+(vec2(i&1,i>>1)-.5)*.0016,q.z*.5+.5-.0007));if(s.w>0.&&r<1.)c+=brdf(N,V,L,a.rgb*a.rgb,max(a.a,.16),b.a)*vec3(1.,.95,.86)*cone*v*.25*on*300./(d*d);}
        for(int i=0;i<4;i++)if(dr[i].z>0.){vec2 e=(uv-dr[i].xy)*px/dr[i].z;e.y*=e.y>0.?.62:1.;float r=dot(e,e);if(r<1.){vec3 n=vec3(e,sqrt(1.-r));vec3 R=reflect(vec3(0,0,-1),n);R=vec3(R.x,R.z*.8+R.y*.6,-R.y*.8+R.z*.6);float ed=smoothstep(1.,.75,r);c=mix(c,c*vec3(1.1,.75,.3)+vec3(.20,.09,.012)*(1.-n.z*.4)+env(R,.04)*.18,ed);}}
        if(dot3.z>0.){vec2 e=(uv-dot3.xy)*px;c+=vec3(1.,.04,.02)*(3.*smoothstep(dot3.z,0.,length(e))+.5*exp(-dot(e,e)/(dot3.z*dot3.z*14.)));}
        c=pow(aces(c*1.32),vec3(1./2.2));vec2 k=uv-.5;c*=1.-dot(k,k)*.62;c+=(fract(sin(dot(gl_FragCoord.xy+t*37.,vec2(12.99,78.23)))*43758.5)-.5)*.026;o=vec4(c*fade,1);}`]
  };
  let pr={},buf={},tex={},fb={},wW=0,wH=0,job=null;const cache=new Map(),SH=1024,JIT=8,PER=14,TOTAL=JIT*PER;
  function prog(k){const p=gl.createProgram();for(const[i,t]of[[0,gl.VERTEX_SHADER],[1,gl.FRAGMENT_SHADER]]){const s=gl.createShader(t);gl.shaderSource(s,HEAD+SRC[k][i]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(k+' '+gl.getShaderInfoLog(s));gl.attachShader(p,s)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(k+' '+gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}}
  function mkTex(w,h,ifmt,fmt,type,filt,mips){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,mips?7:1,ifmt,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:filt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
  function mkFb(cols,depth){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);cols.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));if(depth)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
    gl.drawBuffers(cols.length?cols.map((_,i)=>gl.COLOR_ATTACHMENT0+i):[gl.NONE]);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('framebuffer');return f}
  function drop(e){gl.deleteTexture(e.t);gl.deleteFramebuffer(e.f)}
  function size(){
    const r=cv.getBoundingClientRect(),w=Math.max(320,Math.min(900,Math.round(r.width*Math.min(3,devicePixelRatio||1)))),h=Math.round(w*1.25);
    if(w===wW)return;wW=w;wH=h;cg.width=w;cg.height=h;for(const e of cache.values())drop(e);cache.clear();job=null;
    for(const k of['g0','g1','gz'])if(tex[k])gl.deleteTexture(tex[k]);if(fb.g)gl.deleteFramebuffer(fb.g);
    tex.g0=mkTex(w,h,gl.RGBA8,0,0,gl.NEAREST);tex.g1=mkTex(w,h,gl.RGBA16F,0,0,gl.NEAREST);tex.gz=mkTex(w,h,gl.DEPTH_COMPONENT24,0,0,gl.NEAREST);fb.g=mkFb([tex.g0,tex.g1],tex.gz);
  }
  const upped={};
  function ensure(sc){ // build a scene and send it to the graphics chip
    if(!SCN[sc].names){const a=new Set(Object.keys(groups));SCN[sc].build();SCN[sc].names=Object.keys(groups).filter(k=>!a.has(k))}
    if(upped[sc])return;upped[sc]=true;
    for(const k of SCN[sc].names){const g=groups[k],a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,g.V||(g.V=new Float32Array(g.v)),gl.STATIC_DRAW);g.v=null;
      [[0,3,0],[1,3,3],[2,3,6],[3,4,9],[4,4,13]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,68,o*4)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.N||(g.N=new Uint32Array(g.i)),gl.STATIC_DRAW);g.i=null;buf[k]={a,n:g.N.length}}
    gl.bindVertexArray(null);
  }
  function init(){
    try{
      gl=cg.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)return;
      if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return;
      for(const k in SRC)pr[k]=prog(k);
      buf.none=gl.createVertexArray();tex.at=gl.createTexture();
      for(const k of['sh','fl']){tex[k]=mkTex(SH,SH,gl.DEPTH_COMPONENT24,0,0,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);fb[k]=mkFb([],tex[k])}
      wW=0;size();ok=true;
    }catch(e){ok=false;console.warn('Engine bay: using the drawn version. '+e.message)}
  }
  cg.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;cg.style.visibility='hidden'});
  cg.addEventListener('webglcontextrestored',()=>{pr={};buf={};tex={};fb={};for(const k in upped)delete upped[k];cache.clear();job=null;atKey='';init()});

  // ---- cameras. sy lifts the subject above the menu rows. s is the scene it belongs to.
  const CAM={
    engine:{e:[0,16.4,9.4],t:[0,2.3,-.15],f:.735,sy:.1},throttle:{e:[-1.5,9.6,3.7],t:[-1,3.35,-.35],f:.62,sy:.36},fuel:{e:[-1.5,8.9,2.2],t:[-2.0,3.3,-2.7],f:.68,sy:.22},coolant:{e:[-1.5,7.4,7.2],t:[-.05,3.1,3.05],f:.68,sy:.32},
    canister:{e:[-2.9,8.6,8.6],t:[-3.7,2.8,4.0],f:.74,sy:.32},exhaust:{e:[4.1,8.4,5.6],t:[2.7,2.3,.55],f:.72,sy:.34},lid:{e:[-.9,11.8,1.9],t:[-1,4.8,-.3],f:.52,sy:.06},
    battery:{e:[-2.3,9.8,6.1],t:[-3.4,3.4,1.4],f:.7,sy:.3},alternator:{e:[-1.4,8.4,9.6],t:[-2.0,2.5,4.2],f:.7,sy:.3},ground:{e:[-1.8,9.2,8.0],t:[-2.7,3.1,2.9],f:.7,sy:.3},iac:{e:[-1.9,8.2,6.0],t:[-1.1,3.3,.6],f:.6,sy:.36},egr:{e:[.7,9.6,-.9],t:[-.7,3.2,-1.75],f:.62,sy:.34},
    dist:{e:[-2.7,8.4,7.4],t:[-2.8,2.7,2.2],f:.66,sy:.32},relay:{e:[-3.4,8.2,.6],t:[-4.3,3.8,-2.4],f:.6,sy:.3},coil:{e:[-2.9,7.6,5.5],t:[-3.0,2.5,.8],f:.62,sy:.34},
    front:{s:'front',e:[-3.6,2.2,15.5],t:[.2,.1,0],f:.72,sy:.42},rear:{s:'rear',e:[3.6,2.0,15.5],t:[.3,-.2,0],f:.72,sy:.34},
    under:{s:'under',e:[-1.2,1.0,14.0],t:[-.6,3.3,-3],f:.92,sy:-.2},ufilter:{s:'under',e:[-2.6,1.0,10.8],t:[-3.4,3.6,6.2],f:.74,sy:.3},utank:{s:'under',e:[-2.6,.9,8.6],t:[-4.2,3.55,2.8],f:.74,sy:.32},ucable:{s:'under',e:[.8,1.0,5.6],t:[2.9,2.7,-2.6],f:.86,sy:.3},
    cab:{s:'cab',e:[-.3,8.3,8.4],t:[-.7,4.6,-2.4],f:.92,sy:.08},fuse:{s:'cab',e:[3.6,5.4,3.6],t:[4.2,3.0,-1.5],f:.78,sy:.32},lamp:{s:'cab',e:[4.0,5.0,2.4],t:[4.4,3.75,-1.6],f:.6,sy:.34},key:{s:'cab',e:[2.4,5.6,4.4],t:[2.1,2.6,-.7],f:.72,sy:.3},dash:{s:'cab',e:[1,7.4,2.6],t:[1,3.9,-1.6],f:.8,sy:.1},
    face:{s:'face',e:[.16,-.12,5.3],t:[0,-.16,0],f:.44,sy:.27}
  };
  // each scene: how to build it, and where its light comes from
  const tubes=(a,b,i,k=1)=>({d:norm([(a-.5)*2.9,1,(i%2?.34:-.75)+(b-.5)*.16]),c:[.86,1,.95].map(v=>v*1.75*k*PER/5)});
  const lampL=(a,b,q,v,k=1)=>({d:norm([v[0]+(a-.5)*.24,v[1]+(b-.5)*.2,v[2]+(q-.5)*.24]),c:[1,.55,.25].map(x=>x*2.15*k*PER/3)});
  const domeL=(a,b,k=1)=>{const r=Math.sqrt(a*.96),f=b*6.2832,d=[r*Math.cos(f),Math.sqrt(1-r*r),r*Math.sin(f)],y=(.17+.2*d[1])*k;return{d,c:[y*.9,y,y*1.1].map(v=>v*PER/6),dome:1}};
  const SCN={
    eng:{build,ctr:[0,1.4,0],R:10.5,env:[1,1,1],li:(i,a,b,q)=>i<5?tubes(a,b,i):i<8?lampL(a,b,q,[.78,.62,.42]):domeL(a,b)},
    front:{build:buildFront,ctr:[0,0,0],R:12,env:[.8,.5,1],li:(i,a,b,q)=>i<5?{d:norm([(a-.5)*2.6-.3,1,.95+(b-.5)*.3]),c:[.86,1,.95].map(v=>v*1.3*PER/5)}:i<8?lampL(a,b,q,[-.75,.3,.6],.8):domeL(a,b)},
    rear:{build:buildRear,ctr:[0,0,0],R:12,env:[.8,.5,1],li:(i,a,b,q)=>i<5?{d:norm([(a-.5)*2.6+.3,1,.95+(b-.5)*.3]),c:[.86,1,.95].map(v=>v*1.3*PER/5)}:i<8?lampL(a,b,q,[.75,.3,.6],.8):domeL(a,b)},
    under:{build:buildUnder,ctr:[0,2,0],R:21,env:[0,.25,.55],li:(i,a,b,q)=>i<5?{d:norm([i%2?1:-1,.07+a*.26,(b-.5)*1.7]),c:[.8,1,.98].map(v=>v*2.6*PER/5)}:i<8?{d:norm([(a-.5)*.8,.10+b*.2,-1]),c:[1,.62,.34].map(v=>v*3.2*PER/3)}:{...domeL(Math.min(1,.35+a*.65),b,1.6)}},
    cab:{build:buildCab,ctr:[0,3,-3],R:15,env:[.35,.25,.8],li:(i,a,b,q)=>i<5?{d:norm([(a-.5)*1.5,.62+b*.25,-.8]),c:[.8,1,.97].map(v=>v*2.0*PER/5)}:i<8?{d:norm([1,.55+(a-.5)*.2,.35+(b-.5)*.3]),c:[1,.62,.34].map(v=>v*.75*PER/3)}:domeL(a,b,1.7)},
    face:{build:buildFace,ctr:[0,-.5,-1],R:4.6,env:[.12,.2,.5],li:(i,a,b,q)=>i<5?{d:norm([-.95+(a-.5)*.3,.42+(b-.5)*.3,.42]),c:[.55,1,.8].map(v=>v*.55*PER/5)}:i<8?{d:norm([.9,.25+(a-.5)*.3,-.15+(b-.5)*.3]),c:[1,.62,.36].map(v=>v*.5*PER/3)}:domeL(a,b,.32)}
  };
  const scn=n=>CAM[n].s||'eng';
  const state=name=>({name,...sceneState(name)}); // which groups are visible, and what the labels say: decided by the game
  const cam=(name,jx=0,jy=0)=>{const c=CAM[name],p=persp(c.f,.8,.6,60,jx*2/wW,c.sy+jy*2/wH);return mm(p,look(c.e,c.t))};
  const bind=(u,t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);if(u)gl.uniform1i(u,i)};
  const drawG=g=>{for(const k of g){gl.bindVertexArray(buf[k].a);gl.drawElements(gl.TRIANGLES,buf[k].n,gl.UNSIGNED_INT,0)}};
  function gbuf(st,jx,jy){const v=cam(st.name,jx,jy);gl.bindFramebuffer(gl.FRAMEBUFFER,fb.g);gl.viewport(0,0,wW,wH);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const q=pr.geo;gl.useProgram(q.p);gl.uniformMatrix4fv(q.u.vp,false,v);gl.uniform3fv(q.u.eye,CAM[st.name].e);bind(q.u.at,tex.at,0);gl.uniform1f(q.u.oy,scn(st.name)==='eng'?3.4:scn(st.name)==='under'?6:.5);drawG(st.g);return inv(v)}
  function shadow(f,v,g){gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,SH,SH);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(pr.depth.p);gl.uniformMatrix4fv(pr.depth.u.vp,false,v);drawG(g)}
  const rad=(b,i)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
  let atKey='';
  function paint(st){const k=JSON.stringify([st.lid,st.redT,st.no,st.red,st.psi,st.lcd,st.cab,st.odo,st.volt,st.cel,st.brk]);if(k===atKey&&tex.at===paint.t)return;atKey=k;paint.t=tex.at;atlas(st);gl.bindTexture(gl.TEXTURE_2D,tex.at);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,at2);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
  const keyOf=st=>[st.name,st.g.join(),st.no,st.red,st.psi,st.lcd,st.odo,st.volt,st.cel,st.brk].join('|');
  function step(e,passes){ // add a few more light samples to a view
    const st=e.st;paint(st);
    while(passes-->0&&e.n<TOTAL){
      const j=Math.floor(e.n/PER),i=e.n%PER;if(i===0||e!==job||e.iv===null){const last=j===JIT-1;e.iv=gbuf(st,last?0:rad(2,j+1)-.5,last?0:rad(3,j+1)-.5);job=e}
      // each scene says where its light samples come from
      const S3=SCN[scn(st.name)],{d,c,dome=0}=S3.li(i,rad(2,e.n+1),rad(3,e.n+1),rad(5,e.n+1));
      const ctr=S3.ctr,R3=S3.R,lv=mm(ortho(R3,1,70),look(add(ctr,mul(d,35)),ctr,Math.abs(d[1])>.98?[0,0,-1]:[0,1,0]));
      shadow(fb.sh,lv,st.g);
      gl.bindFramebuffer(gl.FRAMEBUFFER,e.f);gl.viewport(0,0,wW,wH);if(!e.n){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
      gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);const q=pr.light;gl.useProgram(q.p);bind(q.u.g0,tex.g0,0);bind(q.u.g1,tex.g1,1);bind(q.u.gz,tex.gz,2);bind(q.u.sh,tex.sh,3);
      gl.uniformMatrix4fv(q.u.iv,false,e.iv);gl.uniformMatrix4fv(q.u.lv,false,lv);gl.uniform3fv(q.u.eye,CAM[st.name].e);gl.uniform3fv(q.u.ld,d);gl.uniform3fv(q.u.lc,dome?c.map(v=>v):c);gl.uniform1f(q.u.dome,dome);gl.uniform3fv(q.u.ek,S3.env);if(dome)gl.uniform3fv(q.u.lc,c);
      gl.bindVertexArray(buf.none);gl.drawArrays(gl.TRIANGLES,0,3);e.n++;
    }
    gl.disable(gl.BLEND);bind(null,e.t,0);gl.generateMipmap(gl.TEXTURE_2D);
  }
  function entry(name){ensure(scn(name));const st=state(name),k=keyOf(st);let e=cache.get(k);
    if(!e){if(cache.size>=4){const o=[...cache.keys()].find(q=>!q.startsWith('engine'))||[...cache.keys()][0];drop(cache.get(o));cache.delete(o)}
      const t=mkTex(wW,wH,gl.RGBA16F,0,0,gl.LINEAR,true);e={t,f:mkFb([t]),n:0,st,iv:null};cache.set(k,e)}
    else{cache.delete(k);cache.set(k,e)}return e}
  const proj=(name,p)=>{const v=cam(name),w=v[3]*p[0]+v[7]*p[1]+v[11]*p[2]+v[15],q=xf(v,p);return[(q[0]/w*.5+.5),(q[1]/w*.5+.5),w]};
  let torch=null,aim=null,rate=3;
  function draw(name,fade,dt){
    size();const e=entry(name);if(e.n<TOTAL)rate=dt>.07?Math.max(1,rate-1):Math.min(6,rate+(dt<.045?.25:0));
    if(e.n<TOTAL)step(e,Math.floor(rate));else if(job!==e){paint(e.st);e.iv=gbuf(e.st,0,0);job=e}
    // the flashlight follows the pointer, or the selected part
    const c=CAM[name],q=aim||{x:160+Math.sin(now*.43)*46,y:(name==='engine'||name==='lid'?190:140)+Math.sin(now*.61)*34};
    const iv=inv(cam(name)),hp=(x,y,z)=>{const v=[x,y,z,1],o=[0,1,2,3].map(r=>iv[r]*v[0]+iv[4+r]*v[1]+iv[8+r]*v[2]+iv[12+r]);return[o[0]/o[3],o[1]/o[3],o[2]/o[3]]};
    const n0=hp(q.x/160-1,1-q.y/200,-1),n1=hp(q.x/160-1,1-q.y/200,1),eng=scn(name)==='eng',D3=Math.hypot(...sub(c.t,c.e)),k=(n0[1]-2.8)/(n0[1]-n1[1]),hitp=eng?add(n0,mul(sub(n1,n0),k)):add(c.e,mul(norm(sub(n1,c.e)),D3)),ease=calm.matches?1:Math.min(1,dt*9);
    if(!torch||torch.s!==scn(name)){torch=hitp;torch.s=scn(name)}else{const s0=torch.s;torch=add(torch,mul(sub(hitp,torch),ease));torch.s=s0}
    const dir=norm(sub(c.t,c.e)),side=norm(cross(dir,[0,1,0])),fp=add(add(c.e,mul(side,name==='face'?.5:name==='under'?.9:1.5)),mul(dir,D3*(eng?.22:.06))),tg=[torch[0],torch[1],torch[2]];
    const lv=mm(persp(name==='engine'?.62:.72,1,1,40),look(fp,tg));shadow(fb.fl,lv,e.st.g);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,wW,wH);gl.disable(gl.DEPTH_TEST);const o=pr.out;gl.useProgram(o.p);bind(o.u.ac,e.t,0);bind(o.u.g0,tex.g0,1);bind(o.u.g1,tex.g1,2);bind(o.u.gz,tex.gz,3);bind(o.u.sh,tex.fl,4);
    gl.uniformMatrix4fv(o.u.iv,false,e.iv);gl.uniformMatrix4fv(o.u.lv,false,lv);gl.uniform3fv(o.u.eye,c.e);gl.uniform3fv(o.u.fp,fp);gl.uniform1f(o.u.cnt,e.n);gl.uniform1f(o.u.fade,fade);gl.uniform1f(o.u.t,calm.matches?0:Math.floor(now*18)%64);
    gl.uniform1f(o.u.flick,calm.matches?1:h1(Math.floor(now*14))>.985?.86:1);gl.uniform3fv(o.u.ek,SCN[scn(name)].env);gl.uniform1f(o.u.on,name==='engine'?1:({face:.55,under:2.1,cab:1.0,front:.6,rear:.6}[scn(name)]||1)*.42*Math.pow(Math.hypot(...sub(c.t,c.e))/18,2)*2.4);gl.uniform2f(o.u.px,wW,wH);
    const dr=new Float32Array(16);if(name==='throttle'&&sceneFx.drip())for(let i=0;i<3;i++){const t=(now*1.05+i/3)%1,p=proj(name,[-1,3.12-t*t*.5,-.3+.06*i]);dr.set([p[0],p[1],wW*(.017+.004*(1-t)),0],i*4)}gl.uniform4fv(o.u.dr,dr);
    const lz={coolant:[-.12,3.35,3.35],rear:[1.2,1.5,1.1],ucable:[5.6,2.9,-3.5]}[name],rd=lz&&A.test===name?[...proj(name,lz).slice(0,2),wW*.007]:[0,0,0];gl.uniform3fv(o.u.dot3,rd);
    gl.bindVertexArray(buf.none);gl.drawArrays(gl.TRIANGLES,0,3);cg.style.visibility='visible';
  }
  // a point on the part, or a place on the screen where the air cleaner covers it
  const ANCH={spr_back:[[160,54],34,30],spr_left:[[92,126],34,30],spr_right:[[238,126],34,30],spr_front:[[166,186],34,30],throttle:[[134,166],58,30],fuel:[[108,97],44,28],coolant:[[-.45,3.1,3.1],58,48],canister:[[-4.25,2.7,4.6],52,44],exhaust:[[2.9,2.1,-.7],44,62],lid:[[134,132],66,32],
    battery:[[-4.4,3.3,.7],50,50],alternator:[[-2.3,2,4.9],48,38],ground:[[-3.0,3.6,2.7],38,28],iac:[[134,199],44,26],egr:[[160,97],40,28],dist:[[-2.35,2.6,1.75],54,46],coil:[[84,181],30,26],relay:[[-4.55,4.05,-2.1],44,40],dip:[[2.3,3.85,3.2],38,36],
    ufilter:[[-3.75,3.85,6.3],64,54],utank:[[-4.4,3.4,1.8],70,56],ucable:[[4.6,2.6,-3.4],70,60],fuse:[[4.7,2.45,-1.5],60,54],lamp:[[4.5,3.8,-1.4],52,42],key:[[2.25,2.3,-.3],50,52],dash:[[1,4.2,-1.4],104,52]};
  return{init,get ok(){return ok},has:n=>ok&&!!CAM[n],draw,hide(){if(cg.style.visibility!=='hidden')cg.style.visibility='hidden'},
    // refine a wide view ahead of time, while the player is still in the garage
    warm(n='engine'){if(!ok||!S.night)return;size();const e=entry(n);if(e.n<TOTAL)step(e,1)},
    ready(n){if(!ok||!CAM[n])return true;const e=cache.get(keyOf(state(n)));return !!e&&e.n>=PER*3},
    progress(n){if(!CAM[n])return -1;const e=cache.get(keyOf(state(n)));return e?e.n/TOTAL:0},
    aim(p){aim=p},
    spot(n,d,over='engine'){if(!ok)return d;const[p,w,h]=ANCH[n],q=p.length===2?[p[0]/320,1-p[1]/400]:proj(over,p);return{x:Math.max(2,Math.min(318-w,Math.round(q[0]*320-w/2))),y:Math.max(26,Math.min(356-h,Math.round((1-q[1])*400-h/2))),w,h}}};
})();
