// ================= Dockside Tycoon =================
const VERSION='1.8.0';
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(n){if(!isFinite(n))return '∞';if(n<0)return '-'+fmt(-n);if(n<1000)return n<10&&n%1?n.toFixed(1):Math.floor(n).toString();let i=0;while(n>=1000&&i<SUF.length-1){n/=1000;i++}return (n<10?n.toFixed(2):n<100?n.toFixed(1):Math.floor(n))+SUF[i]}
const $$=n=>'$'+fmt(n);
function dur(s){s=Math.max(0,Math.round(s));if(s<60)return s+'s';if(s<3600)return Math.floor(s/60)+'m '+(s%60?s%60+'s':'');const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h+'h'+(m?' '+m+'m':'')}

// ---------- icons (inline SVG, stroke = currentColor) ----------
const ICO={
 crane:'<path d="M4 21V9h3v12M4 9l8-5h8v4H7M14 4v4M18 8v5"/><path d="M17 13h2v3h-2z"/>',
 up:'<path d="M12 4l7 8h-4v8H9v-8H5z"/>',
 ship:'<path d="M3 15l2 5h14l2-5zM6 15V9h12v6M9 9V6h6v3"/>',
 box:'<path d="M3 7h18v11H3zM7 7v11M11 7v11M15 7v11M19 7v11"/>',
 truck:'<path d="M2 7h11v9H2zM13 10h5l3 3v3h-8z"/><circle cx="6" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/>',
 train:'<path d="M6 3h12v12H6zM6 9h12M9 19l-2 2M15 19l2 2"/><circle cx="9" cy="12" r=".8"/><circle cx="15" cy="12" r=".8"/><path d="M8 15h8l-1 4H9z"/>',
 tractor:'<path d="M3 9h9v7H3zM12 12h6v4h-6z"/><circle cx="6" cy="17" r="1.8"/><circle cx="16" cy="17" r="1.8"/>',
 yard:'<path d="M3 4h8v7H3zM13 4h8v7h-8zM3 13h8v7H3zM13 13h8v7h-8z"/>',
 gate:'<path d="M3 20V6l3-2v16M21 20V10M6 8h15"/>',
 coin:'<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.2 0-2.2-.6-2.6-1.6M12 6.5v11"/>',
 gem:'<path d="M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l3 16 3-16"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 anchor:'<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 11h8M5 14a7 7 0 0014 0"/>',
 shop:'<path d="M4 8h16l-1 12H5zM8 8a4 4 0 018 0"/>',
 play:'<path d="M7 4l13 8-13 8z"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 tug:'<path d="M3 15l2 4h12l4-4zM7 15v-4h7v4M10 11V7h3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
 man:'<circle cx="12" cy="7" r="3"/><path d="M5 21v-3a5 5 0 015-5h4a5 5 0 015 5v3"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 gift:'<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>',
 check:'<path d="M5 12l5 5 9-10"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
 home:'<path d="M3 11l9-7 9 7M5 10v10h14V10"/>',
 snd:'<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 010 6"/>',
};
const svg=(k,sw=2.2)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICO[k]||''}</svg>`;

// ---------- port tiers ----------
const TIERS=[
 {n:'Fishing Harbour',need:0,fee:0,v:8,ship:'Coaster',boxes:8,len:150,wid:34,berths:2,spawn:9},
 {n:'Coastal Port',need:2.5e3,fee:1.5e3,v:24,ship:'Feeder',boxes:14,len:180,wid:40,berths:2,spawn:9},
 {n:'Container Terminal',need:2.5e5,fee:1.5e5,v:110,ship:'Panamax',boxes:24,len:215,wid:46,berths:3,spawn:8},
 {n:'Global Hub',need:2.5e7,fee:1.5e7,v:700,ship:'Neo-Panamax',boxes:36,len:245,wid:52,berths:4,spawn:8},
 {n:'Megaport',need:3e9,fee:2e9,v:5000,ship:'Mega Box',boxes:52,len:262,wid:58,berths:5,spawn:7},
];
// ---------- upgrades ----------
// kind: 'lvl' scales with cost*g^lvl, 'list' has fixed costs per step
const UPG=[
 {id:'crane',tab:'quay',ic:'crane',n:'Crane motors',d:'Cranes lift containers faster',base:12,g:1.155,max:200},
 {id:'cranes',tab:'quay',ic:'crane',n:'Extra crane',d:'More cranes working each berth',list:[0,2200,1.6e5],max:3,start:1},
 {id:'berth',tab:'quay',ic:'anchor',n:'New berth',d:'Room for another ship at the quay',list:[0,900,6e4,9e6,2.5e9],max:5,start:1},
 {id:'tug',tab:'quay',ic:'tug',n:'Tugboats',d:'Ships dock and leave faster',base:3000,g:1.9,max:10,tier:1},
 {id:'tractors',tab:'yard',ic:'tractor',n:'Yard tractors',d:'More tractors moving boxes to the yard',base:20,g:1.27,max:60,start:1},
 {id:'tspd',tab:'yard',ic:'bolt',n:'Tractor engines',d:'Tractors drive faster',base:35,g:1.17,max:150},
 {id:'yard',tab:'yard',ic:'yard',n:'Yard block',d:'Space to store more containers',base:250,g:3.4,max:8,start:1},
 {id:'haul',tab:'land',ic:'truck',n:'Haulier deals',d:'Trucks come to collect more often',base:15,g:1.155,max:200},
 {id:'gate',tab:'land',ic:'gate',n:'Gate lane',d:'More trucks through the gate at once',list:[0,650,4.5e4,6e6],max:4,start:1},
 {id:'rail',tab:'land',ic:'train',n:'Rail terminal',d:'Freight trains carry boxes away (+25% value)',list:[1.5e5],max:1,start:0,tier:2},
 {id:'tcap',tab:'land',ic:'train',n:'Longer trains',d:'Each train carries more boxes',base:1.2e5,g:1.24,max:10,req:'rail'},
 {id:'tfreq',tab:'land',ic:'clock',n:'Train timetable',d:'Trains arrive more often',base:2e5,g:1.26,max:60,req:'rail'},
 {id:'customs',tab:'biz',ic:'shield',n:'Customs office',d:'Each box is worth 15% more',base:400,g:1.42,max:100},
 {id:'master',tab:'biz',ic:'man',n:'Harbour master',d:'Calls waiting ships to free berths for you',list:[700],max:1,start:0},
 {id:'offline',tab:'biz',ic:'clock',n:'Night shift',d:'Earn for longer while you are away',base:1500,g:3.5,max:10},
];
const UPGM={};UPG.forEach(u=>UPGM[u.id]=u);

// ---------- state ----------
const SAVE_KEY='dockside-tycoon-v1';
function fresh(){const L={};UPG.forEach(u=>L[u.id]=u.start||0);return{
  ops:{staff:0,warehouse:0,solar:0,client:0,condition:100,weather:0,clock:0,shift:0,remote:0,research:0,safety:0,dispatch:0},v:1,money:25,gems:20,life:0,tier:0,L,t0:Date.now(),last:Date.now(),
  st:{boxes:0,ships:0,trucks:0,trains:0,taps:0,golden:0},
  boost:0,pass:false,starter:false,tx:[],
  ctr:[],ctrDone:0,awards:[],policy:'balanced',day:{d:'',streak:0},tut:0,adGems:{d:'',n:0},
  set:{sfx:true,mus:true,vib:true,hq:true},seen:{}}}
let S=fresh();
function load(){try{const r=localStorage.getItem(SAVE_KEY);if(r){const o=JSON.parse(r);S=Object.assign(fresh(),o);S.ops=Object.assign(fresh().ops,o.ops||{});S.L=Object.assign(fresh().L,o.L||{});S.st=Object.assign(fresh().st,o.st||{});S.set=Object.assign(fresh().set,o.set||{})}}catch(e){console.warn('load',e)}}
function save(){S.last=Date.now();if(typeof slots!=='undefined'&&slots.length)S.yardN=yardCount();try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
const lv=id=>S.L[id]||0;
function upCost(u,l=lv(u.id)){if(u.list)return u.list[l]??Infinity;return Math.ceil(u.base*Math.pow(u.g,l-(u.start||0)))}
function upMax(u){if(u.id==='berth')return Math.min(u.max,TIERS[S.tier].berths);return u.max}
function upLocked(u){if(u.tier&&S.tier<u.tier)return 'Unlocks at '+TIERS[u.tier].n;if(u.req&&lv(u.req)<1)return 'Needs '+UPGM[u.req].n;return ''}

// ---------- the numbers behind the port ----------
const T=()=>TIERS[S.tier];
const nBerths=()=>lv('berth'),nCranes=()=>lv('cranes'),nTractors=()=>lv('tractors'),nLanes=()=>lv('gate');
const craneCycle=()=>5.2/opsSpeed()/(1+.11*lv('crane'))/(S.starter?1.25:1);       // seconds per box per crane
const tractorSpeed=()=>90*(1+.08*lv('tspd'))*policy().speed*opsSpeed();                              // world units per second
const truckGap=()=>6/(1+.11*lv('haul'))/policy().speed/opsSpeed();                                 // seconds between trucks per lane
const yardCap=()=>lv('yard')*40;
// how many trucks each gate lane can have inside the port, and how fast they drive (both grow with Haulier deals)
const truckOnSite=()=>Math.min(20,6+Math.floor(lv('haul')/6)),truckSpd=()=>130*Math.min(1.6,1+lv('haul')*.005);
const trainCap=()=>Math.min(36,8+3*lv('tcap')),trainGap=()=>70/(1+.09*lv('tfreq'));
const dockTime=()=>14/(1+.35*lv('tug'));
const POLICIES={balanced:{name:'Balanced operations',value:1,speed:1},express:{name:'Express logistics',value:.9,speed:1.25},premium:{name:'Premium cargo',value:1.25,speed:.85}};
const policy=()=>POLICIES[S.policy]||POLICIES.balanced;
const boxValue=()=>funMul()*anchorMul()*colMul()*opsValue()*policy().value*T().v*(1+.15*lv('customs'))*(S.pass?2:1)*(S.boost>0?2:1)*evMul();
const offlineHours=()=>2+lv('offline');
let EV=null;const evMul=()=>EV&&EV.k==='rush'?1.5:1;
// steady-state rates in boxes per second, used for the flow bar, offline earnings and the income readout
function rates(){const t=T(),cr=1/craneCycle(),per=nCranes()*cr,unload=t.boxes/per,util=unload/(unload+dockTime()+2);
  const quay=nBerths()*per*util;
  const trip=2*380/tractorSpeed()+3.2,tractor=nTractors()/trip;
  const truck=Math.min(nLanes()/truckGap(),nLanes()*truckOnSite()/(18*130/truckSpd())),train=lv('rail')?trainCap()/Math.max(trainGap(),45+trainCap()*.45):0;
  const exit=truck+train;const flow=Math.min(quay,tractor,exit);
  const bn=flow===quay?'quay':flow===tractor?'yard':'land';
  return{quay,tractor,truck,train,exit,flow,bn,share:train/(exit||1)}}
function incomeRate(){const r=rates();return r.flow*boxValue()*(1+.25*r.share)}

const CLIENTS=[['Local freight',1,1],['Oceanic Express',1.15,.95],['Polar refrigerated',1.35,.82],['Industrial heavy cargo',1.55,.72]];
const WEATHER=['Clear','Fog','Storm'];
function opsSpeed(){const o=S.ops;return (1+.08*o.staff)*(1+.04*o.dispatch)*(.65+.35*o.condition/100)*[1,.9,.72][o.weather]*CLIENTS[o.client][2]}
function opsValue(){return CLIENTS[S.ops.client][1]*(1+.12*S.ops.warehouse)*(1+.05*S.ops.research)}
function opsStep(dt){const o=S.ops;o.clock+=dt;o.shift+=dt;if(o.shift>=60){o.shift-=60;o.condition=Math.max(50,o.condition-((1+o.staff*.1)/(1+.3*o.safety)));const cost=T().v*o.staff*2;S.money=Math.max(0,S.money-cost);const revenue=T().v*(o.remote*12+o.solar*2);S.money+=revenue;S.life+=revenue;}if(o.clock>=180){o.clock-=180;o.weather=Math.random()<.6?0:Math.random()<.7?1:2;}}
const OPS_UP={staff:['Hire worker',10,40,1.8],warehouse:['Expand warehouse',5,250,2.5],solar:['Install solar array',5,150,2],remote:['Acquire regional terminal',3,2500,5],research:['Cargo research',5,350,2.2],safety:['Preventive maintenance',5,180,2],dispatch:['Dispatch automation',5,300,2.2]};
function opsCost(k){const a=OPS_UP[k];return Math.ceil(a[2]*Math.pow(a[3],S.ops[k])*Math.sqrt(T().v/8))}
function opsBuy(k){const a=OPS_UP[k];if(!a||S.ops[k]>=a[1]||S.money<opsCost(k)||(k==='remote'&&S.tier<2))return false;S.money-=opsCost(k);S.ops[k]++;return true}
