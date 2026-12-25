import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.min.js';
import {createSoftwareRenderer} from './software.js?v=0.4.19';
import {energyState} from './state.js?v=0.4.19';
import {transformView,installNavigation,mowerDronePose} from './navigation.js?v=0.4.19';
import {DOCK,ROWS,ROW_WIDTH,createMowing,advanceMowing} from './mowing.js?v=0.4.19';
import {createPoolLED,advancePoolLED} from './pool-led.js?v=0.4.19';
const V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t;
export function createVilla(host,selectRoom,onNavigate=()=>{}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.5,120);
 let renderer;try {const probe=document.createElement('canvas');if(!probe.getContext('webgl2')&&!probe.getContext('webgl'))throw Error('WebGL disabled');renderer=new T.WebGLRenderer({canvas:probe,antialias:true,alpha:false,powerPreference:'high-performance'});}catch{renderer=createSoftwareRenderer(T);}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.shadowMap.enabled=innerWidth>850&&!renderer.isSoftware;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=T.SRGBColorSpace;
 host.replaceChildren(renderer.domElement);
 scene.background=new T.Color('#718795');scene.fog=new T.FogExp2('#718795',.009);
 const hemi=new T.HemisphereLight('#b9dcf4','#695c46',2.2);scene.add(hemi);
 const sun=new T.DirectionalLight('#ffd6aa',3);sun.position.set(-16,30,16);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:90});sun.shadow.normalBias=.045;sun.shadow.bias=-.00015;scene.add(sun);
 const material=(c,rough=.8,extra={})=>new T.MeshStandardMaterial({color:c,roughness:rough,...extra});
 const wall=material('#e9e3d8'),charcoal=material('#353b3b'),trim=material('#222526',.5),wood=material('#987050'),woodDark=material('#524436'),floorMat=material('#c2b5a0'),tileMat=material('#9b9b91'),stone=material('#aaa69b'),grass=material('#526942'),grass2=material('#647c4b'),patio=material('#77756d'),glass=material('#9cc6c6',.18,{transparent:true,opacity:.26,metalness:.1,depthWrite:false}),black=material('#14181b',.5),white=material('#f2eee5',.55),sofaMat=material('#b5a99b'),linen=material('#e5dfce'),leaf=material('#415b32'),leaf2=material('#597641'),trunk=material('#5e4d35'),waterMat=material('#247b95',.24,{metalness:.12}),poolTile=material('#c0c5ba'),metal=material('#4a5155',.33,{metalness:.55});
 const roofMat=material('#353d42',.68),solarMat=material('#182d42',.23,{metalness:.35});
 function box(x,y,z,w,h,d,m,parent=scene,shadow=true){
   const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;
 }
 function cyl(x,y,z,r,h,m,parent=scene,segments=12){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,segments),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 function sphere(x,y,z,r,m,parent=scene,scale=[1,1,1]){const o=new T.Mesh(new T.IcosahedronGeometry(r,1),m);o.position.set(x,y,z);o.scale.set(...scale);o.castShadow=true;parent.add(o);return o}
 const group=(parent=scene)=>{const a=new T.Group();parent.add(a);return a};
 const roofs=group(),external=group(),partitions=group(),inside=group(),furniture=group(),doors={},blinds={},lamps={},signals={},roomMeshes=[],labels=[];
 const specs={
  home:{center:[0,0,1.5],camera:[26,23,28]},
  kitchen:{center:[-1,0,-3.3],camera:[4.8,8.2,5]},
  living:{center:[6,0,-3.4],camera:[12,8.3,5.4]},
  bedroom:{center:[-7,0,2.4],camera:[-.9,7.3,8.7]},
  bath:{center:[-7,0,6.1],camera:[-2.8,7.4,11.8]},
  garage:{center:[-7.5,.4,-3.6],camera:[-2.5,6.6,2.4]},
  garden:{center:[3.7,0,5.1],camera:[17,12,16]},
  tech:{center:[-8.5,0,-.4],camera:[-1.6,7.5,5.5]}
 };
 // L-shaped footprint (approx. 190 m²), south-facing glass and courtyard.
 box(0,-.31,2,34,.5,30,grass,scene,false);
 box(0,-.49,2,36,.12,32,stone,scene,false);
 box(0,-.075,-3.5,20,.15,7,floorMat);
 box(-7,-.075,4,6,.15,8,floorMat);
 box(3,-.055,3.8,13,.15,7.6,patio,scene,false);
 box(-11,-.055,-8,8,.17,10,patio,scene,false);
 const floors=[
 ['garage',-7,-3.5,6,7,tileMat],['kitchen',-1,-3.5,6,7,floorMat],['living',6,-3.5,8,7,floorMat],
 ['bedroom',-7,2.5,6,5,floorMat],['bath',-7,6.5,6,3,tileMat]];
 for(const [id,x,z,w,d,m] of floors){
   const f=box(x,.025,z,w-.06,.05,d-.06,m,inside,false);f.userData.room=id;roomMeshes.push(f);
   if(m===floorMat){for(let i=-w/2+.24;i<w/2;i+=.48)box(x+i,.057,z,.012,.008,d-.12,woodDark,inside,false)}
 }
 // Exterior structure; wall tops remain square, glass panels open the view to the garden.
 const H=3.0;
 const wx=(x,z,len,m=wall)=>box(x,H/2,z,len,H,.19,m,external);
 const wz=(x,z,len,m=wall)=>box(x,H/2,z,.19,H,len,m,external);
 wx(0,-7,20);wz(10,-3.5,7);wz(-10,.5,15);wx(-7,8,6);wz(-4,6.5,3);
 wx(-7,0,6); // internal garage wall is hidden with the cutaway
 function windowBay(x,z,w,alongX=true,blindId){
   const a=group(external);a.position.set(x,0,z);if(!alongX)a.rotation.y=Math.PI/2;
   box(0,1.48,0,w,2.66,.08,glass,a,false);box(0,.15,0,w,.22,.21,trim,a);
   box(0,2.89,0,w,.18,.21,trim,a);for(let i=0;i<4;i++)box(-w/2+i*w/3,1.5,0,.085,2.8,.17,trim,a);
   if(blindId){
     const shade=box(0,2.8, .10,w-.12,1,.075,material('#777d78'),a);
     blinds[blindId]={shade,base:2.79,full:2.62};
     for(let i=0;i<8;i++)box(0,-.45+i*.12,.043,w-.14,.014,.013,trim,shade,false);
   }
 }
 wx(-3.85,0,.3);windowBay(-1.1,0,5.3,true,'cover.kitchen');wx(2,0,.25);
 windowBay(6,0,7.75,true,'cover.living');wz(-4,2.5,5,wall); // replaced central section below with glass-facing camera view
 // Bedroom window on south-facing wing inside edge.
 const bedWall=external.children[external.children.length-1];external.remove(bedWall);
 windowBay(-4,2.5,4.7,false,'cover.bedroom');wz(-4,.12,.25);wz(-4,4.88,.25);
 // Driveway garage facade has independent sectional door.
 const garageDoor=box(-9.98,1.31,-3.5,.12,2.6,4.8,metal,external);doors.garage=garageDoor;
 for(let i=0;i<6;i++)box(.068,-1.06+i*.43,0,.02,.025,.0+4.8,trim,garageDoor,false);
 // Remove obstructing west garage wall section and replace with jambs / door.
 const west=external.children.find(o=>o.isMesh&&Math.abs(o.position.x+10)<.01&&Math.abs(o.position.z-.5)<.01);if(west)external.remove(west);
 wz(-10,4,8);wz(-10,-6.45,1.1);wz(-10,-.58,1.2);box(-10,2.88,-3.5,.19,.24,4.8,wall,external);
 // Low cutaway partitions; real-height partitions hidden when viewing from above.
 const pX=(x,z,l)=>box(x,.56,z,.14,1.12,l,wall,partitions);
 const pZ=(x,z,l)=>box(x,.56,z,l,1.12,.14,wall,partitions);
 pX(-4,-3.5,7);pX(2,-5.7,2.5);pZ(-7,0,6);pZ(-7,5,6);
 pZ(-8.5,-1.15,3);pX(-7,-.58,1.1);
 // Roof slabs and fascia, photovoltaic array.
 box(0,3.12,-3.5,20.55,.29,7.5,roofMat,roofs);box(-7,3.12,4.125,6.36,.29,7.75,roofMat,roofs);
 for(let i=0;i<8;i++)for(let j=0;j<2;j++){
   const x=-1.8+i*1.35,z=-5.4+j*1.88;
   box(x,3.32,z,1.15,.07,1.68,solarMat,roofs);box(x,3.36,z,1.13,.008,.015,metal,roofs,false);
   for(let k=-.43;k<=.43;k+=.216)box(x+k,3.36,z,.011,.008,1.66,metal,roofs,false);
 }
 // Kitchen cabinets, island, appliance and warm under-cabinet LEDs.
 const f=inside;
 for(let i=0;i<5;i++){box(-3.2+i*.9,.48,-6.56,.86,.92,.75,i%2?wood:woodDark,f);box(-3.2+i*.9,2.28,-6.69,.86,.68,.48,wood,f)}
 box(-1.4,1,-6.55,4.65,.09,.83,stone,f);
 box(-1.0,.62,-3.3,2.9,1.15,1.08,woodDark,f);box(-1,1.23,-3.3,3.15,.11,1.35,stone,f);
 for(const x of [-1.9,-.85,.2]){cyl(x,.4,-2.16,.22,.8,metal,f);cyl(x,.83,-2.16,.33,.13,sofaMat,f)}
 
 // dining table and chairs
 box(.8,.82,-1.0,1.7,.12,.95,wood,f);for(const x of [.13,1.47])for(const z of [-1.49,-.51])cyl(x,.4,z,.055,.8,trim,f);
 for(const x of [.18,1.42])for(const z of [-2.0,-.1]){box(x,.43,z,.58,.12,.55,sofaMat,f);box(x,.72,z+(z<-1?-.22:.22),.58,.5,.1,wood,f)}
 // Living room: rug, sectional sofa, table, screen and console.
 box(5.9,.065,-3.0,4.65,.025,3.75,material('#a29a8c'),f,false);
 box(5.5,.35,-1.85,3.8,.55,1.15,sofaMat,f);box(5.5,.83,-1.35,3.8,.55,.24,sofaMat,f);box(3.75,.65,-1.87,.22,.45,1.2,sofaMat,f);
 box(7.14,.35,-2.6,1.03,.55,2.65,sofaMat,f);box(7.61,.83,-2.6,.24,.55,2.65,sofaMat,f);
 for(let i=0;i<4;i++)box(4.05+i*.88,.67,-1.85,.81,.16,.77,linen,f);
 box(5.8,.36,-3.3,1.7,.11,.86,woodDark,f);box(5.8,.18,-3.3,1.45,.32,.67,metal,f);
 box(6,.38,-6.55,4.0,.62,.65,wood,f);box(6,1.75,-6.55,3.0,1.7,.12,black,f);
 // The existing company film plays silently on the actual TV surface in both renderers.
 const screenMat=material('#10171e',.32,{emissive:'#1f4d75',emissiveIntensity:0});
 box(6,1.75,-6.477,2.87,1.57,.026,screenMat,f,false);
 const tv=document.createElement('video');tv.src=new URL('../videos/daluvolt-intro.mp4',import.meta.url).href;tv.muted=true;tv.defaultMuted=true;tv.loop=true;tv.playsInline=true;tv.preload='none';
 // A shared canvas texture also works in the CPU fallback; preserve the film's aspect ratio.
 const tvCanvas=document.createElement('canvas');tvCanvas.width=640;tvCanvas.height=360;
 const tvCtx=tvCanvas.getContext('2d'),tvTexture=new T.CanvasTexture(tvCanvas);tvTexture.colorSpace=T.SRGBColorSpace;
 const tvFace=new T.Mesh(new T.PlaneGeometry(2.84,1.56),new T.MeshBasicMaterial({map:tvTexture,toneMapped:false}));
 tvFace.position.set(6,1.75,-6.454);tvFace.userData.videoScreen=true;tvFace.visible=false;f.add(tvFace);
 let tvPlaying=false,lastTvFrame=-1;
 function paintTV(){
   tvCtx.fillStyle='#080b10';tvCtx.fillRect(0,0,640,360);
   if(tv.readyState>=2&&tv.videoWidth){const k=Math.min(640/tv.videoWidth,360/tv.videoHeight),w=tv.videoWidth*k,h=tv.videoHeight*k;tvCtx.drawImage(tv,(640-w)/2,(360-h)/2,w,h)}
   else {tvCtx.fillStyle='#f8d044';tvCtx.font='bold 54px Arial';tvCtx.textAlign='center';tvCtx.fillText('DA⚡LU VOLT',320,186);tvCtx.fillStyle='#d5d9de';tvCtx.font='20px Arial';tvCtx.fillText(tv.error?'Film niedostępny':'Ładowanie filmu…',320,224)}
   tvTexture.needsUpdate=true;
 }paintTV();
 function syncTV(on){if(on===tvPlaying)return;tvPlaying=on;if(on){tv.play().catch(()=>{paintTV()})}else{tv.pause();lastTvFrame=-1}}

 // One physical indoor unit per climate zone. All face into their own room.
 const airUnits=[
   {room:'living',power:'switch.ac',x:8.7,z:-6.6,width:1.0},
   {room:'kitchen',power:'switch.ac_kitchen',x:1.35,z:-6.6,width:.85},
   {room:'bedroom',power:'switch.ac_bedroom',x:-7,z:.20,width:.85}
 ];
 for(const unit of airUnits){
   const {x,z,width,power}=unit;
   box(x,2.57,z,width,.28,.22,white,f);
   box(x,2.47,z+.12,width*.87,.045,.02,trim,f,false);
   signals[power.slice(7)]=box(x,2.56,z+.135,width*.40,.055,.024,material('#50d9b2',.4,{emissive:'#4effb8',emissiveIntensity:2.5}),f,false);
 }
 // Bedroom: low platform bed and upholstered headboard.
 box(-7,.24,2.3,2.25,.4,2.75,woodDark,f);box(-7,.53,2.3,2.12,.2,2.55,linen,f);box(-7,.84,3.45,2.25,1.06,.22,sofaMat,f);
 box(-7,.69,1.9,2.09,.12,1.54,material('#a9a89a'),f);
 for(const x of [-7.51,-6.49])box(x,.75,3.04,.91,.20,.63,white,f);
 for(const x of [-8.65,-5.35]){box(x,.36,3.1,.69,.66,.65,wood,f);cyl(x,.78,3.1,.12,.24,metal,f);cyl(x,.98,3.1,.24,.23,white,f)}
 box(-9.57,1.15,2.48,.65,2.3,2.4,wood,f);
 // Bath, garage, plant room.
 box(-7,.5,7.66,2.6,.97,.56,wood,f);box(-7,1.04,7.66,2.65,.12,.65,white,f);box(-7,1.85,7.85,2.1,1.22,.04,metal,f);
 box(-9.39,.25,6.55,.97,.46,1.9,white,f);box(-9.39,.49,6.55,.78,.06,1.7,waterMat.clone(),f);
 box(-4.65,.025,6.6,1.17,.06,1.8,tileMat,f);box(-5.3,1.25,6.6,.055,2.45,1.8,glass,f,false);
 // Original low-slung electric sports sedan, inspired by modern premium GT proportions.
 const car=group(f);car.position.set(-7.35,0,-3.5);car.rotation.y=Math.PI/2; // nose toward the west-facing garage door
 const carPaint=material('#738a9c',.28,{metalness:.65}),carGlass=material('#172837',.16,{metalness:.28}),tire=material('#111416',.9),alloy=material('#c5c9cb',.3,{metalness:.8});
 const headlight=material('#d5efff',.25,{emissive:'#9fd9ff',emissiveIntensity:.75}),tail=material('#a51d27',.3,{emissive:'#ff293b',emissiveIntensity:.7});
 function loft(rows,mat){
   const verts=[],indices=[],n=8;
   for(const [z,w,bottom,top] of rows){
     const y=bottom+(top-bottom)*.45;
     for(const [x,h] of [[-.76*w,bottom],[-w,y],[-.90*w,top-.10],[-.57*w,top],[.57*w,top],[.90*w,top-.10],[w,y],[.76*w,bottom]])verts.push(x,h,z);
   }
   for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=(j+1)*n+i,d=(j+1)*n+(i+1)%n;indices.push(a,c,b,b,c,d)}
   for(let i=1;i<n-1;i++){indices.push(0,i,i+1);const o=(rows.length-1)*n;indices.push(o,o+i+1,o+i)}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;car.add(mesh);return mesh;
 }
 loft([[-2.25,.78,.27,.54],[-1.88,.97,.25,.71],[-1.18,.99,.25,.79],[-.35,1.01,.26,.81],[.65,1.01,.26,.82],[1.45,.98,.25,.82],[2.12,.87,.27,.69],[2.25,.71,.29,.55]],carPaint);
 loft([[-1.11,.75,.70,.81],[-.50,.77,.75,1.18],[.15,.76,.76,1.30],[.68,.74,.77,1.25],[1.38,.69,.76,.85]],carGlass);
 // Painted roof cap, window frames, side skirts, LED lights and sport wheels.
 loft([[-.48,.61,1.13,1.20],[.10,.64,1.22,1.32],[.55,.61,1.16,1.26]],carPaint);
 for(const x of [-.65,.65]){box(x,.59,-2.14,.42,.09,.16,headlight,car,false);box(x,.44,-2.19,.28,.10,.045,black,car,false);box(x,.72,2.12,.35,.06,.12,tail,car,false)}
 box(0,.71,2.15,1.40,.065,.045,tail,car,false);
 for(const x of [-1.0,1.0]){
   box(x,.34,0,.065,.13,2.25,black,car,false);box(x,.84,-.63,.19,.12,.24,carPaint,car,false);
   box(x,.68,.12,.024,.047,.31,alloy,car,false);
   for(const z of [-1.45,1.42]){
     const wheel=cyl(x,.37,z,.36,.25,tire,car,20);wheel.rotation.z=Math.PI/2;
     const rim=cyl(x*1.135,.37,z,.25,.045,alloy,car,18);rim.rotation.z=Math.PI/2;
     const hub=cyl(x*1.17,.37,z,.10,.05,metal,car,14);hub.rotation.z=Math.PI/2;
     for(let i=0;i<5;i++){const a=i*Math.PI*2/5,sp=box(x*1.166,.37+Math.cos(a)*.14,z+Math.sin(a)*.14,.035,.20,.045,black,car,false);sp.rotation.x=a}
   }
 }
 
 box(-9.5,1.12,-.55,.45,1.62,.35,white,f);box(-8.85,1.12,-.55,.62,1.62,.35,white,f);signals.ev=box(-9.5,1.56,-.34,.19,.07,.03,material('#63ee9b',.5,{emissive:'#63ee9b',emissiveIntensity:2.2}),f,false);
 box(-8.1,.93,-.62,.37,1.7,.45,metal,f);signals.circulation=box(-8.1,1.25,-.375,.15,.07,.03,material('#ff9f4b',.4,{emissive:'#ff9f4b',emissiveIntensity:2}),f,false);
 // Pool, terrace seating and landscaping.
 // Grout bed and individual paving stones; no coplanar faces or transparent water layers.
 const paving=[material('#aaa49a'),material('#9d988e'),material('#b5ada1'),material('#a7a299')];
 const tileField=(x0,x1,z0,z1)=>{
   const nx=Math.ceil((x1-x0)/.85),nz=Math.ceil((z1-z0)/.85),dx=(x1-x0)/nx,dz=(z1-z0)/nz;
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)box(x0+(i+.5)*dx,.041,z0+(j+.5)*dz,dx-.025,.035,dz-.025,paving[(i*3+j*5)%paving.length],scene,false);
 };
 const left=-.475,right=8.075,front=1.925,back=6.475;
 tileField(-3.5,9.5,0,front-.035);tileField(-3.5,9.5,back+.035,7.6);
 tileField(-3.5,left-.035,front,back);tileField(right+.035,9.5,front,back);
 const coping=.25, rimY=.115, rimH=.19;
 box(3.8,rimY,front+coping/2,right-left,rimH,coping,poolTile,scene,false);
 box(3.8,rimY,back-coping/2,right-left,rimH,coping,poolTile,scene,false);
 box(left+coping/2,rimY,4.2,coping,rimH,back-front-2*coping,poolTile,scene,false);
 box(right-coping/2,rimY,4.2,coping,rimH,back-front-2*coping,poolTile,scene,false);
 box(3.8,.121,4.2,8.05-.012,.045,4.05-.012,waterMat,scene,false);
 // Continuous rectangular LED diffuser, flush with the coping, animated clockwise.
 const poolLEDs=[],ledWidth=.095,ledY=rimY+rimH/2+.015;
 const px0=left+coping/2,px1=right-coping/2,pz0=front+coping/2,pz1=back-coping/2;
 function ledSide(x0,z0,x1,z1){
   const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz),n=Math.ceil(len/.34);
   for(let i=0;i<n;i++){
     const u=(i+.5)/n,m=material('#41464a',.45,{emissive:'#70caff',emissiveIntensity:0});
     box(x0+dx*u,ledY,z0+dz*u,Math.abs(dx)>.01?len/n:ledWidth,.022,Math.abs(dz)>.01?len/n:ledWidth,m,scene,false);
     poolLEDs.push(m);
   }
 }
 ledSide(px0-ledWidth/2,pz0,px1+ledWidth/2,pz0);
 ledSide(px1,pz0+ledWidth/2,px1,pz1-ledWidth/2);
 ledSide(px1+ledWidth/2,pz1,px0-ledWidth/2,pz1);
 ledSide(px0,pz1-ledWidth/2,px0,pz0+ledWidth/2);
 let poolAnimation=null;
 const poolGlow=new T.PointLight('#70caff',0,7,2);poolGlow.position.set(3.8,.65,4.2);scene.add(poolGlow);
 const poolOffColor=new T.Color('#41464a'),poolWaterColor=new T.Color('#247b95'),poolTint=new T.Color();
 function animatePool(s,dt){
   const target=s.values['light.garden_pool']/100;
   if(!poolAnimation)poolAnimation=createPoolLED(poolLEDs.length,target);
   advancePoolLED(poolAnimation,target,dt,reduced);
   poolTint.set(s.colors['light.garden_pool']||'#70caff');let total=0;
   poolLEDs.forEach((m,i)=>{
     const level=poolAnimation.levels[i],bright=level+poolAnimation.glow[i];total+=level;
     m.color.copy(poolOffColor).lerp(poolTint,Math.min(1,bright*1.35));
     m.emissive.copy(poolTint);m.emissiveIntensity=bright*5.2;
   });
   const avg=total/poolLEDs.length;
   waterMat.color.copy(poolWaterColor).lerp(poolTint,avg*.42);
   waterMat.emissive.copy(poolTint);waterMat.emissiveIntensity=avg*.3;
   poolGlow.color.copy(poolTint);poolGlow.intensity=avg*26;
 }
 // Subtle static reflected streaks, separated from the water plane.
 const reflection=material('#73bacc',.6,{emissive:'#487d9a',emissiveIntensity:.07});
 for(let i=0;i<12;i++){
   const x=.4+i*.58,z=4.2+Math.sin(i*1.73)*1.25;
   box(x,.15,z,.032,.006,.45+.25*Math.cos(i),reflection,scene,false);
 }
 box(1.0,.18,1.18,1.8,.13,.68,wood);box(1.0,.51,.98,1.8,.9,.13,woodDark);box(6.7,.23,1.1,1.7,.36,.78,linen);box(6.7,.52,.65,1.7,.6,.18,linen);
 for(let i=0;i<4;i++){box(10.9,.015,1.4+i*1.40,1.18,.06,.98,stone,scene,false)}
 function tree(x,z,h){
   cyl(x,h*.37,z,.12,h*.74,trunk);sphere(x,h*.82,z,h*.32,leaf,scene,[1,.9,.93]);
   sphere(x+h*.20,h*.7,z-h*.10,h*.23,leaf2);sphere(x-h*.245,h*.73,z+h*.11,h*.24,leaf2);
 }
 let seed=41;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const treeLocations=[[-13,5,3.4],[-14,-3,3],[-13,11,3.3],[-6,13,3.4],[2,13,3.2],[11,12,3.8],[14,7,3.1],[14,-3,3.2],[10,-12,3.6],[-6,-12,3.3]];
 for(const [x,z,h] of treeLocations)tree(x,z,h);
 for(let i=0;i<30;i++){const x=-14+i*.94,z=14;const r=.23+rand()*.16;sphere(x,r,z,r,i%2?leaf:leaf2,scene,[1,.7,1])}
 for(let i=0;i<15;i++){const z=-10+i*1.4;sphere(15,.24,z,.38,leaf2,scene,[1,.7,1])}
 // Real sources and emissive fixtures for visible device state.
 function lamp(id,x,y,z,c='#ffd8ac',range=8,shape=[.20,.12,.2]){
   const mat=material('#494641',.45,{emissive:c,emissiveIntensity:0});const fixture=box(x,y,z,...shape,mat,scene,false);
   const p=new T.PointLight(c,0,range,2);p.position.set(x,y-.2,z);scene.add(p);lamps[id]={mat,p,fixture,c};
 }
 lamp('light.kitchen_main',-.9,2.74,-3.5,'#fff0c8',8,[.48,.13,.48]);
 lamp('light.kitchen_led',-1.4,1.91,-6.32,'#ffd5a1',5,[4.3,.038,.045]);
 lamp('light.living_main',6,2.72,-3.5,'#fff0c8',9,[.6,.14,.6]);
 lamp('light.living_led',6,1.75,-6.64,'#62a5ff',5,[3.2,1.85,.05]);
 lamp('light.bedroom_main',-7,2.72,2.5,'#fff0c8',6,[.42,.12,.42]);
 lamp('light.bedroom_led',-7,.27,2.3,'#ffbe82',4,[2.32,.08,2.9]);
 lamp('light.bath_main',-7,2.71,6.6,'#fff4d7',5,[.36,.1,.36]);
 lamp('light.garage_main',-7,2.73,-3.2,'#d4e5ff',6,[.24,.1,2.5]);
 lamp('light.garden_trees',11.1,.24,11.6,'#fbd794',6,[.16,.15,.16]);
 lamp('light.garden_path',10.8,.24,3.1,'#ffd69b',5,[.18,.20,.18]);
 const gardenSpots=[];
 for(const [x,z] of [[-13,10],[-6,12],[2,12],[11,11],[14,6]]){
   const p=new T.PointLight('#ffbb73',0,4,2);p.position.set(x,.5,z);scene.add(p);const m=material('#292b28',.6,{emissive:'#ffbc73',emissiveIntensity:0});box(x,.18,z,.19,.26,.18,m);gardenSpots.push([p,m])
 }
 const pathSpots=[];for(let i=0;i<5;i++){const x=10.4,z=1+i*1.4;const m=material('#33352e',.7,{emissive:'#ffcf88',emissiveIntensity:0});box(x,.27,z,.12,.5,.12,trim);box(x,.51,z,.14,.09,.14,m);pathSpots.push(m)}
 // Original Navimow H-series-inspired mower, with rounded injection-moulded shells.
 // Keep it lightweight enough for the Canvas2D fallback; no downloaded model or brand assets.
 const dock=group();dock.position.set(13,0,10);
 const mower=group(),mowerWheels=[];
 const mowerShell=material('#555d64',.38),mowerOrange=material('#ff671d',.42),mowerRubber=material('#171b20',.88),mowerCap=material('#252c34',.38),mowerSensor=material('#07141e',.19,{metalness:.18});
 const mowerLED=material('#4cc8ff',.4,{emissive:'#4cc8ff',emissiveIntensity:.7});
 function roundedShell(parent,mat,rings){
   const n=24,vertices=[],indices=[];
   for(const [y,rx,rz,offset] of rings)for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n,c=Math.cos(a),q=Math.sin(a);
     // A superellipse gives rounded corners without a box-like silhouette.
     vertices.push(rx*Math.sign(c)*Math.pow(Math.abs(c),.52),y,offset+rz*Math.sign(q)*Math.pow(Math.abs(q),.52));
   }
   for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=(j+1)*n+i,d=(j+1)*n+(i+1)%n;indices.push(a,c,b,b,c,d)}
   const top=(rings.length-1)*n;
   for(let i=1;i<n-1;i++){indices.push(0,i,i+1);indices.push(top,top+i+1,top+i)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
   const mesh=new T.Mesh(g,mat);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 // Dock is a low ramp, not a solid block intersecting the mower.
 roundedShell(dock,mowerCap,[[.008,.34,.45,0],[.025,.34,.45,0],[.038,.30,.42,0]]);
 box(0,.15,-.43,.56,.27,.11,mowerCap,dock);
 box(0,.30,-.43,.50,.045,.13,mowerShell,dock);
 box(0,.23,-.365,.14,.032,.018,mowerLED,dock,false);
 // Two-tone body, lower bumper, protective cover and a front-facing camera.
 roundedShell(mower,mowerRubber,[[.052,.23,.31,0],[.078,.255,.35,0],[.128,.255,.35,0],[.144,.235,.325,0]]);
 roundedShell(mower,mowerOrange,[[.104,.242,.337,.003],[.131,.267,.361,.003],[.173,.267,.361,.003],[.19,.244,.335,.003]]);
 roundedShell(mower,mowerShell,[[.171,.244,.333,-.005],[.208,.249,.331,-.008],[.255,.228,.296,-.025],[.283,.19,.25,-.052]]);
 roundedShell(mower,mowerCap,[[.27,.14,.17,-.08],[.294,.145,.164,-.078],[.313,.12,.143,-.078]]);
 // Status ring, antenna puck, red stop key and optical module.
 cyl(0,.319,-.13,.061,.018,mowerLED,mower,20);
 cyl(0,.335,-.13,.052,.025,mowerCap,mower,20);
 box(.075,.318,-.004,.073,.018,.052,material('#e94735',.45),mower,false);
 roundedShell(mower,mowerCap,[[.223,.092,.057,.27],[.282,.088,.054,.27],[.293,.070,.047,.27]]);
 box(0,.254,.323,.126,.05,.023,mowerSensor,mower,false);
 const cameraLens=cyl(0,.254,.338,.020,.017,material('#2f5970',.18,{metalness:.3}),mower,14);cameraLens.rotation.x=Math.PI/2;
 for(const x of [-.155,.155])box(x,.155,.352,.075,.028,.018,mowerCap,mower,false);
 // Deep-tread rear drive wheels with orange sidewalls and recessed hubs.
 for(const side of [-1,1]){
   const wheel=group(mower);wheel.position.set(side*.24,.104,-.158);mowerWheels.push(wheel);
   const tyre=cyl(0,0,0,.104,.079,mowerRubber,wheel,20);tyre.rotation.z=Math.PI/2;
   const rim=cyl(side*.043,0,0,.080,.012,mowerOrange,wheel,20);rim.rotation.z=Math.PI/2;
   const hub=cyl(side*.052,0,0,.046,.013,mowerCap,wheel,14);hub.rotation.z=Math.PI/2;
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6,tread=box(0,Math.cos(a)*.101,Math.sin(a)*.101,.082,.021,.032,mowerRubber,wheel,false);tread.rotation.x=a;
   }
   const castor=cyl(side*.142,.052,.224,.051,.035,mowerRubber,mower,12);castor.rotation.z=Math.PI/2;
 }
 mower.traverse(o=>{if(o.isMesh)o.userData.aboveFloor=true});
 mower.scale.setScalar(1.09);
 mower.position.set(DOCK.x,0,DOCK.z);
 // Directional colour variation in freshly cut grass, just above the ground.
 // Each row grows behind the blade; no coplanar faces or dynamic geometry.
 const stripeGeo=new T.PlaneGeometry(1,1);
 const cutMaterials=[material('#647a4d'),material('#596f45')];
 const cutStripes=ROWS.map((row,i)=>{
   const mesh=new T.Mesh(stripeGeo,cutMaterials[i%2]);mesh.rotation.x=-Math.PI/2;
   mesh.position.set(row.from,-.052,row.z);mesh.receiveShadow=true;mesh.visible=false;
   scene.add(mesh);return mesh;
 });
 let mowingState=createMowing();
 function paintMownGrass(){
   ROWS.forEach((row,i)=>{
     const length=mowingState.cut[i],mesh=cutStripes[i];mesh.visible=length>.02;
     if(mesh.visible){mesh.scale.set(length,ROW_WIDTH,1);mesh.position.x=row.from+Math.sign(row.to-row.from)*length/2}
   });
 }
 function resetMowing(){
   mowingState=createMowing();paintMownGrass();mower.position.set(DOCK.x,0,DOCK.z);mower.rotation.y=0;
 }
 // Easily visible, world-anchored effects and labels, shared by GPU and CPU rendering.
 function marker(text,x,y,z,color,scale=3.0){
   const can=document.createElement('canvas');can.width=512;can.height=96;const c=can.getContext('2d');
   c.fillStyle='#121b25';c.strokeStyle=color;c.lineWidth=5;c.beginPath();c.roundRect(4,4,504,88,22);c.fill();c.stroke();
   c.fillStyle=color;c.font='bold 31px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(text,256,48);
   const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;const sp=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
   sp.position.set(x,y,z);sp.scale.set(scale,scale*96/512,1);sp.visible=false;scene.add(sp);return sp;
 }
 // A cutaway retains a short section of the real mounting wall at each PIR.
 // Mounting height is illustrative (2.4 m); heads swivel diagonally into the room.
 const detectorHeight=2.4;
 const sensorLayout=[
   {room:'living',x:2,z:-6.15,wallYaw:Math.PI/2,turn:-Math.PI/4,bottom:1.12,thickness:.14},
   {room:'kitchen',x:-4,z:-5.40,wallYaw:Math.PI/2,turn:-Math.PI/4,bottom:1.12,thickness:.14},
   {room:'bedroom',x:-10,z:.55,wallYaw:Math.PI/2,turn:-Math.PI/4,bottom:0,thickness:.19},
   {room:'bath',x:-7.8,z:5,wallYaw:0,turn:Math.PI/8,bottom:1.12,thickness:.14},
   {room:'garage',x:-4,z:-6.55,wallYaw:-Math.PI/2,turn:Math.PI/4,bottom:1.12,thickness:.14}
 ];
 const motionSensors=[];
 const sensorLens=material('#c5d0d5',.48);
 for(const {room,x,z,wallYaw,turn,bottom,thickness} of sensorLayout){
   const assembly=group(inside);assembly.position.set(x,0,z);assembly.rotation.y=wallYaw;
   // These solid strips are part of the cutaway wall, not freestanding sensor poles.
   const wallTop=2.85,wallWidth=.74;
   box(0,(wallTop+bottom)/2,0,wallWidth,wallTop-bottom,thickness,wall,assembly);
   const mount=group(assembly);mount.position.set(0,detectorHeight,thickness/2);
   box(0,0,.022,.13,.19,.044,white,mount,false);
   box(0,0,.063,.075,.09,.07,white,mount,false);
   const body=group(mount);body.position.z=.105;body.rotation.y=turn;
   box(0,0,.035,.15,.23,.09,white,body,false);
   sphere(0,-.038,.081,.072,sensorLens,body,[.86,.75,.30]).castShadow=false;
   const diode=material('#6d2428',.4,{emissive:'#ff273c',emissiveIntensity:0});
   box(0,.067,.085,.037,.023,.014,diode,body,false);
   const halo=material('#ff3447',.5,{emissive:'#ff3447',emissiveIntensity:1.6,transparent:true,opacity:.65,depthWrite:false});
   const pulse=sphere(0,.067,.10,.10,halo,body);pulse.castShadow=false;pulse.visible=false;
   motionSensors.push({room,assembly,body,diode,pulse,halo});
 }
 const securityMarker=marker('SECURITY · DOM POD OCHRONĄ',0,4.35,-1,'#ff7783',6.8);
 function motionPoints(count,color,size){
   const geo=new T.BufferGeometry(),pos=new Float32Array(count*3);geo.setAttribute('position',new T.BufferAttribute(pos,3));
   const points=new T.Points(geo,new T.PointsMaterial({color,size,transparent:true,opacity:.93,depthWrite:false,depthTest:false}));
   points.frustumCulled=false;points.visible=false;scene.add(points);return {points,pos,count};
 }
 function fillPoints(effect,fn){
   for(let j=0;j<effect.count;j++){const v=fn(j),k=j*3;effect.pos[k]=v[0];effect.pos[k+1]=v[1];effect.pos[k+2]=v[2]}effect.points.geometry.attributes.position.needsUpdate=true;
 }
 for(const unit of airUnits){
   unit.marker=marker('❄  CHŁODZENIE',unit.x,3.15,unit.z+.9,'#b9fff0',2.4);
   unit.waves=Array.from({length:5},(_,i)=>{
     const geo=new T.BufferGeometry(),pos=new Float32Array(40*3);geo.setAttribute('position',new T.BufferAttribute(pos,3));
     const line=new T.Line(geo,new T.LineBasicMaterial({color:i%2?'#b9fff0':'#47e2cf',depthTest:false,depthWrite:false,transparent:true,opacity:.85}));
     line.frustumCulled=false;line.visible=false;scene.add(line);return {line,pos};
   });
 }
 const solarFlow=motionPoints(36,'#ffdb68',.12),gridFlow=motionPoints(36,'#82dfff',.12);
 const pvRoute=new T.CatmullRomCurve3([V(3,3.8,-4),V(1,4.3,-4),V(-3,4.4,-3.5)]),gridRoute=new T.CatmullRomCurve3([V(-14,.3,-1),V(-11,1.5,-2.1),V(-7,4.0,-3),V(-3,4.4,-3.5)]);
 const energyPV=marker('☀  FOTOWOLTAIKA',3,4.5,-4,'#ffdb68',3.3),energyGrid=marker('ϟ  SIEĆ',-13,1.2,-1,'#82dfff',2.4),energyHome=marker('⌂  DOM',-3,4.8,-3.5,'#e3f3ff',2.5);
 let power=null,solarPhase=0,gridPhase=0;

 const cwuFlow=motionPoints(50,'#ffb25d',.12),cwuMarker=marker('↻  CYRKULACJA CWU',-7,2.55,6.45,'#ffc079',3.2);
 const evFlow=motionPoints(40,'#8dff8d',.14),evMarker=marker('ϟ  ŁADOWANIE 3,7 kW',-7.35,3.75,-3.6,'#a8ff9b',4.3);
 const evRoute=[V(-9.5,.75,-.55),V(-9.3,.25,-.9),V(-6.20,.25,-1.7),V(-6.0,.62,-2.54)];
 const cableCurve=new T.CatmullRomCurve3(evRoute),cable=new T.Mesh(new T.TubeGeometry(cableCurve,32,.045,6,false),material('#252d35'));scene.add(cable);cable.visible=false;
 const sprinklers=[];for(const [i,[x,z]] of [[-1,10],[6,10],[12,3]].entries()){
   const effect=motionPoints(180,'#bdeeff',.13),arr=Array.from({length:effect.count},(_,j)=>[j%12*Math.PI/6,rand(),1.7+rand()*1.7]);
   const mark=marker('♒  SEKCJA '+(i+1),x,2.15,z,'#a9eaff',3.0);
   cyl(x,.06,z,.09,.12,black);sprinklers.push({x,z,...effect,arr,mark});
 }
 // Name markers shown in the cutaway.
 for(const [id,x,z] of floors){const name={garage:'GARAŻ',kitchen:'KUCHNIA',living:'SALON',bedroom:'SYPIALNIA',bath:'ŁAZIENKA'}[id];const can=document.createElement('canvas');can.width=256;can.height=64;const ctx=can.getContext('2d');ctx.fillStyle='#192127';ctx.globalAlpha=.92;ctx.fillRect(0,0,256,64);ctx.globalAlpha=1;ctx.font='bold 27px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#f7f3e8';ctx.fillText(name,128,32);const spr=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(can),depthTest:false,transparent:true}));spr.position.set(x,1.35,z);spr.scale.set(2.5,.63,1);scene.add(spr);labels.push(spr)}
 let state=null,mode='home',securityOverview=false,followMower=false,manualView=false,target=V(0,0,0),desiredPos=V(23,19,24),look=target.clone(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 camera.position.copy(desiredPos);camera.lookAt(look);
 const closeups={
   'living:sensor':{center:[2.18,detectorHeight,-6.07],camera:[4.6,3.55,-3.75]},
   'home:security':{center:[-1,0,-1],camera:[11,20,19]},
   'living:tv':{center:[6,1.55,-6.25],camera:[7.2,3.8,-1.7]},
   'living:ac':{center:[8.4,2.1,-6.25],camera:[9.5,4.0,-2.4]},
   'kitchen:ac':{center:[1.35,2.1,-6.25],camera:[2.5,4.1,-2.6]},
   'bedroom:ac':{center:[-7,2.1,.4],camera:[-5.8,4.1,4.2]},
   'living:blind':{center:[6,1.45,0],camera:[10,5.1,7.8]},
   'kitchen:blind':{center:[-1.1,1.45,0],camera:[2.1,4.6,6.1]},
   'bedroom:blind':{center:[-4,1.45,2.5],camera:[2.0,4.6,5.2]},
   'garage:gate':{center:[-9.98,1.3,-3.5],camera:[-16,4.7,0.2]}
 };
 function frameMower(){
   const pose=mowerDronePose(mower.position.x,mower.position.z,mower.rotation.y,treeLocations);
   desiredPos.fromArray(pose.position);target.fromArray(pose.target);
 }
 function focus(id,instant=false,detail='room'){mode=id==='tech'?'home':specs[id]?id:'home';securityOverview=mode==='home'&&detail==='security';followMower=mode==='garden'&&detail==='mower';const spec=closeups[mode+':'+detail]||specs[mode];target=V(...spec.center);desiredPos=V(...spec.camera);if(followMower)frameMower();manualView=false;const exteriorMode=(mode==='home'||mode==='garden')&&!securityOverview;roofs.visible=exteriorMode;external.visible=exteriorMode;partitions.visible=!exteriorMode;labels.forEach((l,i)=>l.visible=!exteriorMode&&!securityOverview&&floors[i][0]!==mode);
  // Keep the controlled window and door visible in the cutaway, using the full window frame only.
  for(const [k,b] of Object.entries(blinds))b.shade.parent.visible=true;
  if(instant||reduced){camera.position.copy(desiredPos);look.copy(target);camera.lookAt(look)}
 }
 const weather={day:{sky:'#a6c8df',light:3.3,ambient:2.5,color:'#ffffff'},evening:{sky:'#748398',light:2.0,ambient:1.55,color:'#ffd4a2'},night:{sky:'#131e2f',light:.12,ambient:.32,color:'#a0b7df'}};
 function animateLights(s,k){const w=weather[s.time];scene.background.lerp(new T.Color(w.sky),k);scene.fog.color.copy(scene.background);sun.intensity=lerp(sun.intensity,w.light,k);sun.color.lerp(new T.Color(w.color),k);hemi.intensity=lerp(hemi.intensity,w.ambient,k);
   for(const [id,a] of Object.entries(lamps)){const v=(s.values[id]||0)/100,c=s.colors[id]||a.c;a.mat.emissive.set(c);a.mat.emissiveIntensity=lerp(a.mat.emissiveIntensity,v*3.4,k);a.p.color.set(c);a.p.intensity=lerp(a.p.intensity,v*42,k)}
   for(const [p,m] of gardenSpots){const n=s.values['light.garden_trees']/100;p.intensity=lerp(p.intensity,n*24,k);m.emissiveIntensity=lerp(m.emissiveIntensity,n*2.7,k)}
   for(const m of pathSpots)m.emissiveIntensity=lerp(m.emissiveIntensity,s.values['light.garden_path']/100*3,k);
 }
 function update(s){if(state&&state!==s)resetMowing();state=s;power=energyState(s);
   const showTV=!!s.values['switch.tv']&&mode==='living';
   tvFace.visible=showTV;syncTV(showTV);screenMat.emissiveIntensity=showTV?.25:0;
   for(const [k,o] of Object.entries(signals))o.visible=!!s.values['switch.'+k];
   for(const unit of airUnits){unit.marker.visible=!!s.values[unit.power]&&mode===unit.room;for(const wave of unit.waves)wave.line.visible=unit.marker.visible}
   const energyView=s.room==='tech'&&mode==='home';
   solarFlow.points.visible=energyView&&power.pv>.01;gridFlow.points.visible=energyView&&(power.gridIn+power.gridOut)>.01;
   energyPV.visible=energyView&&s.tier===2;energyGrid.visible=energyHome.visible=energyView;
   cwuFlow.points.visible=cwuMarker.visible=!!s.values['switch.circulation']&&mode==='bath';
   const charge=!!s.values['switch.ev'],exterior=mode==='home'||mode==='garden';
   evFlow.points.visible=evMarker.visible=charge&&(mode==='garage'||exterior);
   cable.visible=charge&&mode==='garage';evMarker.position.y=exterior?4.25:2.20;
   for(const [i,sp] of sprinklers.entries()){sp.points.visible=sp.mark.visible=!!s.values['switch.irrigation'+(i+1)]&&(mode==='home'||mode==='garden');}

   // In cutaway, detach blinds and garage door from hidden exterior while retaining world transforms.
   const cut=securityOverview||mode!=='home'&&mode!=='garden';
   const armed=s.tier===2&&!!s.values['switch.alarm'];
   securityMarker.visible=armed&&mode==='home'&&!securityOverview&&s.room==='home';
   for(const sensor of motionSensors){sensor.assembly.visible=s.tier===2&&cut;sensor.pulse.visible=armed&&cut;sensor.diode.emissiveIntensity=armed?1.5:0;sensor.diode.color.set(armed?'#ff273c':'#6d2428');}
   for(const [id,b] of Object.entries(blinds)){const parent=b.shade.parent; if(cut&&parent.parent===external){scene.attach(parent);parent.userData.cutWindow=true;}else if(!cut&&parent.userData.cutWindow){external.attach(parent);parent.userData.cutWindow=false}parent.visible=!cut||id==='cover.'+mode;}
   if(cut&&doors.garage.parent===external)scene.attach(doors.garage);else if(!cut&&doors.garage.parent===scene)external.attach(doors.garage);doors.garage.visible=!cut||mode==='garage';
 }
 const ray=new T.Raycaster(),ndc=new T.Vector2(),surface=renderer.domElement;
 function manualGesture(g){
   if(!manualView){
     // Take over the current rendered pose, not the destination of an in-progress scene.
     followMower=false;manualView=true;desiredPos.copy(camera.position);target.copy(look);onNavigate();
   }
   const {width,height}=surface.getBoundingClientRect();
   const next=transformView({position:desiredPos.toArray(),target:target.toArray(),fov:camera.fov,width,height},g);
   target.fromArray(next.target);desiredPos.fromArray(next.position);
   camera.position.copy(desiredPos);look.copy(target);camera.lookAt(look);
 }
 installNavigation(surface,{keyboardTarget:host,gesture:manualGesture,tap:e=>{
   const r=surface.getBoundingClientRect();
   ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
   camera.updateMatrixWorld(true);ray.setFromCamera(ndc,camera);
   // Recognise a direct tap on the mower in either exterior view. The extra
   // screen-space hit radius makes the small robot tappable on a phone.
   if(state?.tier===2&&(mode==='garden'||mode==='home')){
     mower.updateWorldMatrix(true,true);
     const centre=mower.position.clone().add(V(0,.18,0)).project(camera);
     const nearTap=centre.z>=-1&&centre.z<=1&&Math.hypot((ndc.x-centre.x)*r.width/2,(ndc.y-centre.y)*r.height/2)<=15;
     const robotHit=ray.intersectObject(mower,true)[0];
     if(robotHit||nearTap){
       const obstacle=ray.intersectObjects([roofs,external],true)[0];
       const distance=robotHit?.distance??camera.position.distanceTo(mower.position);
       if(!obstacle||obstacle.distance>=distance-.1){selectRoom('garden','mower');return}
     }
   }
   const hit=ray.intersectObjects(roomMeshes)[0];if(hit)selectRoom(hit.object.userData.room);
 }});
 host.classList.add('model-interactive');
 const resize=()=>{const {width,height}=host.getBoundingClientRect();if(!width||!height)return;renderer.setSize(width,height,false);camera.aspect=width/height;camera.fov=width/height<1?55:width/height>2?47:42;camera.updateProjectionMatrix()};new ResizeObserver(resize).observe(host);resize();
 let prev=performance.now(),clock=0;
 function frame(now){
   const elapsed=Math.max(0,(now-prev)/1000),dt=Math.min(.05,elapsed);prev=now;clock+=dt;const smooth=reduced?1:1-Math.exp(-Math.min(.5,elapsed)*3.3);
   if(state){
     animateLights(state,smooth);animatePool(state,Math.min(.15,elapsed));
     for(const [id,b] of Object.entries(blinds)){const h=Math.max(.035,b.full*(1-state.values[id]/100));b.shade.scale.y=lerp(b.shade.scale.y,h,smooth);b.shade.position.y=b.base-b.shade.scale.y/2}
     const gateHeight=Math.max(.035,1-state.values['cover.garage']/100);
     doors.garage.scale.y=lerp(doors.garage.scale.y,gateHeight,smooth);doors.garage.position.y=2.61-1.30*doors.garage.scale.y;
     const mowing=!!state.values['switch.mower'],oldX=mowingState.x,oldZ=mowingState.z;
     if(!reduced){advanceMowing(mowingState,mowing,dt);paintMownGrass()}
     mower.position.set(mowingState.x,0,mowingState.z);mower.rotation.y=mowingState.heading;
     const wheelTravel=Math.hypot(mowingState.x-oldX,mowingState.z-oldZ);
     for(const w of mowerWheels)w.rotation.x+=wheelTravel/.113;
     mowerLED.emissiveIntensity=mowing?1.8:.65;
     const phase=reduced?0:clock;
     const pulseLevel=reduced?.8:.55+.45*Math.sin(phase*Math.PI*1.6);
     for(const sensor of motionSensors)if(sensor.pulse.visible){sensor.diode.emissiveIntensity=.9+pulseLevel*2.7;sensor.pulse.scale.setScalar(.65+pulseLevel*.9);sensor.halo.opacity=.32+pulseLevel*.46;}
     if(tvFace.visible&&tv.currentTime!==lastTvFrame){paintTV();lastTvFrame=tv.currentTime}
     for(const unit of airUnits)if(unit.marker.visible)unit.waves.forEach(({line,pos},i)=>{
       for(let j=0;j<40;j++){const u=j/39,k=j*3;pos[k]=unit.x+(i-2)*(.12+u*.19)+Math.sin(u*9-phase*4+i*.35)*(.06+u*.12);pos[k+1]=2.48-u*1.38+Math.sin(u*10-phase*4+i*.25)*.065;pos[k+2]=unit.z+.21+u*2.35;}
       line.geometry.attributes.position.needsUpdate=true;
     });
     if(power){solarPhase+=dt*(.15+power.pv*.17);gridPhase+=dt*(.15+(power.gridIn+power.gridOut)*.17);
       if(solarFlow.points.visible)fillPoints(solarFlow,j=>{const u=(j/36+solarPhase)%1,p=pvRoute.getPointAt(u);return [p.x,p.y,p.z]});
       if(gridFlow.points.visible)fillPoints(gridFlow,j=>{let u=(j/36+gridPhase)%1;if(power.gridOut>0)u=1-u;const p=gridRoute.getPointAt(u);return [p.x,p.y,p.z]});
     }
     if(cwuFlow.points.visible)fillPoints(cwuFlow,j=>{const a=(j/50+phase*.42)*Math.PI*2;return [-7+Math.cos(a)*1.25,1.3+Math.sin(a*2)*.22,6.45+Math.sin(a)*.95]});
     if(evFlow.points.visible)fillPoints(evFlow,j=>{const u=(j/40+phase*.45)%1;if(mode==='garage'){const p=cableCurve.getPointAt(u);return [p.x,p.y+.065,p.z]}return [-7.35+Math.cos(u*Math.PI*2)*1.15,3.55+Math.sin(u*Math.PI)*.65,-3.6+Math.sin(u*Math.PI*2)*1.6]});
     sprinklers.forEach(s=>{if(s.points.visible)fillPoints(s,j=>{const [a,p,r]=s.arr[j],u=(p+phase*.85)%1;return [s.x+Math.cos(a+phase*.18)*r*u,.15+Math.sin(u*Math.PI)*1.65,s.z+Math.sin(a+phase*.18)*r*u]})});

     
   }
   if(followMower)frameMower();
   camera.position.lerp(desiredPos,smooth);look.lerp(target,smooth);camera.lookAt(look);
   renderer.render(scene,camera);requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);return {software:!!renderer.isSoftware,focus(id,instant,detail){focus(id,instant,detail);if(state)update(state)},update};
}
