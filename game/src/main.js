// ---------- sound: small synthesized effects and a calm generative tune ----------
let AC=null,MG=null,SG=null,musT=null;
function audioInit(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=.16;MG.connect(AC.destination);SG=AC.createGain();SG.gain.value=.5;SG.connect(AC.destination);music()}catch(e){AC=null}}
function tone(f,d,type='sine',v=.3,when=0,dest){if(!AC)return;const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(dest||SG);o.start(t);o.stop(t+d+.05);return o}
function noise(d,v,f=800){if(!AC)return;const n=AC.createBufferSource(),b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);n.buffer=b;const fl=AC.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;const g=AC.createGain();g.gain.value=v;n.connect(fl);fl.connect(g);g.connect(SG);n.start()}
let sfxGap={};
function sfx(k){if(!S.set.sfx||!AC)return;const now=performance.now();if(sfxGap[k]&&now-sfxGap[k]<80)return;sfxGap[k]=now;
  switch(k){case 'tap':tone(660,.07,'triangle',.18);break;case 'buy':tone(660,.1,'triangle',.25);tone(990,.16,'triangle',.22,.07);break;case 'no':tone(180,.15,'square',.08);break;
  case 'coin':tone(1320,.08,'square',.05);tone(1760,.12,'square',.04,.05);break;case 'clank':noise(.12,.25,500);break;
  case 'horn':{const o=tone(110,1.1,'sawtooth',.12);tone(138,1.1,'sawtooth',.08);break}case 'horn2':tone(330,.35,'square',.06);tone(392,.35,'square',.05,.3);break;
  case 'tier':[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.22,i*.09));break;
  case 'jet':noise(1.6,.18,260);tone(180,1.4,'sawtooth',.03);break}}
// gentle marimba-style loop on a pentatonic scale, with a soft pad
function music(){clearInterval(musT);if(!AC)return;if(!S.set.mus)return;const sc=[0,2,4,7,9,12,14,16],root=220;let step=0;
  const chords=[[0,4,7],[5,9,12],[-3,0,4],[7,11,14]];
  musT=setInterval(()=>{if(!S.set.mus||document.hidden){return}const bar=Math.floor(step/8)%4;
    if(step%8===0)chords[bar].forEach(n=>tone(root*Math.pow(2,n/12)/2,2.6,'sine',.12,0,MG));
    if(Math.random()<.62){const n=sc[Math.floor(Math.random()*sc.length)]+(Math.random()<.3?12:0);tone(root*Math.pow(2,n/12),.5,'triangle',.11,0,MG)}
    step++},330)}

// ---------- start ----------
function setButtons(){
  $('#btnUp').innerHTML=svg('up')+'Upgrades';$('#btnCtr').innerHTML=svg('list')+'Contracts';$('#btnPort').innerHTML=svg('anchor')+'Port';$('#btnShop').innerHTML=svg('shop')+'Shop';
  $('#btnSet').innerHTML=svg('gear');
  $('#btnUp').onclick=openUp;$('#btnCtr').onclick=openCtr;$('#btnPort').onclick=openPort;$('#tierChip').onclick=openPort;$('#btnShop').onclick=openShop;$('#gemChip').onclick=openShop;$('#colChip').onclick=openCol;$('#btnSet').onclick=openSet;$('#btnBoost').onclick=boostClick;$('#flow').onclick=openUp}
function start(){if(started)return;started=true;audioInit();$('#intro').remove();
  const away=(Date.now()-S.last)/1000;if(S.life>0&&away>60)offlineGain(away,false);
  if(window.DocksideNative&&window.DocksideNative.getPrices)window.DocksideNative.getPrices().then(p=>Object.assign(PRICES,p||{})).catch(()=>{});
  updHud();save()}
load();fillCtr();setButtons();resize();buildWorld();
// restore yard stock that was saved as a simple count
function restoreYard(){let n=clamp(Number(S.yardN)||0,0,yardCap());for(const s of slots){while(n>0&&s.h<2){s.h++;s.c.push(pick(BOXC));n--}}}
restoreYard();
addEventListener('resize',resize);
$('#intro').addEventListener('click',start);
document.addEventListener('visibilitychange',()=>{if(document.hidden){S.yardN=yardCount();save()}else lastT=performance.now()-0});
let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else if(hiddenAt&&started){const s=(Date.now()-hiddenAt)/1000;if(s>30)offlineGain(s,true);hiddenAt=0}});
setInterval(()=>{if(started){S.yardN=yardCount();save()}},15000);
addEventListener('pagehide',()=>{S.yardN=yardCount();save()});
window.addEventListener('error',e=>{console.warn('game error',e.message)});
requestAnimationFrame(frame);
