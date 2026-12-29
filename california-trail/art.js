/* California Trail: the pixel-art trail scene, portraits, and sound. Everything is drawn in code. */
const hex = h => [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mixCache = new Map();
function mix(a,b,t){ const k=a+b+(t*64|0); let v=mixCache.get(k); if(v)return v; t=(t*64|0)/64; const A=hex(a),B=hex(b); v='#'+A.map((x,i)=>Math.round(x+(B[i]-x)*t).toString(16).padStart(2,'0')).join(''); if(mixCache.size>9000)mixCache.clear(); mixCache.set(k,v); return v }
const hash = n => { const x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x) };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const Scene = {
  cv:null,c:null,W:0,H:0,px:3,scroll:0,wheel:0,tod:.35,moving:false,camp:false,biome:'prairie',weather:'clear',land:null,landT:0,party:[],oxen:4,foot:false,refugees:0,title:false,parts:[],t:0,
  init(cv){ this.cv=cv; this.c=cv.getContext('2d'); new ResizeObserver(()=>this.size()).observe(cv.parentElement); this.size() },
  size(){ const r=this.cv.parentElement.getBoundingClientRect(); this.px=r.width<620?2:3; this.W=Math.max(120,Math.ceil(r.width/this.px)); this.H=Math.max(80,Math.ceil(r.height/this.px)); this.cv.width=this.W; this.cv.height=this.H; this.draw() },
  tick(dt){ this.t+=dt; if(this.moving&&!calm){ this.scroll+=dt*26; this.wheel+=dt*2.6 } this.draw() },
  R(x,y,w,h,col){ this.c.fillStyle=col; this.c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h))) },
  disc(x,y,r,col){ for(let j=-r;j<=r;j++){ const w=Math.sqrt(r*r-j*j); this.R(x-w,y+j,w*2,1,col) } },
  line(x0,y0,x1,y1,col,w=1){ const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))); for(let i=0;i<=n;i++)this.R(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,w,w,col) },
  ridge(base,amp,freq,par,col,jag,cap){ const o=this.scroll*par; for(let x=0;x<this.W;x+=1){ const u=(x+o)*freq; let h=Math.sin(u)*.5+Math.sin(u*2.3+1.7)*.3+Math.sin(u*.41+4)*.5; if(jag){ const k=u*1.6,f=k-Math.floor(k),a=hash(Math.floor(k)+jag),b=hash(Math.floor(k)+1+jag); h=h*.35+(a+(b-a)*f)*1.5-.35; h+=(hash(Math.floor((x+o)*.5)+jag)-.5)*.12 }
      const y=base-amp*(h*.5+.5); this.R(x,y,1,this.H-y,col); if(cap&&h>cap.at){ const d=(h-cap.at)*amp*.55*(0.6+.5*hash(Math.floor((x+o)*.7))); this.R(x,y,1,d,cap.col) } } },
  draw(){
    const {c,W,H}=this; if(!c)return; const b=BIOMES[this.biome], hz=Math.round(H*.6), t=this.tod;      // tod 0 dawn .5 noon 1 night
    const dusk=clamp(Math.abs(t-.45)*2.4-.45,0,1), night=clamp((t-.8)*5,0,1), wet=['rain','storm','snow','blizzard','fog'].includes(this.weather)?.55:0;
    let top=mix(b.sky[0],'#6b4a86',dusk*.7), bot=mix(b.sky[1],'#ff8d4f',dusk*.75); top=mix(top,'#141433',night); bot=mix(bot,'#3b2a5c',night); top=mix(top,'#75808f',wet); bot=mix(bot,'#b4b8bd',wet);
    const bands=14; for(let i=0;i<bands;i++){ const y0=hz*i/bands; this.R(0,y0,W,hz/bands+1,mix(top,bot,i/(bands-1))) ; if(i)for(let x=(i%2);x<W;x+=2)this.R(x,y0-1,1,1,mix(top,bot,i/(bands-1))) }
    if(night>.3)for(let i=0;i<70;i++)if(hash(i*3+(this.t*.7+i|0)%9*.0001)>.15)this.R(hash(i)*W,hash(i+99)*hz*.8,1,1,mix('#ffffff',top,1-night));
    if(!wet||this.title){ const sx=W*(.12+t*.8), sy=this.title?hz*.6:hz*(.86-Math.sin(clamp(t,0,1)*Math.PI*.95)*.68); if(night<.6){ this.disc(sx,sy,Math.round(H*.055),mix('#fff3c4','#ffb14a',dusk)) } else { this.disc(W*.74,hz*.24,Math.round(H*.04),'#f1ead2'); this.disc(W*.74+4,hz*.24-2,Math.round(H*.034),top) } }
    for(let i=0;i<4;i++){ const cx=((hash(i+5)*W*1.4-this.scroll*.04-this.t*1.1)%(W*1.4)+W*1.4)%(W*1.4)-W*.2, cy=hz*(.1+hash(i+2)*.3), col=mix(mix('#ffffff',bot,.35+wet*.4),top,night*.75); for(let k=0;k<4;k++)this.R(cx+k*7-hash(i+k)*5,cy+k%2*2,18+hash(k+i)*14,3,col) }
    const N=(col,d)=>mix(mix(mix(col,bot,d),'#8f97a0',wet*.5),'#17163a',night*.74);
    const alpine=['sierra','mountain','high','snow','valley'].includes(this.biome), capCol=N('#fbf6f2',.12);
    this.ridge(hz+2,H*(alpine?.34:.12),alpine?.02:.013,.05,N(b.far,.28),alpine?3:0,alpine?{at:.28,col:capCol}:null);
    if(this.biome==='sonora'||this.biome==='alkali'||this.biome==='basin') this.ridge(hz+2,H*.17,.028,.08,N(b.far,.12),17);
    this.ridge(hz+3,H*.1,.021,.17,N(b.mid,.18),0);
    this.flora(hz+2,.3,.55,b,N,40);
    if(this.land)this.landmark(this.land,hz,N);
    this.ridge(hz+H*.07,H*.05,.03,.45,N(b.near,.05),0);
    this.R(0,hz+H*.06,W,H,N(b.ground,0));
    for(let i=0;i<W*.9;i++){ const x=((hash(i)*W*1.2-this.scroll*(.5+hash(i+50)*.5))%(W*1.2)+W*1.2)%(W*1.2)-5, y=hz+H*.07+hash(i+50)*H*.4; this.R(x,y,1+hash(i+7)*3,1,N(mix(b.ground,i%2?'#000000':'#ffffff',.13),0)) }
    const py=Math.round(hz+H*.155), ph=Math.round(H*.115); this.R(0,py,W,ph,N(b.path,0)); this.R(0,py+2,W,1,N(mix(b.path,'#000000',.16),0)); this.R(0,py+ph-3,W,1,N(mix(b.path,'#000000',.2),0));
    for(let i=0;i<40;i++){ const x=((hash(i+400)*W*1.1-this.scroll)%(W*1.1)+W*1.1)%(W*1.1); this.R(x,py+3+hash(i+9)*(ph-6),2,1,N(mix(b.path,'#000000',.22),0)) }
    this.train(py+ph-4,N,night);
    this.flora(hz+H*.36,1.15,1.35,b,N,64);
    this.sky2(night);
  },
  flora(y,par,sc,b,N,gap){ const o=this.scroll*par, i0=Math.floor(o/gap); for(let i=i0-1;i<=i0+Math.ceil(this.W/gap)+1;i++){ const h=hash(i*7.3+par*100), x=i*gap-o+h*gap*.8, yy=y+hash(i+par*9)*this.H*.05*sc; if(h<.22)continue; this.plant(b.flora,x,yy,sc,h,N) } },
  plant(k,x,y,s,h,N){ const R=(...a)=>this.R(...a);
    if(k==='pine'||k==='snowpine'){ const H=(16+h*16)*s, g=N('#27513f',.05), g2=N('#1b3c33',.05), sn=N('#f3f7fa',0); R(x-1,y-3*s,2*s,3*s,N('#5a3b25',0)); for(let j=0;j<H;j++){ const lay=(j%Math.max(3,5*s|0))/Math.max(3,5*s|0), w=(j/H*.75+lay*.3)*H*.36; R(x-w,y-H-2*s+j,w*2,1,g); R(x+w*.15,y-H-2*s+j,w*.85,1,g2); if(k==='snowpine'&&lay<.35)R(x-w,y-H-2*s+j,w*1.5,1,sn) } }
    else if(k==='cactus'){ if(h>.55){ const H=(12+h*10)*s,g=N('#4d7c4e',.03),d=N('#355d3e',.03); R(x,y-H,3*s,H,g);R(x+2*s,y-H,1*s,H,d);R(x-4*s,y-H*.6,2*s,H*.28,g);R(x-4*s,y-H*.36,4*s,2*s,g);R(x+5*s,y-H*.75,2*s,H*.3,g);R(x+3*s,y-H*.48,4*s,2*s,d) } else { const g=N('#7b8a4c',.03); for(let a=-3;a<=3;a++)this.line(x,y,x+a*1.6*s,y-(7-Math.abs(a))*s,g) } }
    else if(k==='bones'){ const w=N('#fbf5e6',0),d=N('#b9a88c',0); if(h>.86){ R(x,y-5*s,12*s,3*s,N('#7c654c',0)); R(x+2*s,y-9*s,1,5*s,N('#7c654c',0)); R(x+9*s,y-10*s,1,6*s,N('#7c654c',0)) } else if(h>.6){ for(let i=0;i<4;i++){R(x+i*3*s,y-5*s,1,5*s,w)} R(x-2*s,y-5*s,13*s,1,w); R(x-6*s,y-3*s,4*s,3*s,w); R(x-5*s,y-2*s,1,1,d) } else R(x,y,6*s,1,d) }
    else if(k==='sage'){ const g=N('#8a946c',.03),d=N('#646f50',.03); R(x-4*s,y-3*s,9*s,3*s,d);R(x-3*s,y-5*s,6*s,4*s,g);R(x+1*s,y-4*s,4*s,2*s,g) }
    else if(k==='poppy'){ if(h>.8&&s<1){ const g=N('#5b6d33',.05); this.disc(x,y-13*s,Math.round(9*s),g); this.disc(x+6*s,y-10*s,Math.round(6*s),N('#46582b',.05)); R(x-1,y-6*s,3*s,6*s,N('#5a3b25',0)) } else for(let i=0;i<7;i++){ const px=x+(hash(h*99+i)*22-11)*s,ph=(3+hash(h*50+i)*4)*s; R(px,y-ph,1,ph,N('#5f7a34',0)); R(px-1,y-ph-1,Math.max(2,2*s),2,N(i%3?'#ff7b1c':'#ffa52e',0)) } }
    else { const g=N('#7f9a3e',.03),d=N('#5f7a30',.03); for(let i=-3;i<=3;i++)this.line(x+i*s,y,x+i*1.8*s,y-(4+hash(h*90+i)*5)*s,i%2?g:d); if(h>.75)R(x,y-8*s,2,2,N('#f6d34a',0)) } },
  train(y,N,night){
    const W=this.W, s=1, R=(...a)=>this.R(...a), bob=k=>this.moving&&!calm?Math.round(Math.abs(Math.sin(this.wheel*2.4+k))*1):0;
    const cx=Math.round(this.camp?W*.36:W*.4);
    if(this.camp){ const fx=Math.round(W*.6); if(night>.2){ const g=this.c.createRadialGradient(fx,y-2,2,fx,y-2,this.H*.42); g.addColorStop(0,'rgba(255,150,60,.55)'); g.addColorStop(1,'rgba(255,120,40,0)'); this.c.fillStyle=g; this.c.fillRect(0,0,W,this.H) }
      R(fx-5,y,11,2,'#4a2c1a'); for(let i=0;i<5;i++){ const h=4+hash(i+Math.floor(this.t*8))*7; R(fx-4+i*2,y-h,2,h,i%2?'#ffb53a':'#ff6a1f') } R(fx-1,y-5,2,5,'#fff0a8') }
    if(!this.foot) this.wagon(cx-46,y,N,bob);
    if(!this.foot){ const n=Math.min(6,this.oxen); for(let i=0;i<n;i++){ const col=Math.floor(i/2), back=i%2===0; if(this.camp)this.ox(cx+W*.36+i*15-(i%2)*4,y-8+(i%3)*4,N,i,false); else this.ox(cx+8+col*31+(back?4:0),y-(back?5:0),N,i,true) } if(n&&!this.camp)R(cx-4,y-9,n>4?86:n>2?56:26,1,N('#5a3b25',0)) }
    const ps=this.party; ps.forEach((p,i)=>{ let x,yy=y+4; if(this.camp){ x=W*.6+[-26,-15,14,24,34,-37,45][i%7]; yy=y+[1,5,5,1,6,3,4][i%7] } else if(this.foot)x=cx+30-i*17; else x=cx-66-i*13+(i===0?W*.0+186*0:0); this.walker(x,yy,p,i,N) });
    if(!this.camp&&this.refugees)for(let i=0;i<Math.min(8,this.refugees);i++)this.walker(cx+30-(ps.length+i)*17,y+4,{look:{skin:'#e3b184',hair:'#4a2c18',hat:i%2?'scarf':'none',cloth:['#6d6a78','#7a5c4a','#56606e'][i%3]},small:i%3!==0},i+7,N);
  },
  walker(x,y,p,i,N){ const k=p.look||{}, R=(a,b,w,h,c)=>this.R(x+a,y+b,w,h,N(c,0)), step=this.moving&&!calm?Math.sin(this.wheel*3+i*1.7):0, s=p.small?-4:0, sick=p.ail||p.hp<30;
    const skirt=['bonnet','scarf'].includes(k.hat); this.c.fillStyle='rgba(20,10,30,.22)'; this.c.fillRect(Math.round(x-4),Math.round(y),10,2);
    if(skirt){R(-3,-9-s*0,7,8+s*.5,mix(k.cloth,'#000000',.18));R(-3+step,-1,2,2,'#2a1a14');R(2-step,-1,2,2,'#2a1a14')} else {R(-2+step*2,-6,2,7,'#3c3038');R(1-step*2,-6,2,7,'#2c2329')}
    R(-3,-14-s,7,7,k.cloth); R(2,-14-s,2,7,mix(k.cloth,'#000000',.2)); R(-1-step*1.5,-13-s,2,6,mix(k.cloth,'#ffffff',.15)); if(i===0&&!skirt){R(5,-20,1,17,'#4b3a30');R(5,-8,1,5,'#7b4a26')}
    R(-2,-20-s,5,6,sick?mix(k.skin,'#a9c08a',.45):k.skin); R(-2,-20-s,2,4,k.hair); if(k.beard)R(1,-16-s,3,2,k.hair); this.hat(k,R,-s) },
  hat(k,R,s){ const h=k.hat; if(h==='bonnet'){R(-3,-22+s,6,4,'#f3e9d8');R(-3,-20+s,2,5,'#f3e9d8')} else if(h==='scarf'){R(-3,-22+s,7,3,k.cloth);R(-3,-20+s,2,3,k.cloth)} else if(h==='top'){R(-4,-21+s,9,1,'#201b26');R(-2,-26+s,5,5,'#201b26')} else if(h==='bowler'){R(-4,-21+s,9,1,'#2d2326');R(-2,-24+s,5,3,'#2d2326')} else if(h==='sombrero'){R(-6,-21+s,14,1,'#d9b36a');R(-1,-24+s,4,3,'#d9b36a')} else if(h==='fur'){R(-3,-23+s,7,4,'#6b4a2c');R(-4,-20+s,2,5,'#4a321d')} else if(h==='slouch'){R(-5,-21+s,11,1,'#6a4a30');R(-2,-24+s,5,3,'#7a5638')} else if(h==='flat'){R(-3,-22+s,8,2,'#575063')} else R(-2,-21+s,5,1,k.hair) },
  ox(x,y,N,i,yoke){ const col=['#8c5a36','#a87446','#6d4a38','#c9a581','#7b4a2a','#94694a'][i%6], R=(a,b,w,h,c)=>this.R(x+a,y+b,w,h,N(c,0)), st=this.moving&&!calm?Math.sin(this.wheel*3+i*1.3):0, dk=mix(col,'#000000',.3);
    this.c.fillStyle='rgba(20,10,30,.2)'; this.c.fillRect(Math.round(x),Math.round(y+1),26,2);
    R(3+st*2,-6,3,8,dk);R(18-st*2,-6,3,8,dk);R(1-st*2,-7,3,9,col);R(16+st*2,-7,3,9,col); R(0,-16,22,10,col);R(1,-17,19,1,mix(col,'#ffffff',.2));R(0,-9,22,3,dk);R(-1,-15,1,8,dk); if(i%3===0)R(6,-14,6,5,'#eaddc6');
    const g=!yoke&&!this.moving?6:0; R(21,-18+g,7,7,col);R(27,-15+g,4,4,mix(col,'#ffffff',.3));R(25,-17+g,1,1,'#1a1010');R(21,-21+g,1,3,'#efe4cc');R(26,-21+g,1,3,'#efe4cc'); if(yoke)R(19,-19,3,8,'#6b4526') },
  wagon(x,y,N,bob){ const R=(a,b,w,h,c)=>this.R(x+a,y+b,w,h,N(c,0)), b=bob(0); this.c.fillStyle='rgba(20,10,30,.25)'; this.c.fillRect(Math.round(x-2),Math.round(y+1),50,3);
    for(let j=0;j<20;j++){ const u=j/19, w=44+Math.sin(u*Math.PI)*3-(1-u)*2, off=-(1-u)*3; const top=Math.pow(1-u,3)*8; R(0+off+top*.6,-38+j-b,w+6*(1-u)-top*1.2,1,mix('#fbf3e2','#d8c3a6',u*.75)) } for(let j=1;j<5;j++)for(let k=0;k<17;k++)R(j*9-2,-36+k-b,1,1,k%2?'#d9c6aa':'#efe3cd'); R(38,-33-b,7,13,'#6b4a3a'); R(40,-31-b,4,11,'#3c2830');
    R(-2,-19-b,48,8,'#2f7f86');R(-2,-19-b,48,1,'#58aeb0');R(-2,-12-b,48,1,'#1e555c');R(46,-15-b,6,2,'#5a3b25'); R(8,-15-b,7,6,'#7b4a26');R(8,-13-b,7,1,'#caa36a');
    this.wheelAt(x+7,y-7,8,N);this.wheelAt(x+38,y-6,7,N) },
  wheelAt(x,y,r,N){ const c1=N('#c8432b',0),c2=N('#7c2618',0); for(let a=0;a<44;a++){ const q=a/44*6.283; this.R(x+Math.cos(q)*r,y+Math.sin(q)*r,1.4,1.4,c2) } for(let k=0;k<4;k++){ const q=this.wheel+k*Math.PI/4; this.line(x-Math.cos(q)*(r-1),y-Math.sin(q)*(r-1),x+Math.cos(q)*(r-1),y+Math.sin(q)*(r-1),c1) } this.R(x-1,y-1,3,3,c2) },
  landmark(k,hz,N){ const W=this.W,H=this.H,s=Math.max(.8,H/150), x=W*.73+(1-this.landT)*W*.6, y=hz+H*.055, R=(a,b,w,h,c,d=.08)=>this.R(x+a*s,y+b*s,w*s,h*s,N(c,d));
    const house=(a,w,h,c,roof)=>{R(a,-h,w,h,c);R(a+w*.72,-h,w*.28,h,mix(c,'#000000',.2));for(let j=0;j<8;j++)R(a-2+j*.8,-h-j,w+4-j*1.6,1.2,roof);R(a+w*.3,-h*.55,w*.18,h*.55,'#3a2530');R(a+w*.62,-h*.65,w*.13,h*.25,'#ffd27a')};
    const tipi=(a,h,c)=>{for(let j=0;j<h;j++)R(a-j*.42,-h+j,j*.84+1,1.2,j%9===6?'#a8402c':c);R(a-2,-h-4,1,5,'#5a3b25');R(a+1,-h-4,1,5,'#5a3b25');R(a-1.5,-6,3,6,'#4a3026')};
    if(k==='chimney'){ for(let j=0;j<34;j++)R(-34+j*.3,-j*.9,74-j*1.7,1.2,mix('#d7a56a','#b67c4c',j/34)); R(-6,-74,8,46,'#d9a86c');R(-1,-72,3,44,'#b07a4a');R(-5,-79,5,7,'#e2b67c');R(-9,-32,15,8,'#cf9a60') }
    else if(k==='dome'){ for(let j=0;j<34;j++){const w=Math.sqrt(1-Math.pow(1-j/34,2))*62;R(-w,-34+j,w*2,1.3,mix('#cbb5a4','#93807c',j/34));R(w*.3,-34+j,w*.7,1.3,'#8a7674')} for(let i=0;i<9;i++)R(-45+i*10,-8-hash(i)*14,5,1,'#7b6866') }
    else if(k==='spires'){ [[-46,40,13],[-30,58,15],[-10,34,18],[12,66,14],[28,46,17],[48,30,14]].forEach(([a,h,w],i)=>{for(let j=0;j<h;j++){const ww=w*(.45+.55*Math.pow(j/h,.6));R(a-ww/2,-h+j,ww,1.3,mix('#e0c2a0','#a98672',j/h));R(a+ww*.12,-h+j,ww*.38,1.3,'#94735f')}}) }
    else if(k==='fort'){ tipi(-66,22,'#efdcb8');tipi(-52,17,'#e4cda4'); R(-38,-22,84,22,'#e9d9bc');R(-38,-22,84,2,'#fff2d8');R(10,-20,36,20,'#d2bd9b');[[-42,30],[38,30]].forEach(([a,h])=>{R(a,-h,14,h,'#dcc7a3');R(a+9,-h,5,h,'#bda681');for(let i=0;i<3;i++)R(a+i*5,-h-3,3,3,'#dcc7a3');R(a+4,-h*.6,3,4,'#4a3026')}); R(-4,-15,13,15,'#6b4526');R(2,-15,1,15,'#3f2616'); R(16,-52,1,32,'#7b5a3a'); const f=Math.sin(this.t*4); for(let i=0;i<7;i++)R(17+i*2,-52+Math.sin(this.t*4+i*.6)*1,2,8,i<3?'#2f4a86':(i%2?'#c8432b':'#f6ead4'),0) }
    else if(k==='town'){ house(-62,22,16,'#c78a5a','#7b3f2c');house(-34,18,24,'#e6d0a6','#5d5068');house(-10,28,18,'#a85a3c','#4c4254');house(24,20,26,'#d9b98a','#7b3f2c');house(50,18,15,'#8aa0a0','#5d5068');R(-29,-42,6,10,'#e6d0a6');R(-27,-52,2,10,'#5d5068') }
    else if(k==='pueblo'){ [[-60,26,15],[-36,30,24],[-8,24,17],[14,34,27],[44,24,14]].forEach(([a,w,h],i)=>{R(a,-h,w,h,i%2?'#d69a6a':'#c98656');R(a+w*.7,-h,w*.3,h,'#a96a42');R(a-1,-h,w+2,1.5,'#ebb98a');for(let q=0;q<4;q++)R(a+3+q*w/4.5,-h+4,2,1.5,'#6b3f28');R(a+w*.25,-9,5,9,'#3a7f86')}); R(23,-40,14,14,'#d69a6a');R(27,-36,5,7,'#ffd27a');R(29,-47,1.5,7,'#5a3b25');R(27,-45,5.5,1.5,'#5a3b25') }
    else if(k==='river'){ const wc=N('#4fa3b8',.05),wl=N('#a8dce0',0); for(let j=0;j<H*.1;j++)this.R(0,hz+H*.045+j,W,1,j%4===1?N('#6db9c6',.05):wc); for(let i=0;i<26;i++)this.R((hash(i)*W+this.t*9)%W,hz+H*.05+hash(i+3)*H*.08,6,1,wl); [-30,-12,34,52].forEach((a,i)=>{const h=20+hash(i)*10;R(a,-h*.5,2,h*.5,'#6b4a30');this.disc(x+(a+1)*s,y-h*s*.8,Math.round(9*s),N('#6e9440',.05))}) }
    else if(k==='marsh'||k==='springs'){ const n=k==='marsh'?3:1; for(let q=0;q<n;q++)for(let j=0;j<7;j++){const w=(k==='marsh'?56:34)*Math.sqrt(1-Math.pow((j-3)/4,2));R(-w+q*46-40*(n>1),-4+j,w*2,1.2,j%3?'#5cb0b8':'#a8dce0',.02)} for(let i=0;i<34;i++){const a=hash(i)*130-65,h=6+hash(i+8)*(k==='marsh'?14:8);R(a,-h+2,1,h,i%3?'#7c8f45':'#9fae58',.02);if(k==='marsh'&&i%4===0)R(a-.5,-h,2,4,'#6b4526',.02)} if(k==='springs'){[-52,46].forEach((a,i)=>{R(a,-13,2.5,13,'#6b4a30');this.disc(x+(a+1)*s,y-19*s,Math.round(10*s),N('#6e9440',.05))})} }
    else if(k==='pass'){ for(let j=0;j<30;j++){R(-90,-j,60-j*1.6,1.3,mix('#9a8f86','#7c7280',j/30));R(34+j*1.5,-j,80,1.3,mix('#8c827e','#6f6678',j/30))} R(-3,-15,2,15,'#6b4526');R(-9,-15,14,5,'#c79c63') }
    else if(k==='peak'){ for(let j=0;j<92;j++){const w=j*.7+hash(Math.floor(j/7))*13*Math.min(1,j/20);const e=hash(j)*4;R(-w-e,-92+j,w*2+e,1.3,mix('#8791b3','#5e6888',j/92),.1);R(w*.1+Math.sin(j*.35)*4,-92+j,w*.9,1.3,'#4f5878',.1);if(j<30+hash(j)*10)R(-w-e,-92+j,w*1.25,1.3,'#ffffff',.05)} }
    else if(k==='camp'||k==='pines'){ if(k==='camp')[[-48,20],[-20,26],[16,22],[42,18]].forEach(([a,h],i)=>{for(let j=0;j<h;j++){R(a-j*.6,-h+j,j*1.2,1.2,'#f1e4c8');R(a+j*.1,-h+j,j*.5,1.2,'#cdb994')}R(a-2,-h*.4,3,h*.4,'#4a3026')}); [-66,-34,0,30,58].forEach((a,i)=>this.plant(this.biome==='snow'?'snowpine':'pine',x+a*s,y,1.4*s,hash(i),N)) }
    else if(k==='cabins'){ for(let j=0;j<20;j++)R(-80+j*.9,-j*.5,160-j*4,1.2,'#ffffff',0); [[-34,1],[6,1],[36,0]].forEach(([a])=>{R(a,-15,18,6,'#5a3b25');R(a-2,-18,22,4,'#ffffff',0);R(a+13,-23,3,6,'#6f6678');for(let i=0;i<5;i++)R(a+14+Math.sin(this.t+i)*3+i,-27-i*5,3,3,'#c9ced8',0)}); [-60,-14,62].forEach((a,i)=>this.plant('snowpine',x+a*s,y-5,1.5*s,.4+hash(i)*.5,N)) }
  },
  sky2(){ const {W,H,weather:w}=this, T=this.t; if(w==='rain'||w==='storm'){ for(let i=0;i<(w==='storm'?170:90);i++){ const x=(hash(i)*W*1.3-T*60*(1+hash(i))%W+W*2)%W, y=(hash(i+9)*H+T*260*(.7+hash(i)*.5))%H; this.R(x,y,1,4,'#c4d8e6') } if(w==='storm'&&!calm&&hash(Math.floor(T*3))>.965){ this.c.fillStyle='rgba(255,255,255,.35)'; this.c.fillRect(0,0,W,H) } }
    if(w==='snow'||w==='blizzard')for(let i=0;i<(w==='blizzard'?330:130);i++){ const v=w==='blizzard'?110:12; const x=((hash(i)*W-T*v*(.6+hash(i+2))+Math.sin(T+i)*4)%W+W)%W, y=(hash(i+9)*H+T*28*(.5+hash(i)))%H; this.R(x,y,hash(i)>.7?2:1,1,'#ffffff') }
    if(w==='dust'){ this.c.fillStyle='rgba(214,164,104,.38)'; this.c.fillRect(0,0,W,H); for(let i=0;i<90;i++)this.R(((hash(i)*W-T*130*(.5+hash(i)))%W+W)%W,hash(i+4)*H,5,1,'#e8c491') }
    if(w==='fog'){ this.c.fillStyle='rgba(222,226,228,.42)'; this.c.fillRect(0,H*.25,W,H*.6) }
    if(w==='blizzard'){ this.c.fillStyle='rgba(230,238,245,.35)'; this.c.fillRect(0,0,W,H) } },
};

/* ---------- portraits, 24x24 ---------- */
function portrait(p){
  const cv=document.createElement('canvas'); cv.width=cv.height=24; const c=cv.getContext('2d'), k=p.look, R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
  const dead=!p.alive, sk=p.ail?mix(k.skin,'#a9c08a',.4):k.skin, sh=mix(sk,'#5a2a2a',.25);
  R(0,0,24,24,mix(k.cloth,'#f8dfa2',.55)); R(0,16,24,8,mix(k.cloth,'#f8dfa2',.4)); R(4,19,16,5,k.cloth);R(6,18,12,2,k.cloth);R(10,18,4,3,sh); R(16,20,4,4,mix(k.cloth,'#000000',.2));
  R(7,7,10,11,sk);R(8,18,8,1,sk);R(15,8,2,10,sh);R(6,11,1,3,sk);R(17,11,1,3,sh); R(7,6,10,3,k.hair);R(6,7,1,5,k.hair);R(17,7,1,5,k.hair);
  R(9,11,2,1,mix(k.hair,'#000000',.3));R(13,11,2,1,mix(k.hair,'#000000',.3));R(9,12,2,2,'#fff8ec');R(13,12,2,2,'#fff8ec');R(10,12,1,2,'#231a22');R(13,12,1,2,'#231a22');R(12,13,1,2,sh);
  const sad=p.mo<35||p.hp<35; R(10,16,4,1,'#8a3b34'); R(sad?9:9,sad?17:15,1,1,'#8a3b34');R(14,sad?17:15,1,1,'#8a3b34');
  if(k.beard==='full'||k.beard==='long'){R(7,14,2,4,k.hair);R(15,14,2,4,k.hair);R(8,17,8,k.beard==='long'?5:2,k.hair);R(10,15,4,1,k.hair)} else if(k.beard==='mustache'){R(9,15,6,1,k.hair)} else if(k.beard==='side'){R(7,12,1,5,k.hair);R(16,12,1,5,k.hair)}
  const h=k.hat; if(h==='bonnet'){R(5,3,14,4,'#f6ecd9');R(4,5,3,13,'#f6ecd9');R(17,5,3,13,'#e2d3b8');R(7,5,10,1,k.cloth)} else if(h==='scarf'){R(6,3,12,5,mix(k.cloth,'#ffffff',.15));R(5,6,2,9,mix(k.cloth,'#ffffff',.15));R(17,6,2,9,k.cloth)} else if(h==='top'){R(4,6,16,2,'#231d2b');R(7,0,10,6,'#231d2b');R(7,4,10,1,'#8d3f4b')} else if(h==='bowler'){R(4,6,16,1,'#33272b');R(7,2,10,4,'#33272b');R(8,1,8,1,'#33272b')} else if(h==='sombrero'){R(0,6,24,2,'#d9b36a');R(8,1,8,5,'#e6c680');R(8,4,8,1,'#a33327')} else if(h==='fur'){R(6,2,12,5,'#6b4a2c');R(17,5,3,9,'#4a321d');R(6,5,12,1,'#8a6440')} else if(h==='slouch'){R(2,6,20,2,'#6a4a30');R(7,2,10,4,'#7f5b3c');R(7,5,10,1,'#3f2a1c')} else if(h==='flat'){R(5,4,14,3,'#5e566d');R(5,6,15,1,'#403a4c')} else R(7,4,10,3,k.hair);
  if(dead){ const d=c.getImageData(0,0,24,24); for(let i=0;i<d.data.length;i+=4){ const g=(d.data[i]*.3+d.data[i+1]*.5+d.data[i+2]*.2)*.6; d.data[i]=g+14;d.data[i+1]=g+8;d.data[i+2]=g+22 } c.putImageData(d,0,0) }
  return cv.toDataURL();
}

/* ---------- sound ---------- */
const Snd = { ac:null,on:true,
  wake(){ try{ this.ac??=new (window.AudioContext||window.webkitAudioContext)(); if(this.ac.state==='suspended')this.ac.resume() }catch{} },
  tone(f,t=0,d=.15,v=.08,type='triangle',to){ if(!this.on||!this.ac)return; const a=this.ac,o=a.createOscillator(),g=a.createGain(),n=a.currentTime+t; o.type=type;o.frequency.setValueAtTime(f,n); if(to)o.frequency.exponentialRampToValueAtTime(to,n+d); g.gain.setValueAtTime(v,n); g.gain.exponentialRampToValueAtTime(.0001,n+d); o.connect(g).connect(a.destination); o.start(n); o.stop(n+d+.02) },
  noise(d,v,f,q=.7,t=0){ if(!this.on||!this.ac)return; const a=this.ac,b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),x=b.getChannelData(0); for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,2.4); const s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain(); s.buffer=b;l.type='lowpass';l.frequency.value=f;l.Q.value=q;g.gain.value=v; s.connect(l).connect(g).connect(a.destination); s.start(a.currentTime+t) },
  click(){ this.tone(330,0,.05,.03) }, shot(){ this.noise(.7,.6,1500); this.noise(1.6,.22,420,.7,.12); this.tone(120,0,.25,.3,'sine',38) }, ram(){ this.noise(.09,.1,2600) }, thud(){ this.tone(95,0,.18,.22,'sine',45) }, splash(){ this.noise(.4,.22,1300) }, reel(){ this.tone(900,0,.02,.018,'square') }, growl(){ this.tone(85,0,.7,.16,'sawtooth',50) }, bad(){ this.tone(220,0,.3,.06);this.tone(174,.18,.5,.06) },
  /* Oh! Susanna (Stephen Foster, 1848), the song the forty-niners actually sang */
  susanna(){ const n=[[392,.5],[440,.5],[494,1],[587,1],[587,1.5],[659,.5],[587,1],[494,1],[392,1.5],[440,.5],[494,1],[494,1],[440,1],[392,1],[440,2]]; let t=.05; n.forEach(([f,d])=>{ this.tone(f,t,.32,.055,'triangle'); this.tone(f/2,t,.2,.025,'sine'); t+=d*.21 }) },
  hymn(){ [[330,1.5],[294,.5],[262,2],[220,2]].reduce((t,[f,d])=>(this.tone(f,t,1,.05,'sine'),t+d*.4),0) },
};
