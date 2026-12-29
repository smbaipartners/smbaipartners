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
const aimOdds = (base=.3,per=.065) => base + effAim(bestShot())*per;   // marksmanship drives trail events too
const dateStr = (d=S.date) => new Date(d).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
const isSnowSeason = () => { const sn=trail().snow; return sn ? S.date >= Date.UTC(trail().year,sn[0]-1,sn[1]) : false };
const FILL=[.33,.66,1];
const waterCap = () => trail().foot ? 2.5*Math.max(1,alive().length) : 70 + (up('keg')?40:0) + (gear('barrel')?50:0);
const weight = () => Object.entries(GOODS).reduce((s,[k,g])=>s+g.lb*S[k],0) + S.meat + S.pelts.length*6 + S.water*8.34 + S.fuel*5;
const capacity = () => trail().foot ? 90*Math.max(1,alive().length) : 2500;

function mkPerson(o){ return Object.assign({hp:100,st:100,mo:85,hy:90,ail:null,alive:true,perks:[],aim:3},o) }
function mkCompanion(){
  const f=Math.random()<.5, role=pick(Object.keys(ROLES)), trait=pick(Object.keys(TRAITS));
  return mkPerson({name:pick(f?FIRST_F:FIRST_M)+' '+pick(LAST), role, trait, perks:[...ROLES[role].perks],
    aim:clamp(ROLES[role].aim+rnd(-.5,1),.5,9),
    look:{skin:pick(['#f1c8a6','#e3b184','#c98f63','#a86c44','#7d4e31','#5f3a25']),hair:pick(['#1d1613','#4a2c18','#8a5a2b','#b8391f','#d6b06a','#9a948c']),
      hat:f?pick(['bonnet','scarf','none','flat']):pick(['slouch','flat','bowler','fur']),
      cloth:pick(['#a33327','#2f6b57','#4d7c86','#8d3f6b','#c07a2c','#5c6b34','#4a5290']),beard:f?null:pick([null,null,'full','mustache','side'])}});
}
function companionPool(n=8){ const seen=new Set(),out=[]; while(out.length<n){const c=mkCompanion(); if(seen.has(c.name))continue; seen.add(c.name); out.push(c)} return out }

function newRun({trailId,personaId,companions,gearIds,dateIx=0,leaderName}){
  const t=TRAILS.find(x=>x.id===trailId), p=PERSONAS.find(x=>x.id===personaId), d=t.dates[dateIx]||t.dates[0];
  S={v:1,trail:trailId,persona:personaId,node:t.start,leg:null,date:Date.UTC(t.year,d[0]-1,d[1]),day:0,miles:0,
    party:[mkPerson({name:leaderName||p.person,leader:true,role:p.name,trait:null,perks:[...p.perks],aim:p.aim,look:p.look}),...companions],
    food:0,meat:0,water:70,ammo:0,meds:0,clothes:0,parts:0,oxen:0,oxHp:100,wagon:100,cash:p.cash,pelts:[],
    pace:1,rations:1,night:false,gear:gearIds,ups:[],weather:'clear',temp:65,log:[],graves:[],recent:[],refugees:0,saved:0,
    stats:{shots:0,hits:0,clean:0,long:0,fish:0,bigFish:0,meat:0},phase:'shop',crossed:false,huntDay:-9,fishDay:-9,matchAt:null}; upgradeSave(S);
  if(t.foot){ S.cash=Math.min(S.cash,260); S.meds=1; }
  if(gear('chest')) S.meds+=5;
  S.water=waterCap()*FILL[S.fill]; S.src=node().wq||'clear'; S.wq=S.src; note(`Set out from ${node().name}.`); return S;
}
/* fields added since the first version, so older saves still load */
function upgradeSave(s){ const d={fill:1,boil:false,fuel:4,oxDry:true,wq:'clear',src:'clear',slow:1,seek:{},rolls:[]}; for(const k in d)if(s[k]===undefined)s[k]=d[k]; return s }
function note(t){ S.log.unshift({d:S.date,t}); if(S.log.length>80)S.log.pop() }

/* ---------- people ---------- */
function hurt(p,n,why){ if(!p.alive)return; if(p.trait==='stout')n*=.7; p.hp=clamp(p.hp-n); if(why)p.why=why }
function mood(n,who){ (who?[who]:alive()).forEach(p=>p.mo=clamp(p.mo+n)) }
function tire(n){ alive().forEach(p=>p.st=clamp(p.st-n*(p.trait==='tireless'?.6:1))) }
function sicken(p,id){ if(!p||!p.alive||p.ail)return false; p.ail={id,left:AILS[id].days}; p.why=AILS[id].name; note(`${p.name} has ${AILS[id].name}.`); return true }
function well(){ return alive().filter(p=>!p.ail) }
function treat(p){
  if(S.meds<1||!p.ail)return null; S.meds--;
  const sure=has('medic')||gear('chest');
  if(sure||roll(.72)){ const n=AILS[p.ail.id].name; p.ail=null; p.hp=clamp(p.hp+18); return `${p.name} is over ${n}.` }
  p.ail.left=Math.max(1,p.ail.left-2); return `The dose does little. ${p.name} is still suffering.`;
}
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
  m*=clamp(.3+S.oxen*.175,0,1.12)*(.55+.45*S.oxHp/100)*(.8+.2*S.wagon/100);
  if(weight()>2100)m*=.92; if(weight()>2500)m*=.75;
  m*=({rain:.8,storm:.5,snow:.55,blizzard:.2,dust:.6,fog:.85,hot:.94})[S.weather]||1;
  if(has('wayfinder'))m*=1.1; else if(has('scout'))m*=1.05; if(S.boil&&S.fuel>=1)m*=.93; return S.oxen<1?0:m;
}
const eats = p => (p.trait==='light'?.8:p.trait==='hearty'?1.2:1);
function foodPerDay(){ let n=alive().reduce((s,p)=>s+eats(p),0)*RATION[S.rations].lb+S.refugees*1.1; if(biomeId()==='snow')n*=1.3; if(has('cook'))n*=.88; if(gear('oven'))n*=.9; return n }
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
  let need=foodPerDay(); const fromMeat=Math.min(S.meat,need); S.meat-=fromMeat; need-=fromMeat;
  const fromFood=Math.min(S.food,need); S.food-=fromFood; need-=fromFood; const starving=need>.5;
  if(rest&&S.meat>5){ const j=Math.min(S.meat,220); S.meat-=j; S.food+=j*.6; out.notes.push(`Dried ${Math.round(j*.6)} lb of jerky.`) }
  else if(S.meat>0){ S.meat*=S.temp<38?.98:.84; if(S.meat<3)S.meat=0 }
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
    let w=rest?0:P.st*.18+(weight()>2100?.8:0)+(1-biome().speed)*1.5; if(up('tires'))w*=.6; if(S.weather==='storm')w+=.6; S.wagon=clamp(S.wagon-w);
    let o=rest?-9*biome().grass-1:(P.st*.42+1-biome().grass*3.2+(weight()>2100?1.2:0)); if(S.oxen<4&&!rest)o+=1.5;
    if(has('oxen')&&o>0)o*=.55; if(oxParched)o+=has('heat')?12:19; if(src==='alkali')o+=has('water')?1:2.5; if(S.weather==='blizzard')o+=8; S.oxHp=clamp(S.oxHp-o);
    if(S.oxHp<22&&S.oxen>0&&Math.random()<.4){ S.oxen--; S.oxHp=clamp(S.oxHp+14); out.notes.push('An ox lay down in the yoke and would not get up.'); note('Lost an ox to exhaustion.'); mood(-4) }
  }
  for(const p of alive()){
    /* stamina, morale, hygiene */
    let st=rest?11:-P.st*(P.st>0?clamp(p.st/55,.25,1.3):1); if(S.rations===2)st+=2; if(S.rations===0)st-=3; if(p.trait==='hearty')st+=1.5; if(p.trait==='tireless'&&st<0)st*=.6; if(up('springs')&&!rest)st+=1.5; if(hot)st-=has('heat')?1:2.5; if(trail().foot&&!rest)st-=1.5;
    p.st=clamp(p.st+st+1.2);
    let mo=R.mo+(rest?4:-.7)+(p.trait==='cheerful'?1.2:p.trait==='gloomy'?-1:0)+(has('music')?1.2:0)+(gear('fiddle')?.8:0)-(['rain','storm','blizzard','dust'].includes(S.weather)?1.8:0)-(p.hy<30?1:0);
    p.mo=clamp(p.mo+mo);
    let hy=rest&&!dry?14:-1.9; if(p.trait==='tidy')hy+=.8; if(has('clean'))hy+=1.3; if(S.weather==='dust')hy-=5; p.hy=clamp(p.hy+hy);
    /* health */
    let h=-R.hp; if(p.st<20)h-=1.6; else if(p.st>60)h+=1.4; if(!p.ail&&p.st>=20)h+=.8; if(p.mo<20)h-=1.2; if(rest)h+=1.8;
    if(starving){h-=8;p.why='hunger';p.st=clamp(p.st-6);p.mo=clamp(p.mo-6)} 
    if(drank==='alkali'&&!parched){h-=.5;p.st=clamp(p.st-1.2)}
    if(parched){h-=has('heat')?12:18;p.why='thirst';p.st=clamp(p.st-14);p.mo=clamp(p.mo-8)}
    if(cold){ let c=(S.weather==='blizzard'?8:S.weather==='snow'?3.5:2)*(1-clad*.8); if(trail().foot)c*=2.6; if(has('cold'))c*=.6; if(gear('bearcoat'))c*=.5; h-=c; if(c>1.5){p.why='cold'; if(Math.random()<.035*c*.5)sicken(p,'frost')} }
    if(p.ail){ const a=AILS[p.ail.id]; h-=a.hp*(rest?.72:1)*(has('nurse')||has('medic')?.75:1); p.why=a.name; if(a.hp>3&&Math.random()<(has('medic')?.08:has('nurse')?.14:.2)){h-=a.hp*3;out.notes.push(`${p.name} took a bad turn in the night.`)} p.st=clamp(p.st-a.st*.5);
      p.ail.left-=(rest?1.7:1)*(has('medic')?1.6:has('nurse')?1.3:1); if(p.ail.left<=0){out.notes.push(`${p.name} is over ${a.name}.`);p.ail=null} }
    if(h<0&&p.trait==='stout')h*=.7;
    p.hp=clamp(p.hp+h);
    /* new sickness */
    if(!p.ail&&!parched&&Math.random()<risk*(p.trait==='frail'?1.6:1)*(S.refugees?.8:1)){ const id=drank==='foul'&&(S.leg?.cholera||Math.random()<.35)?'cholera':'dysentery'; if(sicken(p,id)){ p.bad=drank; out.notes.push(`${p.name} has ${AILS[id].name}, from the water.`) } }
    if(!p.ail){ let r=.0048+(100-p.hy)*.00015+(p.st<25?.004:0)+(p.hp<40?.004:0); if(p.trait==='frail')r*=1.8; if(has('clean'))r*=.6; if(rest)r*=.7;
      if(Math.random()<r){ const pool=['fever','measles']; if(hot)pool.push('heat','heat','heat'); if(S.day>75)pool.push('scurvy'); const id=pick(pool); if(sicken(p,id))out.notes.push(`${p.name} has ${AILS[id].name}.`) } }
  }
  if(S.refugees&&(starving||S.weather==='blizzard')&&Math.random()<.3){ S.refugees--; out.notes.push('One of the survivors did not wake this morning.'); note('Lost one of the survivors.'); mood(-12) }
  if(starving)out.notes.push('There is nothing left to eat.');
  if(parched)out.notes.push('The water is gone.'); else if(oxParched&&S.oxDry)out.notes.push('There is not enough water left for the oxen.');
  reap(out);
  if(S.leg&&S.leg.done>=S.leg.miles-.01&&alive().length){ out.arrived=true; S.node=S.leg.to; S.leg=null; S.night=false; S.src=node().wq||'clear'; fillKegs(S.src); S.crossed=false; S.phase='stop'; note(`Reached ${node().name}.`); if(node().cache)S.food+=90 }
  return out;
}
function reap(out){ for(const p of alive()) if(p.hp<=0){ p.alive=false; out.deaths.push(p); S.graves.push({name:p.name,why:p.why||'exhaustion',d:S.date,near:S.leg?trail().nodes[S.leg.to].name:node().name}); note(`${p.name} died of ${p.why||'exhaustion'}.`); mood(-22) } return out }

function depart(ix){ const r=node().next[ix]; S.leg={...r,done:0}; S.seller=r.dry&&trail().year>=1849&&r.dry>=40&&Math.random()<.65?rnd(1,2.5):0; S.phase='road'; note(`Left ${node().name} for ${trail().nodes[r.to].name}.`) }
const stuck = () => !trail().foot && S.oxen<1;

/* ---------- river ---------- */
function riverNow(){ const r=node().river; if(!S.riverAt||S.riverAt.n!==S.node){ const wet={rain:.8,storm:1.6}[S.weather]||0; S.riverAt={n:S.node,ft:+(r.ft*rnd(.8,1.25)+wet).toFixed(1),w:r.w} } return S.riverAt }
function riverOdds(how){ const r=riverNow(); let p;
  if(how==='ford') p=r.ft<2.5?.96:r.ft<3.5?.84:r.ft<4.5?.58:.2; else if(how==='float') p=r.ft<2?.6:.8-(r.w>250?.1:0)-(r.ft>7?.05:0)+(has('repair')?.08:0); else p=.97;
  if(weight()>2100&&how!=='ferry')p-=.07; if(has('scout')&&how==='ford')p+=.05; return p }
function crossRiver(how){
  const p=riverOdds(how); S.crossed=true;
  if(how==='ferry')S.cash-=node().river.ferry; if(how==='float')tire(6);
  if(roll(p)) return {ok:true,text:how==='ferry'?'The ferryman leans on his pole and says nothing the whole way. You are across, and dry.':how==='float'?'Caulked with tar and rags, the wagon bobs over like a fat white duck. Everyone cheers when it bumps ashore.':'The lead oxen snort, step in, and keep going. Water hisses at the axles and then falls away.'};
  const k=up('cover')?.5:1, lostF=Math.round(S.food*rnd(.12,.35)*k), lostA=Math.round(S.ammo*rnd(.1,.4)*k); S.food-=lostF; S.ammo-=lostA; S.wagon=clamp(S.wagon-rnd(10,28));
  let t=`The current takes hold and the wagon tips. You lose ${lostF} lb of food and ${lostA} rifle balls.`;
  if(Math.random()<.35&&S.oxen>1){S.oxen--;t+=' An ox is drowned in the traces.'}
  if(Math.random()<.4){const v=pick(alive());hurt(v,rnd(20,45),'drowning');t+=` ${v.name} is dragged under and pulled out half drowned.`}
  mood(-8); return {ok:false,text:t};
}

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
