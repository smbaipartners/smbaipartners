/* California Trail: all static content. Tune numbers here. */

/* ---------- personas (who leads the party) ---------- */
const PERSONAS = [
  { id:'banker', name:'The Banker', person:'Horace Whitlock', cash:950, charm:6, aim:2, mult:1, perks:['credit'],
    blurb:'Deep pockets, soft hands. Buys whatever he forgot to learn.', perk:'Most cash. Poor shot. Best for a first trip.',
    look:{skin:'#eebf99',hair:'#8a8480',hat:'top',cloth:'#3b3f5c',beard:'side'} },
  { id:'carpenter', name:'The Carpenter', person:'Silas Pruitt', cash:825, charm:3, aim:3, mult:1.4, perks:['repair'],
    blurb:'Can hear a cracked axle from the front of the train.', perk:'Repairs cost half the parts and rarely fail.',
    look:{skin:'#d9a071',hair:'#6b3d1e',hat:'flat',cloth:'#7b5a2e',beard:'full'} },
  { id:'farmer', name:'The Farmer', person:'Martha Oakes', f:true, cash:675, charm:4, aim:4, mult:1.8, perks:['oxen'],
    blurb:'Sold the Illinois farm for six oxen and an argument.', perk:'Oxen tire more slowly and seldom sicken.',
    look:{skin:'#eebf99',hair:'#a5522a',hat:'bonnet',cloth:'#4d7c86'} },
  { id:'scout', name:'The Scout', person:'Wren Calloway', f:true, cash:575, charm:3, aim:5, mult:1.6, perks:['scout','water','wayfinder'],
    blurb:'Rides a day ahead, comes back quiet, and is generally right.', perk:'Knows what water lies ahead and which of it will kill you. Finds springs others miss, and the quicker road.',
    look:{skin:'#b97a4f',hair:'#2a1a14',hat:'slouch',cloth:'#3f7a5a'} },
  { id:'widow', name:'The Widow', person:'Eliza Harlan', f:true, family:true, cash:800, charm:5, aim:3, mult:1.9, perks:[],
    blurb:'Going west was her husband\'s idea. Finishing it will be hers.', perk:'Families only. She will lose her husband early on, and take over the wagon: a better shot, easy on the oxen, and hard to break.',
    look:{skin:'#e3b184',hair:'#4a2c18',hat:'bonnet',cloth:'#4a5290'} },
  { id:'mountain', name:'The Mountain Man', person:'Old Gabe Tull', cash:525, charm:4, aim:6, mult:1.7, perks:['scout','water','cold'],
    blurb:'Trapped beaver here before there was a road to complain about.', perk:'Finds water and short cuts. Shrugs off cold.',
    look:{skin:'#c98f63',hair:'#cfc8be',hat:'fur',cloth:'#80552f',beard:'long'}, unlock:'gold' },
  { id:'hunter', name:'The Market Hunter', person:'Delia Crane', f:true, cash:575, charm:3, aim:7, mult:1.6, perks:['butcher'],
    blurb:'Fed three army posts and never wasted a ball.', perk:'Superb shot. Carries home half again as much meat.',
    look:{skin:'#a86c44',hair:'#221815',hat:'slouch',cloth:'#5c6b34'}, unlock:'clean10' },
  { id:'doctor', name:'The Doctor', person:'Dr. Amos Fell', cash:875, charm:5, aim:2, mult:1.4, perks:['medic'],
    blurb:'Half his cures are whiskey. The other half are also whiskey.', perk:'Medicine always works. The sick mend twice as fast.',
    look:{skin:'#8a5636',hair:'#1d1613',hat:'bowler',cloth:'#26343f',beard:'mustache'}, unlock:'allalive' },
  { id:'vaquero', name:'The Vaquero', person:'Ignacia Robles', f:true, cash:625, charm:5, aim:5, mult:1.7, perks:['oxen','heat','water'],
    blurb:'Rode the desert road before the Americans drew it.', perk:'Desert-wise: finds water, and party and stock need a third less of it.',
    look:{skin:'#bd7d50',hair:'#1b1412',hat:'sombrero',cloth:'#a33327'}, unlock:'gila' },
  { id:'gambler', name:'The Cardsharp', person:'Lucky Finn Doyle', cash:777, charm:9, aim:5, mult:1.5, perks:['luck','haggle'],
    blurb:'Left St. Louis at night, and in some hurry.', perk:'Fortune favors him, and so do prices.',
    look:{skin:'#f1c8a6',hair:'#b8391f',hat:'bowler',cloth:'#2f6b57',beard:'mustache'}, unlock:'match' },
  { id:'laundress', name:'The Laundress', person:'Mei Tobin', f:true, cash:475, charm:7, aim:3, mult:1.9, perks:['clean','haggle'],
    blurb:'Knows who really gets rich in a gold rush.', perk:'The whole party stays clean, and disease passes by.',
    look:{skin:'#e3b184',hair:'#17120f',hat:'scarf',cloth:'#8d3f6b'}, unlock:'rich' },
  { id:'guide', name:'The Pathfinder', person:'Jim Beckett', cash:425, charm:8, aim:8, mult:2, perks:['scout','water','cold','heat'],
    blurb:'Trader, scout, teller of tall tales, most of them true.', perk:'Master of the trail. Almost no money.',
    look:{skin:'#6f442a',hair:'#120d0b',hat:'slouch',cloth:'#c07a2c',beard:'mustache'}, unlock:'three' },
];

/* ---------- companions: name + role + trait rolled at random ---------- */
const ROLES = {
  cook:   {name:'Cook', perks:['cook'], perk:'Food stretches 12% further', aim:2},
  nurse:  {name:'Midwife', perks:['nurse'], perk:'The sick mend faster', aim:2},
  smith:  {name:'Blacksmith', perks:['repair'], perk:'Cheaper, surer repairs', aim:3},
  scout:  {name:'Scout', perks:['scout','water'], perk:'Tells good water from bad, and knows short cuts', aim:5},
  shot:   {name:'Sharpshooter', perks:[], perk:'Crack shot with a rifle', aim:7},
  fiddler:{name:'Fiddler', perks:['music'], perk:'Lifts morale every night', aim:2},
  teamster:{name:'Teamster', perks:['oxen'], perk:'Easy on the oxen', aim:4},
  washer: {name:'Washerwoman', perks:['clean'], perk:'Keeps the party clean', aim:2},
  angler: {name:'Angler', perks:['angler'], perk:'Fish bite sooner and fight less', aim:3},
  peddler:{name:'Peddler', perks:['haggle'], perk:'A born talker, and prices know it', aim:2},
  greenhorn:{name:'Greenhorn', perks:['learn'], perk:'Learns to shoot twice as fast', aim:1},
};
const TRAITS = {
  stout:{name:'Stout',note:'loses health slowly'}, cheerful:{name:'Cheerful',note:'high spirits'},
  gloomy:{name:'Gloomy',note:'low spirits'}, tidy:{name:'Tidy',note:'stays clean'},
  light:{name:'Light eater',note:'eats less'}, hearty:{name:'Hearty eater',note:'eats more, tires less'},
  steady:{name:'Steady hands',note:'rifle sways less'}, nervous:{name:'Nervous',note:'rifle sways more'},
  silver:{name:'Silver tongue',note:'very charming'}, tireless:{name:'Tireless',note:'stamina drains slowly'}, frail:{name:'Frail',note:'sickens easily'},
};
const FIRST_F = ['Abigail','Clementine','Hattie','Ruth','Josefa','Orla','Winifred','Tabitha','Lucinda','Ada','Consuelo','Prudence'];
const FIRST_M = ['Ezra','Caleb','Tobias','Moses','Lars','Patrick','Mateo','Jeb','Otto','Isaiah','Wendell','Augustin'];
const LAST = ['Hale','Marsh','Quill','Vega','Lindqvist','O\'Dowd','Freeman','Pike','Brandt','Tolliver','Reyes','Goss','Starling','Boone','Mercer','Yates'];

/* ---------- heirlooms: chosen before departure ---------- */
const GEAR = [
  { id:'hawken', name:'Hawken rifle', desc:'Heavy barrel. Your rifle sways 15% less.' },
  { id:'fiddle', name:'Grandfather\'s fiddle', desc:'Morale recovers a little every night.' },
  { id:'oven', name:'Dutch oven', desc:'Hot meals. Food goes 10% further.' },
  { id:'spyglass', name:'Brass spyglass', desc:'Shows range to your target while hunting.', unlock:'long' },
  { id:'sharps', name:'Sharps breechloader', desc:'Reloads in half the time and shoots flatter.', unlock:'clean25' },
  { id:'tackle', name:'Fine tackle box', desc:'Stronger line. Better odds of a big fish.', unlock:'fish10' },
  { id:'chest', name:'Medicine chest', desc:'Start with 5 extra medicines. Doses never fail.', unlock:'hastings' },
  { id:'horseshoe', name:'Lucky horseshoe', desc:'Every gamble leans your way.', unlock:'gold' },
  { id:'barrel', name:'Oak water barrel', desc:'Carry 50 more gallons. It weighs 400 lb when full.', unlock:'gila' },
  { id:'bearcoat', name:'Grizzly coat', desc:'Cold and snow do half their harm.', unlock:'bear' },
];

/* ---------- deeds: how things unlock ---------- */
const DEEDS = [
  { id:'gold', name:'Seen the Elephant', desc:'Finish the Gold Rush Trail', t:p=>p.done.gold>0 },
  { id:'gila', name:'Desert Rat', desc:'Finish the Gila Trail', t:p=>p.done.gila>0 },
  { id:'hastings', name:'No Cutoffs', desc:'Finish the Hastings Cutoff', t:p=>p.done.hastings>0 },
  { id:'relief', name:'Forlorn Hope', desc:'Finish the Truckee Relief', t:p=>p.done.relief>0 },
  { id:'three', name:'Pathfinder', desc:'Finish three different trails', t:p=>Object.keys(p.done).length>=3 },
  { id:'allalive', name:'Every Last One', desc:'Finish any trail with nobody lost', t:p=>p.st.perfect>0 },
  { id:'rich', name:'Struck It Early', desc:'Arrive with $600 or more', t:p=>p.st.cash>=600 },
  { id:'clean10', name:'One Ball, One Meal', desc:'Make 10 clean kills', t:p=>p.st.clean>=10 },
  { id:'clean25', name:'Dead Shot', desc:'Make 25 clean kills', t:p=>p.st.clean>=25 },
  { id:'long', name:'Long Ranger', desc:'Clean kill at 130 yards or more', t:p=>p.st.long>=130 },
  { id:'match', name:'Turkey Shoot', desc:'Win a shooting match at a fort', t:p=>p.st.match>0 },
  { id:'bear', name:'Old Ephraim', desc:'Bring down a grizzly', t:p=>p.st.bear>0 },
  { id:'wolves', name:'Night Watch', desc:'Drive off wolves without losing an ox', t:p=>p.st.wolves>0 },
  { id:'fish10', name:'Wet Line', desc:'Land 10 fish', t:p=>p.st.fish>=10 },
];

/* ---------- goods. lb = weight each ---------- */
const GOODS = {
  food:{name:'Food',unit:'lb',price:.18,step:50,lb:1,note:'Flour, bacon, beans, coffee'},
  oxen:{name:'Oxen',unit:'head',price:28,step:1,lb:0,max:10,note:'Four pull well, six pull better. Ten at most'},
  fruit:{name:'Dried fruit',unit:'lb',price:.28,step:10,lb:1,note:'Apples and peaches. Keeps scurvy off'},
  ammo:{name:'Rifle balls',unit:'balls',price:.12,step:10,lb:.1,note:'With powder and caps'},
  meds:{name:'Medicine',unit:'doses',price:7,step:1,lb:2,max:8,note:'Laudanum, quinine, hope. No more than 8'},
  clothes:{name:'Warm clothes',unit:'sets',price:9,step:1,lb:8,note:'One set each before the mountains'},
  parts:{name:'Spare parts',unit:'sets',price:13,step:1,lb:60,note:'Wheels, axles, tongues'},
};
/* wagons. cap = lb it will carry, dead = lb the team feels beside a farm wagon, pull = how far each ox goes, mi = pace, river = crossing odds, wear = daily wear */
const WAGONS = [
  { id:'light', name:'Light wagon', price:45, cap:1750, dead:-200, pull:1.2, mi:1.03, river:.03, wear:1.45, desc:'Quick, and four oxen are plenty. It carries little and wears out sooner.' },
  { id:'farm', name:'Farm wagon', price:85, cap:2500, dead:0, pull:1, mi:1, river:0, wear:1, desc:'What most people took. Room for a season of food, if you leave the piano.' },
  { id:'big', name:'Freight wagon', price:170, cap:3400, dead:200, pull:.84, mi:.97, river:-.04, wear:.9, desc:'Holds half a store. Slower, wants six oxen or more, and handles badly in rivers. For parties with money.' },
];
const UPGRADES = [
  { id:'tires', name:'Iron tires', price:55, desc:'Wagon wears 40% slower' },
  { id:'cover', name:'Oiled canvas', price:40, desc:'Rain and rivers spoil less' },
  { id:'keg', name:'Water keg', price:35, desc:'Carry 40 more gallons, 330 lb when full' },
  { id:'springs', name:'Sprung seat', price:45, desc:'Riders keep more stamina' },
];

/* ---------- ailments: hp/st = daily loss, days = usual course ---------- */
const WATER = {
  clear:{name:'clear',rank:0,sick:.0004,look:'Clear running water'},
  muddy:{name:'muddy',rank:1,sick:.004,look:'Brown water, thick with silt'},
  alkali:{name:'alkaline',rank:2,sick:.006,look:'Bitter water with a white crust at the edge. Boiling will not help it'},
  foul:{name:'fouled',rank:3,sick:.045,look:'Fouled by the camps upstream. Do not drink it unboiled'},
};
/* chance of passing water on any day, and firewood (or sage, or buffalo chips) gathered per day. Boiling burns 1 a day. */
const LAND = {
  prairie:{wet:.97,fuel:1.2}, plains:{wet:.99,fuel:.55}, high:{wet:.85,fuel:.85}, mountain:{wet:.98,fuel:1.7}, basin:{wet:.97,fuel:.6},
  alkali:{wet:.12,fuel:0}, sonora:{wet:.72,fuel:.5}, sierra:{wet:.98,fuel:1.7}, valley:{wet:.95,fuel:1.5}, snow:{wet:1,fuel:1.6},
};
/* grass near a stop, by the kind of place. Forts and towns are grazed bare. */
const STOPGRASS = {fort:.4,town:.45,pueblo:.45,river:.75,springs:.95,marsh:.8,camp:.35,peak:.35,pass:.6,chimney:.55,dome:.6,spires:.6};
/* people who ask to join at forts and towns. deal: what they bring or want */
/* the two kinds of party */
const KINDS = {
  family:{name:'A family wagon', text:'You, your spouse, and three more, kin or hired.', good:'Steadier spirits, better nursing, and nobody quits.', bad:'Slower, with 300 lb of household goods. A death hits everyone hard.'},
  company:{name:'A company of men', open:'A company of friends', text:'You and four partners who agreed to split everything.', good:'Faster and lighter. More meat carried home, and night guard costs nothing.', bad:'Cooking and washing go badly at first. They quarrel, and may break up and divide the supplies.'},
};
/* share of women among strangers on the road, by year. The 1850 Fort Laramie count was near 2%, and missed many families. */
const WOMEN = {1846:.35,1847:.05,1849:.05};
const HOMES = ['a wife in Ohio','a wife and two children in Illinois','a wife and a new baby in Vermont','a wife in Missouri who was against it','a wife and a mortgage in Indiana'];
const JOINERS = [
  {deal:'pays',text:'Their company broke up in an argument over Sundays. They will pay for a place.'},
  {deal:'food',text:'Buried a partner last week. They have a full flour barrel and nobody to share it with.'},
  {deal:'ox',text:'Their wagon burned. One ox is left, and they are not leaving without it.'},
  {deal:'wage',text:'They know their trade, and will hire on for wages paid in advance.'},
  {deal:'none',text:'They have walked this far on other people\'s bread. They have nothing to offer but work.'},
  {deal:'none',text:'Just out of the fort hospital, and the train they came with is three weeks gone.'},
];
const LEAVERS = {
  low:['has had enough. There is a party going back to the States in the morning.','says it quietly, after supper: this was your dream, and never theirs.'],
  work:['has been offered steady work here, with a roof.','has met some cousins from home, whose wagon has room.','has heard of an easier road, and wants to try it.'],
};
/* guidebooks. err: chance an entry is wrong; far: the same for desert and Humboldt country. legs: only covers legs ending here. at: sold only at these stops.
   A guide with rosy:1 always errs on the cheerful side about dry stretches. */
const GUIDES = [
  { id:'ware', trail:'gold', name:'Ware\'s Emigrants\' Guide', price:4, err:.12, far:.5, desc:'The whole road. Written by a man who had not seen it yet' },
  { id:'clayton', trail:'gold', name:'Clayton\'s Guide', price:18, err:0, far:0, legs:['chimney','laramie','nplatte','irock','south','greenb','bridger','slc'], desc:'Every mile measured, but only from Fort Kearny to Salt Lake' },
  { id:'waybill', trail:'gold', name:'A handwritten waybill', price:12, err:0, far:0, at:['bridger','slc','hall'], legs:['rocks','wells','ford','sink','ragtown','meadows','carson','cpass','tpass','hang','johnson','sutter'], desc:'Copied from somebody who came back. Fort Hall to the diggings' },
  { id:'broadside', trail:'gila', name:'A printed broadside', price:4, err:.3, far:.5, desc:'The whole road on one sheet. Printed in a hurry' },
  { id:'survey', trail:'gila', name:'An Army survey report', price:22, err:0, far:0, desc:'The whole road, by officers who measured it' },
  { id:'hastings', trail:'hastings', name:'Hastings\' own guide', price:3, err:.6, far:1, rosy:1, desc:'The author recommends his cutoff warmly' },
  { id:'trapper', trail:'hastings', name:'A trapper\'s map', price:25, err:0, far:0, desc:'The whole road, drawn on a hide. He advises against it' },
];
const AILS = {
  cholera:{name:'cholera',hp:19,st:18,days:4}, dysentery:{name:'dysentery',hp:9,st:10,days:7},
  fever:{name:'mountain fever',hp:8,st:10,days:7}, measles:{name:'measles',hp:6,st:8,days:9},
  arm:{name:'a broken arm',hp:1,st:4,days:22}, snake:{name:'snakebite',hp:11,st:12,days:4},
  scurvy:{name:'scurvy',hp:4,st:8,days:12}, heat:{name:'heatstroke',hp:8,st:14,days:3},
  frost:{name:'frostbite',hp:6,st:8,days:8}, wound:{name:'a bad wound',hp:5,st:8,days:10},
};

/* ---------- species. H,L,D in yards: shoulder height, body length, depth ---------- */
const SPECIES = {
  bison:{name:'Bison',H:1.85,L:2.5,D:1.15,neck:.5,head:.62,leg:.2,coat:'#5a3a22',dark:'#2a1a12',belly:'#3c2616',hump:.32,horn:'bison',mane:1,meat:420,hide:9,wary:.6,speed:11,herd:[3,6]},
  deer:{name:'Mule deer',H:1.08,L:1.35,D:.54,neck:.44,head:.33,leg:.085,coat:'#a3774a',dark:'#5e4127',belly:'#dcc6a2',rump:'#efe3cb',horn:'deer',meat:85,hide:3,wary:.75,speed:14,herd:[2,4]},
  elk:{name:'Elk',H:1.6,L:2,D:.78,neck:.62,head:.46,leg:.12,coat:'#a77f52',dark:'#4a3020',belly:'#73522f',rump:'#e8d4ac',horn:'elk',mane:.6,meat:230,hide:5,wary:.65,speed:13,herd:[2,4]},
  antelope:{name:'Pronghorn',H:.98,L:1.2,D:.5,neck:.36,head:.32,leg:.07,coat:'#c88a4b',dark:'#4f3521',belly:'#f6ead4',rump:'#fff6e6',horn:'prong',bands:1,meat:50,hide:2,wary:.95,speed:19,herd:[3,6]},
  bighorn:{name:'Bighorn',H:1.02,L:1.4,D:.56,neck:.4,head:.34,leg:.1,coat:'#8f7253',dark:'#57432f',belly:'#cdbb9c',rump:'#efe6d2',horn:'ram',meat:90,hide:4,wary:.8,speed:12,herd:[2,4]},
  rabbit:{name:'Jackrabbit',H:.34,L:.5,D:.24,neck:.1,head:.17,leg:.04,coat:'#a18a68',dark:'#5a4a36',belly:'#e0d3ba',horn:'ears',meat:4,hide:0,wary:.55,speed:13,herd:[2,4]},
  grizzly:{name:'Grizzly',H:1.25,L:1.9,D:.85,neck:.35,head:.5,leg:.21,coat:'#7a5230',dark:'#3e2817',belly:'#573820',hump:.16,horn:'bear',meat:180,hide:22,wary:.75,speed:12,herd:[1,1],danger:1},
  wolf:{name:'Wolf',H:.85,L:1.05,D:.36,neck:.32,head:.34,leg:.075,coat:'#7d7a78',dark:'#3a3838',belly:'#b9b3aa',horn:'wolf',meat:0,hide:2,wary:.2,speed:9,herd:[5,5]},
};

const FISH = {
  catfish:{name:'Channel catfish',lb:[2,18],pull:.55,color:'#59606a',belly:'#c9c4ae'},
  sunfish:{name:'Sunfish',lb:[.3,1.5],pull:.2,color:'#c58a2e',belly:'#f0b545'},
  pike:{name:'Walleye',lb:[1.5,9],pull:.5,color:'#7b7a3c',belly:'#dfd5a0'},
  cutthroat:{name:'Cutthroat trout',lb:[1,7],pull:.6,color:'#a07a3c',belly:'#ecc48a'},
  whitefish:{name:'Mountain whitefish',lb:[.8,3.5],pull:.35,color:'#8c9596',belly:'#e4e6de'},
  lahontan:{name:'Lahontan cutthroat',lb:[4,38],pull:.85,color:'#8b5b3f',belly:'#e8a47a'},
  chub:{name:'Tui chub',lb:[.3,2],pull:.2,color:'#7d7a50',belly:'#cfc792'},
  salmon:{name:'Chinook salmon',lb:[9,42],pull:.9,color:'#6f7f8d',belly:'#e8ebe6'},
  sturgeon:{name:'White sturgeon',lb:[30,140],pull:1,color:'#6e6a62',belly:'#d6d1c3'},
};

/* ---------- country. speed = travel factor; colors feed the scene ---------- */
const BIOMES = {
  prairie:{name:'tallgrass prairie',speed:1,grass:1,temp:[66,16],game:['deer','rabbit','antelope'],fish:['catfish','sunfish'],
    sky:['#5fb7d6','#f3e3b4'],far:'#8db6a0',mid:'#8fae52',near:'#6f9138',ground:'#567a2c',path:'#a5834f',flora:'grass'},
  plains:{name:'Platte River plains',speed:1.05,grass:.9,temp:[68,18],game:['bison','antelope','bison','deer'],fish:['catfish','pike','sunfish'],
    sky:['#58aed4','#f8dfa2'],far:'#a9b58c',mid:'#c3b25d',near:'#a99a45',ground:'#8b7f38',path:'#c39c63',flora:'grass'},
  high:{name:'high sagebrush',speed:.95,grass:.7,temp:[58,20],game:['antelope','elk','bighorn','rabbit','grizzly'],fish:['cutthroat','whitefish'],
    sky:['#4f9fcb','#f5d3a4'],far:'#8a8fb0',mid:'#a79a78',near:'#93895c',ground:'#7f7750',path:'#c4a478',flora:'sage'},
  mountain:{name:'mountain country',speed:.7,grass:.8,temp:[52,20],game:['elk','deer','bighorn','grizzly'],fish:['cutthroat','whitefish'],
    sky:['#4a93c4','#f2cfb0'],far:'#7c86ad',mid:'#5d7f73',near:'#4c6b45',ground:'#5b6d3c',path:'#a98a61',flora:'pine'},
  basin:{name:'Humboldt valley',speed:.95,grass:.58,temp:[70,18],game:['rabbit','antelope','deer','rabbit'],fish:['chub','lahontan'],
    sky:['#69b2c9','#f6d9a0'],far:'#b096a5',mid:'#c4a672',near:'#b09a5e',ground:'#a58a54',path:'#d9bd86',flora:'sage'},
  alkali:{name:'alkali desert',speed:.85,grass:0,temp:[84,14],game:['rabbit'],fish:[],
    sky:['#8cc3cc','#ffe2b0'],far:'#c9a9a4',mid:'#e2cba0',near:'#ead9b8',ground:'#e0cda6',path:'#f3e6cb',flora:'bones'},
  sonora:{name:'Sonoran desert',speed:.9,grass:.35,temp:[82,16],game:['deer','rabbit','antelope','bighorn'],fish:['catfish','chub'],
    sky:['#4fa7c8','#ffc98a'],far:'#a8718a',mid:'#cd8455',near:'#bd7a43',ground:'#b36f3c',path:'#e0a468',flora:'cactus'},
  sierra:{name:'Sierra Nevada',speed:.55,grass:.6,temp:[50,22],game:['deer','grizzly','deer','bighorn'],fish:['cutthroat','lahontan'],
    sky:['#3f8cc4','#f9d9bd'],far:'#8e9cc4',mid:'#4f7a78',near:'#3b5f4b',ground:'#54653f',path:'#b2946b',flora:'pine'},
  valley:{name:'California valley',speed:1.1,grass:1,temp:[70,12],game:['elk','deer','antelope','grizzly'],fish:['salmon','sturgeon','cutthroat'],
    sky:['#3fa7c9','#ffc79a'],far:'#8f8fc0',mid:'#d3b155',near:'#c79c3a',ground:'#8e9a35',path:'#d9b578',flora:'poppy'},
  snow:{name:'deep Sierra snow',speed:.5,grass:0,temp:[26,8],game:['deer','rabbit'],fish:[],
    sky:['#8fb3cc','#e9e4e6'],far:'#a5b4cf',mid:'#6f8d9b',near:'#dfe8ee',ground:'#eef4f7',path:'#d4e0e8',flora:'snowpine'},
};

/* ---------- trails. next: routes out of a stop ---------- */
const TRAILS = [
 { id:'gold', name:'The Gold Rush Trail', year:1849, start:'indep', miles:'about 1,960 miles', tough:1, mult:1, snow:[10,28],
   dates:[[4,8,'Early April','Ahead of the crowds and the cholera, but the grass is thin'],[4,29,'Late April','What the guidebooks advise'],[5,27,'Late May','Good grass, and the Sierra snow close behind you']],
   blurb:'Gold at Sutter\'s Mill, and half the country on the road. The whole way, from the Missouri to the Sacramento.',
   nodes:{
    indep:{name:'Independence, Missouri',art:'town',shop:1,text:'Every blacksmith in town is working by lantern. Mules scream, preachers preach, and a man on a barrel sells maps of places he has never been.',
      next:[{to:'kansas',miles:100,biome:'prairie'}]},
    kansas:{name:'Kansas River crossing',wq:'muddy',art:'river',river:{ft:4.5,w:220,ferry:5},text:'The first real river. A Potawatomi family runs the ferry here, and runs it well.',
      next:[{to:'kearny',miles:220,biome:'prairie'}]},
    kearny:{name:'Fort Kearny',wq:'muddy',art:'fort',shop:1.25,match:1,text:'Sod walls and a flagpole. A clerk is tallying wagons, and stopped being surprised at four thousand.',
      next:[{to:'chimney',miles:250,biome:'plains',cholera:1}]},
    chimney:{name:'Chimney Rock',wq:'muddy',art:'chimney',text:'You have watched it for three days and now you stand beneath it. Hundreds of names are cut in the soft stone, some of them fresh, some of them on graves nearby.',
      next:[{to:'laramie',miles:80,biome:'plains',cholera:1}]},
    laramie:{name:'Fort Laramie',art:'fort',shop:1.5,match:1,trade:'Lakota',text:'Whitewashed adobe above the river. Lakota and Cheyenne lodges stand outside the walls, and the trading is brisk in four languages.',
      next:[{to:'nplatte',miles:125,biome:'high'}]},
    nplatte:{name:'North Platte crossing',wq:'muddy',art:'river',river:{ft:5.6,w:300,ferry:4,line:[1,5],swift:1},text:'Deep, fast, and cold as a key. Wagons are drawn up along the bank as far as you can see, and there are fresh graves on the rise behind them.',
      next:[{to:'irock',miles:50,biome:'high'}]},
    irock:{name:'Independence Rock',art:'dome',text:'A granite turtle on the Sweetwater. Reach it by the Fourth of July, they say, and you will beat the snow.',
      next:[{to:'south',miles:100,biome:'high'}]},
    south:{name:'South Pass',art:'pass',text:'You expected a gate in the mountains. It is a meadow. Only the water tells you: from here it runs to the Pacific.',
      next:[{to:'greena',miles:75,biome:'high',label:'Sublette Cutoff',note:'Shorter by days, and dry',dry:45},
            {to:'greenb',miles:60,biome:'high',label:'Fort Bridger road',note:'Longer, watered, with a trading post'}]},
    greena:{name:'Green River, upper crossing',art:'river',river:{ft:5.2,w:240,ferry:7,line:[1,3],swift:1},text:'After the dry stretch the oxen smell it from miles off. It is green, and quick, and very sure of itself. Names are cut in the bluff.',
      next:[{to:'hall',miles:140,biome:'high'}]},
    greenb:{name:'Green River, lower crossing',art:'river',river:{ft:5,w:300,ferry:6,line:[1,4],swift:1},text:'Cottonwoods, and a rope across the current. The ferryman was a trapper once. He says the river pays better than beaver.',
      next:[{to:'bridger',miles:55,biome:'high'}]},
    bridger:{name:'Fort Bridger',art:'fort',shop:1.7,trade:'Shoshone',text:'Two log houses and a pen. Jim Bridger will sell you a rope and talk you out of buying it in the same breath.',
      next:[{to:'hall',miles:235,biome:'mountain',label:'Bear River to Fort Hall',note:'Good grass and fishing'},
            {to:'slc',miles:110,biome:'mountain',label:'Salt Lake City',note:'Steep canyons, then fresh vegetables'}]},
    slc:{name:'Salt Lake City',art:'town',shop:1.35,text:'Two years old and already laid out square. The Saints trade garden peas and fresh bread for eastern goods, at eastern prices.',
      next:[{to:'rocks',miles:180,biome:'high'}]},
    hall:{name:'Fort Hall',art:'fort',shop:1.7,trade:'Shoshone',match:1,text:'The Hudson\'s Bay flag, for now. The Oregon road goes right. Yours goes left, and there are no more forts on it.',
      next:[{to:'rocks',miles:115,biome:'high'}]},
    rocks:{name:'City of Rocks',art:'spires',text:'Granite steeples and streets with no one in them. Emigrants have written their names in axle grease: HO FOR CALIFORNIA.',
      next:[{to:'wells',miles:100,biome:'high'}]},
    wells:{name:'Humboldt Wells',art:'springs',trade:'Western Shoshone',text:'Deep round springs in a green meadow. This is the head of the Humboldt, which will be your road, your water and your curse for three hundred miles.',
      next:[{to:'ford',miles:110,biome:'basin',src:'muddy'}]},
    ford:{name:'Gravelly Ford',wq:'muddy',art:'river',river:{ft:2.6,w:90},text:'The best crossing on the Humboldt. The water already tastes of the ground it runs through.',
      next:[{to:'sink',miles:220,biome:'basin'}]},
    sink:{name:'Humboldt Sink',wq:'alkali',art:'marsh',trade:'Northern Paiute',text:'The river simply stops. It spreads into a stinking marsh and goes into the ground. Ahead there are forty miles without water or grass. Cut hay here and fill every vessel.',
      next:[{to:'ragtown',miles:40,biome:'alkali',label:'Carson route',note:'Forty Mile Desert, then a longer mountain road',dry:40,sure:1},
            {to:'meadows',miles:46,biome:'alkali',label:'Truckee route',note:'Forty Mile Desert, then a cruel, short pass',dry:46,sure:1}]},
    ragtown:{name:'Ragtown',art:'springs',shop:3,text:'You smell the Carson River before you see it, and the oxen smell it first. Torn wagon covers and washing hang everywhere. A man sells flour for what he likes.',
      next:[{to:'carson',miles:80,biome:'basin',src:'clear'}]},
    carson:{name:'Mormon Station',art:'fort',shop:2.6,trade:'Washoe',text:'A roofless cabin at the foot of the Sierra. The mountains go straight up behind it like a shut door.',
      next:[{to:'cpass',miles:55,biome:'sierra',snow:1}]},
    cpass:{name:'Carson Pass',art:'peak',haul:1,text:'Nine thousand feet. The road goes up over bare granite and the oxen go up on their knees.',
      next:[{to:'hang',miles:60,biome:'sierra'}]},
    hang:{name:'Hangtown',art:'camp',shop:3,match:1,text:'The diggings at last. The creek is full of men standing in cold water. Eggs are a dollar each. Nobody will say how it got its name.',
      next:[{to:'sutter',miles:45,biome:'valley'}]},
    meadows:{name:'Truckee Meadows',art:'springs',trade:'Washoe',text:'Cold clear water and grass to an ox\'s belly. Rest here if you dare to spend the days.',
      next:[{to:'tpass',miles:52,biome:'sierra',snow:1}]},
    tpass:{name:'Truckee Pass',art:'peak',haul:1,text:'By the lake stand three burned cabins and some stumps, cut twelve feet high where the snow lay. No one in the train talks much.',
      next:[{to:'johnson',miles:75,biome:'sierra'}]},
    johnson:{name:'Johnson\'s Ranch',art:'town',shop:1.8,text:'The first roof in California. Fresh beef, warm bread, and oak trees standing about in gold grass as if nothing had ever been difficult.',
      next:[{to:'sutter',miles:40,biome:'valley'}]},
    sutter:{name:'Sutter\'s Fort',art:'fort',end:1,text:'White walls, a flag, and the Sacramento River shining beyond. You are in California.'},
   }},
 { id:'gila', name:'The Gila Trail', year:1849, start:'santafe', miles:'about 1,070 miles', tough:2, mult:1.2, unlock:'gold',
   dates:[[2,12,'February','Cool in the desert, cold in the high country'],[4,20,'April','Balanced, and getting warmer'],[6,25,'Late June','No one advises this']],
   blurb:'The southern road out of Santa Fe. No snow and no winter, only thirst.',
   nodes:{
    santafe:{name:'Santa Fe',art:'pueblo',shop:1.1,match:1,text:'Low brown walls, chile strings, and church bells. American soldiers drink beside traders who have worked this road for thirty years.',
      next:[{to:'socorro',miles:140,biome:'high'}]},
    socorro:{name:'Rio Grande crossing',wq:'muddy',art:'river',river:{ft:3.6,w:180,ferry:6},shop:1.4,text:'Brown water over quicksand. Keep moving, a farmer tells you, because the river likes a wagon that stops to think.',
      next:[{to:'bernard',miles:255,biome:'sonora'}]},
    bernard:{name:'San Bernardino Ranch',art:'pueblo',trade:'Apache',text:'An empty rancho gone to ruin, with springs still running. Wild bulls graze in the courtyard. An Apache party is watching from the ridge, in no hurry at all.',
      next:[{to:'tucson',miles:155,biome:'sonora'}]},
    tucson:{name:'Tucson',art:'pueblo',shop:1.6,match:1,text:'A walled Sonoran town with peach trees and a bored garrison. Everyone here has opinions about the next desert.',
      next:[{to:'pima',miles:90,biome:'sonora',dry:70}]},
    pima:{name:'Pima Villages',art:'pueblo',shop:.9,trade:'Akimel O\'odham',text:'Miles of irrigated wheat, melons and cotton. The Akimel O\'odham have fed half the trains on this road, and they drive a fair bargain.',
      next:[{to:'yuma',miles:175,biome:'sonora',label:'Follow the Gila bend',note:'Long, hot, and always near water'},
            {to:'yuma',miles:140,biome:'sonora',label:'Cut across the bend',note:'Shorter, and dry',dry:60}]},
    yuma:{name:'Yuma Crossing',wq:'muddy',art:'river',river:{ft:8,w:400,ferry:12},trade:'Quechan',text:'The Colorado, wide and red. The Quechan hold the crossing, and have held it longer than anyone can count.',
      next:[{to:'vallecito',miles:110,biome:'alkali',dry:90}]},
    vallecito:{name:'Vallecito Spring',art:'springs',text:'Green grass in a bowl of stone. The spring smells of sulfur, and nobody has ever tasted anything better.',
      next:[{to:'warner',miles:50,biome:'sonora'}]},
    warner:{name:'Warner\'s Ranch',art:'town',shop:2,match:1,text:'Beef at three cents a pound and a hot spring to sit in. The desert is behind you.',
      next:[{to:'la',miles:105,biome:'valley'}]},
    la:{name:'Pueblo de Los Angeles',art:'pueblo',end:1,text:'Vineyards, a plaza, and a guitar somewhere behind a wall. You are in California.'},
   }},
 { id:'hastings', name:'The Hastings Cutoff', year:1846, start:'bridger', miles:'about 810 miles', tough:3, mult:1.6, unlock:'gila', snow:[10,20],
   dates:[[7,31,'July 31','The day the Donner and Reed families turned off']],
   blurb:'"A nigher route," wrote Mr. Hastings, who had not driven a wagon on it. Eighty-seven people believed him. Do better.',
   nodes:{
    bridger:{name:'Fort Bridger',art:'fort',shop:1.5,trade:'Shoshone',text:'The letter from Mr. Hastings promises a smooth road and saves four hundred miles. An old trapper reads it over your shoulder and shakes his head.',
      next:[{to:'wasatch',miles:75,biome:'mountain'}]},
    wasatch:{name:'Wasatch canyons',art:'peak',haul:1,text:'There is no road. There are willows, boulders and thirty-six miles of brush, and someone has to cut a way through.',
      next:[{to:'salt',miles:50,biome:'mountain'}]},
    salt:{name:'Great Salt Lake',art:'marsh',text:'You float in it like a cork, and laugh for the first time in weeks. To the west the ground is white to the edge of the sky.',
      next:[{to:'wells20',miles:40,biome:'high'}]},
    wells20:{name:'Twenty Wells',art:'springs',text:'Sweet water in deep round holes. A torn note is pinned to a board: "two days, two nights, hard driving, cross desert, reach water." It is wrong.',
      next:[{to:'pilot',miles:82,biome:'alkali',dry:82}]},
    pilot:{name:'Pilot Peak Springs',art:'springs',text:'Water, at the very foot of the mountain. You drink until it hurts.',
      next:[{to:'ruby',miles:120,biome:'basin',label:'Around the Ruby Mountains',note:'The way Hastings went'},
            {to:'ruby',miles:78,biome:'mountain',label:'Over the Ruby Mountains',note:'Unproven. Steep, and maybe much quicker'}]},
    ruby:{name:'Humboldt junction',art:'river',river:{ft:2.4,w:70},trade:'Western Shoshone',text:'You meet the old road again. The wagons that did not take the short cut passed here weeks ago.',
      next:[{to:'sink',miles:220,biome:'basin'}]},
    sink:{name:'Humboldt Sink',wq:'alkali',art:'marsh',trade:'Northern Paiute',text:'The river gives up. You cannot. There are frost flowers on the mud at dawn.',
      next:[{to:'meadows',miles:46,biome:'alkali',dry:46}]},
    meadows:{name:'Truckee Meadows',art:'springs',shop:2.4,trade:'Washoe',text:'Mr. Stanton has come back over the mountains with mules and flour, when he could have stayed. Clouds are stacking up on the summit.',
      next:[{to:'tpass',miles:52,biome:'sierra',snow:1}]},
    tpass:{name:'Truckee Pass',art:'peak',haul:1,text:'A wall of granite above a still lake. The sky is the color of a rifle barrel.',
      next:[{to:'johnson',miles:75,biome:'sierra'}]},
    johnson:{name:'Johnson\'s Ranch',art:'town',shop:1.8,text:'A cabin, a corral, a light in the window. You had stopped believing in it.',
      next:[{to:'sutter',miles:40,biome:'valley'}]},
    sutter:{name:'Sutter\'s Fort',art:'fort',end:1,text:'You came by the worst road anyone ever recommended, and you came through.'},
   }},
 { id:'relief', name:'The Truckee Relief', year:1847, start:'johnson', miles:'200 miles on foot', tough:4, mult:1.6, unlock:'hastings', foot:1,
   dates:[[2,4,'February 4','Seven people have staggered out of the mountains with news']],
   blurb:'Families are starving in cabins under the snow at Truckee Lake. No wagon can go. Walk in, and bring them out.',
   nodes:{
    johnson:{name:'Johnson\'s Ranch',art:'town',shop:1.3,text:'They crawled out of the snow with their feet in rags. There are more than sixty people still up there. You pack flour and dried beef on your own backs.',
      next:[{to:'mule',miles:40,biome:'valley'}]},
    mule:{name:'Mule Springs',art:'camp',text:'The last bare ground. From here the snow only gets deeper. You hang a cache of food in a tree for the way home.',
      next:[{to:'bear',miles:25,biome:'snow'}]},
    bear:{name:'Bear Valley',art:'pines',text:'Ten feet of snow. You walk in one another\'s tracks and sleep on platforms of green logs.',
      next:[{to:'lake',miles:35,biome:'snow'}]},
    lake:{name:'Truckee Lake',art:'cabins',rescue:1,text:'You see no cabins, only snow. You shout. A woman climbs out of a hole in the white and says, "Are you men from California, or do you come from heaven?"',
      next:[{to:'bear2',miles:35,biome:'snow'}]},
    bear2:{name:'Bear Valley',art:'pines',text:'The children walk in the big tracks, one step at a time. Someone is counting them, over and over.',
      next:[{to:'mule2',miles:25,biome:'snow'}]},
    mule2:{name:'Mule Springs',art:'camp',cache:1,text:'Your cache is still in the tree. There is mud underfoot. Nobody has ever been so glad to see mud.',
      next:[{to:'end',miles:40,biome:'valley'}]},
    end:{name:'Johnson\'s Ranch',art:'town',end:1,text:'Smoke from the chimney, and people running out to meet you.'},
   }},
];
