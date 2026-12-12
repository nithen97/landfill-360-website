import * as THREE from './three.module.js';

// Spatial storytelling geometry. Asset files remain illustrative sample records.
export function createLandfill(container,onAsset){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.015;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  container.append(renderer.domElement);
  renderer.domElement.setAttribute('role','img');
  renderer.domElement.setAttribute('aria-label','Three landfill hills, topographic contours, underground electrical utilities, fourteen gas wells, and leachate collection. A compactor stands on the active front hill, with a gravel access road, a truck, lights, and flying birds.');
  const scene=new THREE.Scene(),model=new THREE.Group();scene.add(model);
  const camera=new THREE.PerspectiveCamera(35,1,.1,600);
  const fixed=new THREE.Group(),terrain=new THREE.Group(),gas=new THREE.Group(),water=new THREE.Group();
  fixed.name='fixed-infrastructure';terrain.name='terrain';gas.name='gas-wells';water.name='leachate';model.add(fixed,terrain,gas,water);
  scene.add(new THREE.HemisphereLight(0xd4e4ff,0x8c8069,1.46));
  const sun=new THREE.DirectionalLight(0xffebcb,3.45);sun.position.set(-65,58,32);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:1,far:190});sun.shadow.bias=-.0004;sun.shadow.normalBias=.12;scene.add(sun);
  const rim=new THREE.DirectionalLight(0xc4dfff,1.1);rim.position.set(25,35,-50);scene.add(rim);
  const mat=(color,options={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...options});
  const metal=mat(0x8a9892,{metalness:.7,roughness:.45}),dark=mat(0x283630),concrete=mat(0x8e9084),road=mat(0x77766a);
  const gasMat=mat(0x385957,{metalness:.22,roughness:.58,emissive:0x123631,emissiveIntensity:.35});
  const waterMat=mat(0x398b9e,{metalness:.4,roughness:.42,emissive:0x124254,emissiveIntensity:.5});
  const pipeShell=mat(0x56aab8,{transparent:true,opacity:.63,metalness:.3,roughness:.35,emissive:0x175c73,emissiveIntensity:.75,depthWrite:false});
  const glowMat=new THREE.MeshBasicMaterial({color:0xa4f4ff,transparent:true,opacity:.9,depthWrite:false,depthTest:false});
  const v=p=>new THREE.Vector3(...p),clamp=THREE.MathUtils.clamp,lerp=THREE.MathUtils.lerp;
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
  const rand=n=>Math.abs((Math.sin(n*127.1+311.7)*43758.5453)%1);
  const noise=(x,z)=>Math.sin(x*.23+Math.cos(z*.17))*Math.cos(z*.29)+.4*Math.sin(x*.91+z*.74)+.18*Math.cos(x*2.3-z*1.7);
  function mesh(group,geo,material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;}
  const box=(g,w,h,d,x,y,z,m)=>mesh(g,new THREE.BoxGeometry(w,h,d),m,x,y,z);
  const cyl=(g,r,h,x,y,z,m,rt=r)=>mesh(g,new THREE.CylinderGeometry(rt,r,h,18),m,x,y,z);
  function path(points){const curve=new THREE.CurvePath();for(let i=1;i<points.length;i++)curve.add(new THREE.LineCurve3(v(points[i-1]),v(points[i])));return curve;}
  function pipe(group,points,r,material){return mesh(group,new THREE.TubeGeometry(path(points),Math.max(12,points.length*3),r,8,false),material);}
  
function hill(x,z,cx,cz,rx,rz,h){
  const dx=(x-cx+.11*(z-cz))/rx,dz=(z-cz)/rz,a=Math.atan2(dz,dx);
  const r=(Math.abs(dx)**2.8+Math.abs(dz)**2.8)**(1/2.8)*(1+.057*Math.sin(a*3+cx*.13)+.032*Math.cos(a*5+cz*.2)+.016*noise(x,z));
  if(r>=1)return 0;
  const u=clamp((1-r)/(cz>15?.67:.81),0,1);
  // Graded shoulders and gently sloping crowns with two maintenance benches.
  const grade=.51*u+.49*smooth(u), bench=grade*h;
  const shelf=[5.1,10.4].reduce((v,y)=>v-.68*Math.tanh((bench-y)*1.36)*Math.exp(-((bench-y)**2)/5),0);
  const toe=smooth((1-r)*7);
  return Math.max(0,(bench+shelf+.19*noise(x*.65,z*.65)+.1*Math.sin(z+.18*x))*toe);
}
const hills=[[-19,-5,24.4,20,20.4],[18,-7,23,18.7,18.2],[0,23,24,15.6,15.6]];
  const activeCell=(x,z)=>hill(x,z,...hills[2])>=15.5*.65&&hill(x,z,...hills[2])>=Math.max(hill(x,z,...hills[0]),hill(x,z,...hills[1]));
  function height(x,z){const h=Math.max(...hills.map(a=>hill(x,z,...a)));return -.135+(h*(1-.52*Math.exp(-x*x/14)*smooth((10-z)/10))+.42)*smooth((z+20.3)*1.45)*smooth((38-z)*1.8)*smooth((44-Math.abs(x))*1.8)+noise(x,z)*.095*Math.min(h,1);}
  // Seeded, tileable multi-frequency albedo and microrelief for aerial and detail scales.
let seed=439511;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function field(size,n){
 const keys=Float32Array.from({length:n*n},()=>random()-.5),out=new Float32Array(size*size);
 for(let y=0;y<size;y++){const t=y*n/size,j=t|0,v=smooth(t-j),a=j*n,b=(j+1)%n*n;
 for(let x=0;x<size;x++){const u=x*n/size,i=u|0,k=(i+1)%n,f=smooth(u-i);
 out[y*size+x]=lerp(lerp(keys[a+i],keys[a+k],f),lerp(keys[b+i],keys[b+k],f),v);}}
 return out;
}
function detailMap(type,size){
 const pixels=new Uint8Array(size*size*4),layers=[4,13,36,96,230].map(n=>field(size,n));
 for(let i=0;i<size*size;i++){
 const x=i%size/size,y=(i/size|0)/size,[a,b,c,d,e]=layers.map(l=>l[i]),grain=random()-.5;
 const patch=a*.51+b*.39+c*.31+d*.18,wear=patch*75+e*18+grain*42;
 let rgb;
 if(type==='turf'){
   const dry=smooth(.42+patch*2),mow=4*Math.sin((y*55+x*13+c*.17)*Math.PI*2);
   rgb=[90+dry*52,119+dry*23,70+dry*10].map(n=>n+wear+mow);
 }else if(type==='road'){
   const u=Math.abs(x-.5),rut=Math.exp(-((u-.244+.016*b)**2)*450),shoulder=smooth((u-.36)*8);
   rgb=[163,154,133].map(n=>n+wear*.7+grain*33-21*rut-shoulder*38+5*Math.sin(x*235));
 }else if(type==='water'){
   const ripple=10*Math.sin(y*520+d*2+a*3)+8*e+4*grain;
   rgb=[51,91,88].map(n=>n+patch*43+ripple);
 }else{
   const lane=Math.abs(((x+y*.16)*4)%1-.5),track=lane<.08?23:0;
   rgb=[131,111,89].map(n=>n+wear+grain*56-track);
 }
 for(let j=0;j<3;j++)pixels[i*4+j]=clamp(rgb[j],0,255);pixels[i*4+3]=255;
 }
 const map=new THREE.DataTexture(pixels,size,size);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
 map.anisotropy=8;map.generateMipmaps=true;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;map.needsUpdate=true;return map;
}
const turf=detailMap('turf',1024);turf.repeat.set(2.4,2.1);
const turfMat=mat(0xffffff,{map:turf,bumpMap:turf,bumpScale:.095,vertexColors:true,transparent:true});
  const geo=new THREE.PlaneGeometry(88,76,192,164);geo.rotateX(-Math.PI/2);const pos=geo.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,height(x,z));const y=pos.getY(i),n=.83+noise(x*.41,z*.41)*.12+.055*noise(x,z);
 const c=new THREE.Color().setRGB(n*.94,n,n*.89);
 const track=Math.min(Math.abs(y-5.1),Math.abs(y-10.4));
 c.lerp(new THREE.Color(0xb7a377),.7*(1-smooth(track/.35)));
 c.multiplyScalar(.82+.18*smooth(y/3));if(activeCell(x,z))c.lerp(new THREE.Color(0x8c7962),.9);colors.push(c.r,c.g,c.b);}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();mesh(terrain,geo,turfMat);
  // The upper 35% of the broad working cell exposes compacted waste and daily cover.
  const wasteColors=['#bfb599','#303638','#ded7c5','#8d704e','#617c7c','#4c5151','#a28b75'];
const wasteTex=detailMap('soil',512);wasteTex.repeat.set(3.8,3.2); 
  const wasteVertices=[],wasteUV=[],idx=geo.index.array;
  for(let i=0;i<idx.length;i+=3){const ids=[idx[i],idx[i+1],idx[i+2]],x=ids.reduce((s,j)=>s+pos.getX(j),0)/3,z=ids.reduce((s,j)=>s+pos.getZ(j),0)/3;if(!activeCell(x,z))continue;for(const j of ids){wasteVertices.push(pos.getX(j),pos.getY(j)+.06,pos.getZ(j));wasteUV.push((pos.getX(j)+44)/88,(pos.getZ(j)+38)/76);}}
  const wasteGeo=new THREE.BufferGeometry();wasteGeo.setAttribute('position',new THREE.Float32BufferAttribute(wasteVertices,3));wasteGeo.setAttribute('uv',new THREE.Float32BufferAttribute(wasteUV,2));wasteGeo.computeVertexNormals();const waste=mesh(terrain,wasteGeo,mat(0xffffff,{map:wasteTex,bumpMap:wasteTex,bumpScale:.38,transparent:true}));waste.name='active-waste-area';
  const debris=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),mat(0xffffff,{roughness:1,transparent:true}),420),dummy=new THREE.Object3D();debris.name='compacted-waste';let di=0;
  for(let i=0;di<420&&i<12000;i++){const x=-19+rand(i+138)*38,z=12+rand(i+156)*23;if(!activeCell(x,z)||Math.hypot(x-1,z-22)<3)continue;dummy.position.set(x,height(x,z)+.13,z);dummy.scale.set(.12+rand(i+6)*.5,.05+rand(i+18)*.18,.1+rand(i+25)*.3);dummy.rotation.set(rand(i)*2,rand(i+5)*6,rand(i+9));dummy.updateMatrix();debris.setMatrixAt(di,dummy.matrix);debris.setColorAt(di,new THREE.Color(wasteColors[i%7]));di++;}debris.count=di;debris.receiveShadow=true;terrain.add(debris);
  // Crumpled material, scrap and pale cover mixed along the working face.
const scraps=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat(0xffffff,{transparent:true}),1750);
let si=0;
for(let i=0;i<6500&&si<1750;i++){
 const x=random()*29-14,z=random()*17+14;
 if(!activeCell(x,z)||Math.hypot(x-1,z-22)<2.8)continue;
 const r=.1+random()**3*.55;
 dummy.position.set(x,height(x,z)+.095,z);dummy.scale.set(r,.035+random()*.085,r*(.18+random()*.52));dummy.rotation.set(random()-.5,random()*6,random()-.5);dummy.updateMatrix();
 scraps.setMatrixAt(si,dummy.matrix);scraps.setColorAt(si++,new THREE.Color(i%55===0?0x548ca7:i%43===0?0xb3653f:wasteColors[i%7]));
}
scraps.count=si;scraps.receiveShadow=true;terrain.add(scraps);
  // Elevation bands and contours are derived from the actual three-hill surface.
  const topography=new THREE.Group();topography.name='topography';model.add(topography);
  const topoGeo=geo.clone(),topoColors=[],palette=[0x22675e,0x75a875,0xc4c77c,0xcf914f,0xead9bd].map(c=>new THREE.Color(c));
  for(let i=0;i<pos.count;i++){const t=clamp(pos.getY(i)/21,0,1)*4,j=Math.min(3,Math.floor(t)),c=palette[j].clone().lerp(palette[j+1],t-j);topoColors.push(c.r,c.g,c.b);}
  topoGeo.setAttribute('color',new THREE.Float32BufferAttribute(topoColors,3));
  const topoMat=mat(0xffffff,{vertexColors:true,transparent:true,roughness:1}),topoMesh=mesh(topography,topoGeo,topoMat,0,.08,0);
  const contourVertices=[],cols=193,rows=165;
  for(let level=2;level<=20;level+=2)for(let row=0;row<rows-2;row+=2)for(let col=0;col<cols-2;col+=2){
    const ids=[row*cols+col,row*cols+col+2,(row+2)*cols+col+2,(row+2)*cols+col],hits=[];
    for(let k=0;k<4;k++){const a=ids[k],b=ids[(k+1)%4],ya=pos.getY(a),yb=pos.getY(b);if((ya<level)!==(yb<level)){const t=(level-ya)/(yb-ya);hits.push([lerp(pos.getX(a),pos.getX(b),t),level+.17,lerp(pos.getZ(a),pos.getZ(b),t)]);}}
    for(let k=1;k<hits.length;k+=2)contourVertices.push(...hits[k-1],...hits[k]);
  }
  const contourGeo=new THREE.BufferGeometry();contourGeo.setAttribute('position',new THREE.Float32BufferAttribute(contourVertices,3));const contourMat=new THREE.LineBasicMaterial({color:0xfff8df,transparent:true,opacity:.65});const contours=new THREE.LineSegments(contourGeo,contourMat);contours.name='elevation-contours';topography.add(contours);
  // The site blends into undulating open land and wooded windbreaks.
const edgeDistance=(x,z)=>Math.hypot(Math.max(Math.abs(x)-46,0),Math.max(Math.abs(z)-40,0));
const ground=(x,z)=>-.22+smooth(edgeDistance(x,z)/14)*(1.6+noise(x*.47,z*.47)*1.6+.36*noise(x,z));
const baseGeo=new THREE.PlaneGeometry(170,154,114,104);baseGeo.rotateX(-Math.PI/2);const bp=baseGeo.attributes.position,landColors=[];
for(let i=0;i<bp.count;i++){
 const x=bp.getX(i),z=bp.getZ(i),r=edgeDistance(x,z)+noise(x*.6,z*.6)*2.4;
 bp.setY(i,ground(x,z));const shade=.93-.48*smooth(r/14)+noise(x*.7,z*.7)*.12;
 landColors.push(shade*.85,shade,shade*.96,1-smooth((r-6)/23));
}
baseGeo.setAttribute('color',new THREE.Float32BufferAttribute(landColors,4));baseGeo.computeVertexNormals();
const baseMap=turf.clone();baseMap.repeat.set(4.4,4);
const landscape=mesh(fixed,baseGeo,mat(0xc9d2b8,{vertexColors:true,transparent:true,map:baseMap,alphaTest:.005}));landscape.castShadow=false;landscape.renderOrder=-4;
const grit=detailMap('road',512);
function trackway(group,coords,width,elevation,closed=false){
 const curve=new THREE.CatmullRomCurve3(coords.map(v),closed),len=curve.getLength(),n=Math.ceil(len*2.8),verts=[],uv=[],indices=[],cols=9;
 for(let i=0;i<=n;i++){
 const p=curve.getPointAt(i/n),dir=curve.getTangentAt(i/n);
 for(let k=0;k<cols;k++){
 const u=k/(cols-1),offset=(u-.5)*(width+.18*noise(p.x,p.z));
 const x=p.x+dir.z*offset,z=p.z-dir.x*offset;
 verts.push(x,elevation(x,z)+.055*(1-Math.abs(2*u-1)),z);uv.push(u,i*len/n/8);
 if(i&&k){const j=i*cols+k;indices.push(j-cols-1,j-cols,j,j-cols-1,j,j-1);}
 }}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
 const m=mesh(group,geo,mat(0xffffff,{map:grit,bumpMap:grit,bumpScale:.09,side:THREE.DoubleSide,transparent:true}));m.castShadow=false;return m;
}
trackway(fixed,[[-46,0,30],[-46,0,2],[-46,0,-17],[-42,0,-22],[-23,0,-22],[5,0,-22],[38,0,-22],[46,0,-17],[46,0,9],[46,0,34],[40,0,40],[15,0,40],[-19,0,40],[-40,0,40]],4.35,()=>.05,true);
const gravel=trackway(terrain,[[-32,0,40],[-26,0,37],[-20,0,32],[-16,0,26],[-12,0,21],[-7,0,19],[-1,0,21],[1,0,22]],3,(x,z)=>height(x,z)+.14);gravel.name='gravel-access-road';
  const equipment=new THREE.Group();equipment.name='surface-equipment';model.add(equipment);
  const yellow=mat(0xcaa23c,{roughness:.65}),tire=mat(0x252823),glass=mat(0x344e53,{metalness:.45,roughness:.25});
  const compactor=new THREE.Group();compactor.name='compactor';compactor.position.set(1,height(1,22)+.1,22);compactor.rotation.y=-.5;equipment.add(compactor);
  box(compactor,3.4,.7,5.4,0,1.3,0,yellow);box(compactor,2.4,1.7,2.3,0,2.4,-.25,yellow);box(compactor,2.05,1.25,1.95,0,2.63,-.22,glass);box(compactor,2.6,.18,2.5,0,3.4,-.25,yellow);box(compactor,2.7,1,1.9,0,1.8,1.65,yellow);
  for(const x of [-1.8,1.8])for(const z of [-1.85,1.85]){const wheel=cyl(compactor,1.05,1.15,x,1,z,metal);wheel.rotation.z=Math.PI/2;for(let k=0;k<10;k++){const a=k/10*Math.PI*2;const tooth=box(compactor,.9,.22,.28,x,1+Math.cos(a)*1.05,z+Math.sin(a)*1.05,dark);tooth.rotation.x=a;}}
  box(compactor,4.5,1.3,.35,0,1,-3.2,metal);pipe(compactor,[[-1.4,1.2,-1],[-1.4,.8,-3]],.13,yellow);pipe(compactor,[[1.4,1.2,-1],[1.4,.8,-3]],.13,yellow);cyl(compactor,.12,1.6,1,3,1.6,dark);
  const truck=new THREE.Group();truck.name='road-truck';truck.position.set(28,.1,40);truck.rotation.y=Math.PI/2;equipment.add(truck);
  box(truck,2.8,.5,6.8,0,1.2,0,dark);box(truck,2.8,2,2.1,0,2.1,-2.4,mat(0xd9ddd2));box(truck,2.45,.9,.12,0,2.5,-3.48,glass);box(truck,2.9,1.7,4.6,0,2.1,1.1,mat(0x567166));box(truck,2.6,.1,4.2,0,3,1.1,mat(0x6f6855));
  for(const x of [-1.5,1.5])for(const z of [-2.35,1.4,2.5]){const wheel=cyl(truck,.65,.45,x,.75,z,tire);wheel.rotation.z=Math.PI/2;}
  for(const side of [-1,1]){
 box(truck,.05,.95,1.65,side*1.41,2.52,-2.45,glass);
 box(truck,.2,.24,1.04,side*1.45,1.36,-2.38,metal);
 for(let k=0;k<6;k++)box(truck,.14,1.64,.09,side*1.49,2.1,-1+k*.76,metal);
 box(compactor,.08,1.18,1.8,side*1.21,2.55,-.25,glass);
 box(compactor,.1,1.3,.09,side*1.25,2.55,-.24,yellow);
}
box(compactor,2.15,1.13,.07,0,2.58,-1.42,glass);
box(compactor,2.15,1.13,.07,0,2.58,.92,glass);
for(let i=0;i<7;i++)box(compactor,.14,.73,.13,-.9+.3*i,1.91,2.6,dark);
cyl(compactor,.15,.26,.8,3.62,-.65,mat(0xffa731));
const birds=[];const birdMat=mat(0xc8c9b9,{side:THREE.DoubleSide});
  for(let i=0;i<3;i++){const bird=new THREE.Group();bird.name='bird-'+i;const body=mesh(bird,new THREE.SphereGeometry(.22,8,6),birdMat);body.scale.set(.65,.75,2.3);const wings=[];for(const side of [-1,1]){const wing=new THREE.Group();const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,side*1.7,0,.4,side*.35,0,-.65],3));wg.computeVertexNormals();mesh(wing,wg,birdMat);bird.add(wing);wings.push({wing,side});}model.add(bird);birds.push({bird,wings});}
  // Layered tree crowns and uneven understory, batched into three draws.
const vegetation=new THREE.Group();vegetation.name='natural-vegetation';fixed.add(vegetation);
function instances(group,geo,count,name,opts={}){
 const m=new THREE.InstancedMesh(geo,mat(0xffffff,opts),count);m.name=name;m.count=0;m.castShadow=m.receiveShadow=true;group.add(m);return m;
}
function addInstance(batch,x,y,z,sx,sy,sz,color,tilt=0,yaw=random()*6.28){
 dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(tilt,yaw,0);dummy.updateMatrix();batch.setMatrixAt(batch.count,dummy.matrix);batch.setColorAt(batch.count++,new THREE.Color(color));
}
const crowns=instances(vegetation,new THREE.IcosahedronGeometry(1,0),16000,'crowns');
const pine=instances(vegetation,new THREE.ConeGeometry(1,1,10),3600,'evergreens');
const stems=instances(vegetation,new THREE.CylinderGeometry(.55,1,1,6),1400,'trunks');
for(let i=0;i<2900;i++){
 const x=random()*136-68,z=random()*122-61,r=edgeDistance(x,z);
 if(r<3.2||r>19+noise(x*.35,z*.35)*4||noise(x*.6,z*.6)+random()<.06||z<-21&&z>-45&&Math.abs(x)<45)continue;
 const y=ground(x,z),h=(1.4+random()**1.4*6.9)*(z>39?.53:1)*(1-smooth((r-12)/12)*.86);
 addInstance(stems,x,y+h*.28,z,.033*h,h*.65,.033*h,0x514737);
 const hue=.205+.127*random(),light=.205+.17*random();
 if(i%3===1){for(let k=0;k<5;k++)addInstance(pine,x,y+h*(.32+k*.13),z,h*(.28-.038*k),h*.42,h*(.28-.038*k),new THREE.Color().setHSL(hue+.035,.31,light*(.6+.1*k),THREE.SRGBColorSpace),.05);}
 else for(let k=0;k<14;k++){
 const a=k*2.4,d=random()*.26*h,b=.16+random()*.14;
 addInstance(crowns,x+d*Math.sin(a),y+h*(.5+random()*.36)-d*.45,z+d*Math.cos(a),h*b,h*b*1.12,h*b,new THREE.Color().setHSL(hue,.34,light*(.77+random()*.45),THREE.SRGBColorSpace),random());}
}
const blades=[];
for(let j=0;j<7;j++){const a=j*2.4,x=Math.sin(a)*.17,z=Math.cos(a)*.17;blades.push(x-.034,0,z,x+.034,0,z,x*1.65,.35+random()*.65,z*1.65);}
const grassGeo=new THREE.BufferGeometry();grassGeo.setAttribute('position',new THREE.Float32BufferAttribute(blades,3));grassGeo.computeVertexNormals();
const grass=instances(terrain,grassGeo,14000,'meadow-grass',{side:THREE.DoubleSide,transparent:true});grass.castShadow=false;
for(let i=0;i<8300;i++){
 const x=random()*87-43.5,z=random()*54-17;
 if(activeCell(x,z)||noise(x*.72,z*.72)+random()<.1||z>17&&x<1&&Math.abs(x+z-13)<6)continue;
 const h=.18+random()*.41;
 addInstance(grass,x,height(x,z)-.04,z,h*1.55,h,h*1.55,new THREE.Color().setHSL(.19+random()*.07,.31,.32+random()*.20,THREE.SRGBColorSpace));
}

  const wellCoords=[[-31,-2],[-25,-10],[-21,10],[-15,1],[-10,-9],[-7,9],[-30,11],[4,1],[10,-9],[14,9],[21,-1],[24,-10],[30,6],[8,13]],heads=[];
  const fittings=instances(gas,new THREE.CylinderGeometry(1,1,16),500,'joint-collars');
const handles=instances(gas,new THREE.BoxGeometry(1,1,1),250,'valve-handles');
wellCoords.forEach(([x,z],i)=>{
 const h=height(x,z);
 const shaft=cyl(gas,.235,h+1.48,x,(h+1.48)/2,z,gasMat);shaft.name='shaft-'+i;
 for(const [y,r,t,c] of [[.12,.64,.18,0x777974],[.3,.46,.17,0x263c3d],[.78,.34,.13,0x98a6a4],[1.47,.37,.13,0x8b9797],[1.61,.33,.13,0xe3ac45],[1.81,.075,.3,0x394947]]){
 addInstance(fittings,x,h+y,z,r,t,r,c);}
 addInstance(handles,x+.17,h+2,z,1.13,.095,.17,0xf6af31,0,.2);
 for(let k=0;k<6;k++)addInstance(fittings,x+.31*Math.cos(k*1.047),h+1.56,z+.31*Math.sin(k*1.047),.044,.09,.044,0xd5d7cb);
 const head=cyl(gas,.17,.12,x,h+2,z,metal);head.userData.well=i;heads.push(head);
 const pts=[[x,h+1.1,z],[x,h+1.1,z-.43],[x,h+.9,z-.65],[x,Math.max(.7,h-.38),z-.7]];
 for(let k=1;k<=40;k++){
 const zz=z-.7+(-17-z+.7)*k/40;
 pts.push([x,lerp(Math.max(.7,h-.38),.72,k/40),zz]);}
 pipe(gas,pts,.17,gasMat);
 for(let k=3;k<40;k+=8){
 const [xx,y,zz]=pts[k],next=pts[k+1];
 addInstance(fittings,xx,y,zz,.218,.21,.218,0x9ca9a3,Math.atan2(next[2]-zz,next[1]-y),0);}
});

  const header=[];for(let x=-36;x<=31;x++)header.push([x,.72,-17]);pipe(gas,header,.28,gasMat);
  // Rear-left plant stays anchored while the collection network is revealed.
  const plant=new THREE.Group();plant.name='energy-plant';plant.position.set(-29,0,-33);fixed.add(plant);
  box(plant,21,.22,14,0,.1,0,concrete);box(plant,15,4.4,8,0,2.4,0,mat(0xb5b6a6));box(plant,15.7,.25,8.7,0,4.72,0,mat(0x535f57));
  for(let i=0;i<8;i++)box(plant,.55,2.6,.14,-6.2+i*1.75,2.4,4.05,dark);
  for(let i=0;i<16;i++)box(plant,.05,3.9,.05,-7.2+i*.95,2.3,4.14,metal);
  for(let i=0;i<6;i++)box(plant,2.1,.13,7.9,-6.4+i*2.55,4.89,0,mat(0x768688));
for(let i=0;i<4;i++)box(plant,1.14,.15,2.4,-5+i*3,1.1,5.83,metal);
const turbines=[];
  for(let i=0;i<3;i++){const x=-5+i*5;box(plant,3.5,.8,3.7,x,5.2,0,metal);cyl(plant,1.36,.18,x,5.7,0,dark);const rotor=new THREE.Group();rotor.name='turbine-'+i;rotor.position.set(x,5.85,0);plant.add(rotor);for(let j=0;j<5;j++){const blade=box(rotor,1,.08,.29,.65,0,0,metal);blade.position.set(Math.cos(j*Math.PI*.4)*.65,0,Math.sin(j*Math.PI*.4)*.65);blade.rotation.y=-j*Math.PI*.4+.25;}cyl(rotor,.22,.2,0,0,0,metal);turbines.push(rotor);cyl(plant,.2,3,x,6.1,-3,metal);}
  box(plant,3,2.1,3,10,1.3,0,mat(0x738777));
  const flare=new THREE.Group();flare.name='flare';flare.position.set(-42,0,-27);fixed.add(flare);
  box(flare,5,.3,5,0,.15,0,concrete);cyl(flare,1.06,8,0,4.45,0,metal,.86);cyl(flare,1.16,.3,0,8.5,0,dark);
  for(let y=1;y<8;y+=.5)box(flare,.65,.06,.1,0,y,1.08,metal);pipe(flare,[[-.38,.6,1.12],[-.38,8.3,1.12]],.05,metal);pipe(flare,[[.38,.6,1.12],[.38,8.3,1.12]],.05,metal);
  const burnMat=new THREE.MeshBasicMaterial({color:0xffb650});cyl(flare,.7,.12,0,8.69,0,burnMat);
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;const gx=glowCanvas.getContext('2d'),gg=gx.createRadialGradient(64,64,0,64,64,64);gg.addColorStop(0,'#fff4bddd');gg.addColorStop(.3,'#ffb44580');gg.addColorStop(1,'#ff781000');gx.fillStyle=gg;gx.fillRect(0,0,128,128);
  const flareGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(glowCanvas),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.8}));flareGlow.position.set(0,8.9,0);flareGlow.scale.set(5,6,1);flare.add(flareGlow);
  const flareLight=new THREE.PointLight(0xffa340,7,9,2);flareLight.position.set(0,9,0);flare.add(flareLight);
  box(fixed,5,.8,3,-35,1,-23,metal);for(let i=0;i<2;i++)cyl(fixed,.65,2,-36+i*2,1.7,-23,metal);
  pipe(fixed,[[-36,1,-23],[-42,1,-23],[-42,1,-27]],.25,gasMat);pipe(fixed,[[-36,1,-23],[-29,1,-23],[-29,1,-29]],.25,gasMat);
  // Leachate laterals drain northwards, above the liner, to the rear-right sump.
  const slope=z=>.1+(z+18)*.016,collectorY=slope(-18),laterals=[];
  for(let x=-30;x<=26;x+=8){const pts=[[x,slope(25),25],[x,slope(-18),-18]];pipe(water,pts,.29,pipeShell);laterals.push(pts);for(let z=-16;z<24;z+=3)for(const dx of [-.27,.27])mesh(water,new THREE.SphereGeometry(.055,5,4),dark,x+dx,slope(z),z);}
  const collars=instances(water,new THREE.CylinderGeometry(1,1,16),200,'drain-couplings');
 for(const [[x]] of laterals){
 for(let z=-15;z<25;z+=7)addInstance(collars,x,slope(z),z,.365,.28,.365,0x547578,Math.PI/2,0);
 addInstance(collars,x,collectorY,-18,.5,.24,.5,0x477479,Math.PI/2,0);}
 const collector=[[-30,collectorY,-18],[34,collectorY,-18]];pipe(water,collector,.43,pipeShell);
  const liner=box(water,67,.08,46,0,-.4,3,mat(0x31535a,{transparent:true,opacity:.16,depthWrite:false}));liner.castShadow=false;
  const pump=new THREE.Group();pump.name='pump-station';pump.position.set(34,0,-24);fixed.add(pump);
  box(pump,7,.2,6,0,.1,0,concrete);box(pump,4,2.8,3.7,0,1.65,0,mat(0xb0b3a0));box(pump,4.4,.23,4.1,0,3.2,0,dark);box(pump,.9,1.9,.12,.6,1.3,1.92,metal);cyl(pump,.8,1.9,-2.3,.6,0,concrete);
  for(let i=0;i<4;i++)box(pump,1.45,.09,.12,-.93,1.6+.18*i,1.92,dark);
for(let i=0;i<3;i++)cyl(pump,.13,.98,-1.6+i*.43,3.58,-1,metal);
const pond=new THREE.Group();pond.name='leachate-pond';pond.position.set(32,0,-36);fixed.add(pond);
  box(pond,23,.3,13,0,-.05,0,mat(0x8a8d70));const outer=[[-11.5,1,-6.5],[11.5,1,-6.5],[11.5,1,6.5],[-11.5,1,6.5]],inner=[[-9,.25,-4.2],[9,.25,-4.2],[9,.25,4.2],[-9,.25,4.2]],bv=[];
  for(let i=0;i<4;i++){const j=(i+1)%4;bv.push(...outer[i],...inner[i],...outer[j],...outer[j],...inner[i],...inner[j]);}const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bv,3));bg.computeVertexNormals();mesh(pond,bg,mat(0x252f2c,{side:THREE.DoubleSide}));
  const lake=detailMap('water',256);
 const pondSurface=box(pond,18,.07,8.4,0,.31,0,mat(0xe5f6ff,{map:lake,bumpMap:lake,bumpScale:.05,metalness:.12,roughness:.32}));
 for(const dx of [-1,1]){box(pond,.26,.92,13,dx*11.4,.49,0,concrete);box(pond,23,.92,.26,0,.49,dx*6.38,concrete);}
 const rippleGeo=new THREE.RingGeometry(.92,1,48);rippleGeo.rotateX(-Math.PI/2);
 for(let j=0;j<3;j++){const ring=mesh(pond,rippleGeo,mat(0x99c6c0,{transparent:true,opacity:.4}),4,.36,2);ring.scale.setScalar(.36+j*.35);ring.castShadow=false;}
  for(let x=-12;x<=12;x+=3)cyl(pond,.045,1.4,x,.8,-7,metal);pipe(pond,[[-12,1.45,-7],[12,1.45,-7]],.035,metal);
  const forceMain=[[34,1,-24],[39,1,-24],[39,.7,-29],[36,.7,-29],[36,.7,-33],[36,.4,-34]];pipe(fixed,forceMain,.36,pipeShell);
  // Buried power distribution: plant switchgear, flare controls and perimeter lighting.
  const utilities=new THREE.Group();utilities.name='electrical-utilities';model.add(utilities);
  const wireMat=new THREE.MeshBasicMaterial({color:0xe7b65b,transparent:true,opacity:.9,depthTest:false,depthWrite:false});
  function cable(points){const line=pipe(utilities,points,.16,wireMat);line.renderOrder=12;line.castShadow=false;return line;}
  const switchgear=box(fixed,3.6,2.2,2.5,-18,1,-27,mat(0x6c8076));switchgear.name='electrical-switchgear';
  cable([[-18,1,-27],[-18,-.65,-27],[-29,-.65,-27],[-29,-.65,-33],[-29,.7,-33]]);
  cable([[-29,-.65,-27],[-42,-.65,-27],[-42,.5,-27]]);
  const controlMat=new THREE.MeshBasicMaterial({color:0x62c9c1,transparent:true,opacity:.9,depthTest:false,depthWrite:false});
  // Independent plant feeders, generator branches, control loops and flare instruments.
  for(let i=0;i<3;i++){const z=-29.5-i*.7,x=-34+i*5;cable([[-18,-.65,-27-i*.3],[-20,-.65,-27-i*.3],[-20,-.65,z],[x,-.65,z],[x,-.65,-35.5]]);for(const dz of [-35.5,-31.5])cable([[x,-.65,z],[x,-.65,dz],[x-1.5,-.65,dz]]);}
  cable([[-20,-.65,-28],[-39,-.65,-28],[-39,-.65,-31],[-45,-.65,-31],[-45,-.65,-24],[-39,-.65,-24],[-39,-.65,-28]]);
  for(const [x,z] of [[-43,-29],[-41,-29],[-43,-25],[-41,-25],[-35,-33],[-30,-33],[-25,-33],[-18,-27]]){const junction=box(utilities,1.1,.45,1.1,x,-.5,z,wireMat);junction.castShadow=false;junction.renderOrder=13;cable([[x,-.65,z],[x,-.65,z<-28?-30:-27]]);}
  for(const points of [[[-17,-.45,-26],[-17,-.45,-37],[-36,-.45,-37],[-36,-.45,-32]],[[-36,-.45,-37],[-44,-.45,-37],[-44,-.45,-30],[-42,-.45,-30],[-42,-.45,-27]],[[-17,-.45,-26],[34,-.45,-26],[34,-.45,-24]]]){const line=pipe(utilities,points,.11,controlMat);line.castShadow=false;line.renderOrder=14;}
  const utilityBase=box(utilities,100,.1,87,0,-1.1,0,mat(0x142b28,{transparent:true,opacity:.8}));utilityBase.castShadow=false;
  const grid=new THREE.GridHelper(100,20,0x34534b,0x203e36);grid.position.y=-1;grid.material.transparent=true;grid.material.opacity=.45;utilities.add(grid);
  cable([[-18,-.65,-27],[-18,-.65,-20],[-43,-.65,-20],[-43,-.65,36],[43,-.65,36],[43,-.65,-20],[-18,-.65,-20]]);
  const poles=[[-43,-20],[-43,6],[-43,31],[-12,36],[20,36],[43,31],[43,6],[43,-20]],lampGlows=[];
  for(const [i,[x,z]] of poles.entries()){const pole=new THREE.Group();pole.name='light-pole-'+(i+1);pole.position.set(x,0,z);fixed.add(pole);cyl(pole,.13,7,0,3.5,0,metal);box(pole,1.6,.14,.2,.6,6.95,0,metal);box(pole,.9,.13,.55,1.1,6.82,0,new THREE.MeshBasicMaterial({color:0xffedba}));const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:flareGlow.material.map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.55}));halo.position.set(1.1,6.8,0);halo.scale.set(2.2,2.2,1);pole.add(halo);lampGlows.push(halo);cable([[x,-.65,z],[x,0,z]]);
    if(i===1||i===4||i===6){const light=new THREE.PointLight(0xffe8b1,5,12,2);light.position.set(x+1.1,6.7,z);fixed.add(light);}
  }
  const legend=document.createElement('div');legend.className='topography-legend';legend.innerHTML='<span>RELATIVE ELEVATION</span><i></i><div><span>Low</span><span>High</span></div>';container.append(legend);
  let gasLink,waterLink,waterConnection=[];
  function connect(gasLift,waterLift){if(gasLink){fixed.remove(gasLink,waterLink);gasLink.geometry.dispose();waterLink.geometry.dispose();}gasLink=pipe(fixed,[[-36,header[0][1]+gasLift,-17],[-36,1,-20],[-36,1,-23]],.28,gasMat);waterConnection=[[34,collectorY+waterLift,-18],[34,collectorY,-20],[34,1,-22.1],[34,1,-24]];waterLink=pipe(fixed,waterConnection,.4,pipeShell);}
  // Moving luminous slugs illustrate direction, not measured flow or live telemetry.
  const flow=new THREE.Group();flow.name='flow';model.add(flow);const flowParticles=[];
  function addFlow(route,space,count){for(let i=0;i<count;i++){const particle=mesh(flow,new THREE.SphereGeometry(1,8,6),glowMat);particle.scale.set(.19,.19,.8);particle.castShadow=false;particle.renderOrder=8;particle.userData={route,space,phase:i/count};flowParticles.push(particle);}}
  laterals.forEach(p=>addFlow(path(p),'lift',7));addFlow(path(collector),'lift',10);addFlow(null,'connection',5);addFlow(path(forceMain),'fixed',6);
  const markerButtons=heads.map((head,i)=>{const id='GW-'+String(i+1).padStart(2,'0'),el=document.createElement('button');el.className='well-marker';el.innerHTML=`<span class="well-dot"></span><span class="well-label">${id}</span>`;el.setAttribute('aria-label','View files for gas well '+id);el.dataset.asset=id;el.addEventListener('click',()=>onAsset(id));container.append(el);return {head,el,id};});
  const stationMarker=document.createElement('button');stationMarker.className='facility-marker';stationMarker.textContent='Pump station';stationMarker.setAttribute('aria-label','View pump station files');stationMarker.addEventListener('click',()=>onAsset('PS-01'));container.append(stationMarker);
  const pondMarker=document.createElement('button');pondMarker.className='facility-marker pond-marker';pondMarker.setAttribute('aria-label','View leachate pond files');pondMarker.textContent='Leachate pond';pondMarker.addEventListener('click',()=>onAsset('LP-01'));container.append(pondMarker);
  const compactorMarker=document.createElement('button');compactorMarker.className='facility-marker compactor-marker';compactorMarker.textContent='Compactor';compactorMarker.setAttribute('aria-label','View compactor equipment record');compactorMarker.addEventListener('click',()=>onAsset('CP-01'));container.append(compactorMarker);
  const utilityLegend=document.createElement('div');utilityLegend.className='utility-legend';utilityLegend.innerHTML='<span>UNDERGROUND SERVICES</span><div><i></i>Power distribution</div><div><i></i>Controls &amp; instrumentation</div>';container.append(utilityLegend);
  const surfaceMaterials=[];fixed.traverse(o=>{if(o.isMesh||o.isSprite){o.material=o.material.clone();surfaceMaterials.push({m:o.material,opacity:o.material.opacity});}});
  let lastUtility=-1;
  let progress=0,userYaw=0,manualLayer=null,lastGas=-1,lastWater=-1,lastSurface=-1,drag=null,visible=true,lastFrame=0,ambientSeconds=0;
  const keyframes=[
    [0,170,.16,.66,0,6,-1],[.12,138,.09,.61,0,8,6],
    [.22,82,-.16,.43,-16,20,0],[.29,65,-.06,.41,-13,21,-3],[.34,166,.08,.8,0,5,0],
    [.42,160,.02,1.25,0,5,0],[.5,162,.05,1.22,0,4,-2],
    [.61,130,.08,1.1,-12,0,-17],[.68,133,.1,1.14,-9,0,-15],
    [.74,170,.15,.72,0,6,-3],[.8,149,.03,.88,8,4,-2],
    [.86,94,-.16,.66,15,6,-8],[.93,100,-.10,.72,26,3,-25],
    [1,170,.1,.7,0,5,-3]
  ];
  function cameraPose(p){let i=0;while(i<keyframes.length-2&&p>keyframes[i+1][0])i++;const a=keyframes[i],b=keyframes[i+1],u=clamp((p-a[0])/(b[0]-a[0]),0,1),t=u*u*u*(u*(u*6-15)+10);return a.slice(1).map((n,j)=>lerp(n,b[j+1],t));}
  let renderStamp=-1;function draw(){const p=reduced?0:progress;
    const topoAmount=manualLayer?Number(manualLayer==='topography'):smooth((p-.34)/.06)*(1-smooth((p-.5)/.06));
    const utilityAmount=manualLayer?Number(manualLayer==='utilities'):smooth((p-.53)/.06)*(1-smooth((p-.71)/.06));
    const gasAmount=manualLayer?Number(manualLayer==='gas'):smooth((p-.12)/.06)*(1-smooth((p-.29)/.06));
    const waterAmount=manualLayer?Number(manualLayer==='water'):smooth((p-.77)/.06);
    const finalReveal=manualLayer?0:smooth((p-.95)/.05);
    const gasLift=gasAmount*10,waterLift=waterAmount*6*(1-finalReveal);gas.position.y=gasLift;water.position.y=waterLift;gas.visible=(waterAmount<.8||finalReveal>.8)&&topoAmount<.15&&utilityAmount<.15;water.visible=waterAmount>.01&&finalReveal<.98;flow.visible=waterAmount>.35&&finalReveal<.98;
    topography.visible=topoAmount>.01;topoMat.opacity=topoAmount;contourMat.opacity=topoAmount*.65;utilities.visible=utilityAmount>.01;wireMat.opacity=utilityAmount*.95;legend.hidden=topoAmount<.6;
    turfMat.opacity=1-Math.max(topoAmount,utilityAmount,gasAmount*.74,waterAmount*.95*(1-finalReveal));turfMat.depthWrite=turfMat.opacity>.9;
    fixed.visible=utilityAmount<.995;utilityLegend.hidden=utilityAmount<.65;controlMat.opacity=utilityAmount*.9;
    if(Math.abs(lastUtility-utilityAmount)>.001){for(const {m,opacity} of surfaceMaterials){m.transparent=m.vertexColors||utilityAmount>0||opacity<1;m.opacity=opacity*(1-utilityAmount);m.depthWrite=utilityAmount<.1;}lastUtility=utilityAmount;renderer.shadowMap.needsUpdate=true;}
    equipment.visible=Math.max(topoAmount,utilityAmount,gasAmount,waterAmount*(1-finalReveal))<.4;
    if(Math.abs(lastSurface-turfMat.opacity)>.001){renderer.shadowMap.needsUpdate=true;lastSurface=turfMat.opacity;grass.visible=turfMat.opacity>.78;terrain.traverse(o=>{if(o.isMesh){o.castShadow=turfMat.opacity>.9;if(o.material!==turfMat){o.material.opacity=turfMat.opacity;o.material.depthWrite=turfMat.depthWrite;}}});}
    if(Math.abs(lastGas-gasLift)>.001||Math.abs(lastWater-waterLift)>.001){connect(gasLift,waterLift);lastGas=gasLift;lastWater=waterLift;renderer.shadowMap.needsUpdate=true;}
    const storyP=manualLayer?({surface:0,gas:.25,topography:.43,utilities:.64,water:.88}[manualLayer]):p;
    const [distance,azimuth,elevation,tx,ty,tz]=cameraPose(reduced?0:storyP),mobile=container.clientWidth<720;
    // Aspect-aware fit protects the copy; only the landscape is cropped during close-ups.
    const fit=Math.max(1,(mobile?1.43:1.18)/camera.aspect),radius=distance*fit;
    const angle=azimuth+userYaw,target=new THREE.Vector3(tx,ty,tz);
    camera.position.set(tx+Math.sin(angle)*Math.cos(elevation)*radius,ty+Math.sin(elevation)*radius,tz+Math.cos(angle)*Math.cos(elevation)*radius);camera.lookAt(target);
    model.updateMatrixWorld(true);camera.updateMatrixWorld();
    const w=container.clientWidth,h=container.clientHeight,occupied=[];
    for(const [i,item] of markerButtons.entries()){const q=item.head.getWorldPosition(new THREE.Vector3()).project(camera),x=(q.x*.5+.5)*w,y=(-q.y*.5+.5)*h;
      item.el.style.left=x+'px';item.el.style.top=y+'px';item.el.hidden=gasAmount<.45||waterAmount>.1||q.z>1||x<18||x>w-18||y<24||y>h-24;
      const label=!item.el.hidden&&[0,3,9,13].includes(i)&&!occupied.some(a=>Math.abs(a.x-x)<100&&Math.abs(a.y-y)<36);item.el.classList.toggle('named',label);if(label)occupied.push({x,y});
    }
    function place(el,point,show){const q=v(point).project(camera),x=(q.x*.5+.5)*w,y=(-q.y*.5+.5)*h;el.style.left=clamp(x,55,w-55)+'px';el.style.top=y+'px';el.hidden=!show||q.z>1||y<15||y>h-15;}
    place(stationMarker,[34,4.2,-24],waterAmount>.5&&finalReveal<.8);place(pondMarker,[32,2.5,-39],waterAmount>.5&&finalReveal<.8);
    place(compactorMarker,[1,height(1,22)+4.2,22],equipment.visible);
    const t=reduced?0:ambientSeconds+progress*18;
    const connectionPath=path(waterConnection);
    for(const particle of flowParticles){const d=particle.userData,curve=d.space==='connection'?connectionPath:d.route,u=(t*.105+d.phase)%1,q=curve.getPoint(u);if(d.space==='lift')q.y+=waterLift;particle.position.copy(q);particle.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),curve.getTangent(u));}
    turbines.forEach((rotor,i)=>rotor.rotation.y=reduced?0:ambientSeconds*(2.8+i*.2)+progress*12);
    const pulse=reduced?1:1+.12*Math.sin(t*7)+.06*Math.sin(t*13);flareGlow.material.opacity=.7*pulse;flareGlow.scale.set(4.6*pulse,5.4*pulse,1);flareLight.intensity=7*pulse;
    birds.forEach(({bird,wings},i)=>{const a=(reduced?i:ambientSeconds*.27+i*2.1);bird.position.set(Math.cos(a)*(8+i),23+i*1.5+Math.sin(a*2),Math.sin(a)*(5+i*.6)+23);bird.rotation.y=-a;bird.rotation.z=Math.sin(a)*.14;wings.forEach(({wing,side})=>wing.rotation.z=reduced?side*.12:side*Math.sin(ambientSeconds*5.5+i)*.42);bird.visible=equipment.visible;bird.traverse(o=>o.castShadow=false);});
    renderer.render(scene,camera);renderStamp=performance.now();
  }
  function resize(){renderer.setSize(container.clientWidth,container.clientHeight,false);camera.aspect=container.clientWidth/container.clientHeight;camera.updateProjectionMatrix();draw();}
  new ResizeObserver(resize).observe(container);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:0}).observe(container);
  // Drag follows the hand; arrows turn the site in their indicated direction.
  renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:userYaw};});
  renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>5){renderer.domElement.setPointerCapture(e.pointerId);userYaw=drag.yaw-dx*.006;draw();}});
  renderer.domElement.addEventListener('pointerup',()=>{drag=null;});renderer.domElement.addEventListener('pointercancel',()=>{drag=null;});
  function animate(time){requestAnimationFrame(animate);if(time-lastFrame<30)return;const dt=Math.min((time-lastFrame)/1000,.08);lastFrame=time;if(!visible||document.hidden||reduced)return;ambientSeconds+=dt;if(Math.abs(time-renderStamp)>20)draw();}
  if(!reduced)requestAnimationFrame(animate);
  container.classList.add('ready');container.dataset.wellCount=String(heads.length);resize();
  return {setLayer(value){manualLayer=value;draw();},setChapter(){},setProgress(value){const next=clamp(value,0,1);if(next===progress&&manualLayer===null)return;progress=next;manualLayer=null;draw();},rotate(delta){userYaw-=delta;draw();}};
}
