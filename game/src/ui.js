// ---------- HUD ----------
let started=false,toastT=0;
function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)}
function updHud(){{const n=mysteryCount(),e=$('#colChip');$('#colTxt').textContent=n?`? ${n} to scan`:`📦 ${colCount()}/28`;e.classList.toggle('hot',n>0)}$('#money').textContent=$$(S.money);$('#rate').textContent='+'+$$(incomeRate())+'/s';$('#gems').innerHTML=svg('gem',2.4).replace('<svg','<svg width="16" height="16"')+' '+fmt(S.gems);
  const nx=TIERS[S.tier+1];$('#tierName').textContent=TIERS[S.tier].n+(nx&&S.life>=nx.need?' ★':'');$('#tierBar').style.width=(nx?clamp(S.life/nx.need,0,1)*100:100)+'%';
  const r=rates(),pm=x=>fmt(x*60);const f=$('#flow');
  f.innerHTML=`<span class="${r.bn==='quay'?'bn':''}"><b class="lbl">Cranes </b>${pm(r.quay)}/m</span><i>›</i><span class="${r.bn==='yard'?'bn':''}"><b class="lbl">Tractors </b>${pm(r.tractor)}/m</span><i>›</i><span class="${r.bn==='land'?'bn':''}"><b class="lbl">${lv('rail')?'Trucks+rail ':'Trucks '}</b>${pm(r.exit)}/m</span><span>${svg('yard').replace('<svg','<svg width="13" height="13"')} ${yardCount()}/${yardCap()}</span>`;
  const b=$('#btnBoost');
  if(S.boost>0)b.className='bbtn on',b.innerHTML=`${svg('bolt')}<div>2× INCOME<small>${dur(S.boost)} left${S.boost<3600-240?' · tap for more':''}</small></div>`;
  else b.className='bbtn',b.innerHTML=`${svg(S.pass?'bolt':'play')}<div>2× INCOME<small>${S.pass?'free with Dock Pass':'watch a short ad'}</small></div>`;
  let n=0;for(const u of UPG)if(canBuy(u))n++;setDot('#btnUp',n);setDot('#btnCtr',S.ctr.filter(c=>c.p>=c.n).length);setDot('#btnPort',nx&&S.life>=nx.need&&S.money>=nx.fee?1:0);setDot('#btnShop',dailyReady()?1:0);
  if($('#modal').classList.contains('on')&&panel&&panel.live)panel.live()}
function setDot(sel,n){const e=$(sel);let d=e.querySelector('.dotn');if(n>0){if(!d){d=document.createElement('span');d.className='dotn';e.appendChild(d)}d.textContent=n>9?'9+':n}else if(d)d.remove()}
const canBuy=u=>!upLocked(u)&&lv(u.id)<upMax(u)&&S.money>=upCost(u);

// ---------- modal ----------
let panel=null;
function openModal(title,html,opt={}){$('#mtitle').textContent=title;$('#mbody').innerHTML=html;$('#mbox').className=opt.wide?'wide':'';$('#modal').classList.add('on');panel=opt;document.body.classList.add('mopen');if(opt.bind)opt.bind($('#mbody'));sfx('tap')}
function closeModal(){if(panel&&panel.onClose)panel.onClose();$('#modal').classList.remove('on');panel=null;document.body.classList.remove('mopen');save()}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-close]'))closeModal()});

// ---------- upgrades ----------
let upTab='quay',upMul=1;
const TABS=[['quay','Quay','crane'],['yard','Yard','yard'],['land','Landside','truck'],['biz','Business','shield']];
function effText(u,l){switch(u.id){
  case 'crane':return (60/ (5.2/(1+.11*l)/(S.starter?1.25:1))).toFixed(1)+' boxes/min per crane';
  case 'cranes':return l+' per berth';case 'berth':return l+' berth'+(l>1?'s':'');
  case 'tug':return 'Docking '+(14/(1+.35*l)).toFixed(1)+'s';case 'tractors':return l+' tractor'+(l>1?'s':'');
  case 'tspd':return Math.round(90*(1+.08*l)*policy().speed)+' speed';case 'yard':return l*40+' boxes';
  case 'haul':return 'A truck every '+(6/(1+.11*l)/policy().speed).toFixed(1)+'s per lane';case 'gate':return l+' lane'+(l>1?'s':'');
  case 'rail':return l?'Open':'Closed';case 'tcap':return Math.min(36,8+3*l)+' boxes per train';case 'tfreq':return 'Every '+Math.round(70/(1+.09*l))+'s';
  case 'customs':return '+'+(l*15)+'% box value';case 'master':return l?'Hired':'Not hired';case 'offline':return (2+l)+'h of offline earnings'}}
function bulk(u,mul){let l=lv(u.id),n=0,cost=0;const mx=upMax(u);const want=mul==='max'?999:mul;while(l<mx&&n<want){const c=upCost(u,l);if(mul==='max'&&cost+c>S.money)break;cost+=c;l++;n++}return{n,cost}}
function upHtml(){const r=rates();const bn={quay:'cranes',yard:'yard tractors',land:'trucks and trains'}[r.bn];
  let h=`<div class="flowbox"><div class="${r.bn==='quay'?'bn':''}"><b>${fmt(r.quay*60)}</b>Cranes /min</div><div class="${r.bn==='yard'?'bn':''}"><b>${fmt(r.tractor*60)}</b>Tractors /min</div><div class="${r.bn==='land'?'bn':''}"><b>${fmt(r.exit*60)}</b>Out /min</div></div>
  <div class="note">Your port earns at the speed of its slowest step. Right now that's the <b>${bn}</b> (in red).</div>
  <div class="tabs">${TABS.map(([k,n,ic])=>`<button class="tab ${upTab===k?'on':''}" data-tab="${k}">${n}${UPG.some(u=>u.tab===k&&canBuy(u))?' •':''}</button>`).join('')}
  <div class="mult">${[1,10,'max'].map(m=>`<button data-mul="${m}" class="${upMul==m?'on':''}">${m==='max'?'MAX':'×'+m}</button>`).join('')}</div></div>`;
  for(const u of UPG.filter(u=>u.tab===upTab)){const l=lv(u.id),mx=upMax(u),lock=upLocked(u),done=l>=mx,b=bulk(u,u.list?1:upMul);
    const tierCap=u.id==='berth'&&l>=mx&&mx<u.max?'More berths at '+TIERS[TIERS.findIndex(t=>t.berths>mx)]?.n:'';
    h+=`<div class="row ${lock?'lock':''}"><div class="ic">${svg(u.ic)}</div><div><b>${u.n} <span style="color:#8b95a3;font-size:12px">${u.list?'':'Lv '+(l-(u.start||0))}</span></b><small>${u.d}</small><span class="eff">${lock||tierCap||(done?effText(u,l):effText(u,l)+' → '+effText(u,l+Math.max(1,b.n)))}</span></div>
    ${lock?`<button class="buy no">${svg('lock').replace('<svg','<svg width="18" height="18"')}</button>`:done||tierCap?`<button class="buy max">${tierCap?'MAX FOR TIER':'MAX'}</button>`:`<button class="buy ${S.money>=b.cost&&b.n?'':'no'}" data-buy="${u.id}">${b.n>1?'×'+b.n+'<br>':''}${$$(b.n?b.cost:upCost(u))}</button>`}</div>`}
  return h}
function openUp(){openModal('Upgrades',upHtml(),{wide:true,live(){const y=$('#mbody').scrollTop;$('#mbody').innerHTML=upHtml();$('#mbody').scrollTop=y},bind:bindUp})}
function bindUp(m){m.onclick=e=>{const t=e.target.closest('[data-tab],[data-mul],[data-buy]');if(!t)return;
  if(t.dataset.tab){upTab=t.dataset.tab;sfx('tap')}else if(t.dataset.mul){upMul=t.dataset.mul==='max'?'max':+t.dataset.mul;sfx('tap')}
  else{const u=UPGM[t.dataset.buy],b=bulk(u,u.list?1:upMul);if(upLocked(u)||!b.n||S.money<b.cost){sfx('no');return}S.money-=b.cost;S.L[u.id]+=b.n;applyUp(u);sfx('buy');buzz(15);tutEvent('buy:'+u.id);ctrEvent('upg',b.n);save()}
  panel.live()}}
function applyUp(u){if(u.id==='cranes'||u.id==='berth')rebuildCranes();if(u.id==='tractors'){while(tractors.length<nTractors())tractors.push(mkTractor(tractors.length))}
  if(u.id==='yard'){const want=yardCap()/2;while(slots.length<want){const i=slots.length;slots.push({b:Math.floor(i/20),s:i%20,h:0,c:[],res:0,out:0})}}
  if(u.id==='gate')truckT=Array.from({length:nLanes()},(_,i)=>truckT[i]??1);if(u.id==='rail')trainT=4;save()}

// ---------- port (tier) ----------
function portHtml(){const t=TIERS[S.tier],nx=TIERS[S.tier+1];
  let h=`<div class="card" style="margin-bottom:10px"><small>Your port</small><b class="disp" style="font-size:24px">${t.n}</b><small>${t.ship} ships with ${t.boxes} boxes · ${$$(t.v)} per box · up to ${t.berths} berths</small></div>`;
  if(nx){const ok=S.life>=nx.need;h+=`<div class="card ${ok?'hot':''}"><small>Next: ${nx.n}</small><b>${nx.ship} ships with ${nx.boxes} boxes</b><small>Each box worth ${$$(nx.v)} (×${(nx.v/t.v).toFixed(1)}) · up to ${nx.berths} berths${S.tier+1===2?' · rail terminal':''}</small>
    <div class="pbar" style="height:10px;margin:6px 0"><i style="width:${clamp(S.life/nx.need,0,1)*100}%"></i></div><small>Lifetime earnings ${$$(S.life)} of ${$$(nx.need)}</small>
    <button class="cta ${ok&&S.money>=nx.fee?'':'sec'}" data-tier>${ok?'Upgrade port for '+$$(nx.fee):'Earn '+$$(nx.need-S.life)+' more'}</button></div>`}
  else h+=`<div class="card hot"><b>You run a Megaport!</b><small>Keep upgrading to push your income even higher.</small></div>`;
  h+=`<div class="grid2" style="margin-top:10px">${TIERS.map((x,i)=>`<div class="card" style="opacity:${i<=S.tier?1:.55}"><b style="font-size:13px">${i<=S.tier?'✓ ':''}${x.n}</b><small style="margin:0">${x.ship} · ${$$(x.v)}/box</small></div>`).join('')}</div>`;
  h+=expandHtml()+opsHtml()+managementHtml();
  h+=`<div class="note" style="margin-top:10px">Stats: ${fmt(S.st.boxes)} boxes stacked · ${fmt(S.st.ships)} ships · ${fmt(S.st.trucks)} trucks · ${fmt(S.st.trains)} trains · ${S.st.golden} golden ships</div>`;return h}
function openPort(){openModal('Your Port',portHtml(),{live(){$('#mbody').innerHTML=portHtml()},bind:m=>m.onclick=e=>{if(e.target.closest('[data-expand]')){if(pendingAnchors())expandConfirm();else sfx('no');return}const action=e.target.closest('[data-policy],[data-award],[data-ops],[data-client]');if(action){if(action.hasAttribute("data-ops")||action.hasAttribute("data-client"))opsAction(action);else manageAction(action);panel.live();return}if(!e.target.closest('[data-tier]'))return;const nx=TIERS[S.tier+1];if(!nx||S.life<nx.need||S.money<nx.fee){sfx('no');return}
  S.money-=nx.fee;S.tier++;ships.forEach(s=>{if(s.st==='in'||s.st==='wait')s.gone=true});statSig='';sfx('tier');buzz(40);toast('Welcome to '+TIERS[S.tier].n+'! Bigger ships are on their way');S.gems+=10;save();panel.live()}})}

// ---------- contracts ----------
const CTYPES=[['boxes','Stack {n} containers in the yard',[20,60,150,400]],['trucks','Send {n} trucks out of the gate',[15,40,120,300]],['ships','Unload {n} ships',[3,6,12,25]],['upg','Buy {n} upgrade levels',[5,12,25,50]],['trains','Move {n} boxes by rail',[20,60,150]]];
function newCtr(){const pool=CTYPES.filter(c=>c[0]!=='trains'||lv('rail'));const c=pick(pool),k=Math.min(c[2].length-1,Math.floor(S.ctrDone/4)+Math.floor(Math.random()*2));const n=c[2][k];
  return{k:c[0],n,p:0,txt:c[1].replace('{n}',n),gems:3+k*2,cash:Math.max(50,incomeRate()*(60+k*45))}}
function fillCtr(){while(S.ctr.length<3)S.ctr.push(newCtr())}
function ctrEvent(k,n){for(const c of S.ctr)if(c.k===k&&c.p<c.n)c.p=Math.min(c.n,c.p+n)}
function ctrHtml(){fillCtr();return `<div class="note">Finish contracts for gems and cash. New ones arrive as soon as you collect.</div>`+S.ctr.map((c,i)=>{const done=c.p>=c.n;return `<div class="row"><div class="ic">${svg(done?'check':'list')}</div><div><b>${c.txt}</b><div class="pbar" style="height:8px;margin:4px 0;background:#e2dccd"><i style="width:${c.p/c.n*100}%"></i></div><small>${fmt(c.p)} / ${fmt(c.n)} · reward ${$$(c.cash)} + ${c.gems} gems</small></div><button class="buy ${done?'ad':'no'}" data-ctr="${i}">${done?'COLLECT':'…'}</button></div>`}).join('')}
function openCtr(){openModal('Contracts',ctrHtml(),{live(){$('#mbody').innerHTML=ctrHtml()},bind:m=>m.onclick=e=>{const b=e.target.closest('[data-ctr]');if(!b)return;const i=+b.dataset.ctr,c=S.ctr[i];if(!c||c.p<c.n){sfx('no');return}
  S.money+=c.cash;S.life+=c.cash;S.gems+=c.gems;S.ctr.splice(i,1);S.ctrDone++;fillCtr();sfx('buy');toast('Contract done! +'+$$(c.cash)+' and '+c.gems+' gems');save();panel.live()}})}

// ---------- shop, boosts, daily gift ----------
const today=()=>new Date().toISOString().slice(0,10);
const dailyReady=()=>S.day.d!==today();
const PRICES={};
function shopHtml(){const ir=incomeRate();const nat=!!window.DocksideNative;
  const dg=dailyReady(),st=S.day.streak%7;
  let h=`<div class="card ${dg?'hot':''}" style="margin-bottom:10px"><small>Daily gift · day ${dg?st+1:st||7} of 7</small><b>${dg?giftText(st):'Come back tomorrow'}</b><button class="cta ${dg?'ok':'sec'}" data-daily>${dg?'Collect':'Collected'}</button></div>`;
  h+=`<div class="grid2">
   <div class="card"><b>Free gems</b><small>Watch an ad for 5 gems (${Math.max(0,5-(S.adGems.d===today()?S.adGems.n:0))} left today)</small><button class="buy ad" data-adgems>${svg('play').replace('<svg','<svg width="14" height="14"')} 5 gems</button></div>
   <div class="card"><b>2× income, 30 min</b><small>Stacks with ads and the Dock Pass</small><button class="buy gem" data-gboost>15 gems</button></div>
   <div class="card"><b>Time warp 1h</b><small>Get ${$$(ir*3600)} right now</small><button class="buy gem" data-warp="1">25 gems</button></div>
   <div class="card"><b>Time warp 4h</b><small>Get ${$$(ir*14400)} right now</small><button class="buy gem" data-warp="4">80 gems</button></div></div>
  <h3 class="disp" style="margin:14px 0 6px;font-weight:400">Store</h3>
  <div class="card ${S.pass?'':'hot'}" style="margin-bottom:8px"><b>Dock Pass</b><small>Double income forever, and the 2× boost without watching ads</small><button class="buy ${S.pass?'max':''}" data-iap="pass">${S.pass?'OWNED':PRICES.pass||'Buy'}</button></div>
  ${S.starter?'':`<div class="card" style="margin-bottom:8px"><b>Starter Pack</b><small>300 gems, the Harbour Master and cranes 25% faster forever</small><button class="buy" data-iap="starter">${PRICES.starter||'Buy'}</button></div>`}
  <div class="grid2">${[['g100',100],['g550',550],['g1200',1200],['g3000',3000]].map(([k,n])=>`<div class="card"><b>${n} gems</b><small>${k==='g550'?'Popular':k==='g3000'?'Best value':'&nbsp;'}</small><button class="buy gem" data-iap="${k}">${PRICES[k]||'Buy'}</button></div>`).join('')}</div>
  ${nat?'':'<div class="note" style="margin-top:10px">Purchases and ads work in the Android app. Here they are free to try.</div>'}
  <button class="cta sec" data-restore>Restore purchases</button>`;return h}
const GIFTS=[['cash',300],['gems',5],['cash',900],['gems',10],['boost',1800],['cash',3000],['gems',25]];
function giftText(i){const [k,v]=GIFTS[i];return k==='gems'?v+' gems':k==='boost'?'30 min of 2× income':$$(Math.max(v,incomeRate()*v/5))}
function openShop(){openModal('Shop',shopHtml(),{live(){const y=$('#mbody').scrollTop;$('#mbody').innerHTML=shopHtml();$('#mbody').scrollTop=y},bind:m=>m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.daily!=null){if(!dailyReady()){sfx('no');return}const y=new Date(Date.now()-864e5).toISOString().slice(0,10);S.day.streak=S.day.d===y?S.day.streak+1:1;const [k,v]=GIFTS[(S.day.streak-1)%7];
    if(k==='gems')S.gems+=v;else if(k==='boost')S.boost=Math.min(4*3600,S.boost+v);else{const c=Math.max(v,incomeRate()*v/5);S.money+=c;S.life+=c}S.day.d=today();sfx('tier');toast('Daily gift collected!')}
  else if(b.dataset.adgems!=null){if(S.adGems.d!==today())S.adGems={d:today(),n:0};if(S.adGems.n>=5){toast('No more free gems today');return}if(await showAd('gems')){S.adGems.n++;S.gems+=5;sfx('buy');toast('+5 gems')}}
  else if(b.dataset.gboost!=null){if(S.gems<15){sfx('no');toast('Not enough gems');return}S.gems-=15;S.boost=Math.min(4*3600,S.boost+1800);sfx('buy')}
  else if(b.dataset.warp){const hrs=+b.dataset.warp,cost=hrs===1?25:80;if(S.gems<cost){sfx('no');toast('Not enough gems');return}S.gems-=cost;const v=incomeRate()*hrs*3600;S.money+=v;S.life+=v;sfx('tier');toast('Time warp! +'+$$(v))}
  else if(b.dataset.iap){await buy(b.dataset.iap)}
  else if(b.dataset.restore!=null){await restorePurchases()}
  save();panel&&panel.live()}})}
async function boostClick(){if(S.boost>3600-240){toast('Boost is nearly full');return}
  if(S.pass){S.boost=Math.min(3600,S.boost+1800);sfx('buy');toast('2× income for 30 more minutes');updHud();return}
  if(await showAd('boost')){S.boost=Math.min(3600,S.boost+240*Math.max(1,1));sfx('buy');toast('2× income for 4 more minutes');updHud();save()}}

// ---------- native bridge (ads and purchases) ----------
async function showAd(place){const N=window.DocksideNative;if(!N){toast('Ad skipped in the web version');return true}
  try{const ok=await N.showRewarded(place);if(!ok)toast('No ad available right now. Try again soon');return ok}catch(e){toast('No ad available right now');return false}}
function grant(sku){if(sku==='pass')S.pass=true;else if(sku==='starter'){if(!S.starter){S.starter=true;S.gems+=300;S.L.master=Math.max(1,S.L.master)}}else{const n={g100:100,g550:550,g1200:1200,g3000:3000}[sku];if(n)S.gems+=n}save();updHud()}
async function buy(sku){const N=window.DocksideNative;if(!N){grant(sku);toast('Preview purchase granted');sfx('tier');return}
  try{const r=await N.purchase(sku);if(r==='granted'){sfx('tier');toast('Thank you! Purchase complete')}}catch(e){toast('Purchase failed')}}
async function restorePurchases(){const N=window.DocksideNative;if(!N){toast('Nothing to restore here');return}const owned=await N.restore();owned.forEach(k=>{if(k==='pass'&&!S.pass)grant('pass');if(k==='starter'&&!S.starter)grant('starter')});toast(owned.length?'Purchases restored':'No purchases found')}
window.DocksideGame={grant,save,hasPass:()=>S.pass,txDone:id=>S.tx.includes(id),markTx:id=>{S.tx.push(id);if(S.tx.length>200)S.tx.shift();save()},markStarterOwned:()=>{if(!S.starter)grant('starter')},
  back:()=>{if($('#modal').classList.contains('on')){closeModal();return true}return false},pause:()=>save(),resume:()=>{}};

// ---------- settings ----------
function setHtml(){const T2=(k,n)=>`<div class="set">${n}<button class="tog ${S.set[k]?'on':''}" data-set="${k}"></button></div>`;
  return T2('sfx','Sound effects')+T2('mus','Music')+T2('vib','Vibration')+T2('hq','Sharp graphics (uses more battery)')+
  `<div class="set">Save code<button class="buy" data-export style="min-width:0">Copy</button></div><textarea id="scode" placeholder="Paste a save code here to load it"></textarea><button class="cta sec" data-import>Load save code</button>
  ${window.DocksideNative&&window.DocksideNative.adPrivacyRequired?'<button class="cta sec" data-adpriv>Ad privacy options</button>':''}
  <button class="cta" data-skyport>✈ Play Skyport Tycoon, our airport game</button>
  <button class="cta sec" data-privacy>Privacy policy</button>
  <div class="note" style="margin-top:10px;text-align:center">Dockside Tycoon ${VERSION} · from the makers of Skyport Tycoon</div>`}
function openSet(){openModal('Settings',setHtml(),{bind:m=>m.onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.set){S.set[b.dataset.set]=!S.set[b.dataset.set];b.classList.toggle('on');if(b.dataset.set==='mus')music();if(b.dataset.set==='hq')resize();save();sfx('tap')}
  else if(b.dataset.export!=null){const code=exportCode();$('#scode').value=code;try{navigator.clipboard.writeText(code);toast('Save code copied')}catch(_){toast('Save code shown below')}}
  else if(b.dataset.import!=null){if(skyCode($('#scode').value)){$('#scode').value='';return}if(importCode($('#scode').value.trim())){toast('Save loaded');closeModal()}else toast('That code did not work')}
  else if(b.dataset.adpriv!=null)window.DocksideNative.showAdPrivacyOptions();
  else if(b.dataset.skyport!=null)openSkyport();
  else if(b.dataset.privacy!=null)window.open('https://skyport-beta.vercel.app/dockside/privacy.html','_blank')}})}
function exportCode(){save();const j=JSON.stringify(S);return 'DOCK1.'+btoa(unescape(encodeURIComponent(j)))}
function importCode(c){try{if(!c.startsWith('DOCK1.'))return false;const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(6)))));if(!o||!o.L)return false;localStorage.setItem(SAVE_KEY,JSON.stringify(o));load();slots=[];tractors=[];buildWorld();restoreYard();statSig='';updHud();return true}catch(e){return false}}

// ---------- offline earnings ----------
function offlineGain(sec,inSession){const cap=offlineHours()*3600,t=Math.min(sec,cap);if(t<30)return;const boostPart=Math.min(S.boost,t);S.boost=Math.max(0,S.boost-t);
  const r=rates(),base=r.flow*T().v*policy().value*(1+.15*lv('customs'))*(S.pass?2:1)*(1+.25*r.share);let v=base*(t+boostPart);
  v*=.9;S.money+=v;S.life+=v;
  save();if(inSession){toast('While you were away: +'+$$(v));return}
  openModal('Welcome back!',`<div class="big disp">${$$(v)}</div><div class="note" style="text-align:center">Your port kept working for ${dur(t)}${sec>cap?' (the limit is '+offlineHours()+'h; raise it with Night shift)':''}.</div>
   <button class="cta ok" data-dbl>${svg('play').replace('<svg','<svg width="16" height="16"')} Double it</button><button class="cta sec" data-close>Collect</button>`,{bind:m=>m.onclick=async e=>{if(e.target.closest('[data-dbl]')){if(e.target.closest('[data-dbl]').disabled)return;e.target.closest('[data-dbl]').disabled=true;if(await showAd('offline')){S.money+=v;S.life+=v;save();toast('Doubled! +'+$$(v));sfx('tier')}closeModal()}}})}

// ---------- input: pan, pinch, wheel, tap ----------
{const P=new Map();let moved=0,pinch=0;
 cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}P.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=P.size>1?99:0;if(P.size===2){const [a,b]=[...P.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}audioInit()});
 cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;if(P.size===1){const dx=e.clientX-p.x,dy=e.clientY-p.y;moved+=Math.abs(dx)+Math.abs(dy);CAM.x-=dx/CAM.s;CAM.y-=dy/CAM.s;clampCam()}
   p.x=e.clientX;p.y=e.clientY;if(P.size===2){const [a,b]=[...P.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch>0)zoomAt(d/pinch,(a.x+b.x)/2,(a.y+b.y)/2);pinch=d}});
 const up=e=>{P.delete(e.pointerId);if(P.size<2)pinch=0};cv.addEventListener('pointercancel',up);
 cv.addEventListener('pointerup',e=>{const multi=P.size>1;up(e);if(moved>10||multi)return;tap(wld(e.clientX,e.clientY))});
 cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false})}
function tap(p){
  if(easterTap(p)||funTap(p))return;
  {const ms=mysteryAt(p);if(ms){openInspect(ms);return}}
  if(cruise&&!cruise.tap&&Math.abs(p.x-cruise.x)<170&&Math.abs(p.y-(cruise.y+20))<60){cruise.tap=true;S.gems+=3;sfx('buy');buzz(20);fl.push({x:cruise.x,y:cruise.y,t:0,txt:'+3 gems',c:'#8fe8ff'});return}
  for(const s of ships){if(s.st!=='wait')continue;if(Math.abs(p.x-s.x)<s.len/2+10&&Math.abs(p.y-s.y)<s.wid/2+40){if(!callShip(s)){toast('All berths are busy. Build another berth in Upgrades');sfx('no')}return}}
  // tap a moored ship for its details
  for(const s of ships)if(s.st==='moored'&&Math.abs(p.x-s.x)<s.len/2&&Math.abs(p.y-s.y)<s.wid/2){toast(`${s.name}: ${s.total-s.left} of ${s.total} boxes unloaded`);return}
}
const buzz=ms=>{if(S.set.vib&&navigator.vibrate)try{navigator.vibrate(ms)}catch(_){}};

// ---------- tutorial ----------
const TUT=[
 {t:'A ship is waiting at anchor. Tap it to call it into a berth.',at:()=>{const s=ships.find(o=>o.st==='wait');return s?{x:s.x,y:s.y+s.wid/2+10}:null},ev:'call'},
 {t:'The crane lifts each container off the ship and puts it on the quay.',at:()=>({x:BCX(0),y:QY+90}),until:()=>S.st.boxes>=1},
 {t:'Yard tractors stack the boxes in the yard. Trucks then collect them and pay you.',at:()=>({x:BLK(0).x+150,y:BLK(0).y+90}),until:()=>S.st.trucks>=1},
 {t:'Open Upgrades and buy Crane motors to unload faster.',el:'#btnUp',ev:'buy:crane'},
 {t:'Watch the flow bar: the step in red is the slowest. Upgrade it to earn more. Have fun!',el:'#flow',until:()=>tutT>6},
];
let tutT=0;
function tutEvent(ev){const s=TUT[S.tut];if(s&&s.ev===ev){S.tut++;tutT=0;if(S.tut>=TUT.length)tutDone();save()}}
function tutDone(){S.tut=6;S.gems+=10;toast('Tutorial done! +10 gems');$('#tut').classList.remove('on');document.querySelectorAll('.glow').forEach(e=>e.classList.remove('glow'))}
function tutDraw(c,t){const s=TUT[S.tut],el=$('#tut');document.querySelectorAll('.glow').forEach(e=>e.classList.remove('glow'));
  if(!s||S.tut>=6||!started){el.classList.remove('on');return}tutT+=1/60;if(s.until&&s.until()){S.tut++;tutT=0;if(S.tut>=TUT.length)tutDone();return}
  el.innerHTML=`<small>Step ${S.tut+1} of ${TUT.length}</small>${s.t}`;el.classList.add('on');
  if(s.el){const b=$(s.el).getBoundingClientRect();$(s.el).classList.add('glow');el.style.left=Math.min(innerWidth-310,b.right+12)+'px';el.style.top=Math.max(10,Math.min(innerHeight-120,b.top+(s.el==='#flow'?-90:0)))+'px';if(s.el==='#flow'){el.style.left=Math.max(10,b.left-60)+'px'}return}
  const p=s.at&&s.at();if(!p){el.classList.remove('on');return}const q=scr(p.x,p.y);
  el.style.left=clamp(q.x-150,10,innerWidth-310)+'px';el.style.top=clamp(q.y+28,60,innerHeight-110)+'px';
  // pointing hand
  const bob=Math.sin(t*6)*6;c.save();c.translate(p.x,p.y+bob);const z=1/Math.max(.6,CAM.s);c.scale(z,z);c.fillStyle='#ff7a1a';c.beginPath();c.moveTo(0,-4);c.lineTo(-12,16);c.lineTo(12,16);c.closePath();c.fill();c.restore()}

// Port management and permanent milestones.
const AWARDS=[['first','First shipment','trucks',1,5],['hundred','Cargo handler','boxes',100,10],['fleet','Busy harbour','ships',25,20],['railway','Rail operator','trains',10,25],['thousand','Industrial logistics','boxes',1000,40],['global','Global operator','tier',3,50],['mega','Megaport director','tier',4,100]];
function awardProgress(a){return a[2]==='tier'?S.tier:S.st[a[2]]||0}
function managementHtml(){return `<div class="card" style="margin-top:12px"><b>Operations strategy</b><small>Choose how your port handles cargo. Changes are free.</small>${Object.entries(POLICIES).map(([k,v])=>`<button class="cta ${S.policy===k?'ok':'sec'}" data-policy="${k}">${v.name}${S.policy===k?' ✓':''}</button><small>${Math.round(v.value*100)}% cargo value · ${Math.round(v.speed*100)}% tractor and dispatch speed</small>`).join('')}</div><div class="card" style="margin-top:12px"><b>Career milestones</b><small>${S.awards.length} / ${AWARDS.length} collected</small>${AWARDS.map(a=>{const done=S.awards.includes(a[0]),n=awardProgress(a);return `<div class="row"><div class="ic">${svg('star')}</div><div><b>${a[1]}</b><small>${fmt(Math.min(n,a[3]))} / ${fmt(a[3])} · ${a[4]} gems</small><div class="pbar" style="height:6px"><i style="width:${Math.min(100,n/a[3]*100)}%"></i></div></div><button class="buy ${!done&&n>=a[3]?'ad':'no'}" data-award="${a[0]}" ${done||n<a[3]?'disabled':''}>${done?'✓':'Claim'}</button></div>`}).join('')}</div>`}
function manageAction(b){if(b.dataset.policy&&Object.hasOwn(POLICIES,b.dataset.policy)){S.policy=b.dataset.policy;toast('Strategy: '+policy().name);save();return}const a=AWARDS.find(a=>a[0]===b.dataset.award);if(a&&!S.awards.includes(a[0])&&awardProgress(a)>=a[3]){S.awards.push(a[0]);S.gems+=a[4];save();sfx('tier');toast('Milestone earned! +'+a[4]+' gems')}}

function opsHtml(){const o=S.ops;return `<div class="card"><b>Operations center</b><small>Weather: ${WEATHER[o.weather]} · Equipment: ${Math.round(o.condition)}% · Speed: ${Math.round(opsSpeed()*100)}%</small><button class="cta sec" data-ops="service">Service equipment · ${$$(T().v*5)}</button><b>Shipping clients</b>${CLIENTS.map((a,i)=>`<button class="cta ${o.client===i?'ok':'sec'}" data-client="${i}" ${i>S.tier?'disabled':''}>${a[0]} · ${Math.round(a[1]*100)}% value ${o.client===i?'✓':''}</button>`).join('')}<b>Infrastructure & workforce</b>${Object.entries(OPS_UP).map(([k,a])=>`<div class="row"><div><b>${a[0]}</b><small>${o[k]} / ${a[1]}${k==='staff'?' · wages '+$$(T().v*o.staff*2)+'/min':k==='remote'?' · unlocks at Container Terminal':''}</small></div><button class="buy" data-ops="${k}" ${o[k]>=a[1]||k==='remote'&&S.tier<2?'disabled':''}>${o[k]>=a[1]?'MAX':$$(opsCost(k))}</button></div>`).join('')}<small>Passive income: ${$$(T().v*(o.remote*12+o.solar*2))}/min while active. Warehouse upgrades increase cargo value. Research adds 5% value per level; preventive maintenance reduces wear; dispatch automation adds 4% speed per level.</small></div>`}
function opsAction(b){if(b.hasAttribute('data-client')){const i=Number(b.dataset.client);if(Number.isInteger(i)&&i>=0&&i<CLIENTS.length&&i<=S.tier)S.ops.client=i;}else if(b.dataset.ops==='service'){const cost=T().v*5;if(S.money>=cost&&S.ops.condition<100){S.money-=cost;S.ops.condition=100;}else return;}else if(!opsBuy(b.dataset.ops)){toast('Upgrade unavailable or insufficient cash');return;}save();updHud()}
