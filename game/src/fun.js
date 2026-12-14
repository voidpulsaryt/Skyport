// ================= things to tap and decide: crane overdrive, seagulls, lost containers, whales, fireworks =================

// ---------- crane overdrive: tap a quay crane and it works 3x faster for 8 seconds ----------
const OD_TIME=8,OD_CD=25;
function craneAt(p){for(const c of cranes)if(Math.abs(p.x-c.x)<20&&p.y>QY-95&&p.y<QY+85)return c;return null}
function overdrive(c){if((c.cd||0)>0){toast('That crane is cooling down ('+Math.ceil(c.cd)+'s)');sfx('no');return}c.od=OD_TIME;c.cd=OD_TIME+OD_CD;sfx('buy');buzz(15);
  fl.push({x:c.x,y:QY-100,t:0,txt:'OVERDRIVE!',c:'#ffe08a'});S.st.od=(S.st.od||0)+1;if(!S.seen.odtip){S.seen.odtip=1;toast('Crane overdrive! Tap any crane for 8 seconds at triple speed')}}
function drawOverdrive(c,t){for(const cr of cranes){if((cr.od||0)>0){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(cr.x,QY-10,2,cr.x,QY-10,60);g.addColorStop(0,`rgba(255,220,120,${.35+.15*Math.sin(t*20)})`);g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.fillRect(cr.x-60,QY-110,120,200);
      for(let k=0;k<4;k++){const a=t*9+k*1.6;dot(c,cr.x+Math.cos(a)*10,cr.ty+Math.sin(a)*8,1.6,'rgba(255,240,180,.9)')}c.restore()}
    else if((cr.cd||0)>0){const k=1-cr.cd/(OD_TIME+OD_CD);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.beginPath();c.arc(cr.x,QY+44,9,-Math.PI/2,-Math.PI/2+k*Math.PI*2);c.stroke()}
    else if(S.tut>=6&&!S.seen.odtip&&Math.sin(t*3)>0){c.strokeStyle='rgba(255,224,138,.8)';c.lineWidth=2;c.beginPath();c.arc(cr.x,QY+44,11,0,7);c.stroke()}}}

// ---------- seagulls: tap one and it drops a coin (or, rarely, a gem) ----------
let gullT=0;
function gullTap(p){if(gullT>0)return false;for(const g of gulls){if(Math.hypot(p.x-g.x,p.y-g.y)<20){gullT=2;g.v=180;g.a=-Math.PI/2+rnd(-.5,.5);
  if(Math.random()<.05){S.gems+=1;fl.push({x:g.x,y:g.y,t:0,txt:'+1 gem',c:'#8fe8ff'});sfx('buy')}else earn(Math.max(5,incomeRate()*4),g.x,g.y,'#fff4c2');
  S.st.gulls=(S.st.gulls||0)+1;setTimeout(()=>{g.v=rnd(26,40)},1500);return true}}return false}

// ---------- containers lost overboard: tap the floating box to fish it out ----------
let drift=null,driftT=90;
function driftStep(dt){if(S.tut<6)return;if(!drift){driftT-=dt;if(driftT<=0){driftT=rnd(150,280);drift={x:rnd(560,1100),y:rnd(140,230),vx:rnd(-6,6),t:0,col:pick(BOXC)};toast('A container fell overboard! Fish it out of the water')}}
  else{drift.t+=dt;drift.x+=drift.vx*dt;if(drift.t>45){drift=null}}}
function drawDrift(c,t){if(!drift)return;const b=Math.sin(t*2)*2,r=Math.sin(t*1.3)*.15;c.save();c.translate(drift.x,drift.y+b);c.rotate(r);
  c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,24+Math.sin(t*3)*3,14,0,0,7);c.stroke();
  c.fillStyle='rgba(0,20,40,.3)';c.fillRect(-14,-6,30,16);c.fillStyle=drift.col;c.fillRect(-16,-9,32,16);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(-16,-9,32,3);c.fillStyle='rgba(20,60,100,.45)';c.fillRect(-16,2,32,5);c.restore();
  const z=1/Math.max(.6,CAM.s);c.save();c.translate(drift.x,drift.y-26);c.scale(z,z);c.fillStyle='#ff7a1a';rr(c,-34,-11,68,22,11);c.fill();txt(c,'🎣 TAP',0,1,'#2a1300',11);c.restore()}
function driftTap(p){if(!drift||Math.hypot(p.x-drift.x,p.y-drift.y)>40)return false;const d=drift;drift=null;sfx('buy');buzz(20);S.st.fished=(S.st.fished||0)+1;
  // a third of fished boxes turn out to be sealed mystery containers
  if(Math.random()<.35){const s=slots.find(s=>s.h+s.res<2);if(s){s.h++;s.c.push('★');toast('You fished out a sealed ? container! It\'s in the yard now');return true}}
  const v=Math.max(50,incomeRate()*40);earn(v,d.x,d.y-20,'#7dffb0');toast('Container recovered: the owner pays a reward of '+$$(v));return true}

// ---------- choice events: a whale visit and a harbour festival ----------
let choice=null,choiceT=300,whale=null,freeze=0,fireworks=0,sparks=[];
function showChoice(o){choice=o;let e=$('#ev2');if(!e){e=document.createElement('div');e.id='ev2';document.body.appendChild(e)}
  e.innerHTML=`<div style="font-size:26px">${o.ic}</div><div style="flex:1;min-width:0"><small>${o.title.toUpperCase()}</small><div>${o.text}</div><div class="pbar" style="margin-top:4px;background:#e2dccd"><i id="ev2bar" style="width:100%"></i></div></div><button class="buy ad" data-y>${o.yes}</button><button class="buy no" data-n style="min-width:0">${o.no||'✕'}</button>`;
  e.className='on';o.t=18;e.onclick=ev=>{if(ev.target.closest('[data-y]')){const ok=o.onYes();if(ok!==false)endChoice()}else if(ev.target.closest('[data-n]')){if(o.onNo)o.onNo();endChoice()}};sfx('horn2')}
function endChoice(){const e=$('#ev2');if(e)e.className='';choice=null}
function choiceStep(dt){if(typeof document==='undefined'||S.tut<6)return;
  if(choice){choice.t-=dt;const b=$('#ev2bar');if(b)b.style.width=Math.max(0,choice.t/18*100)+'%';if(choice.t<=0){if(choice.onNo)choice.onNo();endChoice()}}
  else if(!reqShip){choiceT-=dt;if(choiceT<=0){choiceT=rnd(240,420);const night=nightNow()>.25;
    if(night&&Math.random()<.6){const cost=Math.max(200,incomeRate()*30);showChoice({ic:'🎆',title:'Harbour festival',text:`The town wants fireworks over the harbour tonight. Pay <b>${$$(cost)}</b> and every box is worth <b>2×</b> for 45 seconds.`,yes:'Light them',
      onYes(){if(S.money<cost){toast('Not enough money for fireworks');sfx('no');return false}S.money-=cost;fireworks=45;sfx('tier');toast('Festival! Every box is worth double for 45 seconds')}})}
    else showChoice({ic:'🐋',title:'Whale in the harbour',text:'A whale has swum into the harbour! Hold all ships for 20 seconds so it can pass safely, and the wildlife trust gives you <b>8 gems</b>.',yes:'Hold ships',no:'Carry on',
      onYes(){freeze=20;whale={x:-60,y:190,t:0};S.gems+=8;sfx('buy');toast('Ships are holding. Enjoy the view!')},onNo(){whale={x:-60,y:190,t:0}}})}}}
const nightNow=()=>Math.max(0,-Math.cos(performance.now()/1000/240*Math.PI)*.62-.08);
const funMul=()=>fireworks>0?2:1;
function funStep(dt){gullT=Math.max(0,gullT-dt);for(const c of cranes){if(c.od>0)c.od-=dt;if(c.cd>0)c.cd-=dt}
  driftStep(dt);choiceStep(dt);if(freeze>0)freeze-=dt;if(fireworks>0){fireworks-=dt;if(Math.random()<dt*3)burst()}
  if(whale){whale.t+=dt;whale.x+=55*dt;if(whale.x>W+120)whale=null}
  for(const s of sparks){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=30*dt}sparks=sparks.filter(s=>s.t<1.6)}
function burst(){const x=rnd(200,1400),y=rnd(30,220),col=pick(['#ffd24a','#ff5a6e','#7de8ff','#a7ff7d','#ff9cf0']);for(let i=0;i<34;i++){const a=i/34*Math.PI*2,v=rnd(60,120);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,col})}if(S.set.sfx)sfx('clank')}
function drawFun(c,t){
  if(whale){const x=whale.x,y=whale.y+Math.sin(whale.t*1.5)*6;c.save();c.translate(x,y);c.fillStyle='rgba(10,30,50,.35)';c.beginPath();c.ellipse(4,6,46,15,0,0,7);c.fill();
    c.fillStyle='#2f4a66';c.beginPath();c.ellipse(0,0,44,13,0,0,7);c.fill();c.beginPath();c.moveTo(-40,0);c.lineTo(-62,-12+Math.sin(t*3)*4);c.lineTo(-58,0);c.lineTo(-62,12+Math.sin(t*3)*4);c.fill();
    c.fillStyle='#46668a';c.beginPath();c.ellipse(6,-3,30,6,0,0,7);c.fill();if(Math.sin(t*1.2)>.6){c.fillStyle='rgba(230,245,255,.8)';for(let k=0;k<6;k++)dot(c,30+Math.sin(k)*5,-10-k*3,2.4-k*.25,'rgba(230,245,255,.8)')}c.restore()}
  if(sparks.length){c.save();c.globalCompositeOperation='lighter';for(const s of sparks){c.globalAlpha=Math.max(0,1-s.t/1.6);dot(c,s.x,s.y,2,s.col)}c.restore();c.globalAlpha=1}}
function funTap(p){const cr=craneAt(p);if(cr){overdrive(cr);return true}return driftTap(p)||gullTap(p)}
