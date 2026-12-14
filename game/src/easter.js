// ================= secrets: nods to Skyport Tycoon =================
// Five hidden things to find. The Cargo Collection shows how many you've found, with a hint for each.
const SECRETS=[
 {k:'flyover',n:'Skyport Airways overhead',h:'Look up: sometimes a jet flies over the port. Tap it.'},
 {k:'express',n:'The Skyport Express',h:'A charcoal-and-yellow ship with airport parts calls now and then.'},
 {k:'billboard',n:'Now boarding',h:'There is an advert near the Port Authority. Tap it to visit Skyport Tycoon.'},
 {k:'radio',n:'Wrong frequency',h:'The lighthouse keeper listens to air traffic radio. Tap the lighthouse 7 times, quickly.'},
 {k:'code',n:'Tower livery',h:'Type the name of a certain airport into the save code box in Settings.'},
];
const secretFound=k=>!!(S.secrets||{})[k];
function findSecret(k,msg,gems){S.secrets=S.secrets||{};if(S.secrets[k]){if(msg)toast(msg);return false}S.secrets[k]=1;S.gems+=gems;sfx('tier');buzz(30);
  const n=Object.keys(S.secrets).length;toast(`${msg} Secret ${n}/${SECRETS.length} found! +${gems} gems`);save();return true}

// ---------- 1. Skyport Airways flyover ----------
let jet=null,jetT=150;
function jetStep(dt){if(S.tut<6)return;if(!jet){jetT-=dt;if(jetT<=0){jetT=rnd(160,300);const fromLeft=Math.random()<.5;jet={x:fromLeft?-200:W+200,y:rnd(150,650),vx:(fromLeft?1:-1)*rnd(150,190),vy:rnd(-30,30),tap:false};if(Math.random()<.5)sfx('jet')}}
  else{jet.x+=jet.vx*dt;jet.y+=jet.vy*dt;if(jet.x<-260||jet.x>W+260)jet=null}}
function drawJet(c){if(!jet)return;const h=Math.atan2(jet.vy,jet.vx),k=1.3;
  // the shadow lands far below: the jet is high up
  c.save();c.translate(jet.x+70,jet.y+110);c.rotate(h);c.scale(k,k);c.globalAlpha=.16;jetShape(c,'#000','#000','#000');c.restore();
  c.save();c.translate(jet.x,jet.y);c.rotate(h);c.scale(k,k);jetShape(c,'#f4f6fa','#2c313a','#ffc72c');
  // contrails
  c.globalAlpha=.5;c.strokeStyle='#fff';c.lineWidth=2.5;c.lineCap='round';for(const sy of [-12,12]){c.beginPath();c.moveTo(-6,sy);c.lineTo(-90,sy*1.15);c.stroke()}c.restore();
  if(!jet.tap&&!secretFound('flyover')){const z=1/Math.max(.6,CAM.s);c.save();c.translate(jet.x,jet.y-34);c.scale(z,z);c.fillStyle='rgba(13,35,64,.85)';rr(c,-26,-11,52,22,11);c.fill();txt(c,'✈ ?',0,1,'#ffc72c',12);c.restore()}}
function jetShape(c,body,tail,acc){// a small airliner seen from above, nose to +x
  c.fillStyle=body;c.beginPath();c.moveTo(-14,-2);c.lineTo(2,-20);c.lineTo(8,-20);c.lineTo(4,-2);c.lineTo(4,2);c.lineTo(8,20);c.lineTo(2,20);c.lineTo(-14,2);c.fill();// wings
  c.beginPath();c.moveTo(-26,-1);c.lineTo(-20,-8);c.lineTo(-17,-8);c.lineTo(-19,-1);c.lineTo(-19,1);c.lineTo(-17,8);c.lineTo(-20,8);c.lineTo(-26,1);c.fill();// tailplane
  c.beginPath();c.ellipse(0,0,24,3.6,0,0,7);c.fill();
  c.fillStyle=tail;c.fillRect(-26,-1.2,9,2.4);c.fillStyle=acc;c.fillRect(-14,-1.6,20,1);c.fillRect(-14,.6,20,1);
  c.fillStyle=tail;dot(c,20,0,2.2,tail);c.fillStyle='#ccd2da';c.fillRect(0,-12,5,3);c.fillRect(0,9,5,3)}
function jetTap(p){if(!jet||jet.tap)return false;if(Math.hypot(p.x-jet.x,p.y-jet.y)>50)return false;jet.tap=true;
  fl.push({x:jet.x,y:jet.y-20,t:0,txt:'✈ SKY 297',c:'#ffc72c'});findSecret('flyover','Skyport Airways SKY 297 waggles its wings at you.',5);return true}

// ---------- 2. the Skyport Express (a ship in Skyport colours, carrying airport parts) ----------
function maybeExpress(sh){if(S.tut<6||S.tier<1||sh.gold||Math.random()>.05)return;sh.sky=true;sh.name='Skyport Express';sh.hull='#2c313a';
  for(let i=0;i<sh.total;i++)if(sh.deck[i]!=='★')sh.deck[i]=i%3?'#ffc72c':'#2c313a';sh.deck[Math.floor(Math.random()*sh.total)]='★';sh.skyBox=true}
function expressDone(s){if(!s.sky)return;const b=Math.max(100,incomeRate()*60);earn(b,s.x,s.y-30,'#ffc72c');findSecret('express','The Skyport Express delivered runway lights and jet bridges! +'+$$(b)+'.',8)}

// ---------- 3. the billboard ----------
const BILL={x:1162,y:866,w:122,h:40};
function drawBillboard(c){const {x,y,w,h}=BILL;c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x+6,y+8,w,h);c.fillStyle='#55595f';c.fillRect(x+w*.3,y+h,4,12);c.fillRect(x+w*.7,y+h,4,12);
  c.fillStyle='#2c313a';rr(c,x,y,w,h,4);c.fill();c.fillStyle='#ffc72c';c.fillRect(x,y,w,4);c.fillRect(x,y+h-4,w,4);
  jetMini(c,x+18,y+h/2);txt(c,'FLY SKYPORT',x+w/2+12,y+15,'#ffc72c',12);txt(c,'Now boarding!',x+w/2+12,y+28,'#f4f6fa',9,700)}
function jetMini(c,x,y){c.save();c.translate(x,y);c.rotate(-.5);c.scale(.55,.55);jetShape(c,'#f4f6fa','#ffc72c','#ffc72c');c.restore()}
function billTap(p){const {x,y,w,h}=BILL;if(p.x<x||p.x>x+w||p.y<y||p.y>y+h+10)return false;
  findSecret('billboard','Opening Skyport Tycoon on Google Play…',5);setTimeout(openSkyport,700);return true}

// ---------- 4. the lighthouse radio ----------
let lhTaps=[];
function lighthouseTap(p){if(Math.hypot(p.x-434,p.y-54)>26)return false;const now=performance.now();lhTaps=lhTaps.filter(t=>now-t<4000);lhTaps.push(now);sfx('tap');
  fl.push({x:434,y:40,t:0,txt:'📻 '+lhTaps.length,c:'#ffe08a'});
  if(lhTaps.length>=7){lhTaps=[];sfx('jet');findSecret('radio','📻 "Skyport Tower to Dockside: you are cleared to land on… berth three?" Wrong frequency!',10)}return true}

// ---------- 5. the secret code: Skyport livery for the quay cranes ----------
function skyCode(c){if(c.trim().toUpperCase()!=='SKYPORT')return false;S.set.sky=!S.set.sky;
  if(!findSecret('code','Tower livery unlocked: your cranes now wear Skyport charcoal and yellow.',25))toast(S.set.sky?'Skyport livery on':'Classic orange cranes');save();return true}
// crane colours: classic safety orange, or Skyport charcoal and yellow
function craneCols(){return S.set.sky?{a:'#ffc72c',b:'#ffe08a',c:'#c99a12',d:'#d9a418',e:'#1a1d22',f:'#2c313a'}:{a:'#ff7a1a',b:'#ffb56b',c:'#d85a10',d:'#e05a12',e:'#5a2a14',f:'#8d431b'}}

function secretsHtml(){S.secrets=S.secrets||{};const n=Object.keys(S.secrets).length;
  return `<h3 class="disp" style="margin:14px 0 6px;font-weight:400">Secrets ${n}/${SECRETS.length}</h3>`+SECRETS.map(s=>`<div class="row" style="grid-template-columns:34px minmax(0,1fr)"><div style="font-size:22px">${secretFound(s.k)?'✈️':'🔒'}</div><div><b>${secretFound(s.k)?s.n:'???'}</b><small>${s.h}</small></div></div>`).join('')}
function easterStep(dt){jetStep(dt)}
function easterTap(p){return jetTap(p)||lighthouseTap(p)||billTap(p)}
