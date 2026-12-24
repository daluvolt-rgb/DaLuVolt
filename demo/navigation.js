// Device-independent camera math and pointer gesture handling (no Three.js dependency).
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,n)=>a.map(v=>v*n);
const length=a=>Math.hypot(...a),clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const unit=a=>mul(a,1/(length(a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Aerial chase shot: the mower is ahead of the optical centre, so its freshly
// cut track has room in the foreground. Heading is the model's Y rotation.
export function mowerDronePose(x,z,heading,trees=[]){
 const fx=Math.sin(heading),fz=Math.cos(heading),rx=fz,rz=-fx;
 // Raise and shorten the chase rig smoothly near tree crowns. Test the
 // horizontal sight corridor; the stricter clearance avoids painter overlap.
 const dx=-fx*3.2+rx*.38,dz=-fz*3.2+rz*.38,den=dx*dx+dz*dz;
 let risk=0;
 for(const [tx,tz,h] of trees){
   const t=clamp(((tx-x)*dx+(tz-z)*dz)/den,0,1);
   const gap=Math.hypot(tx-x-t*dx,tz-z-t*dz)-h*.48;
   const near=clamp((1.1-gap)/1.1,0,1);risk=Math.max(risk,near*near*(3-2*near));
 }
 const back=3.2-1.95*risk,height=3.8+1.55*risk;
 return {
   position:[x-fx*back+rx*.38,height,z-fz*back+rz*.38],
   target:[x-fx*(.82-.25*risk),.06,z-fz*(.82-.25*risk)]
 };
}
export function transformView({position,target,fov,width,height},gesture){
 const offset=sub(position,target),distance=length(offset)||1;
 const direction=unit(offset),right=unit(cross([0,1,0],direction)),up=unit(cross(direction,right));
 let nextOffset=offset,nextTarget=target.slice();
 if(gesture.kind==='orbit'){
   const azimuth=Math.atan2(offset[0],offset[2])-gesture.dx*.008;
   const elevation=clamp(Math.asin(clamp(offset[1]/distance,-1,1))+gesture.dy*.006,.20,1.43);
   nextOffset=[distance*Math.cos(elevation)*Math.sin(azimuth),distance*Math.sin(elevation),distance*Math.cos(elevation)*Math.cos(azimuth)];
 }else{
   const nextDistance=clamp(distance*(gesture.factor??1),1.25,68);
   // Use the terrain intersection for zoom anchoring when it lies within the plot.
   // Preserve the actual point under the fingers rather than a tilted plane through the house.
   const pixelScale=2*Math.tan(fov*Math.PI/360)/Math.max(1,height);
   const from=gesture.from||[width/2,height/2],to=gesture.to||from;
   const ray=add(mul(direction,-1),add(mul(right,(from[0]-width/2)*pixelScale),mul(up,-(from[1]-height/2)*pixelScale)));
   const groundDepth=ray[1]<-.015?-position[1]/ray[1]:-1;
   const hit=add(position,mul(ray,groundDepth));
   const groundValid=groundDepth>.65&&groundDepth<distance*3&&Math.abs(hit[0])<19&&hit[2]>-15&&hit[2]<19;
   const depth=gesture.kind==='zoom'&&groundValid?groundDepth:distance;
   const anchor=add(position,mul(ray,depth)),ratio=nextDistance/distance;
   const newDepth=depth*ratio;
   const newCamera=add(add(anchor,mul(sub(position,anchor),ratio)),add(mul(right,(from[0]-to[0])*pixelScale*newDepth),mul(up,(to[1]-from[1])*pixelScale*newDepth)));
   nextOffset=mul(direction,nextDistance);
   nextTarget=sub(newCamera,nextOffset);

 }
 // Prevent drifting outside the plot or diving under the terrain.
 nextTarget=[clamp(nextTarget[0],-19,19),clamp(nextTarget[1],0,7),clamp(nextTarget[2],-15,19)];
 const nextPosition=add(nextTarget,nextOffset);
 if(nextPosition[1]<.65)nextPosition[1]=.65;
 return {position:nextPosition,target:nextTarget};
}

export function installNavigation(surface,{gesture,tap,keyboardTarget=surface}){
 const pointers=new Map();let manipulated=false,panMode=false;
 const point=e=>{const r=surface.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 const center=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const span=(a,b)=>Math.max(8,Math.hypot(a[0]-b[0],a[1]-b[1]));
 function down(e){
   if(e.pointerType==='mouse'&&![0,1,2].includes(e.button))return;
   if(pointers.size===0){manipulated=false;panMode=e.button===1||e.button===2||e.shiftKey;}
   pointers.set(e.pointerId,point(e));
   if(pointers.size>1)manipulated=true; // Never treat a pinch as a room tap.
   surface.setPointerCapture?.(e.pointerId);
 }
 function move(e){
   const old=pointers.get(e.pointerId);if(!old)return;
   const next=point(e),dx=next[0]-old[0],dy=next[1]-old[1];
   if(pointers.size===1){
     if(!manipulated&&Math.hypot(dx,dy)<4)return;
     manipulated=true;pointers.set(e.pointerId,next);
     gesture(panMode?{kind:'pan',from:old,to:next}:{kind:'orbit',dx,dy});
   }else{
     const ids=[...pointers.keys()].slice(0,2);
     if(!ids.includes(e.pointerId)){pointers.set(e.pointerId,next);return;}
     const a=pointers.get(ids[0]),b=pointers.get(ids[1]);pointers.set(e.pointerId,next);
     const c=pointers.get(ids[0]),d=pointers.get(ids[1]);
     manipulated=true;
     gesture({kind:'zoom',factor:span(a,b)/span(c,d),from:center(a,b),to:center(c,d)});
   }
 }
 function end(e,allowTap){
   if(!pointers.has(e.pointerId))return;
   const isTap=allowTap&&pointers.size===1&&!manipulated&&!panMode;
   pointers.delete(e.pointerId);
   if(isTap)tap(e);
   if(!pointers.size){manipulated=false;panMode=false}
 }
 surface.addEventListener('pointerdown',down);
 surface.addEventListener('pointermove',move);
 surface.addEventListener('pointerup',e=>end(e,true));
 surface.addEventListener('pointercancel',e=>end(e,false));
 surface.addEventListener('lostpointercapture',e=>end(e,false));
 surface.addEventListener('contextmenu',e=>e.preventDefault());
 surface.addEventListener('wheel',e=>{
   e.preventDefault();
   const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?surface.clientHeight:1);
   const at=point(e);
   gesture({kind:'zoom',factor:Math.exp(clamp(delta,-240,240)*.002),from:at,to:at});
 },{passive:false});
 keyboardTarget.addEventListener('keydown',e=>{
   const w=surface.clientWidth,h=surface.clientHeight,c=[w/2,h/2];
   if(e.key==='+'||e.key==='='||e.key==='-'){e.preventDefault();gesture({kind:'zoom',factor:e.key==='-'?1.18:1/1.18,from:c,to:c});return}
   const d={ArrowLeft:[-32,0],ArrowRight:[32,0],ArrowUp:[0,-32],ArrowDown:[0,32]}[e.key];if(!d)return;
   e.preventDefault();gesture(e.shiftKey?{kind:'orbit',dx:d[0],dy:d[1]}:{kind:'pan',from:c,to:[c[0]+d[0],c[1]+d[1]]});
 });
}
