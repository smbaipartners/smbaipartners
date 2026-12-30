/* California Trail: animals, people, the wagon and the portraits, all in pixels. Units are yards. */
const OXCOL = ['#8f5c38','#b07a48','#5d3c2e','#cdb08c','#7d4c2c','#a3744e'];
const OXSP = {H:1.5,L:1.9,D:.84,neck:.44,lift:-.12,head:.62,leg:.2,horn:'ox',dark:'#3a241c'};
/* anatomy in yards, matching the hit regions in hunt.js */
function poseBeast(sp,o){ return {H:sp.H*(1-(o.dead||0)*.62),L:sp.L,D:sp.D} }
function headAt(sp,H,L,hd){ const up=[L*.5+sp.neck*.5,H+sp.neck*(sp.lift??.82)], dn=[L*.5+sp.neck*.95,Math.max(.1,H*.12+sp.head*.4)]; return [up[0]+(dn[0]-up[0])*hd,Math.max(sp.head*.25,up[1]+(dn[1]-up[1])*hd)] }
function rabbitShapes(sp,o){ const H=sp.H,L=sp.L,g=o.gait||0,a=o.amp||0,d=o.dead||0,c=hex(sp.coat),k=hex(mix(sp.coat,sp.dark,.4)),b=hex(sp.belly),sh=[],A=(p,q,r0,r1,w=c,e)=>sh.push(shape(p,q,r0,r1,w,{k:L*.09,n:.9,...e})),y=H*(d?.3:.5)+Math.abs(Math.sin(g))*a*H*.35,hd=(o.head||0)*.6,hx=L*.46,hy=d?H*.22:H*(.98-hd*.7),z=L*.12;
  for(const q of [-z,z]){A([-L*.26,y*.7,q],[-L*.1-a*L*.3*Math.sin(g),H*.08,q],L*.17,L*.05,q<0?k:c);A([L*.24,y*.7,q],[L*.3+a*L*.35*Math.sin(g),H*.05,q],L*.08,L*.035,q<0?k:c)} A([-L*.22,y+H*.03,0],[L*.12,y+H*.02,0],L*.25,L*.2);A([L*.12,y+H*.04,0],[hx-L*.05,hy-H*.08,0],L*.19,L*.1);A([hx,hy,0],[hx+L*.13,hy-H*.05,0],L*.115,L*.07);A([hx+L*.18,hy-H*.05,0],null,L*.045,L*.04,b);A([hx+L*.06,hy+H*.04,L*.1],null,L*.03,L*.02,'#150a14',{dot:1});A([-L*.47,y+H*.1,0],null,L*.085,L*.08,'#f6f0e6',{n:1.5});
  for(const q of [-.03,.05])A([hx-L*.04,hy+H*.1,q],[hx-L*(d?.4:.14)-q,hy+H*(d?.12:.82),q],L*.045,L*.022,q<0?k:c,{f:.5}); return sh }
function beastShapes(sp,o){ if(sp.horn==='ears')return rabbitShapes(sp,o);
  const {H,L,D}=poseBeast(sp,o), dead=o.dead||0, g=o.gait||0, amp=o.amp||0, hd=dead?1.05:o.head||0, [hx,hy]=headAt(sp,H,L,hd), T=sp.horn, sh=[], coat=hex(sp.coat), dk=hex(mix(sp.coat,sp.dark,.55)), far=hex(mix(sp.coat,'#140c12',.45)), drk=hex(sp.dark), hoof=hex('#2a1d1a'), add=(...a)=>sh.push(shape(...a)), w=T==='bear'?1.25:T==='bison'?1:.82, small=H<.5||sp.H<.5;
  const top=H-D*.6, leg=(lx,ph,z,front,c)=>{ const sw=Math.sin(g+ph)*amp, lift=Math.max(0,Math.cos(g+ph))*amp*.38, len=Math.max(.05,sp.H-D*.6)*(1-dead*.55), t=sp.leg, fx=lx+sw*len*.95+(front?0:-L*.035)+dead*L*(front?.34:-.3), fy=lift*len+t*.42, bend=(front?.05:-.13)*len*(1+lift*1.2)*(1-dead); const kx=lerp(lx,fx,.52)+bend, ky=lerp(top,fy,.52)+lift*len*.12, px=lerp(kx,fx,.86), py=lerp(ky,fy,.86);
    add([lx+(front?-.02:.02)*L,top+D*(front?.16:.12),z*.8],[lerp(lx,kx,.55),lerp(top,ky,.6),z],D*(front?.2:.29)*(T==='bear'?1.15:1),t*.95,c,{k:.09}); add([lerp(lx,kx,.5),lerp(top,ky,.5),z],[kx,ky,z],t*1.02,t*.62,c,{k:.05}); add([kx,ky,z],[px,py,z],t*.6,t*(T==='bear'?.62:.42),T==='elk'||T==='bison'?drk:c,{k:.04}); add([px,py,z],[fx+t*.32,fy-t*.1,z],t*.46,t*(T==='bear'||T==='wolf'?.6:.5),T==='bear'||T==='wolf'||T==='ears'?c:hoof,{k:.02,n:.3}) };
  leg(-L*.35,2.6,-D*.34*w,0,far); leg(L*.29,5.5,-D*.34*w,1,far);
  // trunk
  const b=(x,y,r,X,Y,R,c=coat,e={})=>add([x,y,0],[X,Y,0],r,R,c,{k:D*.5,f:w,...e});
  b(-L*.36,H-D*.4,D*.42,-L*.02,H-D*.5,D*.45); b(-L*.02,H-D*.5,D*.45,L*.27,H-D*.48,D*.5); b(-L*.41,H-D*.34,D*.31,-L*.2,H-D*.27,D*.27);
  if(sp.hump){ const bs=T==='bison'; b(-L*.16,H-D*.38,D*.38,L*.26,H+sp.hump*(bs?.42:.2)-D*.12,D*.4,bs?hex(mix(sp.coat,sp.dark,.2)):coat,{k:D*.7}); b(L*.3,H-D*.5,D*.52,L*.36,H-D*.2,D*.42,bs?drk:coat,{k:D*.6}) } else b(L*.12,H-D*.26,D*.25,L*.3,H-D*.27,D*.29);
  // neck
  const nr=D*(T==='bison'?.42:T==='ox'?.34:T==='bear'?.42:T==='elk'?.33:.27), nk=sp.mane?drk:coat; const mx=lerp(L*.36,hx,.55)-(1-hd)*D*.06,my=lerp(H-D*.3,hy,.55)-D*.03; add([L*.33,H-D*.36,0],[mx,my,0],nr*1.6,nr*.95,nk,{k:D*.3,f:.85}); add([mx,my,0],[hx,hy,0],nr*.95,sp.head*(T==='bison'?.4:.24),nk,{k:.07,f:.85}); if(sp.mane&&T==='elk')add([L*.4,H-D*.62,0],[mx,my-D*.14,0],D*.22,D*.18,hex('#33211a'),{k:.08,n:1.6});
  if(T==='ox')add([L*.36,H-D*.72,0],[mx+.02,my-D*.24,0],D*.16,D*.08,coat,{k:.08});
  leg(-L*.37,0,D*.34*w,0,coat); leg(L*.31,3.1,D*.34*w,1,T==='bison'?drk:coat);
  // head
  const a=(T==='bison'?-1:-.42)-hd*.6, h=sp.head, ca=Math.cos(a), sa=Math.sin(a), P=(u,v,z=0)=>[hx+(u*ca-v*sa)*h,hy+(u*sa+v*ca)*h,z*h], hc=T==='bison'?drk:coat, wide=T==='bear'?1.25:1, H1=(p,q,r0,r1,c,e)=>add(p,q,r0*h,r1*h,c,{k:.04,n:.7,...e});
  H1(P(-.12,.02),P(.18,.04),.25*wide,.21*wide,hc,{k:.06}); H1(P(.12,0),P(.62,-.05),.19*wide,.115*wide,hc,{k:.05}); H1(P(-.06,-.1),P(.4,-.12),.17,.09,hc); const pale=['deer','prong'].includes(T)?hex(sp.belly):T==='wolf'?hex(sp.belly):T==='ox'?hex('#d9b9a0'):hc; H1(P(.6,-.06,.02),P(.68,-.05,.02),.11*wide,.105*wide,pale,{n:.2}); H1(P(.74,-.0,.05),P(.76,-.03,.05),.05*wide,.045*wide,hex('#191113'),{n:0,k:.01}); H1(P(.17,.12,.19),P(.18,.1,.2),.05,.05,hex('#150a14'),{dot:1}); if(o.eyes)sh.eye=P(.17,.1);
  const horn=(z,c,...pts)=>{ for(let i=0;i<pts.length-1;i++){const [x,y,q]=pts[i],[X,Y,Q]=pts[i+1];add(P(x,y,z*(1+y*.18)),P(X,Y,z*(1+Y*.18)),q*h,Q*h,c,{k:.008,n:.25})} }, ear=(u,v,l,r,z,c=dk)=>add(P(u,v,z),P(u-l*.72,v+l*.7,z*1.6),r*h*.8,r*h*.35,c,{k:.02,f:.5});
  for(const z of [-.16,.16]){ const bone=hex(z<0?'#6b5138':'#a88a62');
    if(T==='deer'){ear(-.2,.16,.62,.17,z);horn(z,bone,[-.08,.22,.05],[-.3,.62,.045],[-.32,1.1,.04],[-.05,1.6,.018]);horn(z,bone,[-.32,1.1,.035],[-.62,1.62,.016]);horn(z,bone,[-.3,.62,.035],[.02,1.02,.015]);horn(z,bone,[-.18,1.36,.03],[-.34,1.78,.014])}
    else if(T==='elk'){ear(-.2,.14,.42,.14,z);const k=hex(z<0?'#4d3726':'#8a6a48');horn(z*1.4,k,[-.1,.2,.075],[-.5,.75,.07],[-.92,1.4,.06],[-1.02,2.1,.045],[-.86,2.75,.02]);horn(z*1.4,k,[-.2,.34,.05],[.3,.72,.018]);horn(z*1.4,k,[-.5,.75,.05],[.05,1.2,.018]);horn(z*1.4,k,[-.92,1.4,.045],[-.36,1.95,.017]);horn(z*1.4,k,[-1.02,2.1,.04],[-.55,2.6,.015])}
    else if(T==='prong'){ear(-.22,.14,.42,.13,z);horn(z,hex('#241815'),[-.04,.2,.075],[-.02,.62,.07],[-.05,.92,.045],[-.24,1.12,.02]);horn(z,hex('#241815'),[-.02,.6,.05],[.2,.76,.02])}
    else if(T==='ram'){ear(-.3,.02,.2,.09,z);const pts=[];for(let i=0;i<10;i++){const q=1.35+i*.47,R=.36+i*.012;pts.push([-.28+Math.cos(q)*R,-.02+Math.sin(q)*R*1.05,.15-i*.011])}horn(z*1.5,hex(z<0?'#8b7350':'#c7ac7c'),...pts)}
    else if(T==='bison'){horn(z*2.4,hex('#3b3230'),[-.1,.3,.085],[-.02,.52,.07],[-.1,.74,.025])}
    else if(T==='ox'){ear(-.22,.08,.32,.12,z*1.4);if(z>0)horn(z*1.6,hex('#f3e8cc'),[-.1,.2,.1],[.06,.4,.09],[.26,.5,.06],[.42,.66,.03])}
    else if(T==='ears'){ear(-.18,.14,1.35,.15,z,coat)} else if(T==='bear')add(P(-.24,.22,z*1.5),P(-.28,.3,z*1.5),.13*h,.12*h,dk,{k:.02}); else if(T==='wolf'){add(P(-.18,.14,z*1.2),P(-.26,.52,z*1.3),.12*h,.02*h,dk,{k:.02,f:.6})} }
  if(T==='bison'){ H1(P(.02,.06),P(.1,.08),.36,.3,drk,{k:.08,n:1.9}); H1(P(.18,-.26),P(.02,-.72),.2,.07,drk,{k:.05,n:1.8}); H1(P(.2,.06,.34),P(.21,.06,.34),.04,.04,hex('#f0c48a'),{dot:1}) }
  // tail
  if(T==='wolf')add([-L*.48,H-D*.24,0],[-L*.72,H-D*.8,0],.07,.05,coat,{n:1.8}); else if(T==='bison'||T==='ox'){add([-L*.55,H-D*.16,0],[-L*.6,H-D*.75,.02],.035,.02,dk);add([-L*.6,H-D*.75,.02],[-L*.59,H-D*1.02,.02],.045,.02,drk,{n:1.8})} else if(T!=='bear')add([-L*.54,H-D*.2,0],[-L*.58,H-D*.42,0],small?.05:.07,small?.05:.035,hex(sp.rump||sp.belly||sp.dark),{n:1.4});
  sh.hx=hx;sh.hy=hy; return sh }
function beastPaint(sp,o){ const {H,L,D}=poseBeast(sp,o),bel=hex(sp.belly||sp.coat),rump=sp.rump&&hex(sp.rump),T=sp.horn,seed=o.seed||0; const f=(r,g,b,c,t)=>[r+(c[0]-r)*t,g+(c[1]-g)*t,b+(c[2]-b)*t];
  return (x,y,ny,r,g,b)=>{ if(['deer','prong','ram','wolf','ears'].includes(T)){ const t=sstep(H-D*.62,H-D*.9,y)*sstep(L*.42,L*.3,Math.abs(x))*sstep(belly(H,D)-.02,belly(H,D)+.02,y)*.9; if(t>0)[r,g,b]=f(r,g,b,bel,t) } if(rump&&y>H-D*.75){ const d=Math.hypot((x+L*.56)/(L*.15),(y-H+D*.36)/(D*.4)); if(d<1.15)[r,g,b]=f(r,g,b,rump,sstep(1.15,.8,d)) }
    if(sp.bands){ const d=(y-H)-(x-L*.42)*.5; if(x>L*.36&&x<L*.72&&((d>-.12&&d<-.02)||(d>.09&&d<.17)))[r,g,b]=f(r,g,b,bel,.9) } if(T==='bear'&&y>H-D*.3+(vn(x*9,3)-.5)*.16)[r,g,b]=f(r,g,b,[214,176,122],.3);
    if(o.spots){ const n=fbm(x*1.5+seed*3.7,y*1.7+seed,3); if(n>.56&&y>H-D*1.1&&x<L*.5)[r,g,b]=f(r,g,b,[238,226,206],sstep(.56,.6,n)) } return [r,g,b] } }
const belly=(H,D)=>H-D*1.02;
function beastSprite(sp,o,S){ const q=n=>Math.round(n*100)/100, amp=o.amp>.55?.75:o.amp>.12?.35:0, gait=amp?Math.round((((o.gait||0)%6.283)+6.283)%6.283/6.283*8)%8/8*6.283:0, head=Math.round((o.head||0)*4)/4, dead=Math.round((o.dead||0)*3)/3, B=S<25?Math.max(2,Math.round(S)):Math.min(230,Math.round(Math.pow(1.04,Math.round(Math.log(S)/Math.log(1.04)))));
  const p={gait,amp,head,dead,spots:o.spots,seed:o.seed}, key=['b',sp.name||'ox'+sp.coat,B,q(gait),amp,head,q(dead),o.spots?o.seed:''].join('|');
  return [key,()=>{ const L=sp.L,up=sp.H+sp.neck+sp.head*(sp.horn==='elk'?3.3:sp.horn==='deer'?2.2:1.7),x0=L*.95,x1=L*1.05+sp.neck+sp.head,w=(x0+x1)*B+8,h=(up+.12)*B+8; const cv=clay(w,h,B,x0*B+4,up*B+4,beastShapes(sp,p),{paint:beastPaint(sp,p),line:B*sp.H>=11}); cv.ax=Math.round(x0*B+4);cv.ay=Math.round(up*B+4);cv.s=B;return cv }] }
function drawBeast(c,sp,x,y,s,dir,o={}){
  softShadow(c,x-s*sp.L*.03*dir,y,s*sp.L*.68,s*sp.D*.2,.42); const [k,fn]=beastSprite(sp,o,Zooming.on?Zooming.near(s):s), cv=o.haze>.06?Sprites.haze(k,fn,o.hazeCol||'#d8c7a8',o.haze):Sprites.get(k,fn);
  Zooming.on?stretch(c,cv,x,y,s/cv.s,dir<0):stamp(c,cv,x,y,dir<0); const at=(X,Y)=>[x+X*s*dir,y-Y*s], H=sp.H;
  if(o.vitals){ const [X,Y]=at(sp.L*.25,sp.H-sp.D*.55); c.fillStyle='#ffe9b8'; for(let i=0;i<26;i++){const a=i/26*6.283;if(i%2)c.fillRect(Math.round(X+Math.cos(a)*sp.L*.13*s),Math.round(Y+Math.sin(a)*sp.D*.27*s),2,2)} }
  if(o.mark){ const [X,Y]=at(o.mark[0],o.mark[1]),r=Math.max(2,Math.round(.05*H*s)); c.fillStyle=DARK;pxDisc(c,X,Y,r+2);c.fillStyle='#ffffff';pxDisc(c,X,Y,r+1);c.fillStyle='#ff3b1f';pxDisc(c,X,Y,r-1) } }

/* ---------- people, seen from the side, facing right. Always drawn 18 pixels to the yard ---------- */
const PANTS=['#5a5f86','#7a5c40','#4f6a72','#6c6448'], BOOT=['#6a452e','#402a26'];
function personPix(p,i,step,pose){ const k=p.look||{},P=new Pix(40,52),X=15,sm=!!p.small,sit=pose==='sit',go=!pose,skirt=p.f||['bonnet','scarf'].includes(k.hat),sick=p.ail||p.hp<30;
  const sk=ramp(sick?mix(k.skin||'#e3b184','#a9c47e',.42):k.skin||'#e3b184'),hr=ramp(k.hair||'#4a2c18'),C=ramp(k.cloth||'#6d6a78'),T=ramp(PANTS[i%4]),leg=sm?7:11,tor=sm?8:11,F=48; // F is the row just below the boots
  const ph=step/8*6.283,s=go?Math.sin(ph):0,lift=q=>go?Math.max(0,Math.cos(ph)*q)*2:0,bob=go&&step%4===2?0:go?-(step%4===0?1:0):0; const hip=sit?F-8:F-leg-1+bob, sho=hip-tor, hy=sho-9; // hy: top row of the head
  const limb=(sw,q,R)=>{ const fx=X-1+Math.round(sw*(sm?3:4.4)),fy=F-Math.round(lift(q)); P.line(X-1,hip,fx,fy-3,R[1],3); P.line(X+1,hip,fx+2,fy-3,R[2],1); P.rect(fx,fy-3,3,3,BOOT[0]);P.rect(fx,fy-1,5,1,BOOT[1]);P.set(fx+3,fy-2,BOOT[0]) };
  const arm=(sw,R,front)=>{ const ax=X+(front?-1:1),ay=sho+2; if(sit){P.line(ax,ay,X+3,ay+5,R[1],2);P.line(X+3,ay+5,X+6,ay+5,R[1],2);P.rect(X+7,ay+5,2,2,sk[1]);return} if(front&&i===0&&!skirt){P.line(ax,ay,ax+2,ay+5,R[1],3);P.line(ax+3,ay+5,X+6,ay+3,R[2],2);P.rect(X+6,ay+2,2,2,sk[1]);return} const hx=ax+Math.round(sw*4),hy2=ay+(sm?6:8); P.line(ax,ay,hx,hy2,R[front?1:2],front?3:2);if(front)P.line(ax,ay,hx,hy2,R[0],1);P.rect(hx,hy2+1,front?3:2,2,sk[front?1:2]) };
  if(sit){ P.rect(X-9,F-7,14,6,'#7a5236');P.rect(X-9,F-7,14,1,'#a87a4e');P.rect(X-9,F-2,14,1,'#4e3026');P.rect(X-10,F-6,2,4,'#c79a66') }
  arm(-s,C,false);
  if(sit){ if(skirt){P.rect(X-4,hip-2,13,4,C[1]);P.rect(X-4,hip-2,13,1,C[0]);P.rect(X+4,hip+1,6,7,C[2]);P.rect(X+6,hip,3,7,'#f0e6d2');P.rect(X+6,F-1,5,1,BOOT[1])} else {P.rect(X-4,hip-1,11,3,T[1]);P.rect(X-4,hip-1,11,1,T[0]);P.rect(X+5,hip,3,7,T[1]);P.rect(X+7,hip+1,1,6,T[2]);P.rect(X+5,F-3,3,3,BOOT[0]);P.rect(X+5,F-1,5,1,BOOT[1])} }
  else if(skirt){ const a=Math.round(s*2); P.rect(X+a,F-2,4,2,BOOT[1]);P.rect(X-1-a,F-2,4,2,BOOT[0]); const n=F-2-hip+3; for(let y=0;y<n;y++){const t=y/(n-1),w=4+t*3.6,sw=go?Math.round(-s*t):0,x0=Math.round(X+1-w+sw),x1=Math.round(X+1+w+sw); for(let x=x0;x<=x1;x++){const u=(x-x0)/(x1-x0);P.set(x,hip-3+y,u>.52&&u<.9&&t<.86?(u>.82?'#d3c3b4':'#f4ead8'):u<.2?C[0]:u>.9?C[3]:(x*2+(y>>2))%7===0||t>.9?C[2]:C[1])}} }
  else { limb(-s,-1,[T[2],T[2],T[3]]);limb(s,1,T) }
  // body
  for(let y=0;y<=tor;y++){const w=skirt?(y>tor-4?3:4):4;for(let x=-w+1;x<=w;x++)P.set(X+x,sho+y,x<=-w+1?C[0]:x>=w-1?C[2]:C[1])} if(!skirt){ P.rect(X-3,hip-1,8,1,'#3a2430');P.set(X+3,hip-1,'#f0c462');P.line(X+2,sho,X+2,hip-2,C[3],1); if(k.beard==='long'||k.hat==='top'){P.rect(X-4,hip,9,5,C[2]);P.rect(X-4,hip,2,5,C[1])} else {P.line(X-1,sho,X-1,hip-2,'#4a2f28',1)} } else P.rect(X-1,sho,5,1,'#f4ead8');
  // head: big, round and plain, with one dot of an eye
  P.rect(X,sho-1,4,1,sk[2]); for(let y=0;y<9;y++){const a=y===0||y===8?1:0;for(let x=a;x<8-a;x++)P.set(X-2+x,hy+y,y>=7?sk[2]:x<3?sk[1]:sk[1])} P.rect(X+3,hy+1,2,2,sk[0]);P.set(X+6,hy+5,sk[1]);P.set(X+6,hy+4,sk[0]);P.set(X+4,hy+6,mix(k.skin||'#e3b184','#d8543c',.38));
  P.rect(X+4,hy+3,1,2,DARK);P.set(X+4,hy+7,sk[3]);P.rect(X,hy+4,1,2,sk[2]); // eye, mouth, ear
  const hat=k.hat; P.rect(X-2,hy,7,2,hr[1]);P.rect(X-3,hy+1,3,5,hr[1]);P.rect(X-3,hy+3,1,4,hr[2]);P.set(X-1,hy+5,hr[1]);
  if(p.f&&!['bonnet','scarf'].includes(hat)){P.rect(X-4,hy+2,4,8,hr[1]);P.rect(X-4,hy+8,3,4,hr[2])}
  if(k.beard){ if(k.beard!=='mustache'){P.rect(X+1,hy+6,2,3,hr[1]);if(k.beard!=='side'){P.rect(X+1,hy+7,5,2,hr[1]);P.rect(X+2,hy+9,3,1,hr[2]);if(k.beard==='long'){P.rect(X+1,hy+9,5,3,hr[1]);P.rect(X+2,hy+12,3,2,hr[2])}}} if(k.beard!=='side')P.rect(X+3,hy+6,3,1,hr[2]) }
  const brim=(a,b,y,c0,c1)=>{P.rect(X+a,hy+y,b-a+1,1,c0);P.rect(X+a+1,hy+y+1,b-a-1,1,c1)}, crown=(a,b,y,h,R)=>{P.rect(X+a,hy+y,b-a+1,h,R[1]);P.rect(X+a,hy+y,1,h,R[0]);P.rect(X+b-1,hy+y,2,h,R[2])};
  if(hat==='bonnet'){ const R=ramp('#f1e4c8');P.rect(X-3,hy-1,8,3,R[1]);P.rect(X-2,hy-2,6,1,R[0]);P.rect(X-4,hy,4,7,R[1]);P.rect(X-4,hy+5,3,4,R[2]);P.rect(X+4,hy-1,3,3,R[0]);P.rect(X+6,hy,1,3,R[1]);P.line(X+1,hy+3,X+2,hy+8,R[2],1) }
  else if(hat==='scarf'){ const R=ramp(mix(k.cloth||'#6d6a78','#ffffff',.42));P.rect(X-2,hy-1,6,1,R[0]);P.rect(X-3,hy,8,2,R[1]);P.rect(X-4,hy+1,4,6,R[1]);P.rect(X-4,hy+6,3,4,R[2]);P.line(X,hy+6,X+3,hy+8,R[2],1) }
  else if(hat==='top'){ const R=ramp('#454060');crown(-2,4,-6,7,R);P.rect(X-2,hy-1,7,1,'#a03c44');brim(-4,7,1,R[1],R[3]) }
  else if(hat==='bowler'){ const R=ramp('#5a4248');P.rect(X-1,hy-4,5,1,R[0]);crown(-2,4,-3,4,R);P.rect(X-2,hy,7,1,R[3]);brim(-4,7,1,R[1],R[3]) }
  else if(hat==='sombrero'){ const R=ramp('#e0b565');P.rect(X,hy-5,3,1,R[0]);crown(-1,3,-4,5,R);P.rect(X-1,hy,5,1,'#b5382c');brim(-7,10,1,R[0],R[2]) }
  else if(hat==='fur'){ const R=ramp('#8a5f38');P.rect(X-2,hy-3,7,1,R[0]);P.rect(X-3,hy-2,9,4,R[1]);for(let x=-3;x<6;x+=2)P.set(X+x,hy+1,R[2]);P.rect(X-5,hy+1,2,9,R[1]);P.rect(X-5,hy+3,2,1,R[3]);P.rect(X-5,hy+6,2,1,R[3]);P.rect(X-5,hy+9,2,1,R[3]) }
  else if(hat==='slouch'){ const R=ramp('#8c6440');P.rect(X-1,hy-3,4,1,R[0]);crown(-2,4,-2,3,R);P.rect(X-2,hy,7,1,'#432b28');brim(-5,8,1,R[1],R[3]) }
  else if(hat==='flat'){ const R=ramp('#76708e');P.rect(X-2,hy-2,6,1,R[0]);P.rect(X-3,hy-1,8,3,R[1]);P.rect(X+4,hy+1,4,1,R[3]) }
  else {P.rect(X-1,hy-1,5,1,hr[0]);P.rect(X-2,hy,3,1,hr[0])}
  arm(s,C,true);
  if(i===0&&!skirt&&!sit){ P.line(X+3,sho+10,X+6,sho+5,'#8a5530',2);P.line(X+6,sho+4,X+13,sho-9,'#7e7c90',1);P.line(X+7,sho+4,X+14,sho-9,'#4a485c',1) }
  P.outline(); return P.canvas(X+1,F,1) }
function drawPerson(c,p,i,x,y,s,ph,pose,dir=1){ const k=p.look||{},sick=!!(p.ail||p.hp<30),q=pose?0:Math.round((((ph%6.283)+6.283)%6.283)/6.283*8)%8, key=['p',k.skin,k.hair,k.hat,k.cloth,k.beard,p.small?1:0,p.f?1:0,sick,i===0?0:1+i%4,q,pose||''].join('|'), cv=Sprites.get(key,()=>personPix(p,i===0?0:1+i%4,q,pose)), z=s<9?.5:s>30?2:1;
  softShadow(c,x,y,8*z,2.4*z,.4); if(z===1)stamp(c,cv,x,y,dir<0); else c.drawImage(cv,Math.round(x-cv.ax*z),Math.round(y-cv.ay*z),cv.width*z,cv.height*z) }

/* ---------- the wagon, also 18 pixels to the yard ---------- */
const Wagon = {
  /* the three wagons: length, height of the cover, how far its ends flare, the box color, wheel size */
  KIND:{light:{l:.8,top:2.6,fl:.1,box:'#a5743f',wh:.92},farm:{l:1,top:2.86,fl:.16,box:'#2f8f95',wh:1},big:{l:1.24,top:3.05,fl:.46,box:'#3f62a8',wh:1.08}},
  body(kind){ const T=this.KIND[kind]; return Sprites.get('wagonbody'+kind,()=>{ const P=new Pix(Math.round(92*T.l)+6,74),X=x=>Math.round((x+2.35)*18*T.l),Y=y=>70-Math.round(y*18),W=ramp('#8a5c3a'),B=ramp(T.box),K=['#fffaf0','#f6e8cc','#dcc5a4','#b2937f','#86677000'].map(k=>k.slice(0,7));
    P.rect(X(-1.4),Y(.66),X(2.4)-X(-1.4),2,W[2]); P.rect(X(-1.35),Y(.92),8,6,W[2]);P.rect(X(1.05),Y(.92),8,6,W[2]);
    // the cover, hoop by hoop
    const x0=X(-1.95),x1=X(1.98),w=x1-x0,yb=Y(1.42); for(let x=0;x<=w;x++){ const u=x/w,f=Math.pow(Math.abs(u-.5)*2,3),hoop=(u*Math.round(5*T.l))%1,top=Y(T.top+f*T.fl)+Math.round(Math.sin(hoop*Math.PI)*1.6); for(let y=top;y<yb;y++){ const v=(yb-y)/(yb-top),in_=v<.35?Math.round((1-v/.35)*3):0; if(x<in_||x>w-in_)continue; let l=v>.86?0:v>.45?1:v>.16?2:3; const d=bay(x,y)*.9; l=clamp(Math.round((v>.9?-.3:v>.6?.55:v>.3?1.4:2.3)+d*.8+(hoop<.08||hoop>.94?.9:hoop<.22?-.35:0)+(u>.8?.35:0)),0,3); P.set(x0+x,y,K[l]) } }
    // the open front, with a drawstring pucker
    for(let y=Y(T.top-.08);y<yb-1;y++){const v=(y-Y(T.top-.08))/(yb-Y(T.top-.08)),q=Math.round(Math.sin(v*Math.PI)*6);P.rect(x1-q-1,y,q,1,v<.5?'#3a2234':'#291726')}
    // the box
    P.rect(X(-1.78),Y(1.44),X(1.88)-X(-1.78),10,B[1]);P.rect(X(-1.78),Y(1.44),X(1.88)-X(-1.78),1,B[0]);P.rect(X(-1.78),Y(1.44)+4,X(1.88)-X(-1.78),1,B[2]);P.rect(X(-1.78),Y(1.44)+7,X(1.88)-X(-1.78),1,B[2]);P.rect(X(-1.78),Y(1.44)+9,X(1.88)-X(-1.78),1,B[3]); for(const x of [-1.78,-.7,.6,1.8])P.rect(X(x),Y(1.5),2,11,B[3]); for(let i=0;i<8;i++)P.rect(X(-1.55+i*.46),yb-1,1,3,'#7a5a44'); P.rect(X(1.88),Y(1.1),6,2,W[1]);P.rect(X(1.88),Y(1.1)+2,6,1,W[3]);
    // water barrel, bucket
    const bx=X(-.3),by=Y(1.4),R=ramp('#b57a42');P.rect(bx,by,9,12,R[1]);P.rect(bx-1,by+3,11,6,R[1]);P.rect(bx,by,2,12,R[0]);P.rect(bx+7,by,2,12,R[2]);P.rect(bx+9,by+3,1,6,R[3]);for(const y of [2,9])P.rect(bx-1,by+y,11,1,'#4a4356'); P.rect(X(-2.05),Y(1.0),5,5,'#8f8ca4');P.rect(X(-2.05)+3,Y(1.0),2,5,'#5c5872');P.rect(X(-2.05)+1,Y(1.0)-3,1,3,'#3d3a4c');P.rect(X(-2.05)+3,Y(1.0)-3,1,3,'#3d3a4c');
    P.outline(); return P.canvas(X(0),70,1) }) },
  wheel(R,n,dim){ return Sprites.get('wheel'+R+'_'+n+dim,()=>{ const P=new Pix(R*2+5,R*2+5),m=R+2,a0=n/4*Math.PI/5,W=dim?ramp(mix('#c4553a','#1c1024',.6)):ramp('#cf5b3c'); for(let i=0;i<10;i++){const a=a0+i/10*6.283;P.line(m,m,m+Math.cos(a)*(R-1),m+Math.sin(a)*(R-1),W[Math.sin(a)*.8+Math.cos(a)*.5>0?2:1],1)} for(let y=0;y<P.h;y++)for(let x=0;x<P.w;x++){const d=Math.hypot(x-m,y-m);if(d<R+.4&&d>R-.6)P.set(x,y,dim?'#2c2434':'#5b566c');else if(d<=R-.6&&d>R-2.4)P.set(x,y,x+y<m*2?W[1]:W[2])} P.disc(m,m,2,W[3]);P.rect(m-1,m-1,2,2,dim?W[1]:'#e8b060'); P.outline(); return P.canvas(m,m,1) }) },
  draw(c,x,y,s,rot,bob,kind){ if(!this.KIND[kind])kind='farm'; const T=this.KIND[kind]; x-=Math.round((T.l-1)*2.35*18); /* the tongue stays where the team is */
    softShadow(c,x,y,50*T.l,4,.5); const wh=(wx,r,dy,dim)=>{r*=T.wh;const R=Math.round(r*18),n=((Math.floor(rot/r/(Math.PI/20))%4)+4)%4;stamp(c,this.wheel(R,n,dim?1:0),x+wx*18*T.l,y-R+dy,0)}; wh(-1.0,.72,-2,1);wh(1.38,.6,-2,1); stamp(c,this.body(kind),x,y-Math.round(bob),0); wh(-1.15,.74,0);wh(1.22,.62,0) },
  icon(kind){ return this['i'+kind]??=(()=>{ const c=document.createElement('canvas');c.width=124;c.height=72; const q=pxctx(c);this.draw(q,60+Math.round((this.KIND[kind].l-1)*2.35*18),67,18,0,0,kind);const b=document.createElement('canvas');b.width=372;b.height=216;const g=b.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,372,216);return b.toDataURL() })() },
};

/* ---------- faces: 28 pixels square ---------- */
const faceCache = new Map();
function portrait(p){
  const k=p.look,sad=p.mo<35||p.hp<35||!!p.ail,key=[k.skin,k.hair,k.hat,k.cloth,k.beard,!!p.ail,sad,p.alive,p.small?1:0,p.f?1:0].join('|'); if(faceCache.has(key))return faceCache.get(key);
  const P=new Pix(28,28),sk=ramp(p.ail?mix(k.skin,'#a9c47e',.42):k.skin),hr=ramp(k.hair),C=ramp(k.cloth),her=p.f||['bonnet','scarf'].includes(k.hat),h=k.hat,bd=k.beard,sm=p.small?1:0,Y=7+sm; // Y is the row of the hairline; the face is columns 8 to 19
  const R=(x,y,w,q,c)=>P.rect(x,y,w,q,c);
  // shoulders
  for(let y=0;y<6;y++){const a=y<1?6:y<2?4:y<3?3:2;R(a,22+y,28-a*2,1,C[1]);R(a,22+y,2,1,C[0]);R(24-a+(a>4?1:0),22+y,3,1,C[2])} 
  if(her){ R(10,21,8,2,'#f6ecd8');R(8,22,12,1,'#f6ecd8');R(9,23,3,1,'#d9c8b6');R(16,23,3,1,'#d9c8b6');R(13,23,2,2,C[3]) } else { R(9,21,3,3,mix(k.cloth,'#ffffff',.3));R(16,21,3,3,mix(k.cloth,'#ffffff',.14));R(13,23,2,5,C[2]);P.set(13,25,'#f0d9a0');if(['top','bowler'].includes(h)){R(12,22,4,2,'#a03c44');P.set(13,22,'#d4605c')} else if(h==='slouch'||h==='sombrero'){R(11,22,6,1,'#c8452f');R(12,23,4,1,'#8f2c2a')} }
  R(11,19,6,3,sk[2]);R(11,19,2,3,sk[2]);R(12,21,4,1,sk[3]);
  // hair behind, then the face
  if(her)R(7,Y+1,14,9,hr[2]); else {R(7,Y,14,7,hr[1])} if(bd==='long')R(7,Y+4,14,8,hr[2]);
  for(let y=0;y<13-sm;y++){const n=12-sm,a=y===0?1:y>=n?3:y===n-1?2:y===n-2?1:0;R(8+a,Y+1+y,12-a*2,1,sk[1]);R(20-a-2,Y+1+y,2,1,sk[2])} R(9,Y+3,3,2,sk[0]);R(12,Y+3,3,1,sk[0]); R(7,Y+6,1,3,sk[1]);R(20,Y+6,1,3,sk[2]);
  const ey=Y+6,red=mix(k.skin,'#e0503a',p.ail?.12:.34); R(8,ey+3,2,2,red);R(17,ey+3,2,2,red); // cheeks
  // two plain dot eyes under a brow
  for(const x of [10,16]){ if(p.alive===false){R(x-1,ey+1,3,1,DARK);continue} R(x,ey,p.ail?2:2,p.ail?1:3,DARK); if(!p.ail)P.set(x,ey,'#ffffff') } const br=her?hr[2]:hr[3]; if(!her||1){ R(9,ey-2+(sad?0:0),3,1,br);R(16,ey-2,3,1,br); if(sad){P.set(9,ey-1,br);P.set(18,ey-1,br);P.set(9,ey-2,sk[1]);P.set(18,ey-2,sk[1])} if(her&&!p.ail){P.set(9,ey,DARK);P.set(18,ey,DARK)} }
  R(14,ey+2,1,2,sk[2]);R(13,ey+3,2,1,sk[2]); const my=ey+6-(sm?1:0),mc=her?'#c2473f':mix(k.skin,'#6b2028',.62);
  if(bd==='full'||bd==='long'){ const e=bd==='long'?8:4; for(let y=0;y<e+3;y++){const a=y<2?0:y<4?1:y<6?2:y<8?3:4;if(y<3){R(8,ey+3+y,2,1,hr[1]);R(18,ey+3+y,2,1,hr[2])} else {R(8+a-1,ey+3+y,12-a*2+2,1,hr[1]);R(8+a-1,ey+3+y,2,1,hr[0]);R(19-a-1,ey+3+y,2,1,hr[2])}} for(let i=0;i<e;i++)P.set(10+(i*5)%8,ey+8+i%Math.max(2,e-1),hr[2]) } else if(bd==='side'){R(7,ey-1,2,7,hr[1]);R(19,ey-1,2,7,hr[2]);R(8,ey+5,2,2,hr[1]);R(18,ey+5,2,2,hr[2])}
  if(sad){R(12,my,4,1,mc);P.set(11,my+1,mc);P.set(16,my+1,mc)} else {R(12,my,4,1,mc);P.set(11,my-1,mc);P.set(16,my-1,mc);if(her)R(13,my+1,2,1,mix(mc,'#ffffff',.2))}
  if(bd&&bd!=='side'){R(10,my-2,8,1,hr[1]);R(10,my-1,3,1,hr[1]);R(15,my-1,3,1,hr[2]);P.set(9,my-1,hr[1]);P.set(18,my-1,hr[2])}
  // hair in front
  if(her){R(8,Y+1,12,1,hr[1]);R(8,Y+2,5,1,hr[1]);R(15,Y+2,5,1,hr[1]);R(8,Y+3,2,3,hr[1]);R(18,Y+3,2,3,hr[2]);R(9,Y+1,4,1,hr[0]);P.set(13,Y+2,hr[3])} else {R(7,Y+1,2,5,hr[1]);R(19,Y+1,2,5,hr[2]);R(8,Y,12,2,hr[1]);R(8,Y+2,4,1,hr[1]);R(9,Y,5,1,hr[0]);R(16,Y+2,3,1,hr[2])}
  if(her&&!['bonnet','scarf'].includes(h)){R(6,Y+1,3,12,hr[1]);R(6,Y+1,1,12,hr[0]);R(19,Y+1,3,12,hr[2]);R(7,Y+13,3,2,hr[2]);R(18,Y+13,3,2,hr[3])}
  const brim=(x,y,w,Q)=>{R(x,y,w,1,Q[0]);R(x,y+1,w,1,Q[1]);R(x+1,y+2,w-2,1,Q[3]);R(8,y+3,12,1,sk[2])}, crown=(x,y,w,q,Q,band)=>{R(x,y,w,q,Q[1]);R(x+1,y-1,w-2,1,Q[0]);R(x,y,2,q,Q[0]);R(x+w-3,y,3,q,Q[2]);if(band)R(x,y+q-2,w,2,band)};
  if(h==='bonnet'){const Q=ramp('#f3e6ca');R(8,Y-3,12,1,Q[0]);R(6,Y-2,16,2,Q[0]);R(5,Y,3,12,Q[1]);R(4,Y+2,2,8,Q[1]);R(20,Y,3,12,Q[2]);R(22,Y+2,2,8,Q[2]);R(6,Y,16,1,Q[1]);for(let x=8;x<20;x+=3)P.set(x,Y-1,Q[2]);R(6,Y+12,3,2,Q[2]);R(19,Y+12,3,2,Q[3]);R(9,Y+13,3,1,Q[1]);R(16,Y+13,3,1,Q[2]);R(12,Y+14,4,2,C[1]);P.set(11,Y+15,C[1]);P.set(16,Y+15,C[2])}
  else if(h==='scarf'){const Q=ramp(mix(k.cloth,'#ffffff',.42));R(9,Y-2,10,1,Q[0]);R(7,Y-1,14,2,Q[1]);R(6,Y+1,2,11,Q[1]);R(20,Y+1,2,11,Q[2]);R(7,Y+11,3,3,Q[1]);R(18,Y+11,3,3,Q[2]);R(10,Y+13,8,2,Q[1]);R(13,Y+14,3,3,Q[2]);for(const [x,y] of [[10,-1],[15,0],[18,-1],[6,4],[21,6],[7,9]])P.set(x,Y+y,'#fff6e0')}
  else if(h==='top'){crown(9,1,10,7,ramp('#4a4468'),'#a83e46');brim(5,Y,18,ramp('#4a4468'))} else if(h==='bowler'){crown(8,3,12,5,ramp('#664a50'),'#35232c');brim(5,Y,18,ramp('#664a50'))}
  else if(h==='sombrero'){crown(10,2,8,6,ramp('#e4ba6a'),'#c03a2c');brim(1,Y,26,ramp('#e4ba6a'))} else if(h==='slouch'){crown(8,3,12,5,ramp('#96693f'),'#4a2f2a');R(13,2,3,1,sk&&ramp('#96693f')[2]);brim(3,Y,22,ramp('#96693f'))}
  else if(h==='fur'){const Q=ramp('#8f6238');R(8,2,12,1,Q[0]);R(6,3,16,6,Q[1]);R(6,3,3,5,Q[0]);R(19,3,3,6,Q[2]);for(let x=6;x<22;x+=2){P.set(x,9,Q[1]);P.set(x+1,6+(x%4?1:0),Q[2]);P.set(x,4+(x%3),Q[0])}R(21,8,3,13,Q[1]);for(const y of [10,14,18])R(21,y,3,2,Q[3])}
  else if(h==='flat'){const Q=ramp('#7a7496');R(8,Y-4,13,1,Q[0]);R(6,Y-3,16,3,Q[1]);R(6,Y-3,4,1,Q[0]);R(18,Y-3,4,3,Q[2]);R(8,Y,12,1,Q[2]);R(9,Y+1,10,1,Q[3])} else {R(8,Y-2,12,2,hr[1]);R(9,Y-3,8,1,hr[0]);R(7,Y-1,14,2,hr[1]);R(9,Y-2,5,1,hr[0]);R(18,Y-1,3,3,hr[2])}
  if(p.ail){P.set(20,Y+3,'#bfe6f2');P.set(20,Y+4,'#7cc0dc')} P.outline(DARK);
  const S=8,out=mkcv(28*S,28*S),c=out.getContext('2d'); c.imageSmoothingEnabled=false; const A=mix(k.cloth,'#ffd9a0',.62),b=mix(A,k.cloth,.35); for(let y=0;y<28;y++)for(let x=0;x<28;x++){c.fillStyle=(y-10)/20+bay(x,y)*.9>.5?b:A;c.fillRect(x*S,y*S,S,S)} c.drawImage(P.canvas(0,0,1),0,0,28*S,28*S);
  if(!p.alive){ const d=c.getImageData(0,0,28*S,28*S); for(let i=0;i<d.data.length;i+=4){ const q=(d.data[i]*.3+d.data[i+1]*.5+d.data[i+2]*.2)*.62; d.data[i]=q+14;d.data[i+1]=q+8;d.data[i+2]=q+22 } c.putImageData(d,0,0) }
  const url=out.toDataURL(); faceCache.set(key,url); return url }
