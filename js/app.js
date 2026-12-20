// ARTEMIS — interface, cena 3D (three.js), câmera, linha do tempo.
const $=id=>document.getElementById(id), css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches; // respeita quem pede menos movimento
if(typeof THREE==='undefined'){const e=$('glerr');if(e)e.hidden=false;const i=$('intro');if(i)i.style.display='none';throw new Error('Three.js não carregou (CDN)');}
const f1=v=>v.toFixed(1).replace('.',','), f2=v=>v.toFixed(2).replace('.',',');
const SITES=[
 {id:'A',name:'Sítio A — piso da cratera (sintético)',x:-6,y:5,desc:'Depressão de 9 km de raio. Esperado: horizonte alto em todas as direções.'},
 {id:'B',name:'Sítio B — pico (sintético)',x:12,y:-5,desc:'Massivo isolado de ~2 km. Esperado: horizonte baixo, Sol visível por mais tempo.'},
 {id:'C',name:'Sítio C — borda da cratera (sintético)',x:3,y:5,desc:'Aresta entre a depressão e o terreno aberto: caso intermediário.'}];
SITES.forEach(s=>{s.z=heightAt(s.x,s.y);s.p=profile(s.x,s.y);const r=series(s.p);s.S=r.S;s.E=r.E;s.m=metrics(r.S);s.me=metrics(r.E);});
let sel=0,tH=0,playing=false,dirty=true,local=false,globe=true;

// ---- Cena 3D ----
const cv=$('c');let renderer;try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});}catch(err){const e=$('glerr');if(e)e.hidden=false;const i=$('intro');if(i)i.style.display='none';throw err;}
const MOBILE=matchMedia('(pointer:coarse)').matches||innerWidth<700;
// desktop com tela 1x ganha supersampling 1,5x: borda do globo e textura de longe sem serrilhado
const PR=()=>Math.min(Math.max(devicePixelRatio,MOBILE?1:1.5),2);
renderer.setPixelRatio(PR());
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05; // exposição calibrada p/ albedo escuro real (assets/moon-albedo-4k.jpg)
const MAXAN=Math.min(16,renderer.capabilities.getMaxAnisotropy());
const scene=new THREE.Scene();scene.background=new THREE.Color(0x02030a);scene.fog=new THREE.FogExp2(0x04060c,.0026);const cam=new THREE.PerspectiveCamera(40,1,.05,2000);
// Malha VISUAL densa (o núcleo científico continua no DEM 128x128): amostra o DEM + micro-relevo
// e craterinhas só de desenho, para o polo não ficar facetado/pixelado no zoom.
const VN=MOBILE?256:384,VDX=SIZE/(VN-1),vh=new Float32Array(VN*VN);
for(let j=0;j<VN;j++)for(let i=0;i<VN;i++){const x=-SIZE/2+i*VDX,y=-SIZE/2+j*VDX;
  vh[j*VN+i]=heightAt(x,y)+.026*(fb2(x*2.1+7,y*2.1,3)-.5)+.007*(fb2(x*8.5,y*8.5+3,3)-.5);}
{const r=mkRng(99);for(let i=0;i<170;i++)stamp(vh,VN,-SIZE/2,VDX,[(r()-.5)*SIZE,(r()-.5)*SIZE,.03+Math.pow(r(),2.6)*.38,.07+.13*r(),0]);} // poucas e rasas: solo ondulado, não queijo suíço
const pos=new Float32Array(VN*VN*3),col=new Float32Array(VN*VN*3).fill(1),uv=new Float32Array(VN*VN*2),idx=[];
for(let j=0;j<VN;j++)for(let i=0;i<VN;i++){const k=j*VN+i,x=-SIZE/2+i*VDX,y=-SIZE/2+j*VDX;pos[3*k]=x;pos[3*k+1]=vh[k];pos[3*k+2]=-y;uv[2*k]=i/(VN-1);uv[2*k+1]=j/(VN-1);
  if(i<VN-1&&j<VN-1&&Math.hypot(-SIZE/2+(i+.5)*VDX,-SIZE/2+(j+.5)*VDX)<18.5){idx.push(k,k+1,k+VN,k+1,k+VN+1,k+VN);}} // sentido anti-horário visto de cima (faces para cima)
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
const[ipA,ipN]=instantPatchTex();ipA.anisotropy=MAXAN;ipN.anisotropy=MAXAN;
const terr=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,map:ipA,normalMap:ipN,normalScale:new THREE.Vector2(.5,.5),color:0xf2f0ec,roughness:1,metalness:0}));scene.add(terr);

// Lua do molde 3D enviado pelo Luis (moon_3_s9zv.stl): raio amostrado em icosfera de subdivisão 7
// (163.842 vértices / 327.680 triângulos, js/moon-data.js). Albedo derivado da elevação e da curvatura
// do próprio molde (mares baixos mais escuros, bordas de cratera mais claras) — sem imagem pronta.
function moonGeo(){
  if(!window.MOON_R)return new THREE.SphereGeometry(30,160,80);
  const bin=atob(window.MOON_R),q=new Uint16Array(bin.length/2);
  for(let i=0;i<q.length;i++)q[i]=bin.charCodeAt(2*i)|(bin.charCodeAt(2*i+1)<<8);
  const t=(1+Math.sqrt(5))/2;
  let verts=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]]
    .map(v=>{const l=Math.hypot(...v);return v.map(x=>x/l);});
  let faces=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
             [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for(let s=0;s<7;s++){const cache=new Map(),nf=[];
    const mid=(a,b)=>{const k=a<b?a*1000000+b:b*1000000+a;let m=cache.get(k);
      if(m===undefined){const u=verts[a],v=verts[b],w=[u[0]+v[0],u[1]+v[1],u[2]+v[2]],l=Math.hypot(...w);
        verts.push(w.map(x=>x/l));m=verts.length-1;cache.set(k,m);}return m;};
    for(const[A,B,C]of faces){const ab=mid(A,B),bc=mid(B,C),ca=mid(C,A);
      nf.push([A,ab,ca],[B,bc,ab],[C,ca,bc],[ab,bc,ca]);}
    faces=nf;}
  const n=verts.length,rel=new Float32Array(n);
  for(let i=0;i<n;i++)rel[i]=.88+q[i]/65535*.24;
  const pos=new Float32Array(n*3),col=new Float32Array(n*3),idx=new Uint32Array(faces.length*3);
  const nbSum=new Float32Array(n),nbCnt=new Float32Array(n);
  faces.forEach((f,k)=>{idx.set(f,k*3);
    for(let e=0;e<3;e++){nbSum[f[e]]+=rel[f[(e+1)%3]]+rel[f[(e+2)%3]];nbCnt[f[e]]+=2;}});
  for(let i=0;i<n;i++){const v=verts[i],r=30*(1+(rel[i]-1)*1.15); // relevo 1,15x: leitura sem silhueta craquelada (fallback)
    pos.set([v[0]*r,v[1]*r,v[2]*r],i*3);
    const curv=rel[i]-nbSum[i]/nbCnt[i]; // >0 borda/pico, <0 fundo de cratera
    let a=.135+Math.max(-.09,Math.min(.09,(rel[i]-1)*2.0))+Math.max(-.07,Math.min(.10,curv*18));
    a=Math.max(.035,Math.min(.42,a));
    col.set([a,a*.99,a*.965],i*3);}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  g.setIndex(new THREE.BufferAttribute(idx,1));g.computeVertexNormals();return g;}
// Lua realista: mosaico LROC WAC 4K (NASA SVS CGI Moon Kit) + normal map gerado da elevação
// LOLA + displacement do mesmo LOLA (molde real). Arquivos locais em assets/; se faltarem,
// tenta a fonte NASA; se tudo falhar, volta ao molde STL com cor por vértice.
const imTex=instantMoonTex();imTex.anisotropy=MAXAN;
// Lua refeita (2026-12-18): albedo escuro e neutro derivado do mosaico LROC (a Lua real
// reflete ~12% da luz; o mosaico cru, claro e bege, lavava o globo). Sem emissive: o lado
// escuro é escuro de verdade, só um fio de earthshine da luz ambiente.
const moonMat=new THREE.MeshStandardMaterial({map:imTex,color:0xffffff,roughness:1,metalness:0,fog:false});
const moon=new THREE.Mesh(new THREE.SphereGeometry(30,MOBILE?320:512,MOBILE?160:256),moonMat); // malha densa: silhueta amostrada fina, sem degrau na borda
moon.rotation.y=-.97; // lado visível (mares) voltado para a câmera inicial
scene.add(moon);
(function loadMoonTex(){
  const NASA='https://assets.science.nasa.gov/dynamicimage/assets/science/cds/svs/a000000/a004700/a004720/';
  const loadImg=(local,remote)=>new Promise(res=>{const im=new Image();im.crossOrigin='anonymous';
    im.onload=()=>res(im);im.onerror=()=>{if(remote&&im.src.indexOf(remote)<0)im.src=remote;else res(null);};im.src=local;});
  const asTex=(img,srgb)=>{const t=new THREE.Texture(img);t.anisotropy=MAXAN;
    t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
    if(srgb)t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;return t;};
  // Elevação suavizada p/ displacement: reduz p/ 256x128 e amplia de volta (sem blur de
  // canvas, que trava). O displacement cru do LOLA 2K, amostrado por vértice, deixava a
  // borda (limb) craquelada/serrilhada; suavizado, só o relevo largo mexe na silhueta.
  // Desenha 3 cópias lado a lado p/ a emenda de longitude não criar degrau.
  const smoothHeight=img=>{const sw=256,sh=128;
    const s=document.createElement('canvas');s.width=sw*3;s.height=sh;
    const sg=s.getContext('2d');sg.imageSmoothingEnabled=true;sg.imageSmoothingQuality='high';
    for(const dx of[-sw,0,sw])sg.drawImage(img,dx,0,sw,sh);
    const c=document.createElement('canvas');c.width=1024;c.height=512;
    const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(s,sw,0,sw,sh,0,0,1024,512);return c;};
  Promise.all([
    loadImg('assets/moon-albedo-4k.jpg',null),
    loadImg('assets/moon-color-4k.jpg',NASA+'lroc_color_poles_4k.tif?w=4096'),
    loadImg('assets/moon-normal-4k.jpg',null),
    loadImg('assets/moon-height-2k.jpg',NASA+'ldem_16_uint.tif?w=2048')
  ]).then(([albedo,color,normal,height])=>{
    if(albedo||color){moonMat.map=asTex(albedo||color,true);}
    else{moon.geometry.dispose();moon.geometry=moonGeo();moonMat.map=null;moonMat.vertexColors=true;}
    if(normal){moonMat.normalMap=asTex(normal,false);moonMat.normalScale=new THREE.Vector2(.9,.9);} // relevo presente sem craquelar no ângulo rasante da borda
    if(height){moonMat.displacementMap=asTex(smoothHeight(height),false);moonMat.displacementScale=.07;moonMat.displacementBias=-.02; // silhueta suave: só relevo largo, escala baixa
      moonMat.bumpMap=asTex(height,false);moonMat.bumpScale=.22;}
    moonMat.needsUpdate=true;
    // Terreno do polo: mesma imagem NASA vira textura em alta resolução (4096 desktop / 2048 celular)
    const size=Math.min(MOBILE?2048:4096,renderer.capabilities.maxTextureSize);
    if(albedo||color){const[a,n]=nasaPatchTex(albedo||color,normal,size); // terreno no mesmo albedo escuro do globo: polo não volta bege lavadoa.anisotropy=MAXAN;n.anisotropy=MAXAN;
      terr.material.map=a;terr.material.normalMap=n;terr.material.needsUpdate=true;}
    else{const[a,n]=patchTex();a.anisotropy=MAXAN;n.anisotropy=MAXAN;
      terr.material.map=a;terr.material.normalMap=n;terr.material.needsUpdate=true;}
  });
})();
const dl=new THREE.DirectionalLight(0xfff6e8,2.7),amb=new THREE.AmbientLight(0x8fa3bf,.075),hemi=new THREE.HemisphereLight(0x9ccaff,0x1a1408,0);dl.position.set(-40,30,95);scene.add(dl,amb,hemi); // Sol de lado: terminador e relevo de verdade, sem lavar a face
const galaxy=makeGalaxy();scene.add(galaxy.group,galaxy.band); // galáxia espiral 3D de partículas, girando (js/galaxy.js)
const dotT=(()=>{const k=document.createElement('canvas');k.width=k.height=32;const g=k.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);return new THREE.CanvasTexture(k);})();
function starLayer(n,seed){const a=new Float32Array(n*3);let sd=seed;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<n;i++){const u=rn()*2-1,t=rn()*6.283,r=Math.sqrt(1-u*u);a[3*i]=800*r*Math.cos(t);a[3*i+1]=800*u;a[3*i+2]=800*r*Math.sin(t);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xdfe9ff,size:2.0,map:dotT,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false}));scene.add(pts);return pts;}
const tw=[starLayer(1700,3),starLayer(1700,9)];
// Cometas: cabeça + cauda de sprites aditivos; puramente cenográficos
const ctex=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(190,220,255,.5)');r.addColorStop(1,'rgba(150,190,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(k);})();
const TL=28,mkS=()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:ctex,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));m.visible=false;scene.add(m);return m;};
const comets=[0,1,2].map(i=>({sp:Array.from({length:TL},mkS),p:null,v:null,h:[],t:-1-i*2.5,life:0}));
function spawn(c){const rv=()=>new THREE.Vector3(Math.random()-.5,(Math.random()-.5)*.8,Math.random()-.5);c.p=rv().normalize().multiplyScalar(700);c.v=rv().cross(c.p).normalize().multiplyScalar(90+Math.random()*60);c.h=[];c.life=0;}
function stepComets(dt){for(const c of comets){
  if(c.t<0){c.t+=dt;if(c.t>=0)spawn(c);else continue;}
  c.life+=dt;c.p.addScaledVector(c.v,dt).normalize().multiplyScalar(700);c.h.unshift(c.p.clone());if(c.h.length>TL)c.h.pop();
  const fade=Math.max(0,Math.min(1,c.life/.6,(5.5-c.life)/.8));
  c.sp.forEach((s,i)=>{const q=c.h[i];s.visible=!!q&&fade>0;if(!s.visible)return;s.position.copy(q);const f=1-i/TL;s.scale.setScalar(3+24*f*f);s.material.opacity=.85*f*fade;});
  if(c.life>5.5){c.t=-(3+Math.random()*6);c.sp.forEach(s=>s.visible=false);}}}
function glow(rgb,sz){const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.12,'rgba('+rgb+',1)');r.addColorStop(.32,'rgba('+rgb+',.32)');r.addColorStop(1,'rgba('+rgb+',0)');g.fillStyle=r;g.fillRect(0,0,128,128);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(k),blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));sp.scale.set(sz,sz,1);scene.add(sp);return sp;}
const sunO=glow('255,200,87',4.2),earO=glow('156,202,255',3.2);sunO.material.opacity=.8;earO.material.opacity=.8; // brilho não lava a textura no zoom
const markers=SITES.map(s=>{const g=glow('255,255,255',2.2);g.position.set(s.x,s.z+.3,-s.y);return g;});
const pole=glow('227,197,143',3.4);pole.position.set(0,-30.8,0);
const halo=glow('120,170,255',68);halo.material.opacity=.07; // halo de earthshine atrás do globo (o centro fica oculto pela Lua)
let _shKey='';
function updateTerrain(az,el){ // o Sol vira luz direcional; a sombra por vértice vem do ray marching do horizonte
  const a=az*Math.PI/180,e=el*Math.PI/180,sx=Math.cos(e)*Math.sin(a),sy=Math.cos(e)*Math.cos(a),sz=Math.sin(e);
  if(!globe)dl.position.set(sx*100,sz*100,-sy*100);
  const key=Math.round(az)+':'+Math.round(el*2);if(key===_shKey)return;_shKey=key; // cache: não refaz 16k ray marchings a cada quadro (sombra visual; métricas intactas)
  const sh=new Float32Array(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-SIZE/2+i*DX,y=-SIZE/2+j*DX,lit=el>horizonAt(x,y,az,0,30,DX*1.5);
    sh[j*N+i]=lit?1:.45;} // sombra não é breu: a textura continua legível no polo
  for(let j=0;j<VN;j++)for(let i=0;i<VN;i++){const k=j*VN+i,x=-SIZE/2+i*VDX,y=-SIZE/2+j*VDX;
    const fx=Math.min(N-1.001,Math.max(0,(x+SIZE/2)/DX)),fy=Math.min(N-1.001,Math.max(0,(y+SIZE/2)/DX));
    const i0=Math.floor(fx),j0=Math.floor(fy),u=fx-i0,vv=fy-j0;
    const lit=sh[j0*N+i0]*(1-u)*(1-vv)+sh[j0*N+i0+1]*u*(1-vv)+sh[(j0+1)*N+i0]*(1-u)*vv+sh[(j0+1)*N+i0+1]*u*vv;
    const q=Math.max(0,Math.min(1,(Math.hypot(x,y)-11)/7.5)),fade=1-.88*q*q*(3-2*q),v=lit*fade;
    col[3*k]=v;col[3*k+1]=v;col[3*k+2]=v*1.04;} // borda escurece e some no fundo, sem corte serrilhado aparente
  geo.attributes.color.needsUpdate=true;}
function setLights(){if(globe){dl.position.set(-40,30,95);dl.intensity=2.7;amb.intensity=.075;hemi.intensity=0;}
  else{dl.intensity=2.35;amb.intensity=.62;hemi.intensity=.2;}} // polo legível sem lavar: textura visível mesmo com Sol rasante

// ---- Câmera orbital ----
let lastInt=0;
const cs={th:.6,ph:2.45,r:95,tx:0,ty:0,tz:0,gth:.6,gph:2.45,gr:95,gtx:0,gty:0,gtz:0};
function setCam(){const s=SITES[sel];if(globe){cs.gtx=0;cs.gty=0;cs.gtz=0;cs.gr=95;cs.gph=2.45;}else if(local){cs.gtx=s.x;cs.gty=s.z;cs.gtz=-s.y;cs.gr=11;cs.gph=1.12;}else{cs.gtx=0;cs.gty=0;cs.gtz=0;cs.gr=50;cs.gph=.98;}} // polo menos deitado: superfície/textura de frente, não só a borda
let drag=null;const ptrs=new Map();let pinch=0;
cv.addEventListener('pointerdown',e=>{lastInt=performance.now();ptrs.set(e.pointerId,[e.clientX,e.clientY]);drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';
  if(ptrs.size===2){const p=[...ptrs.values()];pinch=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);}});
const endPtr=e=>{ptrs.delete(e.pointerId);if(!ptrs.size){drag=null;pinch=0;cv.style.cursor='grab';}else drag=[...ptrs.values()][0];};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,[e.clientX,e.clientY]);lastInt=performance.now();
  if(ptrs.size===2){const p=[...ptrs.values()],d=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);
    if(pinch>0&&d>0)cs.gr=Math.min(globe?150:120,Math.max(globe?36:3,cs.gr*pinch/d));pinch=d;drag=[e.clientX,e.clientY];return;} // pinça = zoom no celular
  if(!drag)return;cs.gth-=(e.clientX-drag[0])*.006;cs.gph=Math.min(globe?2.95:1.5,Math.max(.1,cs.gph-(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY];});
cv.addEventListener('wheel',e=>{e.preventDefault();lastInt=performance.now();cs.gr=Math.min(globe?150:120,Math.max(globe?36:3,cs.gr*Math.exp(e.deltaY*.001)));},{passive:false});
cv.addEventListener('keydown',e=>{const st=e.shiftKey?.3:.1;let ok=true; // teclado: setas giram, +/- zoom (mesmos limites do arrastar/pinça)
  if(e.key==='ArrowLeft')cs.gth+=st;else if(e.key==='ArrowRight')cs.gth-=st;
  else if(e.key==='ArrowUp')cs.gph=Math.max(.1,cs.gph-st);else if(e.key==='ArrowDown')cs.gph=Math.min(globe?2.95:1.5,cs.gph+st);
  else if(e.key==='+'||e.key==='=')cs.gr=Math.max(globe?36:3,cs.gr*.85);
  else if(e.key==='-'||e.key==='_')cs.gr=Math.min(globe?150:120,cs.gr/0.85);
  else ok=false;
  if(ok){e.preventDefault();lastInt=performance.now();}});

// ---- UI ----
const sitesEl=$('sites');SITES.forEach((s,i)=>{const b=document.createElement('button');b.className='site';b.innerHTML='<i class="bd">'+s.id+'</i><div><b>'+s.name.split(' — ')[0]+'</b><span>'+s.name.split(' — ')[1]+'</span></div><u class="dot" title="Sol neste instante"></u>';b.onclick=()=>{sel=i;if(globe)setMode('pole');else if(local)setCam();dirty=true;ui();};sitesEl.appendChild(b);});
function setMode(m){globe=m==='globe';local=m==='site';setCam();
  setLights();galaxy.setDim(globe?.42:.16);moon.visible=pole.visible=halo.visible=globe;terr.visible=!globe;markers.forEach(g=>g.visible=!globe);sunO.visible=earO.visible=!globe;
  $('pin').style.display=$('gcard').style.display=globe?'':'none';$('right').style.display=$('bot').style.display=globe?'none':'';
  const on={globe:'vm',pole:'vg',site:'vl'}[m];['vm','vg','vl'].forEach(id=>$(id).setAttribute('aria-pressed',id===on));$('vdesc').textContent={globe:'Lua inteira, com o polo sul destacado.',pole:'Terreno de demonstração ao redor do polo sul.',site:'Câmera perto do sítio escolhido.'}[m];dirty=true;}
$('vm').onclick=()=>setMode('globe');$('vg').onclick=()=>setMode('pole');$('vl').onclick=()=>setMode('site');$('go').onclick=()=>setMode('pole');
const fechaIntro=()=>{$('intro').style.display='none';cv.focus();};
$('ok').onclick=fechaIntro;$('ok').focus();
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('intro').style.display!=='none')fechaIntro();});
$('pl').onclick=()=>{playing=!playing;$('pl').textContent=playing?'⏸ Pausar':'▶ Reproduzir';$('pl').setAttribute('aria-pressed',playing);};
$('rg').oninput=e=>{tH=+e.target.value;dirty=true;};
const LS=['SEM SOL','PARCIAL','COM SOL'],LE=['ESCONDIDA','PARCIAL','VISÍVEL'],cls=['off','part','on'];
function put(id,s){const el=$(id);el.textContent=(id==='sunst'?LS:LE)[s];el.className='st '+cls[s];}
function drawStrip(){const c=$('st'),g=c.getContext('2d'),W=c.width,s=SITES[sel],n=s.S.length;g.clearRect(0,0,W,c.height);
  for(let k=0;k<n;k++){const x=k/n*W,w=W/n+1;
    g.globalAlpha=[.18,.55,1][s.S[k]];g.fillStyle=css('--sun');g.fillRect(x,2,w,14);
    g.globalAlpha=[.18,.55,1][s.E[k]];g.fillStyle=css('--earth');g.fillRect(x,20,w,14);}
  g.globalAlpha=1;g.fillStyle=css('--tx');g.fillRect(tH/n*W-1,0,2,c.height);}
function drawHz(sun,ea){const c=$('hz'),g=c.getContext('2d'),W=c.width,Hh=c.height,p=SITES[sel].p;
  let mx=8;for(const v of p)mx=Math.max(mx,v);mx=Math.ceil(mx)+1;const mn=-2,X=a=>a/360*W,Y=v=>Hh-(v-mn)/(mx-mn)*(Hh-14)-2;
  g.clearRect(0,0,W,Hh);g.fillStyle=css('--off');g.globalAlpha=.55;g.beginPath();g.moveTo(0,Hh);for(let a=0;a<360;a++)g.lineTo(X(a),Y(p[a]));g.lineTo(W,Hh);g.closePath();g.fill();g.globalAlpha=1;
  g.strokeStyle=css('--mut');g.setLineDash([4,4]);g.beginPath();g.moveTo(0,Y(0));g.lineTo(W,Y(0));g.stroke();g.setLineDash([]);
  g.fillStyle=css('--mut');g.font='20px sans-serif';[['N',0],['L',90],['S',180],['O',270]].forEach(([t,a])=>g.fillText(t,X(a)+4,Hh-4));g.fillText('0°',W-34,Y(0)-4);
  for(const [o,c2] of [[sun,'--sun'],[ea,'--earth']]){g.fillStyle=css(c2);g.beginPath();g.arc(X(o.az),Y(o.el),7,0,6.283);g.fill();}}
function ui(){const s=SITES[sel],t=tH/24,su=sunSim(t),ea=earthSim(t),hs=interp(s.p,su.az),he=interp(s.p,ea.az);
  [...sitesEl.children].forEach((b,i)=>{b.setAttribute('aria-pressed',i===sel);b.querySelector('.dot').className='dot s'+state(su.el,interp(SITES[i].p,su.az),SEMI_SUN);});
  $('sname').textContent=s.name;$('sdesc').textContent=s.desc+' Elevação do terreno: '+f2(s.z)+' km (sintética).';
  $('sunv').textContent=f1(su.az)+'° / '+f2(su.el)+'°';$('sunh').textContent=f2(hs)+'°';put('sunst',state(su.el,hs,SEMI_SUN));
  $('eav').textContent=f1(ea.az)+'° / '+f2(ea.el)+'°';$('eah').textContent=f2(he)+'°';put('east',state(ea.el,he,SEMI_EARTH));
  $('m1').textContent=f1(s.m.pct)+' %';$('m2').textContent=f1(s.m.longestH/24)+' d';$('m3').textContent=s.m.transitions;$('m4').textContent=f1(s.me.pct)+' %';
  $('tlab').textContent='T+ '+f1(t)+' d (instante simulado, não é data real)';drawStrip();drawHz(su,ea);
  const dir=(o,d)=>{const a=o.az*Math.PI/180,e=o.el*Math.PI/180;return [s.x+d*Math.cos(e)*Math.sin(a),s.z+d*Math.sin(e)+.5,-(s.y+d*Math.cos(e)*Math.cos(a))];};
  sunO.position.set(...dir(su,26));earO.position.set(...dir(ea,26));
  markers.forEach((g,i)=>{g.material.color.set(i===sel?0xe3c58f:0xa8c8ec);g.scale.set(i===sel?3.4:2.2,i===sel?3.4:2.2,1);});
  return su;}
let last=performance.now(),su0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now; // dt limitado: voltar de outra aba não faz a cena pular
  if(playing){tH=(tH+(+$('sp').value)*dt)%Math.ceil(SYN*24);$('rg').value=Math.floor(tH);dirty=true;}
  if(dirty){su0=ui();updateTerrain(su0.az,su0.el);dirty=false;}
  if(globe&&!RM)moon.rotation.y+=dt*.012;
  galaxy.update(RM?0:now/1000,renderer.getPixelRatio());if(!RM){tw.forEach(q=>q.rotation.y+=dt*.004);tw[0].material.opacity=.55+.45*Math.sin(now/650);tw[1].material.opacity=.55+.45*Math.sin(now/650+2.4);stepComets(dt);}
  if(globe){const pv=new THREE.Vector3(0,-30.8,0),facing=pv.clone().normalize().dot(cam.position.clone().normalize())>-.12,v=pv.project(cam),q=$('pin').style;
    const px=Math.max(76,Math.min(innerWidth-76,(v.x+1)/2*innerWidth)),py=(1-v.y)/2*innerHeight;
    // marcador nunca fica por cima do cartão de escolha nem do painel de sítios: se cruzaria, some
    const hits=id=>{const el=$(id);if(!el||el.offsetParent===null&&getComputedStyle(el).position!=='fixed')return false;
      const r=el.getBoundingClientRect();return r.width>0&&px+70>r.left&&px-70<r.right&&py-52<r.bottom&&py+8>r.top;};
    q.opacity=facing&&v.z<1&&py>70&&!hits('gcard')&&!hits('left')?'1':'0';
    q.left=px+'px';q.top=py+'px';} // some quando o polo está atrás da Lua ou atrás de um painel
  if(!RM&&!drag&&!local&&!globe&&now-lastInt>3000)cs.gth+=dt*.05;
  const smk=1-Math.exp(-dt*7);for(const k of['th','ph','r','tx','ty','tz'])cs[k]+=(cs['g'+k]-cs[k])*smk; // suavização igual em 60/120 Hz
  cam.position.set(cs.tx+cs.r*Math.sin(cs.ph)*Math.sin(cs.th),cs.ty+cs.r*Math.cos(cs.ph),cs.tz+cs.r*Math.sin(cs.ph)*Math.cos(cs.th));cam.lookAt(cs.tx,cs.ty,cs.tz);
  renderer.render(scene,cam);requestAnimationFrame(frame);}
function resize(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(PR());renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setClearColor(0x02030a);}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,60));
if(window.visualViewport)visualViewport.addEventListener('resize',resize); // barra do navegador no celular
resize();setMode('globe');requestAnimationFrame(frame);
