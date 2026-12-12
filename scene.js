import * as THREE from './three.module.js';

// Spatial storytelling geometry. Asset files remain illustrative sample records.
export function createLandfill(container,onAsset){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  container.append(renderer.domElement);
  renderer.domElement.setAttribute('role','img');
  renderer.domElement.setAttribute('aria-label','Three landfill hills, topographic contours, underground electrical utilities, fourteen gas wells, and leachate collection. A compactor stands on the active front hill, with a gravel access road, a truck, lights, and flying birds.');
  const scene=new THREE.Scene(),model=new THREE.Group();scene.add(model);
  const camera=new THREE.PerspectiveCamera(35,1,.1,600);
  const fixed=new THREE.Group(),terrain=new THREE.Group(),gas=new THREE.Group(),water=new THREE.Group();
  fixed.name='fixed-infrastructure';terrain.name='terrain';gas.name='gas-wells';water.name='leachate';model.add(fixed,terrain,gas,water);
  scene.add(new THREE.HemisphereLight(0xcddedc,0x283027,1.15));
  const sun=new THREE.DirectionalLight(0xffe4bb,3.6);sun.position.set(-65,58,32);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:1,far:190});sun.shadow.bias=-.0004;sun.shadow.normalBias=.12;scene.add(sun);
  const rim=new THREE.DirectionalLight(0xa8c8c6,.8);rim.position.set(25,35,-50);scene.add(rim);
  const mat=(color,options={})=>new THREE.MeshStandardMaterial({color,roughness:.9,...options});
  const metal=mat(0x8a9892,{metalness:.7,roughness:.45}),dark=mat(0x283630),concrete=mat(0x8e9084),road=mat(0x77766a);
  const gasMat=mat(0x709e82,{metalness:.4,roughness:.56,emissive:0x163122,emissiveIntensity:.25});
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
  function hill(x,z,cx,cz,rx,rz,h){const dx=(x-cx+.13*(z-cz))/rx,dz=(z-cz)/rz,a=Math.atan2(dz,dx);const r=Math.hypot(dx,dz)*(1+.105*Math.sin(a*3+cx*.13)+.065*Math.cos(a*5+cz*.2));if(r>=1)return 0;const f=smooth((1-r)/(cz>15?.68:.88));return h*f+.42*Math.sin(f*18+a)*Math.sin(Math.PI*r)+noise(x*.7,z*.7)*.18*Math.sin(Math.PI*r);}
  const hills=[[-19,-5,23,20,20],[18,-7,22,18,17.8],[0,23,24,16,15.5]];
  const activeCell=(x,z)=>hill(x,z,...hills[2])>=15.5*.65&&hill(x,z,...hills[2])>=Math.max(hill(x,z,...hills[0]),hill(x,z,...hills[1]));
  function height(x,z){const h=Math.max(...hills.map(a=>hill(x,z,...a)));return .28+h+noise(x,z)*.24*Math.min(h,1);}
  // Multi-scale turf: broad dry patches, worn grass and fine grain also drive bump detail.
  const texCanvas=document.createElement('canvas');texCanvas.width=texCanvas.height=1024;const ctx=texCanvas.getContext('2d');
  ctx.fillStyle='#72785b';ctx.fillRect(0,0,1024,1024);
  for(let i=0;i<900;i++){const r=20+rand(i+4)*90;const x=rand(i+12)*1024,y=rand(i+20)*1024;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%3===0?'#b6a77935':'#354b3530');g.addColorStop(1,'#64725200');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
  for(let i=0;i<70000;i++){const r=rand(i+3);ctx.fillStyle=`rgba(${r>.5?'209,196,143':'30,47,29'},${.06+r*.19})`;ctx.fillRect(rand(i+7)*1024,rand(i+13)*1024,1+rand(i+22)*3,1+rand(i+31)*5);}
  const turf=new THREE.CanvasTexture(texCanvas);turf.wrapS=turf.wrapT=THREE.RepeatWrapping;turf.repeat.set(2.8,2.2);turf.colorSpace=THREE.SRGBColorSpace;turf.anisotropy=8;
  const turfMat=mat(0xc4c3a3,{map:turf,bumpMap:turf,bumpScale:.18,vertexColors:true,transparent:true});
  const geo=new THREE.PlaneGeometry(88,76,192,164);geo.rotateX(-Math.PI/2);const pos=geo.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,height(x,z));const n=.87+noise(x*.5,z*.5)*.085;const c=new THREE.Color().setRGB(n*.91,n,n*.76);if(activeCell(x,z))c.lerp(new THREE.Color(0x8c7962),.9);colors.push(c.r,c.g,c.b);}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();mesh(terrain,geo,turfMat);
  // The upper 35% of the broad working cell exposes compacted waste and daily cover.
  const wasteCanvas=document.createElement('canvas');wasteCanvas.width=wasteCanvas.height=512;const wc=wasteCanvas.getContext('2d');wc.fillStyle='#706253';wc.fillRect(0,0,512,512);
  const wasteColors=['#a9a18d','#3e403b','#c0b69e','#78684f','#6c7d79','#454e53','#9a8a73'];
  for(let i=0;i<13000;i++){wc.fillStyle=wasteColors[i%wasteColors.length];wc.fillRect(rand(i+91)*512,rand(i+47)*512,1+rand(i+19)*8,1+rand(i+33)*4);}
  const wasteTex=new THREE.CanvasTexture(wasteCanvas);wasteTex.colorSpace=THREE.SRGBColorSpace;wasteTex.wrapS=wasteTex.wrapT=THREE.RepeatWrapping;wasteTex.repeat.set(11,9);wasteTex.anisotropy=8;
  const wasteVertices=[],wasteUV=[],idx=geo.index.array;
  for(let i=0;i<idx.length;i+=3){const ids=[idx[i],idx[i+1],idx[i+2]],x=ids.reduce((s,j)=>s+pos.getX(j),0)/3,z=ids.reduce((s,j)=>s+pos.getZ(j),0)/3;if(!activeCell(x,z))continue;for(const j of ids){wasteVertices.push(pos.getX(j),pos.getY(j)+.06,pos.getZ(j));wasteUV.push((pos.getX(j)+44)/88,(pos.getZ(j)+38)/76);}}
  const wasteGeo=new THREE.BufferGeometry();wasteGeo.setAttribute('position',new THREE.Float32BufferAttribute(wasteVertices,3));wasteGeo.setAttribute('uv',new THREE.Float32BufferAttribute(wasteUV,2));wasteGeo.computeVertexNormals();const waste=mesh(terrain,wasteGeo,mat(0xd4c2a0,{map:wasteTex,bumpMap:wasteTex,bumpScale:.38,transparent:true}));waste.name='active-waste-area';
  const debris=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),mat(0xffffff,{roughness:1,transparent:true}),420),dummy=new THREE.Object3D();debris.name='compacted-waste';let di=0;
  for(let i=0;di<420&&i<12000;i++){const x=-19+rand(i+138)*38,z=12+rand(i+156)*23;if(!activeCell(x,z)||Math.hypot(x-1,z-22)<3)continue;dummy.position.set(x,height(x,z)+.13,z);dummy.scale.set(.12+rand(i+6)*.5,.05+rand(i+18)*.18,.1+rand(i+25)*.3);dummy.rotation.set(rand(i)*2,rand(i+5)*6,rand(i+9));dummy.updateMatrix();debris.setMatrixAt(di,dummy.matrix);debris.setColorAt(di,new THREE.Color(wasteColors[i%7]));di++;}debris.count=di;debris.receiveShadow=true;terrain.add(debris);
  for(const x of [-5,-3,4,6]){const pts=[];for(let z=17;z<30;z+=.35)if(activeCell(x,z))pts.push([x,height(x,z)+.12,z]);if(pts.length>1)pipe(terrain,pts,.1,mat(0x4c4339,{transparent:true}));}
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
  const baseGeo=new THREE.PlaneGeometry(103,91,112,100);baseGeo.rotateX(-Math.PI/2);const bp=baseGeo.attributes.position;
  for(let i=0;i<bp.count;i++){let x=bp.getX(i),z=bp.getZ(i);const ex=smooth((Math.abs(x)-43)/8),ez=smooth((Math.abs(z)-37)/8);x+=ex*noise(z*.8,2)*1.1;z+=ez*noise(x*.7,5);bp.setXYZ(i,x,-.2+noise(x,z)*.055,z);}baseGeo.computeVertexNormals();
  mesh(fixed,baseGeo,mat(0x9eaa86,{map:turf,bumpMap:turf,bumpScale:.1}));
  // Irregular earth edge, instead of a stack of rectangular model slabs.
  const edge=[];for(let i=0;i<=36;i++){const x=-51.5+i*103/36;edge.push([x,-.18,-45.5+noise(x*.7,5)]);}for(let i=1;i<=32;i++){const z=-45.5+i*91/32;edge.push([51.5+noise(z*.8,2)*1.1,-.18,z]);}for(let i=1;i<=36;i++){const x=51.5-i*103/36;edge.push([x,-.18,45.5+noise(x*.7,5)]);}for(let i=1;i<=32;i++){const z=45.5-i*91/32;edge.push([-51.5+noise(z*.8,2)*1.1,-.18,z]);}
  const side=[];for(let i=1;i<edge.length;i++){const a=edge[i-1],b=edge[i],aa=[a[0],-1.4,a[2]],bb=[b[0],-1.4,b[2]];side.push(...a,...aa,...b,...b,...aa,...bb);}const sideGeo=new THREE.BufferGeometry();sideGeo.setAttribute('position',new THREE.Float32BufferAttribute(side,3));sideGeo.computeVertexNormals();mesh(fixed,sideGeo,mat(0x514c39,{side:THREE.DoubleSide}));
  // Narrow access roads and benched maintenance tracks.
  box(fixed,93,.1,4,0,.03,-22,road);box(fixed,4,.1,66,-46,.03,8,road);box(fixed,4,.1,66,46,.03,8,road);box(fixed,93,.1,4,0,.03,40,road);
  for(const [cx,cz,rx,rz] of hills)for(const radius of [.61,.84]){const points=[];for(let i=0;i<=120;i++){const a=i/120*Math.PI*2,x=cx+Math.cos(a)*rx*radius*(1+.025*Math.sin(a*3)),z=cz+Math.sin(a)*rz*radius;points.push([x,height(x,z)+.025,z]);}pipe(terrain,points,.24,mat(0x99906d,{map:turf,transparent:true}));}
  // A gravel ramp follows the ground up to the active working face.
  const rampCurve=new THREE.CatmullRomCurve3([[-25,0,40],[-20,0,33],[-15,0,25],[-9,0,19],[-2,0,21],[1,0,22]].map(v)),rampVertices=[];
  for(let i=0;i<100;i++){const a=rampCurve.getPoint(i/100),b=rampCurve.getPoint((i+1)/100),t=b.clone().sub(a).normalize(),n=new THREE.Vector3(-t.z,0,t.x).multiplyScalar(1.3);const pts=[a.clone().add(n),a.clone().sub(n),b.clone().add(n),b.clone().sub(n)];pts.forEach(p=>p.y=height(p.x,p.z)+.1);rampVertices.push(...pts[0].toArray(),...pts[1].toArray(),...pts[2].toArray(),...pts[2].toArray(),...pts[1].toArray(),...pts[3].toArray());}
  const rampGeo=new THREE.BufferGeometry();rampGeo.setAttribute('position',new THREE.Float32BufferAttribute(rampVertices,3));rampGeo.computeVertexNormals();const gravel=mesh(terrain,rampGeo,mat(0xb7ac8c,{map:turf,bumpMap:turf,bumpScale:.15,side:THREE.DoubleSide,transparent:true}));gravel.name='gravel-access-road';
  const equipment=new THREE.Group();equipment.name='surface-equipment';model.add(equipment);
  const yellow=mat(0xcaa23c,{roughness:.65}),tire=mat(0x252823),glass=mat(0x344e53,{metalness:.45,roughness:.25});
  const compactor=new THREE.Group();compactor.name='compactor';compactor.position.set(1,height(1,22)+.1,22);compactor.rotation.y=-.5;equipment.add(compactor);
  box(compactor,3.4,.7,5.4,0,1.3,0,yellow);box(compactor,2.4,1.7,2.3,0,2.4,-.25,yellow);box(compactor,2.05,1.25,1.95,0,2.63,-.22,glass);box(compactor,2.6,.18,2.5,0,3.4,-.25,yellow);box(compactor,2.7,1,1.9,0,1.8,1.65,yellow);
  for(const x of [-1.8,1.8])for(const z of [-1.85,1.85]){const wheel=cyl(compactor,1.05,1.15,x,1,z,metal);wheel.rotation.z=Math.PI/2;for(let k=0;k<10;k++){const a=k/10*Math.PI*2;const tooth=box(compactor,.9,.22,.28,x,1+Math.cos(a)*1.05,z+Math.sin(a)*1.05,dark);tooth.rotation.x=a;}}
  box(compactor,4.5,1.3,.35,0,1,-3.2,metal);pipe(compactor,[[-1.4,1.2,-1],[-1.4,.8,-3]],.13,yellow);pipe(compactor,[[1.4,1.2,-1],[1.4,.8,-3]],.13,yellow);cyl(compactor,.12,1.6,1,3,1.6,dark);
  const truck=new THREE.Group();truck.name='road-truck';truck.position.set(28,.1,40);truck.rotation.y=Math.PI/2;equipment.add(truck);
  box(truck,2.8,.5,6.8,0,1.2,0,dark);box(truck,2.8,2,2.1,0,2.1,-2.4,mat(0xd9ddd2));box(truck,2.45,.9,.12,0,2.5,-3.48,glass);box(truck,2.9,1.7,4.6,0,2.1,1.1,mat(0x567166));box(truck,2.6,.1,4.2,0,3,1.1,mat(0x6f6855));
  for(const x of [-1.5,1.5])for(const z of [-2.35,1.4,2.5]){const wheel=cyl(truck,.65,.45,x,.75,z,tire);wheel.rotation.z=Math.PI/2;}
  const birds=[];const birdMat=mat(0xc8c9b9,{side:THREE.DoubleSide});
  for(let i=0;i<3;i++){const bird=new THREE.Group();bird.name='bird-'+i;const body=mesh(bird,new THREE.SphereGeometry(.22,8,6),birdMat);body.scale.set(.65,.75,2.3);const wings=[];for(const side of [-1,1]){const wing=new THREE.Group();const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,side*1.7,0,.4,side*.35,0,-.65],3));wg.computeVertexNormals();mesh(wing,wg,birdMat);bird.add(wing);wings.push({wing,side});}model.add(bird);birds.push({bird,wings});}
  // Irregular hedgerows with detailed broadleaf crowns, not evenly spaced toy trees.
  const leafMats=[mat(0x46563b),mat(0x556244),mat(0x354b38)],leafGeo=new THREE.IcosahedronGeometry(1,2);
  const vegetation=new THREE.Group();vegetation.name='natural-vegetation';fixed.add(vegetation);
  for(let i=0;i<56;i++){const side=i%3,cluster=Math.floor(i/7);const x=side===0?-49+rand(i+2)*2:side===1?49+rand(i+3):(-38+cluster*10+(rand(i+4)-.5)*11);const z=side===2?43+rand(i+5)*1.5:(-14+cluster*7+(rand(i+9)-.5)*10);const h=.7+rand(i+17)*3.8;cyl(vegetation,.09,h*.8,x,h*.4,z,mat(0x514737));for(let j=0;j<7;j++){const a=j*2.4,crown=mesh(vegetation,leafGeo,leafMats[(i+j)%3],x+Math.cos(a)*h*.23,h*.55+rand(i*5+j)*h*.45,z+Math.sin(a)*h*.23);crown.scale.set(h*(.18+rand(i+j)*.12),h*.25,h*.22);}}
  const grassGeo=new THREE.BufferGeometry();grassGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.22,0,0,0,.8,0,.22,0,0,0,0,-.2,0,.65,0,0,0,.2],3));grassGeo.computeVertexNormals();
  const grass=new THREE.InstancedMesh(grassGeo,mat(0x85916a,{side:THREE.DoubleSide}),1800);grass.name='meadow-grass';
  for(let i=0;i<1800;i++){const x=-50+rand(i+724)*100,z=-43+rand(i+348)*87;const onRoad=Math.abs(Math.abs(x)-46)<2.8||Math.abs(z-40)<2.6||Math.abs(z+22)<3;const allowed=!onRoad&&!activeCell(x,z)&&!(z<-20&&Math.abs(x)>15);dummy.position.set(x,height(x,z)+.05,z);dummy.scale.setScalar(allowed?.35+rand(i+8)*.8:0);dummy.rotation.set(0,rand(i+77)*6.28,0);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);}vegetation.add(grass);
  const wellCoords=[[-31,-2],[-25,-10],[-21,10],[-15,1],[-10,-9],[-7,9],[-30,11],[4,1],[10,-9],[14,9],[21,-1],[24,-10],[30,6],[8,13]],heads=[];
  wellCoords.forEach(([x,z],i)=>{const h=height(x,z);const shaft=cyl(gas,.22,h+1.1,x,(h+1.1)/2,z,gasMat);shaft.name='shaft-'+i;cyl(gas,.43,.2,x,h+.35,z,metal);box(gas,1.1,.2,.23,x,h+.9,z,gasMat);cyl(gas,.1,.45,x+.38,h+1.1,z,metal);const head=cyl(gas,.23,.32,x,h+1.2,z,metal);head.userData.well=i;heads.push(head);const pts=[[x,h+.87,z]];for(let k=1;k<=22;k++){const zz=z+(-17-z)*k/22;pts.push([x,height(x,zz)+.55,zz]);}pipe(gas,pts,.14,gasMat);});
  const header=[];for(let x=-36;x<=31;x++)header.push([x,height(x,-17)+.55,-17]);pipe(gas,header,.28,gasMat);
  // Rear-left plant stays anchored while the collection network is revealed.
  const plant=new THREE.Group();plant.name='energy-plant';plant.position.set(-29,0,-33);fixed.add(plant);
  box(plant,21,.22,14,0,.1,0,concrete);box(plant,15,4.4,8,0,2.4,0,mat(0xb5b6a6));box(plant,15.7,.25,8.7,0,4.72,0,mat(0x535f57));
  for(let i=0;i<8;i++)box(plant,.55,2.6,.14,-6.2+i*1.75,2.4,4.05,dark);
  for(let i=0;i<16;i++)box(plant,.05,3.9,.05,-7.2+i*.95,2.3,4.14,metal);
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
  const collector=[[-30,collectorY,-18],[34,collectorY,-18]];pipe(water,collector,.43,pipeShell);
  const liner=box(water,67,.08,46,0,-.4,3,mat(0x31535a,{transparent:true,opacity:.16,depthWrite:false}));liner.castShadow=false;
  const pump=new THREE.Group();pump.name='pump-station';pump.position.set(34,0,-24);fixed.add(pump);
  box(pump,7,.2,6,0,.1,0,concrete);box(pump,4,2.8,3.7,0,1.65,0,mat(0xb0b3a0));box(pump,4.4,.23,4.1,0,3.2,0,dark);box(pump,.9,1.9,.12,.6,1.3,1.92,metal);cyl(pump,.8,1.9,-2.3,.6,0,concrete);
  const pond=new THREE.Group();pond.name='leachate-pond';pond.position.set(32,0,-36);fixed.add(pond);
  box(pond,23,.3,13,0,-.05,0,mat(0x8a8d70));const outer=[[-11.5,1,-6.5],[11.5,1,-6.5],[11.5,1,6.5],[-11.5,1,6.5]],inner=[[-9,.25,-4.2],[9,.25,-4.2],[9,.25,4.2],[-9,.25,4.2]],bv=[];
  for(let i=0;i<4;i++){const j=(i+1)%4;bv.push(...outer[i],...inner[i],...outer[j],...outer[j],...inner[i],...inner[j]);}const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bv,3));bg.computeVertexNormals();mesh(pond,bg,mat(0x252f2c,{side:THREE.DoubleSide}));
  const pondSurface=box(pond,18,.07,8.4,0,.31,0,mat(0x35483d,{metalness:.6,roughness:.23}));
  for(let i=0;i<7;i++)pipe(pond,[[-8+i*.2,.36,-3+i],[8-i*.2,.36,-3+i]],.016,mat(0x789487,{transparent:true,opacity:.23}));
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
    [0,170,.16,.66,0,6,-1],[.12,164,.08,.74,0,6,0],
    [.22,88,-.16,.43,-16,19,0],[.29,84,-.06,.45,-13,19,-3],[.34,166,.08,.8,0,5,0],
    [.42,160,.02,1.25,0,5,0],[.5,162,.05,1.22,0,4,-2],
    [.61,130,.08,1.1,-12,0,-17],[.68,133,.1,1.14,-9,0,-15],
    [.74,170,.15,.72,0,6,-3],[.8,149,.03,.88,8,4,-2],
    [.86,94,-.16,.66,15,6,-8],[.93,100,-.10,.72,26,3,-25],
    [1,170,.1,.7,0,5,-3]
  ];
  function cameraPose(p){let i=0;while(i<keyframes.length-2&&p>keyframes[i+1][0])i++;const a=keyframes[i],b=keyframes[i+1],u=clamp((p-a[0])/(b[0]-a[0]),0,1),t=u*u*u*(u*(u*6-15)+10);return a.slice(1).map((n,j)=>lerp(n,b[j+1],t));}
  function draw(){const p=reduced?0:progress;
    const topoAmount=manualLayer?Number(manualLayer==='topography'):smooth((p-.34)/.06)*(1-smooth((p-.5)/.06));
    const utilityAmount=manualLayer?Number(manualLayer==='utilities'):smooth((p-.53)/.06)*(1-smooth((p-.71)/.06));
    const gasAmount=manualLayer?Number(manualLayer==='gas'):smooth((p-.12)/.06)*(1-smooth((p-.29)/.06));
    const waterAmount=manualLayer?Number(manualLayer==='water'):smooth((p-.77)/.06);
    const finalReveal=manualLayer?0:smooth((p-.95)/.05);
    const gasLift=gasAmount*10,waterLift=waterAmount*6*(1-finalReveal);gas.position.y=gasLift;water.position.y=waterLift;gas.visible=(waterAmount<.8||finalReveal>.8)&&topoAmount<.15&&utilityAmount<.15;water.visible=waterAmount>.01&&finalReveal<.98;flow.visible=waterAmount>.35&&finalReveal<.98;
    topography.visible=topoAmount>.01;topoMat.opacity=topoAmount;contourMat.opacity=topoAmount*.65;utilities.visible=utilityAmount>.01;wireMat.opacity=utilityAmount*.95;legend.hidden=topoAmount<.6;
    turfMat.opacity=1-Math.max(topoAmount,utilityAmount,gasAmount*.85,waterAmount*.95*(1-finalReveal));turfMat.depthWrite=turfMat.opacity>.9;
    fixed.visible=utilityAmount<.995;utilityLegend.hidden=utilityAmount<.65;controlMat.opacity=utilityAmount*.9;
    if(Math.abs(lastUtility-utilityAmount)>.001){for(const {m,opacity} of surfaceMaterials){m.transparent=utilityAmount>0||opacity<1;m.opacity=opacity*(1-utilityAmount);m.depthWrite=utilityAmount<.1;}lastUtility=utilityAmount;renderer.shadowMap.needsUpdate=true;}
    equipment.visible=Math.max(topoAmount,utilityAmount,gasAmount,waterAmount*(1-finalReveal))<.4;
    if(Math.abs(lastSurface-turfMat.opacity)>.001){renderer.shadowMap.needsUpdate=true;lastSurface=turfMat.opacity;terrain.traverse(o=>{if(o.isMesh){o.castShadow=turfMat.opacity>.9;if(o.material!==turfMat){o.material.opacity=turfMat.opacity;o.material.depthWrite=turfMat.depthWrite;}}});}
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
    renderer.render(scene,camera);
  }
  function resize(){renderer.setSize(container.clientWidth,container.clientHeight,false);camera.aspect=container.clientWidth/container.clientHeight;camera.updateProjectionMatrix();draw();}
  new ResizeObserver(resize).observe(container);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:0}).observe(container);
  // Drag follows the hand; arrows turn the site in their indicated direction.
  renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:userYaw};});
  renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>5){renderer.domElement.setPointerCapture(e.pointerId);userYaw=drag.yaw-dx*.006;draw();}});
  renderer.domElement.addEventListener('pointerup',()=>{drag=null;});renderer.domElement.addEventListener('pointercancel',()=>{drag=null;});
  function animate(time){requestAnimationFrame(animate);if(time-lastFrame<16)return;const dt=Math.min((time-lastFrame)/1000,.08);lastFrame=time;if(!visible||document.hidden||reduced)return;ambientSeconds+=dt;draw();}
  if(!reduced)requestAnimationFrame(animate);
  container.classList.add('ready');container.dataset.wellCount=String(heads.length);resize();
  return {setLayer(value){manualLayer=value;draw();},setChapter(){},setProgress(value){const next=clamp(value,0,1);if(next===progress&&manualLayer===null)return;progress=next;manualLayer=null;draw();},rotate(delta){userYaw-=delta;draw();}};
}
