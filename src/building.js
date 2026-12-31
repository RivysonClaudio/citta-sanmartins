// ======== PRÉDIO: dividido em cômodos, para desenhar só o que está à vista ========
const WALL=0xf3efe8,OUTG=0x928b87,OUTW=0xf4f2ee,BLUE=0x3b659b,TERRA=0xc4593b,FRAME=0xfafafa,STEEL=0xd6dade;
const FLOORKIND={0xc99f6d:['wood',0xffffff],0xd8b98c:['wood',0xffffff],0xd9dcde:['tile',0xffffff],0xbfd0d6:['tile',0xdcebf0]};
// portas: r = vão (px da folha), h = lado da dobradiça, d = sentido em que a folha abre, z = cômodos ligados
T34.doors=[{r:[655,620,723,635],h:'max',d:-1,z:'LC',kind:'main'},{r:[384,383,399,443],h:'max',d:-1,z:'LA',kind:'room'},{r:[384,477,399,538],h:'min',d:-1,z:'LB',kind:'room'},{r:[404,569,458,585],h:'min',d:1,z:'LW',kind:'room'}];
T33.doors=[{r:[1015,397,1059,406],h:'max',d:-1,z:'LC',kind:'main'},{r:[907,242,916,283],h:'max',d:-1,z:'LA',kind:'room'},{r:[1080,313,1118,322],h:'min',d:-1,z:'LB',kind:'room'},{r:[1121,326,1130,361],h:'min',d:-1,z:'LW',kind:'room'}];
T34.shaft=[[780,285,800,345],[556,687,631,701]];T33.shaft=[[757,374,793,397],[1177,385,1224,397]];
T34.foot=[[136,200,815,635],[136,635,646,716]];T33.foot=[[748,128,1233,406]];
T34.zones={L:[[384,215,646,585],[646,200,815,620]],A:[[136,200,384,460]],B:[[136,460,384,716]],W:[[399,585,646,716]]};
T33.zones={L:[[907,128,1065,397],[748,297,907,406],[1065,322,1121,397]],A:[[748,128,907,297]],B:[[1065,128,1233,313]],W:[[1121,322,1233,406]]};
T34.lamps=[['A',267,334],['B',267,584],['L',515,300],['L',720,470],['L',715,275],['W',515,640]];T33.lamps=[['A',832,212],['B',1150,225],['L',990,190],['L',860,345],['L',1095,358],['W',1172,356]];
T34.sign=[738,635.2];T33.sign=[1070,406.2];T34.fn=u=>furnish34;T33.fn=u=>furnish33;
// ---- blocos de lazer (térreo da Torre Aurora): mesmas paredes externas, divisões do book
const only=(t,drop,add)=>t.walls.filter(w=>!drop.some(d=>d.join()===w.join())).concat(add);
// vãos medidos na planta do térreo (book, p. 52); d = -1 abre para fora
const SB={...T34,walls:only(T34,[[374,200,429,215],[603,200,682,215],[384,538,399,701],[631,569,646,701],[399,569,404,585],[458,569,631,585],[722,345,800,357],[631,215,646,390],[646,620,655,635],[723,620,800,635],[384,443,399,477]],[[374,200,404,215],[481,200,507,215],[603,200,653,215],[730,200,797,215],[384,443,399,468],[631,620,646,716],[646,620,800,635],[631,215,646,370],[631,358,815,370]]),
  win:[[258,200,374,215],[507,200,603,215],[136,476,151,595]],shaft:[[745,290,800,358]],
  doors:[{r:[404,200,481,215],h:'min',d:-1,z:'LO',kind:'ext'},{r:[384,383,399,443],h:'max',d:-1,z:'LA',kind:'room'},{r:[653,200,730,215],h:'min',d:-1,z:'ZO',kind:'ext'}],zones:{Z:[[638,200,815,364]],A:[[136,200,384,460]],L:[[384,200,638,716],[638,364,815,635],[136,460,384,716]]},
  floors:[[151,215,384,453,'wood',0xf1dcc4],[151,468,384,701,'wood',0xffffff],[384,215,646,701,'wood',0xffffff],[646,370,800,620,'wood',0xffffff],[646,215,800,358,'tile',0xd9d6cf]],lamps:[['A',267,334],['L',267,560],['L',515,300],['L',720,500],['Z',700,280]],rooms:[['Z','Zeladoria',638,200,815,364],['L','Sports Bar',384,200,638,716],['L','Sports Bar',638,364,815,635],['L','Sports Bar',136,460,384,716],['A','Espaço Gamer',136,200,384,460]],fn:()=>furnishSports};
const CW={...T33,walls:only(T33,[[1048,128,1077,137],[1156,128,1233,137],[1065,313,1080,322],[1118,313,1224,322]],[[1048,128,1083,137],[1133,128,1233,137],[1065,313,1224,322]]),win:[[825,128,904,137],[933,128,1048,137]],
  doors:[{r:[1015,397,1059,406],h:'max',d:1,z:'LC',kind:'white'},{r:[907,242,916,283],h:'max',d:-1,z:'LA',kind:'white'},{r:[1083,128,1133,137],h:'min',d:-1,z:'BO',kind:'ext'},{r:[1121,326,1130,361],h:'min',d:-1,z:'LW',kind:'room'}],
  floors:[[757,137,907,297,'wood',0xffffff],[907,137,1074,397,'wood',0xffffff],[1074,137,1224,322,'wood',0xf0e2d0],[757,297,907,397,'wood',0xffffff],[1074,322,1224,397,'tile',0xdcebf0]],rooms:[['L','Coworking',907,128,1065,397],['L','Coworking',748,297,907,406],['L','Lavabo',1065,322,1121,397],['A','Espaço Executivo',748,128,907,297],['B','Espaço Podcast',1065,128,1233,313],['W','WC',1121,322,1233,406]],fn:()=>furnishCowork};
const GO={...T33,walls:only(T33,[[748,128,825,137],[904,128,933,137],[1048,128,1077,137],[1156,128,1233,137],[907,137,916,242],[907,283,916,297],[1065,137,1074,313],[1065,313,1080,322],[1118,313,1224,322],[1121,322,1130,326],[1121,361,1130,397],[1065,370,1074,397],[757,397,1015,406],[1059,397,1224,406]],[[748,128,845,137],[892,128,911,137],[907,137,916,297],[1056,128,1074,137],[1122,128,1233,137],[1065,137,1074,326],[1065,361,1074,397],[1074,313,1224,322],[757,397,1224,406]]),win:[],gl:[[911,128,949,137],[1019,128,1056,137]],slide:[949,128,1019,137],
  doors:[{r:[949,128,1019,137],z:'LO',kind:'gap'},{r:[845,128,892,137],h:'max',d:-1,z:'AO',kind:'ext'},{r:[1074,128,1122,137],h:'min',d:-1,z:'BO',kind:'dark'},{r:[1065,326,1074,361],h:'min',d:1,z:'LW',kind:'room'}],shaft:[[757,374,793,397]],
  zones:{L:[[907,128,1065,406],[748,297,907,406]],A:[[748,128,907,297]],B:[[1065,128,1233,322]],W:[[1065,322,1233,406]]},lamps:[['A',832,212],['W',1150,356],['L',860,345]],
  floors:[[757,137,907,297,'wood',0xffffff],[907,137,1074,397,'tile',0xc9cbcd],[1074,137,1224,322,'fabric',0x1d2233],[757,297,907,397,'tile',0xc9cbcd],[1074,322,1224,397,'tile',0xdcebf0]],rooms:[['L','Espaço Gourmet',907,128,1065,406],['L','Espaço Gourmet',748,297,907,406],['A','Espaço Beauty',748,128,907,297],['B','Cine Room',1065,128,1233,322],['W','WC',1065,322,1233,406]],fn:()=>furnishGourmet};
const BQ={...T34,walls:only(T34,[[136,200,258,215],[374,200,429,215],[603,200,682,215],[136,215,151,476],[136,595,151,716],[384,215,399,383],[384,443,399,477],[384,538,399,701],[646,620,655,635],[723,620,800,635]],[[136,200,301,215],[378,200,406,215],[626,200,652,215],[136,215,151,473],[136,550,151,716],[384,215,399,701],[646,620,800,635]]),win:[[652,200,797,215]],gl:[[406,200,462,215],[570,200,626,215]],slide:[462,200,570,215],
  doors:[{r:[462,200,570,215],z:'LO',kind:'gap'},{r:[301,200,378,215],h:'max',d:-1,z:'AO',kind:'ext'},{r:[136,473,151,550],h:'max',d:-1,z:'BO',kind:'ext'},{r:[404,569,458,585],h:'min',d:1,z:'LW',kind:'room'}],shaft:[[780,285,800,345]],
  floors:[[151,215,384,453,'wood',0xffffff],[151,468,384,701,'tile',0xe9e2d6],[384,215,646,569,'wood',0xffffff],[646,215,800,635,'wood',0xffffff],[384,569,646,701,'tile',0xdcebf0]],rooms:[['L','Brinquedoteca',384,200,646,585],['L','Brinquedoteca',646,200,815,620],['A','Mini Market',136,200,384,460],['B','Lavanderia',136,460,384,716],['W','WC',399,585,646,716]],fn:()=>furnishKids};
T34.rooms=T34.rooms.map(r=>[{'Quarto 1':'A','Quarto 2':'B',Banheiro:'W'}[r[0]]||'L',...r]);T33.rooms=T33.rooms.map(r=>[{'Quarto 1':'A','Quarto 2':'B',Banheiro:'W'}[r[0]]||'L',...r]);
const LAZER=[[8,SB,0,false,false],[7,CW,6.85,false,false],[6,GO,18.79,false,false],[5,BQ,0,true,false]]; // do lado da escada, como na planta
// ---- modelo do pavimento: um só, que muda de altura e de torre conforme o personagem
const model=new THREE.Group();scene.add(model);const Z={},DOORS=[];
const box3=(r,y0,y1,e=.02)=>new THREE.Box3(new THREE.Vector3(r[0]-e,y0,r[1]-e),new THREE.Vector3(r[2]+e,y1,r[3]+e));
// use: quando o cômodo existe — 'T' andares-tipo e térreo das outras torres, 'A' térreo da Aurora, '*' sempre
function zone(id,use,rects){const z=Z[id]={id,use,rects,groups:[],wins:[],portals:[],sol:[]};return z;}
const put=(z,g)=>{g.visible=false;model.add(g);z.groups.push(g);return g;};
function builder(b,sol,wins){const o={
  wall(r,c=WALL,y0=-.02,y1=FULL){b.box(...r,y0,y1,c,'wall');sol&&sol.push([...r,y0,y1]);b.shade(...r,.0075,.2,.34);},
  win(r){const hor=r[2]-r[0]>r[3]-r[1],Y0=.95,Y1=2.15,q=(a,c,d,e,y0,y1,col,k,op)=>hor?b.box(a,c,d,e,y0,y1,col,k,op):b.box(c,a,e,d,y0,y1,col,k,op),a=hor?r[0]:r[1],z=hor?r[2]:r[3],c=hor?r[1]:r[0],e=hor?r[3]:r[2],m=(c+e)/2,f=.045;
    b.box(...r,-.02,Y0-.03,WALL,'wall');b.box(...r,Y1,FULL,WALL,'wall');sol.push([...r,0,FULL]);b.shade(...r,.0075,.2,.34);wins.push(box3(r,Y0,Y1));{const outMax=hor?m>0:m>LEN/2;q(a-.02,outMax?c-.05:c+.004,z+.02,outMax?e-.004:e+.05,Y0-.03,Y0,FRAME,'gloss');}q(a,m-.012,z,m+.012,Y0,Y1,0xb6dcee,'glass',.18);
    q(a,m-.035,a+f,m+.035,Y0,Y1,FRAME,'gloss');q(z-f,m-.035,z,m+.035,Y0,Y1,FRAME,'gloss');q((a+z)/2-f/2,m-.035,(a+z)/2+f/2,m+.035,Y0,Y1,FRAME,'gloss');q(a+f,m-.034,z-f,m+.034,Y1-.05,Y1,FRAME,'gloss');},
  pane(r){const hor=r[2]-r[0]>r[3]-r[1],a=hor?r[0]:r[1],z=hor?r[2]:r[3],m=hor?(r[1]+r[3])/2:(r[0]+r[2])/2,q=(u,v,w,y0,y1,c,k,op)=>hor?b.box(u,m-w,v,m+w,y0,y1,c,k,op):b.box(m-w,u,m+w,v,y0,y1,c,k,op); // vidro fixo até o piso
    q(a,z,.012,.05,2.1,0xb6dcee,'glass',.18);q(a,z,.035,0,.05,FRAME,'gloss');q(a,z,.035,2.08,2.13,FRAME,'gloss');q(a,a+.05,.034,.05,2.08,FRAME,'gloss');q(z-.05,z,.034,.05,2.08,FRAME,'gloss');b.box(...r,2.13,FULL,WALL,'wall');sol.push([...r,0,FULL]);wins.push(box3(r,0,2.1));},
  frame(r,wall=true){const hor=r[2]-r[0]>r[3]-r[1],t=.03,o=.014,q=(a,c,d,e,y0,y1,col=FRAME,k='gloss')=>hor?b.box(a,c,d,e,y0,y1,col,k):b.box(c,a,e,d,y0,y1,col,k),a=hor?r[0]:r[1],z=hor?r[2]:r[3],c=hor?r[1]:r[0],e=hor?r[3]:r[2];
    q(a-.045,c-o,a+t,e+o,.002,2.13);q(z-t,c-o,z+.045,e+o,.002,2.13);q(a+t,c-o,z-t,e+o,2.1,2.13);b.box(...r,2.13,FULL,WALL,'wall');q(a+t,c+.01,z-t,e-.01,-.01,.011,0xd9d5cc,'stone');if(wall&&sol)sol.push([...r,2.13,FULL]);},
  ceil(r){b.box(Math.max(r[0],.03),Math.max(r[1],-HALF+.03),Math.min(r[2],LEN-.03),Math.min(r[3],HALF-.03),FULL,FULL+.05,0xf4f1ea,'ceil');},lamp(x,z,r=.14){b.cyl(x,z,r,FULL-.045,FULL+.01,0xfff4dc,'glow');b.cyl(x,z,r+.02,FULL-.02,FULL+.01,FRAME,'gloss');},
  floor(r,c=0xffffff,k='tile',y=.004){b.box(r[0]-.008,r[1]-.008,r[2]+.008,r[3]+.008,-.02,y,c,k);}};return o;}
// 'main' = porta do apartamento, abre com E; 'room' = folha parada aberta, como desenhada na planta; 'gap' = só o vão
function addDoor(id,use,r,hinge,into,za,zb,kind){const hor=r[2]-r[0]>r[3]-r[1],w=(hor?r[2]-r[0]:r[3]-r[1])-.065,mx=(r[0]+r[2])/2,mz=(r[1]+r[3])/2,H=2.09,fixed=kind!=='main';let g=null,lever=null,px=mx,pz=mz,th=0,s=1,c=[1,0],n=[hor?0:into||1,hor?into||1:0];
  if(kind!=='gap'){const face=hor?(into>0?r[3]:r[1])-into*.03:(into>0?r[2]:r[0])-into*.03;px=hor?(hinge<0?r[0]+.032:r[2]-.032):face;pz=hor?face:(hinge<0?r[1]+.032:r[3]-.032);
    c=[hor?-hinge:0,hor?0:-hinge];th=Math.atan2(-c[1],c[0]);s=Math.sign(-Math.sin(th)*n[0]-Math.cos(th)*n[1])||1;
    const b=batch('folha'),L=(x0,x1,y0,y1,t,c,k,op)=>b.box(x0,-t,x1,t,y0,y1,c,k,op);
    if(kind==='ext'||kind==='white'){const F=kind==='ext'?0x3b4046:FRAME;L(0,.075,.01,H,.02,F,'gloss');L(w-.075,w,.01,H,.02,F,'gloss');L(.075,w-.075,.01,.13,.02,F,'gloss');L(.075,w-.075,H-.09,H,.02,F,'gloss');L(.075,w-.075,.13,H-.09,.006,kind==='ext'?0x7f98a5:0xb6dcee,'glass',kind==='ext'?.34:.2);for(const f of[-1,1]){b.box(w-.055,f*.05,w-.025,f*.068,.78,1.36,C.steel,'metal');for(const y of[.84,1.28])b.box(w-.05,f*.02,w-.03,f*.05,y,y+.02,C.steel,'metal');}}
    else if(kind==='fire'){L(0,w,.01,H,.022,0x7d858c,'gloss');for(const f of[-1,1]){b.box(.1,f*.022,w-.06,f*.07,.98,1.03,C.steel,'metal');b.box(.14,f*.022,w-.14,f*.025,1.46,1.6,0xffffff,'gloss');b.box(.18,f*.025,w-.18,f*.027,1.51,1.555,0x2c7a4a,'glow');}}
    else{const e=kind==='main'?.006:0;L(-e,w+e,.01-e*.25,H+e,.02,kind==='main'?0xc9a27c:kind==='dark'?0x2b2d32:0xf7f5f1,kind==='main'?'board':'gloss');b.box(w-.125,-.024,w-.085,.024,.86,1.08,0xc9ced2,'metal');if(kind==='dark')for(const f of[-1,1])b.box(w-.21,f*.045,w-.09,f*.062,.988,1.012,0xc9ced2,'metal'),b.box(w-.115,f*.02,w-.095,f*.06,.99,1.01,0xc9ced2,'metal');}
    if(kind==='room'){for(const[y0,y1]of[[.18,.92],[1.08,1.92]])for(const f of[-1,1])b.box(.11,f*.02,w-.11,f*.024,y0,y1,0xeceae4,'gloss');for(const f of[-1,1]){b.box(w-.115,f*.02,w-.095,f*.06,.99,1.01,0xc9ced2,'metal');b.box(w-.21,f*.045,w-.09,f*.062,.988,1.012,0xc9ced2,'metal');}}
    g=new THREE.Group();g.add(b.build());if(kind==='main'){const q=batch('maçaneta');for(const f of[-1,1]){q.box(-.011,f*.02,.011,f*.062,-.011,.011,0xc9ced2,'metal');q.soft(-.125,f*.044,.014,f*.064,-.012,.012,0xc9ced2,'metal',.006);}lever=q.build();lever.position.set(w-.105,.97,0);g.add(lever);}
    g.position.set(px,0,pz);g.rotation.y=th+(fixed?s*1.52:0);g.visible=false;model.add(g);}
  const d={id,use,r,g,lever,th,s,w,px,pz,c,n,cx:mx,cz:mz,hor,za,zb,kind,fixed,open:fixed?1:0,k:0,lv:0,box:box3(r,0,2.13),leaf:fixed&&g&&(kind==='ext'||kind==='dark')?[Math.min(px,px+n[0]*w)-.03,Math.min(pz,pz+n[1]*w)-.03,Math.max(px,px+n[0]*w)+.03,Math.max(pz,pz+n[1]*w)+.03]:null};DOORS.push(d);
  if(Z[za])Z[za].portals.push({d,to:zb});if(Z[zb])Z[zb].portals.push({d,to:za});return d;}
const LAMP=[];
function unitZones(u,use){const[n,t]=u,m=mapper(u),id=use+n,ids={};const all=Object.values(t.zones).flat();
  const shell=batch('casca '+id),sol=[],wins=[],B=builder(shell,sol,wins),winOf=[];t.walls.forEach(p=>B.wall(m(p)));(t.shaft||[]).forEach(p=>B.wall(m(p)));(t.solid||[]).forEach(p=>B.wall(m(p)));
  t.win.forEach(p=>{wins.length=0;B.win(m(p));winOf.push([p,wins[0]]);});(t.gl||[]).forEach(p=>{wins.length=0;B.pane(m(p));winOf.push([p,wins[0]]);});t.doors.forEach(d=>B.frame(m(d.r)));if(t.slide)for(const s of[-1,1]){const r=m(t.slide),w=(r[2]-r[0])/2,x0=s<0?r[0]-w+.04:r[2]-.04,x1=x0+w,z=(r[1]+r[3])/2-.055,Q=(a,c,y0,y1,k,col,op,e=.018)=>shell.box(a,z-e,c,z+e,y0,y1,col,k,op);Q(x0,x0+.05,.02,2.08,'gloss',FRAME);Q(x1-.05,x1,.02,2.08,'gloss',FRAME);Q(x0+.05,x1-.05,.02,.08,'gloss',FRAME);Q(x0+.05,x1-.05,2.02,2.08,'gloss',FRAME);Q(x0+.05,x1-.05,.08,2.02,'glass',0xb6dcee,.16,.005);}
  t.floors.forEach(p=>{const[k,c]=typeof p[4]==='string'?[p[4],p[5]]:FLOORKIND[p[4]];B.floor(m(p),c,k);});t.foot.forEach(p=>B.ceil(m(p)));
  t.lamps.forEach(([z,x,y])=>{const q=m([x,y,x,y]);B.lamp(q[0],q[1]);});const sg=shell.build();sg.visible=false;model.add(sg);
  for(const k in t.zones){const z=zone(id+k,use==='A'?'A':u[4]?'*':'T',t.zones[k].map(m));z.groups.push(sg);ids[k]=z;const inZ=p=>t.zones[k].some(q=>p[0]<q[2]&&p[2]>q[0]&&p[1]<q[3]&&p[3]>q[1]);winOf.forEach(([p,b])=>{if(inZ(p))z.wins.push(b);});}
  const bs={},at={},px={};for(const k in t.zones){bs[k]=batch('móveis '+id+k);const T34ish=use==='T';px[k]=studio(bs[k],sol,t.k,m);at[k]=T34ish?px[k]:studio(bs[k],sol,1,r=>[Math.min(r[0],r[2]),-Math.max(r[1],r[3]),Math.max(r[0],r[2]),-Math.min(r[1],r[3])]);} // móveis do lazer: z real aponta para a piscina
  const firstSeat=SEATS.length;t.fn()(at,px);for(const s of SEATS.slice(firstSeat))s.use=use;for(const k in bs)put(ids[k],bs[k].build());
  Z[id+'L'].sol=sol;const so=u[4]?-1:1; // no lado sul a planta é espelhada em z
  return{id,u,t,m,ids};}
const units=UNITS.map(u=>unitZones(u,'T')),lazer=LAZER.map(u=>unitZones(u,'A'));
// ---- corredor e hall dos elevadores
const HX=[14.61,18.79];
const LD=[[1.05,3.05],[3.2,5.1]].map(([a,c])=>({a,c,d0:a+.38,d1:c-.36}));
zone('C','*',[[5.1,-.9,28.3,.9],[14.6,-1.85,16.15,-.7],[14.6,.7,18.93,HALF]]);
{const b=batch('corredor'),B=builder(b,Z.C.sol,Z.C.wins);
  B.floor([5.1,-.8,28.3,.8],0xf0ebe2,'tile',.0055);B.floor([14.94,-1.93,16.15,-.8],0xf0ebe2);B.floor([14.85,.8,18.79,1.05],0xf0ebe2);B.floor([17,1.05,18.79,5.225],0xf0ebe2);B.ceil([5.1,-.85,28.3,.85]);B.ceil([14.6,-1.92,16.2,-.85]);B.ceil([14.6,.85,18.95,HALF]);
  for(const x of[6.6,9.4,12.2,15.6,19.4,22.4,25.2,27.4])b.box(x-.3,-.12,x+.3,.12,FULL-.02,FULL+.01,0xfff4dc,'glow');for(const z of[1.9,3.9])b.box(17.7,z-.12,18.1,z+.12,FULL-.02,FULL+.01,0xfff4dc,'glow');
  // faces do corredor das paredes do lado norte (iguais em todos os andares)
  UNITS.forEach(u=>{if(!u[4])return;const m=mapper(u);(u[1]===T34?[[646,620,655,635],[723,620,800,635],[631,569,646,701],[800,620,815,635],[631,701,646,716]]:[[748,397,757,406],[757,397,1015,406],[1059,397,1224,406],[1224,397,1233,406]]).forEach(p=>B.wall(m(p)));B.frame(m(u[1].doors[0].r));const q=m([u[1]===T34?689:1037,u[1]===T34?655:419,0,0].map((v,i,a)=>i<2?v:a[i-2]));b.box(q[0]-.3,q[1]-.18,q[0]+.3,q[1]+.18,.004,.018,0x7a6a58,'rug');});
  B.wall([14.47,-.93,14.94,-.777]);B.wall([14.61,-1.92,14.94,-.93]);B.wall([16.15,-1.5,18.79,-.74]);B.wall([18.79,-.93,18.93,-.777]);
  B.frame([15.05,-1.92,15.95,-1.78]);B.wall([14.94,-1.92,15.05,-1.78]);B.wall([15.95,-1.92,16.3,-1.78]);B.wall([16.15,-1.78,16.3,-1.5]);
  B.wall([14.47,.777,14.85,1.05]);B.wall([14.61,1.05,15.05,HALF]);B.wall([18.79,.777,18.93,HALF]);
  // frente dos elevadores
  LD.forEach(l=>{B.wall([15.05,l.a,17,l.a+.15],STEEL);B.wall([15.05,l.c-.1,17,l.c],STEEL);B.wall([16.88,l.a+.15,17,l.d0],STEEL);B.wall([16.88,l.d1,17,l.c-.1],STEEL);b.box(16.88,l.d0,17,l.d1,2.15,FULL,STEEL,'wall');Z.C.sol.push([16.88,l.d0,17,l.d1,2.15,FULL]);
    for(const[z0,z1]of[[l.d0-.07,l.d0+.005],[l.d1-.005,l.d1+.07]])b.box(16.985,z0,17.02,z1,.003,2.16,0xaab2b9,'metal');b.box(16.985,l.d0-.07,17.02,l.d1+.07,2.1,2.17,0xaab2b9,'metal');b.box(16.84,l.d0,17.02,l.d1,-.02,.007,0x8f979e,'metal');
    b.soft(17,(l.d0+l.d1)/2-.17,17.035,(l.d0+l.d1)/2+.17,2.24,2.4,C.black,'gloss',.01);});
  B.wall([15.05,3.05,17,3.2],STEEL);b.soft(17,3.075,17.02,3.175,.95,1.2,0xe3e6e8,'gloss',.006);b.cylx(17.02,17.03,1.12,3.125,.022,C.steel,'metal');b.cylx(17.02,17.03,1.04,3.125,.022,C.steel,'metal');
  B.wall([14.85,5.1,17.3,HALF]);B.wall([18.3,5.1,18.79,HALF]);F.plant(studio(b,Z.C.sol,1,r=>[Math.min(r[0],r[2]),Math.min(r[1],r[3]),Math.max(r[0],r[2]),Math.max(r[1],r[3])])(18.5,4.8,0),.85);
  put(Z.C,b.build());}
// partes do corredor que mudam: lado sul (apartamentos ou lazer), ponta do hall (janela ou porta)
const parts={};function part(name,fn){const b=batch(name),sol=[],wins=[];fn(b,builder(b,sol,wins));const g=b.build();g.visible=false;model.add(g);parts[name]={g,sol,wins};}
part('sulT',(b,B)=>UNITS.forEach(u=>{if(u[4])return;const m=mapper(u);(u[1]===T34?[[646,620,655,635],[723,620,800,635],[631,569,646,701],[800,620,815,635],[631,701,646,716]]:[[748,397,757,406],[757,397,1015,406],[1059,397,1224,406],[1224,397,1233,406]]).forEach(p=>B.wall(m(p)));B.frame(m(u[1].doors[0].r));const T=u[1]===T34,q=m([T?689:1037,T?655:419,T?689:1037,T?655:419]);b.box(q[0]-.3,q[1]-.18,q[0]+.3,q[1]+.18,.004,.018,0x7a6a58,'rug');}));
part('sulA',(b,B)=>{LAZER.forEach(u=>{const m=mapper(u);u[1].walls.filter(p=>u[1].off[0]===136?(p[1]===620||p[1]===701||(p[0]===631&&p[1]>=569)||(p[0]===800)):(p[1]===397||p[2]===757&&p[0]===748||p[0]===1224)).forEach(p=>B.wall(m(p)));});B.frame(mapper(LAZER[1])(CW.doors[0].r));});
part('fimJ',(b,B)=>B.win([17.3,5.1,18.3,HALF]));part('fimP',(b,B)=>B.frame([17.3,5.1,18.3,HALF]));
// ---- escada como na planta do pavimento tipo: caixa fechada, três lances em volta de um miolo
const SX=[14.94,16.25,17.48,18.79],SZ=[-3.2,-4.61,-5.95],ST=17,RISE=FH/ST,TL=(SZ[0]-SZ[1])/5,TT=(SX[2]-SX[1])/4;
zone('S','*',[[14.6,-6.2,18.95,-1.5]]);Z.S.sol.push([14.61,-6.1,14.94,-1.78,-9,9],[18.79,-6.1,18.93,-1.5,-9,9],[14.61,-6.1,18.93,-5.95,-9,9],[16.25,-4.61,17.48,-3.2,-9,9],[16.15,-1.92,16.3,-1.5,-9,9],[16.3,-1.5,18.79,-.74,-9,9],[14.94,-1.92,15.05,-1.78,-9,9],[15.95,-1.92,16.3,-1.78,-9,9],[15.05,-1.92,15.95,-1.78,2.13,9]);
for(const k of[-1,0,1])Z.S.wins.push(box3([15.05,-6.1,16.25,-5.95],2.05+k*FH,2.6+k*FH));
const stairMod=[];{ // paredes e patamar de um andar
  const mk=(name,fn)=>{const b=batch(name);fn(b);return b.build();};
  const walls=mk('escada paredes',b=>{const w=(r,y0=-.17,y1=2.63)=>b.box(...r,y0,y1,WALL,'wall');w([14.61,-5.19,14.94,-1.78]);w([14.635,-6.075,14.94,-5.19]);w([18.79,-5.19,18.93,-1.5]);w([18.79,-6.075,18.905,-5.19]);w([14.94,-6.075,15.05,-5.95]);w([16.25,-6.075,18.79,-5.95]);w([15.05,-6.075,16.25,-5.95],-.17,2.05);w([15.05,-6.075,16.25,-5.95],2.6,2.63);
    b.box(15.03,-6.14,16.27,-5.92,2.02,2.05,FRAME,'gloss');b.box(15.05,-6.035,16.25,-6.015,2.05,2.6,0xb6dcee,'glass',.2);for(const x of[15.05,15.63,16.21])b.box(x,-6.06,x+.04,-5.99,2.05,2.6,FRAME,'gloss');
    w([16.25,-4.61,17.48,-3.2]);w([16.15,-1.78,16.3,-1.5]);w([16.3,-1.5,18.79,-1.4]);w([14.94,-1.92,15.05,-1.78]);w([15.95,-1.92,16.3,-1.78]);w([15.05,-1.92,15.95,-1.78],2.13);
    
    b.box(14.94,-3.2,18.79,-1.5,-.17,0,0xe6e0d6,'tile');b.box(14.94,-1.92,16.15,-1.5,-.17,-.001,0xe6e0d6,'tile');b.box(14.95,-3.19,18.78,-1.41,-.19,-.165,0xf4f1ea,'ceil');b.box(14.94,-3.215,16.25,-3.17,0,.004,0x3b4147);b.box(17.48,-3.215,18.79,-3.17,0,.004,0x3b4147);
    b.cyl(16.0,-2.5,.15,2.58,2.64,0xfff4dc,'glow');b.cyl(18.1,-2.4,.15,2.58,2.64,0xfff4dc,'glow');b.box(14.95,-5.4,14.99,-5.1,2.3,2.45,0xfff4dc,'glow');b.box(18.74,-5.4,18.78,-5.1,2.75-.17,2.62,0xfff4dc,'glow');
    b.shade(14.94,-1.9,18.79,-1.5,.006,.2,.3);b.shade(16.25,-3.4,17.48,-3.2,.006,.2,.34);});
  const flight=mk('escada lances',b=>{const tr=(x0,z0,x1,z1,h,ax,s)=>{b.box(x0,z0,x1,z1,h-RISE-.05,h-.03,0xeae5dc,'stucco');b.box(x0,z0,x1,z1,h-.03,h,0xd2ccc0,'stone');const e=.035;if(ax==='z')b.box(x0,s<0?z1-e:z0,x1,s<0?z1:z0+e,h,h+.003,0x3b4147);else b.box(x0,z0,x0+e,z1,h,h+.003,0x3b4147);};
    for(let i=0;i<5;i++)tr(SX[0],SZ[0]-(i+1)*TL,SX[1],SZ[0]-i*TL,(i+1)*RISE,'z',-1);b.box(SX[0],SZ[2],SX[1],SZ[1],6*RISE-.17,6*RISE,0xd2ccc0,'stone');b.box(SX[0]+.01,SZ[2]+.01,SX[1]-.01,SZ[1]-.01,6*RISE-.19,6*RISE-.165,0xf4f1ea,'ceil');b.box(SX[2]+.01,SZ[2]+.01,SX[3]-.01,SZ[1]-.01,11*RISE-.19,11*RISE-.165,0xf4f1ea,'ceil');b.box(SX[0],SZ[1]-.035,SX[1],SZ[1],6*RISE,6*RISE+.003,0x3b4147);
    for(let j=0;j<4;j++)tr(SX[1]+j*TT,SZ[2],SX[1]+(j+1)*TT,SZ[1],(7+j)*RISE,'x',1);b.box(SX[2],SZ[2],SX[3],SZ[1],11*RISE-.17,11*RISE,0xd2ccc0,'stone');b.box(SX[2],SZ[2],SX[2]+.035,SZ[1],11*RISE,11*RISE+.003,0x3b4147);
    for(let i=0;i<5;i++)tr(SX[2],SZ[1]+i*TL,SX[3],SZ[1]+(i+1)*TL,(12+i)*RISE,'z',1);});
  // laje inclinada lisa por baixo de cada lance e corrimãos junto ao miolo
  const tilt=(cx,cy,cz,w,t,L,rx,rz)=>{const m=new THREE.Mesh(G_.box,mat(0xf0ece4,'ceil'));m.scale.set(w,t,L);m.position.set(cx,cy,cz);m.rotation.set(rx,0,rz);m.receiveShadow=m.castShadow=true;flight.add(m);},an=Math.atan2(RISE,TL),aT=Math.atan2(RISE,TT);
  tilt((SX[0]+SX[1])/2,3*RISE-.27,(SZ[0]+SZ[1])/2,SX[1]-SX[0]-.004,.1,1.41/Math.cos(an)+.14,an,0);tilt((SX[2]+SX[3])/2,14*RISE-.27,(SZ[0]+SZ[1])/2,SX[3]-SX[2]-.004,.1,1.41/Math.cos(an)+.14,-an,0);
  {const m=new THREE.Mesh(G_.box,mat(0xf0ece4,'ceil'));m.scale.set(1.23/Math.cos(aT)+.12,.1,1.33);m.position.set((SX[1]+SX[2])/2,8.5*RISE-.25,(SZ[1]+SZ[2])/2);m.rotation.z=aT;flight.add(m);}
  const rail=(a,c)=>{const v=new THREE.Vector3().subVectors(c,a),m=new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,v.length(),10),mat(0xb0794c,'board'));m.position.copy(a).addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());m.castShadow=true;flight.add(m);const e=new THREE.Mesh(G_.ball,mat(0xb0794c,'board'));e.scale.setScalar(.043);e.position.copy(c);flight.add(e);},V=(x,y,z)=>new THREE.Vector3(x,y,z),H=.9;
  const xa=SX[1]-.07,xb=SX[2]+.07,zt=SZ[1]-.07;[[V(xa,RISE*.6+H,SZ[0]+.05),V(xa,5.6*RISE+H,SZ[1]+.0),V(xa,6*RISE+H,zt),V(SX[1]+.02,6.7*RISE+H,zt),V(SX[2]-.02,10.6*RISE+H,zt),V(xb,11*RISE+H,zt),V(xb,11.6*RISE+H,SZ[1]+.02),V(xb,16.5*RISE+H,SZ[0]-.03),V(xb,17*RISE+H,SZ[0]+.1)]].forEach(L=>{for(let i=0;i<L.length-1;i++)rail(L[i],L[i+1]);});
  // 1º lance do térreo fechado por baixo; último andar sem lance de subida
  const base=mk('escada base',b=>{b.box(SX[0],SZ[2],SX[3],SZ[0],-.17,0,0xe6e0d6,'tile');b.box(17.475,-3.32,18.795,-3.188,0,2.63,WALL,'wall');});
  const topo=mk('escada topo',b=>{b.box(14.94,-3.32,16.25,-3.2,0,2.63,WALL,'wall');b.box(14.61,-5.19,18.93,-1.5,2.63,2.7,0xf4f1ea,'ceil');b.box(14.635,-6.075,18.905,-5.19,2.63,2.7,0xf4f1ea,'ceil');});
  for(let i=0;i<3;i++){const g=new THREE.Group(),w=i?walls.clone():walls,f=i?flight.clone():flight,bb=i?base.clone():base,tt=i?topo.clone():topo;g.items=undefined;for(const[o,src]of[[w,walls],[f,flight],[bb,base],[tt,topo]])o.items=src.items;g.add(w,f,bb,tt);
    const c=document.createElement('canvas');c.width=256;c.height=128;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(.9,.45),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.9}));sign.position.set(16.865,1.75,-3.194);g.add(sign);
    g.visible=false;scene.add(g);stairMod.push({g,w,f,base:bb,topo:tt,c,t,sign,n:-1});}}
function setStair(s,n,tz,cur,f){s.g.scale.z=f;s.sign.scale.x=f;s.g.visible=n>=0&&n<=12;if(!s.g.visible)return;s.g.position.set(0,n*FH,tz);s.f.visible=n<12;s.base.visible=n===0;s.topo.visible=n===12;if(s.n!==n){s.n=n;const g=s.c.getContext('2d');g.clearRect(0,0,256,128);g.fillStyle='#3b659b';g.font='800 96px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(n?n+'º':'T',128,68);s.t.needsUpdate=true;}}
// ---- elevadores: cabine, folhas telescópicas com visor e poço com os andares passando
function panel(w,slit,c){const b=batch('folha elevador'),H=2.1,z=w/2+.004; // origem no centro da folha
  if(!slit)b.box(-.014,-z,.014,z,0,H,c,'metal');else{const s=.055;b.box(-.014,-z,.014,-s,0,H,c,'metal');b.box(-.014,s,.014,z,0,H,c,'metal');b.box(-.014,-s,.014,s,0,.95,c,'metal');b.box(-.014,-s,.014,s,1.75,H,c,'metal');b.box(-.004,-s,.004,s,.95,1.75,0xb6dcee,'glass',.22);for(const f of[-1,1])b.box(f*.014,-s-.015,f*.018,-s,.93,1.77,0x6d757c,'metal'),b.box(f*.014,s,f*.018,s+.015,.93,1.77,0x6d757c,'metal');}
  return b.build();}
function display(w,h){const c=document.createElement('canvas');c.width=192;c.height=96;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));let last='';
  m.show=(s,dir)=>{const k=s+dir;if(k===last)return;last=k;const g=c.getContext('2d');g.fillStyle='#0b0d10';g.fillRect(0,0,192,96);g.fillStyle='#ffb21e';g.font='800 66px ui-monospace,monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(s,dir?118:96,52);if(dir){g.beginPath();const y=dir>0?1:-1;g.moveTo(40,48-22*y);g.lineTo(62,48+16*y);g.lineTo(18,48+16*y);g.fill();}t.needsUpdate=true;};return m;}
const shaftMods=[0,1,2,3].map(()=>{const b=batch('poço');b.box(16.90,-1.0,16.92,1.0,-.2,2.6,0x74787d,'stucco');b.box(16.852,-1.0,16.90,1.0,-.24,-.02,0xe3b23c,'gloss');b.box(16.875,-.63,16.90,.63,0,2.1,0xaab2b9,'metal');for(const s of[-.24,.24])b.box(16.868,s-.13,16.875,s+.13,.7,1.8,0xfff0cf,'glow');for(let i=0;i<4;i++)b.box(16.88,-1,16.90,1,2.2+i*.1,2.24+i*.1,0x4b5056);const g=b.build(),d=display(.2,.1);d.visible=false;g.add(d);g.visible=false;scene.add(g);return{g,d};});
const lifts=LD.map((L,i)=>{const mid=(L.d0+L.d1)/2,x0=15.08,x1=16.82,z0=L.a+.17,z1=L.c-.13,h=2.3,b=batch('cabine');
  b.box(x0,z0,x1+.02,z1,-.08,.006,0x6f6a63,'stone');b.box(x0,z0,x0+.03,z1,.006,h,0xc7ccd0,'metal');b.box(x0+.03,z0,x1,z0+.03,.006,h,0xc7ccd0,'metal');b.box(x0+.03,z1-.03,x1,z1,.006,h,0xc7ccd0,'metal');b.box(x0,z0,x1,z1,h,h+.05,0xf4f4f2,'ceil');
  for(const[a,c]of[[z0,L.d0],[L.d1,z1]])b.box(x1-.02,a,x1+.012,c,.006,h,0xc7ccd0,'metal');b.box(x1-.02,L.d0,x1+.012,L.d1,2.1,h,0xc7ccd0,'metal');
  b.box(x0+.03,z0+.03,x0+.037,z1-.03,.006,.9,C.wood,'board');b.box(x0+.03,z0+.12,x0+.036,z1-.12,1.02,2.1,0xcdd9e0,'window');b.box(x0+.037,z0+.03,x1-.02,z0+.037,.006,.9,C.wood,'board');b.box(x0+.037,z1-.037,x1-.02,z1-.03,.006,.9,C.wood,'board');b.cylz(z0+.12,z1-.12,x0+.09,.94,.018,C.steel,'metal');
  for(const u of[-.42,.42])for(const v of[-.5,.5])b.cyl((x0+x1)/2+u,(z0+z1)/2+v,.09,h-.01,h+.01,0xfff6e2,'glow');
  b.box(x1-.034,L.d1+.045,x1-.02,L.d1+.2,.85,1.5,0x2b333b,'gloss');const g=b.build();g.visible=false;scene.add(g);
  const dots=[];for(let n=0;n<=12;n++){const m=new THREE.Mesh(G_.cylx,new THREE.MeshStandardMaterial({color:0xdfe3e6,emissive:0xffb21e,emissiveIntensity:0,roughness:.4}));m.scale.set(.01,.034,.034);m.position.set(x1-.037,.92+Math.floor(n/2)*.075,L.d1+.09+(n%2)*.065);g.add(m);dots.push(m);}
  const inD=display(.3,.15);inD.position.set(x1-.024,2.2,mid);inD.rotation.y=-Math.PI/2;g.add(inD);
  const outD=display(.3,.13);outD.position.set(17.037,2.32,mid);outD.rotation.y=Math.PI/2;model.add(outD);
  const w=(L.d1-L.d0)/4,mk=(x,c,host)=>[-1,1].map(s=>[0,1].map(q=>{const p=panel(w+(q?0:.03),q===1,c);p.userData={s,q,x:x+(q?0:.03)};p.visible=false;host.add(p);return p;})).flat();
  const call=new THREE.Mesh(G_.cylx,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffb21e,emissiveIntensity:0}));call.scale.set(.006,.03,.03);call.position.set(17.031,i?1.04:1.12,3.125);model.add(call);
  const box=new THREE.Box3(new THREE.Vector3(16.8,0,L.d0),new THREE.Vector3(17.05,2.1,L.d1));zone('E'+i,'*',[[14.95,L.a,16.96,L.c]]);Z['E'+i].sol=[[14.9,L.a,15.12,L.c,0,FULL],[15,L.a,16.9,z0+.03,0,FULL],[15,z1-.03,16.9,L.c,0,FULL],[16.78,L.a,17,L.d0,0,FULL],[16.78,L.d1,17,L.c,0,FULL],[16.78,L.d0,17,L.d1,2.1,FULL]];
  return{i,...L,mid,w,g,dots,inD,outD,call,cabD:mk(16.835,0xb9c0c6,g),hallD:mk(16.915,0xb4bcc3,model),box,y:i?FH*3:0,from:0,to:null,T:0,t:0,open:0,hold:0,acc:0,queue:null};});
function slide(L,ds,o){for(const p of ds){const{s,q,x}=p.userData,w=L.w,c=q?w/2:w*1.5,mv=q?2*w:w;p.position.set(x,.006,L.mid+s*(c+o*mv*.99));}}
// ---- portas de todos os cômodos
const wd=(m,d)=>{const r=m(d.r);if(d.kind==='gap')return[r,0,1];const hor=d.r[2]-d.r[0]>d.r[3]-d.r[1],p=m(hor?[d.h==='min'?d.r[0]:d.r[2],d.r[1],d.h==='min'?d.r[0]:d.r[2],d.r[1]]:[d.r[0],d.h==='min'?d.r[1]:d.r[3],d.r[0],d.h==='min'?d.r[1]:d.r[3]]),c=[(r[0]+r[2])/2,(r[1]+r[3])/2],hinge=hor?Math.sign(p[0]-c[0]):Math.sign(p[1]-c[1]);
  const q0=m([0,0,0,0]),q1=m(hor?[0,10,0,10]:[10,0,10,0]),into=(hor?Math.sign(q1[1]-q0[1]):Math.sign(q1[0]-q0[0]))*d.d;return[r,hinge,into];};
for(const[list,use]of[[units,'T'],[lazer,'A']])for(const{id,t,m,u:n0}of list)t.doors.forEach((d,i)=>{const[r,h,n]=wd(m,d),zz=c=>c==='C'?'C':c==='O'?'OUT':id+c;addDoor(id+i,use==='A'?'A':n0[4]?'*':'T',r,h,n,zz(d.z[0]),zz(d.z[1]),d.kind);});
addDoor('escada','*',[15.05,-1.92,15.95,-1.78],-1,-1,'C','S','fire');addDoor('entrada','G',[17.3,5.1,18.3,HALF],-1,-1,'C','OUT','ext');
lifts.forEach(l=>{const d={lift:l,use:'*',box:l.box,get open(){return l.here?l.open:0;}};Z.C.portals.push({d,to:'E'+l.i});Z['E'+l.i].portals.push({d,to:'C'});});
// ---- placas
const signs=[...UNITS.map(u=>({q:mapper(u)([...u[1].sign,...u[1].sign]),so:u[4],n:u[0]})),{q:[16.62,-.735],so:false,text:'Escada',w:.4,all:true}].map(s=>{const c=document.createElement('canvas');c.width=s.text?256:128;c.height=64;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(s.w||.26,.13),new THREE.MeshStandardMaterial({map:t,roughness:.5}));m.position.set(s.q[0],1.62,s.q[1]+(s.so?-.014:.014));m.rotation.y=s.so?Math.PI:0;m.visible=false;model.add(m);return{...s,c,t,m,last:''};});
const aptN=(n,t)=>t===0?9-n:n;
function setSign(s,n,t){const k=aptN(s.n,t),x=s.text||(n?n+'0'+k:'000'+k);if(s.last===x)return;s.last=x;const g=s.c.getContext('2d'),w=s.c.width;g.fillStyle='#24476f';g.fillRect(0,0,w,64);g.fillStyle='#fff';g.font='700 40px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(x,w/2,34,w-14);s.t.needsUpdate=true;}
// ======== FACHADAS (só aparecem para quem está do lado de fora) ========
function facadeInto(b,y,n){
  const Y0=y+.95,Y1=y+2.15,band=n>=10?TERRA:OUTG,x0=1.26,x1=4.82;
  b.box(0,-HALF,LEN,HALF,y-.17,y+2.62,OUTW,'stucco');b.box(14.61,-6.1,18.93,-HALF,y-.17,y+2.62,BLUE,'stucco');
  b.box(14.99,-6.13,16.31,-6.1,y+1.99,y+2.6,FRAME,'gloss');b.box(15.05,-6.14,16.25,-6.12,y+2.05,y+2.54,0x33485a,'window');
  for(const s of[-1,1]){const z=s*HALF,o=s*.02,q=(a,c,yy0,yy1,col)=>b.box(a,z,c,z+o,yy0,yy1,col,'stucco');
    for(const[a,c]of[[x0,x1],[LEN-x1,LEN-x0]]){if(n>=2)q(a-.12,c+.12,y-.17,y+2.62,BLUE);if(n>=10)q(a,c,Y0-.06,Y1+.06,TERRA);if(n<2)q(a-.12,c+.12,Y0-.06,Y1+.06,OUTG);}
    q(x1+.12,s<0?14.61:LEN-x1-.12,Y0-.06,Y1+.06,band);if(s<0)q(18.93,LEN-x1-.12,Y0-.06,Y1+.06,band);if(s>0)b.box(14.75,z,18.85,z+.03,y-.17,y+2.62,BLUE,'stucco');}
  for(const s of[0,1]){const x=s?LEN:0,o=s?.02:-.02;b.box(x,-1.05,x+o,1.05,Y0-.06,Y1+.06,n>=9?TERRA:n<2?OUTG:BLUE,'stucco');for(const z of[-.68,.68])ac(b,x+(s?.02:-.02),z,Y0+.3,s?1:-1,true);}
  UNITS.forEach(u=>{const m=mapper(u);u[1].win.forEach((p,wi)=>{const r=m(p),hor=r[2]-r[0]>r[3]-r[1],out=hor?Math.sign(r[1]):(r[0]<LEN/2?-1:1);glass(b,hor?r[0]:r[1],hor?r[2]:r[3],hor?out*HALF:(out<0?0:LEN),out,hor,Y0,Y1);
    if(hor&&wi===0){const mid=(r[0]+r[2])/2,left=u[3]?1:-1;ac(b,mid+left*.95,out*(HALF+.02),Y0+.3,out,false);}if(hor&&u[1]===T33&&wi===2){const mid=(r[0]+r[2])/2;ac(b,mid+.98,out*(HALF+.02),Y0+.3,out,false);}});});
  glass(b,17.3,18.3,HALF+.03,1,true,Y0,Y1);
}
function glass(g_,a,z,face,out,hor,Y0,Y1,fr_){let b=g_;const q=(u0,u1,d0,d1,y0,y1,c,k)=>hor?b.box(u0,face+out*d0,u1,face+out*d1,y0,y1,c,k):b.box(face+out*d0,u0,face+out*d1,u1,y0,y1,c,k),f=.055,mid=(a+z)/2;
  q(a,mid,.0,.03,Y0,Y1,rnd()<.45?0xcfc8b8:0x2f4354,'window');q(mid,z,.0,.036,Y0,Y1,rnd()<.45?0xcfc8b8:0x2f4354,'window');if(fr_)b=fr_;
  q(a-f,a,0,.07,Y0-f,Y1+f,FRAME,'gloss');q(z,z+f,0,.07,Y0-f,Y1+f,FRAME,'gloss');q(a,z,0,.07,Y1,Y1+f,FRAME,'gloss');q(a-f-.02,z+f+.02,0,.12,Y0-f-.02,Y0,FRAME,'gloss');q(mid-.03,mid+.03,0,.055,Y0,Y1,FRAME,'gloss');}
function ac(b,x,z,y,out,side){const q=(u0,u1,d0,d1,y0,y1,c,k)=>side?b.box(x+out*d0,z+u0,x+out*d1,z+u1,y0,y1,c,k):b.box(x+u0,z+out*d0,x+u1,z+out*d1,y0,y1,c,k);
  q(-.27,.27,0,.42,y,y+.46,0xe4e6e7,'gloss');for(let i=0;i<5;i++)q(-.24,.24,.42,.43,y+.05+i*.08,y+.085+i*.08,0x8b9298);q(-.3,.3,0,.45,y-.03,y,0xb9bec2,'metal');}
function roofInto(b,y){b.box(-.06,-HALF-.06,LEN+.06,HALF+.06,y-.18,y+.02,0xe9e6e0,'stucco');b.box(14.55,-6.16,18.99,-HALF-.06,y-.18,y+.02,0xe9e6e0,'stucco');
  [[-.06,-HALF-.06,LEN+.06,-HALF+.14],[-.06,HALF-.14,LEN+.06,HALF+.06],[-.06,-HALF+.14,.14,HALF-.14],[LEN-.14,-HALF+.14,LEN+.06,HALF-.14]].forEach(r=>{b.box(...r,y+.02,y+1,OUTW,'stucco');b.box(r[0]-.03,r[1]-.03,r[2]+.03,r[3]+.03,y+1,y+1.06,0xd6d2ca);});
  b.box(14.65,-6.1,18.9,-.9,y+.02,y+2.6,BLUE,'stucco');b.box(14.45,-6.3,19.1,-.7,y+2.6,y+2.75,0xe9e6e0);
  b.box(8,-2.2,13.5,2.2,y+.02,y+.5,0xc9c5bd,'stucco');b.box(20.4,-2.2,25.9,2.2,y+.02,y+.5,0xc9c5bd,'stucco');[9.4,12.1,21.8,24.5].forEach(x=>{b.cyl(x,0,1.2,y+.5,y+1.9,0x2f6fc4,'gloss');b.cyl(x,0,1.26,y+1.9,y+2.0,0x2a62ae,'gloss');b.cyl(x,0,.4,y+2,y+2.12,0x2a62ae,'gloss');});}
const wholeBatch=batch('torre');for(let n=1;n<=12;n++)facadeInto(wholeBatch,n*FH,n);roofInto(wholeBatch,13*FH);
// ---- torres com volume fingido: do 3º andar para cima, faces planas com a "foto" da própria fachada
// as cores, o relevo (tirado da profundidade) e o brilho são fotografados das peças verdadeiras ao abrir o jogo
const FLAT_FROM=2*FH+2.62,FLAT_TO=12*FH+2.62,PHOTO_PPM=56; // altura coberta pelas faces e pixels por metro da foto
const PHOTO_FRONT=.2,PHOTO_BACK=.1; // quanto a foto alcança para fora e para dentro da parede
const AC_BODY=0xe4e6e7,AC_PARTS=[AC_BODY,0x8b9298,0xb9bec2];
// [normal x, normal z, posição da parede, início, fim]: quatro paredes e a saliência da escada
const FLAT_FACES=[[0,1,HALF,0,LEN],[0,-1,-HALF,0,LEN],[-1,0,0,-HALF,HALF],[1,0,LEN,-HALF,HALF],[0,-1,-6.1,14.61,18.93],[-1,0,14.61,-6.1,-HALF],[1,0,18.93,-6.1,-HALF]];
function copyBatch(name,items){const b=batch(name);b.items.push(...items.map(t=>({...t,a:[...t.a],b:[...t.b]})));return b.build();}
function photograph(model){const shots=new THREE.Scene();shots.add(model,new THREE.AmbientLight(0xffffff,Math.PI)); // com essa luz a foto sai na cor pura do material
  const meshes=model.children,originals=meshes.map(m=>m.material),depth=new THREE.MeshDepthMaterial(),clear=R.getClearColor(new THREE.Color()),alpha=R.getClearAlpha();
  const shine=originals.map(m=>new THREE.MeshBasicMaterial({color:new THREE.Color().setRGB(1,m.roughness,m.metalness)})),metalness=originals.map(m=>m.metalness);originals.forEach(m=>m.metalness=0);
  const faces=FLAT_FACES.map(([nx,nz,at,from,to])=>{const width=to-from,height=FLAT_TO-FLAT_FROM,w=Math.round(width*PHOTO_PPM),h=Math.round(height*PHOTO_PPM),mid=(from+to)/2;
    const center=new THREE.Vector3(nx?at:mid,(FLAT_FROM+FLAT_TO)/2,nz?at:mid),view=new THREE.OrthographicCamera(-width/2,width/2,height/2,-height/2,0,PHOTO_FRONT+PHOTO_BACK);
    view.position.copy(center).add(new THREE.Vector3(nx*PHOTO_FRONT,0,nz*PHOTO_FRONT));view.lookAt(center);
    const shoot=(materials,background,srgb)=>{const target=new THREE.WebGLRenderTarget(w,h,{samples:4});if(srgb)target.texture.colorSpace=THREE.SRGBColorSpace;
      meshes.forEach((m,i)=>m.material=materials[i]);R.setRenderTarget(target);R.setClearColor(background,1);R.clear();R.render(shots,view);
      const px=new Uint8Array(w*h*4);R.readRenderTargetPixels(target,0,0,w,h,px);target.dispose();
      return canvasTex(w,g=>{const out=g.createImageData(w,h),row=w*4;for(let y=0;y<h;y++)out.data.set(px.subarray((h-1-y)*row,(h-y)*row),y*row);g.putImageData(out,0,0);},{h,data:!srgb,clamp:true});};
    const map=shoot(originals,OUTW,true),gloss=shoot(shine,0x000000,false),heights=shoot(meshes.map(()=>depth),0x000000,false),normalMap=normalMapOf(heights);heights.dispose();
    return{center,nx,nz,width,height,map,gloss,normalMap};});
  meshes.forEach((m,i)=>{m.material=originals[i];originals[i].metalness=metalness[i];m.geometry.dispose();});R.setRenderTarget(null);R.setClearColor(clear,alpha);return faces;}
function flatTower(items){const upper=t=>t.a[1]>FLAT_FROM&&t.b[1]<FLAT_TO+.02,g=new THREE.Group();g.name='torre com volume fingido';
  g.add(copyBatch('torre baixa e telhado',items.filter(t=>!upper(t))));
  for(const f of photograph(copyBatch('foto da fachada',items.filter(t=>upper(t)&&!AC_PARTS.includes(t.c))))){
    const m=new THREE.MeshStandardMaterial({map:f.map,normalMap:f.normalMap,roughnessMap:f.gloss,metalnessMap:f.gloss,roughness:1,metalness:1,shadowSide:THREE.DoubleSide,envMapIntensity:.9});
    const face=new THREE.Mesh(new THREE.PlaneGeometry(f.width,f.height),m);face.position.copy(f.center);face.rotation.y=Math.atan2(f.nx,f.nz);face.castShadow=face.receiveShadow=true;g.add(face);}
  // ar-condicionado: uma caixa por aparelho, com a grade pintada, todas desenhadas de uma vez (instanciamento)
  const units=items.filter(t=>upper(t)&&t.c===AC_BODY),grille=canvasTex(64,(c,s)=>{c.fillStyle='#e4e6e7';c.fillRect(0,0,s,s);c.fillStyle='#8b9298';for(let i=0;i<5;i++)c.fillRect(s*.06,s*(.12+i*.17),s*.88,s*.07);},{clamp:true});
  // só a face da frente (+z) mostra a grade: as outras apontam para um canto liso da textura
  const shape=new THREE.BoxGeometry(1,1,1),uv=shape.attributes.uv,FRONT=shape.groups[4],front=new Set(shape.index.array.slice(FRONT.start,FRONT.start+FRONT.count));
  for(let i=0;i<uv.count;i++)if(!front.has(i))uv.setXY(i,0,0);
  const boxes=new THREE.InstancedMesh(shape,new THREE.MeshStandardMaterial({map:grille,roughness:.25,envMapIntensity:.8}),units.length),place=new THREE.Matrix4(),turn=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0);
  units.forEach((t,i)=>{const size=[0,1,2].map(k=>t.b[k]-t.a[k]),center=new THREE.Vector3(...[0,1,2].map(k=>(t.a[k]+t.b[k])/2));
    const onEnd=size[0]<size[2],nx=onEnd?Math.sign(center.x-LEN/2):0,nz=onEnd?0:Math.sign(center.z); // para que lado o aparelho sai da parede
    turn.setFromAxisAngle(UP,Math.atan2(nx,nz));boxes.setMatrixAt(i,place.compose(center,turn,new THREE.Vector3(onEnd?size[2]:size[0],size[1],onEnd?size[0]:size[2])));});
  boxes.castShadow=boxes.receiveShadow=true;boxes.computeBoundingSphere();g.add(boxes);return g;}
// uma torre é montada e as outras são cópias: dividem a mesma foto e as mesmas peças na memória
wholeBatch.resolve();
const flat0=flatTower(wholeBatch.items),whole=TZ.map((z,i)=>{const g=i?flat0.clone():flat0;g.items=wholeBatch.items;g.position.z=z;g.scale.z=FZ[i];scene.add(g);return g;});
// térreo por fora: pele fina com os vãos reais das portas
function groundSkin(south,leaves){const b=batch('térreo por fora'),lv=batch('folhas fixas'),t=.03,Y0=.95,Y1=2.15,skin=(r,y0,y1)=>{if(r[3]>HALF-.02&&r[1]>0)b.box(r[0]-(r[0]<.02?t:0),HALF,r[2]+(r[2]>LEN-.02?t:0),HALF+t,y0,y1,OUTG,'stucco');if(r[1]<-HALF+.02&&r[3]<0)b.box(r[0]-(r[0]<.02?t:0),-HALF-t,r[2]+(r[2]>LEN-.02?t:0),-HALF,y0,y1,OUTG,'stucco');if(r[0]<.02)b.box(-t,r[1],0,r[3],y0,y1,OUTG,'stucco');if(r[2]>LEN-.02)b.box(LEN,r[1],LEN+t,r[3],y0,y1,OUTG,'stucco');};
  const side=r=>{const hor=r[2]-r[0]>r[3]-r[1],out=hor?Math.sign(r[1]):(r[0]<LEN/2?-1:1);return[hor?r[0]:r[1],hor?r[2]:r[3],hor?out*(HALF+t):(out<0?-t:LEN+t),out,hor];};
  const door=(r,kind)=>{skin(r,2.13,2.63);const[a,z,f,o,hor]=side(r),q=(u0,u1,d0,d1,y0,y1,c,k,B=b)=>hor?B.box(u0,f+o*d0,u1,f+o*d1,y0,y1,c,k):B.box(f+o*d0,u0,f+o*d1,u1,y0,y1,c,k);const F=kind==='gap'?FRAME:0x3b4046;q(a-.05,a+.01,-.03,.03,-.13,2.17,F,'gloss');q(z-.01,z+.05,-.03,.03,-.13,2.17,F,'gloss');q(a,z,-.03,.03,2.1,2.17,F,'gloss');q(a-.05,z+.05,-.05,.16,-.2,-.012,0xd9d5cc,'stone');
    q(a,z,-.14,-.12,-.1,2.12,0x39434c,'',lv);};
  UNITS.filter(u=>u[4]).concat(south).forEach(u=>{const m=mapper(u),T=u[1];T.walls.forEach(p=>skin(m(p),-.2,2.63));(T.fwin||T.win).forEach(p=>{const r=m(p);skin(r,-.2,.95);skin(r,2.15,2.63);const[a,z,f,o,hor]=side(r);glass(south===LAZER&&LAZER.includes(u)?lv:b,a,z,f-o*.0,o,hor,Y0,Y1,south===LAZER&&LAZER.includes(u)?b:null);});(T.gl||[]).forEach(p=>{const r=m(p),[a,z,f,o,hor]=side(r);skin(r,2.13,2.63);glass(lv,a+.05,z-.05,f-o*.03,o,hor,.05,2.05,b);});T.doors.forEach(d=>{if(d.z[1]==='O')door(m(d.r),d.kind);});});
  skin([14.61,5.1,17.3,HALF],-.2,2.63);skin([18.3,5.1,18.93,HALF],-.2,2.63);skin([14.4,-HALF,14.62,-5.1],-.2,2.63);skin([0,-.1,.1,.1],-.2,2.63);skin([LEN-.1,-.1,LEN,.1],-.2,2.63);b.box(14.58,-6.13,18.96,-HALF,-.2,2.63,OUTG,'stucco');b.box(14.99,-6.16,16.31,-6.13,1.99,2.6,FRAME,'gloss');b.box(15.05,-6.17,16.25,-6.15,2.05,2.54,0x33485a,'window');door([17.3,5.1,18.3,HALF],'entry');
  return[b.build(),lv.build()];}
const ground=TZ.map((z,t)=>{const[g,l]=groundSkin(t?UNITS.filter(u=>!u[4]):LAZER);for(const o of[g,l]){o.position.z=z;o.scale.z=FZ[t];scene.add(o);}return{g,l};});
