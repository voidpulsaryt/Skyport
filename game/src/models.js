// ================= extra models: tugs, pilot boat, yard gantries, dock workers, lighthouse, night lights =================

// ---------- tugboats: escort ships in and out once Tugboats is bought ----------
const TUG_HOME=[{x:520,y:96},{x:556,y:104},{x:592,y:112},{x:628,y:120}];
let tugs=[],pilot={x:470,y:84,h:0,job:null,home:{x:470,y:84}},rtgs=[],workers=[],blkAct={};
function tugCount(){const l=lv('tug');return l<=0?0:l<4?2:4}
function modelsInit(){
  while(tugs.length<tugCount()){const i=tugs.length,h=TUG_HOME[i];tugs.push({x:h.x,y:h.y,h:Math.PI,ship:null,side:i%2?1:-1,i})}tugs.length=tugCount();
  if(!workers.length)for(let i=0;i<10;i++)workers.push({x:rnd(60,W-60),y:QY+rnd(20,50),tx:0,ty:0,w:rnd(0,3),c:pick(['#ff7a1a','#f2d21b','#3cd17f'])});
  rtgs=[];for(let b=0;b<lv('yard');b++){const B=BLK(b);rtgs.push({b,x:B.x+B.w*.5,tx:B.x+B.w*.5})}}
// ships that need a tug: being berthed or leaving the berth
function tugStep(t,dt){
  if(t.ship&&(t.ship.gone||!(t.ship.st==='berth'||t.ship.st==='leaving'&&t.ship.y>160)))t.ship=null;
  if(!t.ship){const need=ships.filter(s=>(s.st==='berth'||s.st==='leaving'&&s.y>160)&&tugs.filter(o=>o.ship===s).length<(tugs.length>=4?2:1));
    if(need.length){t.ship=need[0];t.side=tugs.some(o=>o.ship===t.ship)?1:-1}}
  let target;
  if(t.ship){const s=t.ship,off=t.side*(s.len/2-16);// one tug at the bow, one at the stern, on the seaward side
    target={x:s.x+Math.cos(s.h)*off,y:s.y+Math.sin(s.h)*off-(s.wid/2+9)}}
  else target=TUG_HOME[t.i];
  const d=Math.hypot(target.x-t.x,target.y-t.y);moveTo(t,target,Math.min(240,30+d*2.2),dt);if(d<2&&!t.ship)t.h+=(Math.PI-t.h)*Math.min(1,dt*2)}
function pilotStep(dt){const p=pilot;
  if(p.job&&(p.job.gone||p.job.st!=='in'))p.job=null;
  if(!p.job){const s=ships.find(o=>o.st==='in'&&o.x>W-100);if(s)p.job=s}
  const tg=p.job?{x:p.job.x+p.job.len/2-30,y:p.job.y-p.job.wid/2-12}:p.home;moveTo(p,tg,p.job?170:110,dt)}
// rubber-tyred gantry cranes follow the latest box placed or picked in their yard block
function rtgStep(dt){for(const g of rtgs){const a=blkAct[g.b];if(a!=null)g.tx=a;g.x+=(g.tx-g.x)*Math.min(1,dt*1.4)}}
function workerStep(dt){for(const w of workers){w.w-=dt;if(w.w<=0){w.tx=clamp(w.x+rnd(-140,140),40,W-40);w.ty=QY+rnd(16,52);w.w=rnd(4,10)}moveTo(w,{x:w.tx||w.x,y:w.ty||w.y},14,dt)}}
function modelsStep(dt){if(tugs.length!==tugCount()||rtgs.length!==lv('yard'))modelsInit();for(const t of tugs)tugStep(t,dt);pilotStep(dt);rtgStep(dt);workerStep(dt)}

// ---------- drawing ----------
function wake(c,len,wd,sp){if(sp<5)return;const a=Math.min(.5,sp/160);c.lineCap='round';
  for(const sg of [-1,1]){const g=c.createLinearGradient(0,0,len,0);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=g;c.lineWidth=2.2;c.beginPath();c.moveTo(0,sg*wd*.35);c.quadraticCurveTo(len*.4,sg*wd*.9,len,sg*wd*1.6);c.stroke()}
  const f=c.createLinearGradient(0,0,len*.7,0);f.addColorStop(0,`rgba(255,255,255,${a*.8})`);f.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=f;c.fillRect(0,-wd*.28,len*.7,wd*.56)}
function drawTug(c,x,y,h,col,moving){c.save();c.translate(x,y);c.rotate(h);// bow at +x
  if(moving)c.save(),c.translate(-14,0),c.scale(-1,1),wake(c,46,10,moving),c.restore();
  c.fillStyle='rgba(0,20,40,.3)';c.beginPath();c.ellipse(3,4,17,8,0,0,7);c.fill();
  c.fillStyle='#22262c';c.beginPath();c.moveTo(17,0);c.quadraticCurveTo(15,-8,6,-8.5);c.lineTo(-14,-8.5);c.quadraticCurveTo(-17,-8,-17,0);c.quadraticCurveTo(-17,8,-14,8.5);c.lineTo(6,8.5);c.quadraticCurveTo(15,8,17,0);c.fill();// fender
  c.fillStyle=col;c.beginPath();c.moveTo(15,0);c.quadraticCurveTo(13,-6.6,5,-7);c.lineTo(-13,-7);c.quadraticCurveTo(-15,-6.5,-15,0);c.quadraticCurveTo(-15,6.5,-13,7);c.lineTo(5,7);c.quadraticCurveTo(13,6.6,15,0);c.fill();
  c.fillStyle='#e9edf2';rr(c,-6,-4.6,12,9.2,2);c.fill();c.fillStyle='#1e2f48';c.fillRect(3,-3.6,2.2,7.2);c.fillStyle='#d8dde4';rr(c,-4,-3,7,6,1.5);c.fill();
  c.fillStyle='#2b2f36';c.fillRect(-9,-2,3,4);dot(c,-12,0,1.6,'#c9a227');c.restore()}
function drawPilot(c){const p=pilot,mv=Math.hypot(p.x-(p.lx??p.x),p.y-(p.ly??p.y))*60;p.lx=p.x;p.ly=p.y;c.save();c.translate(p.x,p.y);c.rotate(p.h);
  if(mv>5){c.save();c.translate(-12,0);c.scale(-1,1);wake(c,40,7,mv);c.restore()}
  c.fillStyle='rgba(0,20,40,.3)';c.beginPath();c.ellipse(3,4,14,6,0,0,7);c.fill();
  c.fillStyle='#1d2229';c.beginPath();c.moveTo(14,0);c.quadraticCurveTo(10,-6,0,-6);c.lineTo(-12,-6);c.lineTo(-12,6);c.lineTo(0,6);c.quadraticCurveTo(10,6,14,0);c.fill();
  c.fillStyle='#ff7a1a';c.beginPath();c.moveTo(12,0);c.quadraticCurveTo(9,-4.6,0,-4.6);c.lineTo(-10,-4.6);c.lineTo(-10,4.6);c.lineTo(0,4.6);c.quadraticCurveTo(9,4.6,12,0);c.fill();
  c.fillStyle='#f4f6fa';rr(c,-5,-3.2,8,6.4,1.5);c.fill();c.fillStyle='#1e2f48';c.fillRect(1.5,-2.4,1.6,4.8);c.restore()}
function drawTugs(c){for(const t of tugs){const mv=Math.hypot(t.x-(t.lx??t.x),t.y-(t.ly??t.y))*60;t.lx=t.x;t.ly=t.y;drawTug(c,t.x,t.y,t.h,'#d8342f',mv)}
  if(!tugs.length&&lv('tug')<1)return}
function drawTugBerth(c){// small floating pontoon where tugs and the pilot boat wait
  c.fillStyle='rgba(0,0,0,.2)';c.fillRect(492,74,160,8);c.fillStyle='#8d8577';c.fillRect(488,70,160,7);c.fillStyle='#b9b1a1';for(let x=492;x<644;x+=10)c.fillRect(x,71,6,5);
  c.fillStyle='rgba(0,0,0,.2)';c.fillRect(448,70,8,22);c.fillStyle='#8d8577';c.fillRect(444,66,8,24)}
function drawRTGs(c){for(const g of rtgs){const B=BLK(g.b),x=g.x,y0=B.y-11,y1=B.y+B.h+11;
  c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x-13+9,y0+8,26,y1-y0);// shadow
  for(const lx of [-13,10]){c.fillStyle='#22262c';c.fillRect(x+lx-1,y0-3,5,8);c.fillRect(x+lx-1,y1-5,5,8)}// tyres
  c.fillStyle='#c7900f';c.fillRect(x-12,y0,4,y1-y0);c.fillRect(x+8,y0,4,y1-y0);
  c.fillStyle='#f2b31b';c.fillRect(x-13,y0,26,5);c.fillRect(x-13,y1-5,26,5);
  c.strokeStyle='rgba(120,80,0,.6)';c.lineWidth=1;c.beginPath();for(let y=y0+5;y<y1-6;y+=14){c.moveTo(x-10,y);c.lineTo(x+10,y+14)}c.stroke();
  const ty=B.y+B.h/2+Math.sin(simT*.8+g.b)*18;c.fillStyle='#2b3140';c.fillRect(x-9,ty-5,18,10);c.fillStyle='#f4f6fa';c.fillRect(x+9,y0+6,6,8);c.fillStyle='#1e2f48';c.fillRect(x+10,y0+7,4,3)}}
function drawWorkers(c){for(const w of workers){c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(w.x+1.5,w.y+2,2.6,1.6,0,0,7);c.fill();dot(c,w.x,w.y,2.4,w.c);dot(c,w.x,w.y-.4,1.3,'#f4f6fa')}}
// night: lighthouse beam, lit windows, quay floodlights
function drawNightLights(c,night,t){if(night<.12)return;c.save();c.globalCompositeOperation='lighter';
  const a=t*1.4;const g=c.createRadialGradient(434,54,2,434,54,320);g.addColorStop(0,`rgba(255,240,190,${.5*night})`);g.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=g;c.beginPath();c.moveTo(434,54);c.arc(434,54,320,a-.18,a+.18);c.closePath();c.fill();
  dot(c,434,54,6,`rgba(255,240,190,${night})`);
  // lit office and warehouse windows
  c.fillStyle=`rgba(255,214,140,${.7*night})`;for(const [x,y,w,n] of [[1304,944,136,6],[44,948,296,10],[764,942,146,6]])for(let k=0;k<n;k++)if((k*7+x)%3)c.fillRect(x+6+k*(w-12)/n,y,(w-12)/n*.55,6);
  // quay floodlights on the crane rail
  for(let x=80;x<W;x+=180){const q=c.createRadialGradient(x,QY+60,1,x,QY+60,70);q.addColorStop(0,`rgba(255,244,210,${.28*night})`);q.addColorStop(1,'rgba(255,244,210,0)');c.fillStyle=q;c.fillRect(x-70,QY-10,140,140)}
  // crane and ship navigation lights
  for(const cr of cranes)dot(c,cr.x,QY-90,2,`rgba(255,70,60,${night*(Math.sin(t*4+cr.x)>0?1:.3)})`);
  for(const s of ships){const L=s.len/2;dot(c,s.x-L+6,s.y,1.8,`rgba(255,255,255,${night})`);dot(c,s.x+L-8,s.y-s.wid/2+3,1.6,`rgba(255,80,80,${night})`);dot(c,s.x+L-8,s.y+s.wid/2-3,1.6,`rgba(80,255,120,${night})`)}
  c.restore()}
