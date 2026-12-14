// ---------- port layout (world units) ----------
const W=1600,H=1000,QY=300;
const BX=i=>110+i*290,BW=270,BCX=i=>BX(i)+BW/2;
const APRON_Y=QY+72,LANE_Y=QY+94,YTOP=422,AISLE_Y=539,YBOT=660,ROAD_Y=712,ROAD2_Y=736;
const BLK=b=>({x:150+(b%4)*345,y:440+Math.floor(b/4)*120,w:300,h:78,row:Math.floor(b/4)});
const AISLES=[118,472,817,1162,1508];
const SLOTW=29,SLOTH=37;
const slotPos=(b,s)=>{const B=BLK(b),c=s%10,r=Math.floor(s/10);return{x:B.x+6+c*SLOTW+SLOTW/2-1,y:B.y+4+r*SLOTH+SLOTH/2}};
const RAIL_Y=812,TRAIN_STOP=1240;
const BOXC=['#e0473f','#2a6fd6','#26a269','#f2b31b','#ef7d1a','#1fa5b8','#8d5bd6','#c9cfd6','#b73a6a'];

// ---------- world state (rebuilt on load, not saved) ----------
let ships=[],cranes=[],aprons=[],tractors=[],trucks=[],trains=[],slots=[],fl=[],flyBoxes=[],gulls=[],cruise=null;
let spawnT=2,truckT=[],trainT=12,evT=200,simT=0;
const nearAisle=x=>AISLES.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a);

function buildWorld(){
  ships=[];trucks=[];trains=[];fl=[];flyBoxes=[];modelsInit();
  // cranes: rebuilt from berths x cranes-per-berth
  cranes=[];aprons=[];
  for(let b=0;b<nBerths();b++){aprons[b]=[];for(let k=0;k<nCranes();k++)cranes.push(mkCrane(b,k))}
  // tractors parked along the apron lane
  const nt=nTractors();while(tractors.length<nt)tractors.push(mkTractor(tractors.length));tractors.length=nt;
  tractors.forEach(t=>{t.st='idle';t.path=[];t.job=null;t.carry=null});
  // yard: keep the boxes already stacked
  const want=yardCap()/2;while(slots.length<want){const i=slots.length;slots.push({b:Math.floor(i/20),s:i%20,h:0,c:[],res:0,out:0})}
  slots.forEach(s=>{s.res=0;s.out=0});
  truckT=Array.from({length:nLanes()},(_,i)=>1+i*2);
  if(!gulls.length)for(let i=0;i<7;i++)gulls.push({x:rnd(0,W),y:rnd(0,QY+200),a:rnd(0,6.3),v:rnd(26,40),f:rnd(0,6)});
}
function mkCrane(b,k){const n=nCranes(),x=BX(b)+BW*(k+.5)/n;return{b,k,x,tx:x,ty:APRON_Y-6,st:'idle',t:0,box:null,home:x}}
const depot=i=>({x:24+(i%4)*24,y:429+Math.floor(i/4)*17.5});
function mkTractor(i){const d=depot(i);return{x:d.x,y:d.y,h:0,st:'idle',path:[],job:null,carry:null,spd:1,i}}
function rebuildCranes(){const old=cranes;cranes=[];for(let b=0;b<nBerths();b++){aprons[b]=aprons[b]||[];for(let k=0;k<nCranes();k++){const o=old.find(c=>c.b===b&&c.k===k);cranes.push(o||mkCrane(b,k))}}
  cranes.forEach(c=>{const n=nCranes();c.home=BX(c.b)+BW*(c.k+.5)/n})}

// ---------- yard helpers ----------
const yardCount=()=>slots.reduce((a,s)=>a+s.h,0);
const yardFree=()=>slots.reduce((a,s)=>a+2-s.h-s.res,0);
const yardAvail=()=>slots.reduce((a,s)=>a+s.h-s.out,0);
function reserveIn(x){let best=null,bd=1e9;for(const s of slots){if(s.h+s.res>=2)continue;const p=slotPos(s.b,s.s),d=Math.abs(p.x-x)+(s.h+s.res)*60+s.b*4;if(d<bd){bd=d;best=s}}if(best){best.res++;blkAct[best.b]=slotPos(best.b,best.s).x}return best}
function reserveOut(x,row){let best=null,bd=1e9;for(const s of slots){if(s.h-s.out<=0||isMyst(s.c[s.h-1-s.out]))continue;const p=slotPos(s.b,s.s),B=BLK(s.b),d=Math.abs(p.x-x)+(row!=null&&B.row!==row?300:0)-(s.h-s.out)*20;if(d<bd){bd=d;best=s}}if(best){best.out++;blkAct[best.b]=slotPos(best.b,best.s).x}return best}

// ---------- ships ----------
let SID=0;
function spawnShip(){const t=T(),gold=S.tut>=6&&Math.random()<.05;const rows=t.wid<40?2:t.wid<50?3:4,cols=Math.ceil(t.boxes/rows);
  const deck=[];for(let i=0;i<t.boxes;i++)deck.push(gold?'#ffc83d':pick(BOXC));
  // each waiting ship gets its own anchorage spot, so they never overlap
  const used=ships.filter(s=>s.st==='in'||s.st==='wait').map(s=>s.slot);let q=0;while(used.includes(q))q++;
  const sh={id:++SID,slot:q,x:W+220,y:100+q*64,ax:1395-q*14,ay:100+q*64,len:t.len,wid:t.wid,rows,cols,deck,left:t.boxes,total:t.boxes,st:'in',b:-1,gold,t:0,h:Math.PI,name:shipName(),hull:gold?'#d9a520':pick(['#2b3a55','#8a2a2a','#1f5a4a','#33415c','#5a3d7a','#1d4f7c'])};
  // one in four ships (after the tutorial) carries a sealed mystery container; some captains ask for a special job
  if(S.tut>=6&&!gold&&(Math.random()<.25||!S.seen.myst)){S.seen.myst=1;sh.deck[Math.floor(Math.random()*sh.total)]='★';}
  if(S.tut>=6&&Math.random()<.22)sh.req=Math.random()<.55?'rush':'fragile';
  maybeExpress(sh);if(sh.sky)sh.deck[sh.deck.indexOf('★')]='✈';
  ships.push(sh)}
const SN1=['Nordic','Pacific','Atlantic','Coral','Ocean','Silver','Blue','Iron','Polar','Sunrise','Harbour','Star'],SN2=['Trader','Spirit','Dawn','Express','Pioneer','Voyager','Carrier','Runner','Queen','Mariner','Breeze','Horizon'];
const shipName=()=>pick(SN1)+' '+pick(SN2);
function freeBerth(){for(let b=0;b<nBerths();b++)if(!ships.some(s=>s.b===b&&s.st!=='leaving'))return b;return -1}
function callShip(s){const b=freeBerth();if(b<0||s.st!=='wait')return false;s.b=b;s.slot=-1;s.st='berth';s.t=0;s.path=[{x:BCX(b),y:150},{x:BCX(b),y:QY-6-s.wid/2}];sfx('horn');S.st.taps++;tutEvent('call');return true}
function moveTo(o,p,spd,dt){const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy);if(d<1){o.x=p.x;o.y=p.y;return true}const m=Math.min(d,spd*dt);o.x+=dx/d*m;o.y+=dy/d*m;const th=Math.atan2(dy,dx);let dh=th-o.h;while(dh>Math.PI)dh-=Math.PI*2;while(dh<-Math.PI)dh+=Math.PI*2;o.h+=dh*Math.min(1,dt*6);return false}
function shipStep(s,dt){
  if(s.st==='in'){if(moveTo(s,{x:s.ax,y:s.ay},90,dt)){s.st='wait';s.h=Math.PI}}
  else if(s.st==='wait'){s.h=Math.PI;if(lv('master')&&freeBerth()>=0&&!(s.req&&!s.reqH))callShip(s)}
  else if(s.st==='berth'){const spd=(60+lv('tug')*12)*(28/dockTime());if(moveTo(s,s.path[0],spd*.6,dt)){s.path.shift();if(!s.path.length){s.st='moored';s.h=Math.PI;s.t=0}}}
  else if(s.st==='moored'){s.h=Math.PI;if(s.left<=0&&!aprons[s.b].some(a=>a.ship===s.id)&&!cranes.some(c=>c.b===s.b&&c.st!=='idle')){s.t+=dt;if(s.t>1.2){s.st='leaving';reqDone(s);expressDone(s);s.path=[{x:s.x,y:150},{x:W+260,y:120}];sfx('horn');S.st.ships++;ctrEvent('ships',1);
      if(s.gold){const bonus=Math.max(60,incomeRate()*90);earn(bonus,s.x,s.y-30,'#ffc83d');S.gems+=2;S.st.golden++;toast('Golden ship bonus! +'+$$(bonus)+' and 2 gems')}}}}
  else if(s.st==='leaving'){const spd=(55+lv('tug')*10)*(28/dockTime());if(moveTo(s,s.path[0],spd*.7,dt)){s.path.shift();if(!s.path.length)s.gone=true}}
}
// position of a deck slot (column i along the hull, row r across)
function deckPos(s,i){const c=i%s.cols,r=Math.floor(i/s.cols),bw=(s.len-46)/s.cols;return{x:s.x-s.len/2+30+bw*(c+.5),y:s.y-s.wid/2+5+(s.wid-10)*(r+.5)/s.rows}}

// ---------- cranes ----------
function craneStep(c,dt){const s=ships.find(o=>o.b===c.b&&o.st==='moored'),cyc=craneCycle()*(s&&s.fragile?1.35:1)*((c.od||0)>0?1/3:1);
  const myBuf=aprons[c.b].filter(a=>a.cr===c.k).length;
  if(c.st==='idle'){c.ty+= (APRON_Y-6-c.ty)*Math.min(1,dt*3);
    if(s&&s.left>0&&myBuf<2){// take the nearest box in this crane's share of the ship
      const n=nCranes();let best=-1,bd=1e9;for(let i=0;i<s.total;i++){if(!s.deck[i])continue;const p=deckPos(s,i),share=Math.min(n-1,Math.floor((p.x-(s.x-s.len/2))/s.len*n));if(share!==c.k&&n>1&&s.left>n)continue;const d=Math.abs(p.x-c.x);if(d<bd){bd=d;best=i}}
      if(best>=0){c.slot=best;c.ship=s.id;const p=deckPos(s,best);c.tx=p.x;c.tyt=p.y;c.col=s.deck[best];s.deck[best]=null;s.left--;c.st='move';c.t=0}}
    else c.x+=(c.home-c.x)*Math.min(1,dt*.8)}
  else{c.t+=dt;const d=cyc;
    if(c.st==='move'){c.x+=(c.tx-c.x)*Math.min(1,dt*6/Math.max(.25,d*.2));if(c.t>d*.18){c.x=c.tx;c.st='out';c.t=0;c.y0=c.ty}}
    else if(c.st==='out'){const k=Math.min(1,c.t/(d*.3));c.ty=lerp(c.y0,c.tyt,ease(k));if(k>=1){c.st='grab';c.t=0}}
    else if(c.st==='grab'){if(c.t>d*.08){c.box=c.col;c.st='back';c.t=0;c.y0=c.ty}}
    else if(c.st==='back'){const k=Math.min(1,c.t/(d*.34));c.ty=lerp(c.y0,APRON_Y,ease(k));if(k>=1){c.st='drop';c.t=0}}
    else if(c.st==='drop'){if(c.t>d*.1){aprons[c.b].push({x:c.x+(aprons[c.b].filter(a=>a.cr===c.k).length?9:-9),col:c.box,cr:c.k,ship:c.ship,tk:null});c.box=null;c.st='idle';if(Math.random()<.35)sfx('clank')}}}
}
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;

// ---------- tractors ----------
function tractorStep(t,dt){const spd=tractorSpeed();
  if(t.st==='idle'){// pick the oldest unclaimed box on the apron, if the yard has room
    let job=null,bd=1e9;for(let b=0;b<aprons.length;b++)for(const a of aprons[b]||[])if(!a.tk){const d=Math.abs(a.x-t.x);if(d<bd){bd=d;job=a}}
    if(job){const sl=reserveIn(job.x);if(sl){job.tk=t;t.job=job;t.slot=sl;t.st='toPick';t.path=[{x:t.x,y:LANE_Y},{x:job.x,y:LANE_Y},{x:job.x,y:APRON_Y+12}]}}
    else{const hp=depot(t.i);if(Math.abs(t.x-hp.x)+Math.abs(t.y-hp.y)>2)moveTo(t,hp,spd*.6,dt);else t.h=0}}
  else if(t.st==='toPick'){if(follow(t,spd,dt)){t.st='pick';t.t=0}}
  else if(t.st==='pick'){t.t+=dt;if(t.t>.8){const b=aprons.findIndex(a=>a&&a.includes(t.job));if(b>=0)aprons[b].splice(aprons[b].indexOf(t.job),1);t.carry=t.job.col;const p=slotPos(t.slot.b,t.slot.s),B=BLK(t.slot.b),ax=nearAisle(p.x),ry=B.row?AISLE_Y:YTOP;
      t.path=[{x:t.x,y:LANE_Y},{x:ax,y:LANE_Y},{x:ax,y:ry},{x:p.x,y:ry}];t.st='toSlot'}}
  else if(t.st==='toSlot'){if(follow(t,spd,dt)){t.st='drop';t.t=0}}
  else if(t.st==='drop'){t.t+=dt;if(t.t>.8){const s=t.slot;s.res--;s.h++;s.c.push(t.carry);t.carry=null;S.st.boxes++;ctrEvent('boxes',1);t.job=null;t.slot=null;
      const ax=nearAisle(t.x);t.path=[{x:ax,y:t.y},{x:ax,y:LANE_Y}];t.st='back'}}
  else if(t.st==='back'){if(follow(t,spd,dt))t.st='idle'}
}
function follow(o,spd,dt){if(!o.path.length)return true;if(moveTo(o,o.path[0],spd,dt))o.path.shift();return !o.path.length}

// ---------- trucks ----------
// trucks keep their distance: wait if another truck going the same way is just ahead (never more than 2s, so nothing jams)
function blocked(k){const ch=Math.cos(k.h),sh=Math.sin(k.h);for(const o of trucks){if(o===k||o.st==='pick')continue;const dx=o.x-k.x,dy=o.y-k.y,ahead=dx*ch+dy*sh,side=Math.abs(-dx*sh+dy*ch);
  if(ahead>0&&ahead<40&&side<9&&Math.cos(o.h-k.h)>.6)return true}return false}
function truckStep(k,dt){const spd=truckSpd();
  if((k.st==='in'||k.st==='out')&&blocked(k)){k.wait=(k.wait||0)+dt;if(k.wait<2)return}else k.wait=0;
  if(k.st==='in'){if(follow(k,spd,dt)){k.st='pick';k.t=0}}
  else if(k.st==='pick'){k.t+=dt;if(k.t>1.1){const s=k.slot;s.out--;s.h--;k.carry=s.c.pop();k.slot=null;const ax=nearAisle(k.x);
      k.path=k.row?[{x:k.x,y:YBOT},{x:1470,y:YBOT},{x:1470,y:ROAD2_Y},{x:W+80,y:ROAD2_Y}]:[{x:ax,y:AISLE_Y},{x:ax,y:YBOT},{x:1470,y:YBOT},{x:1470,y:ROAD2_Y},{x:W+80,y:ROAD2_Y}];k.st='out'}}
  else if(k.st==='out'){if(follow(k,spd,dt)){k.gone=true;S.st.trucks++;const v=boxValue();earn(v,1520,ROAD2_Y-20);ctrEvent('trucks',1)}}
}
function spawnTruck(){const s=reserveOut(800);if(!s)return false;const p=slotPos(s.b,s.s),B=BLK(s.b),ax=nearAisle(p.x);
  const path=B.row?[{x:1470,y:ROAD_Y},{x:1470,y:YBOT},{x:p.x,y:YBOT}]:[{x:1470,y:ROAD_Y},{x:1470,y:YBOT},{x:ax,y:YBOT},{x:ax,y:AISLE_Y},{x:p.x,y:AISLE_Y}];
  trucks.push({x:W+60,y:ROAD_Y,h:Math.PI,st:'in',path:[{x:1470,y:ROAD_Y}].concat(path.slice(1)),slot:s,row:B.row,col:pick(['#e0473f','#2a6fd6','#f2f4f7','#26a269','#ef7d1a','#33415c'])});return true}

// ---------- trains ----------
function trainStep(r,dt){
  if(r.st==='in'){r.x=Math.max(TRAIN_STOP,r.x-150*dt*(r.x-TRAIN_STOP>200?1:Math.max(.15,(r.x-TRAIN_STOP)/200)));if(r.x<=TRAIN_STOP+.5){r.st='load';r.t=0;r.lt=0}}
  else if(r.st==='load'){r.t+=dt;r.lt+=dt;if(r.lt>.45&&r.n<r.cap){const s=reserveOut(r.x-r.n*30,1);if(s){r.lt=0;s.out--;s.h--;const col=s.c.pop(),p=slotPos(s.b,s.s),q=carPos(r,r.n);flyBoxes.push({x0:p.x,y0:p.y,x1:q.x,y1:q.y,t:0,col,r,i:r.n});r.n++}}
    if(r.n>=r.cap&&!flyBoxes.some(f=>f.r===r)||r.t>28&&!flyBoxes.some(f=>f.r===r)){r.st='out';sfx('horn2')}}
  else if(r.st==='out'){r.v=Math.min(160,(r.v||0)+40*dt);r.x-=r.v*dt;if(r.x<-r.cars*62-200){r.gone=true;const v=boxValue()*1.25*r.n;earn(v,140,RAIL_Y-30);if(r.n){S.st.trains++;ctrEvent('trains',r.n)}}}
}
const carPos=(r,i)=>{const car=Math.floor(i/2);return{x:r.x+70+car*62+(i%2?14:-14)+24,y:RAIL_Y}};
function spawnTrain(){const cap=trainCap();trains.push({x:W+60,st:'in',cap,cars:Math.ceil(cap/2),n:0,t:0});sfx('horn2')}

// ---------- money ----------
function earn(v,x,y,c){S.money+=v;S.life+=v;fl.push({x,y,t:0,txt:'+'+$$(v),c:c||'#7dffb0'});if(Math.random()<.5)sfx('coin')}

// ---------- the main simulation step ----------
function step(dt){simT+=dt;opsStep(dt);modelsStep(dt);mysteryStep(dt);easterStep(dt);funStep(dt);if(S.boost>0)S.boost=Math.max(0,S.boost-dt);
  // ships arrive while the anchorage has room
  spawnT-=dt;const waiting=ships.filter(s=>s.st==='in'||s.st==='wait').length;
  if(spawnT<=0&&waiting<3){spawnShip();spawnT=T().spawn*(waiting?1.6:1)}
  for(const s of ships)shipStep(s,freeze>0&&s.st!=='moored'&&s.st!=='wait'?0:dt);ships=ships.filter(s=>!s.gone);
  for(const c of cranes)craneStep(c,dt);
  for(const t of tractors)tractorStep(t,dt);
  // trucks: each gate lane sends a truck on its own timer when there is a box to collect
  for(let i=0;i<truckT.length;i++){truckT[i]-=dt;if(truckT[i]<=0){if(trucks.filter(k=>k.st!=='out').length<nLanes()*truckOnSite()&&yardAvail()>0&&spawnTruck())truckT[i]=truckGap();else truckT[i]=.5}}
  for(const k of trucks)truckStep(k,dt);trucks=trucks.filter(k=>!k.gone);
  if(lv('rail')){trainT-=dt;if(trainT<=0&&!trains.length){spawnTrain();trainT=trainGap()}}
  for(const r of trains)trainStep(r,dt);trains=trains.filter(r=>!r.gone);
  for(const f of flyBoxes){f.t+=dt/.6;if(f.t>=1)f.done=true}flyBoxes=flyBoxes.filter(f=>!f.done);
  for(const f of fl)f.t+=dt;fl=fl.filter(f=>f.t<1.4);
  for(const g of gulls){g.a+=Math.sin(simT*.7+g.f)*dt*.8;g.x+=Math.cos(g.a)*g.v*dt;g.y+=Math.sin(g.a)*g.v*dt;if(g.x<-50)g.x=W+40;if(g.x>W+50)g.x=-40;if(g.y<-40)g.y=QY+150;if(g.y>H*.75)g.y=-30}
  evStep(dt);
}
// events: peak season (boxes worth 1.5x) and a passing cruise liner to tap for gems
function evStep(dt){if(EV){EV.t-=dt;if(EV.t<=0)EV=null}
  evT-=dt;if(evT<=0&&S.tut>=6){evT=rnd(240,420);if(Math.random()<.5){EV={k:'rush',t:60,T:60};toast('Peak season! Every box is worth 1.5× for 60 seconds');sfx('buy')}else if(!cruise){cruise={x:W+300,y:30,tap:false};toast('A cruise liner is passing. Tap it for gems!')}}
  if(cruise){cruise.x-=45*dt;if(cruise.x<-400)cruise=null}}
