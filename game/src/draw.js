// ---------- canvas, camera ----------
const cv=$('#cv'),ctx=cv.getContext('2d');
let cw=0,ch=0,dpr=1;const CAM={x:W/2,y:450,z:1,s:0};
function resize(){dpr=Math.min(window.devicePixelRatio||1,S.set.hq?2:1.25);cw=innerWidth;ch=innerHeight;cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);
  CAM.fit=Math.min(cw/W,ch/H);CAM.cover=Math.max(cw/W,ch/H);clampCam();statSig=''}
function clampCam(){const minS=CAM.fit*.98,maxS=Math.max(CAM.cover*3.2,CAM.fit*4);CAM.s=clamp(CAM.s||Math.max(CAM.fit,Math.min(CAM.cover,cw/W)),minS,maxS);
  const hw=cw/2/CAM.s,hh=ch/2/CAM.s;CAM.x=hw*2>=W?W/2:clamp(CAM.x,hw,W-hw);CAM.y=hh*2>=H?H/2:clamp(CAM.y,hh,H-hh)}
const scr=(x,y)=>({x:(x-CAM.x)*CAM.s+cw/2,y:(y-CAM.y)*CAM.s+ch/2});
const wld=(x,y)=>({x:(x-cw/2)/CAM.s+CAM.x,y:(y-ch/2)/CAM.s+CAM.y});
function zoomAt(f,px,py){const a=wld(px,py);CAM.s*=f;clampCam();const b=wld(px,py);CAM.x+=a.x-b.x;CAM.y+=a.y-b.y;clampCam()}

// ---------- drawing helpers ----------
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function shade(hex,a){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=a<0?0:255,t=Math.abs(a);r=Math.round(r+(f-r)*t);g=Math.round(g+(f-g)*t);b=Math.round(b+(f-b)*t);return `rgb(${r},${g},${b})`}
const F=(w,s)=>`${w} ${s}px Overpass,system-ui,sans-serif`;
function txt(c,t,x,y,col,size,w=900,al='center'){c.font=F(w,size);c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
// a building in the game's oblique view: roof on top, south wall below, east wall in shade
function bld(c,x,y,w,h,ht,roof,wall,r=4,win=true){const e=ht*.35;
  c.fillStyle='rgba(0,0,0,.16)';rr(c,x+ht*.8,y+ht*1.1,w+e,h+ht,r+3);c.fill();
  c.fillStyle=shade(wall,-.15);rr(c,x,y,w+e,h+ht,r);c.fill();
  const g=c.createLinearGradient(0,y+h,0,y+h+ht);g.addColorStop(0,shade(wall,.1));g.addColorStop(1,shade(wall,-.3));c.fillStyle=g;c.fillRect(x+r*.5,y+h,w-r,ht);
  if(win&&ht>=8){const fl=Math.max(1,Math.round(ht/8));for(let f=0;f<fl;f++){const fy=y+h+f*ht/fl+ht/fl*.25;c.fillStyle='rgba(30,52,84,.65)';for(let k=x+r+3;k<x+w-5;k+=6)c.fillRect(k,fy,3.6,ht/fl*.45)}}
  c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x+w,y+2,e,h+ht-2);
  const gr=c.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,shade(roof,.18));gr.addColorStop(1,shade(roof,-.08));c.fillStyle=gr;rr(c,x,y,w,h,r);c.fill();
  c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=1;c.beginPath();c.moveTo(x+r,y+.6);c.lineTo(x+w-r,y+.6);c.stroke()}
function boxTop(c,x,y,w,h,col,lift=0){if(col==='★'||col==='✈'){mysteryBox(c,x,y,w,h,lift,col==='✈');return}c.fillStyle='rgba(0,0,0,'+(.22+lift*.08)+')';c.fillRect(x+2+lift*2,y+2+lift*3,w,h);
  const depth=2.5+lift*.5;c.fillStyle=shade(col,-.45);c.fillRect(x+1,y+depth,w,h);c.fillStyle=shade(col,-.28);c.fillRect(x+w-1,y+1,2,h+depth);const metal=c.createLinearGradient(x,y,x+w,y+h);metal.addColorStop(0,shade(col,.24));metal.addColorStop(.45,col);metal.addColorStop(1,shade(col,-.15));c.fillStyle=metal;c.fillRect(x,y,w,h);c.fillStyle='rgba(255,255,255,.16)';c.fillRect(x,y,w,h*.14);c.fillStyle='rgba(0,0,0,.14)';
  if(w<h)for(let k=y+3;k<y+h-2;k+=3)c.fillRect(x+1,k,w-2,.8);else for(let k=x+3;k<x+w-2;k+=3)c.fillRect(k,y+1,.8,h-2);
  c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.8;c.strokeRect(x+.4,y+.4,w-.8,h-.8);
  c.fillStyle='rgba(255,255,255,.45)';for(const dx of [1,w-2])for(const dy of [1,h-2])c.fillRect(x+dx,y+dy,1,1);c.fillStyle='rgba(0,0,0,.32)';if(w<h){c.fillRect(x+2,y+h-4,w-4,2);c.fillRect(x+w/2,y+h-6,1,5)}else{c.fillRect(x+w-4,y+2,2,h-4);c.fillRect(x+w-6,y+h/2,5,1)}}

// ---------- static layer ----------
let stat=null,statSig='',statK=1;
function drawStatic(){const K=statK=Math.min(2,Math.max(1,CAM.s*dpr*1.05));stat=stat||document.createElement('canvas');stat.width=Math.round(W*K);stat.height=Math.round(H*K);const c=stat.getContext('2d');c.setTransform(K,0,0,K,0,0);
  // sea
  let g=c.createLinearGradient(0,0,0,QY);g.addColorStop(0,'#15507f');g.addColorStop(1,'#2577ac');c.fillStyle=g;c.fillRect(0,0,W,QY+4);
  let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<500;i++){c.fillStyle=R()<.5?'rgba(255,255,255,.03)':'rgba(0,20,60,.06)';c.beginPath();c.ellipse(R()*W,R()*QY,8+R()*24,2+R()*3,0,0,7);c.fill()}
  // berth pockets: darker dredged water in front of each berth
  for(let b=0;b<5;b++){c.fillStyle=b<nBerths()?'rgba(5,30,60,.18)':'rgba(5,30,60,.07)';c.fillRect(BX(b)-4,QY-80,BW+8,80)}
  // breakwater with lighthouse
  c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.moveTo(0,40);c.quadraticCurveTo(200,30,430,58);c.lineTo(436,74);c.quadraticCurveTo(200,52,0,62);c.fill();
  c.fillStyle='#9aa1a8';c.beginPath();c.moveTo(0,32);c.quadraticCurveTo(200,22,428,50);c.lineTo(432,64);c.quadraticCurveTo(200,42,0,52);c.fill();
  for(let i=0;i<60;i++){const t=i/60,x=t*430,y=32+t*20-Math.sin(t*3)*6;dot(c,x+R()*6,y+R()*16+2,2+R()*3,R()<.5?'#b7bdc4':'#7f868e')}
  dot(c,438,58,11,'rgba(0,0,0,.25)');dot(c,434,54,10,'#f4f6fa');dot(c,434,54,6,'#e0473f');dot(c,434,54,3,'#ffe08a');
  // anchorage marker
  c.strokeStyle='rgba(255,255,255,.22)';c.setLineDash([8,8]);c.lineWidth=2;rr(c,1180,60,400,190,30);c.stroke();c.setLineDash([]);txt(c,'ANCHORAGE',1380,76,'rgba(255,255,255,.35)',12);
  for(const [x,y] of [[1160,120],[1160,230],[560,150],[880,150]]){dot(c,x+2,y+3,5,'rgba(0,0,0,.2)');dot(c,x,y,5,'#e0473f');dot(c,x,y-1,2,'#fff')}
  // quay apron (concrete)
  g=c.createLinearGradient(0,QY,0,405);g.addColorStop(0,'#d3d0c6');g.addColorStop(1,'#bdb9ae');c.fillStyle=g;c.fillRect(0,QY,W,105);
  c.fillStyle='#8f8b80';c.fillRect(0,QY,W,4);
  for(let x=20;x<W;x+=46){c.fillStyle='#22262c';c.fillRect(x,QY-3,10,5);c.fillStyle='#f2b31b';c.fillRect(x+2,QY-2,6,2)}
  for(let x=40;x<W;x+=92)dot(c,x,QY+5,2.6,'#3d4148');
  // crane rails
  c.fillStyle='#7d7a72';c.fillRect(0,QY+6,W,3);c.fillRect(0,QY+56,W,3);
  // lanes
  c.strokeStyle='#f2b31b';c.lineWidth=1.6;c.setLineDash([14,10]);c.beginPath();c.moveTo(0,LANE_Y+16);c.lineTo(W,LANE_Y+16);c.stroke();c.setLineDash([]);
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.2;c.beginPath();c.moveTo(0,APRON_Y+22);c.lineTo(W,APRON_Y+22);c.stroke();
  // berth numbers and unused berths
  for(let b=0;b<5;b++){const on=b<nBerths();txt(c,'BERTH '+(b+1),BCX(b),QY+33,on?'rgba(40,44,52,.55)':'rgba(40,44,52,.25)',13);
    if(!on){c.fillStyle='rgba(255,255,255,.25)';c.fillRect(BX(b),QY+12,BW,40)}}
  // yard pavement
  c.fillStyle='#5f6469';c.fillRect(0,405,W,295);
  for(let i=0;i<260;i++){c.fillStyle=R()<.5?'rgba(255,255,255,.025)':'rgba(0,0,0,.04)';c.fillRect(R()*W,405+R()*290,20+R()*60,2+R()*4)}
  c.fillStyle='#4a4e53';c.fillRect(0,403,W,4);
  // yard blocks
  for(let b=0;b<8;b++){const B=BLK(b),on=b<lv('yard');
    if(on){c.fillStyle='#6b7075';c.fillRect(B.x,B.y,B.w,B.h);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.4;c.strokeRect(B.x,B.y,B.w,B.h);
      c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1;for(let k=1;k<10;k++){c.beginPath();c.moveTo(B.x+6+k*SLOTW-1.5,B.y+2);c.lineTo(B.x+6+k*SLOTW-1.5,B.y+B.h-2);c.stroke()}
      c.beginPath();c.moveTo(B.x,B.y+B.h/2);c.lineTo(B.x+B.w,B.y+B.h/2);c.stroke();txt(c,String.fromCharCode(65+b),B.x-10,B.y+B.h/2,'rgba(255,255,255,.55)',13)}
    else{c.strokeStyle='rgba(255,255,255,.18)';c.setLineDash([6,6]);c.lineWidth=1.4;c.strokeRect(B.x,B.y,B.w,B.h);c.setLineDash([]);txt(c,'YARD BLOCK '+String.fromCharCode(65+b),B.x+B.w/2,B.y+B.h/2,'rgba(255,255,255,.2)',12)}}
  // lane arrows
  for(let x=200;x<W-100;x+=300){c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(x,YBOT);c.lineTo(x-12,YBOT-5);c.lineTo(x-12,YBOT+5);c.fill()}
  // road and gate
  c.fillStyle='#3c4046';c.fillRect(0,698,W,52);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.5;c.setLineDash([16,12]);c.beginPath();c.moveTo(0,724);c.lineTo(W,724);c.stroke();c.setLineDash([]);
  c.fillStyle='#dad6cb';c.fillRect(0,694,W,4);c.fillRect(0,750,W,4);
  for(let l=0;l<4;l++){const on=l<nLanes(),gx=1440-l*0;c.fillStyle=on?'#f2b31b':'rgba(255,255,255,.15)';c.fillRect(1452,690-l*0,4,10)}
  bld(c,1478,664,44,26,14,'#f4f6fa','#d0d5dc',3);c.fillStyle='#ff7a1a';c.fillRect(1478,664,44,4);txt(c,'GATE',1500,679,'#0d2340',10);
  c.fillStyle='#ffffff';for(let l=0;l<nLanes();l++){c.save();c.translate(1446,700+l*0);c.restore()}
  c.fillStyle='#b9b4a8';c.fillRect(0,754,W,22);for(let x=0;x<W;x+=60){c.fillStyle='#6f8f5a';c.fillRect(x+10,758,40,14)}
  // rail
  c.fillStyle='#7e776d';c.fillRect(0,776,W,78);c.fillStyle='rgba(0,0,0,.12)';for(let x=0;x<W;x+=9)c.fillRect(x,780,4,70);
  for(const ry of [RAIL_Y-6,RAIL_Y+6]){c.fillStyle='#c9ccd1';c.fillRect(0,ry-1,W,2)}
  for(const ry of [RAIL_Y+30]){c.fillStyle='#5b5550';c.fillRect(0,ry-8,W,16);c.fillStyle='rgba(0,0,0,.18)';for(let x=0;x<W;x+=9)c.fillRect(x,ry-7,4,14);c.fillStyle='#b4b8be';c.fillRect(0,ry-4,W,1.6);c.fillRect(0,ry+3,W,1.6)}
  if(!lv('rail')){c.fillStyle='rgba(30,30,30,.45)';c.fillRect(0,776,W,78);c.fillStyle='rgba(13,35,64,.85)';rr(c,W/2-150,798,300,30,8);c.fill();txt(c,S.tier>=2?'RAIL TERMINAL: build it in Upgrades':'RAIL TERMINAL: unlocks at Container Terminal',W/2,813,'#ffd27a',12)}
  // landside: grass, warehouse, offices, car park, trees
  g=c.createLinearGradient(0,854,0,H);g.addColorStop(0,'#4f8a43');g.addColorStop(1,'#3f7538');c.fillStyle=g;c.fillRect(0,854,W,H-854);
  bld(c,40,872,300,74,26,'#e9e4d8','#b7aa92',4);c.fillStyle='#ff7a1a';c.fillRect(40,872,300,5);txt(c,'CUSTOMS & WAREHOUSE',190,905,'#0d2340',14);
  for(let k=0;k<6;k++){c.fillStyle='#4a5260';c.fillRect(56+k*46,946,30,4)}
  c.fillStyle='#55595f';c.fillRect(380,872,330,96);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1;for(let k=0;k<16;k++){c.beginPath();c.moveTo(390+k*20,876);c.lineTo(390+k*20,904);c.moveTo(390+k*20,936);c.lineTo(390+k*20,964);c.stroke()}
  for(let k=0;k<26;k++){if(R()<.3)continue;const x=394+(k%16)*20,y=k<16?880:940;c.fillStyle='rgba(0,0,0,.25)';rr(c,x+1,y+2,12,20,3);c.fill();c.fillStyle=pickR(R,['#e0473f','#2a6fd6','#f4f6fa','#33415c','#26a269','#c9cfd6']);rr(c,x,y,12,20,3);c.fill();c.fillStyle='rgba(20,30,50,.55)';c.fillRect(x+2,y+5,8,4)}
  bld(c,1300,872,140,70,44,'#2a3f5f','#8fa7c7',4);c.fillStyle='#ff7a1a';c.fillRect(1300,872,140,4);txt(c,'PORT AUTHORITY',1370,900,'#fff',12);
  bld(c,760,880,150,60,18,'#d9d2c3','#a89b83',4);txt(c,'CANTEEN',835,905,'#5a4a2e',11);
  for(let k=0;k<3;k++){const x=1490+k*0,y=886+k*0;}
  for(const [x,y] of [[960,890],[1500,880],[1550,920],[990,940],[1200,960],[1240,895],[720,970],[30,980],[350,975]])tree(c,x,y,10+R()*6);
  for(let i=0;i<3;i++){dot(c,1015+i*58+4,895+6,22,'rgba(0,0,0,.2)');dot(c,1015+i*58,895,22,'#eef1f5');dot(c,1015+i*58,895,14,'#dde2e8');dot(c,1015+i*58,895,3,'#8a94a6')}
  // Rooftop ventilation, solar panels, road crossings and light poles.
  for(let j=0;j<6;j++){c.fillStyle='#a5adb3';c.fillRect(55+j*45,880,18,9);c.strokeStyle='#6a747d';c.strokeRect(55+j*45,880,18,9);}
  for(let j=0;j<S.ops.solar;j++){const x=770+j*25;c.fillStyle='#244b72';c.fillRect(x,883,22,18);c.strokeStyle='#83b1d0';c.strokeRect(x,883,22,18);c.beginPath();c.moveTo(x+11,883);c.lineTo(x+11,901);c.stroke();}
  for(let x=130;x<W;x+=180){c.fillStyle='#414c55';c.fillRect(x,681,3,14);c.fillStyle='#e5e9ed';c.fillRect(x-4,679,11,3);}
  for(let j=0;j<6;j++){c.fillStyle='#d6d8d4';c.fillRect(1430+j*5,700,3,48);}
  // Industrial roof seams, skylights, loading doors and bollards.
  c.strokeStyle='rgba(75,85,90,.25)';c.lineWidth=.8;for(let x=48;x<338;x+=12){c.beginPath();c.moveTo(x,891);c.lineTo(x,944);c.stroke();}for(let j=0;j<6;j++){const x=56+j*46;c.fillStyle='#34434b';c.fillRect(x,947,30,16);for(let y=949;y<962;y+=3){c.fillStyle='#69767c';c.fillRect(x+1,y,28,1);}dot(c,x-3,963,2,'#e9b43a');dot(c,x+33,963,2,'#e9b43a');}
  for(let x=24;x<W;x+=48){c.fillStyle='#a29f95';c.fillRect(x,QY+12,1,90);}
  // tractor depot
  c.fillStyle='rgba(255,255,255,.07)';c.fillRect(10,418,96,270);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;for(let k=0;k<=15;k++){c.beginPath();c.moveTo(12,420+k*17.5);c.lineTo(104,420+k*17.5);c.stroke()}txt(c,'DEPOT',58,412,'rgba(255,255,255,.45)',10)
}
const pickR=(R,a)=>a[Math.floor(R()*a.length)];
function tree(c,x,y,r){dot(c,x+r*.5,y+r*.6,r,'rgba(0,0,0,.2)');dot(c,x,y,r,'#3f7a35');dot(c,x-r*.3,y-r*.3,r*.55,'#5c9a4b');dot(c,x+r*.35,y-r*.2,r*.48,'#4c8b40');dot(c,x-r*.15,y+r*.35,r*.5,'#397435')}

// ---------- ships ----------
function drawShip(c,s){c.save();c.translate(s.x,s.y);c.rotate(s.h+Math.PI);// local: bow at -x
  const L=s.len,Wd=s.wid;
  // wake while moving
  if(s.st!=='moored'&&s.st!=='wait'){c.save();c.translate(L/2-6,0);wake(c,150,Wd*.8,110);c.restore();c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=1.6;c.lineCap='round';for(const sg of [-1,1]){c.beginPath();c.moveTo(-L/2+2,0);c.quadraticCurveTo(-L/2+16,sg*Wd*.55,-L/2+46,sg*Wd*.72);c.stroke()}}
  c.fillStyle='rgba(0,20,40,.28)';hull(c,L,Wd,6,8);c.fill();
  c.fillStyle=s.hull;hull(c,L,Wd,0,0);c.fill();
  c.fillStyle=s.gold?'#f7e29a':s.sky?'#ffc72c':'#c43a3a';hull(c,L-6,Wd-6,0,0);c.fill();
  c.fillStyle=s.gold?'#e8c55a':'#3b4352';hull(c,L-9,Wd-9,0,0);c.fill();
  // superstructure at the stern
  const sx=L/2-30;c.fillStyle='rgba(0,0,0,.25)';c.fillRect(sx-2,-Wd/2+6,18,Wd-8);c.fillStyle='#f4f6fa';c.fillRect(sx-4,-Wd/2+4,18,Wd-8);c.fillStyle='#1e2f48';c.fillRect(sx-3,-Wd/2+5,3,Wd-10);
  c.fillStyle=s.gold?'#d9a520':s.sky?'#ffc72c':'#e0473f';c.fillRect(sx+8,-4,6,8);
  // Bridge windows, radar, mooring gear and deck safety markings.
  c.fillStyle='#8db9d0';for(let j=0;j<5;j++)c.fillRect(sx-2,-Wd/2+7+j*(Wd-14)/5,5,3);
  c.fillStyle='#b9c3ce';c.fillRect(sx+3,-1,12,2);dot(c,sx+9,0,2,'#ffffff');
  for(const sy of [-1,1]){dot(c,-L/2+25,sy*Wd*.2,3,'#9ca7b4');c.fillStyle='#f0cf76';c.fillRect(-L/2+36,sy*(Wd/2-4),L-75,1);}
  // Raised forecastle, anchor winches, hatch coamings and navigation lights.
  c.fillStyle='#65747a';hull(c,L*.24,Wd*.72,-L*.34,0);c.fill();
  for(const sy of [-1,1]){dot(c,-L/2+32,sy*Wd*.23,4,'#26343c');dot(c,-L/2+32,sy*Wd*.23,2,'#a7b4b9');dot(c,sx+3,sy*(Wd/2-5),1.8,sy<0?'#e74b42':'#49cf83');}
  c.strokeStyle='#b9c4c7';c.lineWidth=.8;for(const sy of [-1,1]){c.beginPath();c.moveTo(-L/2+42,sy*(Wd/2-2));c.lineTo(L/2-4,sy*(Wd/2-2));c.stroke();}
  c.fillStyle='#343e48';c.fillRect(sx+8,-6,9,12);c.fillStyle='#8999a1';c.fillRect(sx+9,-5,6,3);
  c.restore();
  // deck boxes (drawn in world space so the grid lines up with the cranes)
  for(let i=0;i<s.total;i++){const p=deckPos(s,i),bw=(s.len-46)/s.cols;const w=bw-2,h=(s.wid-10)/s.rows-1.5;
    if(s.deck[i])boxTop(c,p.x-w/2,p.y-h/2,w,h,s.deck[i]);else{// empty bay: a steel hatch cover with stiffener ridges
      c.fillStyle='#4e5866';c.fillRect(p.x-w/2,p.y-h/2,w,h);c.fillStyle='rgba(255,255,255,.12)';for(let k=1;k<4;k++)c.fillRect(p.x-w/2+1,p.y-h/2+k*h/4,w-2,.8);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(p.x-w/2,p.y+h/2-1.2,w,1.2);c.fillStyle='#f0cf76';c.fillRect(p.x-w/2+1,p.y-h/2+1,1.4,1.4)}}
}
function hull(c,L,Wd,ox,oy){c.beginPath();c.moveTo(-L/2+ox,oy);c.quadraticCurveTo(-L/2+18+ox,-Wd/2+oy,-L/2+40+ox,-Wd/2+oy);c.lineTo(L/2-4+ox,-Wd/2+oy);c.quadraticCurveTo(L/2+ox,-Wd/2+oy,L/2+ox,-Wd/2+4+oy);c.lineTo(L/2+ox,Wd/2-4+oy);c.quadraticCurveTo(L/2+ox,Wd/2+oy,L/2-4+ox,Wd/2+oy);c.lineTo(-L/2+40+ox,Wd/2+oy);c.quadraticCurveTo(-L/2+18+ox,Wd/2+oy,-L/2+ox,oy);c.closePath()}
function drawShipMoving(c,s){// ships under way are drawn rotated as a whole
  if(s.st==='moored'){drawShip(c,s);return}
  c.save();c.translate(s.x,s.y);c.rotate(s.h-Math.PI);c.translate(-s.x,-s.y);drawShip(c,Object.assign({},s,{h:Math.PI}));c.restore()}

// ---------- cranes ----------
function drawCrane(c,cr){const K=craneCols();const x=cr.x,y0=QY-92,y1=QY+82;
  // shadow on the ground/water
  c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x-5+10,y0+14,10,y1-y0);
  // legs and sill beams
  for(const lx of [-15,15]){c.fillStyle=K.e;c.fillRect(x+lx-3,QY+3,6,58);c.fillStyle=K.a;c.fillRect(x+lx-2.5,QY+4,5,56)}
  c.fillStyle=K.d;c.fillRect(x-18,QY+5,36,5);c.fillRect(x-18,QY+54,36,5);
  // boom
  const g=c.createLinearGradient(x-6,0,x+6,0);g.addColorStop(0,K.b);g.addColorStop(1,K.c);c.fillStyle=g;c.fillRect(x-6,y0,12,y1-y0);
  c.strokeStyle='rgba(90,40,10,.6)';c.lineWidth=.8;for(let y=y0+6;y<y1;y+=9){c.beginPath();c.moveTo(x-6,y);c.lineTo(x+6,y+9);c.stroke()}
  c.fillStyle='#f4f6fa';c.fillRect(x-7,y0,14,3);
  // machinery house and cab
  bld(c,x-11,QY+30,22,20,6,'#f4f6fa','#c6ccd4',2,false);
  // Walkways, cross bracing, access ladder and cable reels.
  c.strokeStyle=K.f;c.lineWidth=1.4;for(let y=QY+8;y<QY+50;y+=12){c.beginPath();c.moveTo(x-15,y);c.lineTo(x+15,y+12);c.moveTo(x+15,y);c.lineTo(x-15,y+12);c.stroke()}
  c.fillStyle='#f8d37a';c.fillRect(x+8,y0,2,y1-y0);for(let y=y0;y<y1;y+=5)c.fillRect(x+7,y,5,1);dot(c,x-7,QY+42,4,'#38434d');
  // trolley + spreader + box
  for(const dx of [-15,15]){for(const yy of [QY+6,QY+56]){c.fillStyle='#28343d';c.fillRect(x+dx-5,yy-3,10,6);c.fillStyle='#9aa5ad';c.fillRect(x+dx-3,yy-2,6,2);}}c.fillStyle='#345567';c.fillRect(x-9,QY+32,17,5);c.strokeStyle='#ffe0a1';c.lineWidth=.8;c.strokeRect(x-13,QY+29,26,23);
  const ty=cr.ty;c.fillStyle='#2b3140';c.fillRect(x-8,ty-6,16,12);
  if(cr.box)boxTop(c,x-10,ty-14,20,28,cr.box,1);
  c.strokeStyle='#ffd24a';c.lineWidth=1.4;c.strokeRect(x-10,ty-14,20,28);
}

// ---------- vehicles ----------
function drawTractor(c,t){c.save();c.translate(t.x,t.y);c.rotate(t.h);
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-15,-5,34,13);
  c.fillStyle='#3a3f48';c.fillRect(-17,-6,24,12);
  if(t.carry)boxTop(c,-18,-7,26,14,t.carry);
  vehicleWheels(c,-15,17,6);c.fillStyle='#f2b31b';rr(c,8,-6,10,12,2);c.fill();c.fillStyle='#1d2a3c';c.fillRect(14,-4.5,3,9);cabDetail(c,8,10);c.restore()}
function drawTruck(c,k){c.save();c.translate(k.x,k.y);c.rotate(k.h);
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-20,-5,46,14);c.fillStyle='#2f343c';c.fillRect(-22,-6,32,12);
  if(k.carry)boxTop(c,-24,-7,34,14,k.carry);
  vehicleWheels(c,-20,23,6);c.fillStyle=k.col;rr(c,11,-6.5,13,13,2);c.fill();c.fillStyle='#1d2a3c';c.fillRect(20,-5,3,10);cabDetail(c,11,13);c.restore()}
function cabDetail(c,x,w){c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+1,-5,w-3,2);c.fillStyle='#273943';c.fillRect(x+2,-7,4,2);c.fillRect(x+2,5,4,2);c.fillStyle='#c6d2d7';c.fillRect(x+w-1,-4,1,8);c.fillStyle='#ffebba';c.fillRect(x+w,-5,1.5,2);c.fillRect(x+w,3,1.5,2);c.fillStyle='#a93232';c.fillRect(x-1,-5,1,2);c.fillRect(x-1,3,1,2)}
function vehicleWheels(c,a,b,y){for(const x of [a,a+5,b-5])for(const sy of [-1,1]){c.fillStyle='#171c24';rr(c,x,sy*y-1.5,5,3,1);c.fill();c.fillStyle='#8a949e';c.fillRect(x+1,sy*y-1,2,2)}c.fillStyle='#ffe8aa';c.fillRect(b, -4,2,2);c.fillRect(b,2,2,2)}
function drawTrain(c,r){const y=RAIL_Y;
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(r.x+4,y-6,60,16);c.fillStyle='#e0473f';rr(c,r.x,y-9,62,18,4);c.fill();c.fillStyle='#f2b31b';c.fillRect(r.x,y-2,62,4);c.fillStyle='#1d2a3c';c.fillRect(r.x+2,y-7,8,14);
  c.fillStyle='#303944';for(let j=0;j<6;j++)c.fillRect(r.x+20+j*5,y-6,2,12);c.fillStyle='#e9edf0';c.fillRect(r.x+1,y-6,2,3);c.fillRect(r.x+1,y+3,2,3);
  c.fillStyle='#aeb9bd';c.fillRect(r.x+13,y-7,3,14);for(const dx of [20,40]){dot(c,r.x+dx,y,4,'#303943');dot(c,r.x+dx,y,2.5,'#77858d');}c.fillStyle='#f4d5a1';c.fillRect(r.x+59,y-6,2,3);c.fillRect(r.x+59,y+3,2,3);
  for(let k=0;k<r.cars;k++){const x=r.x+70+k*62;c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+3,y-5,58,14);c.fillStyle='#4a5260';c.fillRect(x,y-7,58,14);c.fillStyle='#232b34';c.fillRect(x+58,y-2,4,4);for(const z of [5,48]){c.fillRect(x+z,y-9,7,3);c.fillRect(x+z,y+6,7,3);}
    for(let j=0;j<2;j++){const i=k*2+j;if(i<r.n&&!flyBoxes.some(f=>f.r===r&&f.i===i))boxTop(c,x+1+j*29,y-8,27,16,r.colors?.[i]||'#2a6fd6')}}}

// ---------- the frame ----------
let lastT=performance.now(),uiT=0;
function frame(now){requestAnimationFrame(frame);let dt=(now-lastT)/1000;lastT=now;
  if(dt>1)dt=0;dt=Math.min(dt,.1);
  if(started&&!document.hidden){step(dt);uiT-=dt;if(uiT<=0){uiT=.25;updHud()}}
  render(now/1000)}
function render(t){const c=ctx;
  const sig=[S.ops.solar,nBerths(),lv('yard'),lv('rail'),nLanes(),Math.round(Math.log2(Math.min(2,Math.max(1,CAM.s*dpr*1.05)))*4)].join('|');if(sig!==statSig){drawStatic();statSig=sig}
  c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle='#15507f';c.fillRect(0,0,cw,ch);
  c.translate(cw/2,ch/2);c.scale(CAM.s,CAM.s);c.translate(-CAM.x,-CAM.y);
  c.drawImage(stat,0,0,W,H);drawRegionTint(c);
  // water glints
  c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1.5;for(let i=0;i<26;i++){const x=(i*173+t*14)%(W+80)-40,y=(i*61)%(QY-40)+14,l=10+(i%3)*8;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y);c.stroke()}
  drawTugBerth(c);drawBillboard(c);drawDrift(c,t);
  if(cruise)drawCruise(c);
  for(const s of ships)drawShipMoving(c,s);
  drawPilot(c);drawTugs(c);drawReqs(c,t);
  // ships waiting: a call button
  const fb=freeBerth();for(const s of ships)if(s.st==='wait'&&fb>=0&&!lv('master')){const pul=1+Math.sin(t*5)*.06;c.save();c.translate(s.x,s.y-s.wid/2-22);c.scale(pul/Math.max(.6,CAM.s),pul/Math.max(.6,CAM.s));c.fillStyle='#ff7a1a';rr(c,-58,-15,116,30,15);c.fill();c.fillStyle='#a84800';c.fillRect(-6,14,12,4);txt(c,'TAP TO BERTH',0,1,'#2a1300',13);c.restore()}
  // yard boxes
  for(const s of slots){if(!s.h)continue;const p=slotPos(s.b,s.s);for(let k=0;k<s.h;k++)boxTop(c,p.x-12-k*1.5,p.y-16-k*2.5,24,32,s.c[k],k)}
  for(const b of aprons)for(const a of b||[])boxTop(c,a.x-10,APRON_Y-14,20,28,a.col);
  for(const r of trains)drawTrain(c,r);
  if(trains.some(r=>r.st==='load')){const r=trains[0],q=carPos(r,Math.max(0,r.n-1));const x=q.x;c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x-14,778,52,8);c.fillStyle='#2a6fd6';c.fillRect(x-26,770,52,7);c.fillRect(x-26,846,52,7);c.fillStyle='#1e57ad';c.fillRect(x-26,770,6,83);c.fillRect(x+20,770,6,83);c.fillStyle='#2b3140';c.fillRect(x-8,RAIL_Y-8,16,16)}
  drawWorkers(c);
  for(const k of trucks)drawTruck(c,k);
  for(const t2 of tractors)drawTractor(c,t2);
  for(const f of flyBoxes){const k=ease(f.t),x=lerp(f.x0,f.x1,k),y=lerp(f.y0,f.y1,k)-Math.sin(k*Math.PI)*40;boxTop(c,x-12,y-8,24,16,f.col,1);if(f.t>.95){f.r.colors=f.r.colors||[];f.r.colors[f.i]=f.col}}
  drawRTGs(c);
  for(const cr of cranes)drawCrane(c,cr);
  drawOverdrive(c,t);drawJet(c);
  // gulls
  for(const g of gulls){const fl2=Math.sin(t*9+g.f)*4;c.strokeStyle='rgba(0,0,0,.15)';c.lineWidth=2;c.beginPath();c.moveTo(g.x+18-7,g.y+26+fl2*.3);c.lineTo(g.x+18,g.y+26);c.lineTo(g.x+18+7,g.y+26+fl2*.3);c.stroke();
    c.strokeStyle='#fff';c.beginPath();c.moveTo(g.x-7,g.y+fl2*.5);c.quadraticCurveTo(g.x-3,g.y-3,g.x,g.y);c.quadraticCurveTo(g.x+3,g.y-3,g.x+7,g.y+fl2*.5);c.stroke()}
  for(const f of fl){const a=1-f.t/1.4;c.globalAlpha=a;c.save();c.translate(f.x,f.y-f.t*40);const z=1/Math.max(.55,CAM.s);c.scale(z,z);c.font=F(900,16);c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.5)';c.textAlign='center';c.strokeText(f.txt,0,0);txt(c,f.txt,0,0,f.c,16);c.restore();c.globalAlpha=1}
  if(EV&&EV.k==='rush'){c.fillStyle=`rgba(255,200,61,${.06+.04*Math.sin(t*4)})`;c.fillRect(0,0,W,H)}
  // Day/night and weather overlay; UI remains bright and readable.
  const night=Math.max(0,-Math.cos(t/240*Math.PI)*.62-.08);// an 8-minute day, starting at middayc.fillStyle=`rgba(10,24,65,${night*.42})`;c.fillRect(0,0,W,H);
  if(night>.25){c.save();c.globalAlpha=night*.6;for(let x=130;x<W;x+=180){const light=c.createRadialGradient(x,687,1,x,687,22);light.addColorStop(0,'rgba(255,232,169,.8)');light.addColorStop(1,'rgba(255,232,169,0)');c.fillStyle=light;c.fillRect(x-22,665,44,44);}c.restore();}
  drawNightLights(c,night,t);drawFun(c,t);
  if(S.ops.weather===1){c.fillStyle='rgba(205,220,230,.22)';c.fillRect(0,0,W,H)}
  if(S.ops.weather===2){c.fillStyle='rgba(28,48,75,.22)';c.fillRect(0,0,W,H);c.strokeStyle='rgba(210,235,255,.35)';c.lineWidth=1; c.beginPath();for(let i=0;i<150;i++){const x=(i*113+t*170)%W,y=(i*79+t*340)%H;c.moveTo(x,y);c.lineTo(x-8,y+20)}c.stroke()}
  tutDraw(c,t);
}
function drawCruise(c){const x=cruise.x,y=cruise.y+20,L=300,Wd=50;c.save();c.translate(x,y);
  c.lineCap='round';for(const sg of [-1,1]){c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=3;c.beginPath();c.moveTo(-L/2+6,sg*Wd*.2);c.quadraticCurveTo(-L/2+50,sg*Wd*.8,L/2+110,sg*Wd*1.4);c.stroke()}c.fillStyle='rgba(255,255,255,.2)';c.fillRect(L/2,-Wd*.3,80,Wd*.6);
  c.fillStyle='rgba(0,20,40,.28)';hull(c,L,Wd,8,10);c.fill();c.fillStyle='#f4f6fa';hull(c,L,Wd,0,0);c.fill();c.fillStyle='#dfe6ee';hull(c,L-12,Wd-12,0,0);c.fill();
  c.fillStyle='#1d6fa5';rr(c,-60,-12,140,24,8);c.fill();dot(c,60,0,9,'#e0473f');dot(c,20,0,9,'#e0473f');c.fillStyle='#4fc3e8';rr(c,-110,-10,40,20,6);c.fill();for(let j=0;j<12;j++){for(const sy of [-1,1]){c.fillStyle='#e6c28a';rr(c,-65+j*12,sy*18-3,8,6,2);c.fill();}}c.strokeStyle='#ffffff';c.strokeRect(-105,-8,30,16);for(const sy of [-1,1]){c.fillStyle='#7296ac';for(let j=0;j<18;j++)c.fillRect(-90+j*11,sy*12-1,5,2);c.strokeStyle='#aab9c2';c.beginPath();c.moveTo(-110,sy*21);c.lineTo(140,sy*21);c.stroke();}c.fillStyle='#f9f6e9';for(let j=0;j<5;j++)c.fillRect(-100+j*5,-7,3,5);
  if(!cruise.tap){const z=1/Math.max(.6,CAM.s);c.scale(z,z);c.fillStyle='#3cc9ec';rr(c,-50,-62,100,28,14);c.fill();txt(c,'TAP: +3 GEMS',0,-48,'#022b3a',12)}
  c.restore()}
