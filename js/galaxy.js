// ARTEMIS — galáxia espiral 3D de partículas (sem imagem pronta): braços, bojo, poeira e rotação diferencial.
function makeGalaxy(){
  const mobile=Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4;
  const N=mobile?34000:76000, R=305;
  let sd=20261217;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const gauss=()=>(rn()+rn()+rn()+rn()-2)*.5; // ~normal em [-1,1]
  const pos=new Float32Array(N*3),col=new Float32Array(N*3),scale=new Float32Array(N),rand=new Float32Array(N);
  const cCore=new THREE.Color(0xffe3b3),cInner=new THREE.Color(0xffc38a),cArm=new THREE.Color(0x8fb8ff),
        cOuter=new THREE.Color(0x4f7dff),cPink=new THREE.Color(0xff7ac8),cWhite=new THREE.Color(0xffffff),tmp=new THREE.Color();
  for(let i=0;i<N;i++){
    const kind=rn();let r,ang,y;
    if(kind<.16){ // bojo central: esfera achatada, densa e quente
      r=R*.17*Math.pow(rn(),.55);ang=rn()*6.2832;y=gauss()*R*.055*(1-r/(R*.2));
      tmp.copy(cCore).lerp(cInner,rn()*.7);
    }else if(kind<.80){ // braços espirais (2 braços + esporões)
      const t=Math.pow(rn(),.85);r=R*(.06+.94*t);
      const arm=(rn()<.82?(i%2)*Math.PI:rn()*6.2832);
      ang=arm+4.6*t+gauss()*(.26-.15*t); // enrolamento + dispersão que fecha na borda
      r*=1+gauss()*.07;y=gauss()*R*(.040*(1-t)+.010);
      tmp.copy(cInner).lerp(cArm,Math.min(1,t*1.5)).lerp(cOuter,Math.max(0,t-.55)*1.4);
      const h=rn();if(h<.055&&t>.25)tmp.copy(cPink);else if(h<.16)tmp.lerp(cWhite,.75); // regiões HII rosas + estrelas jovens
    }else{ // disco difuso entre os braços
      const t=Math.pow(rn(),.8);r=R*(.08+.92*t);ang=rn()*6.2832+4.6*t;y=gauss()*R*(.05*(1-t)+.014);
      tmp.copy(cInner).lerp(cOuter,t).multiplyScalar(.55);
    }
    pos[3*i]=Math.cos(ang)*r;pos[3*i+1]=y;pos[3*i+2]=Math.sin(ang)*r;
    const b=.8+1.1*Math.pow(rn(),2.2); // poucas estrelas bem brilhantes, maioria discreta
    col[3*i]=tmp.r*b;col[3*i+1]=tmp.g*b;col[3*i+2]=tmp.b*b;
    scale[i]=(kind<.16?1.5:1.15)+2.6*Math.pow(rn(),3.2);rand[i]=rn();
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('aColor',new THREE.BufferAttribute(col,3));
  geo.setAttribute('aScale',new THREE.BufferAttribute(scale,1));
  geo.setAttribute('aRand',new THREE.BufferAttribute(rand,1));
  const mat=new THREE.ShaderMaterial({
    uniforms:{uTime:{value:0},uPx:{value:1},uR:{value:R},uDim:{value:.42}},
    vertexShader:`
      attribute vec3 aColor;attribute float aScale;attribute float aRand;
      uniform float uTime,uPx,uR,uDim;varying vec3 vC;varying float vA;
      void main(){
        vec3 p=position;float r=length(p.xz);
        float ang=uTime*0.030/(0.22+r/uR); // rotação diferencial: o centro gira mais rápido que a borda
        float ca=cos(ang),sa=sin(ang);
        p.xz=mat2(ca,-sa,sa,ca)*p.xz;
        p.y+=sin(uTime*.35+aRand*40.0)*1.6;
        vec4 mv=modelViewMatrix*vec4(p,1.0);
        gl_PointSize=aScale*uPx*1500.0/max(1.0,-mv.z);
        vC=aColor;vA=(.75+.25*sin(uTime*(1.2+aRand*2.4)+aRand*80.0))*uDim; // fundo discreto: a Lua é a protagonista // cintilação leve
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec3 vC;varying float vA;
      void main(){
        float d=length(gl_PointCoord-.5)*2.0;
        float a=pow(max(0.0,1.0-d),2.4)*vA;
        if(a<.004)discard;
        gl_FragColor=vec4(vC,a);
      }`,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=-2;

  // Faixas de poeira: partículas escuras sobre os braços (recortam o brilho, como numa galáxia de verdade)
  const ND=mobile?5000:11000,dpos=new Float32Array(ND*3),dscale=new Float32Array(ND),drand=new Float32Array(ND);
  for(let i=0;i<ND;i++){
    const t=.18+.82*Math.pow(rn(),.8),r=R*t;
    const ang=(i%2)*Math.PI+4.6*t-.16+gauss()*.10; // borda interna do braço
    dpos[3*i]=Math.cos(ang)*r*(1+gauss()*.05);dpos[3*i+1]=gauss()*R*.016;dpos[3*i+2]=Math.sin(ang)*r*(1+gauss()*.05);
    dscale[i]=5+11*Math.pow(rn(),2);drand[i]=rn();
  }
  const dgeo=new THREE.BufferGeometry();
  dgeo.setAttribute('position',new THREE.BufferAttribute(dpos,3));
  dgeo.setAttribute('aScale',new THREE.BufferAttribute(dscale,1));
  dgeo.setAttribute('aRand',new THREE.BufferAttribute(drand,1));
  const dmat=new THREE.ShaderMaterial({
    uniforms:{uTime:{value:0},uPx:{value:1},uR:{value:R},uDim:{value:.42}},
    vertexShader:mat.vertexShader.replace('attribute vec3 aColor;','').replace('vC=aColor;','vC=vec3(0.015,0.010,0.020);'),
    fragmentShader:`
      varying vec3 vC;varying float vA;
      void main(){
        float d=length(gl_PointCoord-.5)*2.0;
        float a=pow(max(0.0,1.0-d),1.8)*.13;
        if(a<.004)discard;
        gl_FragColor=vec4(vC,a);
      }`,
    transparent:true,depthWrite:false,blending:THREE.NormalBlending});
  const dust=new THREE.Points(dgeo,dmat);dust.frustumCulled=false;dust.renderOrder=-1;

  const group=new THREE.Group();group.add(pts,dust);
  const glowTex=(()=>{const k=document.createElement('canvas');k.width=k.height=128;const g=k.getContext('2d'),
    r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');
    r.addColorStop(.25,'rgba(255,255,255,.45)');r.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(k);})();
  const core=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffd9a0,transparent:true,opacity:.15,
    blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));core.scale.set(150,150,1);core.renderOrder=-2;
  const haloG=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x5f8dff,transparent:true,opacity:.07,
    blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));haloG.scale.set(560,560,1);haloG.renderOrder=-3;
  group.add(haloG,core);
  group.position.set(11,622,-439);
  group.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(.15,-.78,.60).normalize());
  group.rotateY(.55); // disco inclinado de frente para a câmera inicial, com espessura 3D visível // disco inclinado atrás da Lua
  // Faixa da Via Láctea: partículas 3D num grande círculo inclinado (fundo em todas as vistas, sem imagem)
  const NB=mobile?7000:15000,bpos=new Float32Array(NB*3),bcol=new Float32Array(NB*3);
  const bn=new THREE.Vector3(.77,.05,-.52).normalize(),
        bu=new THREE.Vector3(1,0,0).cross(bn).normalize(),bv=bn.clone().cross(bu);
  const bc1=new THREE.Color(0x9fc2ff),bc2=new THREE.Color(0xffe0b8),bc3=new THREE.Color(0xff9fd0);
  for(let i=0;i<NB;i++){const a=rn()*6.2832,off=gauss()*.17,rr=860*(1+gauss()*.02);
    const v=bu.clone().multiplyScalar(Math.cos(a)).addScaledVector(bv,Math.sin(a)).addScaledVector(bn,off).normalize();
    bpos.set([v.x*rr,v.y*rr,v.z*rr],i*3);
    tmp.copy(bc1).lerp(rn()<.3?bc2:bc3,rn()*.55).multiplyScalar(.14+.55*Math.pow(rn(),2.6));
    bcol.set([tmp.r,tmp.g,tmp.b],i*3);}
  const bgeo=new THREE.BufferGeometry();
  bgeo.setAttribute('position',new THREE.BufferAttribute(bpos,3));
  bgeo.setAttribute('color',new THREE.BufferAttribute(bcol,3));
  const band=new THREE.Points(bgeo,new THREE.PointsMaterial({size:1.9,vertexColors:true,transparent:true,
    opacity:.32,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,sizeAttenuation:false}));
  band.frustumCulled=false;band.renderOrder=-3;
  return{group,band,setDim(v){mat.uniforms.uDim.value=v;dmat.uniforms.uDim.value=v;band.material.opacity=v*.76;},update(t,px){mat.uniforms.uTime.value=t;dmat.uniforms.uTime.value=t;band.rotation.y=t*.004;
    mat.uniforms.uPx.value=px;dmat.uniforms.uPx.value=px;}};
}
