/* California Trail: trail events. Each choice's do() returns the outcome text, or {text, go} to open a mini-game.
   w = weight, on = when it can happen, odds shown to the player come from p. */
const bio = (...a) => a.includes(biomeId());
const who = () => pick(alive());
const lead = () => alive().find(p=>p.leader) || alive()[0];
const other = () => pick(alive().filter(p=>!p.leader)) || lead();
const spare = p => p.name.split(' ')[0];
const wagoned = () => !trail().foot;
const lose = (k,a,b) => { const n=Math.min(S[k],Math.round(rnd(a,b))); S[k]-=n; return n };
const late = d => { for(let i=0;i<d;i++) day(true) };
const check = (p,good,bad) => ({p, do:()=> roll(p) ? good() : bad()});

/* The bone express: a warning on a skull, and somebody who says it is a lie. One road has trouble on it and the other is clear.
   Usually the warning is honest. Sometimes the people who wrote it are waiting down the other road. */
const forkWolves = () => S.oxen>1&&S.ammo>=4&&!bio('alkali','valley');
function forkSign(kind=forkWolves()&&(S.cash<=60||roll(.5))?'wolves':'robbers', honest=roll(.62), tracks=''){
  const W=kind==='wolves', bad=honest?'main':'left';
  const trouble=left=>W
    ? {go:'wolves',text:left?'The left fork runs down into a draw full of old bones, too narrow to turn a wagon. By dusk there are eyes on both sides of it.':'Three miles on you pass what is left of somebody\'s ox. By dusk the ones who ate it have found you.'}
    : {go:'agents',text:left?'The left fork bends behind a hill, out of sight of the road. The men who wrote the sign are sitting there on their horses, pleased that you can read.':'Three miles on there is an overturned wagon with its trunks broken open. Then there are riders, coming out from behind it.'};
  const take=way=>()=>{ const left=way==='left'; if(left&&S.leg)S.leg.done=Math.max(0,S.leg.done-5); if(way===bad)return trouble(left); mood(4);
    return left?`Five miles longer, and nothing on it but grass. From the rise you can see ${W?'buzzards turning over':'riders sitting beside'} the main road.`:`Nothing. Three miles, then six, and not a ${W?'wolf':'rider'}. "LIES" had it right, and you underline it for the next wagon.` };
  return { title:'The bone express', text:tracks||`The road forks at a buffalo skull with writing on it. "${W?'WOLVES 3 mi on. Lost 2 oxen.':'ROBBED 3 mi on. Armed men.'} Take left fork." And below, in another hand: "LIES."`, choices:[
    {t:'Take the left fork',sub:'5 miles longer',do:take('left')},
    {t:'Stay on the main road',do:take('main')},
    ...(tracks?[]:[{t:'Walk ahead and read the ground first',sub:'Tiring',...check(has('scout')?.92:.55,()=>{tire(7);return {now:forkSign(kind,honest,W
        ? `Fresh wolf tracks, a lot of them, and they all go down the ${bad==='left'?'left fork':'main road'}. The other way there is nothing but wagon ruts.`
        : `Shod horses, no wagon with them, standing about for hours. The tracks go down the ${bad==='left'?'left fork':'main road'}. Nobody has waited on the other.`)}},()=>{tire(7);return {now:forkSign(kind,honest,'Too many wagons have been over it. All you learn is that a great many people stood here and argued. The skull still says left, and the other hand still says "LIES."')}})}])] } }

const EVENTS = [
/* ---- wagon and stock ---- */
{ id:'axle', w:9, on:wagoned, make(){ return { title:'A crack like a pistol shot', text:'The rear axle has split along the grain and the wagon sits down in the road like a tired dog.', choices:[
  {t:'Fit a spare',need:S.parts>0,sub:'Uses parts',do(){S.parts--;tire(4);S.wagon=clamp(S.wagon+8);return 'Two hours of grease and language, and you are rolling again.'}},
  {t:'Shape a new one from timber',sub:bio('alkali','sonora','basin')?'No good trees here':'Costs a day',...check((has('repair')?.85:.5)-(bio('alkali','sonora','basin')?.3:0),()=>{late(1);return 'It is not pretty. It is round where it needs to be round.'},()=>{late(1);S.wagon=clamp(S.wagon-22);return 'The green wood bends, then splits. You bind it with rawhide and hope.'})},
  {t:'Leave a trunk behind and limp on',sub:'Lose food, spare the axle',do(){const n=lose('food',30,80);S.wagon=clamp(S.wagon-10);mood(-3);return `You leave ${n} lb of flour and a walnut dresser by the road, beside someone else's piano.`}}]}}},
{ id:'wheel', w:8, on:wagoned, make(){ return { title:'Shrunken wheels', text:'The dry air has pulled the spokes loose. One wheel talks with every turn, and the iron tire is walking off the rim.', choices:[
  {t:'Soak the wheels overnight',need:!isDry(),sub:'Costs a day',do(){late(1);S.wagon=clamp(S.wagon+14);return 'By morning the wood has swollen tight and the wheels are quiet.'}},
  {t:'Drive wedges in and keep rolling',...check(has('repair')?.86:.55,()=>'The wedges hold. You stop hearing the wheel, and then stop listening for it.',()=>{S.wagon=clamp(S.wagon-24);return 'The wheel folds on a downhill. Nobody is under it, which is all the good you can say.'})}]}}},
{ id:'oxsick', w:7, on:()=>wagoned()&&S.oxen>1, make(){ return { title:'A bad ox', text:'Your near leader is standing with his head down, bloated and blowing. He may have drunk something he should not have.', choices:[
  {t:'Dose him with bacon fat and vinegar',sub:'10 lb of food',need:S.food>10,...check(has('oxen')?.88:.58,()=>{S.food-=10;return 'It is a disgusting business and it works. He is grazing by dark.'},()=>{S.food-=10;S.oxen--;mood(-3);return 'He goes down in the night. The others low at the place for an hour.'})},
  {t:'Butcher him now',sub:'Lose the ox, gain meat',do(){S.oxen--;S.meat+=180;mood(-4);return 'He pulled you all this way. You eat him, and no one jokes about it. 180 lb of meat.'}},
  {t:'Rest the team a day',do(){late(1);return roll(.6)?'A day of grass and shade, and he is on his feet.':(S.oxen--,'He dies anyway, in the shade, with grass in his mouth.')}}]}}},
{ id:'strayed', w:6, on:()=>wagoned()&&S.oxen>2&&S.herd!==2, make(){ return { title:'The picket line is empty', text:'The oxen wandered in the night. The tracks fan out toward some willows a long way off.', choices:[
  {t:'Spend the day finding them all',do(){late(1);return has('scout')?'Your scout reads the ground like a newspaper. All of them, by noon.':'You find the last one at sundown, up to his belly in a creek, very pleased with himself.'}},
  {t:'Take what you can catch in an hour',...check(has('scout')||has('oxen')?.75:.45,()=>'Luck. They had not gone far.',()=>{S.oxen--;return 'You are one ox short, and you go on.'})}]}}},
{ id:'grass', w:9, on:()=>wagoned()&&S.grass<.4&&bio('plains','high','basin','prairie'), make(){ return { title:'Eaten to the root', text:'Hundreds of teams have been through ahead of you. The ground by the road is bare as a table.', choices:[
  {t:'Drive the stock two miles off to graze',sub:'Tiring, and slow',do(){tire(10);S.oxHp=clamp(S.oxHp+12);return 'You stand guard in the dark and listen to them tear up grass. A good sound.'}},
  {t:'Peel cottonwood bark for them',do(){tire(4);S.oxHp=clamp(S.oxHp+3);return 'They eat it without enthusiasm.'}},
  {t:'Push on and hope',...check(.4,()=>{S.oxHp=clamp(S.oxHp+8);return 'Around the next bend there is a meadow nobody found.'},()=>{S.oxHp=clamp(S.oxHp-14);return 'There is no better grass. There is no grass.'})}]}}},
{ id:'overload', w:9, on:()=>wagoned()&&heavy(), make(){ return { title:'Too much wagon', text:'The road is lined with what people thought they could not live without: anvils, stoves, a feather bed, a crate of law books. Your oxen are looking at you.', choices:[
  {t:'Dump 300 lb',do(){let n=300;for(const k of ['food','ammo']){const g=GOODS[k].lb,q=Math.min(S[k]-(k==='food'?200:60),n/g);if(q>0){S[k]-=Math.round(q);n-=q*g}}S.oxHp=clamp(S.oxHp+10);return 'The wagon rises on its springs. You feel lighter, and poorer.'}},
  ...(S.water>30?[{t:'Pour out half the water',sub:'Water is 8 lb a gallon',do(){const n=Math.round(S.water/2);S.water-=n;S.fill=0;return `${n} gallons go into the dust, and ${Math.round(n*8.34)} lb with them. The oxen watch you do it.`}}]:[]),
  ...(S.goods?[{t:'Leave the furniture',sub:`${S.goods} lb, and hard feelings`,do(){S.goods=0;mood(-7);return 'The bedstead, the clock, the good chairs. You set them out by the road in the order they stood at home, and nobody can say why.'}}]:[]),
  {t:'Pull it all',do(){S.oxHp=clamp(S.oxHp-13);S.wagon=clamp(S.wagon-8);return 'They pull it. You can see what it costs them.'}}]}}},

/* ---- shooting matters here ---- */
{ id:'wolves', w:8, on:()=>wagoned()&&S.oxen>1&&S.ammo>=4&&!bio('alkali','valley'), make(){ return { title:'Eyes past the firelight', text:'Something is moving out beyond the stock. Then you hear them. Five wolves, maybe more, and the oxen are pulling at their ropes.', choices:[
  {t:'Take the rifle and hold the line',sub:'Shoot them off yourself',go:'wolves',do(){return {go:'wolves'}}},
  {t:'Build up the fire and bang pans',...check(.58,()=>{tire(6);return 'It is a long, loud night. By dawn they have gone to bother someone else.'},()=>{S.oxen--;S.oxHp=clamp(S.oxHp-8);mood(-5);return 'They were not afraid of pans. You lose an ox.'})},
  {t:`Let ${spare(bestShot())} fire a warning`,sub:'Uses 4 balls',...check(aimOdds(.28,.065),()=>{S.ammo-=4;S.pelts.push('wolf');return `${spare(bestShot())} drops the leader at sixty paces, by firelight. The rest melt away. In the morning you have a wolf hide to sell.`},()=>{S.ammo-=4;S.oxen--;return 'Four flashes, four misses. They come in low and fast and take an ox.'})}]}}},
{ id:'grizzly', w:4, on:()=>bio('mountain','sierra','high','valley'), make(){const b=bestShot();return { title:'Something large is in the bacon', text:'A grizzly has the provision box open and is sitting beside it, eating like a man at a counter.', choices:[
  {t:`Have ${spare(b)} take the shot`,sub:'Uses 3 balls',need:S.ammo>=3,...check(aimOdds(.12,.08),()=>{S.ammo-=3;S.meat+=180;S.pelts.push('grizzly');mood(10);S.stats.bear=1;return `One shot behind the shoulder. The bear looks surprised, and sits down for good. 180 lb of meat and a coat's worth of fur.`},()=>{S.ammo-=3;hurt(b,rnd(28,50),'a grizzly');sicken(b,'wound');return `The ball only makes it angry. It reaches ${b.name} in two strides before the others drive it off.`})},
  {t:'Back away and let it eat',do(){const n=lose('food',50,120);return `It takes its time. ${n} lb of food, and the box.`}},
  {t:'Shout and throw things',...check(.5,()=>'It gives you a long look, belches, and strolls off.',()=>{const v=who();hurt(v,rnd(15,35),'a grizzly');lose('food',20,60);return `It is not impressed. ${v.name} is cuffed clean over the wagon tongue.`})}]}}},
{ id:'agents', w:5, on:()=>S.cash>60&&S.day>10&&!bio('snow'), make(){const n=int(3,5);return { title:'Men across the road', text:`${n===3?'Three':n===4?'Four':'Five'} riders with their hats low. One of them admires your oxen out loud. "There is a toll," he says. There was no toll yesterday.`, choices:[
  {t:'Shoot the hat off the talker',sub:`${spare(bestShot())} is your best shot`,need:S.ammo>0,...check(aimOdds(.05,.085),()=>{S.ammo--;mood(12);S.cash+=0;return 'The hat leaves. A silence. "I believe," says the man, feeling his hair, "the toll is lifted."'},()=>{S.ammo=Math.max(0,S.ammo-15);const v=who();hurt(v,rnd(25,45),'gunshot');sicken(v,'wound');const c=lose('cash',30,90);return `You miss, and then everybody is shooting. ${v.name} is hit, and $${c} goes with them.`})},
  {t:'Pay the toll',do(){const c=lose('cash',S.cash*.2,S.cash*.4);mood(-6);return `$${c}. He tips his hat, which is worse.`}},
  {t:'Talk your way through',...check((has('luck')?.7:.35)+(has('haggle')?.12:0),()=>'You mention cholera, two wagons back. They discover they are needed elsewhere.',()=>{const c=lose('cash',S.cash*.3,S.cash*.5);return `He listens politely to all of it, and then takes $${c}.`})}]}}},
{ id:'rattler', w:7, on:()=>bio('sonora','basin','high','plains','valley')&&S.temp>55, make(){const v=other();return { title:'A dry rattle', text:`${v.name} has gone perfectly still beside a flat rock. The snake is a foot from one boot, and coiled.`, choices:[
  {t:'Shoot its head off',need:S.ammo>0,sub:'Uses 1 ball',...check(aimOdds(.32,.065),()=>{S.ammo--;mood(4);return 'Bang, and it is a rope. '+spare(v)+' keeps the rattle in a tobacco tin.'},()=>{S.ammo--;sicken(v,'snake')||hurt(v,15,'snakebite');return 'The shot goes into the rock and the snake goes into the boot.'})},
  {t:`Tell ${spare(v)} to back away slowly`,...check(v.trait==='nervous'?.4:.68,()=>'One inch. Another inch. Then a great deal of running.',()=>{sicken(v,'snake')||hurt(v,15,'snakebite');return `${spare(v)} makes it two steps.`})}]}}},
{ id:'stampede', w:6, on:()=>bio('plains'), make(){return { title:'The ground is humming', text:'You take it for thunder until you see the dust. Buffalo, thousands of them, coming over the rise and straight toward the wagons.', choices:[
  {t:'Drop the lead bull and split the herd',need:S.ammo>=3,sub:'Uses 3 balls',...check(aimOdds(.15,.08),()=>{S.ammo-=3;S.meat+=300;mood(10);return 'He goes down forty yards out. The herd breaks around him like water around a rock. When the dust clears there is 300 lb of meat lying at your feet.'},()=>{S.ammo-=3;S.wagon=clamp(S.wagon-25);if(S.oxen>1)S.oxen--;const v=who();hurt(v,rnd(10,30),'a stampede');return `He does not even slow down. The wagon is spun half around, an ox is gone, and ${v.name} is trampled.`})},
  {t:'Whip the team for the bluffs',...check(.62,()=>{S.oxHp=clamp(S.oxHp-8);return 'You make the high ground with the last wagon-length to spare, and watch them pass for an hour.'},()=>{S.oxHp=clamp(S.oxHp-10);S.wagon=clamp(S.wagon-22);return 'Not fast enough. The edge of the herd catches your tailgate and takes it along.'})}]}}},
{ id:'hawk', w:4, on:()=>S.ammo>5&&!bio('snow'), make(){const v=other();return { title:'An idle hour', text:`${v.name} sets a row of tin cups on a log and asks to be taught to shoot properly.`, choices:[
  {t:'Give a real lesson',sub:'Uses 6 balls',need:S.ammo>=6,do(){S.ammo-=6;const g=v.perks.includes('learn')?1.4:.8;v.aim=clamp(v.aim+g,0,10);mood(4);return `By the end ${spare(v)} is hitting four in six, and the cups are ruined. Marksmanship up.`}},
  {t:'Save the powder',do(){mood(-2,v);return 'Another day. The cups go back in the box.'}}]}}},

/* ---- people ---- */
{ id:'fever', w:6, on:()=>well().length>1&&!S.boil&&S.src!=='clear', make(){const v=pick(well());return { title:'A bad cup of water', text:`${v.name} drank from a slough and is folded up in the wagon bed, gray in the face.`, choices:[
  {t:'Give a dose of medicine',need:S.meds>0,do(){S.meds--;if(roll(has('medic')?1:.75))return 'Laudanum, tea, and a night without moving. The color comes back.';sicken(v,'dysentery');return 'The medicine does not stay down. It is dysentery.'}},
  {t:'Rest a day and boil everything',...check(.66,()=>{late(1);return 'It passes. You make a rule about sloughs.'},()=>{late(1);sicken(v,'dysentery');return 'It does not pass. It is dysentery.'})},
  {t:'Keep moving',...check(.38,()=>'By evening it was only a cramp after all.',()=>{sicken(v,S.leg?.cholera?'cholera':'dysentery');return `By evening ${spare(v)} cannot sit up.`})}]}}},
{ id:'arm', w:5, on:()=>wagoned()&&well().length>0, make(){const v=pick(well());return { title:'Under the wheel', text:`${v.name} jumped from the tongue the way everyone does, forty times a day, and this time slipped.`, choices:[
  {t:'Set the arm properly',sub:'Costs a day',...check(has('medic')||has('nurse')?.9:.6,()=>{late(1);hurt(v,8,'an accident');return 'Bruised black from shoulder to wrist, but nothing broken after all.'},()=>{late(1);hurt(v,12,'an accident');sicken(v,'arm');return 'It is broken. You splint it with a wagon bow. No shooting for a while.'})},
  {t:'Bind it and roll on',do(){hurt(v,14,'an accident');sicken(v,'arm');return 'The arm is broken, and every rut says so.'}}]}}},
{ id:'quarrel', w:()=>S.kind==='company'?13:S.kind==='family'?4:7, on:()=>alive().length>2, make(){const a=other();const b=pick(alive().filter(p=>p!==a));return { title:'It started over coffee', text:`${a.name} and ${b.name} have not spoken since Tuesday, except through you.`, choices:[
  {t:'Make them share a night watch',...check(.6,()=>{mood(10,a);mood(10,b);return 'By morning they are laughing at something and will not say what.'},()=>{mood(-10,a);mood(-10,b);return 'By morning there is a black eye.'})},
  {t:`Take ${spare(a)}'s side`,do(){mood(8,a);mood(-14,b);return `${spare(b)} walks at the back of the train all day.`}},
  {t:'Dance it out',need:has('music')||gear('fiddle'),do(){mood(12);tire(4);return 'It is very hard to hate a person in the middle of a reel.'}}]}}},
{ id:'lost', w:4, on:()=>alive().length>2, make(){const v=other();return { title:'One short at supper', text:`${v.name} went to look for berries and has not come back. It is getting dark.`, choices:[
  {t:'Fire a signal shot every ten minutes',need:S.ammo>=5,sub:'Uses 5 balls',do(){S.ammo-=5;mood(4);return `Near midnight ${spare(v)} walks in, scratched and hungry, with a hat full of berries.`}},
  {t:'Send out a search party',...check(has('scout')?.9:.6,()=>{tire(12);return 'Found, a mile off, walking very confidently in the wrong direction.'},()=>{tire(18);hurt(v,25,'exposure');return `You find ${spare(v)} at dawn, half frozen under a bank.`})},
  {t:'Wait for morning',...check(.5,()=>'Home by breakfast, embarrassed.',()=>{hurt(v,30,'exposure');mood(-6);return `A bad night alone. ${spare(v)} does not want to talk about it.`})}]}}},
{ id:'birth', w:2, on:()=>wagoned()&&S.day>20, make(){return { title:'Two lanterns, one wagon', text:'A woman in the next train is having a baby, early, and there is nobody with her who has seen it done.', choices:[
  {t:'Stop and help',sub:'Costs a day',do(){late(1);mood(has('medic')||has('nurse')?16:9);S.food+=25;return has('medic')||has('nurse')?'A girl, loud and furious. They name her after the one who caught her and press 25 lb of flour on you.':'It is a long night and mostly you boil water. A boy. They give you 25 lb of flour and cannot stop smiling.'}},
  {t:'Send medicine across',need:S.meds>0,do(){S.meds--;mood(4);return 'You hear it squall at dawn, a mile behind you.'}},
  {t:'Drive on',do(){mood(-9);return 'No one says anything. That is how you know.'}}]}}},
{ id:'mail', w:6, on:()=>S.day>12&&wagoned()&&!bio('snow')&&(forkWolves()||S.cash>60), make(){return forkSign()} },
{ id:'grave', w:5, on:()=>S.day>8, make(){return { title:'A small grave', text:'A headboard cut from a wagon side. The name is short and so are the dates. Wolves have been digging at it.', choices:[
  {t:'Stop and cover it with stones',do(){tire(6);mood(5);return 'It takes an hour. Everyone carries. Afterward they walk closer together.'}},
  {t:'Take off your hats and go by',do(){mood(-3);return 'You count graves for a while after that, and then make yourself stop.'}}]}}},
{ id:'wedding', w:3, on:()=>S.day>25&&!bio('alkali','snow'), make(){return { title:'A wedding on the road', text:'Two trains have camped together, and somebody is getting married in a borrowed dress with a curtain ring.', choices:[
  {t:'Bring a cake and stay late',sub:'20 lb of food',need:S.food>=20,do(){S.food-=20;mood(18);tire(6);return 'You dance on hard ground until the moon goes down. Nobody mentions tomorrow.'}},
  {t:'Wish them luck and turn in',do(){alive().forEach(p=>p.st=clamp(p.st+8));mood(3);return 'You fall asleep to somebody else\'s fiddle.'}}]}}},
{ id:'peddler', w:5, on:()=>S.cash>=15&&S.day>6&&!bio('snow'), make(){const k=pick(['meds','clothes','parts']),c=Math.round(GOODS[k].price*2.2);return { title:'A man with a mule', text:`He is going the wrong way, back to the States, and wants to be shed of everything he owns. "I have seen the elephant," he says. He has ${GOODS[k].name.toLowerCase()} to sell.`, choices:[
  {t:`Buy one of his ${GOODS[k].name.toLowerCase()} for $${c}`,need:S.cash>=c,do(){S.cash-=c;S[k]++;return 'He counts the money twice, wishes you luck, and does not look back.'}},
  {t:'Ask about the road ahead',do(){mood(2);S.fork=1;return pick(['"Keep your water full after the Humboldt. Then fill it again."','"Shoot behind the shoulder and a hand low. And learn to stand still."','"Do not wait on the mountains. They will not wait on you."','"Past a hundred yards, aim high. Past a hundred and fifty, walk closer."'])}},
  {t:'Share supper with him',need:S.food>8,sub:'8 lb of food',do(){S.food-=8;mood(5);S.meds++;return 'He eats like a man remembering how. In the morning he is gone, and there is a bottle of quinine on the tailgate.'}}]}}},
{ id:'trade', w:6, on:()=>bio('plains','high','basin','sonora','mountain')&&S.day>10, make(){const nation={plains:'Lakota',high:'Shoshone',mountain:'Shoshone',basin:trail().id==='gila'?'Apache':'Northern Paiute',sonora:'Tohono O\'odham'}[biomeId()];return { title:'Company at noon', text:`A ${nation} family rides up to your nooning and sits their horses, waiting to see what sort of people you are. The older woman has dried meat and moccasins to trade.`, choices:[
  {t:'Trade two sets of clothes for food',need:S.clothes>=2,do(){S.clothes-=2;S.food+=90;mood(4);return 'Ninety pounds of dried meat and roots. She checks your stitching, and is kind about it.'}},
  {t:'Trade 20 balls for moccasins',need:S.ammo>=20,do(){S.ammo-=20;S.clothes+=2;return 'Two sets of good winter moccasins and leggings. Better made than your own.'}},
  {t:'Offer coffee and ask about the road',do(){mood(5);if(S.leg)S.leg.done=Math.min(S.leg.miles-1,S.leg.done+10);return 'They have lived here always, and the road has been here five years. A boy draws a better one in the dust. You save ten miles.'}},
  {t:'Wave them off',do(){mood(-4);return 'They look at you a while longer and go. That evening you miss the turn to the good spring.'}}]}}},
{ id:'burden', w:4, on:()=>wagoned()&&S.day>15&&alive().length<6, make(){return { title:'A man on foot', text:'He is walking to California with a wheelbarrow. He has come six hundred miles, and he is out of food.', choices:[
  {t:'Give him 25 lb of food',need:S.food>=25,do(){S.food-=25;mood(8);if(Math.random()<.4){S.cash+=20;return 'He insists you take a gold piece for it. "Where I am going there is more."'}return 'He thanks you, picks up the handles, and by evening is out of sight ahead of you.'}},
  {t:'Wish him well',do(){mood(-4);return 'He nods as if he expected it. The wheel squeaks for a long time.'}}]}}},

/* ---- weather and land ---- */
{ id:'hail', w:7, on:()=>['storm','rain'].includes(S.weather)&&wagoned(), make(){return { title:'Hail', text:'It comes out of a green sky, the size of walnuts, then hens\' eggs. The oxen are trying to turn their backs to all of it at once.', choices:[
  {t:'Unhitch and get everyone under',...check(.8,()=>'You sit under the wagon and watch the ground go white and jump.',()=>{S.wagon=clamp(S.wagon-12);lose('food',10,50);return 'The cover is torn to ribbons and the flour gets wet.'})},
  {t:'Hold the team by the heads',do(){const v=lead();hurt(v,14,'hail');S.oxHp=clamp(S.oxHp+4);return `They stay. ${spare(v)} is bruised like a dropped peach.`}}]}}},
{ id:'spring', w:6, on:()=>isDry()||bio('sonora','alkali'), make(){return { title:'Green, far off', text:'A thread of green against the hills, a mile or two from the road. It could be a spring. It could be greasewood.', choices:[
  {t:'Go and look',...check(has('water')?.85:.48,()=>{S.water=waterCap();S.wq='clear';S.oxHp=clamp(S.oxHp+10);mood(8);return 'Water, sweet and cold, no bigger than a washtub. You fill everything, and the hats.'},()=>{S.water*=.75;tire(8);return 'Greasewood. You walk back without talking.'})},
  {t:'Keep to the road',do(){return 'You watch it slide past and wonder about it all day.'}}]}}},
{ id:'badwater', w:8, on:()=>bio('alkali','basin')&&wagoned(), make(){return { title:'Milky water', text:'A pool with a white crust around the edge and two dead mules beside it. The oxen have smelled it and are pulling hard.', choices:[
  {t:'Fight them past it',do(){tire(has('water')?4:9);return 'It takes everyone on the ropes, but none of them drinks.'}},
  {t:'Let them have a little',...check(.3,()=>{S.oxHp=clamp(S.oxHp+6);return 'It is only brackish. They are better for it.'},()=>{if(S.oxen>0)S.oxen--;S.oxHp=clamp(S.oxHp-15);return 'Alkali. One is dead inside the hour, and the rest are sick.'})}]}}},
{ id:'nightroad', w:8, on:()=>bio('alkali'), make(){return { title:'The road is made of things', text:'You could cross this desert without a map. You would only have to follow the dead oxen, the burst barrels and the wagons, standing as if their owners had just stepped away.', choices:[
  {t:'Search the wagons',sub:'Costs some water',do(){S.water=Math.max(0,S.water-12);const k=pick(['parts','clothes','meds','ammo']),n=k==='ammo'?30:1;S[k]+=n;mood(-3);return `You find ${k==='ammo'?'30 rifle balls':'one of '+GOODS[k].name.toLowerCase()}, and a child's shoe, which you put back.`}},
  {t:'Do not stop',do(){return 'You keep your eyes on the tail of the wagon in front.'}}]}}},
{ id:'hotspring', w:5, on:()=>bio('basin','mountain','high')&&!isDry(), make(){return { title:'Steam in the sage', text:'A hot spring, clear and blue, in a basin just the size for a party your size.', choices:[
  {t:'Stay for a wash',sub:'Costs a day',do(){late(1);alive().forEach(p=>{p.hy=100;p.st=clamp(p.st+15);p.mo=clamp(p.mo+12)});return 'A thousand miles of dust come off. Several people turn out to be a different color than you had thought.'}},
  {t:'Fill the kettle and go',do(){mood(3);return 'Coffee without a fire. A small luxury.'}}]}}},
{ id:'snowed', w:14, on:()=>['snow','blizzard'].includes(S.weather)&&bio('sierra','mountain','snow'), make(){return { title:'The pass is closing', text:'You cannot see the tree you are standing beside. The snow is over the axles, or where axles would be.', choices:[
  {t:'Break trail through it',do(){tire(22);alive().forEach(p=>hurt(p,rnd(3,10)*(gear('bearcoat')?.5:1),'cold'));S.oxHp=clamp(S.oxHp-14);if(S.leg)S.leg.done=Math.min(S.leg.miles-1,S.leg.done+6);return 'You take turns in front, ten minutes each. You make six miles. It feels like sixty.'}},
  {t:'Dig in and wait it out',sub:'Costs 2 days',do(){late(2);return S.clothes>=alive().length?'You burn half a pine tree and tell every story you know.':'There are not enough coats. You take turns with them.'}}]}}},
{ id:'dust', w:8, on:()=>['dust','hot'].includes(S.weather), make(){return { title:'Dust', text:'It is in the bread. It is in the beds. You have not seen the front of your own team since breakfast.', choices:[
  {t:'Wet cloths over every face',do(){S.water=Math.max(0,S.water-4);return 'It costs a little water. You all look like a gang of very tired bandits.'}},
  {t:'Swing wide of the other trains',do(){tire(5);S.wagon=clamp(S.wagon-5);return 'Rougher ground, but air you can breathe.'}},
  {t:'Endure it',do(){alive().forEach(p=>{p.hy=clamp(p.hy-14);p.mo=clamp(p.mo-5)});const v=who();hurt(v,8,'dust fever');return `Everyone coughs brown for two days, ${spare(v)} worst of all.`}}]}}},
{ id:'berries', w:7, on:()=>bio('prairie','mountain','sierra','valley','high'), make(){return { title:'A thicket, heavy with fruit', text:'The bushes are bent over with something dark and ripe.', choices:[
  {t:'Pick all you can carry',...check(.84,()=>{S.food+=35;S.fresh=clamp(S.fresh+35);alive().forEach(p=>{if(p.ail?.id==='scurvy')p.ail=null});mood(6);return 'Thirty-five pounds, and purple mouths all round. It is a sure cure for scurvy, too.'},()=>{const v=who();hurt(v,12,'bad berries');return `They were not that kind of berry. ${spare(v)} is very sorry.`})},
  {t:'Leave them to the bears',do(){return 'From the look of the ground, the bears agree.'}}]}}},
{ id:'starry', w:4, on:()=>S.weather==='clear', make(){return { title:'No wind tonight', text:'The fire burns straight up. The stars come all the way down to the ground on every side. For once nothing is broken.', choices:[
  {t:'Sit up late',do(){mood(10);return `${spare(other())} talks about what the first thing will be, when you get there. Everybody has one.`}},
  {t:'Sleep while you can',do(){alive().forEach(p=>p.st=clamp(p.st+14));return 'You are asleep before the coffee is cold.'}}]}}},
{ id:'child', w:16, on:()=>S.refugees>0, make(){return { title:'A child sits down', text:'A boy of about eight has sat down in the snow and explains, quite reasonably, that he is going to stay here.', choices:[
  {t:'Carry him',do(){tire(14);mood(6);return 'He weighs nothing. That is the worst part. He is asleep against your neck in a minute.'}},
  {t:'Promise him a lump of sugar at every camp',need:S.food>=5,...check(.7,()=>{S.food-=5;mood(8);return 'He considers it, and gets up. He holds you to it, every single camp.'},()=>{S.food-=5;tire(16);return 'He tries. In the end you carry him anyway, and he gets the sugar.'})}]}}},
{ id:'cachefox', w:9, on:()=>trail().foot&&S.food>30, make(){return { title:'Something has been at the packs', text:'A marten has chewed through the canvas in the night. The snow is all small neat tracks and flour.', choices:[
  {t:'Track it back and shoot it',need:S.ammo>0,sub:'Uses 1 ball',...check(aimOdds(.3,.06),()=>{S.ammo--;S.clothes++;return 'A good clean shot, and a warm collar for somebody.'},()=>{S.ammo--;lose('food',10,25);return 'You find only tracks, and lose the morning, and more flour.'})},
  {t:'Hang the packs higher',do(){const n=lose('food',6,16);return `${n} lb gone. You will hang them higher from now on.`}}]}}},
{ id:'fishtip', w:5, on:()=>wagoned()&&S.day>8&&biome().fish.length>0&&!isDry()&&S.leg?.biome!=='alkali', make(){const bread=S.food>=12;return { title:'Trout on a willow switch', text:bio('basin','high','mountain')?'Some Shoshone families are camped by the water with more fish than they need. A boy points with his chin at a bend upstream.':'A man walks into camp with six fish on a willow switch, trying not to look pleased.', choices:[
  {t:'Trade bread for some',sub:'10 lb of food for fresh fish',need:bread,do(){S.food-=10;S.meat+=22;S.fresh=clamp(S.fresh+5);mood(6);return 'It is a good trade for everyone. You eat with your fingers, and there is nothing left but the switch.'}},
  {t:'Ask where they are biting',do(){S.fishDay=-9;S.fishTip=S.day;return 'A deep bend, under the bank, before the sun is on it. It is good for a day or two, if you want to stop and try it.'}},
  {t:'Admire them, and go on',do(){mood(-1);return 'You think about them for some miles.'}}]}}},
/* ---- rifles in the wagon ---- */
{ id:'rifles', w:0, on:()=>false, make(){return { title:'Where the rifles ride', text:'The rifles are lying in the wagon bed on top of the blankets, where anyone can reach one by the muzzle. Everybody has read about wolves and warriors. Nobody has read about blankets.', choices:[
  {t:'Unload them, and carry the balls apart',sub:'Safe, and slow when you need one',do(){S.loaded=false;return 'It takes the better part of a minute to load a rifle. You decide you can spare it.'}},
  {t:'Keep them loaded',sub:'Ready, and dangerous',do(){S.loaded=true;return 'You tell everyone to be careful. Everyone says they are.'}}]}}},
{ id:'gunshot', w:0, on:()=>false, make(){const v=who(), f=spare(v), x=Math.random(), how=S.loaded?`${f} pulled a rifle out of the wagon by the barrel, and the hammer caught on a blanket.`:`Everyone had thought the rifle was empty. ${f} was only moving it.`, off={t:'Unload every rifle, today',do(){S.loaded=false;mood(-2);return 'Nobody argues. The balls go in a tin, and the tin goes under the seat.'}}, why='an accidental gunshot';
  if(x>.6)return { title:'A shot in camp', text:`${how} The ball went through the wagon cover, a skillet, and a hat that nobody was wearing.`, choices:[off,{t:'Tell them to be careful',do(){mood(-3);return 'They are very careful, for several days.'}}]};
  if(x>.2)return { title:'A shot in camp', text:`${how} It has gone through the fleshy part of the arm.`, choices:[{t:'Clean it and dose for fever',need:S.meds>0,sub:'1 medicine',do(){S.meds--;hurt(v,rnd(12,24),why);S.loaded=false;return `It bleeds clean. ${f} will have a scar, and a story that gets better. You unload the rifles.`}},{t:'Bind it with a clean shirt',do(){hurt(v,rnd(22,38),why);sicken(v,'wound');S.loaded=false;return 'You bind it as well as you can, and unload every rifle in the wagon.'}}]};
  return { title:'A shot in camp', text:`${how} ${f} is sitting against the wheel, looking surprised. It is a bad place to be hit.`, choices:[{t:'Ride for a doctor in the trains ahead',sub:'Costs a day',...check(has('medic')?.85:.5,()=>{late(1);hurt(v,rnd(35,50),why);if(v.hp<=0)v.hp=8;sicken(v,'wound');S.loaded=false;return 'There is one, eight miles up, and he comes. He is not gentle, and he is good.'},()=>{S.loaded=false;hurt(v,200,why);return `By the time anyone comes back, there is nothing for a doctor to do.`})},{t:'Do what you can yourselves',need:S.meds>0,sub:'1 medicine',...check(has('medic')?.8:has('nurse')?.55:.38,()=>{S.meds--;S.loaded=false;hurt(v,rnd(40,55),why);if(v.hp<=0)v.hp=6;sicken(v,'wound');return 'You get the ball out by lantern light. In the morning there is still breath on the mirror.'},()=>{S.meds--;S.loaded=false;hurt(v,200,why);return `${f} asks what time it is, and then does not ask again.`})},{t:'Stay close, and wait',...check(.2,()=>{S.loaded=false;hurt(v,rnd(45,60),why);if(v.hp<=0)v.hp=5;sicken(v,'wound');return 'The bleeding stops by itself. Nobody can say why.'},()=>{S.loaded=false;hurt(v,200,why);return `It takes until evening. Somebody holds ${f}'s hand the whole time.`})}]} }},
{ id:'quickshot', w:6, on:()=>S.loaded&&S.ammo>2&&bio('prairie','plains','high','basin'), make(){const b=bestShot();return { title:'Standing broadside', text:'A pronghorn has come up to look at the wagon. It is eighty yards off, and curious, and will not be for long. There is no time to load. There is no need to.', choices:[
  {t:`Let ${spare(b)} take the shot`,...check(aimOdds(.22,.07),()=>{S.ammo--;S.meat+=55;S.stats.meat+=55;mood(6);return 'It drops where it stood. 55 lb of meat, and you have hardly stopped the wagon.'},()=>{S.ammo--;return 'The ball kicks up dust under it. It is over the hill before the smoke clears.'})},
  {t:'Watch it go',do(){mood(2);return 'It looks at you a moment longer, and then is simply somewhere else.'}}]}}},
/* ---- families and companies ---- */
{ id:'widow', w:0, on:()=>false, make(){const h=spouse(), take=()=>{h.why='cholera';h.hp=0}; return { title:`${spare(h)}, in one afternoon`, text:`${h.name} was well at breakfast. By noon the cramps had him, and by four he did not know your name. It is cholera, and it does not take long. People have come over from the next wagon, and they are all looking at you.`, choices:[
  {t:'Take up the whip yourself',do(){take();return 'Somebody offers to see you back to the States. You thank them. In the morning you are standing on the near side of the lead yoke, and the oxen, after some thought, go.'}},
  {t:'Hire a driver, and go on',sub:'$30',need:S.cash>=30&&alive().length<=7,do(){take();S.cash-=30;let c;do{c=mkCompanion(false,true)}while(S.party.some(p=>p.name===c.name));Object.assign(c,{role:'teamster',perks:['oxen'],rel:'hired hand'});S.party.push(c);return `${c.name} has driven for two trains already and does not talk much, which suits everyone. You tell him where to stop. He stops there.`}}]}}},
{ id:'turnback', w:14, on:()=>S.kind==='family'&&!!spouse()&&spouse().mo<48&&S.day>15, make(){const p=spouse();return { title:'After the others are asleep', text:`${p.name} asks how far it is back. Not to argue. Just to know the number.`, choices:[
  {t:'Stay in camp tomorrow, and talk',sub:'Costs a day',do(){late(1);mood(18,p);mood(5);return 'You talk about the house, mostly. By evening you are talking about the next one.'}},
  {t:'Promise there will be an orchard',...check(.35+p.mo*.007,()=>{mood(14,p);return `"Apples," says ${spare(p)}, after a while. "Not peaches." You agree to apples.`},()=>{mood(-9,p);return 'You have promised a number of things since April. It is a quiet night.'})},
  {t:'Say it is farther back than on',do(){mood(-5,p);return 'It is not true yet. You both know that.'}}]}}},
{ id:'boarders', w:5, on:()=>S.kind==='family'&&S.food>120&&S.day>8&&!bio('alkali','snow'), make(){const n=int(3,5),pay=n*3;return { title:'Hats in their hands', text:`${n} young men from the next camp have smelled your supper. They have been eating their own cooking since Missouri, and it shows. They would pay.`, choices:[
  {t:`Feed them, and wash their shirts, for $${pay}`,sub:'Tiring',do(){S.food-=n*3;S.cash+=pay;tire(7);return 'They eat without speaking. One of them asks how you did the biscuits, and writes it down.'}},
  {t:'Feed them for nothing',sub:`${n*3} lb of food`,do(){S.food-=n*3;mood(9);return 'Afterward they sing, not well, and one of them has to go and stand by the wagon for a while.'}},
  {t:'Send them along',do(){mood(-2);return 'They thank you anyway.'}}]}}},
{ id:'supper', w:()=>5+6*raw(), on:()=>S.kind==='company'&&S.day>6&&S.cash>=8&&!bio('alkali','snow'), make(){return { title:'Somebody else\'s kitchen', text:'A family is camped by the creek, with a line of white washing and a smell of dried-apple pie. Your own supper is a kind of paste.', choices:[
  {t:'Pay for supper and a wash',sub:'$8',do(){S.cash-=8;mood(11);alive().forEach(p=>p.hy=clamp(p.hy+28));return 'You eat until it hurts. She charges by the shirt, and holds one of them up to the light for some time before naming a price.'}},
  {t:'Chop wood, and ask how it is done',sub:'Tiring',do(){tire(8);S.learn=Math.min(100,S.learn+22);mood(3);return 'Less water, more patience, and scald the pot. None of you had thought of scalding the pot.'}},
  {t:'Eat the paste',do(){mood(-3);return 'It has not improved by morning.'}}]}}},
{ id:'letters', w:7, on:()=>S.day>14&&alive().some(p=>p.home), make(){const p=pick(alive().filter(p=>p.home));return { title:'A letter home', text:`${p.name} has ${p.home}, and has been writing the same page for a week. A party headed east will carry mail as far as the river, for a price.`, choices:[
  {t:'Pay for the letter',sub:'$2',need:S.cash>=2,do(){S.cash-=2;mood(17,p);return `${spare(p)} reads it over once more and crosses out the part about the river.`}},
  {t:'Sit up and help him finish it',need:p.f===false,do(){tire(3);mood(11,p);mood(2);return 'It comes out at four pages. He carries it in his shirt until the next fort.'}},
  {t:'Let the riders go by',do(){mood(-10,p);return `${spare(p)} watches them until there is only dust.`}}]}}},
{ id:'split', w:9, on:()=>S.kind==='company'&&!S.split&&wagoned()&&S.day>25&&!isDry()&&doubters().length===2&&alive().length>3&&doubters()[0].mo<62, make(){S.split=true;const ps=doubters(),[a,b]=ps,o=clamp(.25+(a.mo+b.mo)*.003+(has('luck')?.05:0),0,.9);return { title:'A motion to divide', text:`${a.name} and ${b.name} have called a meeting. They want their share of everything, and to go on without you. The articles of the company, which all of you signed in Missouri, say they can.`, choices:[
  {t:'Divide it fairly, and shake hands',do(){const t=splitOff(ps);mood(6);return `${t}, and pack them on a cart made from half of nothing. It is quieter at supper, and there is less of it.`}},
  {t:'Argue for keeping together',...check(o,()=>{ps.forEach(p=>mood(18,p));return 'You talk about the desert, and what two people can carry across it. The motion fails, three to two. One of them voted against himself.'},()=>`The motion carries. ${splitOff(ps)}.`)},
  {t:'Buy back their good humor',sub:'$40',need:S.cash>=40,do(){S.cash-=40;ps.forEach(p=>mood(25,p));return 'Twenty dollars each. They are partners again by noon.'}}]}}},
];

/* chance of a gun going off by accident on a day's travel: loaded rifles and poor hands are the danger */
const gunRisk=()=>trail().foot||S.ammo<1?0:S.loaded?.0036*clamp(1.6-alive().reduce((s,p)=>s+p.aim,0)/alive().length*.15,.4,1.4):.0002;
const weigh=e=>typeof e.w==='function'?e.w():e.w;
function rollEvent(){
  if(S.persona==='widow'&&S.leg&&S.day>=S.widowDay&&!isDry()&&S.party.some(p=>p.doomed&&p.alive)){ const e=EVENTS.find(e=>e.id==='widow'); return {id:e.id,...e.make()} }
  const force=id=>({id,...EVENTS.find(e=>e.id===id).make()}); if(!S.asked&&S.day>=3&&!trail().foot&&S.ammo>0){S.asked=true;return force('rifles')} if(Math.random()<gunRisk())return force('gunshot');
  const base=S.leg&&S.leg.miles<60?.3:.2;
  if(Math.random()>base) return null;
  const ok=EVENTS.filter(e=>!S.recent.includes(e.id)&&e.on()); if(!ok.length)return null;
  let r=rnd(ok.reduce((s,e)=>s+weigh(e),0)); const e=ok.find(e=>(r-=weigh(e))<0)||ok[0];
  S.recent.push(e.id); if(S.recent.length>9)S.recent.shift();
  return {id:e.id,...e.make()};
}
