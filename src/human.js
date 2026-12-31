// ======== PERSONAGEM: boneco do Mixamo (assets/character.glb, gerado por tools/convert-character.py) ========
// o build.mjs embute o arquivo no HTML
const guy=new THREE.Group();scene.add(guy);
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
// o que o resto do jogo lê: ph = passada em ciclos e land = amortecida do pouso (balanço da câmera); swim e crawl = na água e nadando (0 a 1)
const A={ph:0,land:0,landV:0,swim:0,crawl:0};
const WALK_SPEED=1.8,CRAWL_SPEED=.35,SWIM_RATE=7,CRAWL_RATE=5,LAND_STIFFNESS=170,LAND_DAMPING=19;
function animate(dt,S){ // S: speed, back, air, vy, swim, stair, crouch (preparando o pulo), door, base (altura do chão do boneco)
  const to=(k,v,r)=>A[k]+=(v-A[k])*(1-Math.exp(-r*dt));
  to('swim',S.swim?1:0,SWIM_RATE);to('crawl',S.swim&&S.speed>CRAWL_SPEED?1:0,CRAWL_RATE);
  A.landV+=(-A.land*LAND_STIFFNESS-A.landV*LAND_DAMPING)*dt;A.land+=A.landV*dt;
  updateHero(dt,S);}
// o corpo esmaece quando a câmera chega perto, e some na 1ª pessoa
const bodyMats=new Set();
let bodyA=1;function setBody(a){a=Math.round(a*20)/20;guy.visible=a>.02;if(a===bodyA)return;const h=a<1!==bodyA<1;bodyA=a;for(const m of bodyMats){m.opacity=a;if(h){m.alphaHash=a<1;m.needsUpdate=true;}}}

const HERO_GLB='__HERO_GLB__',CM_TO_M=.01,MOVING_SPEED=.12,HERO_FADE_RATE=10,RUN_BLEND_END=3.2,MIN_CYCLE_RATE=.55,MAX_CYCLE_RATE=1.9; // ciclos por segundo
const heroFile=await new GLTFLoader().parseAsync(Uint8Array.from(atob(HERO_GLB),c=>c.charCodeAt(0)).buffer,''),hero=heroFile.scene;
hero.scale.setScalar(CM_TO_M);hero.rotation.y=Math.PI; // o arquivo vem em centímetros e olhando para +z
hero.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.material.envMapIntensity=.35;bodyMats.add(o.material);}); // bodyMats: somem junto quando a câmera chega perto
guy.add(hero);
const heroMixer=new THREE.AnimationMixer(hero),heroClip=name=>{const action=heroMixer.clipAction(THREE.AnimationClip.findByName(heroFile.animations,name));action.play();return action;};
const heroIdle=heroClip('idle'),heroWalk=heroClip('walk'),heroRun=heroClip('run'),heroJump=heroClip('jump'),heroDoor={R:heroClip('doorR'),L:heroClip('doorL')},heroTread=heroClip('tread'),heroSwim=heroClip('swim'),heroUp=heroClip('up');
const heroSit={down:heroClip('sitDown'),seated:heroClip('sit'),up:heroClip('standUp')};
heroSit.down.timeScale=heroSit.up.timeScale=0;for(const action of Object.values(heroSit))action.setEffectiveWeight(0);
let heroData={};hero.traverse(o=>{if(o.userData.walkSpeed)heroData=o.userData;});
// andar e correr dividem a mesma fase da passada, para os pés não se cruzarem na troca; quem avança o tempo é o updateHero
for(const action of[heroWalk,heroRun,heroJump,heroDoor.R,heroDoor.L]){action.timeScale=0;}
for(const action of Object.values(heroDoor))action.setEffectiveWeight(0);
const stride=(action,speed)=>speed*action.getClip().duration,strideTime=(action,phase)=>(((heroPhase+phase)%1+1)%1)*action.getClip().duration;
let heroPhase=0,heroMoving=0,heroRunning=0;
// pulo: o clipe é tocado aos pedaços, no ritmo da física do jogo (agachar, subir e cair, pousar)
const CROUCH_PLAY_TIME=.1,JUMP_FADE_RATE=22,MIN_TAKEOFF_SPEED=2.2,LAND_PLAY_RATE=1.4,LAND_FADE_STILL=.4,LAND_FADE_MOVING=.15;
const heroAir={phase:'none',time:0,weight:0,takeoffSpeed:0};
function updateJump(dt,S){const{jumpCrouch,jumpTakeoff,jumpLand}=heroData,ease=1-Math.exp(-JUMP_FADE_RATE*dt),lerp=(from,to,k)=>from+(to-from)*Math.min(1,Math.max(0,k));
  if(S.swim)heroAir.phase='none';
  else if(S.crouch){if(heroAir.phase!=='crouch'){heroAir.phase='crouch';heroAir.time=0;}heroAir.time+=dt;heroJump.time=lerp(jumpCrouch,jumpTakeoff,heroAir.time/CROUCH_PLAY_TIME);}
  else if(S.air){if(heroAir.phase!=='air'){heroAir.phase='air';heroAir.takeoffSpeed=Math.max(MIN_TAKEOFF_SPEED,S.vy);}heroJump.time=lerp(jumpTakeoff,jumpLand,(heroAir.takeoffSpeed-S.vy)/(2*heroAir.takeoffSpeed));}
  else if(heroAir.phase==='air'){heroAir.phase='land';heroAir.time=0;}
  else if(heroAir.phase==='crouch')heroAir.phase='none';
  if(heroAir.phase==='land'){const fade=S.speed>MOVING_SPEED?LAND_FADE_MOVING:LAND_FADE_STILL;heroAir.time+=dt;heroJump.time=jumpLand+heroAir.time*LAND_PLAY_RATE;heroAir.weight=Math.min(heroAir.weight,Math.max(0,1-heroAir.time/fade));if(heroAir.weight===0)heroAir.phase='none';}
  else heroAir.weight+=((heroAir.phase==='none'?0:1)-heroAir.weight)*ease;
  heroJump.setEffectiveWeight(heroAir.weight);return 1-heroAir.weight;}
// porta: o clipe leva o braço até a maçaneta e empurra; só mexe no tronco e no braço, as pernas seguem no andar
// os tempos "door" são os da sequência do jogo (game.js); os "clip", os do recorte feito do Mixamo
const DOOR_REACH_START=-.12,DOOR_REACH_END=.3,CLIP_REACH_END=.8,CLIP_PUSH_END=1.1,CLIP_PUSH_RATE=.33,DOOR_MAX_SHARE=.97;
// sentar: S.sit = {phase: 'down', 'seated' ou 'up'; k: quanto do movimento já passou; sink: 0 em pé a 1 sentado; top: altura do assento}
const SIT_FADE_RATE=8,HIPS_ABOVE_SEAT=.13,sitWeight={down:0,seated:0,up:0};
function updateSit(dt,S){const ease=1-Math.exp(-SIT_FADE_RATE*dt);let used=0;
  for(const[phase,action]of Object.entries(heroSit)){const on=S.sit&&S.sit.phase===phase;
    if(on&&phase!=='seated')action.time=S.sit.k*action.getClip().duration*.999;
    sitWeight[phase]+=((on?1:0)-sitWeight[phase])*ease;action.setEffectiveWeight(sitWeight[phase]);used+=sitWeight[phase];}
  if(S.sit)hero.position.y+=S.sit.sink*(S.sit.top+HIPS_ABOVE_SEAT-heroData.sitHips);
  return Math.max(0,1-used);}
function updateDoorArm(door){for(const[hand,action]of Object.entries(heroDoor)){const share=door&&door.hand===hand?Math.min(DOOR_MAX_SHARE,door.weight):0;
    action.setEffectiveWeight(share/(1-share)); // peso relativo: a fatia do braço que é da porta
    if(share>0)action.time=door.time<DOOR_REACH_END?CLIP_REACH_END*Math.max(0,(door.time-DOOR_REACH_START)/(DOOR_REACH_END-DOOR_REACH_START)):Math.min(CLIP_PUSH_END,CLIP_REACH_END+(door.time-DOOR_REACH_END)*CLIP_PUSH_RATE);}}
// o braço é puxado, por cima da animação, até a maçaneta ou o botão do elevador (dois ossos: braço e antebraço)
// na porta quem encosta são os nós dos dedos; no botão (press), a ponta do indicador
const MIN_REACH=.16,REACH_MARGIN=.006,GRIP_POINT=1; // 0 = pulso, 1 = nós dos dedos
const heroBone=name=>{let found;hero.traverse(o=>{if(!found&&o.isBone&&o.name.endsWith(name))found=o;});return found;};
const heroArms=Object.fromEntries([['R','Right'],['L','Left']].map(([hand,side])=>[hand,{upper:heroBone(side+'Arm'),fore:heroBone(side+'ForeArm'),wrist:heroBone(side+'Hand'),knuckle:heroBone(side+'HandMiddle1'),tip:heroBone(side+'HandIndex4')}]));
const shoulder=new THREE.Vector3(),elbow=new THREE.Vector3(),palm=new THREE.Vector3(),goal=new THREE.Vector3(),aim=new THREE.Vector3(),bend=new THREE.Vector3(),newElbow=new THREE.Vector3(),from=new THREE.Vector3(),to=new THREE.Vector3(),
  turnQ=new THREE.Quaternion(),boneQ=new THREE.Quaternion(),parentQ=new THREE.Quaternion(),beforeReach=[]; // pose da animação, para devolver no quadro seguinte
// gira o osso para que a direção "from" passe a ser "to" (em coordenadas do mundo), na proporção k
function swing(bone,k){turnQ.setFromUnitVectors(from.normalize(),to.normalize());bone.getWorldQuaternion(boneQ).premultiply(turnQ);bone.parent.getWorldQuaternion(parentQ).invert();
  beforeReach.push([bone,bone.quaternion.clone()]);bone.quaternion.slerp(boneQ.premultiply(parentQ),k);bone.updateMatrixWorld(true);}
function heroArmIK(hand,x,y,z,k,press){if(k<=0)return;const{upper,fore,wrist,knuckle,tip}=heroArms[hand],palmPoint=()=>press?palm.setFromMatrixPosition(tip.matrixWorld):palm.setFromMatrixPosition(wrist.matrixWorld).lerp(aim.setFromMatrixPosition(knuckle.matrixWorld),GRIP_POINT);
  guy.updateMatrixWorld(true);shoulder.setFromMatrixPosition(upper.matrixWorld);elbow.setFromMatrixPosition(fore.matrixWorld);palmPoint();
  const a=shoulder.distanceTo(elbow),b=elbow.distanceTo(palm);goal.set(x,y,z).sub(shoulder);const D=Math.min(a+b-REACH_MARGIN,Math.max(MIN_REACH,goal.length()));goal.normalize();
  bend.copy(elbow).sub(shoulder);bend.addScaledVector(goal,-bend.dot(goal)).normalize(); // o cotovelo continua para o lado que a animação dobrou
  const cos=(a*a+D*D-b*b)/(2*a*D),sin=Math.sqrt(Math.max(0,1-cos*cos));newElbow.copy(shoulder).addScaledVector(goal,cos*a).addScaledVector(bend,sin*a);
  from.copy(elbow).sub(shoulder);to.copy(newElbow).sub(shoulder);swing(upper,k);
  elbow.setFromMatrixPosition(fore.matrixWorld);palmPoint();from.copy(palm).sub(elbow);to.copy(shoulder).addScaledVector(goal,D).sub(elbow);swing(fore,k);}
// na água: boiando em pé ou nadando deitado; a altura põe o quadril do clipe a uma profundidade fixa da superfície
// A.swim e A.crawl (0 a 1) já dizem se está na água e se está avançando
const TREAD_HIPS_DEPTH=.42,SWIM_HIPS_DEPTH=.14,MIN_STROKE_RATE=.7,MAX_STROKE_RATE=1.3,STROKE_SPEED=1.1;
function updateSwim(S){const mix=(tread,swim)=>tread+(swim-tread)*A.crawl;
  hero.position.y=A.swim*(WATER-mix(TREAD_HIPS_DEPTH,SWIM_HIPS_DEPTH)-S.base-mix(heroData.treadHips,heroData.swimHips));
  heroSwim.timeScale=Math.min(MAX_STROKE_RATE,Math.max(MIN_STROKE_RATE,S.speed/STROKE_SPEED));
  heroTread.setEffectiveWeight(A.swim*(1-A.crawl));heroSwim.setEffectiveWeight(A.swim*A.crawl);return 1-A.swim;}
// subida: a passada acompanha a altura ganha (um ciclo = dois degraus), e não o tempo; descendo, continua o andar
const STEPS_PER_CYCLE=2,MIN_CLIMB_SPEED=.15,MAX_CLIMB_SPEED=.5,CLIMB_SMOOTH_RATE=6,CLIMB_FADE_RATE=10;
const climb={speed:0,weight:0,base:null};heroUp.timeScale=0;
function updateClimb(dt,S){const gained=climb.base===null?0:S.base-climb.base;climb.base=S.base;
  climb.speed+=((S.stair?Math.max(-MAX_CLIMB_SPEED,Math.min(MAX_CLIMB_SPEED,gained/Math.max(dt,1e-3))):0)-climb.speed)*(1-Math.exp(-CLIMB_SMOOTH_RATE*dt));
  climb.weight+=((S.stair&&S.speed>MOVING_SPEED&&climb.speed>MIN_CLIMB_SPEED?1:0)-climb.weight)*(1-Math.exp(-CLIMB_FADE_RATE*dt));
  if(climb.speed>0)heroUp.time=(heroUp.time+climb.speed/(STEPS_PER_CYCLE*RISE)*dt*heroUp.getClip().duration)%heroUp.getClip().duration;
  hero.position.y-=climb.weight*heroData.upFloor;heroUp.setEffectiveWeight(climb.weight);return 1-climb.weight;}
function updateHero(dt,S){for(let i=beforeReach.length-1;i>=0;i--)beforeReach[i][0].quaternion.copy(beforeReach[i][1]);beforeReach.length=0;const ease=1-Math.exp(-HERO_FADE_RATE*dt);
  heroMoving+=((S.speed>MOVING_SPEED?1:0)-heroMoving)*ease;heroRunning+=(ss(WALK_SPEED,RUN_BLEND_END,S.speed)-heroRunning)*ease;
  const length=stride(heroWalk,heroData.walkSpeed)*(1-heroRunning)+stride(heroRun,heroData.runSpeed)*heroRunning;
  if(S.speed>MOVING_SPEED)heroPhase+=(S.back?-1:1)*Math.min(MAX_CYCLE_RATE,Math.max(MIN_CYCLE_RATE,S.speed/length))*dt;
  heroWalk.time=strideTime(heroWalk,heroData.walkPhase);heroRun.time=strideTime(heroRun,heroData.runPhase);
  const dry=updateSwim(S),onGround=updateJump(dt,S)*dry*updateClimb(dt,S)*updateSit(dt,S);updateDoorArm(S.door);
  heroIdle.setEffectiveWeight((1-heroMoving)*onGround);heroWalk.setEffectiveWeight(heroMoving*(1-heroRunning)*onGround);heroRun.setEffectiveWeight(heroMoving*heroRunning*onGround);heroMixer.update(dt);
  A.ph=heroPhase;}
