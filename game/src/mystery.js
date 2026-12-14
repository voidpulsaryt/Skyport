// ================= mystery containers, the Cargo Collection and captain's requests =================
// Some ships carry one sealed container marked ★. It waits in the yard until you tap it and scan it
// at customs: inside is a collectible from one of six sets. Completing a set raises box value for good.

const COLSETS=[
 {k:'coffee',n:'Coffee Route',items:[['Kenyan beans','☕'],['Brazilian roast','🫘'],['Sumatra gold','🍯'],['Blue Mountain','⛰️']]},
 {k:'antique',n:'Sea Antiques',items:[['Ship\'s compass','🧭'],['Brass telescope','🔭'],['Captain\'s log','📜'],['Ship in a bottle','🍾']]},
 {k:'tech',n:'Tech Freight',items:[['Drone parts','🛸'],['Robot arm','🦾'],['Quantum chip','💾'],['Satellite dish','📡']]},
 {k:'odd',n:'Odd Cargo',items:[['Rubber ducks','🦆'],['Giant pineapple','🍍'],['Garden gnomes','🧙'],['Penguin statue','🐧']]},
 {k:'music',n:'Music Hall',items:[['Grand piano','🎹'],['Vintage guitar','🎸'],['Jukebox','📻'],['Golden trumpet','🎺']]},
 {k:'legend',n:'Legends of the Deep',items:[['Pirate chest','💰'],['Lost painting','🖼️'],['Dinosaur bone','🦴'],['Meteorite','☄️']]},
];
const SKYSET={k:'skyport',n:'Skyport Souvenirs',items:[['Tower model','🗼'],['Golden VIP jet','✈️'],['Space Center rocket','🚀'],['Airline Pass','🎫']]};
const ALLSETS=[...COLSETS,SKYSET];
const RARITY=[['Common',50,'#8b95a3'],['Uncommon',30,'#2fa45a'],['Rare',15,'#2a6fd6'],['Legendary',5,'#c9a227']];// item index in a set = rarity
const colCount=()=>ALLSETS.reduce((a,st)=>a+st.items.filter((_,i)=>(S.col||{})[st.k+i]).length,0);
const colSetsDone=()=>ALLSETS.filter(st=>st.items.every((_,i)=>(S.col||{})[st.k+i])).length;
const colMul=()=>1+.1*colSetsDone();
const isMyst=c=>c==='★'||c==='✈';
function rollFind(sky){if(!sky&&Math.random()<.1)return{contra:true};const st=sky?SKYSET:pick(COLSETS);let r=Math.random()*100,i=0;for(;i<3;i++){r-=RARITY[i][1];if(r<0)break}return{set:st,i}}
const MYSTERY_LIFE=240;// seconds before customs releases an unscanned box on its own

// called from the sim: a mystery box was stacked in the yard, or the yard needs its timers checked
function mysteryStep(dt){for(const s of slots){if(!s.h||!isMyst(s.c[s.h-1]))continue;if(!S.seen.mtip&&typeof document!=='undefined'){S.seen.mtip=1;toast('A sealed ? container is in the yard. Tap it to scan it!')}s.mt=(s.mt||0)+dt;if(s.mt>MYSTERY_LIFE&&s.out===0){s.c[s.h-1]=pick(BOXC);s.mt=0;toast('Customs released a sealed container you didn\'t scan')}}
  reqStep(dt)}
function mysteryAt(p){for(const s of slots){if(!s.h||!isMyst(s.c[s.h-1])||s.out)continue;const q=slotPos(s.b,s.s);if(Math.abs(p.x-q.x)<22&&Math.abs(p.y-q.y)<26)return s}return null}
function mysteryCount(){let n=0;for(const s of slots)if(s.h&&isMyst(s.c[s.h-1]))n++;return n}
// a sealed box: dark steel with gold hazard bands and a question mark
function mysteryBox(c,x,y,w,h,lift,sky){const t=performance.now()/1000;
  c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+2+lift*2,y+2+lift*3,w,h);
  const g=c.createRadialGradient(x+w/2,y+h/2,2,x+w/2,y+h/2,w*1.4);g.addColorStop(0,`rgba(255,210,80,${.35+.2*Math.sin(t*4)})`);g.addColorStop(1,'rgba(255,210,80,0)');c.fillStyle=g;c.fillRect(x-w*.8,y-h*.5,w*2.6,h*2);
  c.fillStyle=sky?'#2c313a':'#1d2330';c.fillRect(x,y,w,h);c.fillStyle=sky?'#ffc72c':'#ffc83d';const vert=h>w;
  for(let k=0;k<2;k++)vert?c.fillRect(x,y+h*(.18+k*.56),w,h*.1):c.fillRect(x+w*(.18+k*.56),y,w*.1,h);
  c.font=`900 ${Math.min(w,h)*.7}px Overpass,system-ui,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffc83d';c.fillText(sky?'✈':'?',x+w/2,y+h/2+1);
  c.strokeStyle='#ffc83d';c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1)}

// ---------- the customs scanner ----------
function openInspect(slot){slot.out++;// hold it while the scan runs
  const res=rollFind(slot.c[slot.h-1]==='✈');let done=false,cancelled=false;
  openModal('Customs scanner',`<canvas id="xray" width="560" height="260" style="width:100%;border-radius:14px;background:#06131f;display:block"></canvas><div id="xres" style="min-height:96px"></div>`,{bind:m=>{
    const cv2=$('#xray'),g=cv2.getContext('2d'),t0=performance.now(),D=1700;m.onclick=e=>{if(e.target.closest('[data-colbook]'))openCol()};let emoji=res.contra?'📦':res.set.items[res.i][1];
    const fr=()=>{if(cancelled)return;const k=Math.min(1,(performance.now()-t0)/D);g.clearRect(0,0,560,260);g.fillStyle='#06131f';g.fillRect(0,0,560,260);
      // container outline and the object inside, tinted like an X-ray
      g.strokeStyle='rgba(120,220,255,.5)';g.lineWidth=3;g.strokeRect(60,40,440,180);for(let x=80;x<500;x+=20){g.strokeStyle='rgba(120,220,255,.12)';g.beginPath();g.moveTo(x,44);g.lineTo(x,216);g.stroke()}
      g.save();g.beginPath();g.rect(60,40,440*k,180);g.clip();g.font='120px system-ui,"Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';
      g.globalAlpha=.9;g.fillText(res.contra?'🔫':emoji,280,132);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(60,200,255,.55)';g.fillRect(60,40,440,180);g.restore();
      g.fillStyle='rgba(120,240,255,.85)';g.fillRect(60+440*k-2,34,4,192);g.fillStyle='rgba(120,240,255,.12)';g.fillRect(60+440*k-40,40,40,180);
      g.font='700 13px Overpass,sans-serif';g.fillStyle='#8fe8ff';g.textAlign='left';g.fillText(k<1?'SCANNING… '+Math.round(k*100)+'%':'SCAN COMPLETE',70,30);
      if(k<1)requestAnimationFrame(fr);else if(!done){done=true;reveal()}};
    requestAnimationFrame(fr);sfx('clank');
    function reveal(){slot.out--;slot.c[slot.h-1]=pick(BOXC);slot.mt=0;const ir=Math.max(1,incomeRate());let h='';
      if(res.contra){const cash=ir*45,gems=4;S.money+=cash;S.life+=cash;S.gems+=gems;S.st.seized=(S.st.seized||0)+1;sfx('tier');
        h=`<div class="card hot" style="margin-top:10px"><b>Smuggled goods seized!</b><small>The harbour police pay a bounty for the tip-off.</small><b style="color:#13814a">+${$$(cash)} and ${gems} gems</b></div>`}
      else{const st=res.set,id=st.k+res.i,[nm,em]=st.items[res.i],R=RARITY[res.i];S.col=S.col||{};const isNew=!S.col[id];const before=colSetsDone();S.col[id]=(S.col[id]||0)+1;
        const gems=isNew?2+res.i*2:1,cash=ir*(isNew?30+res.i*30:20);S.money+=cash;S.life+=cash;S.gems+=gems;const done2=colSetsDone()>before;
        h=`<div class="card ${isNew?'hot':''}" style="margin-top:10px"><div style="font-size:44px;line-height:1.1">${em}</div><b>${nm}${isNew?' · NEW!':''}</b><small><span style="color:${R[2]};font-weight:900">${R[0]}</span> · ${st.n} (${st.items.filter((_,i)=>S.col[st.k+i]).length}/4)</small><b style="color:#13814a">+${$$(cash)} and ${gems} gem${gems>1?'s':''}</b></div>`+
          (done2?`<div class="note" style="margin-top:8px;text-align:center"><b>Set complete: ${st.n}!</b> Every box is now worth 10% more, for good.</div>`:'');sfx(isNew?'tier':'buy');if(done2)toast('Set complete! +10% box value forever')}
      $('#xres').innerHTML=h+`<button class="cta sec" data-colbook>Open the Cargo Collection</button>`;updHud();save()}
    },
    onClose(){if(!done){cancelled=true;slot.out--}}})}

// ---------- the Cargo Collection ----------
function colHtml(){S.col=S.col||{};return `<div class="note">Sealed <b>?</b> containers turn up on some ships. Tap one in the yard to scan it. Each finished set makes every box worth <b>10% more</b> forever (now +${Math.round((colMul()-1)*100)}%).</div>`+
  ALLSETS.map(st=>{const have=st.items.filter((_,i)=>S.col[st.k+i]).length,full=have===4;return `<div class="row" style="grid-template-columns:minmax(0,1fr) auto"><div><b>${st.n} ${full?'✓':''}</b><div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap">${st.items.map(([nm,em],i)=>{const n=S.col[st.k+i]||0;return `<div title="${nm}" style="width:62px;text-align:center;opacity:${n?1:.35}"><div style="font-size:28px;line-height:1.2;${n?'':'filter:grayscale(1) brightness(.4)'}">${n?em:'?'}</div><small style="font-size:10px;line-height:1.1;color:${RARITY[i][2]}">${n?nm:RARITY[i][0]}${n>1?' ×'+n:''}</small></div>`}).join('')}</div></div><b style="color:${full?'#13814a':'#8b95a3'}">${have}/4</b></div>`}).join('')+secretsHtml()}
function openCol(){openModal('Cargo Collection',colHtml(),{wide:true})}

// ---------- captain's requests ----------
// A waiting ship may ask for a special job. Accepting moves it to the front of the queue.
const REQS={rush:{n:'Rush job',ic:'⏱️',d:s=>`Unload <b>${s.name}</b> before the clock runs out and earn a big bonus.`},
            fragile:{n:'Fragile cargo',ic:'🥚',d:s=>`<b>${s.name}</b> carries fragile goods. The cranes go slower, but the bonus is generous.`}};
let reqShip=null,reqT=0;
function reqStep(dt){if(typeof document==='undefined')return;
  if(!reqShip){const s=ships.find(o=>o.st==='wait'&&o.req&&!o.reqSeen);if(s&&S.tut>=6){s.reqSeen=true;reqShip=s;reqT=15;showReq(s)}}
  else{reqT-=dt;if(reqT<=0||reqShip.st!=='wait'){reqShip.reqH=true;hideReq();reqShip=null}else{const b=$('#reqbar');if(b)b.style.width=reqT/15*100+'%'}}
  for(const s of ships)if(s.reqOn&&s.req==='rush'&&s.st==='moored'&&s.rt0==null){s.rt0=simT;s.rdl=Math.round(s.total*craneCycle()/nCranes()*1.25+8)}}
function showReq(s){const R=REQS[s.req],bonus=reqBonus(s);let e=$('#req');if(!e){e=document.createElement('div');e.id='req';document.body.appendChild(e)}
  e.innerHTML=`<div style="font-size:26px">${R.ic}</div><div style="flex:1;min-width:0"><small>CAPTAIN'S REQUEST · ${R.n.toUpperCase()}</small><div>${R.d(s)} Bonus <b>${$$(bonus)}</b>.</div><div class="pbar" style="margin-top:4px;background:#e2dccd"><i id="reqbar" style="width:100%"></i></div></div><button class="buy ad" data-acc>Accept</button><button class="buy no" data-dec style="min-width:0">✕</button>`;
  e.className='on';e.onclick=ev=>{if(ev.target.closest('[data-acc]')){s.reqH=true;acceptReq(s);hideReq();reqShip=null}else if(ev.target.closest('[data-dec]')){s.reqH=true;hideReq();reqShip=null}};sfx('horn2')}
function hideReq(){const e=$('#req');if(e)e.className=''}
const reqBonus=s=>Math.max(80,s.total*boxValue()*(s.req==='rush'?1.6:1.2));
function acceptReq(s){s.reqOn=true;if(s.req==='fragile')s.fragile=true;ships.splice(ships.indexOf(s),1);ships.unshift(s);// first in line
  if(!callShip(s))toast('Accepted! It docks at the next free berth');else toast('Accepted! '+s.name+' is coming in');sfx('buy')}
// called when a ship with an accepted request leaves its berth
function reqDone(s){if(!s.reqOn)return;const b=reqBonus(s);
  if(s.req==='rush'){const took=simT-(s.rt0??simT);if(took<=s.rdl){earn(b,s.x,s.y-40,'#ffc83d');toast(`Rush job done in ${Math.round(took)}s! +${$$(b)}`);S.gems+=1}else toast(`Rush job missed: ${Math.round(took)}s, the limit was ${s.rdl}s`)}
  else{earn(b,s.x,s.y-40,'#ffc83d');toast('Fragile cargo delivered safely! +'+$$(b))}
  S.st.reqs=(S.st.reqs||0)+1}
function drawReqs(c,t){for(const s of ships){if(s.st==='wait'&&s.req&&!s.reqOn&&reqShip!==s&&!s.reqSeen){}
    if(s.reqOn&&s.req==='rush'&&s.st==='moored'&&s.rt0!=null&&s.left>0){const left=Math.max(0,s.rdl-(simT-s.rt0));const z=1/Math.max(.6,CAM.s);c.save();c.translate(s.x,s.y-s.wid/2-20);c.scale(z,z);
      c.fillStyle=left<8?'#e0473f':'#0d2340';rr(c,-36,-13,72,26,13);c.fill();txt(c,'⏱ '+Math.ceil(left)+'s',0,1,'#fff',13);c.restore()}
    if(s.reqOn&&s.req==='fragile'&&s.st==='moored'&&s.left>0){const z=1/Math.max(.6,CAM.s);c.save();c.translate(s.x,s.y-s.wid/2-20);c.scale(z,z);c.fillStyle='#fff4d6';rr(c,-46,-13,92,26,13);c.fill();txt(c,'FRAGILE',0,1,'#8a5a00',12);c.restore()}}}
