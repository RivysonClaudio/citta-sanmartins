// ======== JOGO: controles, física, portas, elevador, visibilidade e câmera ========
const P={x:START[0],z:START[1],y:PAVE,n:0,tw:-1,vx:0,vz:0,vy:0,air:false,dir:START[2],flight:null,side:null,cab:null,swim:false,speed:0};
const clamp=THREE.MathUtils.clamp,sstep=THREE.MathUtils.smoothstep;
let yaw=START[2],pitch=-.1,goalPitch=null,first=false,sky2=false,indoor=false,zoomIn=2.7,zoomOut=4.6,runBtn=false,lastDrag=-9,clock=0;const keys={},stick={x:0,y:0};
const PIN=-.16,POUT=-.2;
// abertura: vista de longe dos prédios, que desce até o personagem; qualquer tecla ou clique pula
const INTRO_HOLD=2,INTRO_FLIGHT=4,INTRO_MAX_STEP=.05,INTRO_DRIFT=.05,INTRO_PITCH=-.5,INTRO_DISTANCE=92,INTRO_NEAR=6,INTRO_LOOK_AHEAD=5;
const INTRO_CENTER=new THREE.Vector3(18,11,-17);
let intro={t:0};document.body.classList.add('intro');
function endIntro(){if(!intro)return;intro=null;document.body.classList.remove('intro');}
for(const type of['keydown','pointerdown','wheel'])addEventListener(type,endIntro,{capture:true});
// correr: duas batidas na mesma tecla de andar; continua até soltar todas
const MOVE=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);let tapKey='',tapT=-1e9,dash=false,stopT=0;
addEventListener('keydown',e=>{if(paused)return;if(/^(Key[WASDVE]|Arrow|Shift|Space|Enter)/.test(e.code)){if(e.code==='Enter'&&document.activeElement&&document.activeElement!==document.body)return;e.preventDefault();if(!e.repeat){if(MOVE.has(e.code)){const n=e.timeStamp;if(tapKey===e.code&&n-tapT<350)dash=true;tapKey=e.code;tapT=n;}if(e.code==='KeyV')toggleView();if(e.code==='Space')jump();if(e.code==='KeyE'||e.code==='Enter')interact();}keys[e.code]=true;hideHelp();}});
addEventListener('keyup',e=>{keys[e.code]=false;});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;dash=false;});
let helpT=0;function hideHelp(){if(!helpT)helpT=setTimeout(()=>$('help').style.opacity=0,9000);}
// o pulo tem antecipação: o personagem agacha por JUMP_CROUCH segundos e só então sai do chão
const JUMP_CROUCH=.1;
let paused=false,pausedAt=0,expectedUnlock=false; // expectedUnlock: o próprio jogo soltou o mouse
let wantJump=-1,takeoffIn=0;function jump(){wantJump=.14;}
function toggleView(){first=!first;sky2=false;goalPitch=first?0:indoor?PIN:POUT;labels();}
const VIEWS=['1ª pessoa','3ª pessoa'],viewButtons=[];
const select=(buttons,index)=>buttons.forEach((b,i)=>b.classList.toggle('on',i===index));
function labels(){select(viewButtons,first?0:1);$('bSky').textContent=sky2?'Voltar':'Ver tudo';}
function toggleSky(){sky2=!sky2;goalPitch=sky2?-.5:indoor?PIN:POUT;if(!sky2)snap=true;labels();}
$('bJump').onpointerdown=e=>{e.preventDefault();jump();};
$('bRun').onclick=e=>{runBtn=!runBtn;e.currentTarget.style.background=runBtn?'#2f8f8a':'';};
$('act').onclick=e=>{e.currentTarget.blur();interact();};
const joy=$('joy'),knob=$('knob');let joyId=null;
const joyMove=e=>{const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/45,y=(e.clientY-r.top-r.height/2)/45;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}stick.x=x;stick.y=y;knob.style.transform=`translate(${x*40}px,${y*40}px)`;};
joy.onpointerdown=e=>{const n=e.timeStamp;if(n-tapT<400&&tapKey==='joy')dash=true;tapKey='joy';tapT=n;joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e);};joy.onpointermove=e=>{if(e.pointerId===joyId)joyMove(e);};
joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=()=>{joyId=null;stick.x=stick.y=0;knob.style.transform='';};
const ptr=new Map(),cv=R.domElement;let pinch=0;
// mouse: um clique na cena trava o cursor e o movimento passa a girar a câmera (Esc solta); no toque, continua arrastando
const mouseLocked=()=>document.pointerLockElement===cv;
const lockMouse=()=>cv.requestPointerLock()?.catch?.(()=>{}); // o navegador recusa se o pedido vier logo depois do Esc
const SENSITIVITY=[.55,1,1.7]; // giro da câmera em cada nível do menu
// suavização: o mouse só marca quanto falta girar, e a câmera percorre isso aos poucos
// SMOOTH_RATE = rapidez com que alcança o mouse em cada nível do menu (0 = na hora; quanto menor, mais suave)
const SMOOTH_RATE=[0,22,10],pending={yaw:0,pitch:0};
const pitchRange=()=>sky2?[-1.45,-.05]:[-1.35,1.4];
function followMouse(dt){const rate=SMOOTH_RATE[settings.smoothing],part=rate?1-Math.exp(-rate*dt):1,dy=pending.yaw*part,dp=pending.pitch*part;
  pending.yaw-=dy;pending.pitch-=dp;yaw+=dy;if(dp)pitch=clamp(pitch+dp,...pitchRange());}
function turnCamera(dx,dy){lastDrag=clock;goalPitch=null;const speed=SENSITIVITY[settings.sensitivity];const[low,high]=pitchRange();pending.yaw-=dx*.0046*speed;pending.pitch=clamp(pitch+pending.pitch-dy*.0038*speed,low,high)-pitch;if(!SMOOTH_RATE[settings.smoothing])followMouse(0);}
cv.onpointerdown=e=>{if(mouseLocked())return;if(e.pointerType==='mouse')lockMouse();ptr.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);if(document.activeElement)document.activeElement.blur();};
cv.onpointermove=e=>{if(mouseLocked()){turnCamera(e.movementX,e.movementY);return;}const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;return;}
  turnCamera(dx,dy);};
cv.onpointerup=cv.onpointercancel=e=>{ptr.delete(e.pointerId);pinch=0;};
function zoom(k){if(indoor)zoomIn=clamp(zoomIn*k,.5,5);else zoomOut=clamp(zoomOut*k,.5,16);}
addEventListener('wheel',e=>paused||zoom(Math.exp(e.deltaY*.0011)),{passive:true});
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);});
// ---- mundo
const inTower=(x,lz)=>x>0&&x<LEN&&lz>-HALF&&lz<HALF||x>14.6&&x<18.95&&lz>-6.1&&lz<=-HALF;
const toLt=(z,t)=>FZ[t]*(z-TZ[t]),toL=z=>toLt(z,ctw),toW=lz=>TZ[ctw]+FZ[ctw]*lz;
const towerAt=(x,z)=>TZ.findIndex((tz,t)=>inTower(x,toLt(z,t)));
// de fora, a torre "ativa" é a mais próxima; no meio do caminho entre duas, é a que está na frente da câmera
const nearTower=z=>{const fz=-Math.cos(yaw),d=TZ.map(tz=>Math.abs(z-tz)),k=d.findIndex(v=>v<HALF+2.4);if(k>=0)return k;return d.map((v,i)=>v-6*fz*Math.sign(TZ[i]-z)).reduce((b,v,i,a)=>v<a[b]?i:b,0);};
let ctw=0,cn=0; // torre e andar representados pelo modelo
const activeUse=u=>u==='*'||(u==='A')===(ctw===0&&cn===0)&&u!=='G'||u==='G'&&cn===0;
const lazerOn=()=>ctw===0&&cn===0;
const zoneList=Object.values(Z);
function zoneAt(x,lz){if(!inTower(x,lz))return'OUT';for(const z of zoneList)if(z.id!=='C'&&activeUse(z.use))for(const r of z.rects)if(x>=r[0]&&x<=r[2]&&lz>=r[1]&&lz<=r[3])return z.id;return'C';}
// ---- colisores: [x1,z1,x2,z2,y0,y1] em coordenadas do mundo, só perto do personagem
const RAD=.18,NEAR=[];
function gather(rad){const L=NEAR;L.length=0;const tz=TZ[ctw],fy=cn*FH,add=(S,dz,dy)=>{const F=FZ[ctw],pz=F*(P.z-dz);for(const r of S)if(P.x>r[0]-rad&&P.x<r[2]+rad&&pz>r[1]-rad&&pz<r[3]+rad)L.push([r[0],F>0?r[1]+dz:dz-r[3],r[2],F>0?r[3]+dz:dz-r[1],r[4]+dy,r[5]+dy]);};
  if(P.tw<0||cn===0)for(const r of out.sol)if(P.x>r[0]-rad&&P.x<r[2]+rad&&P.z>r[1]-rad&&P.z<r[3]+rad)L.push([r[0],r[1],r[2],r[3],-1,r[4]]);
  if(P.tw>=0||Math.abs(P.z-tz)<HALF+rad+1){if(!P.flight){for(const z of zoneList)if(z.sol.length&&activeUse(z.use)&&z.id!=='S')add(z.sol,tz,fy);add(parts[lazerOn()?'sulA':'sulT'].sol,tz,fy);add(parts[cn?'fimJ':'fimP'].sol,tz,fy);}
    add(Z.S.sol,tz,fy);
    if(cn===0&&!P.flight)add([[17.48,-3.32,18.79,-3.2,0,3]],tz,fy);if(cn===12&&!P.flight)add([[14.94,-3.32,16.25,-3.2,0,3]],tz,fy);
    if(!P.flight)for(const d of DOORS)if(!d.fixed&&d.open<.6&&activeUse(d.use))add([[...d.r,0,2.13]],tz,fy);
    if(!P.flight)for(const d of DOORS)if(d.leaf&&activeUse(d.use))add([[...d.leaf,0,2.1]],tz,fy);
    for(const l of lifts){const o=l.here?l.open:0;if(o<.75)add([[16.86,l.d0,17,l.d1,0,2.13]],tz,fy);}}
  TZ.forEach((z,i)=>{const s0=FZ[i]>0?z-6.1:z+HALF,s1=FZ[i]>0?z-HALF:z+6.1;if(i!==ctw||P.tw<0&&cn!==0)L.push([0,z-HALF,LEN,z+HALF,0,37],[14.6,s0,18.95,s1,0,37]);else if(P.tw<0)L.push([0,z-HALF,LEN,z+HALF,2.6,37],[14.6,s0,18.95,s1,-1,37]);});
  return L;}
const free=(x,z,L,fy=P.y)=>{if(x<WORLD[0]+.3||x>WORLD[2]-.3||z<WORLD[1]+.3||z>WORLD[3]-.3)return false;for(const[a,b,c,d,y0,y1]of L)if(y0<fy+1.6&&y1>fy+.28&&Math.hypot(x-Math.max(a,Math.min(x,c)),z-Math.max(b,Math.min(z,d)))<RAD)return false;return true;};
// distância livre de um ponto numa direção (caixas infladas por r)
const lo=[0,0,0],hi=[0,0,0];
function cast(ox,oy,oz,dx,dy,dz,max,L,r=.13,yMin=-1e9,yMax=1e9){let best=max;if(dy<-1e-4&&oy>yMin)best=Math.min(best,(yMin-oy)/dy);if(dy>1e-4&&oy<yMax)best=Math.min(best,(yMax-oy)/dy);
  for(const b of L){let t0=0,t1=best,k=true;for(let i=0;i<3;i++){const o=i===0?ox:i===1?oy:oz,d=i===0?dx:i===1?dy:dz,a=(i===0?b[0]:i===1?b[4]:b[1])-r,c=(i===0?b[2]:i===1?b[5]:b[3])+r;if(Math.abs(d)<1e-6){if(o<a||o>c){k=false;break;}continue;}let u=(a-o)/d,v=(c-o)/d;if(u>v){const t=u;u=v;v=t;}if(u>t0)t0=u;if(v<t1)t1=v;if(t0>t1){k=false;break;}}
    if(k&&t0>1e-4&&t0<best)best=t0;}return Math.max(0,best);}
// ---- escada: altura contínua (corpo) e altura exata do degrau (pés)
function stairRamp(x,lz){const a=clamp((SZ[0]+.5*TL-lz)/TL,0,6),b=clamp((x-SX[1]+.5*TT)/TT,0,5),c=clamp((lz-SZ[1]+.5*TL)/TL,0,6);if(x<SX[1])return a+(lz<SZ[1]?b:0);if(x<=SX[2])return 6+b;return lz<SZ[1]?6+b+c:11+c;}
function stairStep(x,lz){if(x<SX[1])return lz>SZ[0]?0:lz>SZ[1]?Math.floor((SZ[0]-lz)/TL)+1:6;if(x<=SX[2])return 6+Math.min(4,Math.floor((x-SX[1])/TT)+1);return lz<SZ[1]?11:lz>SZ[0]?17:12+Math.min(4,Math.floor((lz-SZ[1])/TL));}
function stepH(x,z){const k=P.flight?P.flight.k:P.n,lz=toLt(z,Math.max(0,P.tw));if(!P.flight)return P.n*FH;return k*FH+RISE*stairStep(clamp(x,SX[0]+.01,SX[3]-.01),Math.max(lz,SZ[2]+.01));}
const stairNow={x:0,z:0,dir:0,base:0,ground:stepH};
function move(dt){
  followMouse(dt);clock+=dt;const k=(a,b)=>keys[a]||keys[b]?1:0;let ix=k('KeyD','ArrowRight')-k('KeyA','ArrowLeft')+stick.x,iy=k('KeyS','ArrowDown')-k('KeyW','ArrowUp')+stick.y,m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m;m=1;}if(sky2||intro||m<.1)m=ix=iy=0;
  if(m)stopT=0;else if((stopT+=dt)>.16)dash=false;const run=dash||keys.ShiftLeft||keys.ShiftRight||runBtn,top=P.swim?1.25:P.flight?(run?1.75:1.12):run?(indoor?3.3:4.5):(indoor?1.5:1.8),c=Math.cos(yaw),s=Math.sin(yaw);
  const tx=(ix*c+iy*s)*top,tz=(-ix*s+iy*c)*top,acc=P.air?2.2:m?9:12,q=1-Math.exp(-acc*dt);P.vx+=(tx-P.vx)*q;P.vz+=(tz-P.vz)*q;
  const L=gather(1.2),ox=P.x,oz=P.z,n=Math.max(1,Math.ceil(Math.hypot(P.vx,P.vz)*dt/.08));for(let i=0;i<n;i++){const dx=P.vx*dt/n,dz=P.vz*dt/n;if(free(P.x+dx,P.z+dz,L)){P.x+=dx;P.z+=dz;continue;}
    if(free(P.x+dx,P.z,L))P.x+=dx;else if(Math.abs(dx)>Math.abs(dz)*2){for(const o of[.12,-.12])if(free(P.x+dx*3,P.z+o,L)&&free(P.x,P.z+Math.sign(o)*Math.abs(dx)*.7,L)){P.z+=Math.sign(o)*Math.abs(dx)*.7;break;}}
    if(free(P.x,P.z+dz,L))P.z+=dz;else if(Math.abs(dz)>Math.abs(dx)*2){for(const o of[.12,-.12])if(free(P.x+o,P.z+dz*3,L)&&free(P.x+Math.sign(o)*Math.abs(dz)*.7,P.z,L)){P.x+=Math.sign(o)*Math.abs(dz)*.7;break;}}}
  const sp=Math.hypot(P.x-ox,P.z-oz)/Math.max(dt,1e-3);P.speed+=(sp-P.speed)*(1-Math.exp(-14*dt));
  if(first&&camD<.5&&!sky2)P.dir=yaw;else if(m>.1||(sp>.6&&P.air)){const w=Math.atan2(-P.vx,-P.vz);let d=w-P.dir;d=Math.atan2(Math.sin(d),Math.cos(d));const max=(P.air?3:11)*dt;P.dir+=clamp(d*(1-Math.exp(-13*dt)),-max,max);}
  if(!first&&!sky2&&m>.3&&clock-lastDrag>1.4&&!ptr.size)yaw-=ix*dt*(indoor?.8:.55); // a câmera acompanha as curvas
  if(!P.cab&&!P.flight)P.tw=towerAt(P.x,P.z);
  let g=P.n*FH;P.swim=false;
  if(P.tw>=0){const lz=toLt(P.z,P.tw);
    if(!P.flight&&!P.cab&&P.x>SX[0]&&P.x<SX[3]&&lz<SZ[0]+.45*TL){if(P.x<16.6&&P.n<12)P.flight={k:P.n};else if(P.x>17&&P.n>0)P.flight={k:P.n-1};}
    if(P.flight){g=P.flight.k*FH+RISE*stairRamp(P.x,lz);if(lz>SZ[0]+.55*TL){P.n=P.flight.k+(P.x>16.8?1:0);P.flight=null;g=P.n*FH;}else P.n=P.flight.k+(P.y>P.flight.k*FH+(P.n>P.flight.k?1.2:1.7)?1:0);}
    P.inPool=false;
  }else{P.n=0;g=groundOut(P.x,P.z);const po=POOLS.find(q=>inR(q,P.x,P.z));P.inPool=false;if(po){if(po[4]>1){g=WATER-po[4];P.inPool=true;}else g=WATER-po[4];}}
  if(P.cab)g=P.cab.y;
  const canJump=!P.air&&!P.flight&&!sky2&&!intro&&!P.cab&&!P.inPool;wantJump-=dt;if(!canJump)takeoffIn=0;
  if(takeoffIn>0){takeoffIn-=dt;if(takeoffIn<=0){P.vy=indoor?2.7:3.7;P.air=true;}}else if(wantJump>0&&canJump){takeoffIn=JUMP_CROUCH;wantJump=-1;}
  if(P.inPool){if(P.y>g+.02){P.vy-=(P.y>WATER-.5?11:-6)*dt;P.vy=Math.max(P.vy,-2.6);if(P.y<WATER-.5)P.vy*=Math.exp(-3*dt);P.y+=P.vy*dt;P.air=P.y>WATER-.35;if(P.y<WATER-.2&&!P.wet){P.wet=true;splash(P.x,P.z);}if(P.vy>0&&P.y>g+.3)P.vy=-.4;}else{P.y+=(g-P.y)*(1-Math.exp(-5*dt));P.vy=0;P.air=false;}P.swim=P.y<WATER-.75;}
  else{if(P.wet){P.wet=false;splash(P.x,P.z,.5);}
    if(P.air||P.y>g+.42){P.air=true;P.vy-=11.5*dt;P.y+=P.vy*dt;if(P.y<=g&&P.vy<0){P.y=g;A.landV+=Math.min(5.5,-P.vy*1.15);P.vy=0;P.air=false;}}
    else P.y+=(g-P.y)*(1-Math.exp(-(P.flight?26:P.y<g?13:16)*dt));}
  if(P.cab)P.y=P.cab.y;
  Object.assign(stairNow,{x:P.x,z:P.z,dir:P.dir,base:P.y});
  animate(dt,{speed:P.speed,air:P.air,vy:P.vy,swim:P.swim,swimY:WATER-.16-.44*(1-A.crawl)-P.y-.95,stair:!!P.flight,dir:P.dir,crouch:takeoffIn>0,aim:m?Math.atan2(-tx,-tz):undefined,wantSpeed:m*top,lookYaw:yaw,lookUp:clamp(pitch-(first?0:-.1),-.35,1.1),...stairNow});
}
// ---- respingos
const drops=[],dropM=new THREE.InstancedMesh(new THREE.SphereGeometry(.022,6,5),new THREE.MeshStandardMaterial({color:0xe8fbff,roughness:.1,envMapIntensity:1}),60);dropM.frustumCulled=false;dropM.count=0;EXT.add(dropM);
const rings=[0,1,2,3].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));m.visible=false;EXT.add(m);return{m,t:9};});let ringT=0;
function ring(x,z){const r=rings.reduce((a,b)=>a.t>b.t?a:b);r.t=0;r.m.position.set(x,WATER+.012,z);r.m.visible=true;}
function splash(x,z,k=1){ring(x,z);for(let i=0;i<26*k;i++){const a=Math.random()*6.28,v=.6+Math.random()*1.5;drops.push([x,WATER,z,Math.cos(a)*v,2+Math.random()*2.6,Math.sin(a)*v]);}while(drops.length>60)drops.shift();}
const dm=new THREE.Matrix4();function fx(dt){for(let i=drops.length-1;i>=0;i--){const d=drops[i];d[4]-=9.8*dt;d[0]+=d[3]*dt;d[1]+=d[4]*dt;d[2]+=d[5]*dt;if(d[1]<WATER-.05)drops.splice(i,1);}dropM.count=drops.length;drops.forEach((d,i)=>dropM.setMatrixAt(i,dm.makeTranslation(d[0],d[1],d[2])));dropM.instanceMatrix.needsUpdate=true;
  if(P.swim&&(ringT-=dt)<0){ring(P.x-Math.sin(P.dir)*.3,P.z-Math.cos(P.dir)*.3);ringT=P.speed>.3?.5:1.1;}for(const r of rings){if(r.t>1.6){r.m.visible=false;continue;}r.t+=dt;const s=.25+r.t*.85;r.m.scale.set(s,1,s);r.m.material.opacity=.42*(1-r.t/1.6);}
  waterN.offset.set(clock*.018,clock*.011);swings.forEach(s=>s.g.rotation.x=Math.sin(clock*1.7+s.i*1.3)*.13);}
// ---- E: só a porta do apartamento e o elevador. Cada um tem uma animação fixa, sempre igual
let target=null,act=null;const yawTo=(x,z)=>Math.atan2(-x,-z),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),smo=THREE.MathUtils.smootherstep;
function resetDoors(){for(const d of DOORS)if(!d.fixed){d.open=d.k=d.lv=0;}for(const l of lifts){l.ov=l.open=0;l.hold=0;if(!P.cab&&l.to===null)l.queue=null;}}
const lineFree=(x,z)=>{const L=gather(1.8),w=toW(z);for(let i=1;i<=8;i++)if(!free(P.x+(x-P.x)*i/8,P.z+(w-P.z)*i/8,L))return false;return true;};
// planeja a cena da porta: N = sentido da passagem, c = da dobradiça para a maçaneta
function doorPlan(d){const lz=toL(P.z),sd=Math.sign((P.x-d.cx)*d.n[0]+(lz-d.cz)*d.n[1])||1,N=[-sd*d.n[0],-sd*d.n[1]],pull=sd>0,at=(u,v)=>[d.cx+N[0]*u+d.c[0]*v,d.cz+N[1]*u+d.c[1]*v];return{type:'door',d,N,c:d.c,pull,at,sd,hand:FZ[ctw]*(-N[1]*d.c[0]+N[0]*d.c[1])>0?'R':'L',A:at(pull?-.46:-.42,pull?.04:0)};}
function liftPlan(l){const F=FZ[ctw];return{type:'press',l,N:[-1,0],c:[0,-F],hand:'R',A:[17.46,3.125+F*.165]};}
function findTarget(){target=null;if(act&&act.phase==='seated'){target={t:'Levantar'};return;}if(sky2||intro||act||P.swim||P.air||P.tw<0||P.cab||P.flight)return;const lz=toL(P.z),me=zoneAt(P.x,lz);let best=1.4;const fx_=-Math.sin(first?yaw:P.dir),fz=-FZ[ctw]*Math.cos(first?yaw:P.dir),cx=-Math.sin(yaw),cz=-FZ[ctw]*Math.cos(yaw);
  const test=(x,z,o,reach)=>{const dx=x-P.x,dz=z-lz,d=Math.hypot(dx,dz);if(d>reach||d>best)return;const face=d<.3?1:Math.max((dx*fx_+dz*fz)/d,(dx*cx+dz*cz)/d);if(face>.3){const pl=o.mk();if(lineFree(...pl.A)){best=d;target={t:o.t,pl};}}};
  for(const d of DOORS)if(!d.fixed&&d.open===0&&activeUse(d.use)&&(me===d.za||me===d.zb))test(clamp(P.x,d.r[0]+.15,d.r[2]-.15),d.cz,{t:'Abrir a porta',mk:()=>doorPlan(d)},1.3);
  for(const s of SEATS)if(activeUse(s.use)&&zoneAt(s.x,s.z)===me){const plan=sitPlan(s);test(plan.A[0],plan.A[1],{t:'Sentar',mk:()=>plan},SIT_REACH);}
  if(me==='C')for(const l of lifts){if(l.here&&l.ov>0||l.queue===cn||l.to===cn*FH)continue;if(lifts.some(o=>o!==l&&(o.queue===cn||o.to===cn*FH||o.here&&!l.here)))continue;test(17,clamp(lz,Math.min(l.mid,3.125),Math.max(l.mid,3.125)),{t:l.here?'Abrir o elevador':'Chamar o elevador',mk:()=>liftPlan(l)},1.4);}}
function interact(){if(act&&act.phase==='seated'){act.leave=true;return;}if(!target||act)return;const lz=toL(P.z);act={...target.pl,t:0,from:[P.x,lz],call:false};const D=Math.hypot(act.A[0]-P.x,act.A[1]-lz);act.D=D;act.T0=clamp(D/1.25,.22,1.1);act.mv=yawTo(act.A[0]-P.x,FZ[ctw]*(act.A[1]-lz));target=null;P.vx=P.vz=0;
  // enquadramento: o lado com mais espaço livre para a câmera
  const L=gather(4),fy=P.n*FH,room=s=>{const so=Math.sin(.95)*s,co=Math.cos(.95);return cast(act.A[0],P.y+1.55,toW(act.A[1]),-act.N[0]*co+act.c[0]*so,.14,FZ[ctw]*(-act.N[1]*co+act.c[1]*so),2.4,L,.12,fy+.14,fy+FULL-.1);},r1=room(1),r2=room(-1);act.side=r1>1.15||r1>=r2?1:-1;}
// ao entrar no elevador por conta própria, ele vira de frente para a porta, visto de fora, e a câmera passa para a 1ª pessoa
const CAB_INSIDE_X=16.5,CAB_TURN_TIME=.9,CAB_TURN_RATE=8,CAB_CAMERA_RATE=6,CAB_DOOR_HOLD=2,FACING_DOOR=-Math.PI/2,LOOKING_IN=Math.PI/2,CAB_PITCH=-.12;
let cabTurned=false;
function checkCabEntry(){if(!P.cab){cabTurned=false;return;}
  if(cabTurned||act||first||sky2||P.cab.to!==null||P.x>CAB_INSIDE_X)return;cabTurned=true;act={type:'enter',t:0};target=null;P.vx=P.vz=0;}
function stepCabTurn(dt){const a=act,ease=rate=>1-Math.exp(-rate*dt);a.t+=dt;
  if(P.cab&&P.cab.to===null&&P.cab.queue===null)P.cab.hold=Math.max(P.cab.hold,CAB_DOOR_HOLD); // a porta espera a virada
  P.dir+=turn(P.dir,FACING_DOOR)*ease(CAB_TURN_RATE);P.speed*=1-ease(16);yaw+=turn(yaw,LOOKING_IN)*ease(CAB_CAMERA_RATE);pitch+=(CAB_PITCH-pitch)*ease(CAB_CAMERA_RATE);goalPitch=null;lastDrag=clock;
  Object.assign(stairNow,{x:P.x,z:P.z,dir:P.dir,base:P.y});animate(dt,{speed:P.speed,air:false,vy:0,swim:false,stair:false,...stairNow});
  guy.position.set(P.x,P.y,P.z);guy.rotation.y=P.dir;
  if(a.t>=CAB_TURN_TIME){act=null;P.dir=yaw=FACING_DOOR;camD=0;}} // corte direto para os olhos dele
// sentar: vai até a frente do assento, vira de costas, senta; E ou andar levanta
const SIT_REACH=1.1,SIT_ROOT_TRAVEL=.47,SIT_CLEARANCE=.25,SIT_TURN_TIME=.45,SIT_DOWN_TIME=1.7,STAND_UP_TIME=1.6,SIT_CAMERA_ANGLE=.6,SIT_CAMERA_DROP=.45,SIT_LEAVE_STICK=.3;
function sitPlan(s){const stand=Math.max(SIT_ROOT_TRAVEL,s.edge+SIT_CLEARANCE);
  return{type:'sit',s,N:[-s.nx,-s.nz],c:[s.nz,-s.nx],A:[s.x+s.nx*stand,s.z+s.nz*stand],phase:'turn',k:0,sink:0,leave:false};}
function stepSit(dt){const a=act,s=a.s,t=a.t+=dt,tt=t-a.T0,facing=yawTo(s.nx,FZ[ctw]*s.nz),ox=P.x,oz=P.z,ease=rate=>1-Math.exp(-rate*dt);let p=a.A;
  if(tt<0){const k=sstep(t,0,a.T0);p=[a.from[0]+(a.A[0]-a.from[0])*k,a.from[1]+(a.A[1]-a.from[1])*k];}
  P.dir+=turn(P.dir,a.D>.3&&t<a.T0*.6?a.mv:facing)*ease(11);
  if(a.phase==='turn'&&tt>=SIT_TURN_TIME)a.phase='down';
  else if(a.phase==='down'){a.k=Math.min(1,a.k+dt/SIT_DOWN_TIME);a.sink=sstep(a.k,.22,.74);if(a.k===1){a.phase='seated';if(first){yaw=facing;pitch=-.05;}}}
  else if(a.phase==='seated'){followMouse(dt);if(a.leave||[...MOVE].some(code=>keys[code])||Math.hypot(stick.x,stick.y)>SIT_LEAVE_STICK){a.phase='up';a.k=0;}}
  else if(a.phase==='up'){a.k=Math.min(1,a.k+dt/STAND_UP_TIME);a.sink=1-sstep(a.k,.25,.9);}
  if(a.phase!=='turn')p=[a.A[0]+(s.x-a.A[0])*a.sink,a.A[1]+(s.z-a.A[1])*a.sink];
  P.x=p[0];P.z=toW(p[1]);P.y=P.n*FH;P.speed=tt<0?P.speed+(Math.hypot(P.x-ox,P.z-oz)/Math.max(dt,1e-3)-P.speed)*ease(16):P.speed*(1-ease(16));
  if(!sky2&&(a.phase==='turn'||a.phase==='down')){const so=Math.sin(SIT_CAMERA_ANGLE)*a.side,co=Math.cos(SIT_CAMERA_ANGLE);
    yaw+=turn(yaw,yawTo(a.N[0]*co-a.c[0]*so,FZ[ctw]*(a.N[1]*co-a.c[1]*so)))*ease(5.5);pitch+=(-.2-pitch)*ease(5);goalPitch=null;lastDrag=clock;}
  Object.assign(stairNow,{x:P.x,z:P.z,dir:P.dir,base:P.y});
  animate(dt,{speed:P.speed,air:false,vy:0,swim:false,stair:false,sit:a.phase==='turn'?null:{phase:a.phase,k:a.k,sink:a.sink,top:s.top},...stairNow});
  guy.position.set(P.x,P.y,P.z);guy.rotation.y=P.dir;
  if(a.phase==='up'&&a.k===1){act=null;P.vx=P.vz=P.speed=0;}}
function stepAct(dt){if(act.type==='enter'){clock+=dt;stepCabTurn(dt);return;}if(act.type==='sit'){clock+=dt;wantJump=-1;takeoffIn=0;stepSit(dt);return;}clock+=dt;wantJump=-1;takeoffIn=0;const a=act,t=a.t+=dt,tt=t-a.T0,yN=yawTo(a.N[0],FZ[ctw]*a.N[1]),ox=P.x,oz=P.z;let p,o=a.type==='door'?.95:.72,end=false,hx=0,hy=0,hz=0,hw=0,lookH=0;
  if(tt<0){const k=sstep(t,0,a.T0);p=[a.from[0]+(a.A[0]-a.from[0])*k,a.from[1]+(a.A[1]-a.from[1])*k];}else p=a.A;
  const face=a.D>.5&&t<a.T0*.62?a.mv:yN;P.dir+=turn(P.dir,face)*(1-Math.exp(-11*dt));
  if(a.type==='door'){const d=a.d,q=clamp((tt-.5)/(a.pull?1.1:1.0),0,1);d.k=q;d.open=smo(q,0,1);const an=d.open*1.5;d.lv=sstep(tt,.3,.48)*(1-sstep(an,.3,.7));
    if(tt>0){if(a.pull){const kb=sstep(tt,.5,1.0),kf=sstep(tt,1.3,2.5);p=a.at(-.46-.38*kb+1.66*kf,.04+.09*kb-.13*kf);end=tt>=2.5;}else{p=a.at(-.42+1.49*sstep(tt,.72,2.1),0);end=tt>=2.1;}}
    const aa=d.th+d.s*an,ux=Math.cos(aa),uz=-Math.sin(aa),m=Math.sign(-Math.sin(d.th)*-a.N[0]-Math.cos(d.th)*-a.N[1])||1;hx=d.px+ux*(d.w-.17)-m*Math.sin(aa)*.062;hz=d.pz+uz*(d.w-.17)-m*Math.cos(aa)*.062;hy=P.n*FH+.985-.03*d.lv;
    hw=sstep(tt,-.12,.28)*(1-(a.pull?sstep(an,.42,.85):sstep(an,.85,1.25)));lookH=-.3*hw;o=.95*(1-(a.pull?sstep(tt,1.0,1.55):sstep(tt,.62,1.05)));}
  else{const pr=sstep(tt,.36,.48)*(1-sstep(tt,.56,.68));hx=17.04-.012*pr;hz=3.125;hy=P.n*FH+1.08;hw=sstep(tt,-.1,.34)*(1-sstep(tt,.62,1.0));lookH=-.2*hw;end=tt>=1.0;if(tt>.45&&!a.call){a.call=true;const l=a.l;if(l.here&&l.to===null){l.hold=5;}else callLift(l,cn);}}
  P.x=p[0];P.z=toW(p[1]);P.y=P.n*FH;const mx=P.x-ox,mz=P.z-oz,sp=Math.hypot(mx,mz)/Math.max(dt,1e-3),back=mx*-Math.sin(P.dir)+mz*-Math.cos(P.dir)<-1e-5;P.speed+=(sp-P.speed)*(1-Math.exp(-16*dt));
  if(!sky2){if(first){yaw+=turn(yaw,yN)*(1-Math.exp(-7*dt));pitch+=((tt<0?-.1:lookH*1.3)-pitch)*(1-Math.exp(-6*dt));}else{const so=Math.sin(o)*a.side,co=Math.cos(o),fx_=a.N[0]*co-a.c[0]*so,fz=a.N[1]*co-a.c[1]*so;yaw+=turn(yaw,yawTo(fx_,FZ[ctw]*fz))*(1-Math.exp(-(o<.9&&a.type==='door'?14:5.5)*dt));pitch+=(-.14-pitch)*(1-Math.exp(-5*dt));}goalPitch=null;lastDrag=clock;}
  Object.assign(stairNow,{x:P.x,z:P.z,dir:P.dir,base:P.y});animate(dt,{speed:P.speed,back,air:false,vy:0,swim:false,swimY:0,stair:false,dir:P.dir,lookYaw:P.dir,lookUp:lookH,door:a.type==='door'?{hand:a.hand,time:tt,weight:hw}:null,...stairNow});
  guy.position.set(P.x,P.y,P.z);guy.rotation.y=P.dir;heroArmIK(a.hand,hx,hy,toW(hz),hw,a.type!=='door');
  if(end){act=null;P.vx=P.vz=0;}}
// a porta fecha sozinha atrás do personagem; se a câmera ainda está no caminho da folha, ela é trazida para dentro primeiro
const camWalls=[];
function updateDoors(dt){camWalls.length=0;const lz=toL(P.z),cz=toL(cam.position.z),fy=cn*FH;for(const d of DOORS){if(d.fixed||d.open===0||act&&act.d===d)continue;
    const u=(P.x-d.cx)*d.n[0]+(lz-d.cz)*d.n[1],v=(cam.position.x-d.cx)*d.n[0]+(cz-d.cz)*d.n[1],far=Math.hypot(P.x-d.cx,lz-d.cz)>(u>0?.98:.6),near=Math.hypot(P.x-d.cx,lz-d.cz)<(u>0?.9:.5);
    d.wait=far?(d.wait||0)+dt:0;const e=u>0?.70:0,x0=d.r[0]+Math.min(0,d.n[0]*e),x1=d.r[2]+Math.max(0,d.n[0]*e),z0=d.r[1]+Math.min(0,d.n[1]*e),z1=d.r[3]+Math.max(0,d.n[1]*e);if(far&&(d.wait>.7||Math.abs(u)>1.5))camWalls.push([x0,Math.min(toW(z0),toW(z1)),x1,Math.max(toW(z0),toW(z1)),fy,fy+2.13]);
    const clear=far&&(first||(u>0?v>.80:v<-.15));d.k=clamp(d.k+(clear?-1/.8:near?1/.5:0)*dt,0,1);d.open=smo(d.k,0,1);d.lv=0;}}
// ---- elevadores: aceleração e freada suaves, em curva contínua
const ramp=u=>u*u*u-u*u*u*u/2;
function callLift(l,n){if(l.to===null&&Math.abs(l.y-n*FH)<.01){l.hold=4.5;l.shut=false;}else l.queue=n;}
function liftPos(l){const D=Math.abs(l.to-l.from),nf=Math.max(1,D/FH),TA=1.7+.08*(nf-1),T=4.6+.58*(nf-1),v=D/(T-TA),t=l.t;l.T=T; // perto = devagar; longe = mais rápido
  let s,a;if(t<TA){s=v*TA*ramp(t/TA);a=6*(t/TA)*(1-t/TA)*v/TA;}else if(t<T-TA){s=v*(TA/2+t-TA);a=0;}else{const u=clamp((T-t)/TA,0,1);s=D-v*TA*ramp(u);a=-6*u*(1-u)*v/TA;}const dir=Math.sign(l.to-l.from);l.acc=a*dir;return l.from+dir*s;}
let wasInCab=false;
function updateLifts(dt){const lz=toL(P.z),inT=P.tw>=0;P.cab=null;
  for(const l of lifts){
    const inside=inT&&P.x>15.05&&P.x<16.93&&lz>l.a&&lz<l.c&&Math.abs(P.y-l.y)<.4&&!P.flight,sill=inT&&P.x>16.66&&P.x<17.26&&lz>l.d0-.15&&lz<l.d1+.15&&Math.abs(P.y-l.y)<.3;
    if(l.to!==null){l.t+=dt;l.y=liftPos(l);if(l.t>=l.T)l.y=l.to;if(l.t>=l.T&&floorReady()){l.y=l.to;l.to=null;l.acc=0;l.hold=5;l.shut=false;}}
    else{l.hold-=dt;if(sill)l.hold=Math.max(l.hold,1.4);const wantOpen=l.hold>0;
      if(l.queue!==null&&Math.abs(l.queue*FH-l.y)<.01){l.queue=null;l.hold=5;}
      const go=l.queue!==null,op=wantOpen&&!(go&&!sill);l.ov=clamp((l.ov||0)+dt*(op?1:-1)/1.5,0,1);l.open=l.ov*l.ov*l.ov*(l.ov*(l.ov*6-15)+10);
      if(go&&l.ov===0){l.wait=(l.wait||0)+dt;if(l.wait>.35){l.wait=0;l.from=l.y;l.to=l.queue*FH;l.t=0;l.queue=null;}}else l.wait=0;}
    if(inside){P.cab=l;P.n=clamp(Math.round(l.y/FH),0,12);P.y=l.y;}
    l.here=Math.abs(l.y-cn*FH)<.012;const f=Math.round(l.y/FH),dir=l.to!==null?Math.sign(l.to-l.from):l.queue!==null?Math.sign(l.queue*FH-l.y):0,txt=f?String(f):'T';l.inD.show(txt,dir);l.outD.show(txt,dir);
    l.dots.forEach((m,n)=>m.material.emissiveIntensity=(l.to===n*FH||l.queue===n)?1.6:0);l.call.material.emissiveIntensity=(l.to===cn*FH||l.queue===cn)?1.6:0;
    slide(l,l.cabD,l.open);slide(l,l.hallD,l.here?l.open:0);l.g.position.set(0,l.y,TZ[ctw]);l.g.scale.z=FZ[ctw];l.inD.scale.x=l.outD.scale.x=FZ[ctw];}
  if(P.cab&&!wasInCab&&mouseLocked()){expectedUnlock=true;document.exitPointerLock();}wasInCab=!!P.cab;
  const ui=$('lift');ui.hidden=!P.cab||sky2;if(P.cab){const l=P.cab,f=Math.round(l.y/FH);$('ind').textContent=(f?f+'º':'T')+(l.to!==null?(l.to>l.from?' ▲':' ▼'):'');liftBtns.forEach((b,i)=>b.classList.toggle('on',l.to===i*FH||l.queue===i));}
}
const liftBtns=[];for(let n=0;n<=12;n++){const e=document.createElement('button');e.textContent=n||'T';e.onclick=()=>{e.blur();if(P.cab&&P.cab.to===null){P.cab.hold=0;callLift(P.cab,n);}};$('lift').querySelector('div').append(e);liftBtns.push(e);}
$('lOpen').onclick=e=>{e.currentTarget.blur();if(P.cab&&P.cab.to===null){P.cab.queue=null;P.cab.hold=5;}};
// ---- nomes dos lugares
const TNAME=['Torre Aurora','Torre Marco Zero','Torre Capibaribe'],ZONES=PLACES;
function place(){
  if(P.tw<0){if(P.inPool)return{room:'Piscina'};const z=ZONES.find(([,a,b,c,d])=>P.x>a&&P.x<c&&P.z>b&&P.z<d);return{room:z?z[0]:'Área externa',open:!z};}
  const o={tower:TNAME[P.tw],floor:P.n?P.n+'º andar':'Térreo'},lz=toLt(P.z,P.tw);
  if(P.cab)return{...o,room:'Elevador'};const id=zoneAt(P.x,lz);if(id==='S')return{...o,room:'Escada'};
  if(id==='C')return{...o,room:lz>.95&&P.x>16.5?'Hall dos elevadores':'Corredor'};
  if(id[0]==='A'){const l=lazer.find(l=>id.startsWith(l.id)),r=l.t.rooms.find(r=>{const q=l.m(r.slice(2));return P.x>=q[0]&&P.x<=q[2]&&lz>=q[1]&&lz<=q[3];});return{...o,room:r?r[1]:l.t.rooms[0][1]};}
  if(id[0]==='E')return{...o,room:'Elevador'};const u=units.find(u=>id.startsWith(u.id));if(!u)return{...o,room:'Corredor'};const apt='Apto '+(P.n?P.n*100+aptN(u.u[0],P.tw):'000'+aptN(u.u[0],P.tw)),r=u.t.rooms.find(r=>{const q=u.m(r.slice(2));return P.x>=q[0]&&P.x<=q[2]&&lz>=q[1]&&lz<=q[3];});return{...o,room:r?r[1]:'Sala',apt};}
const where=()=>{const p=place();return p.apt?p.apt+' · '+p.room:p.tower?p.tower+' · '+p.room+(p.room==='Elevador'?'':' · '+p.floor):p.room;};
const area=$('area'),aT=$('areaT'),aS=$('areaS');let cur={},cand='',candT=0,hideT=0,swapT=0,next=null;
const keyOf=p=>[p.room,p.apt,p.tower,/Escada|Elevador/.test(p.room)?'':p.floor].join('|');
function announce(dt){
  const p=place(),k=keyOf(p);if(k!==cand){cand=k;candT=0;}candT+=dt;
  if(k!==keyOf(cur)&&candT>.22&&!sky2){const was=cur;cur=p;let t=p.room,s=[p.apt,p.floor,p.tower];
    if(p.tower&&p.tower!==was.tower){t=p.tower;s=[p.room,p.floor];if(!/Hall|Corredor/.test(p.room)){t=p.room;s=[p.floor,p.tower];}}else if(p.apt&&p.apt!==was.apt){t=p.apt;s=[p.room,p.floor,p.tower];}
    if(!(p.open&&!was.tower&&was.room)){next=[t,s.filter(Boolean).join(' · ')];swapT=area.classList.contains('on')?.16:0;if(swapT)area.classList.remove('on');}}
  if(next&&(swapT-=dt)<=0){aT.textContent=next[0];aS.textContent=next[1];next=null;area.classList.add('on');hideT=2.3;}
  else if(hideT>0&&!next&&(hideT-=dt)<=0)area.classList.remove('on');
  if(sky2)area.classList.remove('on');}
// ---- câmera: vai encostando no personagem até virar 1ª pessoa quando falta espaço
// Cada ambiente tem um modo preferido, medido uma vez pelo espaço livre em volta. Dentro dele o modo só muda
// se a câmera ficar sem espaço por um tempo, e só volta depois de um tempo folgado. Assim ela nunca fica alternando.
const roomMode={};function modeOf(id){if(id==='OUT')return'back';if(id==='S'||id[0]==='E')return'head';if(id==='C')return'back';if(roomMode[id])return roomMode[id];
  const s=[P.x,P.y,P.z],D=[];P.y=P.n*FH;for(const r of Z[id].rects)for(let x=r[0]+.35;x<r[2]-.2;x+=.4)for(let lz=r[1]+.35;lz<r[3]-.2;lz+=.4){P.x=x;P.z=toW(lz);const L=gather(2.8);if(!free(P.x,P.z,L))continue;for(let a=0;a<8;a++)D.push(cast(P.x,P.y+1.58,P.z,Math.sin(a*.785),.16,Math.cos(a*.785),2.6,L,.12,P.y+.14,P.y+FULL-.1));}
  [P.x,P.y,P.z]=s;D.sort((a,b)=>a-b);const med=D.length?D[D.length>>1]:0;modeOf.log=modeOf.log||{};modeOf.log[id]=med;return roomMode[id]=med>1.05?'back':'head';}
let head=false,modeT=9,badT=0,goodT=0,zoneId='',zoneT=0,holdT=0,pen=1;
function cameraMode(dt,room){if(act&&!(first&&act.phase==='seated')){head=false;modeT=1;badT=goodT=0;return;}if(P.cab||first){head=true;modeT=0;goodT=0;return;}
  const id=P.tw<0?'OUT':P.flight?'S':zoneAt(P.x,toL(P.z));if(id!==zoneId){zoneId=id;zoneT=0;}zoneT+=dt;modeT+=dt;const pref=modeOf(id);if(snap){head=pref==='head'||room<.5;modeT=badT=goodT=0;zoneT=9;return;}
  if(!head){badT=room<.5?badT+dt:Math.max(0,badT-dt*2);if(pref==='head'&&zoneT>.35||badT>.4||room<.3){pen=modeT<6?Math.min(6,pen*1.9):1;head=true;modeT=badT=goodT=0;}}
  else{goodT=room>1.0?goodT+dt:0;if(pref==='back'&&zoneT>.35&&modeT>2.6&&goodT>1.1*pen){head=false;modeT=badT=goodT=0;}}}
let snap=true,camY=0,camD=4.6,side_=0,bob=0,shake=0;const fwd=new THREE.Vector3(),eye=new THREE.Vector3(),piv=new THREE.Vector3(),pos=new THREE.Vector3();
const texel=new THREE.Vector3(),lx=new THREE.Vector3(),ly_=new THREE.Vector3(); // eixos da sombra, recalculados quando o sol anda
function camera(dt){
  const was=indoor;indoor=P.tw>=0;if(indoor!==was&&!first&&!sky2&&clock-lastDrag>.4)goalPitch=indoor?PIN:POUT;if(goalPitch!==null){pitch+=(goalPitch-pitch)*(1-Math.exp(-4.5*dt));if(Math.abs(goalPitch-pitch)<.004)goalPitch=null;}
  camY=snap||P.cab?P.y:camY+(P.y-camY)*(1-Math.exp(-(P.air?6:P.flight?14:11)*dt));
  if(sky2){const k=Math.max(1,1.3/cam.aspect);pos.set(18+Math.sin(yaw+.55)*Math.cos(pitch)*92*k,11-Math.sin(pitch)*92*k,-16+Math.cos(yaw+.55)*Math.cos(pitch)*92*k);if(snap)cam.position.copy(pos);else cam.position.lerp(pos,1-Math.exp(-5*dt));cam.lookAt(18,11,-17);setBody(1);}
  else{const cp=Math.cos(pitch),sy=Math.sin(yaw),cy=Math.cos(yaw);fwd.set(-sy*cp,Math.sin(pitch),-cy*cp);
    const hy=(P.swim?WATER+.25:camY+1.6)-(act&&act.type==='sit'?act.sink*SIT_CAMERA_DROP:0),L=gather(P.tw<0?18:6.5),nW=L.push(...camWalls),yMin=P.swim?WATER+.08:(P.tw>=0?(P.flight?P.y+.15:P.n*FH+.14):groundOut(P.x,P.z)+.16),yMax=P.tw>=0?(P.cab?P.y+2.2:P.flight||zoneAt(P.x,toL(P.z))==='S'?P.y+2.25:P.n*FH+FULL-.1):1e9;
    bob+=((P.air?0:Math.min(1,P.speed/3))-bob)*(1-Math.exp(-8*dt));shake=P.cab&&P.cab.to!==null?1:0;const drop=A.land*.35+(P.cab?P.cab.acc*.012:0);
    eye.set(P.x-sy*.07+cy*Math.sin(A.ph*6.283)*.016*bob,hy+.03-drop+Math.abs(Math.sin(A.ph*6.283))*.032*bob+Math.sin(clock*31)*.0012*shake,P.z-cy*.07-sy*Math.sin(A.ph*6.283)*.016*bob);
    const want=indoor?zoomIn:zoomOut,near=sstep(camD,.5,1.3);
    // ombro direito: tira a cabeça da frente do que se está olhando
    const so=act?0:(indoor?.3:.42*sstep(pitch,-.12,.35))*near,sv=so>.01?Math.min(so,Math.max(0,cast(P.x,hy,P.z,cy,0,-sy,so+.02,L,.12,yMin,yMax))):0;side_+=(sv-side_)*(snap?1:1-Math.exp(-(sv<side_?20:6)*dt));
    piv.set(P.x+cy*side_,Math.min(yMax,hy-.02),P.z-sy*side_);
    const room=cast(piv.x,piv.y,piv.z,-fwd.x,-fwd.y,-fwd.z,want,L,.12,yMin,yMax);cameraMode(dt,room);const d=head?0:room;
    if(snap)camD=d;else if(d<camD){camD+=(d-camD)*(1-Math.exp(-(head?9:20)*dt));if(!head)holdT=.45;if(camD<.01)camD=0;}else if((holdT-=dt)<=0)camD=Math.min(d,camD+(d-camD)*(1-Math.exp(-3*dt))+dt*.25);
    const c=sstep(camD,.18,.62);pos.copy(piv).addScaledVector(fwd,-camD);pos.y-=drop*.5;cam.position.lerpVectors(eye,pos,c);cam.rotation.set(pitch,yaw,0,'YXZ');setBody(sstep(camD,.28,.5));
    const f0=cam.aspect<1?84:72,f1=indoor?(cam.aspect<1?72:58):50,fov=f0+(f1-f0)*sstep(camD,.3,1.7),nr=camD<.7?.05:indoor?.08:.15;if(Math.abs(cam.fov-fov)>.05||cam.near!==nr){cam.fov=fov;cam.near=nr;cam.updateProjectionMatrix();}}
  if(sky2&&cam.near!==6){cam.fov=50;cam.near=6;cam.updateProjectionMatrix();}
  guy.position.set(P.x,P.y,P.z);guy.rotation.y=P.dir;
  if(intro)flyIntro(dt);
  snap=false;sky.position.copy(cam.position);cam.updateMatrixWorld();}
// parte da câmera normal, já calculada no quadro, e mistura com a vista de longe
const introFrom=new THREE.Vector3(),introTarget=new THREE.Vector3(),introAim=new THREE.Vector3();
function flyIntro(dt){if(frames>2)intro.t+=Math.min(dt,INTRO_MAX_STEP); // só conta depois que o carregamento some
  const k=clamp((intro.t-INTRO_HOLD)/INTRO_FLIGHT,0,1);if(k===1){endIntro();return;}
  const e=k*k*k*(k*(k*6-15)+10),angle=yaw+.55-INTRO_DRIFT*Math.max(0,INTRO_HOLD-intro.t),far=INTRO_DISTANCE*Math.max(1,1.3/cam.aspect),flat=Math.cos(INTRO_PITCH)*far;
  introFrom.set(INTRO_CENTER.x+Math.sin(angle)*flat,INTRO_CENTER.y-Math.sin(INTRO_PITCH)*far,INTRO_CENTER.z+1+Math.cos(angle)*flat);
  cam.getWorldDirection(introAim).multiplyScalar(INTRO_LOOK_AHEAD).add(cam.position);
  introTarget.lerpVectors(INTRO_CENTER,introAim,sstep(k,0,.75));cam.position.lerpVectors(introFrom,cam.position,e);cam.lookAt(introTarget);
  cam.near=INTRO_NEAR+(cam.near-INTRO_NEAR)*sstep(k,0,.6);cam.updateProjectionMatrix();}
// ======== VISIBILIDADE: parte do cômodo da câmera e segue só por portas abertas e janelas dentro do quadro ========
const fr=new THREE.Frustum(),pm=new THREE.Matrix4(),tb=new THREE.Box3(),off=new THREE.Vector3(),seen=new Set();let extSeen=true;
const inView=b=>{tb.copy(b);if(FZ[ctw]<0){const a=tb.min.z;tb.min.z=-tb.max.z;tb.max.z=-a;}tb.min.add(off);tb.max.add(off);return fr.intersectsBox(tb);};
function reveal(id){if(id==='OUT'){extSeen=true;return;}if(seen.has(id))return;seen.add(id);const z=Z[id];for(const w of z.wins)if(!extSeen&&inView(w))extSeen=true;
  if(id==='C'&&cam.position.x>15.2&&cam.position.x<19.2){const p=parts[cn?'fimJ':'fimP'];for(const w of p.wins)if(!extSeen&&inView(w))extSeen=true;}
  for(const{d,to}of z.portals)if(d.open>.003&&activeUse(d.use)&&(to==='OUT'||!seen.has(to))&&(d.id!=='entrada'||cam.position.x>15.2&&cam.position.x<19.2)&&inView(d.box))reveal(to);}
// de fora para dentro: cada vão vira um retângulo na tela e só entra o que aparece dentro dele
const pv=new THREE.Vector4(),TELA=[-1,-1,1,1];
function onScreen(b,q){let atras=0,x0=9,y0=9,x1=-9,y1=-9;for(let i=0;i<8;i++){pv.set(i&1?b.max.x:b.min.x,(i&2?b.max.y:b.min.y)+off.y,toW(i&4?b.max.z:b.min.z),1).applyMatrix4(pm);if(pv.w<.06){atras++;continue;}const x=pv.x/pv.w,y=pv.y/pv.w;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  if(atras)return atras<8?q:null;x0=Math.max(x0,q[0]);y0=Math.max(y0,q[1]);x1=Math.min(x1,q[2]);y1=Math.min(y1,q[3]);return x1>x0&&y1>y0?[x0,y0,x1,y1]:null;}
function peek(id,q,from,n){seen.add(id);if(n>4)return;for(const{d,to}of Z[id].portals)if(to!=='OUT'&&to!==from&&d.open>.003&&activeUse(d.use)){const r=onScreen(d.box,q);if(r)peek(to,r,id,n+1);}}
let lastCtx='';
// ======== NÍVEIS GRÁFICOS: cada item tem baixo, médio e alto; Médio é o padrão (oclusão de ambiente começa em Baixo) ========
const LOW=0,MEDIUM=1,HIGH=2,LEVELS=['Baixo','Médio','Alto'],STORE='torreAurora.graphics';
const settings={shadows:MEDIUM,noise:MEDIUM,relief:MEDIUM,occlusion:LOW,color:MEDIUM,rays:LOW,sensitivity:MEDIUM,smoothing:MEDIUM};
try{const saved=JSON.parse(localStorage.getItem(STORE))||{};for(const k in settings)if(LEVELS[saved[k]])settings[k]=saved[k];}catch(e){}
// ======== SOMBRA LEVE: na área externa a sombra é guardada e só é recalculada depois de andar SHADOW_STEP metros ========
// o personagem não entra nela (ficaria parada no chão): ganha uma mancha redonda nos pés
const SHADOW_STEP=6,SHADOW_AREA=24,BLOB_HALF=.42,BLOB_SOFT=.34,BLOB_STRENGTH=.7,BLOB_LIFT=.012;
const blob=shadeMesh([[-BLOB_HALF,-BLOB_HALF,BLOB_HALF,BLOB_HALF,0,BLOB_SOFT,BLOB_STRENGTH]]);blob.visible=false;scene.add(blob);
const casters=[];guy.traverse(o=>{if(o.isMesh&&o.castShadow)casters.push(o);});
let shadowSpot=null; // onde e em que torre a sombra guardada foi calculada
// devolve true no quadro em que a sombra precisa ser recalculada
const isLightShadow=()=>P.tw<0&&!sky2&&settings.shadows<HIGH;
function updateShadowMode(){const light_=isLightShadow();R.shadowMap.autoUpdate=!light_;for(const mesh of casters)mesh.castShadow=!light_;
  blob.visible=light_&&!P.inPool&&guy.visible;if(blob.visible)blob.position.set(P.x,groundOut(P.x,P.z)+BLOB_LIFT,P.z);
  if(!light_||settings.shadows===LOW){shadowSpot=null;return false;}
  const stale=!sun.shadow.map||!shadowSpot||shadowSpot.ctx!==lastCtx||Math.hypot(P.x-shadowSpot.x,P.z-shadowSpot.z)>SHADOW_STEP;
  if(stale){shadowSpot={x:P.x,z:P.z,ctx:lastCtx};R.shadowMap.needsUpdate=true;}return stale;}
function visibility(){
  const camLz=toL(cam.position.z),camIn=!sky2&&inTower(cam.position.x,camLz)&&cam.position.y<36.5,out_=!camIn;fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse.copy(cam.matrixWorld).invert()));off.set(0,cn*FH,TZ[ctw]);
  seen.clear();extSeen=sky2;
  if(!sky2){const lz=toL(P.z),me=P.cab?'E'+P.cab.i:P.tw>=0?(P.flight?'S':zoneAt(P.x,lz)):'OUT',cz=P.cab?me:P.flight?'S':camIn?zoneAt(cam.position.x,camLz):'OUT';
    if(cz==='OUT')extSeen=true;else reveal(cz);if(me!=='OUT')reveal(me);else extSeen=true;
    if(cz==='OUT'){ // de fora: tudo o que aparece por porta aberta, vidro ou janela do térreo, do lado em que a câmera está
      const cx=cam.position.x,front=(x,z)=>z<-HALF+.3?camLz<-HALF+.1:z>HALF-.3?camLz>HALF-.1:x<.3?cx<.1:x>LEN-.3?cx>LEN-.1:false,far=(x,z)=>Math.hypot(cx-x,camLz-z)>30;
      for(const d of DOORS)if(d.zb==='OUT'&&activeUse(d.use)&&front(d.cx,d.cz)&&!far(d.cx,d.cz)){const r=onScreen(d.box,TELA);if(r)peek(d.za,r,'OUT',0);}
      if(lazerOn())for(const l of lazer)for(const k in l.ids){const z=l.ids[k];for(const w of z.wins){const wx=(w.min.x+w.max.x)/2,wz=(w.min.z+w.max.z)/2;if(front(wx,wz)&&!far(wx,wz)){const r=onScreen(w,TELA);if(r)peek(z.id,r,'OUT',0);}}}}}
  // cômodos
  for(const z of zoneList)for(const g of z.groups)g.visible=false;for(const id of seen)for(const g of Z[id].groups)g.visible=true;
  model.position.copy(off);model.scale.z=FZ[ctw];const C_=seen.has('C'),lz_=lazerOn();parts.sulT.g.visible=C_&&!lz_;parts.sulA.g.visible=C_&&lz_;parts.fimJ.g.visible=C_&&cn>0;parts.fimP.g.visible=C_&&cn===0;
  for(const d of DOORS){if(!d.g)continue;d.g.visible=activeUse(d.use)&&(seen.has(d.za)||seen.has(d.zb)||d.zb==='OUT'&&extSeen&&out_&&!sky2);if(d.g.visible&&!d.fixed){d.g.rotation.y=d.th+d.s*d.open*1.5;d.lever.rotation.z=.62*d.lv;}}
  for(const s of signs){s.m.visible=C_&&(s.all||s.so||!lz_);if(s.m.visible){setSign(s,cn,ctw);s.m.scale.x=FZ[ctw];}}
  const S_=seen.has('S');stairMod.forEach((s,i)=>{if(S_)setStair(s,cn+i-1,TZ[ctw],i===1,FZ[ctw]);else s.g.visible=false;});
  let sm=0;for(const l of lifts){const e=seen.has('E'+l.i),mv=e&&l.ov===0||e&&l.open<.98;l.g.visible=e;for(const p of l.cabD)p.visible=e;for(const p of l.hallD)p.visible=C_||e&&l.open>0;l.outD.visible=C_;l.call.visible=C_;
    if(P.cab===l&&mv){const f=Math.floor(l.y/FH);for(const n of[f,f+1])if(n>=0&&n<=12&&sm<4&&!(l.here&&n===cn&&l.open>0)){const s=shaftMods[sm++];s.g.visible=true;s.g.position.set(0,n*FH,toW(l.mid));s.d.show(n?n+'º':'T',0);}}}
  for(;sm<4;sm++)shaftMods[sm].g.visible=false;
  // exterior
  EXT.visible=extSeen;sky.visible=extSeen;GRASSG.visible=extSeen&&cn<3&&!sky2;whole.forEach((g,t)=>g.visible=extSeen&&(t!==ctw||out_));ground.forEach((g,t)=>{const v=extSeen&&(t!==ctw||out_);g.g.visible=v;g.l.visible=v&&(t!==ctw||cn!==0||sky2||!out_);});
  const lightShadow=isLightShadow(),newShadow=updateShadowMode();
  if(extSeen)occlude(camIn,newShadow);
  // sombra: segue o personagem em passos de um texel
  const sh=sky2||intro?56:indoor&&!extSeen?8:indoor?11:lightShadow?SHADOW_AREA:20,cs=sun.shadow.camera;if(cs.right!==sh){cs.left=cs.bottom=-sh;cs.right=cs.top=sh;cs.updateProjectionMatrix();}
  texel.set(sky2?18:P.x,sky2?0:P.n*FH,sky2?-15:P.z);if(lightShadow&&!newShadow)return; // a sombra guardada continua onde foi calculada
  const u=sh*2/sun.shadow.mapSize.x,a=texel.dot(lx),b=texel.dot(ly_);texel.addScaledVector(lx,Math.round(a/u)*u-a).addScaledVector(ly_,Math.round(b/u)*u-b);sun.target.position.copy(texel);sun.position.copy(texel).addScaledVector(SUNDIR,75);
}
// ======== OCCLUSION CULLING: na área externa, o que está totalmente atrás de uma torre não é desenhado ========
// TOWER_TOP fica abaixo da platibanda e TOWER_INSET encolhe a torre: na dúvida, desenha
const TOWER_TOP=13*FH,TOWER_INSET=.05,towerBoxes=TZ.map(z=>new THREE.Box3(new THREE.Vector3(TOWER_INSET,-.2,z-HALF+TOWER_INSET),new THREE.Vector3(LEN-TOWER_INSET,TOWER_TOP,z+HALF-TOWER_INSET)));
let occludees=null;
// cada peça fixa do jardim e da vizinhança, com a caixa esticada até onde vai a sombra dela
function listOccludees(){const list=[],moving=new Set([dropM,...rings.map(r=>r.m)]),shadowX=-SUNDIR.x/SUNDIR.y,shadowZ=-SUNDIR.z/SUNDIR.y;EXT.updateMatrixWorld(true);
  EXT.traverse(mesh=>{if(!mesh.isMesh||moving.has(mesh))return;const box=new THREE.Box3().setFromObject(mesh),height=Math.max(0,box.max.y);
    box.min.x+=Math.min(0,shadowX*height);box.max.x+=Math.max(0,shadowX*height);box.min.z+=Math.min(0,shadowZ*height);box.max.z+=Math.max(0,shadowZ*height);
    list.push({mesh,corners:[0,1,2,3,4,5,6,7].map(i=>new THREE.Vector3(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z))});});
  return list;}
const sight=new THREE.Ray(),hitPoint=new THREE.Vector3();
const blocks=(tower,point)=>{sight.origin.copy(cam.position);sight.direction.subVectors(point,cam.position);const distance=sight.direction.length();sight.direction.divideScalar(distance);return sight.intersectBox(tower,hitPoint)!==null&&hitPoint.distanceTo(cam.position)<distance;};
// uma torre é um bloco sem vãos que atravessem: se ela tapa os 8 cantos da caixa, tapa a caixa inteira
function occlude(camIn,drawAll){occludees=occludees||listOccludees();const towers=towerBoxes.filter((box,t)=>!(camIn&&t===ctw)&&!box.containsPoint(cam.position));
  for(const{mesh,corners}of occludees)mesh.visible=drawAll||!towers.some(tower=>corners.every(corner=>blocks(tower,corner)));}
// luz interna: ambiente quente e uma luminária acesa no cômodo onde está o personagem
const lampL=new THREE.PointLight(0xffe3bd,0,9,1.6);scene.add(lampL);const cWarm=new THREE.Color(0xfff1df),cSky=new THREE.Color(0xdcebff),cOutdoor=new THREE.Color(0xdcebff),DAY_HEMI=.75,INDOOR_HEMI=1.7,lampP=new THREE.Vector3();let inK=0,outdoorHemi=DAY_HEMI;
const LAMPS={C:[[6.6,0],[9.4,0],[12.2,0],[15.6,0],[17.9,1.9],[17.9,3.9],[19.4,0],[22.4,0],[25.2,0],[27.4,0]],S:[[16,-2.5],[18.1,-2.4]],E0:[[15.95,2.05]],E1:[[15.95,4.15]]};for(const{id,t,m}of[...units,...lazer])for(const[z,x,y]of t.lamps){const q=m([x,y,x,y]);(LAMPS[id+z]||(LAMPS[id+z]=[])).push([q[0],q[1]]);}
function light(dt,cut=false){const inn=indoor&&!sky2,lz=toL(P.z),id=inn?(P.cab?'E'+P.cab.i:P.flight?'S':zoneAt(P.x,lz)):'',k=1-Math.exp(-5*dt);inK+=((inn?1:0)-inK)*(cut?1:k);
  hemi.color.lerpColors(cOutdoor,cWarm,inK);let h=outdoorHemi+inK*(INDOOR_HEMI-outdoorHemi);if(P.cab)h+=.9+(P.cab.to!==null?.22*Math.sin(P.cab.y/FH*6.283):0);hemi.intensity+=(h-hemi.intensity)*(cut?1:1-Math.exp(-(P.cab?14:4)*dt));R.toneMappingExposure=1+.12*inK;
  if(inn&&LAMPS[id]){let b=1e9;for(const[x,z]of LAMPS[id]){const d=Math.hypot(P.x-x,lz-z);if(d<b){b=d;lampP.set(x,P.n*FH+(id[0]==='E'?2.0:2.25),toW(z));}}if(P.cab)lampP.y=P.y+2.0;if(lampL.intensity<.05||cut||P.cab)lampL.position.copy(lampP);else lampL.position.lerp(lampP,k);}
  lampL.intensity=inK*(id==='A6B'?2.4:P.cab?0:5.2);}
// ---- laço principal
let last=performance.now(),slow=0,frames=0,uiT=0;
// ======== CARREGAMENTO: materiais na tela de abertura; o resto vai para a placa de vídeo em segundo plano, do mais perto para o mais longe ========
const ready=new Set();
function preload(objs,shadow=false){const st=[],set=(o,k,v)=>{st.push([o,k,o[k]]);o[k]=v;};for(const o of scene.children)if(!o.isLight&&o!==sun.target)set(o,'visible',false);for(const o of model.children)set(o,'visible',false);
  for(const o of objs){for(let p=o;p&&p!==scene;p=p.parent)set(p,'visible',true);o.traverse(m=>{set(m,'visible',true);if(m.isMesh)set(m,'frustumCulled',false);});}
  const au=R.shadowMap.autoUpdate,pending=R.shadowMap.needsUpdate;R.shadowMap.autoUpdate=shadow;R.shadowMap.needsUpdate=false;R.setScissorTest(true);R.setScissor(0,0,1,1);R.render(scene,cam);R.setScissorTest(false);R.shadowMap.autoUpdate=au;R.shadowMap.needsUpdate=pending;if(shadow)shadowSpot=null;for(let i=st.length-1;i>=0;i--)st[i][0][st[i][1]]=st[i][2];}
function preloadStart(){const seenM=new Set(),reps=[];scene.traverse(o=>{if(!o.isMesh)return;const k=o.material.uuid+(o.isInstancedMesh?'i':'')+(o.isSkinnedMesh?'s':'')+Object.keys(o.geometry.attributes).join();if(!seenM.has(k)){seenM.add(k);reps.push(o);}});
  setBody(.5);preload([...reps,guy],true);setBody(1);preload([guy,EXT,...whole,...ground.flatMap(o=>[o.g,o.l])],true);const near=[...Z.C.groups,...Object.values(parts).map(p=>p.g),...stairMod.map(s=>s.g),...lifts.map(l=>l.g),...lifts.flatMap(l=>l.hallD),...shaftMods.map(s=>s.g),...signs.map(s=>s.m),...DOORS.filter(d=>d.g).map(d=>d.g)];preload(near);for(const id of['C','S','E0','E1'])ready.add(id);}
function nextZone(){let best=null,bd=1e9;const lz=toL(P.z);for(const z of zoneList){if(ready.has(z.id))continue;const r=z.rects[0],d=Math.hypot(P.x-(r[0]+r[2])/2,lz-(r[1]+r[3])/2)+(activeUse(z.use)?0:60);if(d<bd){bd=d;best=z;}}return best;}
function preloadStep(){const t0=performance.now();let z;while((z=nextZone())&&performance.now()-t0<4){preload(z.groups);ready.add(z.id);}}
const floorReady=()=>zoneList.every(z=>ready.has(z.id)||!activeUse(z.use));
function context(){const t=P.tw>=0?P.tw:nearTower(P.z),n=P.tw>=0?P.n:0,k=t+'|'+n;if(k===lastCtx)return;const[ot]=lastCtx.split('|');const moving=P.flight||P.cab;ctw=t;cn=n;lastCtx=k;if(+ot!==t)lifts.forEach((l,i)=>{l.y=i?FH*3:0;l.to=l.queue=null;l.ov=l.open=0;});if(+ot!==t||!moving)resetDoors();else for(const d of DOORS)if(!d.fixed)d.open=d.k=d.lv=0;}
// ---- hora do jogo: um dia inteiro dura DAY_SECONDS de jogo (parado no menu de pausa)
const DAY_MINUTES=24*60,DAY_SECONDS=24*60,now=new Date(); // o jogo começa na hora do aparelho e depois corre no ritmo do jogo
let dayMinutes=now.getHours()*60+now.getMinutes(),shownMinute=-1,clockStopped=false;
function advanceClock(dt){if(!clockStopped)dayMinutes=(dayMinutes+dt*DAY_MINUTES/DAY_SECONDS)%DAY_MINUTES;const minute=Math.floor(dayMinutes);if(minute===shownMinute)return;shownMinute=minute;
  const two=v=>String(v).padStart(2,'0');$('clock').textContent=two(Math.floor(minute/60))+':'+two(minute%60);}
advanceClock(0);
function tick(dt){advanceClock(dt);updateSun();const n=Math.max(1,Math.ceil(dt/.034));for(let i=0;i<n;i++){context();updateLifts(dt/n);context();checkCabEntry();updateDoors(dt/n);if(act)stepAct(dt/n);else move(dt/n);}context();camera(dt);visibility();light(dt);findTarget();fx(Math.min(dt,.05));if(frames>4)announce(dt);TIME.value=clock;}
// ======== SOL: segue a hora do jogo. Nasce no leste (+x), se põe no oeste; em dezembro, no Recife, passa um pouco ao sul (+z) ========
// SUN_STEP = de quantos em quantos minutos do jogo a sombra gira; ENV_STEP = idem para a luz refletida (é mais cara)
const SUNRISE_HOUR=6,SOUTH_TILT=THREE.MathUtils.degToRad(15),SUN_STEP=10,ENV_STEP=30,LOWEST_LIGHT=.12,SUN_INTENSITY=2.5,MOON_INTENSITY=.8,NIGHT_HEMI=.75;
const MOON_DIR=new THREE.Vector3(.35,.8,.5).normalize(),UP_AXIS=new THREE.Vector3(0,1,0);
const sunDay=new THREE.Color(0xffefd2),sunLow=new THREE.Color(0xff9a4d),moonColor=new THREE.Color(0x9db4ff),nightHemi=new THREE.Color(0x5a6a99);
const fogDay=new THREE.Color(),fogDusk=new THREE.Color(0xd9a17c),fogNight=new THREE.Color(0x0c1220),smooth=THREE.MathUtils.smoothstep;
// ---- luz das lâmpadas à noite: em vez de uma luz de verdade por poste (pesado), um mapa visto de cima com um clarão em cada lâmpada
// o mapa é lido por todos os materiais; POST_ / BULB_ = alcance em metros e força do poste e das lâmpadas pequenas do varal
const LAMP_PPM=8,POST_REACH=7.5,POST_POWER=1,BULB_REACH=2.6,BULB_POWER=.09,BIG_LAMP=.25,LAMP_STRENGTH=1.35,LAMP_TOP=[3.5,9],WALL_BAND=.35;
const lampGlows=[];EXT.traverse(o=>{if(o.isGroup&&o.items)for(const t of o.items)if(t.kind==='glow')lampGlows.push(t);});
const lampArea=new THREE.Vector4(WORLD[0],WORLD[1],1/(WORLD[2]-WORLD[0]),1/(WORLD[3]-WORLD[1]));
const lampMap=canvasTex(Math.round((WORLD[2]-WORLD[0])*LAMP_PPM),g=>{const px=v=>v*LAMP_PPM;g.fillStyle='#000';g.fillRect(0,0,g.canvas.width,g.canvas.height);g.globalCompositeOperation='lighter';
  for(const t of lampGlows){const big=t.b[0]-t.a[0]>BIG_LAMP,reach=px(big?POST_REACH:BULB_REACH),power=Math.round(255*(big?POST_POWER:BULB_POWER)),x=px((t.a[0]+t.b[0])/2-WORLD[0]),z=px((t.a[2]+t.b[2])/2-WORLD[1]);
    const glow=g.createRadialGradient(x,z,0,x,z,reach);for(const[at,k]of[[0,1],[.25,.62],[.5,.3],[.75,.1],[1,0]]){const v=Math.round(power*k);glow.addColorStop(at,`rgb(${v},${v},${v})`);}g.fillStyle=glow;g.fillRect(x-reach,z-reach,2*reach,2*reach);}
  g.globalCompositeOperation='source-over';g.fillStyle='#000'; // dentro das torres não entra luz do jardim
  for(const z of TZ)g.fillRect(px(WALL_BAND-WORLD[0]),px(z-HALF+WALL_BAND-WORLD[1]),px(LEN-2*WALL_BAND),px(2*(HALF-WALL_BAND)));},{h:Math.round((WORLD[3]-WORLD[1])*LAMP_PPM),data:true,clamp:true});
lampMap.flipY=false;
const lampUniforms={lampMap:{value:lampMap},lampArea:{value:lampArea},lampStrength:{value:0}};
function lampLit(material){const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{before.call(material,shader,renderer);Object.assign(shader.uniforms,lampUniforms);
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 lampAt;').replace('#include <project_vertex>',`#include <project_vertex>
      {vec4 at=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      at=instanceMatrix*at;
      #endif
      lampAt=(modelMatrix*at).xyz;}`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 lampAt;uniform sampler2D lampMap;uniform vec4 lampArea;uniform float lampStrength;').replace('#include <opaque_fragment>',
      `outgoingLight+=diffuseColor.rgb*vec3(1.,.76,.45)*(texture2D(lampMap,(lampAt.xz-lampArea.xy)*lampArea.zw).r*lampStrength*(1.-smoothstep(${LAMP_TOP[0].toFixed(1)},${LAMP_TOP[1].toFixed(1)},lampAt.y)));
      #include <opaque_fragment>`);};
  material.customProgramCacheKey=()=>key+'|lamp';material.needsUpdate=true;}
{const all=new Set(Object.values(MATS));scene.traverse(o=>{if(o.isMesh)[o.material].flat().forEach(m=>all.add(m));});for(const m of all)if(m.isMeshStandardMaterial)lampLit(m);}
let sunStep=-1,envStep=-1,sunMinute=-1,shownPhoto=-1;
function updateSun(force=false){const minute=Math.floor(dayMinutes),photo=sky.material.uniforms.hasPhoto.value;if(!force&&minute===sunMinute&&photo===shownPhoto)return;sunMinute=minute;shownPhoto=photo;
  const step=Math.floor(minute/SUN_STEP),angle=(step*SUN_STEP/60-SUNRISE_HOUR)/12*Math.PI;
  SKY_SUN.set(Math.cos(angle),Math.sin(angle)*Math.cos(SOUTH_TILT),Math.sin(angle)*Math.sin(SOUTH_TILT)).normalize();
  const height=SKY_SUN.y,daylight=smooth(height,-.12,.22),dusk=smooth(height,-.14,.02)*(1-smooth(height,.1,.5));
  if(height>0){SUNDIR.copy(SKY_SUN).setY(Math.max(height,LOWEST_LIGHT)).normalize();sun.color.lerpColors(sunLow,sunDay,smooth(height,.05,.5));sun.intensity=SUN_INTENSITY*smooth(height,0,.25);}
  else{SUNDIR.copy(MOON_DIR);sun.color.copy(moonColor);sun.intensity=MOON_INTENSITY*smooth(-height,0,.1);}
  sky.material.uniforms.daylight.value=daylight;sky.material.uniforms.dusk.value=dusk;
  cOutdoor.lerpColors(nightHemi,cSky,daylight);outdoorHemi=THREE.MathUtils.lerp(NIGHT_HEMI,DAY_HEMI,daylight);
  fogDay.set(photo?HDRI_FOG:0xcbdfec);scene.fog.color.copy(fogDay).lerp(fogDusk,dusk*.7).lerp(fogNight,1-daylight);
  lampUniforms.lampStrength.value=(1-daylight)*LAMP_STRENGTH;
  // a sombra guardada e as caixas do descarte por trás das torres dependem da direção da luz
  if(force||step!==sunStep){sunStep=step;lx.crossVectors(UP_AXIS,SUNDIR).normalize();ly_.crossVectors(SUNDIR,lx);shadowSpot=null;occludees=null;}
  const env=Math.floor(minute/ENV_STEP);if(force||env!==envStep){envStep=env;bakeEnvironment();}}
updateSun(true);
context();camera(.016);visibility();light(.016,true);preloadStart();snap=true;
// ---- oclusão de ambiente (a pronta do three.js), multiplicada por cima da imagem; só é baixada se for ligada
// AO_SCALE = resolução do cálculo em relação à tela, por nível
const AO_SCALE=[0,.5,1],AO_RADIUS=.35,AO_INTENSITY=1,AO_SAMPLES=16,aoSize=new THREE.Vector2(),aoHidden=[];
let aoPass=null,aoLoading=false;
function loadOcclusion(){if(aoPass||aoLoading)return;aoLoading=true;
  import('three/addons/postprocessing/GTAOPass.js').then(({GTAOPass})=>{aoPass=new GTAOPass(scene,cam,1,1);aoPass.renderToScreen=true;aoPass.copyMaterial.visible=false; // a imagem já está na tela: só escurece
    aoPass.updateGtaoMaterial({radius:AO_RADIUS,samples:AO_SAMPLES});aoPass.blendIntensity=AO_INTENSITY;},()=>{aoLoading=false;});}
function drawOcclusion(){const scale=AO_SCALE[settings.occlusion];if(!scale||!aoPass)return;
  R.getDrawingBufferSize(aoSize).multiplyScalar(scale).floor();if(aoPass.width!==aoSize.x||aoPass.height!==aoSize.y)aoPass.setSize(aoSize.x,aoSize.y);
  // folhas recortadas, vidros e manchas de sombra sairiam como blocos sólidos no cálculo
  aoHidden.length=0;scene.traverseVisible(o=>{const m=o.material;if(o.isMesh&&(m.transparent||m.alphaTest>0||!m.depthWrite))aoHidden.push(o);});for(const o of aoHidden)o.visible=false;
  const auto=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;aoPass.render(R,null,{texture:null});R.shadowMap.autoUpdate=auto;R.setRenderTarget(null);for(const o of aoHidden)o.visible=true;}
// ---- luz volumétrica: raios de sol (desfoque pronto do three.js) somados por cima da imagem, só na área externa
// a máscara é um clarão em volta do sol, com tudo que está na frente pintado de preto
const RAYS_BY_LEVEL=[0,.22,.4],RAYS_SCALE=.35,RAYS_PASSES=3,RAYS_TAPS=6,RAYS_GLOW=.38,RAYS_TINT=0xfff0d0;
const sunOnScreen=new THREE.Vector3(),sunWay=new THREE.Vector3(),camWay=new THREE.Vector3(),raysSize=new THREE.Vector2(),clearBefore=new THREE.Color(),blacks=new Map(),swapped=[];
let rays=null,raysLoading=false;
function loadRays(){if(rays||raysLoading)return;raysLoading=true;
  Promise.all([import('three/addons/shaders/GodRaysShader.js'),import('three/addons/postprocessing/Pass.js')]).then(([{GodRaysGenerateShader:blur},{FullScreenQuad}])=>{
    const vertexShader='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',flat={vertexShader,depthTest:false,depthWrite:false};
    rays={quad:new FullScreenQuad(),a:new THREE.WebGLRenderTarget(1,1),b:new THREE.WebGLRenderTarget(1,1),
      glow:new THREE.ShaderMaterial({...flat,uniforms:{sunAt:{value:new THREE.Vector2()},aspect:{value:1}},fragmentShader:`varying vec2 vUv;uniform vec2 sunAt;uniform float aspect;void main(){float d=length((vUv-sunAt)*vec2(aspect,1.));gl_FragColor=vec4(vec3(1.-smoothstep(0.,${RAYS_GLOW.toFixed(2)},d)),1.);}`}),
      blur:new THREE.ShaderMaterial({...flat,uniforms:THREE.UniformsUtils.clone(blur.uniforms),vertexShader:blur.vertexShader,fragmentShader:blur.fragmentShader}),
      add:new THREE.ShaderMaterial({...flat,transparent:true,blending:THREE.AdditiveBlending,uniforms:{map:{value:null},tint:{value:new THREE.Color(RAYS_TINT)},strength:{value:0}},fragmentShader:'varying vec2 vUv;uniform sampler2D map;uniform vec3 tint;uniform float strength;void main(){gl_FragColor=vec4(tint*texture2D(map,vUv).r*strength,1.);}'})};
  },()=>{raysLoading=false;});}
// folhas recortadas mantêm o recorte, para os raios passarem entre elas
function blackFor(m){const cut=m.alphaTest>0,key=cut?m:m.side;if(!blacks.has(key))blacks.set(key,new THREE.MeshBasicMaterial({color:0x000000,fog:false,side:m.side,map:cut?m.map:null,alphaMap:cut?m.alphaMap:null,alphaTest:m.alphaTest}));return blacks.get(key);}
function drawRays(){const strength=RAYS_BY_LEVEL[settings.rays];if(!strength||!rays||P.tw>=0||sky2)return;
  sunWay.copy(SKY_SUN);
  const fade=THREE.MathUtils.smoothstep(cam.getWorldDirection(camWay).dot(sunWay),.15,.6)*THREE.MathUtils.smoothstep(SKY_SUN.y,0,.15);if(!fade)return; // de costas para o sol não há raios
  sunOnScreen.copy(sunWay).multiplyScalar(100).add(cam.position).project(cam);const u=sunOnScreen.x*.5+.5,v=sunOnScreen.y*.5+.5;
  R.getDrawingBufferSize(raysSize).multiplyScalar(RAYS_SCALE).floor();if(rays.a.width!==raysSize.x||rays.a.height!==raysSize.y){rays.a.setSize(raysSize.x,raysSize.y);rays.b.setSize(raysSize.x,raysSize.y);}
  const{quad,glow,blur,add}=rays,auto=R.autoClear,shadows=R.shadowMap.autoUpdate,clearAlpha=R.getClearAlpha();R.getClearColor(clearBefore);R.autoClear=false;R.shadowMap.autoUpdate=false;
  // 1) máscara
  glow.uniforms.sunAt.value.set(u,v);glow.uniforms.aspect.value=cam.aspect;R.setRenderTarget(rays.a);R.setClearColor(0x000000,1);R.clear();quad.material=glow;quad.render(R);
  swapped.length=0;scene.traverseVisible(o=>{const m=o.material;if(!o.isMesh&&!o.isPoints&&!o.isLine)return;const skip=o===sky||!o.isMesh||Array.isArray(m)||m.transparent||!m.depthWrite;swapped.push([o,m,o.visible,skip]);});
  for(const[o,m,,skip]of swapped)if(skip)o.visible=false;else o.material=blackFor(m);
  R.render(scene,cam);for(const[o,m,shown]of swapped){o.material=m;o.visible=shown;}
  // 2) desfoque em direção ao sol
  let from=rays.a,to=rays.b;blur.uniforms.vSunPositionScreenSpace.value.set(u,v,1000);
  for(let i=1;i<=RAYS_PASSES;i++){blur.uniforms.tInput.value=from.texture;blur.uniforms.fStepSize.value=Math.pow(RAYS_TAPS,-i);R.setRenderTarget(to);quad.material=blur;quad.render(R);[from,to]=[to,from];}
  // 3) soma na tela
  add.uniforms.map.value=from.texture;add.uniforms.strength.value=strength*fade;R.setRenderTarget(null);quad.material=add;quad.render(R);
  R.setClearColor(clearBefore,clearAlpha);R.autoClear=auto;R.shadowMap.autoUpdate=shadows;}
// ---- menu de pausa
// correção de cores: filtro do próprio navegador sobre a tela (sepia esquenta um pouco a temperatura); Baixo = cor original
const COLOR_BY_LEVEL=['none','saturate(1.12) contrast(1.05) sepia(.06)','saturate(1.28) contrast(1.1) sepia(.12)'];
const NOISE_BY_LEVEL=[0,1,1.7],RELIEF_BY_LEVEL=[0,1,1.8];
function applyGraphics(){sun.castShadow=settings.shadows!==LOW;shadowSpot=null;NOISE_AMOUNT.value=NOISE_BY_LEVEL[settings.noise];R.domElement.style.filter=COLOR_BY_LEVEL[settings.color];
  for(const m of Object.values(MATS)){const relief=m.userData.relief;if(!relief)continue;const map=settings.relief===LOW?null:relief.map;if(m.normalMap!==map){m.normalMap=map;m.needsUpdate=true;}m.normalScale.setScalar(relief.strength*RELIEF_BY_LEVEL[settings.relief]);}
  if(settings.occlusion!==LOW)loadOcclusion();if(settings.rays!==LOW)loadRays();visibility();}
const OPTIONS=[['shadows','Sombras'],['noise','Ruído nas texturas'],['relief','Relevo nas texturas'],['occlusion','Oclusão de ambiente'],['color','Correção de cores'],['rays','Luz volumétrica']];
function addRow(label,names,selected,pick){const row=document.createElement('div'),group=document.createElement('span');row.append(label,group);
  const buttons=names.map((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>{pick(i);select(buttons,i);};group.append(b);return b;});
  select(buttons,selected);$('options').append(row);return buttons;}
function addSetting(key,label){addRow(label,LEVELS,settings[key],level=>{settings[key]=level;try{localStorage.setItem(STORE,JSON.stringify(settings));}catch(e){}applyGraphics();});}
viewButtons.push(...addRow('Visão',VIEWS,first?0:1,i=>{first=i!==0;toggleView();})); // toggleView inverte: termina na visão escolhida
addSetting('sensitivity','Sensibilidade');
addSetting('smoothing','Suavização');
const HOUR_NAMES=['Andando','Dia','Tarde','Noite'],HOUR_STOPS=[null,10,17.25,22];
addRow('Hora',HOUR_NAMES,0,i=>{clockStopped=HOUR_STOPS[i]!==null;if(clockStopped){dayMinutes=HOUR_STOPS[i]*60;advanceClock(0);updateSun(true);light(0,true);visibility();}});
$('options').append(document.createElement('hr'));
for(const[key,label]of OPTIONS)addSetting(key,label);
function openMenu(time){if(paused)return;paused=true;pausedAt=time;for(const k in keys)keys[k]=false;dash=false;stick.x=stick.y=0;pending.yaw=pending.pitch=0;labels();$('pause').hidden=false;}
function closeMenu(){paused=false;$('pause').hidden=true;document.activeElement?.blur();}
$('bMenu').onclick=e=>{e.currentTarget.blur();openMenu(e.timeStamp);};
$('bSky').onclick=()=>{toggleSky();closeMenu();};
// só o clique trava o mouse: o navegador não aceita o pedido feito pelo Esc (a câmera volta no próximo clique na cena)
$('bResume').onclick=()=>{closeMenu();if(document.body.classList.contains('fine'))lockMouse();};
// com o mouse travado o navegador usa o Esc só para soltar; é a perda da trava que abre o menu
document.addEventListener('pointerlockchange',e=>{if(mouseLocked())return;if(!expectedUnlock)openMenu(e.timeStamp);expectedUnlock=false;});
addEventListener('keydown',e=>{if(e.code!=='Escape'||e.repeat)return;if(!paused)openMenu(e.timeStamp);else if(e.timeStamp-pausedAt>300)closeMenu();});
applyGraphics();
R.setAnimationLoop(t=>{const raw=(t-last)/1000,dt=Math.min(.25,Math.max(.001,raw));last=t;if(!window.__freeze&&!paused)tick(dt);if(ready.size<zoneList.length)preloadStep();
  const a=$('act'),tx=target?target.t:'';if(a.hidden!==!tx)a.hidden=!tx;if(tx&&$('actT').textContent!==tx)$('actT').textContent=tx;
  if((uiT-=dt)<0){uiT=.12;$('where').textContent=where();$('sub').textContent=P.swim?'Ande até a borda para sair':P.tw<0?'Entre em qualquer torre':P.cab?'Escolha o andar no painel':P.n?'Escada ou elevador para trocar de andar':'Elevador e escada no centro da torre';}
  R.render(scene,cam);drawOcclusion();drawRays();
  if(frames++===2)$('load').style.opacity=0;if(frames>60&&raw<.5){slow=slow*.97+raw*.03;if(slow>.03&&frames>160&&PR>.8){PR=Math.max(.8,PR*.8);R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight);if(sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);sun.shadow.map?.dispose();sun.shadow.map=null;}slow=.016;frames=61;}}});
setTimeout(()=>hideHelp(),6000);
window.G={LENN:LEN,HALFF:HALF,look:y=>{yaw=y;},TZ,modeOf,get head(){return head},aptN,FZ,toL,toW,UNITS,mapper,P,A,THREE,scene,R,cam,Z,DOORS,lifts,units,lazer,seen,EXT,gather,free,groundOut,zoneAt,cast,get target(){return target},get camD(){return camD},get ext(){return extSeen},interact,get act(){return act},ready,zoneList,set(o){endIntro();act=null;Object.assign(P,{vx:0,vz:0,vy:0,air:false,flight:null,side:null,speed:0,cab:null},o);snap=true;goalPitch=null;context();},cam_:(y,p,d)=>{yaw=y;if(p!==undefined)pitch=p;goalPitch=null;lastDrag=clock;if(d)zoomIn=zoomOut=d;snap=true;},keys,first:()=>toggleView(),sky:()=>$('bSky').click(),tick(n=1,d=1/30){for(let i=0;i<n;i++)tick(d);},go(f){if(P.cab){P.cab.hold=0;callLift(P.cab,f);}},openAll(v=1){for(const d of DOORS)if(!d.fixed)d.open=d.k=v;}};
</script>
</body>
</html>
