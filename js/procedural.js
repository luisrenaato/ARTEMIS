// ARTEMIS — geração procedural da Lua (globo) e da textura local do terreno. Não são dados reais.
//MOON_START
function moonMaps(W,Hh){ // Lua procedural: relevo -> mapa normal; albedo com mares e halos. Ruído 3D sobre a esfera (sem riscos no polo). Não é dado real.
  const N2=W*Hh,h=new Float32Array(N2),al=new Float32Array(N2),mask=new Float32Array(N2),TAU=6.283185307;let sd=11;
  const rn=()=>(sd=(sd*16807)%2147483647)/2147483647,P=new Float32Array(4096);for(let i=0;i<4096;i++)P[i]=rn();const sm=q=>q*q*(3-2*q);
  const G=(a,b,c)=>P[((a&15)<<8)|((b&15)<<4)|(c&15)];
  const vn3=(x,y,z)=>{const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),u=sm(x-xi),v=sm(y-yi),w=sm(z-zi);
    const a=G(xi,yi,zi)+(G(xi+1,yi,zi)-G(xi,yi,zi))*u,b=G(xi,yi+1,zi)+(G(xi+1,yi+1,zi)-G(xi,yi+1,zi))*u,c=G(xi,yi,zi+1)+(G(xi+1,yi,zi+1)-G(xi,yi,zi+1))*u,d=G(xi,yi+1,zi+1)+(G(xi+1,yi+1,zi+1)-G(xi,yi+1,zi+1))*u;
    const e=a+(b-a)*v,f=c+(d-c)*v;return e+(f-e)*w;};
  const fb3=(x,y,z,f,n)=>{n=n||3;let t=0,a=.5,q=0;for(let o=0;o<n;o++){t+=a*vn3(x*f,y*f,z*f);q+=a;f*=2;a*=.5;}return t/q;};
  const sinP=new Float32Array(Hh),cosP=new Float32Array(Hh),sinL=new Float32Array(W),cosL=new Float32Array(W);
  for(let y=0;y<Hh;y++){const la=(.5-(y+.5)/Hh)*Math.PI;sinP[y]=Math.sin(la);cosP[y]=Math.cos(la);}
  for(let x=0;x<W;x++){const lo=(x+.5)/W*TAU-Math.PI;sinL[x]=Math.sin(lo);cosL[x]=Math.cos(lo);}
  for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=y*W+x,dx=cosP[y]*cosL[x],dy=sinP[y],dz=cosP[y]*sinL[x];
    al[i]=.58+.34*(fb3(dx,dy,dz,3)-.5)+.14*(vn3(dx*14,dy*14,dz*14)-.5)+.07*(vn3(dx*170,dy*170,dz*170)-.5);
    h[i]=.002*(fb3(dx,dy,dz,2.5)-.5)+.0009*(vn3(dx*20,dy*20,dz*20)-.5);}
  for(let m=0;m<5;m++){const lon0=(rn()*2-1)*Math.PI,lat0=-.1+rn()*1.0,R0=.13+.14*rn();
    for(let l=0;l<4;l++){const lon=lon0+(l?(rn()-.5)*R0*2.2:0),lat=Math.max(-.6,Math.min(1.2,lat0+(l?(rn()-.5)*R0*1.6:0))),rho=l?R0*(.45+.35*rn()):R0,sP=Math.sin(lat),cP=Math.cos(lat),cl=Math.cos(lon),sl=Math.sin(lon),cr=Math.cos(rho*1.5);
      const y0=Math.max(0,Math.floor((.5-(lat+rho*1.5)/Math.PI)*Hh)),y1=Math.min(Hh-1,Math.ceil((.5-(lat-rho*1.5)/Math.PI)*Hh));
      for(let y=y0;y<=y1;y++){const base=sP*sinP[y],cc=cP*cosP[y];for(let x=0;x<W;x++){const dot=base+cc*(cl*cosL[x]+sl*sinL[x]);if(dot<cr)continue;
        const nz=fb3(cosP[y]*cosL[x],sinP[y],cosP[y]*sinL[x],7),t=Math.acos(Math.min(1,dot))/rho+(nz-.5)*.8,mk=t>=1?0:t<.8?1:(1-t)/.2;if(mk>mask[y*W+x])mask[y*W+x]=mk;}}}}
  for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=y*W+x,mk=mask[i];if(!mk)continue;const dx=cosP[y]*cosL[x],dy=sinP[y],dz=cosP[y]*sinL[x];
    al[i]*=1-.5*mk*(.8+.4*fb3(dx,dy,dz,9));h[i]+=(-.0045-h[i])*mk*.8+mk*.0004*(fb3(dx,dy,dz,30)-.5);}
  const C=[];for(let i=0;i<9000;i++)C.push(Math.min(.14,.0035/Math.sqrt(rn()+1e-4)));C.sort((a,b)=>b-a); // grandes primeiro; os menores apagam o que está dentro deles
  for(const rho of C){const lon=(rn()*2-1)*Math.PI,lat=Math.asin(rn()*2-1),cxp=Math.min(W-1,Math.floor((lon+Math.PI)/TAU*W)),cyp=Math.min(Hh-1,Math.floor((.5-lat/Math.PI)*Hh)),ci=cyp*W+cxp;
    if(mask[ci]>.5&&rn()<.6)continue;
    const young=rho>.008&&rn()<.06,old=young?1:1-.6*rn()*(.3+.7*Math.min(1,rho/.07)),dep=(.32-.14*Math.min(1,rho/.1))*rho*old,hc=h[ci],sP=Math.sin(lat),cP=Math.cos(lat),cl=Math.cos(lon),sl=Math.sin(lon),R=rho*3.2,cosR=Math.cos(R),f=2.5/rho,ox=rn()*50,oy=rn()*50,oz=rn()*50;
    const y0=Math.max(0,Math.floor((.5-(lat+R)/Math.PI)*Hh)),y1=Math.min(Hh-1,Math.ceil((.5-(lat-R)/Math.PI)*Hh)),cm=Math.max(.03,Math.cos(Math.min(1.5707,Math.abs(lat)+R))),hx=Math.min(W>>1,Math.ceil(R/cm*W/TAU));
    for(let y=y0;y<=y1;y++){const base=sP*sinP[y],cc=cP*cosP[y];for(let dxp=-hx;dxp<=hx;dxp++){const x=((cxp+dxp)%W+W)%W,dot=base+cc*(cl*cosL[x]+sl*sinL[x]);if(dot<cosR)continue;
      const wob=1+.16*(vn3(cosP[y]*cosL[x]*f+ox,sinP[y]*f+oy,cosP[y]*sinL[x]*f+oz)-.5),t=Math.acos(Math.min(1,dot))/rho*wob,i=y*W+x;
      if(t<1){const w=t<.88?1:(1-t)/.12,fl=-dep*Math.min(1,(1-t*t)*1.5),pk=rho>.05?dep*.45*Math.exp(-(t*t)/.012):0;h[i]+=((hc+fl+pk)-h[i])*w;}
      if(t>.8)h[i]+=dep*.3*Math.exp(-((t-1)/.13)*((t-1)/.13))+(t>1?dep*.16*Math.pow(t,-3):0);
      if(young&&t>.9)al[i]=Math.min(1,al[i]+.34*Math.exp(-(t-1)*1.2)*(t<1?.6:1));}}}
  for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=y*W+x,dx=cosP[y]*cosL[x],dy=sinP[y],dz=cosP[y]*sinL[x];h[i]+=.0005*(vn3(dx*230,dy*230,dz*230)-.5);al[i]=Math.max(0,Math.min(1,al[i]));}
  const nrm=new Uint8ClampedArray(N2*4),S=1.5;
  for(let y=0;y<Hh;y++){const cp=Math.max(.15,cosP[y]),yu=Math.max(0,y-1),yd=Math.min(Hh-1,y+1);
    for(let x=0;x<W;x++){const xl=(x+W-1)%W,xr=(x+1)%W,gx=(h[y*W+xr]-h[y*W+xl])/(2*cp*TAU/W),gy=(h[yu*W+x]-h[yd*W+x])/((yd-yu)*Math.PI/Hh),nx=-gx*S,ny=-gy*S,inv=1/Math.hypot(nx,ny,1),o=4*(y*W+x);
      nrm[o]=(nx*inv*.5+.5)*255;nrm[o+1]=(ny*inv*.5+.5)*255;nrm[o+2]=(inv*.5+.5)*255;nrm[o+3]=255;}}
  return{W,Hh,h,al,nrm};}
function moonTex(){const W=2048,Hh=1024,M=moonMaps(W,Hh),mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=Hh;return c;},ca=mk(),cn=mk(),ga=ca.getContext('2d'),gn=cn.getContext('2d'),ia=ga.createImageData(W,Hh),inn=gn.createImageData(W,Hh);
  for(let i=0;i<W*Hh;i++){const v=M.al[i]*255;ia.data[4*i]=v;ia.data[4*i+1]=v*.985;ia.data[4*i+2]=v*.96;ia.data[4*i+3]=255;}
  ga.putImageData(ia,0,0);inn.data.set(M.nrm);gn.putImageData(inn,0,0);
  const ta=new THREE.CanvasTexture(ca),tn=new THREE.CanvasTexture(cn);ta.anisotropy=8;tn.anisotropy=8;ta.encoding=THREE.sRGBEncoding;return[ta,tn];} // albedo em sRGB; normal map continua linear
//MOON_END
//PATCH_START
function patchMaps(Nt){ // textura local do terreno (40 km): crateras pequenas + regolito. Procedural, não é dado real.
  const ps=SIZE/Nt,x0=-SIZE/2+ps/2,hf=new Float32Array(Nt*Nt),al=new Float32Array(Nt*Nt),r=mkRng(77);
  for(let j=0;j<Nt;j++)for(let i=0;i<Nt;i++){const x=x0+i*ps,y=x0+j*ps,k=j*Nt+i;al[k]=.6+.2*(fb2(x/5+11,y/5)-.5)+.1*(fb2(x*1.2,y*1.2)-.5)+.06*(vn2(x*9,y*9)-.5);hf[k]=.0016*(fb2(x*3,y*3)-.5);}
  const L=[];for(let i=0;i<1000;i++)L.push([(r()-.5)*SIZE,(r()-.5)*SIZE,Math.min(.9,.04/Math.sqrt(r()+1e-4)),.28+.3*r(),r()<.05?1:0]);L.sort((a,b)=>b[2]-a[2]);
  for(const c of L)stamp(hf,Nt,x0,ps,c,al);
  const nrm=new Uint8ClampedArray(Nt*Nt*4),alb=new Uint8ClampedArray(Nt*Nt*4),S=.65;
  for(let j=0;j<Nt;j++){const jd=Math.min(Nt-1,j+1),ju=Math.max(0,j-1);for(let i=0;i<Nt;i++){const il=Math.max(0,i-1),ir=Math.min(Nt-1,i+1),
    gx=(hf[j*Nt+ir]-hf[j*Nt+il])/((ir-il)*ps),gy=(hf[jd*Nt+i]-hf[ju*Nt+i])/((jd-ju)*ps),nx=-gx*S,ny=-gy*S,inv=1/Math.hypot(nx,ny,1),o=4*((Nt-1-j)*Nt+i),v=Math.max(0,Math.min(1,al[j*Nt+i]))*255;
    nrm[o]=(nx*inv*.5+.5)*255;nrm[o+1]=(ny*inv*.5+.5)*255;nrm[o+2]=(inv*.5+.5)*255;nrm[o+3]=255;alb[o]=v;alb[o+1]=v*.985;alb[o+2]=v*.96;alb[o+3]=255;}}
  return{Nt,hf,al,nrm,alb};}
function patchTex(){const Nt=1536,M=patchMaps(Nt),mk=()=>{const c=document.createElement('canvas');c.width=c.height=Nt;return c;},ca=mk(),cn=mk(),ga=ca.getContext('2d'),gn=cn.getContext('2d'),ia=ga.createImageData(Nt,Nt),inn=gn.createImageData(Nt,Nt);
  ia.data.set(M.alb);inn.data.set(M.nrm);ga.putImageData(ia,0,0);gn.putImageData(inn,0,0);const ta=new THREE.CanvasTexture(ca),tn=new THREE.CanvasTexture(cn);ta.anisotropy=8;tn.anisotropy=8;ta.encoding=THREE.sRGBEncoding;return[ta,tn];}
//PATCH_END

// ---- Texturas imediatas + detalhe em alta resolução (sem fase lisa/sem textura) ----
function _cnv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h||w;return c;}
function _speckle(g,W,Hh,n,r,alpha){for(let i=0;i<n;i++){const v=r()<.5?0:255;g.fillStyle='rgba('+v+','+v+','+v+','+(alpha*(.4+r()))+')';
  g.fillRect(r()*W,r()*Hh,1+r()*2,1+r()*2);}}
function _craters(g,W,Hh,n,r,rMax,normal,alpha){alpha=alpha||1;g.save();g.globalAlpha=alpha;for(let i=0;i<n;i++){const x=r()*W,y=r()*Hh,rad=1.5+Math.pow(r(),2.2)*rMax;
  // bordas suaves (gradiente, sem anel duro): cratera vira ondulação do regolito, não buraco desenhado
  if(normal){g.strokeStyle='rgba(104,152,255,.26)';g.lineWidth=Math.max(1,rad*.30);
    g.beginPath();g.arc(x,y,rad,Math.PI*.7,Math.PI*1.7);g.stroke();
    g.strokeStyle='rgba(158,104,255,.26)';g.beginPath();g.arc(x,y,rad,-Math.PI*.3,Math.PI*.7);g.stroke();}
  else{const rg=g.createRadialGradient(x,y,rad*.1,x,y,rad*1.25);
    rg.addColorStop(0,'rgba(46,44,42,.10)');rg.addColorStop(.72,'rgba(52,50,48,.05)');rg.addColorStop(1,'rgba(52,50,48,0)');
    g.fillStyle=rg;g.beginPath();g.arc(x,y,rad*1.25,0,6.283);g.fill();
    g.strokeStyle='rgba(0,0,0,.13)';g.lineWidth=Math.max(1,rad*.13);
    g.beginPath();g.arc(x,y,rad,Math.PI*.65,Math.PI*1.65);g.stroke();
    g.strokeStyle='rgba(255,255,255,.15)';g.beginPath();g.arc(x,y,rad,-Math.PI*.35,Math.PI*.65);g.stroke();}}g.restore();}
function instantMoonTex(){ // textura procedural síncrona: o globo nunca aparece liso enquanto a NASA 4K baixa
  const W=1024,Hh=512,c=_cnv(W,Hh),g=c.getContext('2d'),r=mkRng(41);
  const gr=g.createLinearGradient(0,0,0,Hh);gr.addColorStop(0,'#a9a59d');gr.addColorStop(.5,'#bdb9b1');gr.addColorStop(1,'#98948d');
  g.fillStyle=gr;g.fillRect(0,0,W,Hh);
  const maria=[[430,205,165],[545,250,120],[650,215,82],[350,285,86],[720,300,62],[505,150,58],[255,220,52]];
  for(const[x,y,rad]of maria){const rg=g.createRadialGradient(x,y,rad*.15,x,y,rad);
    rg.addColorStop(0,'rgba(74,70,66,.88)');rg.addColorStop(.75,'rgba(84,80,76,.72)');rg.addColorStop(1,'rgba(84,80,76,0)');
    g.fillStyle=rg;g.beginPath();g.arc(x,y,rad,0,6.283);g.fill();}
  _speckle(g,W,Hh,5500,r,.07);_craters(g,W,Hh,340,r,11,false);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
function instantPatchTex(){ // terreno texturizado desde o primeiro quadro (a versão NASA em alta resolução entra depois)
  const S=1024,ca=_cnv(S),cn=_cnv(S),ga=ca.getContext('2d'),gn=cn.getContext('2d'),r=mkRng(97);
  ga.fillStyle='#9a9a9e';ga.fillRect(0,0,S,S);gn.fillStyle='rgb(128,128,255)';gn.fillRect(0,0,S,S);
  _speckle(ga,S,S,8000,r,.07);_craters(ga,S,S,150,r,18,false);
  const r2=mkRng(97);_craters(gn,S,S,150,r2,18,true);
  const ta=new THREE.CanvasTexture(ca),tn=new THREE.CanvasTexture(cn);ta.encoding=THREE.sRGBEncoding;return[ta,tn];}
function nasaPatchTex(colorImg,normalImg,size){ // recorte das terras altas do sul (NASA) + detalhe fino desenhado em alta resolução
  const mk=(img,normal)=>{const c=_cnv(size),g=c.getContext('2d');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    if(img){const sx=img.width*.562,sy=img.height*.562,s=Math.min(img.width*.1875,img.height*.375);
      g.drawImage(img,sx,sy,s,s,0,0,size,size);
      // segunda passada suavizada por cima (reduz e amplia de volta): funde o grão/bloco do JPEG
      // e deixa o solo fluido, sem apagar o relevo — e sem blur de canvas, que trava em aparelho fraco
      const sm=_cnv(512),sg=sm.getContext('2d');sg.imageSmoothingEnabled=true;sg.imageSmoothingQuality='high';
      sg.drawImage(img,sx,sy,s,s,0,0,512,512);
      g.globalAlpha=.38;g.drawImage(sm,0,0,size,size);g.globalAlpha=1;
      if(!normal){g.fillStyle='rgba(24,26,34,.13)';g.fillRect(0,0,size,size);} // aprofunda o tom: regolito menos lavado/branco
    }
    else{g.fillStyle=normal?'rgb(128,128,255)':'#9a9a9e';g.fillRect(0,0,size,size);}
    if(!normal)_speckle(g,size,size,size*5,mkRng(555),.05);
    _craters(g,size,size,Math.round(size*.05),mkRng(1234),size*.0065,normal,normal?.26:.20); // poucas e suaves; mesma semente: albedo casa com o normal
    const t=new THREE.CanvasTexture(c);if(!normal)t.encoding=THREE.sRGBEncoding;return t;};
  return[mk(colorImg,false),mk(normalImg,true)];}
