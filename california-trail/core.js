/* California Trail: rules and simulation. No drawing in here, so it can be tested without a browser. */
let S = null;                               // the current run
const DAY = 864e5;
const rnd = (a=1,b) => b===undefined ? Math.random()*a : a+Math.random()*(b-a);
const int = (a,b) => Math.floor(rnd(a,b+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const clamp = (v,a=0,b=100) => Math.max(a,Math.min(b,v));
const shuffle = a => { a=[...a]; for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]]} return a };

const trail = () => TRAILS.find(t=>t.id===S.trail);
const node = () => trail().nodes[S.node];
const biome = () => BIOMES[S.leg ? S.leg.biome : (node().next?.[0].biome || 'valley')];
const biomeId = () => S.leg ? S.leg.biome : (node().next?.[0].biome || 'valley');
const alive = () => S.party.filter(p=>p.alive);
const has = k => alive().some(p=>p.perks.includes(k));
const gear = k => S.gear.includes(k);
const up = k => S.ups.includes(k);
const luck = p => { if(has('luck'))p+=.08; if(gear('horseshoe'))p+=.07; return clamp(p,.02,.97) };
const roll = p => Math.random() < luck(p);
const oddsWord = p => { p=luck(p); return p>.85?'near certain':p>.68?'good odds':p>.48?'even odds':p>.28?'poor odds':'long odds' };
const canShoot = p => p.alive && !(p.ail && ['cholera','snake'].includes(p.ail.id));
const effAim = p => clamp(p.aim - (p.ail?.id==='arm'?4:p.ail?1.5:0) - (p.st<30?1.5:0), .5, 10);
const bestShot = () => alive().filter(canShoot).sort((a,b)=>effAim(b)-effAim(a))[0] || alive()[0];
const aimOdds = (base=.3,per=.065) => (S.loaded?.06:0) + base + effAim(bestShot())*per;   // marksmanship drives trail events too
const dateStr = (d=S.date) => new Date(d).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
const isSnowSeason = () => { const sn=trail().snow; return sn ? S.date >= Date.UTC(trail().year,sn[0]-1,sn[1]) : false };
const FILL=[.33,.66,1];
const waterCap = () => trail().foot ? 2.5*Math.max(1,alive().length) : 70 + (up('keg')?40:0) + (gear('barrel')?50:0);
const weight = () => Object.entries(GOODS).reduce((s,[k,g])=>s+g.lb*S[k],0) + S.meat + S.pelts.length*6 + S.water*8.34 + S.fuel*5 + S.hay*70 + S.goods;
const capacity = () => trail().foot ? 90*Math.max(1,alive().length) : rig().cap;
const rig = () => WAGONS.find(w=>w.id===S.rig)||WAGONS[1];
const heavy = () => weight()>capacity()*.84;             // rides low: slower, harder on the wagon, worse in a river
/* how many more lots of something can be bought: the load, and what one outfit can manage */
const roomFor = k => { const g=GOODS[k]; return S[k]+g.step<=(g.max||Infinity)&&(!g.lb||weight()+g.lb*g.step<=capacity()) };
/* what a wagon costs today: back home the last one goes back for what you paid, on the trail the storekeeper takes it in trade */
const rigPrice = (w,m) => w.price*m/(S.phase==='shop'?node().shop||1:1);
const rigCost = (w,m) => S.phase==='shop' ? rigPrice(w,m)-(S.rig?S.rigPaid||0:0) : Math.max(5,Math.round(w.price*m*rnd1('w'+w.id)-rig().price*.4*S.wagon/100));
const rnd1 = k => market().w[k]??1;
function takeRig(w,m){ S.cash-=rigCost(w,m); S.rig=w.id; S.rigPaid=rigPrice(w,m); if(S.phase!=='shop'){ S.wagon=100; note(`Traded for a ${w.name.toLowerCase()}.`) } }

/* ---------- charisma, 0 to 10, and what it is worth across a counter ---------- */
const charm=p=>clamp((PERSONAS.find(x=>x.name===p.role)?.charm??(p.perks.includes('haggle')?8:1+[...p.name.split(' ')[0]].reduce((n,c)=>n*7+c.charCodeAt(0),3)%6+(p.role==='fiddler'?2:0)))+({silver:3,cheerful:1.5,gloomy:-2,nervous:-1}[p.trait]||0)+(p.talk||0)-(p.ail?1.5:0),0,10);
const talker=()=>alive().sort((a,b)=>charm(b)-charm(a))[0]||S.party[0];
/* what a store has today. Rolled when you arrive, and again if you stay a week. Stock is counted in lots of GOODS.step */
const STOCK={food:[5,24],oxen:[1,6],fruit:[2,12],ammo:[3,14],meds:[1,5],clothes:[2,7],parts:[1,4]};
function market(){ const home=S.phase==='shop'; let M=S.market;
  if(!M||M.n!==S.node||M.home!==home||S.day-M.day>=7){ M=S.market={n:S.node,day:S.day,home,off:1,tried:false,g:{},w:{},ups:[]};
    for(const k in GOODS){ const out=!home&&k!=='food'&&Math.random()<.18; M.g[k]={p:home?rnd(.92,1.1):rnd(.75,1.35),q:home?99:out?0:int(...STOCK[k])} }
    for(const w of WAGONS)if(home||Math.random()<.45)M.w['w'+w.id]=home?1:rnd(.8,1.3); for(const u of UPGRADES)if(home||Math.random()<.5)M.ups.push(u.id) }
  if(S.oxen<1&&!trail().foot&&!home){ const o=M.g.oxen; o.q=Math.max(o.q,2); o.p=Math.min(o.p,1) } return M }
const storeMult=()=>(node().shop||1)*(has('haggle')?.93:1)*(has('credit')&&S.phase==='shop'?.95:1)*market().off;
const goodCost=k=>GOODS[k].price*GOODS[k].step*storeMult()*market().g[k].p;
const canBuy=k=>S.cash>=goodCost(k)&&market().g[k].q>0&&roomFor(k);
function buyOne(k){ const c=goodCost(k); S.cash-=c; market().g[k].q--; if(k==='oxen'&&S.phase!=='shop')S.oxHp=clamp((S.oxHp*S.oxen+100)/(S.oxen+1)); S[k]+=GOODS[k].step; return c }
/* one try at each counter. Asking is safe; leaning on a man can put the price up */
const HAGGLE={ask:{odds:c=>.32+c*.06,off:[.05,.1],bad:0},press:{odds:c=>.08+c*.075,off:[.15,.24],bad:.1}};
function haggle(how){ const M=market(), p=talker(), h=HAGGLE[how], ok=roll(h.odds(charm(p))); M.tried=true; if(ok){ const o=rnd(...h.off); M.off=1-o; p.talk=Math.min(2,(p.talk||0)+.25); return {ok,p,pc:Math.round(o*100)} } M.off=1+h.bad; return {ok,p,pc:h.bad*100} }

function mkPerson(o){ return Object.assign({hp:100,st:100,mo:85,hy:90,ail:null,alive:true,perks:[],aim:3},o) }
const HOMEWORK=['cook','nurse','washer'];
function mkCompanion(f=Math.random()<.5,era=false){
  let role=pick(Object.keys(ROLES)); if(era&&HOMEWORK.includes(role)!==f&&Math.random()<.6)role=pick(Object.keys(ROLES).filter(r=>HOMEWORK.includes(r)===f)); const trait=pick(Object.keys(TRAITS));
  return mkPerson({f,name:pick(f?FIRST_F:FIRST_M)+' '+pick(LAST), role, trait, perks:[...ROLES[role].perks],
    aim:clamp(ROLES[role].aim+rnd(-.5,1),.5,9),
    look:{skin:pick(['#f1c8a6','#e3b184','#c98f63','#a86c44','#7d4e31','#5f3a25']),hair:pick(['#1d1613','#4a2c18','#8a5a2b','#b8391f','#d6b06a','#9a948c']),
      hat:f?pick(['bonnet','scarf','none','flat']):pick(['slouch','flat','bowler','fur']),
      cloth:pick(['#a33327','#2f6b57','#4d7c86','#8d3f6b','#c07a2c','#5c6b34','#4a5290']),beard:f?null:pick([null,null,'full','mustache','side'])}});
}
const surname=n=>n.trim().split(/\s+/).pop();
const roleName=p=>p.f===false&&p.role==='washer'?'Washer':p.f===false&&p.role==='nurse'?'Nurse':ROLES[p.role]?.name||p.role||'';
/* e.g. "Your wife, a cook" is shown as "Wife, cook" */
const tag=p=>p.rel?`${p.rel[0].toUpperCase()+p.rel.slice(1)}, ${roleName(p).toLowerCase()}`:roleName(p);
/* a family: the spouse always comes first, then kin and a hired man or two */
function familyPool(persona,era){ const last=surname(persona.person), used=new Set([persona.person.split(' ')[0]]), out=[];
  const add=(rel,f)=>{ let c; do c=mkCompanion(f,era); while(used.has(c.name.split(' ')[0])); used.add(c.name.split(' ')[0]); c.rel=rel; if(rel!=='hired hand'){ c.kin=true; c.name=c.name.split(' ')[0]+' '+last; c.look.skin=persona.look.skin; if(['father','mother'].includes(rel))c.look.hair='#9a948c'; if(['son','daughter'].includes(rel)){c.look.beard=null;c.look.hair=out[0].look.hair} } out.push(c) };
  add(persona.f?'husband':'wife',!persona.f); if(persona.id==='widow')out[0].doomed=true;
  const [a,b]=shuffle([['brother',false],['sister',true],['father',false],['mother',true]]); add('son',false); add('daughter',true); add(...a); add(...b); add(...pick([['nephew',false],['niece',true]])); add('hired hand',era?false:Math.random()<.5); add('hired hand',era?false:Math.random()<.5); return out }
/* a company of partners. Some are husbands who left a family at home. */
function partnerPool(era){ const p=companionPool(8,era?()=>false:undefined,era); p.forEach(c=>{ if(!c.f&&Math.random()<.4)c.home=pick(HOMES) }); return p }
const strangerSex=()=>S.era?Math.random()<(WOMEN[trail().year]??.05):Math.random()<.5;
const kinAlive=()=>alive().filter(p=>p.kin).length+(S.kind==='family'&&alive().some(p=>p.leader)?1:0);
const spouse=()=>alive().find(p=>p.rel==='wife'||p.rel==='husband');
/* how much of the cooking and washing a company still gets wrong, 1 down to 0 over about two months */
const raw=()=>S.kind==='company'&&!trail().foot?1-S.learn/100:0;
function companionPool(n=8,sex=()=>Math.random()<.5,era=false){ const seen=new Set(),out=[]; while(out.length<n){const c=mkCompanion(sex(),era); if(seen.has(c.name))continue; seen.add(c.name); out.push(c)} return out }

function newRun({trailId,personaId,companions,gearIds,dateIx=0,leaderName,kind='mixed',era=false}){
  const t=TRAILS.find(x=>x.id===trailId), p=PERSONAS.find(x=>x.id===personaId), d=t.dates[dateIx]||t.dates[0];
  S={v:1,trail:trailId,persona:personaId,node:t.start,leg:null,date:Date.UTC(t.year,d[0]-1,d[1]),day:0,miles:0,
    party:[mkPerson({name:leaderName||p.person,leader:true,role:p.name,trait:null,perks:[...p.perks],aim:p.aim,look:p.look,f:!!p.f}),...companions],
    food:0,meat:0,water:70,ammo:0,meds:0,clothes:0,parts:0,oxen:0,oxHp:100,oxfix:1,wagon:100,rig:'',cash:p.cash,pelts:[],
    pace:1,rations:1,night:false,gear:gearIds,ups:[],weather:'clear',temp:65,log:[],graves:[],recent:[],refugees:0,saved:0,
    stats:{shots:0,hits:0,clean:0,long:0,fish:0,bigFish:0,meat:0},phase:'shop',crossed:false,huntDay:-9,fishDay:-9,matchAt:null,fruit:0,fresh:100,loaded:false,asked:false,guides:[],kind,era,learn:0,goods:kind==='family'&&!t.foot?300:0,widowDay:int(12,26)}; upgradeSave(S); if(personaId==='widow'&&!spouse())widowed();
  if(t.foot){ S.cash=Math.min(S.cash,260); S.meds=1; }
  if(gear('chest')) S.meds+=5;
  S.water=waterCap()*FILL[S.fill]; S.src=node().wq||'clear'; S.wq=S.src; S.grass=localGrass(); note(`Set out from ${node().name}.`); return S;
}
/* fields added since the first version, so older saves still load */
function upgradeSave(s){ const d={fill:1,boil:false,fuel:4,oxDry:true,wq:'clear',src:'clear',slow:1,seek:{},rolls:[],grass:.6,hay:0,habit:1,herd:1,left:[],campDay:0,kind:'mixed',era:false,learn:100,goods:0,errs:{},fruit:40,fresh:75,loaded:false,asked:true,swim:null,camped:false,eveDay:-9,rig:'farm'}; for(const k in d)if(s[k]===undefined)s[k]=d[k]; /* trips begun when the Humboldt starved every team: men sent out from the settlements bring fresh stock, once */
  if(!s.oxfix){ s.oxfix=1; const f=TRAILS.find(t=>t.id===s.trail); if(s.day>0&&f&&!f.foot&&(s.day>170||s.oxHp<40||s.oxen<4)){ s.oxen=Math.max(s.oxen,6); s.oxHp=Math.max(s.oxHp,85); s.food=Math.max(s.food,150); s.log.unshift({d:s.date,t:'Men from the settlements came out with fresh oxen and flour, and would take nothing for them.'}) } }
  if(!s.guides)s.guides=s.day>0?GUIDES.filter(g=>g.trail===s.trail).map(g=>g.id):[]; return s }
function note(t){ S.log.unshift({d:S.date,t}); if(S.log.length>80)S.log.pop() }

/* ---------- people ---------- */
function hurt(p,n,why){ if(!p.alive)return; if(p.trait==='stout')n*=.7; p.hp=clamp(p.hp-n); if(why)p.why=why }
function mood(n,who){ (who?[who]:alive()).forEach(p=>p.mo=clamp(p.mo+n)) }
function tire(n){ alive().forEach(p=>p.st=clamp(p.st-n*(p.trait==='tireless'?.6:1))) }
function sicken(p,id){ if(!p||!p.alive||p.ail)return false; p.ail={id,left:AILS[id].days}; p.why=AILS[id].name; note(`${p.name} has ${AILS[id].name}.`); return true }
function well(){ return alive().filter(p=>!p.ail) }
/* doctoring, 0 to 10: everyone knows a little, a midwife a good deal, a doctor most of it. It grows with practice */
const care=p=>clamp((p.perks.includes('medic')?9:p.perks.includes('nurse')?7:1+[...(p.leader?p.role:p.name.split(' ')[0])].reduce((n,c)=>n+c.charCodeAt(0),0)%4)+(p.care||0),0,10);
/* whoever is best placed to look after p. The sick make poor nurses, and worse ones of themselves */
function carer(p){ const a=alive().filter(x=>x!==p).map(x=>({p:x,n:Math.max(0,care(x)-(x.ail?2:0))})).sort((x,y)=>y.n-x.n)[0]; return a||{p,n:Math.max(0,care(p)-3),self:true} }
const doseUseless=p=>p.ail?.id==='scurvy'&&S.fresh<30;
function doseOdds(p){ if(!p.ail||doseUseless(p))return 0; if(has('medic')||gear('chest'))return 1; return clamp(.52+.05*carer(p).n-({cholera:.12,snake:.05,wound:.04}[p.ail.id]||0)-(p.hp<25?.08:0),.1,.95) }
function treat(p){
  if(S.meds<1||!p.ail)return null; if(doseUseless(p))return `Medicine does nothing for scurvy. ${p.name} needs fruit, or something green.`; const k=carer(p), odds=doseOdds(p); S.meds--; k.p.care=Math.min(4,(k.p.care||0)+.25);
  if(roll(odds)){ const n=AILS[p.ail.id].name; p.ail=null; p.hp=clamp(p.hp+18); return `${p.name} is over ${n}.` }
  p.ail.left=Math.max(1,p.ail.left-2); return `The dose does little. ${p.name} is still suffering.`;
}
/* who needs you to stop and look: anyone newly sick, and anyone who has sunk to a new low */
const lowness=p=>p.hp<20?2:p.hp<40?1:0;
function needsYou(){ alive().forEach(p=>{p.warned=p.hp>55?0:p.hp>35?Math.min(p.warned||0,1):p.warned||0}); return alive().filter(p=>p.ail&&!p.ail.told||lowness(p)>(p.warned||0)).sort((a,b)=>a.hp-b.hp)[0] }
function seen(p){ if(p.ail)p.ail.told=true; p.warned=Math.max(p.warned||0,lowness(p)) }
function repair(){
  if(S.parts<1)return null; const good=has('repair'); if(!good||Math.random()<.5)S.parts--;
  const g=good?55:35; S.wagon=clamp(S.wagon+g); return good?'Sound work. The wagon rolls like new.':'It will hold, if nobody looks at it hard.';
}

/* ---------- weather ---------- */
function rollWeather(){
  const m=new Date(S.date).getUTCMonth(), b=biome(), season=Math.cos((m-6.5)/12*2*Math.PI);
  S.temp=Math.round(b.temp[0]+b.temp[1]*season+rnd(-9,9));
  const id=biomeId(), r=Math.random();
  if(id==='snow') S.weather=r<.33?'snow':r<.45?'blizzard':'cold';
  else if(id==='sierra'&&isSnowSeason()){ S.weather=r<.5?'snow':r<.68?'blizzard':'cold'; S.temp=Math.min(S.temp,30) }
  else if(S.temp>=88) S.weather=r<.12&&['alkali','sonora','basin'].includes(id)?'dust':'hot';
  else if(S.temp<34) S.weather=r<.3?'snow':'cold';
  else { const wet={prairie:.26,plains:.2,high:.12,mountain:.16,sierra:.1,basin:.05,alkali:.01,sonora:.05,valley:.05}[id]||.1;
    S.weather=r<wet*.35?'storm':r<wet?'rain':r>.95?'fog':'clear' }
}

/* ---------- speed ---------- */
const PACE=[{n:'Easy',mi:12,st:-3},{n:'Steady',mi:16.5,st:4},{n:'Grueling',mi:21.5,st:11}];
const RATION=[{n:'Bare bones',lb:1.2,hp:2.2,mo:-3},{n:'Meager',lb:1.9,hp:.2,mo:-.5},{n:'Filling',lb:2.8,hp:-1.5,mo:1}];
function milesPerDay(){
  if(trail().foot){ let m=[7,10,13][S.pace]*(biomeId()==='snow'?.75:1.4); if(S.weather==='blizzard')m*=.3; if(S.weather==='snow')m*=.7; if(S.refugees)m*=.82; if(weight()>capacity())m*=.6; return m }
  let m=PACE[S.pace].mi*(biome().speed+1)/2;
  m*=({family:.97,company:1.05})[S.kind]||1; m*=HABIT[S.habit].mi*rig().mi*clamp(.3+S.oxen*.175*rig().pull,0,1.12)*(.65+.35*S.oxHp/100)*(.8+.2*S.wagon/100);
  if(heavy())m*=.92; if(weight()>capacity())m*=.75;
  m*=({rain:.8,storm:.5,snow:.55,blizzard:.2,dust:.6,fog:.85,hot:.94})[S.weather]||1;
  if(has('wayfinder'))m*=1.1; else if(has('scout'))m*=1.05; if(S.boil&&S.fuel>=1)m*=.93; return S.oxen<1?0:m;
}
const eats = p => (p.trait==='light'?.8:p.trait==='hearty'?1.2:1);
function foodPerDay(){ let n=alive().reduce((s,p)=>s+eats(p),0)*RATION[S.rations].lb+S.refugees*1.1; if(biomeId()==='snow')n*=1.3; if(has('cook'))n*=.88; else n*=1+.15*raw(); if(gear('oven'))n*=.9; return n }
/* ---------- grass: what the oxen run on. It depends on the country, the season, and who came through before you ---------- */
const grassWord=g=>g<.1?'none':g<.32?'thin':g<.55?'fair':g<.8?'good':'rich';
function season(b){ const d=new Date(S.date), m=d.getUTCMonth()+d.getUTCDate()/31, pts=['sonora','valley'].includes(b)?[[0,.8],[2,1],[4,1],[6,.6],[9,.5],[12,.8]]:[[0,.2],[3,.3],[4.8,1],[7,1],[9.5,.6],[11,.25],[12,.2]];
  for(let i=1;i<pts.length;i++)if(m<=pts[i][0]){ const [a,x]=pts[i-1],[c,y]=pts[i]; return x+(y-x)*(m-a)/(c-a) } return .3 }
function crowd(){ if(trail().id!=='gold')return .95; const m=new Date(S.date-S.day*DAY).getUTCMonth(), e=new Date(S.date-S.day*DAY).getUTCDate(); return m<3||m===3&&e<20?1:m<4||m===4&&e<12?.85:.7 }
const localGrass=()=>{ const b=biomeId(), base=S.leg?BIOMES[b].grass:Math.max(.05,STOPGRASS[node().art]??.55); return clamp(base*season(b)*crowd()*rnd(.65,1.3),0,1) };
const HABIT=[{n:'Drive till dark',mi:1.08,g:.75,st:-1.2},{n:'Balanced',mi:1,g:1,st:0},{n:'Stop early for grass',mi:.88,g:1.3,st:1.5}];
const HERD=[{n:'Loose',g:1.2,st:0,lose:.009},{n:'Loose, with a guard',g:1.1,st:-1,lose:.0015},{n:'Picketed close',g:.75,st:0,lose:0}];
const grazing=()=>clamp(S.grass*HABIT[S.habit].g*HERD[S.herd].g,0,1.1);
/* vigor lost per day on the road; negative means the team is gaining. A working team wears down on all but the best
   grass, faster with a hard pace or a heavy wagon, and gets it back by resting on grass */
function oxDrain(graze,rest,eff){ let o=rest?-11*graze-5:eff*.42+1.25-graze*3.3+clamp((weight()+rig().dead-1200)/900,0,2.6)*.6; if(S.oxen<4&&!rest)o+=.8; if(has('oxen')&&o>0)o*=.55; return o }
/* what a few days on this grass would do for the team */
function restGain(n){ const g=S.grass; let v=S.oxHp; for(let i=0;i<n;i++){ S.grass*=.9; v=clamp(v-oxDrain(grazing(),true,0)) } S.grass=g; return v }
/* what can go over the side: household goods, then food past forty-five days */
const spareLoad=()=>({goods:S.goods,food:Math.max(0,Math.floor(S.food-foodPerDay()*45))});
const teamFailing=()=>{ if(S.oxHp>55)S.oxWarn=0; return !trail().foot&&S.oxen>0&&(S.oxHp<38&&!S.oxWarn||S.oxHp<22&&S.oxWarn<2) };
const canCutHay=()=>S.grass>=.45&&S.hay<4&&S.hayDay!==S.day&&S.oxen>0;
function cutHay(){ S.hayDay=S.day; S.slow=.5; tire(7); S.hay=Math.min(4,S.hay+2); note('Cut hay for the road ahead.'); return 'You cut with knives and one good scythe, and tie it in blankets. Two days of feed, riding on top of the load.' }

const dietWord=f=>f>=60?'Good':f>=45?'Plain':f>=25?'Poor':'Scurvy';
const greensHere=()=>{const m=new Date(S.date).getUTCMonth();return !trail().foot&&!isDry()&&['prairie','mountain','sierra','valley','high'].includes(biomeId())&&m>=3&&m<=9};
const canGreens=()=>greensHere()&&S.day-(S.greenDay??-9)>=4;
/* half a day with sacks: something green, berries in late summer, and now and then something for the medicine box. A good healer knows what to look for */
const berrySeason=()=>{const m=new Date(S.date).getUTCMonth();return m>=5&&m<=8};
const healer=()=>alive().map(p=>({p,n:Math.max(0,care(p)-(p.ail?2:0))})).sort((a,b)=>b.n-a.n)[0]||{p:alive()[0],n:0};
const herbOdds=()=>clamp(.14+healer().n*.045,.1,.6);
function gatherGreens(){ S.greenDay=S.day; S.slow=.5; tire(5); const n=Math.round(rnd(14,34)), out=[n>24?'Wild onions, cress from the spring, and a sackful of something like spinach. Everyone smells of onions and feels better.':'Not much but wild onions, and you are glad of them.'], got=['greens'];
  S.fresh=clamp(S.fresh+n); mood(2);
  if(berrySeason()&&Math.random()<.65){ const q=int(4,12), b=pick(biomeId()==='prairie'?['wild plums','gooseberries']:['chokecherries','currants','serviceberries']); S.fruit+=q; mood(2); got.push('berries'); out.push(`There are ${b} along the bank, and ${q} lb of them get as far as the wagon.`) }
  if(Math.random()<herbOdds()){ const h=healer(), q=h.n>=7&&Math.random()<.4?2:1, w=h.p.leader?'You know':`${h.p.name.split(' ')[0]} knows`; S.meds+=q; h.p.care=Math.min(4,(h.p.care||0)+.25); got.push('herbs'); out.push(`${w} ${pick(['willow by the leaf, and the bark is good for fever','yarrow on sight, and it is good for wounds and flux','wild mint and sage, and soon there are bundles drying from the wagon bows'])}. That is ${q===1?'one dose':'two doses'} of medicine that cost nothing.`) }
  note(`Foraged: ${got.join(', ')}.`); return out.join(' ') }

/* ---------- choosing a camp ---------- */
function campOptions(){ const b=biomeId(), L=LAND[b], sure=has('scout'), book=!sure&&S.leg?believed(S.leg):null, wet=p=>Math.random()<p?(sourceAt({...S.leg,dry:0},S.leg.done,[0,rnd(),rnd()])||'clear'):null, far=Math.round(rnd(4,7)), off=Math.round(rnd(2,4)), trees=L.fuel>=1;
  const mk=(id,t,text,mi,g,q,fuel,safe,known)=>({id,t,text,mi,g:clamp(g,0,1),q,fuel:clamp(fuel,0,1),safe:clamp(safe,.05,.97),known});
  const ahead=mk('on',`Push on ${far} miles`,trees?'There is a line of trees ahead, blue with distance. Trees usually mean water.':'There is a dark line on the land ahead. It could be a creek. It could be a shadow.',far,rnd(.1,1)*Math.max(.35,season(b)),wet(.72),L.fuel*rnd(.3,1),rnd(.5,.9),sure);
  if(book?.g){ ahead.known=true; ahead.text=`${book.g.name} marks a creek there, with grass.`; ahead.print=book.wrong?{g:.85,q:'clear',fuel:ahead.fuel}:{g:ahead.g,q:ahead.q,fuel:ahead.fuel}; if(!book.wrong)ahead.text=ahead.q?`${book.g.name} marks water there.`:`${book.g.name} marks no water there.` }
  return [
    mk('here','Camp here, on the road',pick(['A trampled flat with other trains\' fires already lit.','The ground is worn smooth. Somebody\'s broken chair has been left as a kind of courtesy.']),0,S.grass*rnd(.45,.85),S.src,L.fuel*rnd(.2,.6),rnd(.75,.95),true),
    ahead,
    mk('off',`Turn off to a side draw, ${off} miles`,'No tracks go in, and nobody else is camped there. You can decide what that means.',-off,S.grass+rnd(.25,.55),wet(.8),L.fuel*rnd(.6,1.2),rnd(.3,.7),true)] }
function chooseCamp(o){ S.campDay=S.day; const out=[]; S.leg.done=clamp(S.leg.done+Math.max(0,o.mi),0,S.leg.miles-1); if(o.mi<0)S.slow=Math.min(S.slow,1+o.mi/14);
  if(o.id==='on')tire(6); else alive().forEach(p=>p.st=clamp(p.st+3));
  S.grass=o.g; const d=Math.round((o.g-.38)*20); S.oxHp=clamp(S.oxHp+d); out.push(d>6?'The oxen graze till they are round as barrels.':d>0?'The oxen find enough.':'The oxen stand about, nosing at dirt.');
  S.fuel=clamp(S.fuel+o.fuel*2.5,0,10); if(o.q){ S.src=o.q; fillKegs(o.q); out.push(`The water is ${WATER[seems(o.q)].name}.`) } else { S.src=null; S.water=Math.max(0,S.water-peopleWater()*.5); out.push('There is no water, so supper comes out of the kegs.') }
  let trouble=null; if(Math.random()>o.safe&&Math.random()<.42*(S.herd===1?.6:1)){ const t=Math.random(); if(t<.45&&S.ammo>=4&&S.oxen>1)trouble='wolves'; else if(t<.75&&S.oxen>3&&S.herd!==2){ S.oxen--; mood(-4); out.push('In the morning you are one ox short, and the tracks go up over the rocks.') } else { const n=Math.floor(Math.min(S.food,rnd(15,45))); S.food-=n; out.push(`Something got into the wagon overnight. ${n} lb of food is gone.`) } }
  else mood(o.safe>.7?1:2);
  note(o.id==='off'?'Camped off the road.':o.id==='on'?'Pushed on to camp.':'Camped by the road.'); return {text:out.join(' '),trouble} }
const campDue=()=>!!S.leg&&!trail().foot&&!isDry()&&S.leg.biome!=='alkali'&&S.leg.miles-S.leg.done>16&&S.day-S.campDay>=4&&Math.random()<(S.oxHp<45?.5:.28);

/* ---------- people coming and going at forts and towns ---------- */
const MAXPARTY=7;
function folk(){ if(S.folk?.n===S.node)return S.folk; const F=S.folk={n:S.node,join:[],leave:null}; if(!node().shop||S.day<1||trail().foot)return F;
  const n=pick([0,1,1,2,2,3]), names=new Set(S.party.map(p=>p.name)); while(F.join.length<n){ const c=mkCompanion(strangerSex(),S.era); if(names.has(c.name))continue; names.add(c.name); const j=pick(JOINERS); Object.assign(c,{hp:Math.round(rnd(60,98)),st:Math.round(rnd(50,95)),mo:Math.round(rnd(50,85)),hy:Math.round(rnd(35,80))}); if(j.deal==='wage')c.aim=clamp(c.aim+1.5,0,9); F.join.push({p:c,text:j.text,deal:j.deal,amt:j.deal==='pays'?int(20,45):j.deal==='food'?int(8,14)*10:j.deal==='wage'?int(20,35):0}) }
  const c=alive().filter(p=>!p.leader&&!p.kin), sad=c.filter(p=>p.mo<38).sort((a,b)=>a.mo-b.mo)[0]; if(sad&&Math.random()<.75)F.leave={name:sad.name,why:'low',text:pick(LEAVERS.low)}; else if(c.length>2&&Math.random()<.14){ const p=pick(c); F.leave={name:p.name,why:'work',text:pick(LEAVERS.work)} }
  return F }
function join(j){ const F=S.folk; F.join=F.join.filter(x=>x!==j); if(j.deal==='pays')S.cash+=j.amt; if(j.deal==='food')S.food+=j.amt; if(j.deal==='ox')S.oxen++; if(j.deal==='wage')S.cash-=j.amt; S.party.push(j.p); note(`${j.p.name} joined at ${node().name.split(',')[0]}.`); return j.p }
function part(p,why){ const sick=!!p.ail||p.hp<40; S.party=S.party.filter(x=>x!==p); S.hunter=undefined; S.left.push({name:p.name,near:node().name.split(',')[0],why,sick}); mood(why==='left'?(sick?-9:-6):-3); note(`${p.name} stayed behind at ${node().name.split(',')[0]}.`) }
/* a company breaks up on the road: some take their share and go */
const doubters=()=>alive().filter(p=>!p.leader&&!p.kin).sort((a,b)=>a.mo-b.mo).slice(0,2);
function splitOff(ps){ const k=ps.length/alive().length, f=Math.round(S.food*k), a=Math.floor(S.ammo*k), ox=S.oxen>3?1:0, near=S.leg?trail().nodes[S.leg.to].name:node().name; S.food-=f; S.ammo-=a; S.oxen-=ox; S.party=S.party.filter(p=>!ps.includes(p)); S.hunter=undefined; ps.forEach(p=>S.left.push({name:p.name,near:near.split(',')[0],why:'split'})); note('The company divided.'); return `They take ${f} lb of food, ${a} balls${ox?' and an ox':''}` }
const persuadeOdds=p=>.22+p.mo*.006+(has('luck')?.05:0);

/* ---------- guidebooks: what the party believes about the road ahead ---------- */
const guidesOwned=()=>GUIDES.filter(g=>g.trail===S.trail&&S.guides.includes(g.id));
const guidesSold=()=>GUIDES.filter(g=>g.trail===S.trail&&!S.guides.includes(g.id)&&(!g.at||g.at.includes(S.node)));
/* what the country is really like between two stops */
function legFacts(r){ const b=r.biome, wq=r.src||(r.cholera?'foul':{prairie:'clear',plains:'muddy',high:'clear',mountain:'clear',basin:'alkali',alkali:'alkali',sonora:'muddy',sierra:'clear',valley:'clear',snow:'clear'}[b]); return {miles:r.miles,dry:r.dry||0,wq,grass:clamp(BIOMES[b].grass*season(b)*crowd(),0,1),fuel:LAND[b].fuel} }
/* what one guide prints for a leg. Errors are rolled once per run and then stay put, as print does. */
function printed(g,r){ if(g.legs&&!g.legs.includes(r.to))return null; const f=legFacts(r), k=[g.id,r.to,r.miles].join(), e=S.errs[k]||=[rnd(),rnd(),rnd()], bad=e[0]<(['alkali','basin'].includes(r.biome)||r.dry?g.far:g.err); if(!bad)return {...f,g,wrong:false};
  const five=n=>Math.round(n/5)*5, low=.45+e[1]*.2, up=!g.rosy&&e[2]>.75; return {miles:r.sure?f.miles:five(f.miles*(up?1.25:.8)),dry:r.sure?f.dry:f.dry?five(f.dry*(up?1.3:low)):0,wq:{foul:'muddy',alkali:'muddy',muddy:'clear',clear:up?'muddy':'clear'}[f.wq],grass:clamp(f.grass+(up?-.25:.3),0,1),fuel:f.fuel,g,wrong:true} }
/* the best information to hand: the surest guide that covers the leg. On foot, everyone knows the way. */
function believed(r){ if(trail().foot)return {...legFacts(r),g:null,wrong:false}; const a=guidesOwned().map(g=>printed(g,r)).filter(Boolean).sort((x,y)=>x.g.far-y.g.far)[0]; return a||(r.sure?{miles:r.miles,dry:r.dry||0,g:null,wrong:false,bare:true}:null) }
/* someone who knows the country can smell a bad entry */
const doubted=b=>!!(b&&b.wrong&&has('scout'));
const milesLeft=()=>{ const b=S.leg&&believed(S.leg); return b?b.miles-S.leg.done:null };

/* ---------- water ---------- */
const thirst=n=>n*(S.night?.62:1)*(S.weather==='hot'?1.2:1)*(has('heat')?.67:1);
const peopleWater=()=>thirst((alive().length+S.refugees)*1.2), oxWater=()=>thirst(S.oxen*2.1);
const waterPerDay=()=>peopleWater()+(S.oxDry?oxWater():0);          // what the kegs must give on a day without a source
const dryAt=(leg,done)=>!!(leg.dry&&done>=(leg.miles-leg.dry)*.5&&done<(leg.miles-leg.dry)*.5+leg.dry);
/* what a given day's road offers: a WATER id, or null for nothing. r = three random numbers fixed in advance, so a scout can look ahead */
function sourceAt(leg,done,r){
  const b=leg.biome, L=LAND[b], f=has('water'); if(dryAt(leg,done))return null; if(r[0]>L.wet+(f?.1:0))return null;
  let q; const x=r[1]; if(leg.src)q=leg.src; else if(leg.cholera)q=x<.3?'foul':'muddy'; else if(b==='prairie')q=x<.6?'clear':x<.94?'muddy':'foul'; else if(b==='plains')q=x<.15?'foul':'muddy'; else if(b==='high')q=x<.75?'clear':x<.87?'muddy':'alkali'; else if(b==='basin')q=done/leg.miles<.35?'muddy':'alkali'; else if(b==='sonora')q=x<.4?'clear':x<.9?'muddy':'foul'; else if(b==='alkali')q='alkali'; else q=x<.93?'clear':'muddy';
  if(f&&WATER[q].rank>1&&r[2]<.55)q=r[2]<.25?'clear':'muddy'; return q }
const topUpRolls=()=>{ while(S.rolls.length<4)S.rolls.push([rnd(),rnd(),rnd()]) };
function forecast(){ topUpRolls(); const out=[],m=milesPerDay(); for(let i=0;i<3;i++){ const d=S.leg.done+m*(i+1); if(d>=S.leg.miles)break; out.push(sourceAt(S.leg,d,S.rolls[i])) } return out }
/* most people cannot tell fouled water by looking. A water finder can. */
const seems = q => q==='foul'&&!has('water') ? 'muddy' : q;
/* top up the kegs, but never spoil good water with worse unless they are running low */
function fillKegs(q,full){ const t=waterCap()*(full?1:FILL[S.fill]), worse=WATER[q].rank>WATER[S.wq].rank; if(worse&&S.water>t*.5&&!full)return; if(worse&&S.water>=t)return; S.wq=q; S.water=t }
/* ways to find water on the road, once each per day; each costs half of tomorrow's travel */
const canSeek=k=>S.seek[k]!==S.day;
const seekOdds=k=>{ const b=biomeId(), base=k==='ride'?({alkali:.2,sonora:.4,basin:.5,high:.55}[b]??.7):({alkali:.15,sonora:.48,basin:.5,high:.42}[b]??.6); return base+(has('water')?.22:0)+(has('wayfinder')?.1:0) };
function rideForWater(p){ S.seek.ride=S.day; S.slow=.5; p.st=clamp(p.st-14); S.water=Math.max(0,S.water-2);
  if(roll(seekOdds('ride'))){ S.wq='clear'; S.water=waterCap(); S.oxHp=clamp(S.oxHp+12); mood(8); note(`${p.name} found a spring.`); return `${p.name} comes back at dusk with wet sleeves. There is a spring two miles off the road, cold and clear. You fill everything that will hold water, and the oxen drink until they slosh.` }
  mood(-3); return `${p.name} rides all afternoon and finds two dry creek beds and somebody's empty barrel.` }
function digForWater(){ S.seek.dig=S.day; S.slow=.5; tire(9);
  if(roll(seekOdds('dig'))){ const g=Math.round(rnd(18,34)), q=['alkali','basin'].includes(biomeId())?'alkali':'muddy'; if(S.water<g||WATER[q].rank<WATER[S.wq].rank)S.wq=q; S.water=Math.min(waterCap(),S.water+g); note('Dug for water, and found some.'); return `Four feet down the sand turns dark, and then the hole begins to fill. It takes till night to dip out ${g} gallons, ${WATER[q].name} but wet.` }
  return 'Six feet down it is still dust. You climb out and stand around the hole as if it might change its mind.' }
const isDry = () => !!(S.leg&&dryAt(S.leg,S.leg.done));
const waterDays = () => S.water/Math.max(1,waterPerDay());

/* ---------- one day on the road (or in camp when resting) ---------- */
function day(rest=false,hold=false){   // hold: a working day in one place (hunting, fishing)
  const out={deaths:[],notes:[],arrived:false,event:null,moved:0};
  S.day++; S.date+=DAY; rollWeather();
  const R=RATION[S.rations], P=hold?{st:0}:PACE[S.pace], dry=isDry();
  if(!rest&&!hold&&S.leg){ out.moved=Math.min(milesPerDay()*S.slow,S.leg.miles-S.leg.done); S.slow=1; S.leg.done+=out.moved; S.miles+=out.moved }
  /* food: fresh meat first, and it spoils. A day in camp dries it into jerky. */
  let need=foodPerDay(); const allFood=need, fromMeat=Math.min(S.meat,need); S.meat-=fromMeat; need-=fromMeat;
  const fromFood=Math.min(S.food,need); S.food-=fromFood; need-=fromFood; const starving=need>.5;
  if(rest&&S.meat>5){ const j=Math.min(S.meat,220); S.meat-=j; S.food+=j*.6; out.notes.push(`Dried ${Math.round(j*.6)} lb of jerky.`) }
  else if(S.meat>0){ S.meat*=S.temp<38?.98:.84; if(S.meat<3)S.meat=0 }
  /* diet. Flour and bacon will keep you walking, and give you scurvy. Fruit, fresh meat and greens hold it off. */
  if(!trail().foot){ const was=S.fresh; let f=-1.25; if(S.fruit>0){S.fruit=Math.max(0,S.fruit-.13*alive().length);f+=1.55} f+=1.1*fromMeat/Math.max(.1,allFood); S.fresh=clamp(S.fresh+f);
    if(was>=45&&S.fresh<45)out.notes.push('Gums are sore, and nobody has much spring. It has been flour and bacon for too long.'); if(was>=25&&S.fresh<25)out.notes.push('Old scars are opening. That is scurvy coming.') }
  /* water */
  topUpRolls(); const wr=S.rolls.shift(), src=S.leg?(dry?null:sourceAt(S.leg,S.leg.done,wr)):(node().wq||'clear'), was=S.src; S.src=src;
  let parched=false, oxParched=false, drank=src||S.wq;
  if(src){ const pw=peopleWater(), refuse=S.leg&&has('water')&&WATER[src].rank>1&&WATER[S.wq].rank<WATER[src].rank&&S.water>pw*2;   // someone who knows water keeps the party on the kegs
    if(refuse){ S.water-=pw; drank=S.wq; if(was!==src)out.notes.push(`${alive().find(p=>p.perks.includes('water')).name} says this water is ${WATER[src].name}. Your people drink from the kegs instead.`) } else fillKegs(src) }
  else { const pw=peopleWater(); if(S.water<pw){ parched=S.water<pw*.7; S.water=0 } else S.water-=pw; if(S.oxen){ const ow=oxWater(); if(S.oxDry&&S.water>=ow*.7)S.water=Math.max(0,S.water-ow); else oxParched=true } if(was)out.notes.push('No water on the road today. You drink from the kegs.') }
  /* fuel and boiling. Boiling makes fouled and muddy water safe. Nothing helps alkali. */
  S.fuel=Math.min(10,S.fuel+LAND[biomeId()].fuel*(rest?1.6:1)*(['rain','storm'].includes(S.weather)?.4:1)); let boiled=false;
  if(S.boil&&!parched){ if(S.fuel>=1){ S.fuel--; boiled=true } else if(S.fuelOut!==S.day-1)out.notes.push('No fuel for a fire. You drink the water as it is.'); if(!boiled)S.fuelOut=S.day }
  const risk=boiled&&drank!=='alkali'?.0002:WATER[drank].sick;
  const cold=S.temp<34||['snow','blizzard'].includes(S.weather), hot=S.weather==='hot';
  const clad=Math.min(1,S.clothes/Math.max(1,alive().length));
  /* oxen + wagon */
  if(!trail().foot){
    let w=rest?0:(P.st*.18+(heavy()?.8:0)+(1-biome().speed)*1.5)*rig().wear; if(up('tires'))w*=.6; if(S.weather==='storm')w+=.6; S.wagon=clamp(S.wagon-w);
    /* a team that stays put eats the place down */
    S.grass=rest||hold?S.grass*.9:dry?0:localGrass(); let graze=grazing(); if(graze<.22&&S.hay>=1&&S.oxen){ S.hay--; graze=.8; if(!S.hay)out.notes.push('That was the last of the hay.') }
    let o=oxDrain(graze,rest,P.st); if(S.oxen>3&&!hold&&Math.random()<HERD[S.herd].lose){ S.oxen--; out.notes.push('An ox strayed in the night, and you could not find it.') }
    if(oxParched)o+=has('heat')?12:19; if(src==='alkali')o+=has('water')?1:2.5; if(S.weather==='blizzard')o+=5; S.oxHp=clamp(S.oxHp-o);
    if(S.oxHp<15&&S.oxen>0&&Math.random()<.35){ S.oxen--; S.oxHp=clamp(S.oxHp+14); out.notes.push('An ox lay down in the yoke and would not get up.'); note('Lost an ox to exhaustion.'); mood(-4) }
  }
  const kin=kinAlive(), tended=S.kind==='family'&&kin>1; if(S.kind==='company'&&!trail().foot&&S.learn<100){ S.learn=Math.min(100,S.learn+1.6); if(S.learn===100)out.notes.push('The bread is bread now, and the shirts come back cleaner than they went. Your company has learned to keep house.') }
  for(const p of alive()){
    /* stamina, morale, hygiene */
    let st=trail().foot||rest?0:HABIT[S.habit].st+(S.kind==='company'?0:HERD[S.herd].st); st+=rest?11:-P.st*(P.st>0?clamp(p.st/55,.25,1.3):1); if(S.rations===2)st+=2; if(S.rations===0)st-=3; if(p.trait==='hearty')st+=1.5; if(p.trait==='tireless'&&st<0)st*=.6; if(up('springs')&&!rest)st+=1.5; if(hot)st-=has('heat')?1:2.5; if(S.fresh<40)st-=.8; if(trail().foot&&!rest)st-=1.5;
    p.st=clamp(p.st+st+1.2);
    let mo=R.mo+(rest?4:-.7)+(p.trait==='cheerful'?1.2:p.trait==='gloomy'?-1:0)+(has('music')?1.2:0)+(gear('fiddle')?.8:0)-(['rain','storm','blizzard','dust'].includes(S.weather)?1.8:0)-(p.hy<30?1:0)+(kin>2?.5:0)-(S.kind==='company'?.2:0)+(p.perks.includes('resolve')?.8:0);
    p.mo=clamp(p.mo+mo);
    let hy=rest&&!dry?14:-1.9; if(p.trait==='tidy')hy+=.8; if(has('clean'))hy+=1.3; else hy-=.8*raw(); if(S.weather==='dust')hy-=5; p.hy=clamp(p.hy+hy);
    /* health */
    let h=-R.hp; if(p.st<20)h-=1.6; else if(p.st>60)h+=1.4; if(!p.ail&&p.st>=20)h+=.8; if(p.mo<20)h-=1.2; if(rest)h+=1.8;
    if(starving){h-=8;p.why='hunger';p.st=clamp(p.st-6);p.mo=clamp(p.mo-6)} 
    if(drank==='alkali'&&!parched){h-=.5;p.st=clamp(p.st-1.2)}
    if(parched){h-=has('heat')?12:18;p.why='thirst';p.st=clamp(p.st-14);p.mo=clamp(p.mo-8)}
    if(cold){ let c=(S.weather==='blizzard'?8:S.weather==='snow'?3.5:2)*(1-clad*.8); if(trail().foot)c*=2.6; if(has('cold'))c*=.6; if(gear('bearcoat'))c*=.5; h-=c; if(c>1.5){p.why='cold'; if(Math.random()<.035*c*.5)sicken(p,'frost')} }
    if(p.ail){ const a=AILS[p.ail.id]; h-=a.hp*(rest?.72:1)*(has('nurse')||has('medic')?.75:1); p.why=a.name; if(a.hp>3&&Math.random()<(has('medic')?.08:has('nurse')?.14:tended?.165:.2)*(rest?.5:1)){h-=Math.min(a.hp*3,26);out.notes.push(`${p.name} took a bad turn in the night.`)} p.st=clamp(p.st-a.st*.5);
      p.ail.left-=(p.ail.id==='scurvy'?S.fresh<30?0:S.fresh>45?3:1:1)*(rest?1.7:1)*(has('medic')?1.6:has('nurse')?1.3:tended?1.15:1); if(p.ail.left<=0){out.notes.push(`${p.name} is over ${a.name}.`);p.ail=null} }
    if(h<0&&p.trait==='stout')h*=.7; if(h<0&&p.perks.includes('resolve'))h*=.8;
    p.hp=clamp(p.hp+h);
    /* new sickness */
    if(!p.ail&&!parched&&Math.random()<risk*(p.trait==='frail'?1.6:1)*(S.refugees?.8:1)){ const id=drank==='foul'&&(S.leg?.cholera||Math.random()<.35)?'cholera':'dysentery'; if(sicken(p,id)){ p.bad=drank; out.notes.push(`${p.name} has ${AILS[id].name}, from the water.`) } }
    if(!p.ail&&S.fresh<25&&Math.random()<.004+.022*(1-S.fresh/25)&&sicken(p,'scurvy'))out.notes.push(`${p.name} has scurvy.`);
    if(!p.ail){ let r=.0048+(100-p.hy)*.00015+(p.st<25?.004:0)+(p.hp<40?.004:0); if(p.trait==='frail')r*=1.8; if(has('clean'))r*=.6; if(rest)r*=.7;
      if(Math.random()<r){ const pool=['fever','measles']; if(hot)pool.push('heat','heat','heat'); const id=pick(pool); if(sicken(p,id))out.notes.push(`${p.name} has ${AILS[id].name}.`) } }
  }
  if(S.refugees&&(starving||S.weather==='blizzard')&&Math.random()<.3){ S.refugees--; out.notes.push('One of the survivors did not wake this morning.'); note('Lost one of the survivors.'); mood(-12) }
  if(starving)out.notes.push('There is nothing left to eat.');
  if(parched)out.notes.push('The water is gone.'); else if(oxParched&&S.oxDry)out.notes.push('There is not enough water left for the oxen.');
  /* sickness, hunger and cold never kill without warning: the first time anyone would go, they are left close to death
     and the wagons stop. After that it is up to you */
  alive().forEach(p=>{ if(p.hp<=0&&(p.warned||0)<2)p.hp=8 });
  reap(out);
  if(S.leg&&S.leg.done>=S.leg.miles-.01&&alive().length){ out.arrived=true; const bk=believed(S.leg); if(bk?.wrong&&bk.g)note(bk.dry!==(S.leg.dry||0)?`${bk.g.name} gives ${bk.dry} miles without water. It was ${S.leg.dry}.`:bk.miles!==S.leg.miles?`${bk.g.name} calls it ${bk.miles} miles. It was ${S.leg.miles}.`:`${bk.g.name} was wrong about the water.`); S.node=S.leg.to; S.leg=null; S.night=false; S.src=node().wq||'clear'; fillKegs(S.src); S.grass=localGrass(); S.crossed=false; S.phase='stop'; note(`Reached ${node().name}.`); if(node().cache)S.food+=90; if(S.node==='slc'){S.fresh=100;note('Fresh peas, onions and potatoes. People eat them like candy.')} }
  return out;
}
function reap(out){ for(const p of alive()) if(p.hp<=0){ p.alive=false; out.deaths.push(p); S.graves.push({name:p.name,why:p.why||'exhaustion',d:S.date,near:S.leg?trail().nodes[S.leg.to].name:node().name}); note(`${p.name} died of ${p.why||'exhaustion'}.`); mood(-22); grieve(p) } return out }
/* in a family, a death is not one of the party. It is somebody's son. */
function grieve(p){ if(S.kind!=='family'||!(p.kin||p.leader))return; const l=alive().find(x=>x.leader), wed=['wife','husband'].includes(p.rel); alive().filter(x=>x.kin||x.leader).forEach(x=>mood(-11,x)); if(wed&&l)mood(-12,l); if(p.leader&&spouse())mood(-12,spouse()); if(wed&&l&&S.persona==='widow')widowed() }
function widowed(){ const l=S.party.find(p=>p.leader); if(l.perks.includes('resolve'))return; l.perks.push('resolve','oxen'); l.aim=clamp(l.aim+2,.5,10); l.mo=Math.max(l.mo,45) }

function depart(ix){ const r=node().next[ix]; S.leg={...r,done:0}; S.seller=r.dry&&trail().year>=1849&&r.dry>=40&&Math.random()<.65?rnd(1,2.5):0; S.phase='road'; note(`Left ${node().name} for ${trail().nodes[r.to].name}.`) }
const stuck = () => !trail().foot && S.oxen<1;

/* ---------- river ---------- */
function riverNow(){ const r=node().river; if(!S.riverAt||S.riverAt.n!==S.node){ const wet={rain:.8,storm:1.6}[S.weather]||0, m=new Date(S.date).getUTCMonth(), melt=r.swift?(m===5?1.15:m===4||m===6?1:.62):1; S.riverAt={n:S.node,ft:+(r.ft*melt*rnd(.85,1.2)+wet).toFixed(1),w:r.w,line:r.line?Math.max(m===5?2:1,int(...r.line)):0} } return S.riverAt }
function riverOdds(how){ const r=riverNow(); let p;
  if(how==='ford') p=r.ft<2.5?.96:r.ft<3.5?.84:r.ft<4.5?.58:.2; else if(how==='float') p=r.ft<2?.6:.8-(r.w>250?.1:0)-(r.ft>7?.05:0)+(has('repair')?.08:0); else if(how==='raft') p=.86+(has('repair')?.05:0); else p=.97; if(node().river.swift&&(how==='ford'||how==='float'))p-=.08;
  if(how!=='ferry')p+=rig().river-(heavy()?.07:0); if(has('scout')&&how==='ford')p+=.05; return p }
function crossRiver(how){
  const p=riverOdds(how); S.crossed=true; if(node().river.swift&&how!=='ford'&&S.oxen)S.swim=S.node;
  if(how==='ferry')S.cash-=node().river.ferry; if(how==='float')tire(6);
  if(roll(p)) return {ok:true,text:how==='ferry'?'The ferryman leans on his pole and says nothing the whole way. You are across, and dry.':how==='raft'?'Eleven cottonwood logs and every rope you own. It handles like a barn door, and it gets you there.':how==='float'?'Caulked with tar and rags, the wagon bobs over like a fat white duck. Everyone cheers when it bumps ashore.':'The lead oxen snort, step in, and keep going. Water hisses at the axles and then falls away.'};
  const k=up('cover')?.5:1, lostF=Math.round(S.food*rnd(.12,.35)*k), lostA=Math.round(S.ammo*rnd(.1,.4)*k); S.food-=lostF; S.ammo-=lostA; S.wagon=clamp(S.wagon-rnd(10,28));
  let t=`The current takes hold and the wagon tips. You lose ${lostF} lb of food and ${lostA} rifle balls.`;
  if(Math.random()<.35&&S.oxen>1){S.oxen--;t+=' An ox is drowned in the traces.'}
  if(Math.random()<.4){const v=pick(alive());hurt(v,rnd(20,45),'drowning');t+=` ${v.name} is dragged under and pulled out half drowned.`}
  mood(-8); return {ok:false,text:t};
}

/* at the big rivers the wagon goes over dry and the oxen have to swim, with somebody in the water beside them */
const swimmers=()=>alive().filter(p=>!p.ail&&p.hp>30).sort((a,b)=>b.st+b.hp-a.st-a.hp).slice(0,3);
const swimOdds=(p,dawn)=>clamp(.5+p.st*.0018+p.hp*.0008+(has('oxen')?.1:0)+(dawn?.12:0)-(riverNow().ft>6?.08:0),.1,.95);
function swimStock(p,dawn){ const ok=roll(swimOdds(p,dawn)); S.swim=null; p.st=clamp(p.st-22); S.oxHp=clamp(S.oxHp-8); const f=p.name.split(' ')[0];
  if(ok){ mood(4); note('Swam the oxen across.'); return `${f} goes in to the neck with a hand on the lead ox's horn. For a while there is nothing to see but heads. Then they are walking, and then they are shaking themselves all over everyone.` }
  const n=Math.min(S.oxen-1,Math.random()<.35?2:1); let t='Halfway over the leaders turn back on the others, and the whole string goes around in the current.'; if(n>0&&Math.random()<.65){ S.oxen-=n; t+=` ${n>1?'Two oxen are':'One ox is'} carried off, and you do not see ${n>1?'them':'it'} again.` }
  if(Math.random()<.55){ hurt(p,rnd(30,112),'drowning'); t+=p.hp<=0?` ${f} goes under between two of them. It is a quarter of a mile before anyone can reach the place.`:` ${f} is kicked, goes under, and is dragged out blue a long way down.` } mood(-7); return t }

/* ---------- score ---------- */
function finalScore(){
  const p=PERSONAS.find(x=>x.id===S.persona), t=trail(), lines=[];
  lines.push(['Survivors',Math.round(alive().reduce((s,x)=>s+300+x.hp*3+x.mo,0))]);
  if(t.foot)lines.push(['People brought out',S.refugees*130]);
  lines.push(['Cash and goods',Math.round(S.cash+S.food*.2+S.oxen*20+S.meds*5+S.parts*8)]);
  lines.push(['Wagon',t.foot?0:Math.round(S.wagon*2)]);
  lines.push(['Marksmanship',S.stats.clean*25+(S.stats.shots?Math.round(150*S.stats.hits/S.stats.shots):0)]);
  const base=lines.reduce((s,l)=>s+l[1],0), m=+(p.mult*t.mult).toFixed(2);
  return {lines:lines.filter(l=>l[1]),base,mult:m,total:Math.round(base*m)};
}

/* ---------- lasting profile ---------- */
const blankProfile=()=>({v:1,done:{},runs:0,st:{perfect:0,cash:0,clean:0,long:0,match:0,bear:0,wolves:0,fish:0,bigFish:0},deeds:[],scores:[],catches:{},sound:true});
function mergeProfile(a,b){ if(!b)return a; const o=blankProfile(); for(const k in {...a.done,...b.done})o.done[k]=Math.max(a.done[k]||0,b.done[k]||0);
  for(const k in o.st)o.st[k]=Math.max(a.st?.[k]||0,b.st?.[k]||0); for(const k in {...a.catches,...b.catches})o.catches[k]=Math.max(a.catches?.[k]||0,b.catches?.[k]||0);
  o.runs=Math.max(a.runs||0,b.runs||0); o.deeds=[...new Set([...(a.deeds||[]),...(b.deeds||[])])]; o.sound=a.sound;
  const seen=new Set(); o.scores=[...(a.scores||[]),...(b.scores||[])].filter(s=>{const k=s.when+'|'+s.total;if(seen.has(k))return false;seen.add(k);return true}).sort((x,y)=>y.total-x.total).slice(0,10); return o }
function checkDeeds(P){ const fresh=DEEDS.filter(d=>!P.deeds.includes(d.id)&&d.t(P)); fresh.forEach(d=>P.deeds.push(d.id)); return fresh }
const unlocked=(P,x)=>!x.unlock||P.deeds.includes(x.unlock);
const rewardsOf=id=>[...TRAILS.filter(x=>x.unlock===id).map(x=>x.name+' (trail)'),...PERSONAS.filter(x=>x.unlock===id).map(x=>x.name+' (persona)'),...GEAR.filter(x=>x.unlock===id).map(x=>x.name+' (heirloom)')];
