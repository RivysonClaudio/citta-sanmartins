// ======== MOTOR: renderização, texturas, materiais e lotes de caixas ========
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});let PR=Math.min(devicePixelRatio,2);R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;document.body.prepend(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(52,innerWidth/innerHeight,.2,700);
scene.fog=new THREE.Fog(0xcbdfec,110,420);
const TIME={value:0};
// céu HDRI: foto 360° do Poly Haven (licença CC0). Sem internet, fica o céu desenhado abaixo.
// PHOTO_SUN_AZIMUTH = onde o sol está na foto; o céu é girado até ele bater com o sol das sombras
// ENV_MAX limita o brilho do sol na luz refletida, porque quem ilumina com o sol é a luz direcional
const SKY_URL='https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/kloofendal_48d_partly_cloudy_puresky_2k.hdr';
const PHOTO_SUN_AZIMUTH=THREE.MathUtils.degToRad(34.2),PHOTO_SUN_ELEVATION=THREE.MathUtils.degToRad(47.9),ENV_MAX=4,HDRI_FOG=0xbcc6d4;
// SUNDIR = de onde vem a luz (sol, ou lua à noite); SKY_SUN = onde o sol está de verdade, mesmo abaixo do horizonte
// os dois começam iguais e são atualizados pela hora do jogo
const SUNDIR=new THREE.Vector3(-22,48,28).normalize(),SKY_SUN=SUNDIR.clone(),PHOTO_SUN_ERASE=1.1; // PHOTO_SUN_ERASE: giro (radianos) até o pedaço de céu que cobre o sol da foto
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,fog:false,depthWrite:false,uniforms:{time:TIME,env:{value:0},photo:{value:null},hasPhoto:{value:0},sunAt:{value:SKY_SUN},daylight:{value:1},dusk:{value:0},turn:{value:Math.atan2(SUNDIR.z,SUNDIR.x)-PHOTO_SUN_AZIMUTH}},
  vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform float time,env,hasPhoto,turn,daylight,dusk;uniform vec3 sunAt;uniform sampler2D photo;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  vec3 photoAt(float az,float y){return texture2D(photo,vec2(fract(az/6.2831853+.5),asin(clamp(y,-1.,1.))/3.1415927+.5)).rgb;}
  // fim de tarde alaranjado, noite com estrelas e o disco do sol, por cima do céu do dia
  vec3 timeOfDay(vec3 c,vec3 d){
    c*=mix(vec3(1.),vec3(1.3,.72,.45),dusk*(1.-smoothstep(0.,.5,d.y)));
    vec3 night=mix(vec3(.030,.045,.085),vec3(.006,.010,.028),max(d.y,0.));
    if(env<.5){vec2 cell=floor(d.xz/(abs(d.y)+.35)*190.);night+=vec3(step(.9965,h(cell))*smoothstep(.04,.3,d.y)*.8);}
    c=mix(night,c,daylight);
    if(env<.5){float s=max(dot(d,sunAt),0.);c+=mix(vec3(1.,.55,.25),vec3(1.,.93,.8),smoothstep(0.,.4,sunAt.y))*(pow(s,1400.)*5.+pow(s,60.)*.22)*smoothstep(-.04,.04,sunAt.y)*smoothstep(-.02,.02,d.y);}
    return c;}
  void main(){vec3 d=normalize(v);
  if(hasPhoto>.5){float az=atan(d.z,d.x)-turn;vec3 p=photoAt(az,d.y);
    // o sol pintado na foto é coberto por outro pedaço do céu: o sol que aparece é o da hora do jogo
    float flatLength=length(d.xz);vec3 inPhoto=vec3(cos(az)*flatLength,d.y,sin(az)*flatLength),painted=vec3(${(Math.cos(PHOTO_SUN_ELEVATION)*Math.cos(PHOTO_SUN_AZIMUTH)).toFixed(4)},${Math.sin(PHOTO_SUN_ELEVATION).toFixed(4)},${(Math.cos(PHOTO_SUN_ELEVATION)*Math.sin(PHOTO_SUN_AZIMUTH)).toFixed(4)});
    p=min(mix(p,photoAt(az+${PHOTO_SUN_ERASE.toFixed(2)},d.y),smoothstep(.80,.95,dot(inPhoto,painted))),vec3(${ENV_MAX.toFixed(1)}));
    if(env>.5&&d.y<0.)p=mix(vec3(.62,.66,.62),vec3(.34,.36,.30),smoothstep(0.,-.4,d.y));
    gl_FragColor=vec4(timeOfDay(p,d),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;}
  vec3 c=mix(vec3(.72,.83,.90),vec3(.20,.44,.78),pow(max(d.y,0.),.5));
  vec2 p=d.xz/(max(d.y,0.)+.16)*1.9+time*.004;float k=n(p)*.55+n(p*2.3+3.)*.28+n(p*5.1)*.14+n(p*11.)*.06;c=mix(c,vec3(1.,.99,.97),smoothstep(.5,.78,k)*smoothstep(.02,.25,d.y)*.92);
  if(env>.5&&d.y<0.)c=mix(vec3(.62,.66,.62),vec3(.34,.36,.30),smoothstep(0.,-.4,d.y));
  gl_FragColor=vec4(timeOfDay(c,d),1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(500,32,16),skyMat);sky.frustumCulled=false;
// a luz refletida nos materiais sai do próprio céu
let environmentTarget=null;
function bakeEnvironment(){const es=new THREE.Scene(),pm=new THREE.PMREMGenerator(R),shown=sky.visible,old=environmentTarget;
  skyMat.uniforms.env.value=1;sky.visible=true;es.add(sky);const at=sky.position.clone();sky.position.set(0,0,0);environmentTarget=pm.fromScene(es,.03,1,1000);scene.environment=environmentTarget.texture;sky.position.copy(at);skyMat.uniforms.env.value=0;sky.visible=shown;scene.add(sky);old?.dispose();pm.dispose();}
bakeEnvironment();
import('three/addons/loaders/RGBELoader.js').then(({RGBELoader})=>new RGBELoader().loadAsync(SKY_URL)).then(photo=>{
  skyMat.uniforms.photo.value=photo;skyMat.uniforms.hasPhoto.value=1;bakeEnvironment();},()=>console.warn('Céu HDRI indisponível: usando o céu desenhado'));
const hemi=new THREE.HemisphereLight(0xdcebff,0x9a8a72,.75);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffefd2,2.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{near:1,far:170});sun.shadow.bias=-.0003;sun.shadow.normalBias=.035;sun.shadow.radius=2.5;scene.add(sun,sun.target);
// ---- texturas geradas em canvas
let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};
function canvasTex(size,draw,opt={}){const c=document.createElement('canvas');c.width=size;c.height=opt.h||size;const g=c.getContext('2d');draw(g,size);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=opt.clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;if(!opt.data)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
// ruído suave que emenda nas bordas
function cloud(g,s,cells,alpha,cols){for(const col of cols)for(let i=0;i<cells;i++){const x=rnd(0,s),y=rnd(0,s),r=rnd(s*.05,s*.2);for(const ox of[-s,0,s])for(const oy of[-s,0,s]){if(x+ox<-r||x+ox>s+r||y+oy<-r||y+oy>s+r)continue;
  const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,col+alpha);gr.addColorStop(1,col+'00');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,2*r,2*r);}}}
const grain=(g,s,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=(i%2?'rgba(0,0,0,':'rgba(255,255,255,')+a+')';g.fillRect(rnd(0,s),rnd(0,s),1.5,1.5);}};
function planks(rows,hue,sat,lum,gap){return(g,s)=>{const ph=s/rows;for(let i=0;i<rows;i++){const y=i*ph,o=rnd(0,s);
  g.save();g.beginPath();g.rect(0,y,s,ph);g.clip();
  for(const[k,x]of[[0,o-s],[1,o-s/2],[0,o],[1,o+s/2]]){const L=lum+(k?1:-1)*rnd(0,3)+(i%3)*1.5;g.fillStyle=`hsl(${hue+(k?2:-2)},${sat}%,${L}%)`;g.fillRect(x,y,s/2+1,ph);}
  g.globalAlpha=.16;for(let j=0;j<7;j++){const yy=y+rnd(0,ph),am=rnd(.5,2.5),f=Math.PI*2/s*Math.round(rnd(1,3)),p=rnd(0,6);g.strokeStyle=j%2?'#3a200c':'#fff2dc';g.lineWidth=rnd(.6,1.8);g.beginPath();for(let x=0;x<=s;x+=8)g.lineTo(x,yy+Math.sin(x*f+p)*am);g.stroke();}
  g.globalAlpha=1;g.fillStyle='rgba(30,15,5,.45)';[o-s,o-s/2,o,o+s/2].forEach(x=>g.fillRect(x,y,1.5,ph));g.restore();g.fillStyle=`rgba(25,12,4,${gap>2?.8:.4})`;g.fillRect(0,y,s,gap);}};}
const TEX={
 wood:[canvasTex(512,planks(7,33,27,62,1.5)),1.4],
 deck:[canvasTex(512,planks(12,27,30,50,4)),1.9],
 board:[canvasTex(256,(g,s)=>{g.fillStyle='#e9d9c4';g.fillRect(0,0,s,s);for(let j=0;j<46;j++){const y=rnd(0,s),a=rnd(1,5),f=Math.PI*2/s*Math.round(rnd(1,2)),p=rnd(0,6);g.globalAlpha=rnd(.05,.2);g.strokeStyle=j%3?'#8a6440':'#fff6e6';g.lineWidth=rnd(.8,3);for(const o of[-s,0,s]){g.beginPath();for(let x=0;x<=s;x+=8)g.lineTo(x,y+o+Math.sin(x*f+p)*a);g.stroke();}}g.globalAlpha=1;}),.9],
 tile:[canvasTex(256,(g,s)=>{g.fillStyle='#ebe8e2';g.fillRect(0,0,s,s);cloud(g,s,10,'1c',['#b9b1a4','#ffffff']);g.fillStyle='#bdb8af';for(let i=0;i<2;i++){g.fillRect(i*s/2,0,2.5,s);g.fillRect(0,i*s/2,s,2.5);}}),1.2],
 walltile:[canvasTex(256,(g,s)=>{g.fillStyle='#f1f0ec';g.fillRect(0,0,s,s);g.fillStyle='#cfccc4';for(let i=0;i<4;i++){g.fillRect(0,i*s/4,s,2);for(let j=0;j<2;j++)g.fillRect(j*s/2+(i%2)*s/4,i*s/4,2,s/4);}}),.8],
 grass:[canvasTex(512,(g,s)=>{g.fillStyle='#6b9a46';g.fillRect(0,0,s,s);cloud(g,s,26,'55',['#557f35','#86b05a','#76a24b']);for(let i=0;i<9000;i++){const x=rnd(0,s),y=rnd(0,s);g.strokeStyle=['#4f7a30','#7fae55','#91bb63','#5c8a3b'][i%4];g.globalAlpha=.45;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-3,3),y-rnd(3,8));g.stroke();}g.globalAlpha=1;}),4],
 paving:[canvasTex(512,(g,s)=>{g.fillStyle='#8f8a82';g.fillRect(0,0,s,s);const w=s/4,h=s/8;for(let y=0;y<8;y++)for(let x=-1;x<4;x++){g.fillStyle=`hsl(${rnd(28,40)},${rnd(5,10)}%,${rnd(62,72)}%)`;g.fillRect(x*w+(y%2)*w/2+2,y*h+2,w-4,h-4);}cloud(g,s,14,'18',['#4a4038','#ffffff']);}),1.8],
 asphalt:[canvasTex(256,(g,s)=>{g.fillStyle='#5d6064';g.fillRect(0,0,s,s);cloud(g,s,10,'22',['#3b3e42','#7b7f84']);grain(g,s,5000,.10);}),4],
 stucco:[canvasTex(256,(g,s)=>{g.fillStyle='#fdfdfd';g.fillRect(0,0,s,s);cloud(g,s,8,'08',['#a59c90','#ffffff']);grain(g,s,2600,.025);}),2.2],
 fabric:[canvasTex(128,(g,s)=>{g.fillStyle='#f6f6f6';g.fillRect(0,0,s,s);for(let i=0;i<s;i+=4){g.fillStyle='rgba(0,0,0,.022)';g.fillRect(i,0,2,s);g.fillRect(0,i,s,2);}}),.35],
 rug:[canvasTex(256,(g,s)=>{g.fillStyle='#f2f0ea';g.fillRect(0,0,s,s);g.strokeStyle='rgba(120,110,95,.28)';g.lineWidth=3;for(let i=-s;i<s*2;i+=22){g.beginPath();g.moveTo(i,0);g.lineTo(i+s/2,s/2);g.lineTo(i,s);g.stroke();}grain(g,s,3000,.05);}),.9],
 stone:[canvasTex(256,(g,s)=>{g.fillStyle='#e8e8e8';g.fillRect(0,0,s,s);cloud(g,s,16,'30',['#9a9a9a','#ffffff']);grain(g,s,3500,.12);}),.7],
 hedge:[canvasTex(256,(g,s)=>{g.fillStyle='#2f5526';g.fillRect(0,0,s,s);for(let i=0;i<1500;i++){const x=rnd(0,s),y=rnd(0,s);g.save();g.translate(x,y);g.rotate(rnd(0,6.3));g.fillStyle=`hsl(${rnd(88,112)},${rnd(36,48)}%,${rnd(22,42)}%)`;g.beginPath();g.ellipse(0,0,rnd(5,10),rnd(2.5,4.5),0,0,7);g.fill();g.restore();}}),1.1],
 roof:[canvasTex(256,(g,s)=>{g.fillStyle='#b9583c';g.fillRect(0,0,s,s);for(let i=0;i<8;i++){const gr=g.createLinearGradient(i*32,0,i*32+32,0);gr.addColorStop(0,'rgba(60,15,5,.55)');gr.addColorStop(.5,'rgba(255,190,150,.25)');gr.addColorStop(1,'rgba(60,15,5,.55)');g.fillStyle=gr;g.fillRect(i*32,0,32,s);}g.fillStyle='rgba(50,12,4,.35)';for(let i=0;i<6;i++)g.fillRect(0,i*s/6,s,4);}),1.6],
 pool:[canvasTex(256,(g,s)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){g.fillStyle=`hsl(${rnd(168,180)},${rnd(30,42)}%,${rnd(40,54)}%)`;g.fillRect(x*16,y*16,15,15);}}),1.2]};
// ruído procedural: clareia e escurece a textura aos poucos pelo mundo, para o padrão não parecer repetido
// NOISE_STRENGTH = quanto a cor varia em cada material; NOISE_PATCH e NOISE_DETAIL = tamanho das manchas em metros
const NOISE_STRENGTH={grass:.34,hedge:.26,paving:.2,asphalt:.2,roof:.2,stone:.18,deck:.16,stucco:.1,wall:.08},NOISE_DEFAULT=.06,NOISE_PATCH=2.6,NOISE_DETAIL=.45;
const NOISE_AMOUNT={value:1}; // o menu de pausa muda a força do ruído sem recompilar
const NOISE_GLSL=`uniform float uNoise;
float nHash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float nValue(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nHash(i),nHash(i+vec2(1,0)),f.x),mix(nHash(i+vec2(0,1)),nHash(i+1.),f.x),f.y);}`;
// mapa de normais tirado da própria textura: o que é escuro (rejunte, fresta) afunda, o que é claro sobe
// RELIEF = força do relevo em cada material (os que não estão na lista ficam lisos)
const RELIEF={grass:.8,hedge:1,paving:.9,asphalt:.6,roof:1,deck:.9,pool:.6,walltile:.6,tile:.45,stone:.45,fabric:.5,rug:.6,wood:.3,board:.3,stucco:.35,wall:.25},SLOPE=6;
const normalMaps=new Map();
function normalMapOf(tex){if(normalMaps.has(tex))return normalMaps.get(tex);
  const src=tex.image,w=src.width,h=src.height,px=src.getContext('2d').getImageData(0,0,w,h).data;
  const height=(x,y)=>{const i=(((y+h)%h)*w+(x+w)%w)*4;return(px[i]*.3+px[i+1]*.59+px[i+2]*.11)/255;};
  const map=canvasTex(w,g=>{const out=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=(height(x-1,y)-height(x+1,y))*SLOPE,ny=(height(x,y+1)-height(x,y-1))*SLOPE,len=Math.hypot(nx,ny,1);
    out.data.set([128+nx/len*127,128+ny/len*127,128+127/len,255],(y*w+x)*4);}g.putImageData(out,0,0);},{h,data:true});
  normalMaps.set(tex,map);return map;}
const MATS={};
function mat(c,kind='',op=0){const k=c+'|'+kind+'|'+op;if(MATS[k])return MATS[k];
  const P={metal:[.32,.85,1],glass:[.06,.1,1.3],window:[.09,.55,1.5],gloss:[.25,0,.8],fabric:[1,0,.35],stone:[.35,0,.7],tile:[.38,0,.6],wood:[.5,0,.55],pool:[.3,0,.7],glow:[1,0,0]}[kind]||[.86,0,.5];
  const m=new THREE.MeshStandardMaterial({color:c,roughness:P[0],metalness:P[1],envMapIntensity:P[2]*.62});
  if(kind==='ceil'){m.emissive.set(0xfff8ec);m.emissiveIntensity=.42;}if(kind==='glow'){m.emissive.set(c);m.emissiveIntensity=1.1;}
  if(op){m.transparent=true;m.opacity=op;m.depthWrite=false;}
  const T=TEX[kind==='wall'?'stucco':kind],ao=kind==='stucco'?1:kind==='wall'?2:0,grainy=NOISE_STRENGTH[kind]??NOISE_DEFAULT;
  if(T){m.map=T[0];if(RELIEF[kind]){m.normalMap=normalMapOf(T[0]);m.normalScale.setScalar(RELIEF[kind]);m.userData.relief={map:m.normalMap,strength:RELIEF[kind]};}m.onBeforeCompile=sh=>{sh.uniforms.uNoise=NOISE_AMOUNT; // textura em escala de mundo + escurecimento suave junto ao piso
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <uv_vertex>',`#include <uv_vertex>
    {vec4 wp=vec4(position,1.);
    #ifdef USE_INSTANCING
    wp=instanceMatrix*wp;
    #endif
    wp=modelMatrix*wp;vec3 an=abs(normal);vMapUv=(an.y>.5?wp.xz:an.x>.5?wp.zy:wp.xy)/${T[1].toFixed(3)};vH=wp.y;}
    #ifdef USE_NORMALMAP
    vNormalMapUv=vMapUv;
    #endif`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;\n'+NOISE_GLSL).replace('#include <map_fragment>',`#include <map_fragment>
    {vec2 m=vMapUv*${T[1].toFixed(3)};diffuseColor.rgb*=1.+(nValue(m/${NOISE_PATCH.toFixed(2)})*.65+nValue(m/${NOISE_DETAIL.toFixed(2)})*.35-.5)*uNoise*${grainy.toFixed(3)};}`+(ao?`
    {float f=mod(vH+.2,${FH.toFixed(1)})-.2;diffuseColor.rgb*=mix(.74,1.,smoothstep(-.02,.42,f))${ao===2?'*mix(1.,.86,smoothstep(2.25,2.62,f))':''};}`:''));};
    m.customProgramCacheKey=()=>'w'+T[1]+ao+'n'+grainy;}
  return MATS[k]=m;}
// ---- lotes: caixas, cilindros e esferas instanciados
const G_={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,24),cone:new THREE.CylinderGeometry(.34,.5,1,24),ball:new THREE.SphereGeometry(.5,20,14)};
G_.cylx=G_.cyl.clone().rotateZ(Math.PI/2);G_.cylz=G_.cyl.clone().rotateX(Math.PI/2);
// formatos redondos com menos lados, para lotes vistos de longe (lowPoly): peças até SMALL_ROUND metros usam o mais simples
const SMALL_ROUND=.35,roundShapes=(sides,around,down)=>{const s={cyl:new THREE.CylinderGeometry(.5,.5,1,sides),cone:new THREE.CylinderGeometry(.34,.5,1,sides),ball:new THREE.SphereGeometry(.5,around,down)};
  s.cylx=s.cyl.clone().rotateZ(Math.PI/2);s.cylz=s.cyl.clone().rotateX(Math.PI/2);return s;};
const G_SMALL=roundShapes(8,8,6),G_LARGE=roundShapes(14,14,9);
// a largura da parte redonda: num cano deitado ao longo de x, é a altura
function roundGeo(shape,s){if(!G_LARGE[shape])return G_[shape];const d=shape==='ball'?Math.max(...s):shape==='cylx'?s[1]:s[0];return(d<=SMALL_ROUND?G_SMALL:G_LARGE)[shape];}
// caixa de cantos arredondados com raio constante em metros
const softCache={};
function softGeo(w,h,d,r){const q=v=>Math.round(v*500)/500;w=q(w);h=q(h);d=q(d);r=Math.min(r,w/2.05,h/2.05,d/2.05);const k=[w,h,d,r.toFixed(3)].join();
  if(!softCache[k]){const g=new RoundedBoxGeometry(w,h,d,r>.045?2:1,r);g.scale(1/w,1/h,1/d);softCache[k]=g;}return softCache[k];}
const EPS=.004;
function batch(name){const items=[],shade=[];
  const push=(shape,a,b,c,kind,op,r)=>{for(let i=0;i<3;i++)if(b[i]-a[i]<.0008)return;items.push({shape,a,b,c,kind,op,r,key:c+'|'+kind+'|'+op});};
  const B={items,
  box(x1,z1,x2,z2,y0,y1,c,kind='',op=0){push('box',[Math.min(x1,x2),y0,Math.min(z1,z2)],[Math.max(x1,x2),y1,Math.max(z1,z2)],c,kind,op);},
  soft(x1,z1,x2,z2,y0,y1,c,kind='',r=.03){push('soft',[Math.min(x1,x2),y0,Math.min(z1,z2)],[Math.max(x1,x2),y1,Math.max(z1,z2)],c,kind,0,r);},
  cyl(x,z,r,y0,y1,c,kind='',shape='cyl'){push(shape,[x-r,y0,z-r],[x+r,y1,z+r],c,kind,0);},
  cylx(x1,x2,y,z,r,c,kind=''){push('cylx',[Math.min(x1,x2),y-r,z-r],[Math.max(x1,x2),y+r,z+r],c,kind,0);},
  cylz(z1,z2,x,y,r,c,kind=''){push('cylz',[x-r,y-r,Math.min(z1,z2)],[x+r,y+r,Math.max(z1,z2)],c,kind,0);},
  ball(x,y,z,rx,ry,rz,c,kind=''){push('ball',[x-rx,y-ry,z-rz],[x+rx,y+ry,z+rz],c,kind,0);},
  shade(x1,z1,x2,z2,y=.008,s=.16,o=.34){shade.push([Math.min(x1,x2)-s,Math.min(z1,z2)-s,Math.max(x1,x2)+s,Math.max(z1,z2)+s,y,s,o]);},
  resolve(){ // corretor: nenhuma face pode ocupar o mesmo plano de outra face de material diferente
    const L=items.filter(t=>t.shape==='box'||t.shape==='soft');L.forEach((t,i)=>t.i=i);
    for(let pass=0;pass<3;pass++){const S=[...L].sort((p,q)=>p.a[0]-q.a[0]);let hits=0;
      for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length&&S[j].a[0]<=S[i].b[0]+.003;j++){let P=S[i],Q=S[j];if(P.key===Q.key)continue;
        if(Q.a[1]>P.b[1]+.003||Q.b[1]<P.a[1]-.003||Q.a[2]>P.b[2]+.003||Q.b[2]<P.a[2]-.003)continue;if(P.i>Q.i)[P,Q]=[Q,P];
        for(let k=0;k<3;k++)for(const f of['a','b']){if(Math.abs(P[f][k]-Q[f][k])>.0025)continue;const u=(k+1)%3,v=(k+2)%3;
          if(Math.min(P.b[u],Q.b[u])-Math.max(P.a[u],Q.a[u])<.004||Math.min(P.b[v],Q.b[v])-Math.max(P.a[v],Q.a[v])<.004)continue;
          const thin=Q.b[k]-Q.a[k]<.02,d=(thin?1:-1)*EPS*(f==='b'?1:-1);Q[f][k]=P[f][k]+d;hits++;}}
      if(!hits)break;}},
  build(chunk=0){B.resolve();const m=new Map(),g=new THREE.Group();g.name=name||'';g.items=items;
    for(const t of items){const mt=mat(t.c,t.kind,t.op),big=t.b[0]-t.a[0]>chunk*1.2||t.b[2]-t.a[2]>chunk*1.2,k=mt.uuid+(chunk?(big?'G':Math.floor((t.a[0]+t.b[0])/2/chunk)+','+Math.floor((t.a[2]+t.b[2])/2/chunk)):'');if(!m.has(k))m.set(k,[mt,[]]);m.get(k)[1].push(t);}
    for(const[mt,L]of m.values()){ // funde tudo que tem o mesmo material em uma única malha
      const parts=L.map(t=>({t,s:[0,1,2].map(i=>t.b[i]-t.a[i]),g:null}));let nv=0,ni=0;
      for(const p of parts){p.g=p.t.shape==='soft'?softGeo(p.s[0],p.s[1],p.s[2],p.t.r):B.lowPoly?roundGeo(p.t.shape,p.s):G_[p.t.shape];nv+=p.g.attributes.position.count;ni+=p.g.index?p.g.index.count:p.g.attributes.position.count;}
      const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni);let v=0,k=0;
      for(const{t,s,g}of parts){const ps=g.attributes.position.array,ns=g.attributes.normal.array,c=[0,1,2].map(i=>(t.a[i]+t.b[i])/2),n=ps.length/3;
        for(let i=0;i<n;i++){let x=ns[i*3]/s[0],y=ns[i*3+1]/s[1],z=ns[i*3+2]/s[2];const l=Math.hypot(x,y,z)||1;
          P[(v+i)*3]=ps[i*3]*s[0]+c[0];P[(v+i)*3+1]=ps[i*3+1]*s[1]+c[1];P[(v+i)*3+2]=ps[i*3+2]*s[2]+c[2];N[(v+i)*3]=x/l;N[(v+i)*3+1]=y/l;N[(v+i)*3+2]=z/l;}
        if(g.index)for(const i of g.index.array)I[k++]=v+i;else for(let i=0;i<n;i++)I[k++]=v+i;v+=n;}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));geo.setAttribute('uv',new THREE.BufferAttribute(U,2));geo.setIndex(new THREE.BufferAttribute(I,1));
      const me=new THREE.Mesh(geo,mt);me.castShadow=!mt.transparent;me.receiveShadow=true;g.add(me);}
    if(shade.length)g.add(shadeMesh(shade));return g;}};return B;}
// sombra de contato: escurece o piso junto de paredes e móveis
const shadeMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute vec4 dim;varying vec2 q;varying vec4 vd;void main(){vd=dim;q=position.xz*dim.xy;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;varying vec4 vd;void main(){vec2 e=(vd.xy*.5-abs(q))/vd.z;float a=smoothstep(0.,1.,clamp(e.x,0.,1.))*smoothstep(0.,1.,clamp(e.y,0.,1.));gl_FragColor=vec4(.10,.07,.04,a*vd.w);}`});
const shadeGeo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
function shadeMesh(L){const geo=shadeGeo.clone(),im=new THREE.InstancedMesh(geo,shadeMat,L.length),d=new Float32Array(L.length*4),q=new THREE.Quaternion();
  L.forEach(([a,b,c,e,y,s,o],i)=>{im.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3((a+c)/2,y,(b+e)/2),q,new THREE.Vector3(c-a,1,e-b)));d.set([c-a,e-b,s,o],i*4);});
  geo.setAttribute('dim',new THREE.InstancedBufferAttribute(d,4));im.computeBoundingSphere();im.userData.skipZ=true;im.renderOrder=-1;return im;}
