// ======== ÁREA EXTERNA — posições medidas na implantação do book (p. 54); x para leste, z para o sul (piscina) ========
const POSTS=[[1.6,7.4],[12.8,7.1],[24,7.4],[32.6,7.6],[12.6,-6.8],[19.4,-7.7],[30.2,-8.3],[34.4,-12],[34.85,-18],[24.4,-23.4],[15.6,-29.9],[9.6,-23.9],[33.4,-29.9],[37.4,-36],[37.4,-44],[12.4,-47.2],[24.8,-43.4],[41.6,2]]; // postes do jardim
const WORLD=[-5.6,-48.6,42.9,16.1],WATER=-.3,GRASS=-.2,PAVE=-.165,DECK=-.13,START=[37.2,-22.9,Math.PI/2];
// piscina em três trechos: funda, prainha com espreguiçadeiras e rasa; 5º número = profundidade
const POOLS=[[-5.3,8.96,4,12.64,1.42],[4,9.75,11.1,13.3,.24],[11.1,10.74,14.28,13.74,.55]];
const inR=(r,x,z,m=0)=>x>r[0]-m&&x<r[2]+m&&z>r[1]-m&&z<r[3]+m;
const DECKS=[[-5.4,.98,-1.1,8.96],[-1.1,6.9,4,8.96],[4,7.2,11.1,9.75],[11.1,7.7,14.28,10.74],[14.28,8.3,19.2,14.85],[19.2,8.65,23.5,15.95],[23.5,8.65,36.95,10.7]],SALAO=[23.5,10.7,36.95,15.85];
const PATHS=[[2.3,5.2,13.67,6.87],[13.67,6.08,20.1,7.65],[19.0,5.2,33.9,6.87],[33.9,-6.6,35.1,8.65],[33.44,1.4,33.9,2.6],[17,-12.5,18.9,-5.2],[18.9,-9.7,29.4,-8.4],[29.4,-10.5,35.7,-9],[35.1,-24.94,36.8,-5.2],[23.8,-24.94,35.1,-23.86],[21.95,-26.6,24.1,-24.3],[19.5,-28.5,22.3,-26.2],[17,-30.8,19.9,-27.9],[36.8,-23.7,41.4,-21.9],[-2.5,-46.2,-1.4,-15],[-5.5,-46.2,-2.5,-13.8]];
const RUBBER=[[-4.7,-11,4.95,-6.9],[-4.6,-6.7,-.6,-1.8],[4.95,-11,11.7,-6.9]],ZEN=[2.8,-29.4,10.8,-24.7],DRIVE=[[25.8,-29.4,41.4,-24.94],[34,-47.7,40.2,-29.4]],PET=[-1.2,-47.6,9.7,-42.9];
const GROUNDS=[...DECKS.map(r=>[r,DECK]),[SALAO,DECK],[ZEN,DECK],...PATHS.map(r=>[r,PAVE]),...RUBBER.map(r=>[r,PAVE]),...DRIVE.map(r=>[r,PAVE])];
const groundOut=(x,z)=>{for(const[r,h]of GROUNDS)if(inR(r,x,z))return h;return GRASS;};
const PLACES=[["Espaço Grill",-5.6,.9,-1,7],["Deck",-1.2,6.8,14.3,10.8],["Deck",14.2,8.2,23.6,16.1],["Salão de Festas",23.4,8.6,37.1,16.1],["Playground",35.1,-5.2,43,10.1],["Eco Fitness",-5.6,-11.6,4.95,-1.6],["Eco Cross",4.95,-11.6,11.8,-6.6],["Praça Recovery",11.8,-12.4,17,-5.2],["Praça Relax",18.9,-12.4,33.6,-5.2],["Guarita",36.8,-24.9,41.5,-18],["Espaço Food Park",24.8,-29.6,33.6,-24.94],["Praça Respiro",11,-30.8,24.8,-23],["Espaço Zen",2.7,-29.6,11,-24.5],["Praça Piquenique",-1.3,-30.6,2.8,-23.8],["Horta Vertical",-5.6,-46.4,-1.2,-13],["Estacionamento de motos",33.8,-48.6,41.4,-29.4],["Pet Place",-1.4,-48.6,9.8,-42.2],["Praça de Jogos",9.8,-48.6,25.2,-42.2],["Bicicletário",25.2,-48.6,33.8,-42.2]];
const out={sol:[]};
const EXT=new THREE.Group(),GRASSG=new THREE.Group();scene.add(EXT);EXT.add(GRASSG);
const leaves=[]; // folhagem acumulada: [x,y,z,tamanho,cor,nx,ny,nz]
function clump(x,y,z,rx,ry,rz,n,size,cols){for(let i=0;i<n;i++){const t=rnd(0,6.283),u=rnd(-1,1),s=Math.sqrt(1-u*u),r=Math.cbrt(rnd(.35,1)),nx=s*Math.cos(t),ny=u,nz=s*Math.sin(t);
  const c=new THREE.Color(cols[Math.floor(rnd(0,cols.length-.001))]);c.multiplyScalar(.62+.38*(ny*.5+.5)*r+rnd(-.05,.08));leaves.push([x+nx*rx*r,y+ny*ry*r,z+nz*rz*r,size*rnd(.75,1.25),c,nx,ny*.8+.35,nz]);}}
const tori=[]; // aros: rodas, argolas, camas elásticas
const torus=(x,y,z,r,t,c,ax='x')=>{const g=new THREE.TorusGeometry(r,t,8,28);if(ax==='x')g.rotateY(Math.PI/2);if(ax==='y')g.rotateX(Math.PI/2);g.translate(x,y,z);const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));tori.push(g);};
(function(){
  const b=batch('jardim'),hit=(x1,z1,x2,z2,h=1)=>out.sol.push([Math.min(x1,x2),Math.min(z1,z2),Math.max(x1,x2),Math.max(z1,z2),h]),W='board',PG=0xcfa87c,PL=0xdcbb90;
  const S=(x1,z1,x2,z2,y0,y1,c,k)=>{b.box(x1,z1,x2,z2,y0,y1,c,k);if(y1>.25&&y0<1.2)hit(x1,z1,x2,z2,y1);};
  const flat=(r,y,k,c=0xffffff,h=.12)=>b.box(...r,y-h,y,c,k),greens=[0x5f9440,0x4b8035,0x78a84c],tropical=[0x3f7d33,0x5a9a3f,0x7fb350,0x2f6a2c];
  // terreno
  flat([-6,-49,43.3,8.6],GRASS,'grass');flat([14.6,8.6,43.3,16.4],GRASS,'grass');flat([-6,12.95,14.6,16.4],GRASS,'grass');
  PATHS.forEach(r=>flat(r,PAVE,'paving'));DECKS.forEach(r=>flat(r,DECK,'deck'));flat(SALAO,DECK,'tile');RUBBER.forEach(r=>flat(r,PAVE,'fabric',0x5b3f44));flat(ZEN,DECK,'deck');DRIVE.forEach(r=>flat(r,PAVE,'paving',0x9a8272));b.box(...PET,GRASS,GRASS+.012,0xb4cfa0,'grass');
  // ruas: norte (Rua Comendador Queiroz de Oliveira) e leste
  flat([-9,-52.4,47,-48.9],GRASS-.03,'paving');flat([43.2,-48.9,47,30],GRASS-.03,'paving');flat([41.7,-48.9,43.2,-6.4],GRASS-.03,'paving');flat([-90,-61,130,-52.4],-.38,'asphalt');flat([47,-52.4,56,80],-.38,'asphalt');
  flat([-160,16.3,47,150],-.34,'grass',0xe3ead2);flat([-160,-52.4,-5.9,16.3],-.34,'grass',0xe3ead2);flat([-160,-170,220,-61],-.34,'grass',0xe3ead2);flat([56,-52.4,220,150],-.34,'grass',0xe3ead2);
  for(let x=-86;x<126;x+=6)b.box(x,-56.8,x+3,-56.66,-.38,-.368,0xf2efe6);for(let z=-48;z<76;z+=6)b.box(51.4,z,51.54,z+3,-.38,-.368,0xf2efe6);
  // muros com sebe
  const M=(x1,z1,x2,z2,green)=>{S(x1,z1,x2,z2,-.35,2.2,0xf0ebe2,'stucco');b.box(x1-.05,z1-.05,x2+.05,z2+.05,2.2,2.28,0x8c8782);if(green){const g=.32,r=green==='n'?[x1,z1-g,x2,z1]:green==='s'?[x1,z2,x2,z2+g]:green==='w'?[x1-g,z1,x1,z2]:[x2,z1,x2+g,z2];b.box(...r,-.2,2.05,0xffffff,'hedge');hit(...r,2.05);const L=Math.max(r[2]-r[0],r[3]-r[1]);for(let i=0;i<L*3.2;i++)clump(r[2]-r[0]>1?rnd(r[0],r[2]):(green==='w'?r[0]:r[2]),rnd(.1,2.15),r[3]-r[1]>1?rnd(r[1],r[3]):(green==='n'?r[1]:r[3]),.16,.2,.16,2,.3,tropical);}};
  M(-5.75,-48.8,-5.55,13.1,'e');M(-5.55,12.95,4.1,13.15,'n');M(3.95,13.55,11.25,13.75,'n');M(3.95,13.1,4.1,13.6);M(11.1,14,14.45,14.2,'n');M(11.1,13.7,11.25,14.05);M(14.28,15.1,19.35,15.3,'n');M(14.28,14.15,14.45,15.15);M(19.2,16.1,37.3,16.3);M(19.2,15.25,19.35,16.15);M(37.1,10.1,37.3,16.1);M(37.3,10.1,43.1,10.3,'n');
  M(42.9,-6.4,43.1,10.1,'w');M(41.4,-6.6,43.1,-6.4);M(41.4,-18.6,41.6,-6.6);M(41.4,-48.6,41.6,-29.6,'w');M(-5.55,-48.8,41.6,-48.6,'s');
  // guarita, acesso de pedestres e portão de veículos (fechados: o mundo termina aqui)
  S(37.6,-21.7,40.9,-18.7,-.2,2.6,0xefece6,'stucco');S(37.4,-21.95,41.6,-21.7,-.2,2.95,0x6d7277,'stucco');b.box(37.2,-22,41.8,-18.4,2.9,3.02,0x2b3036,'metal');for(let z=-24.2;z<-22;z+=.32)b.box(37.4,z,41.8,z+.09,2.9,3.02,0x2b3036,'metal');S(41.4,-24.4,41.6,-24.2,-.2,3,0x6d7277,'stucco');
  b.box(38.4,-18.7,40.2,-18.66,.95,1.9,0x33485a,'window');b.box(40.9,-21.0,40.94,-19.5,.95,1.9,0x33485a,'window');b.box(37.56,-20.6,37.6,-19.8,-.12,1.95,0x7f6a55,W);
  const gate=(z0,z1)=>{for(let z=z0+.08;z<z1;z+=.15)b.box(41.48,z,41.52,z+.045,-.1,2.25,0x9b958c,'metal');for(const y of[.05,1.15,2.2])b.box(41.46,z0,41.54,z1,y,y+.06,0x9b958c,'metal');hit(41.4,z0,41.6,z1,2.3);};gate(-24.2,-21.95);gate(-29.6,-24.4);b.box(40.6,-29.2,40.9,-25.1,PAVE,PAVE+.012,C.must);
  S(37.5,-15,40.5,-6.2,-.2,2.5,0xf4f2ee,'stucco');b.box(37.35,-15.15,40.65,-6.05,2.5,2.62,0xffffff);for(let z=-14.2;z<-7;z+=1.8)b.box(37.46,z,37.5,z+.9,-.1,2,0x8f979e,'gloss');
  // ---- piscina
  POOLS.forEach(([x1,z1,x2,z2,dp],i)=>{const y=WATER-dp;b.box(x1,z1,x2,z2,y-.15,y,0xffffff,'pool');});const E=.26,edge=(x1,z1,x2,z2,y=-1.75)=>{b.box(x1,z1,x2,z2,y,-.17,0xe6f2ec,'pool');b.box(x1,z1,x2,z2,-.17,-.11,0x9dbfae,'stone');};
  edge(-5.55,12.64,4,12.95);edge(4,13.3,11.1,13.55);edge(11.1,13.74,14.28,14);edge(-5.3,8.96-E,4,8.96);edge(4,9.75-E,11.1,9.75);edge(11.1,10.74-E,14.28,10.74);edge(14.28,10.74-E,14.28+E,13.74);edge(4,8.96-E,4+E,9.75-E);edge(11.1,9.75-E,11.1+E,10.74-E);edge(3.86,12.64,4,13.55);edge(10.96,13.3,11.1,14);edge(-5.55,8.7,-5.3,12.64);
  b.box(3.86,9.75,4,12.64,-1.75,WATER-.24,0xe6f2ec,'pool');
  // espreguiçadeiras da prainha, como no book (p. 13): quatro, ripadas, com o encosto para o lado do muro verde
  {const SEAT=.32,WIDTH=.66,SLAT=.085,SLAT_GAP=.025,SLAT_THICK=.03,RAIL_HEIGHT=.08,RAIL_WIDTH=.045,LOUNGER_X=[5.2,6.8,8.4,10],FOOT_Z=10.45,floor=WATER-.24;
  const PROFILE=[[0,SEAT],[.55,SEAT+.04],[1.05,SEAT-.05],[1.85,SEAT+.45]]; // de perfil: [distância a partir dos pés, altura]
  const slats=[],frame=[],piece=(list,w,h,d,x,y,z,tilt=0)=>list.push(new THREE.BoxGeometry(w,h,d).rotateX(tilt).translate(x,y,z));
  for(const x of LOUNGER_X){for(let i=1;i<PROFILE.length;i++){const[u0,h0]=PROFILE[i-1],[u1,h1]=PROFILE[i],du=u1-u0,dh=h1-h0,length=Math.hypot(du,dh),tilt=-Math.atan2(dh,du);
        for(let s=SLAT/2;s<length;s+=SLAT+SLAT_GAP){const k=s/length;piece(slats,WIDTH,SLAT_THICK,SLAT,x,floor+h0+dh*k,FOOT_Z+u0+du*k,tilt);}
        for(const side of[-1,1])piece(frame,RAIL_WIDTH,RAIL_HEIGHT,length+.02,x+side*(WIDTH/2-RAIL_WIDTH),floor+(h0+h1)/2-RAIL_HEIGHT/2,FOOT_Z+(u0+u1)/2,tilt);}
      for(const[u,h]of[[.18,SEAT-.04],[1.2,SEAT-.08]])for(const side of[-1,1])piece(frame,RAIL_WIDTH,h,.14,x+side*(WIDTH/2-RAIL_WIDTH),floor+h/2,FOOT_Z+u);
      hit(x-WIDTH/2,FOOT_Z,x+WIDTH/2,FOOT_Z+1.85,.25);}
  for(const[list,material]of[[slats,mat(0xf3f1ea,'gloss')],[frame,mat(C.wood,W)]]){const mesh=new THREE.Mesh(mergeGeometries(list),material);mesh.castShadow=mesh.receiveShadow=true;EXT.add(mesh);}}
  // guarda-corpo branco do deck: contínuo, com passagem só pelo caminho do playground
  const rail=(x1,z1,x2,z2)=>{const al=x2-x1>z2-z1,L=al?x2-x1:z2-z1,t=.025;for(const[y,h]of[[.06,.04],[.9,.05]])al?b.box(x1,z1-t,x2,z1+t,DECK+y,DECK+y+h,0xf4f4f2,'gloss'):b.box(x1-t,z1,x1+t,z2,DECK+y,DECK+y+h,0xf4f4f2,'gloss');for(let i=0;i<=L/.14;i++){const p=i*.14,q=i%12===0?.03:.014;al?b.box(x1+p-q,z1-q,x1+p+q,z1+q,DECK-.05,DECK+.9,0xf4f4f2,'gloss'):b.box(x1-q,z1+p-q,x1+q,z1+p+q,DECK-.05,DECK+.9,0xf4f4f2,'gloss');}al?hit(x1,z1-.04,x2,z1+.04,.95):hit(x1-.04,z1,x1+.04,z2,.95);};
  rail(-5.4,1.0,-1.1,1.0);rail(-1.1,1.0,-1.1,6.92);rail(-1.1,6.92,4,6.92);rail(4,6.92,4,7.22);rail(4,7.22,11.1,7.22);rail(11.1,7.22,11.1,7.72);rail(11.1,7.72,14.28,7.72);rail(14.28,7.72,14.28,8.32);rail(14.28,8.32,19.2,8.32);rail(19.2,8.32,19.2,8.67);rail(19.2,8.67,33.85,8.67);rail(35.15,8.67,36.95,8.67);rail(36.95,8.67,36.95,10.7);
  // poltronas de madeira: f = sentido (1 olha para +z, -1 para -z)
  const arm=(x,z,f,y=DECK,cu=C.linen,wd=C.wood)=>{const Q=(u1,v1,u2,v2,y0,y1,c,k,r)=>{const z1=f>0?z+v1:z-v2,z2=f>0?z+v2:z-v1;r?b.soft(x+u1,z1,x+u2,z2,y+y0,y+y1,c,k,r):b.box(x+u1,z1,x+u2,z2,y+y0,y+y1,c,k);};Q(-.38,-.36,.38,.36,.14,.24,wd,W);Q(-.31,-.28,.31,.36,.24,.41,cu,'fabric',.05);Q(-.31,-.38,.31,-.22,.36,.84,cu,'fabric',.05);for(const s of[-.38,.32]){Q(s,-.36,s+.06,.36,.52,.57,wd,W);Q(s,-.34,s+.06,-.28,0,.52,wd,W);Q(s,.29,s+.06,.35,0,.52,wd,W);}hit(x-.4,z-.4,x+.4,z+.4,.7);b.shade(x-.36,z-.36,x+.36,z+.36,y+.012,.2,.4);};
  const low=(x,z,y=DECK)=>{b.box(x-.3,z-.3,x+.3,z+.3,y+.3,y+.35,C.wood,W);for(const u of[-.27,.21])for(const v of[-.27,.21])b.box(x+u,z+v,x+u+.06,z+v+.06,y,y+.3,C.wood,W);hit(x-.3,z-.3,x+.3,z+.3,.4);};
  [15.1,16.5,18].forEach(x=>arm(x,14,-1));arm(20.2,15.1,-1);low(17.25,14.1);[15.0,16.5,17.9].forEach(x=>arm(x,8.95,1));arm(20.4,9.3,1);low(15.75,8.9);
  // ---- salão de festas: varanda aberta, telhado cerâmico, churrasqueira
  {const[x1,z1,x2,z2]=SALAO,H=2.75;S(x1+.1,z2-.15,x2,z2,-.2,H,0xf4efe4,'stucco');S(x2-.15,z1,x2,z2-.15,-.2,H,0xf4efe4,'stucco');for(let x=x1+.15;x<x2-.5;x+=3.25)S(x,z1+.05,x+.25,z1+.3,-.2,H,0xf4efe4,'stucco');S(x1+.05,z2-1.5,x1+.2,z2-.15,-.2,H,0xd8d2c6,'stone');
   b.box(x1-.35,z1-.35,x2+.3,z2+.2,H,H+.14,0xf6f1e6);const n=9;for(let i=0;i<n;i++){const t=i*(z2-z1+.6)/2/n;b.box(x1-.45+t,z1-.45+t,x2+.4-t,z2+.25-t,H+.14+i*.17,H+.31+i*.17,0xffffff,'roof');}
   S(x2-.75,12.2,x2-.15,15.7,-.13,.78,0xefe9dd,'stone');b.box(x2-.8,12.15,x2-.15,15.7,.78,.84,0xf7f5f0,'gloss');S(x2-.95,11.1,x2-.15,12.1,-.13,.8,0xa9593c,W);b.box(x2-.95,11.1,x2-.15,12.1,.8,1.6,0xa9593c,'stucco');b.box(x2-.96,11.25,x2-.93,11.95,.85,1.35,0x1b1512);b.box(x2-.75,11.3,x2-.15,11.9,1.6,H,0xa9593c,'stucco');b.box(x2-.17,12.6,x2-.15,15.2,1.35,1.95,0xd9cdb8);
   [[25.2,12.4],[25.2,14.5],[28,12.4],[28,14.5],[30.8,12.4],[30.8,14.5],[33.5,12.4],[33.5,14.5]].forEach(([x,z])=>{const y=DECK;b.cyl(x,z,.52,y+.71,y+.75,PG,W);b.cyl(x,z,.12,y,y+.71,PG,W,'cone');b.cyl(x,z,.05,y+.75,y+.84,0xffffff,'gloss');b.ball(x,y+.9,z,.09,.07,.09,0x5f9440);hit(x-.45,z-.45,x+.45,z+.45,.8);for(const[u,v]of[[.78,0],[-.78,0],[0,.78],[0,-.78]]){b.soft(x+u-.2,z+v-.2,x+u+.2,z+v+.2,y+.42,y+.46,0xf4efe4,'fabric',.02);const bu=Math.sign(u)*.18,bv=Math.sign(v)*.18;b.soft(x+u+bu-(v?.2:.02),z+v+bv-(u?.2:.02),x+u+bu+(v?.2:.02),z+v+bv+(u?.2:.02),y+.6,y+.8,PG,W,.015);for(const a of[-.17,.13])for(const c of[-.17,.13])b.box(x+u+a,z+v+c,x+u+a+.04,z+v+c+.04,y,y+(bu*a>0&&bu||bv*c>0&&bv?.6:.42),PG,W);hit(x+u-.18,z+v-.18,x+u+.18,z+v+.18,.8);}b.shade(x-.5,z-.5,x+.5,z+.5,y+.012,.4,.3);});
   for(let x=x1+.4;x<x2;x+=.45)b.box(x,8.7,x+.08,z1-.3,2.35,2.45,PG,W);for(let x=x1+.4;x<x2;x+=3.25){b.box(x,8.72,x+.14,8.86,DECK,2.35,PG,W);hit(x,8.7,x+.14,8.86,2);}b.box(x1+.3,8.72,x2-.1,8.86,2.25,2.35,PG,W);}
  // ---- pergolado e mesa de piquenique
  const perg=(x1,z1,x2,z2,y0,vines,al='x',st=.42)=>{const nx=Math.max(1,Math.round((x2-x1)/4)),nz=Math.max(1,Math.round((z2-z1)/4.5));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const x=x1+(x2-x1-.16)*i/nx,z=z1+(z2-z1-.16)*j/nz;S(x,z,x+.16,z+.16,y0,2.45,PG,W);}
    if(al==='x'){for(let j=0;j<=nz;j++){const z=z1+(z2-z1-.16)*j/nz;b.box(x1-.25,z+.03,x2+.25,z+.13,2.45,2.62,PG,W);}for(let x=x1;x<x2;x+=st)b.box(x,z1-.25,x+.07,z2+.25,2.62,2.74,PG,W);}else{for(let i=0;i<=nx;i++){const x=x1+(x2-x1-.16)*i/nx;b.box(x+.03,z1-.25,x+.13,z2+.25,2.45,2.62,PG,W);}for(let z=z1;z<z2;z+=st)b.box(x1-.25,z,x2+.25,z+.07,2.62,2.74,PG,W);}
    if(vines)for(let i=0;i<(x2-x1)*(z2-z1)*vines;i++)clump(rnd(x1,x2),2.82,rnd(z1,z2),.34,.1,.34,4,.34,greens);};
  const pic=(x,z,y,ax='x',l=1.8)=>{const Q=(u1,v1,u2,v2,y0,y1,c=PL)=>ax==='x'?b.box(x+u1,z+v1,x+u2,z+v2,y+y0,y+y1,c,W):b.box(x+v1,z+u1,x+v2,z+u2,y+y0,y+y1,c,W),h=l/2;for(let i=0;i<4;i++)Q(-h,-.38+i*.19,h,-.2+i*.19,.7,.75);for(const v of[-.82,.54])Q(-h,v,h,v+.28,.41,.46);for(const u of[-h+.25,h-.34]){Q(u,-.8,u+.09,.8,.31,.41,PG);Q(u,-.3,u+.09,.3,.62,.7,PG);Q(u,-.24,u+.09,-.12,0,.62,PG);Q(u,.12,u+.09,.24,0,.62,PG);for(const v of[-.74,.62])Q(u,v,u+.09,v+.12,0,.31,PG);}ax==='x'?hit(x-h,z-.82,x+h,z+.82,.8):hit(x-.82,z-h,x+.82,z+h,.8);b.shade(...(ax==='x'?[x-h,z-.8,x+h,z+.8]:[x-.8,z-h,x+.8,z+h]),y+.012,.3,.35);};
  // espaço grill
  perg(-5.1,1.5,-1.5,7.2,DECK,1.1,'z');pic(-3,2.9,DECK,'x',2);pic(-3,5.4,DECK,'x',2);S(-5.35,3.2,-4.75,6.0,DECK,.76,0x6a6d70,'gloss');b.box(-5.4,3.15,-4.7,6.05,.76,.82,0xeae6dc,'stone');S(-5.45,6.1,-4.6,7.1,DECK,1.9,0xa9593c,'stucco');b.box(-4.61,6.3,-4.58,6.9,.75,1.25,0x1b1512);b.box(-5.4,6.3,-4.9,6.9,1.9,3.1,0xa9593c,'stucco');
  // eco fitness
  perg(-4.6,-10.9,4.8,-7,PAVE,.9,'x');perg(-4.5,-6.6,-.7,-1.9,PAVE,.8,'z');
  for(const[x,z]of[[-3.4,-8.2],[-3.4,-9.6]]){b.soft(x,z,x+1.7,z+.6,PAVE,PAVE+.03,0xe3c25a,'fabric',.012);}for(const x of[.6,2.9]){for(const u of[0,1.15])for(const v of[0,1.0])S(x+u,-10.4+v,x+u+.08,-10.32+v,PAVE,2.2,0x1f2327,'metal');for(const v of[.0,1.0])b.box(x,-10.4+v,x+1.23,-10.32+v,2.12,2.2,0x1f2327,'metal');b.cylx(x-.3,x+1.5,1.15,-9.32,.02,C.steel,'metal');for(const s of[-.28,1.36])b.cylx(x+s,x+s+.1,1.15,-9.32,.2,0x15171a);b.soft(x+.42,-9.9,x+.8,-8.7,PAVE+.38,PAVE+.48,0x22262b,'fabric',.03);b.box(x+.55,-9.6,x+.65,-8.9,PAVE,PAVE+.38,0x22262b,'metal');hit(x+.4,-9.9,x+.82,-8.7,.5);}
  S(-4.4,-5.6,-3.9,-3,PAVE,.2,0x22262b,'metal');for(let i=0;i<8;i++)b.ball(-4.15,.32,-5.45+i*.33,.13,.13,.13,[0xc8402f,C.must,0x2c7a4a,0x2456a6][i%4],'gloss');
  // eco cross
  for(const z of[-10.7,-8.9])for(const x of[8.4,10.6])S(x,z,x+.09,z+.09,PAVE,2.5,0x2b3b5a,'metal');for(const z of[-10.7,-8.9])b.cylx(8.4,10.7,2.45,z+.045,.025,0x2b3b5a,'metal');for(const x of[8.44,10.64])b.cylz(-10.7,-8.8,x,2.3,.025,0x2b3b5a,'metal');S(6.4,-7.9,7.2,-7.4,PAVE,.4,C.must,'gloss');S(6.9,-9.6,7.7,-9.1,PAVE,.55,C.must,'gloss');S(8.9,-7.7,9.7,-7.2,PAVE,.25,C.must,'gloss');
  // bancos
  const bench=(x,z,ax,f,y=GRASS)=>{const Q=(a,v1,c,v2,y0,y1,col,k)=>{const p=f>0?[v1,v2]:[-v2,-v1];ax==='x'?b.box(x+a,z+p[0],x+c,z+p[1],y+y0,y+y1,col,k):b.box(x+p[0],z+a,x+p[1],z+c,y+y0,y+y1,col,k);};for(let i=0;i<4;i++)Q(-.8,-.18+i*.11,.8,-.09+i*.11,.42,.46,PG,W);for(let i=0;i<3;i++)Q(-.8,-.24,.8,-.205,.55+i*.12,.65+i*.12,PG,W);for(const u of[-.68,.62]){Q(u,-.22,u+.06,.24,.38,.42,0x2b333b,'metal');Q(u,-.2,u+.06,-.145,-.03,.9,0x2b333b,'metal');Q(u,.18,u+.06,.24,-.03,.42,0x2b333b,'metal');}ax==='x'?hit(x-.8,z-.25,x+.8,z+.25,.9):hit(x-.25,z-.8,x+.25,z+.8,.9);b.shade(...(ax==='x'?[x-.8,z-.22,x+.8,z+.22]:[x-.22,z-.8,x+.22,z+.8]),y+.012,.15,.35);};
  const white=(x,z,ax)=>{ax==='x'?S(x-1,z-.22,x+1,z+.22,GRASS,.25,0xf4f3f0,'stone'):S(x-.22,z-1,x+.22,z+1,GRASS,.25,0xf4f3f0,'stone');};
  bench(7.1,-6.75,'x',-1);white(14.6,-10.7,'x');white(26.5,-7.2,'z');white(26.5,-10.9,'z');bench(11.2,-43.8,'z',1);bench(11.2,-46.4,'z',1);bench(22,-7.4,'x',-1);
  for(const[x,z,c]of[[13,-7.6,0x2f7fc8],[14.2,-8.8,C.must]]){b.ball(x,.02,z,.42,.26,.42,c,'fabric');b.ball(x,.28,z+.16,.3,.26,.24,c,'fabric');hit(x-.3,z-.3,x+.3,z+.3,.5);}
  // ---- playground
  {const Y=GRASS,bl=0x2f6fc4,x1=37.7,x2=40.2,z1=-.9,z2=1.4;for(const x of[x1,(x1+x2)/2,x2-.1])for(const z of[z1,z2-.1])S(x,z,x+.1,z+.1,Y,2.6,bl,'metal');for(const y of[1.05])b.box(x1,z1,x2,z2,y-.08,y,0x3f86d0);hit(x1,z1,x2,z2,1);for(const y of[1.45,1.8,2.5])for(const z of[z1,z2-.06])b.box(x1,z,x2,z+.06,y,y+.06,bl,'metal');for(const y of[1.45,1.8,2.5])for(const x of[x1,x2-.06])b.box(x,z1,x+.06,z2,y,y+.06,bl,'metal');b.box(x1-.1,z1-.1,(x1+x2)/2,z2+.1,2.6,2.7,bl,'gloss');for(let i=0;i<7;i++)b.box(x1+.3+i*.28,z2-.04,x1+.34+i*.28,z2,Y,1.05,bl,'metal');
   S(36.5,7.9,36.6,8.0,Y,2.3,C.wood,W);S(36.5,8.6,36.6,8.7,Y,2.3,C.wood,W);S(41,7.9,41.1,8.0,Y,2.3,C.wood,W);S(41,8.6,41.1,8.7,Y,2.3,C.wood,W);b.box(36.5,7.9,36.6,8.7,2.2,2.3,C.wood,W);b.box(41,7.9,41.1,8.7,2.2,2.3,C.wood,W);b.box(36.5,8.24,41.1,8.36,2.24,2.36,C.wood,W);
   b.ball(36.9,Y,5.2,.75,.7,.75,C.must,'gloss');hit(36.4,4.7,37.4,5.7,.5);for(const[x,z,c]of[[36.1,-1.5,C.must],[36.4,-3.4,0xe0504a]]){b.cyl(x,z,.62,.12,.15,0x23262b,'fabric');torus(x,.15,z,.7,.055,c,'y');for(let i=0;i<6;i++){const a=i*1.047;b.cyl(x+Math.cos(a)*.66,z+Math.sin(a)*.66,.025,Y,.15,C.steel,'metal');}hit(x-.6,z-.6,x+.6,z+.6,.2);}
   {const x=40.6,z=-4.2;b.cyl(x,z,.85,-.08,-.03,C.teal,'gloss');b.cyl(x,z,.05,Y,.9,C.teal,'metal');torus(x,.62,z,.5,.022,C.teal,'y');for(let i=0;i<4;i++){const a=i*1.571+.4;b.soft(x+Math.cos(a)*.62-.13,z+Math.sin(a)*.62-.13,x+Math.cos(a)*.62+.13,z+Math.sin(a)*.62+.13,.18,.22,C.teal,'gloss',.02);b.cyl(x+Math.cos(a)*.62,z+Math.sin(a)*.62,.02,-.03,.18,C.teal,'metal');}hit(x-.75,z-.75,x+.75,z+.75,.7);}
   for(const[u,v]of[[0,0],[.35,.2],[.1,.5]])S(36+u,2.3+v,36.26+u,2.56+v,Y,.1,0xf4f3f0,'gloss');}
  // ---- praça piquenique e horta vertical (cobogó com vasos)
  pic(1.2,-25.8,GRASS,'x',2.2);pic(1.2,-28.4,GRASS,'x',2.2);
  for(let z=-31;z<-23.6;z+=.3)for(let y=0;y<8;y++){b.box(-1.38,z,-1.28,z+.05,-.2+y*.3,.1+y*.3,0xc9c4ba,'stone');b.box(-1.38,z,-1.28,z+.3,-.2+y*.3,-.15+y*.3,0xc9c4ba,'stone');if((Math.round(z/.3)+y)%2===0){b.soft(-1.27,z+.06,-1.05,z+.29,-.12+y*.3,.08+y*.3,0xd9733a,'gloss',.02);clump(-1.12,.12+y*.3,z+.17,.09,.09,.09,2,.17,greens);}}hit(-1.4,-31,-1.05,-23.6,2.2);
  for(let i=0;i<9;i++){const z=-15.7-i*3.58,x=-3.85;b.cyl(x,z,1.42,GRASS,1.9,0x2f6fc4,'gloss');b.cyl(x,z,1.5,1.9,2.02,0x2a62ae,'gloss');b.cyl(x,z,.9,2.02,2.2,0x2f6fc4,'gloss','cone');b.cyl(x,z,.4,2.2,2.3,0x2a62ae,'gloss');hit(x-1.3,z-1.3,x+1.3,z+1.3,2.2);}
  // ---- espaço zen: deck, pergolado, tapetes e fios de luz
  perg(2.9,-29.3,10.7,-24.8,DECK,.12,'x',.5);for(let i=0;i<4;i++){const x=4+i*1.5;b.soft(x,-28.6,x+.62,-26.8,DECK,DECK+.03,0xf0ebe2,'fabric',.012);b.cylx(x,x+.62,DECK+.11,-28.75,.09,0xb9b4ab,'fabric');}for(const[x,z]of[[9.6,-25.8],[9.9,-26.8]]){b.cyl(x,z,.26,DECK,DECK+.36,0x9fb7c4,'fabric');hit(x-.22,z-.22,x+.22,z+.22,.4);}
  const lights=(x1,z1,x2,z2,y)=>{const n=Math.round(Math.hypot(x2-x1,z2-z1)/.38);for(let i=0;i<=n;i++){const t=i/n,s=y-.5*4*t*(1-t)*.5;b.ball(x1+(x2-x1)*t,s,z1+(z2-z1)*t,.035,.045,.035,0xffe2a0,'glow');}};for(let i=0;i<5;i++)lights(3.2+i*1.7,-29.2,4+i*1.6,-24.9,2.6);
  // ---- praça respiro
  const col=(x,z,f,c)=>arm(x,z,f,GRASS,c,PG);col(11.5,-28.6,1,C.linen);col(11.5,-25.6,-1,0xe3b23c);col(12.9,-28.6,1,0xd8493a);col(12.9,-25.6,-1,C.teal);for(const[x,z]of[[12.1,-27.3],[12.3,-26.7]]){b.cyl(x,z,.26,GRASS,GRASS+.36,0xcfae86,'fabric');hit(x-.22,z-.22,x+.22,z+.22,.4);}col(23.6,-27.6,-1,C.linen);col(23.2,-29.4,1,C.teal);col(24.6,-29.3,1,0xd8493a);
  // ---- food park: furgão de madeira, mesas dobráveis e luzes
  {const x=27.7,z=-29.2,Y=PAVE;S(x,z,x+2.3,z+1.35,Y+.45,1.15,0xb98a5c,W);b.box(x,z,x+2.3,z+.06,1.15,2.15,0xb98a5c,W);b.box(x,z,x+.06,z+1.35,1.15,2.15,0xb98a5c,W);b.box(x+2.24,z,x+2.3,z+1.35,1.15,2.15,0xb98a5c,W);b.box(x-.12,z-.1,x+2.42,z+1.5,2.15,2.25,0xe0762f,'gloss');b.box(x,z+1.35,x+2.3,z+1.72,1.1,1.15,C.wood,W);b.soft(x+2.3,z+.1,x+3.35,z+1.25,Y+.3,1.0,0xf2eee4,'gloss',.12);b.soft(x+2.3,z+.15,x+3.0,z+1.2,1.0,1.65,0xf2eee4,'gloss',.1);b.box(x+2.99,z+.25,x+3.02,z+1.1,1.05,1.5,0x33485a,'window');for(const[u,v]of[[.4,.05],[.4,1.2],[2.8,.6]]){b.cylz(z+v,z+v+.12,x+u,Y+.28,.28,0x17191c);}hit(x,z,x+3.35,z+1.7,2);b.shade(x,z,x+3.3,z+1.4,Y+.012,.3,.45);
   const ft=(x,z)=>{b.box(x-.33,z-.33,x+.33,z+.33,Y+.7,Y+.74,PL,W);for(const s of[-.28,.24])for(const v of[-.28,.24])b.box(x+s,z+v,x+s+.04,z+v+.04,Y,Y+.7,PG,W);hit(x-.33,z-.33,x+.33,z+.33,.8);for(const[u,v]of[[.68,0],[-.68,0],[0,.68],[0,-.68]]){b.box(x+u-.18,z+v-.18,x+u+.18,z+v+.18,Y+.42,Y+.45,PL,W);const q=u?Math.sign(u)*.17:0,w=v?Math.sign(v)*.17:0;b.box(x+u+q-(v?.18:.012),z+v+w-(u?.18:.012),x+u+q+(v?.18:.012),z+v+w+(u?.18:.012),Y+.62,Y+.82,PL,W);for(const a of[-.17,.14])for(const c of[-.17,.14])b.box(x+u+a,z+v+c,x+u+a+.03,z+v+c+.03,Y,Y+(q*a>0||w*c>0?.62:.42),PG,W);hit(x+u-.16,z+v-.16,x+u+.16,z+v+.16,.8);}};ft(27.2,-26.2);ft(29.6,-26);ft(32,-27.6);
   for(const x of[26,33]){b.cyl(x,-25.1,.04,PAVE,3.2,0x2b333b,'metal');b.cyl(x,-29.3,.04,PAVE,3.2,0x2b333b,'metal');hit(x-.06,-25.16,x+.06,-25.04,3);hit(x-.06,-29.36,x+.06,-29.24,3);}for(let i=0;i<5;i++)lights(26,-25.1-i*1.05,33,-25.3-i*1.0,3.1);}
  // ---- motos em duas fileiras
  const moto=(x,z,f,c)=>{const y=PAVE,Q=(a,s1,d,s2,y0,y1,co,k,r)=>{const p=f>0?[a,d]:[-d,-a];r?b.soft(x+p[0],z+s1,x+p[1],z+s2,y+y0,y+y1,co,k,r):b.box(x+p[0],z+s1,x+p[1],z+s2,y+y0,y+y1,co,k);};for(const v of[-.62,.62]){b.cylz(z-.05,z+.05,x+v,y+.3,.3,0x17191c);b.cylz(z-.056,z+.056,x+v,y+.3,.18,0xaab2b9,'metal');}Q(-.35,-.13,.3,.13,.35,.72,c,'gloss',.06);Q(-.8,-.12,-.05,.12,.7,.8,0x1b1d20,'fabric',.04);Q(-.02,-.12,.42,.12,.68,.88,c,'gloss',.07);Q(.52,-.03,.62,.03,.3,.98,0x8b9298,'metal');b.cylz(z-.34,z+.34,x+f*.52,y+.98,.018,0x22262b,'metal');Q(.58,-.08,.7,.08,.72,.88,0xf4f1d8,'gloss',.03);hit(x-.9,z-.25,x+.9,z+.25,.9);b.shade(x-.85,z-.12,x+.85,z+.12,y+.012,.2,.45);};
  for(let z=-30.4;z>-46.6;z-=1.02){b.box(34.2,z,36.3,z+.06,PAVE,PAVE+.012,0xffffff);b.box(38.1,z,40.1,z+.06,PAVE,PAVE+.012,0xffffff);const c=[0xb93a2c,0x23272d,0x2f6fc4,0xe6e6e6];if(rnd()<.6)moto(35.2,z-.48,1,c[Math.floor(rnd(0,3.99))]);if(rnd()<.6)moto(39.1,z-.48,-1,c[Math.floor(rnd(0,3.99))]);}
  // ---- pet place
  for(const[x1,z1,x2,z2]of[[-1.2,-42.95,3.6,-42.9],[4.7,-42.95,9.7,-42.9],[-1.25,-47.6,-1.2,-42.9],[9.7,-47.6,9.75,-42.9]]){const al=x2-x1>1,L=al?x2-x1:z2-z1;for(let i=0;i<=L/.16;i++){const p=i*.16;al?b.box(x1+p,z1,x1+p+.02,z2,GRASS,.75,0x59636c,'metal'):b.box(x1,z1+p,x2,z1+p+.02,GRASS,.75,0x59636c,'metal');}b.box(x1,z1,x2,z2,.72,.77,0x59636c,'metal');hit(x1,z1,x2,z2,.8);}
  b.cylx(.4,3.0,.12,-46.6,.36,0xd23a34,'fabric');for(let i=0;i<6;i++)torus(.45+i*.5,.12,-46.6,.365,.02,0xa82a26,'x');b.cylx(2.99,3.01,.12,-46.6,.31,0x3a1210);hit(.4,-46.95,3,-46.25,.5);for(const[x,z,y,r]of[[4.9,-45.6,.55,.42],[5.8,-45.6,.75,.42],[6.7,-45.6,.55,.42]]){torus(x,y,z,r,.025,C.must,'x');b.cyl(x,z,.02,GRASS,y-r,C.steel,'metal');}S(7.6,-44.6,8.4,-43.8,GRASS,.35,0x2f6fc4,'gloss');b.box(7.6,-44.6,8.4,-43.8,.35,.38,0xe0504a,'gloss');bench(8.8,-46.2,'z',-1);
  // ---- praça de jogos, como no book (p. 17): bancos coloridos em zigue-zague, poltronas-ovo, mesas cônicas e mesas com quatro banquinhos
  {const CONCRETE=0xa6a8a6,BENCH_TOP=GRASS+.45,BENCH_WIDTH=.55,PLANK_GAP=.012,CHAIR_RADIUS=.44,CHAIR_OPENING=1.05,CHAIR_TILT=.6,TABLE_TOP=GRASS+.34;
  const parts=new Map(),piece=(color,kind,geo)=>{const key=color+kind;if(!parts.has(key))parts.set(key,{color,kind,list:[]});parts.get(key).list.push(geo);};
  const PATH=[[13,-45.4],[14.55,-46.8],[17.06,-44.3],[20.2,-45.6],[22.1,-44.6]]; // os três nós do meio têm árvore (lista T)
  [0x3f9e48,0xb53a2a,0x2a4f9e,0xdcab2c].forEach((color,i)=>{const[x0,z0]=PATH[i],[x1,z1]=PATH[i+1],dx=x1-x0,dz=z1-z0,length=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),mx=(x0+x1)/2,mz=(z0+z1)/2;
    const box=(w,h,d,side,y)=>piece(color,W,new THREE.BoxGeometry(w,h,d).translate(side,y,0).rotateY(yaw).translate(mx,0,mz)),lift=i*.002; // evita faces no mesmo plano nas quinas
    box(BENCH_WIDTH-.04,BENCH_TOP-.04-GRASS,length+.2,0,(GRASS+BENCH_TOP-.04)/2+lift);
    const plank=(BENCH_WIDTH-2*PLANK_GAP)/3;for(const k of[-1,0,1])box(plank,.035,length+.24,k*(plank+PLANK_GAP),BENCH_TOP-.018+lift);
    for(let s=0;s<=length;s+=.3){const x=x0+dx*s/length,z=z0+dz*s/length;hit(x-.26,z-.26,x+.26,z+.26,.45);}});
  // poltrona-ovo: esfera aberta na frente e em cima, virada para a mesa
  const egg=(x,z,[tx,tz])=>{const yaw=Math.atan2(tx-x,tz-z),outer=new THREE.SphereGeometry(CHAIR_RADIUS,16,10,0,Math.PI*2,CHAIR_OPENING,Math.PI-CHAIR_OPENING),inner=outer.clone().scale(.86,.86,.86),index=inner.index.array,normals=inner.attributes.normal.array;
    for(let i=0;i<index.length;i+=3)[index[i],index[i+1]]=[index[i+1],index[i]];for(let i=0;i<normals.length;i++)normals[i]*=-1;
    const rim=new THREE.TorusGeometry(CHAIR_RADIUS*Math.sin(CHAIR_OPENING)*.93,CHAIR_RADIUS*.065,6,20).rotateX(Math.PI/2).translate(0,CHAIR_RADIUS*Math.cos(CHAIR_OPENING)*.93,0);
    for(const g of[outer,inner,rim])piece(CONCRETE,'stone',g.rotateX(CHAIR_TILT).scale(1,.9,1).rotateY(yaw).translate(x,GRASS+CHAIR_RADIUS*.82,z));hit(x-.34,z-.34,x+.34,z+.34,.6);};
  const cone=([x,z])=>{piece(CONCRETE,'stone',new THREE.CylinderGeometry(.34,.21,TABLE_TOP-GRASS,18).translate(x,(GRASS+TABLE_TOP)/2,z));hit(x-.3,z-.3,x+.3,z+.3,.4);};
  const chessBoard=(x,z,y)=>{const CELL=.06;b.box(x-.24,z-.24,x+.24,z+.24,y,y+.012,0xf1efe8);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const u=x-.24+i*CELL,v=z-.24+j*CELL;if((i+j)%2)b.box(u,v,u+CELL,v+CELL,y+.012,y+.015,0x2b2f34);if(j<2||j>5)b.cyl(u+CELL/2,v+CELL/2,.017,y+.012,y+(j===0||j===7?.095:.065),j<2?0xf6f4ee:0x22262b,'gloss','cone');}};
  const wallTable=[17.6,-46.75],towerTable=[20.3,-44.1];
  cone(wallTable);egg(16.6,-46.6,wallTable);egg(17.3,-45.95,wallTable);
  cone(towerTable);chessBoard(...towerTable,TABLE_TOP);egg(19.3,-43.6,towerTable);egg(21.25,-43.55,towerTable);
  // mesas de concreto com quatro banquinhos
  for(const[x,z]of[[14,-43.6],[22.9,-46.5]]){piece(CONCRETE,'stone',new THREE.BoxGeometry(.82,.08,.82).translate(x,GRASS+.72,z));piece(CONCRETE,'stone',new THREE.CylinderGeometry(.11,.11,.7,12).translate(x,GRASS+.34,z));chessBoard(x,z,GRASS+.76);
    for(const[u,v]of[[.7,0],[-.7,0],[0,.7],[0,-.7]]){const along=u?[.24,.42]:[.42,.24];piece(CONCRETE,'stone',new THREE.BoxGeometry(along[0],.1,along[1]).translate(x+u,GRASS+.43,z+v));piece(CONCRETE,'stone',new THREE.CylinderGeometry(.085,.085,.4,10).translate(x+u,GRASS+.19,z+v));hit(x+u-.2,z+v-.2,x+u+.2,z+v+.2,.45);}hit(x-.41,z-.41,x+.41,z+.41,.76);}
  for(const{color,kind,list}of parts.values()){const mesh=new THREE.Mesh(mergeGeometries(list),mat(color,kind));mesh.castShadow=mesh.receiveShadow=true;EXT.add(mesh);}}
  // ---- bicicletário: estrutura branca com trepadeira
  {const[x1,z1,x2,z2]=[25.7,-47.4,32.6,-44.4];b.box(x1,z1,x2,z2,GRASS,PAVE,0xdedbd4,'stone');for(let x=x1;x<=x2;x+=2.3)for(const z of[z1,z2-.1]){S(x,z,x+.1,z+.1,GRASS,2.35,0xf0f0ee,'gloss');}for(let x=x1;x<=x2;x+=2.3)b.box(x,z1,x+.1,z2,2.35,2.43,0xf0f0ee,'gloss');for(const z of[z1,(z1+z2)/2,z2-.1])b.box(x1,z,x2,z+.08,2.43,2.5,0xf0f0ee,'gloss');for(let i=0;i<46;i++)clump(rnd(x1,x2),2.6,rnd(z1,z2),.36,.1,.36,4,.34,greens);
   for(let i=0;i<10;i++){const x=x1+.5+i*.62,z=-46.4,c=[0xd8493a,0x2f6fc4,0x3fa84f,0xf4f1ea,C.must][i%5],y=PAVE;torus(x,y+.33,z-.5,.31,.022,0x1b1d20,'x');torus(x,y+.33,z+.5,.31,.022,0x1b1d20,'x');b.box(x-.018,z-.5,x+.018,z+.02,y+.31,y+.35,c,'gloss');b.box(x-.018,z-.02,x+.018,z+.02,y+.31,y+.82,c,'gloss');b.box(x-.018,z-.02,x+.018,z+.46,y+.72,y+.76,c,'gloss');b.box(x-.018,z+.44,x+.018,z+.5,y+.33,y+.95,c,'gloss');b.soft(x-.06,z-.12,x+.06,z+.12,y+.83,y+.88,0x1b1d20,'fabric',.02);b.cylx(x-.26,x+.26,y+.96,z+.46,.014,0x1b1d20,'metal');}hit(x1+.2,-47.2,x2-.2,-45.6,.9);}
  // ---- postes
  POSTS.forEach(([x,z])=>{b.cyl(x,z,.05,-.2,3.1,0x2b333b,'metal');b.cyl(x,z,.09,-.2,.1,0x2b333b,'metal');b.cyl(x,z,.17,3.1,3.36,0xfff3cf,'glow','cone');b.cyl(x,z,.2,3.36,3.4,0x2b333b,'metal');hit(x-.07,z-.07,x+.07,z+.07,3);});
  // ---- canteiros tropicais ao longo das torres (menos na frente do lazer, que tem caminho)
  const bed=(x1,x2,z1,z2)=>{b.box(x1,z1,x2,z2,-.2,.12,0xffffff,'hedge');hit(x1,z1,x2,z2,.5);for(let x=x1+.25;x<x2;x+=.5){const h=rnd(.35,.75);clump(x,.12+h*.5,rnd(z1+.25,z2-.25),.3,h*.55,.3,12,.4,rnd()<.12?[0xd94f86,0x5a9a3f]:tropical);}};
  for(const[z1,z2,a,c]of[[-6.3,-5.35,16.7,19.3],[-12.3,-11.35,16.7,19.3],[-23.7,-22.95,14.3,19.2],[-30.65,-29.75,16.7,20.1],[-42.2,-41.35,14.3,19.2]]){bed(.3,a,z1,z2);bed(c,z1===-30.65?25.4:33.1,z1,z2);}
  bed(33.6,33.85,-5,1.2);for(let z=-9;z>-17;z-=1)clump(41,.2,z,.3,.4,.4,8,.36,greens);
  b.lowPoly=true;EXT.add(b.build(22)); // visto de longe: redondos com menos lados
  // ---- vizinhança
  const nb=batch('vizinhança');nb.lowPoly=true;
  for(let i=0;i<64;i++){const s=i%4,w=rnd(6,10),d=rnd(6,10),x=s<2?rnd(-60,s?95:34):s===2?rnd(-58,-19):rnd(60,96),z=s===0?rnd(22,62):s===1?rnd(-98,-72):s===2?rnd(-48,8):rnd(-46,40),h=rnd(3,6.5)+(i%9===0?rnd(6,16):0),c=[0xe6d9c6,0xd6c2ac,0xc9d2d6,0xdfb9a4,0xf0ebe0,0xc7d3bd][i%6];
    nb.box(x,z,x+w,z+d,-.4,h,c,'stucco');if(h<8)for(let k=0;k<5;k++)nb.box(x-.4+k*.7,z-.4+k*.7,x+w+.4-k*.7,z+d+.4-k*.7,h+k*.3,h+(k+1)*.3,0xffffff,'roof');else nb.box(x-.15,z-.15,x+w+.15,z+d+.15,h,h+.5,0xd9d5cc);
    for(let y=.7;y<h-1.4;y+=2.8)for(let u=.8;u<w-1.4;u+=2.2){nb.box(x+u,z-.03,x+u+1.1,z,y,y+1.2,0x3c5163,'window');nb.box(x+u,z+d,x+u+1.1,z+d+.03,y,y+1.2,0x3c5163,'window');}for(let y=.7;y<h-1.4;y+=2.8)for(let u=.8;u<d-1.4;u+=2.2){nb.box(x-.03,z+u,x,z+u+1.1,y,y+1.2,0x3c5163,'window');nb.box(x+w,z+u,x+w+.03,z+u+1.1,y,y+1.2,0x3c5163,'window');}}
  TZ.forEach(tz=>nb.shade(0,tz-HALF,LEN,tz+HALF,PAVE+.012,.9,.5));
  EXT.add(nb.build(75));
  const tm=new THREE.Mesh(mergeGeometries(tori),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.1,envMapIntensity:.6}));tm.castShadow=true;EXT.add(tm);
})();
// escorregadores laranja da casinha
for(const x of[38.35,39.55]){const a=Math.atan2(1.05,2.3),L=Math.hypot(1.05,2.3),g=new THREE.Group(),add=(w,h,u,y,c)=>{const m=new THREE.Mesh(G_.box,mat(c,'gloss'));m.scale.set(w,h,L);m.position.set(u,y,0);m.castShadow=m.receiveShadow=true;g.add(m);};add(.6,.05,0,0,0xe8762c);add(.05,.2,-.32,.07,0xe8762c);add(.05,.2,.32,.07,0xe8762c);g.position.set(x,.5,-2.05);g.rotation.x=-a;EXT.add(g);out.sol.push([x-.35,-3.15,x+.35,-.9,.7]);}
// balanços (animados)
const swings=[37.7,38.8,39.9].map((x,i)=>{const g=new THREE.Group();g.position.set(x,2.26,8.3);for(const s of[-.22,.22]){const m=new THREE.Mesh(G_.box,mat(0x59636c,'metal'));m.scale.set(.015,1.75,.015);m.position.set(s,-.875,0);g.add(m);}const m=new THREE.Mesh(G_.box,mat(C.wood,'board'));m.scale.set(.5,.03,.2);m.position.y=-1.76;m.castShadow=true;g.add(m);EXT.add(g);return{g,i};});
// água com ondulação
const waterN=(()=>{const s=256,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d'),im=g.createImageData(s,s),w=[];for(let i=0;i<14;i++)w.push([Math.round(rnd(-7,7)),Math.round(rnd(-7,7)),rnd(0,6.28),rnd(.4,1)]);
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){let dx=0,dy=0;for(const[a,b,p,k]of w){const t=Math.cos((a*x+b*y)/s*6.2832+p)*k/(1+Math.hypot(a,b)*.12);dx+=t*a;dy+=t*b;}const l=Math.hypot(dx,dy,16);im.data.set([128-dx/l*127,128-dy/l*127,128+16/l*127,255],(y*s+x)*4);}g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();
const waterMat=new THREE.MeshStandardMaterial({color:0x3fa79b,transparent:true,opacity:.62,roughness:.06,metalness:.25,envMapIntensity:1.3,normalMap:waterN,normalScale:new THREE.Vector2(.5,.5),depthWrite:false});
const water=new THREE.Mesh(mergeGeometries(POOLS.map(([x1,z1,x2,z2])=>{const g=new THREE.PlaneGeometry(x2-x1,z2-z1).rotateX(-Math.PI/2);g.translate((x1+x2)/2,WATER,(z1+z2)/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/3.2,-p.getZ(i)/3.2);return g;})),waterMat);water.receiveShadow=true;EXT.add(water);
// ---- vento nas folhas
function windy(m,k){m.onBeforeCompile=sh=>{sh.uniforms.uT=TIME;sh.vertexShader='uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec3 w=transformed;
  #ifdef USE_INSTANCING
  w=(instanceMatrix*vec4(transformed,1.)).xyz;float h=max(transformed.y,0.)*3.;
  #else
  float h=clamp((w.y+.2)*.35,0.,1.6);
  #endif
  transformed.x+=(sin(uT*1.3+w.x*.35+w.z*.2)+.5*sin(uT*3.1+w.z*1.7+w.y))*${k}*h;transformed.z+=(cos(uT*1.1+w.z*.4)+.4*sin(uT*3.7+w.x*1.9))*${k}*.7*h;}`);};m.customProgramCacheKey=()=>'wind'+k;return m;}
const leafTex=canvasTex(256,(g,s)=>{for(let i=0;i<46;i++){const a=rnd(0,6.283),r=rnd(0,s*.38),x=s/2+Math.cos(a)*r,y=s/2+Math.sin(a)*r;g.save();g.translate(x,y);g.rotate(rnd(0,6.283));const l=rnd(78,100);g.fillStyle=`hsl(80,12%,${l}%)`;g.beginPath();g.moveTo(-24,0);g.quadraticCurveTo(0,-15,24,0);g.quadraticCurveTo(0,15,-24,0);g.fill();g.strokeStyle=`hsl(80,10%,${l-22}%)`;g.lineWidth=1.5;g.beginPath();g.moveTo(-22,0);g.lineTo(22,0);g.stroke();g.restore();}},{clamp:true});
const palmTex=canvasTex(256,(g,s)=>{g.strokeStyle='#e8f0d8';g.lineWidth=6;g.beginPath();g.moveTo(0,s/2);g.lineTo(s,s/2);g.stroke();for(let i=4;i<s-4;i+=7){const L=s*.48*Math.sin(Math.min(1,(i+30)/120)*Math.PI/2)*(1-Math.pow(i/s,3)*.75);for(const d of[-1,1]){g.fillStyle=`hsl(80,18%,${rnd(74,98)}%)`;g.beginPath();g.moveTo(i,s/2);g.lineTo(i+36,s/2+d*L);g.lineTo(i+8,s/2);g.fill();}}},{clamp:true});
const bark=[],palms=[];
(function trees(){
  // árvores da implantação: g = verde, e = escura, c = clara, r = roxa, y = amarela
  const T=[[-3.7,-.4,'g',1.35],[-3.1,-11.9,'g',1.3],[14.2,-8.6,'r'],[20.7,-7.6,'e'],[23.5,-10.8,'c'],[31.4,-7.6,'r'],[34.3,-7.8,'c'],[24.3,9.4,'g',.9],[38.2,-16.6,'y'],[15.8,-27.4,'g'],[20.7,-29.4,'e'],[33.2,-44.6,'y',1.1],[39.2,-30.2,'e'],[-2.1,-47,'g',1.2],[13.4,-46.9,'g',.8],[14.55,-46.8,'c',.5],[17.06,-44.3,'c',.5],[20.2,-45.6,'c',.5],
    [3.6,-50.6,'r'],[11.5,-50.4,'c'],[19.3,-50.6,'g'],[30.2,-50.6,'r'],[37.4,-50.5,'c'],[45,-42.5,'g'],[45,-17.2,'r'],[45,-2,'c'],[45,7,'g'],[-14,-8,'g'],[-15,6,'e'],[-13,-30,'c'],[4,24,'g'],[22,22,'e'],[42,20,'c']],
    PAL={g:[0x5c9140,0x4a7f34,0x74a44a],e:[0x3f6b35,0x35592c,0x55803f],c:[0x9fb98a,0x7fa468,0xc4d3b0],r:[0x9a4fae,0x7d3f96,0xb56cc4],y:[0xd9a92e,0xb99a30,0xe6c04a]};
  const seg=(a,c,r1,r2)=>{const d=new THREE.Vector3().subVectors(c,a),L=d.length(),g=new THREE.CylinderGeometry(r2,r1,L,7,1,true);g.translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);bark.push(g);};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  T.forEach(([x,z,t,kk=1],i)=>{const h=rnd(1.9,2.4),k=rnd(.95,1.15)*kk,pal=PAL[t];
    const top=V(x+rnd(-.2,.2),h,z+rnd(-.2,.2));seg(V(x,-.3,z),V(x+(top.x-x)*.4,h*.5,z+(top.z-z)*.4),.19*k,.13*k);seg(V(x+(top.x-x)*.4,h*.5,z+(top.z-z)*.4),top,.13*k,.1*k);
    const n=6;for(let j=0;j<n;j++){const a=j/n*6.283+rnd(-.4,.4),l=rnd(.9,1.6)*k,e=V(top.x+Math.cos(a)*l,h+rnd(.5,1.5)*k,top.z+Math.sin(a)*l);seg(top,e,.075*k,.03);clump(e.x,e.y+.15,e.z,.95*k,.62*k,.95*k,34,.62*k,pal);}
    clump(top.x,h+1.75*k,top.z,1.1*k,.75*k,1.1*k,46,.64*k,pal);if(inR(WORLD,x,z))out.sol.push([x-.2,z-.2,x+.2,z+.2,2]);});
  [[34.4,-13.6],[34.4,-16.8],[34.4,-19.9],[34.4,-22.6],[13.2,7.2],[23.2,7.7]].forEach(([x,z])=>{const h=rnd(3.4,4.4),lx=rnd(-.4,.4),lz=rnd(-.4,.4);let p=V(x,-.3,z);for(let j=1;j<=6;j++){const t=j/6,q=V(x+lx*t*t,-.3+(h+.3)*t,z+lz*t*t);seg(p,q,.17-.05*t+.012,.165-.05*t);p=q;}
    for(let j=0;j<13;j++){const a=j/13*6.283+rnd(-.15,.15),L=rnd(1.7,2.2),up=.55+rnd(-.35,.35)-(j%3)*.35,N=7,P=[],U=[],I=[],Nn=[];let d=0,y=0,ang=up;for(let s=0;s<=N;s++){const w=.34*Math.sin(Math.PI*Math.min(1,.12+s/N*.88))+.03;for(const e of[-1,1]){P.push(p.x+Math.cos(a)*d-Math.sin(a)*w*e,p.y+y-Math.abs(w)*.35,p.z+Math.sin(a)*d+Math.cos(a)*w*e);U.push(s/N,.5+e*.5);Nn.push(Math.cos(a)*.3,1,Math.sin(a)*.3);}
        d+=Math.cos(ang)*L/N;y+=Math.sin(ang)*L/N;ang-=.24;if(s<N){const o=s*2;I.push(o,o+1,o+2,o+1,o+3,o+2);}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);palms.push(g);}
    out.sol.push([x-.18,z-.18,x+.18,z+.18,3]);});
  const add=(geo,m)=>{const me=new THREE.Mesh(geo,m);me.castShadow=me.receiveShadow=true;EXT.add(me);return me;};
  // divide folhas, troncos e palmeiras em blocos de 24 m, para descartar o que está fora da tela
  const cells=(L,pos)=>{const M=new Map();L.forEach(o=>{const[x,z]=pos(o),k=Math.floor(x/24)+','+Math.floor(z/24);(M.get(k)||M.set(k,[]).get(k)).push(o);});return[...M.values()];},ctr=g=>{g.computeBoundingBox();return[(g.boundingBox.min.x+g.boundingBox.max.x)/2,(g.boundingBox.min.z+g.boundingBox.max.z)/2];};
  const bm=new THREE.MeshStandardMaterial({color:0xa08468,roughness:1,envMapIntensity:.3});cells(bark,ctr).forEach(L=>add(mergeGeometries(L.map(g=>g.toNonIndexed())),bm));
  const pm=windy(new THREE.MeshStandardMaterial({color:0x6fa046,map:palmTex,alphaTest:.4,side:THREE.DoubleSide,roughness:.7,envMapIntensity:.4}),.02);cells(palms,ctr).forEach(L=>add(mergeGeometries(L),pm));
  // cartões de folha
  const card=leaves=>{const n=leaves.length,P=new Float32Array(n*12),N=new Float32Array(n*12),Co=new Float32Array(n*12),U=new Float32Array(n*8),I=new Uint32Array(n*6),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3();
  leaves.forEach(([x,y,z,s,c,nx,ny,nz],i)=>{e.set(rnd(0,6.3),rnd(0,6.3),rnd(0,6.3));q.setFromEuler(e);const l=Math.hypot(nx,ny,nz);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b],j)=>{v.set(a*s/2,b*s/2,0).applyQuaternion(q);const o=i*12+j*3;P[o]=x+v.x;P[o+1]=y+v.y;P[o+2]=z+v.z;N[o]=nx/l;N[o+1]=ny/l;N[o+2]=nz/l;Co[o]=c.r;Co[o+1]=c.g;Co[o+2]=c.b;U[i*8+j*2]=(a+1)/2;U[i*8+j*2+1]=(b+1)/2;});I.set([0,1,2,0,2,3].map(t=>t+i*4),i*6);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(Co,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));return g;};
  const lm=windy(new THREE.MeshStandardMaterial({map:leafTex,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,roughness:.8,envMapIntensity:.45}),.022);const oc=lm.onBeforeCompile;
  lm.onBeforeCompile=sh=>{oc(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');}; // luz uniforme nos dois lados do cartão
  cells(leaves,o=>[o[0],o[2]]).forEach(L=>add(card(L),lm));
})();
// tufos de grama
(function(){const g=new THREE.BufferGeometry(),P=[],N=[],Co=[];for(let i=0;i<5;i++){const a=i/5*6.283,x=Math.cos(a)*.05,z=Math.sin(a)*.05,l=.1+.05*(i%3),w=.012,dx=-Math.sin(a)*w,dz=Math.cos(a)*w;P.push(x-dx,0,z-dz,x+dx,0,z+dz,x*2.1,l,z*2.1);for(let j=0;j<3;j++)N.push(0,1,0);Co.push(.55,.6,.5,.55,.6,.5,1.15,1.2,1);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Co,3));
  const m=windy(new THREE.MeshStandardMaterial({color:0x7fae52,vertexColors:true,side:THREE.DoubleSide,roughness:.9,envMapIntensity:.3}),.035),L=[],q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);
  for(let i=0;i<26000&&L.length<11000;i++){const x=rnd(-5.2,42.5),z=rnd(-48.2,9.8);if(groundOut(x,z)!==GRASS||TZ.some(t=>Math.abs(z-t)<HALF+.1&&x>-.1&&x<LEN+.1||x>14.4&&x<19.2&&Math.abs(z-t)<6.2)||z>8.6&&x<37.2||out.sol.some(q=>x>q[0]-.05&&x<q[2]+.05&&z>q[1]-.05&&z<q[3]+.05))continue;const s=rnd(.8,1.7);L.push(new THREE.Matrix4().compose(new THREE.Vector3(x,GRASS-.005,z),q.setFromAxisAngle(Y,rnd(0,6.3)),new THREE.Vector3(s,s*rnd(.8,1.3),s)));}
  const C=new Map();L.forEach(t=>{const k=Math.floor(t.elements[12]/16)+','+Math.floor(t.elements[14]/16);(C.get(k)||C.set(k,[]).get(k)).push(t);});for(const S of C.values()){const im=new THREE.InstancedMesh(g,m,S.length);S.forEach((t,i)=>im.setMatrixAt(i,t));im.receiveShadow=true;im.computeBoundingSphere();GRASSG.add(im);}})();
