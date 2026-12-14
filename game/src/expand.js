// ================= Expansion: sell the port, move to a new coast, keep Anchors =================
// From the Global Hub on, you can hand your port over and start again in a new region.
// You earn Anchors from what this port made; each Anchor adds 5% to every box, in every future port.
const REGIONS=[
 {n:'Home Bay',tint:null},
 {n:'Northern Fjord',tint:'rgba(40,70,120,.28)',note:'cold, deep water'},
 {n:'Coral Lagoon',tint:'rgba(0,190,190,.22)',note:'turquoise shallows'},
 {n:'Desert Strait',tint:'rgba(200,150,60,.16)',note:'hot, hazy light'},
 {n:'Arctic Sound',tint:'rgba(200,230,255,.24)',note:'icy water'},
 {n:'Volcano Isle',tint:'rgba(120,40,40,.18)',note:'dark sand'},
];
const anchorMul=()=>1+.05*(S.anchors||0);
const pendingAnchors=()=>S.tier<3?0:Math.floor(Math.sqrt(S.life/1e7));
const region=()=>REGIONS[(S.region||0)%REGIONS.length];
function expandHtml(){const p=pendingAnchors(),nx=REGIONS[((S.region||0)+1)%REGIONS.length];
  return `<div class="card ${p?'hot':''}" style="margin-top:10px"><small>Expansion · now in ${region().n}</small><b>⚓ ${S.anchors||0} Anchors · every box +${(S.anchors||0)*5}%</b>
  <small>${S.tier<3?'Reach the Global Hub to expand to a new coast.':`Sell this port and start fresh in <b>${nx.n}</b> (${nx.note}). You keep gems, the Cargo Collection, secrets and purchases. Money, upgrades and port level start again.`}</small>
  ${S.tier>=3?`<button class="cta ${p?'ok':'sec'}" data-expand>${p?`Expand and earn ${p} Anchor${p>1?'s':''}`:'Earn more to get your first Anchor'}</button>`:''}</div>`}
function doExpand(){const p=pendingAnchors();if(!p)return false;
  const keep={gems:S.gems+10,col:S.col,secrets:S.secrets,pass:S.pass,starter:S.starter,tx:S.tx,set:S.set,seen:S.seen,day:S.day,adGems:S.adGems,st:S.st,anchors:(S.anchors||0)+p,region:((S.region||0)+1)%REGIONS.length,runs:(S.runs||0)+1,tut:6,boost:S.boost,awards:S.awards};
  const fr=fresh();S=Object.assign(fr,keep);S.money=100*(S.anchors);if(S.starter)S.L.master=1;
  slots=[];tractors=[];hideReq();reqShip=null;jet=null;buildWorld();statSig='';save();updHud();sfx('tier');buzz(60);
  toast(`Welcome to ${region().n}! You now have ⚓ ${S.anchors} Anchors: every box is worth +${S.anchors*5}%`);return true}
function expandConfirm(){const p=pendingAnchors(),nx=REGIONS[((S.region||0)+1)%REGIONS.length];
  openModal('Expand to '+nx.n,`<div class="big disp">⚓ +${p}</div><div class="note">You will sell your port and start again in <b>${nx.n}</b> with ${S.anchors?S.anchors+p:p} Anchors (every box +${((S.anchors||0)+p)*5}%) and 10 bonus gems.<br><br>You keep: gems, the Cargo Collection, secrets, the Dock Pass and the Starter Pack.<br>You start again: money, upgrades, port level, operations and contracts.</div>
   <button class="cta ok" data-yes>Expand now</button><button class="cta sec" data-close>Not yet</button>`,{bind:m=>m.onclick=e=>{if(e.target.closest('[data-yes]')){doExpand();closeModal()}}})}
function drawRegionTint(c){const r=region();if(!r.tint)return;c.fillStyle=r.tint;c.fillRect(0,0,W,QY)}

// ---------- Skyport Tycoon on Google Play ----------
const SKYPORT_URL='https://play.google.com/store/apps/details?id=app.skyport.tycoon';
function openSkyport(){try{window.open(SKYPORT_URL,'_blank')}catch(e){}}
