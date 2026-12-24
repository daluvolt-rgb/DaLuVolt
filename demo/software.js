// CPU fallback for browsers without WebGL: render the same Three.js geometry to Canvas2D.
export function createSoftwareRenderer(T) {
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw new Error('Canvas 2D unavailable');
  let width=1,height=1,dpr=1,last=0;
  const sunDir=new T.Vector3(-.4,.85,.35).normalize(),p=new T.Vector3(),v=new T.Vector3(),mvp=new T.Matrix4(),normal=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3(),center=new T.Vector3();
  const srgb=x=>Math.round(255*Math.max(0,Math.min(1,x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055)));
  const cssColor=(c,k=1,e=null,em=0,light=[0,0,0])=>'rgb('+[c.r,c.g,c.b].map((x,i)=>srgb(x*(k+light[i])+((e?[e.r,e.g,e.b][i]:0)*em))).join(',')+')';
  function projected(w,camera){p.copy(w).applyMatrix4(camera.matrixWorldInverse);if(p.z>-.13)return null;const depth=-p.z;p.applyMatrix4(camera.projectionMatrix);return {x:(p.x*.5+.5)*width,y:(.5-p.y*.5)*height,z:depth}}
  function setSize(w,h){width=w;height=h;canvas.width=Math.max(1,Math.floor(w*dpr));canvas.height=Math.max(1,Math.floor(h*dpr));canvas.style.width=w+'px';canvas.style.height=h+'px'}
  function render(scene,camera){
    const t=performance.now();if(t-last<32)return;last=t;
    scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle=cssColor(scene.background||new T.Color('#718795'));ctx.fillRect(0,0,width,height);
    const faces=[],sprites=[],particles=[],screens=[],lines=[],lights=[];const near=camera.near+.001,forward=camera.getWorldDirection(new T.Vector3());
    const depthOf=point=>forward.dot(point.clone().sub(camera.position));
    // Clip triangles straddling the near plane instead of dropping the entire surface.
    function clipNear(poly){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=depthOf(a),db=depthOf(b),insideA=da>=near,insideB=db>=near;if(insideA)out.push(a);if(insideA!==insideB)out.push(a.clone().lerp(b,(near-da)/(db-da)));}return out;}let ambient=.9,directional=1;
    scene.traverseVisible(o=>{if(o.isHemisphereLight)ambient=o.intensity;if(o.isDirectionalLight)directional=o.intensity;if(o.isPointLight&&o.intensity>.01)lights.push({p:o.getWorldPosition(new T.Vector3()),c:o.color,i:o.intensity,d:o.distance||8})});
    scene.traverseVisible(o=>{
      if(o.isSprite){const q=projected(o.getWorldPosition(new T.Vector3()),camera);if(q&&o.material.map?.image)sprites.push({q,image:o.material.map.image,s:o.scale});return}
      if(o.isLine){const a=o.geometry.attributes.position,pts=[];for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);pts.push(projected(p.clone(),camera))}lines.push({pts,c:cssColor(o.material.color)});return}
      if(o.isPoints){const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const q=projected(p.clone(),camera);if(q)particles.push({q,c:cssColor(o.material.color),size:o.material.size||.07})}return}
      if(!o.isMesh||!o.geometry?.attributes.position||Array.isArray(o.material))return;
      const mat=o.material;if(mat.visible===false||mat.opacity===0)return;
      if(o.userData.videoScreen&&mat.map?.image){
        const w=o.geometry.parameters.width/2,h=o.geometry.parameters.height/2;
        const corners=[[-w,h],[w,h],[w,-h],[-w,-h]].map(([x,y])=>projected(new T.Vector3(x,y,0).applyMatrix4(o.matrixWorld),camera));
        if(corners.every(Boolean))screens.push({corners,image:mat.map.image});
        return;
      }
      const a=o.geometry.attributes.position,index=o.geometry.index,world=[],screen=[];
      for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);world.push(v.clone());screen.push(projected(v,camera))}
      const count=index?index.count:a.count;
      for(let j=0;j<count;j+=3){
        const ia=index?index.getX(j):j,ib=index?index.getX(j+1):j+1,ic=index?index.getX(j+2):j+2,A=screen[ia],B=screen[ib],C=screen[ic];
        if(A&&B&&C&&(Math.max(A.x,B.x,C.x)<-5||Math.min(A.x,B.x,C.x)>width+5||Math.max(A.y,B.y,C.y)<-5||Math.min(A.y,B.y,C.y)>height+5))continue;
        if(!A&&!B&&!C)continue;
        ab.subVectors(world[ib],world[ia]);ac.subVectors(world[ic],world[ia]);normal.crossVectors(ab,ac).normalize();center.copy(world[ia]).add(world[ib]).add(world[ic]).multiplyScalar(1/3);
        if(normal.dot(v.subVectors(camera.position,center))<=0&&mat.side!==T.DoubleSide)continue;
        let intensity=.11+ambient*.22+Math.max(0,normal.dot(sunDir))*directional*.24;
        const lc=[0,0,0];for(const l of lights){const dist=l.p.distanceTo(center);if(dist>l.d)continue;const q=Math.min(.85,l.i/(14+dist*dist*4))*.45;lc[0]+=q*l.c.r;lc[1]+=q*l.c.g;lc[2]+=q*l.c.b}
        const c=mat.color||new T.Color('#aaaaaa'),color=cssColor(c,intensity,mat.emissive,(mat.emissiveIntensity||0)*.25,lc),alpha=mat.transparent?mat.opacity:1;
        const wa=world[ia],wb=world[ib],wc=world[ic],floor=!o.userData.aboveFloor&&Math.max(wa.y,wb.y,wc.y)<=.22;
        // Flat terrain and slabs must be painted below furniture regardless of their enormous triangles' centroid.
        const push=(a,b,c,pa,pb,pc,depth=0)=>{
          if(!pa||!pb||!pc)return;
          if(!floor&&depth<6){
            const ab=a.distanceToSquared(b),bc=b.distanceToSquared(c),ca=c.distanceToSquared(a),long=Math.max(ab,bc,ca);
            // Split broad architectural faces for correct ordering against windows, roof panels and furniture.
            if(long>5.0){
              if(long===ab){const mid=a.clone().lerp(b,.5),pm=projected(mid,camera);push(a,mid,c,pa,pm,pc,depth+1);push(mid,b,c,pm,pb,pc,depth+1)}
              else if(long===bc){const mid=b.clone().lerp(c,.5),pm=projected(mid,camera);push(a,b,mid,pa,pb,pm,depth+1);push(a,mid,c,pa,pm,pc,depth+1)}
              else {const mid=c.clone().lerp(a,.5),pm=projected(mid,camera);push(a,b,mid,pa,pb,pm,depth+1);push(mid,b,c,pm,pb,pc,depth+1)}
              return
            }
          }
          faces.push({A:pa,B:pb,C:pc,z:(pa.z+pb.z+pc.z)/3,c:color,alpha,floor,y:(a.y+b.y+c.y)/3})
        };
        if(A&&B&&C){push(wa,wb,wc,A,B,C)}
        else{
          const poly=clipNear([wa,wb,wc]);
          for(let k=1;k+1<poly.length;k++)push(poly[0],poly[k],poly[k+1],projected(poly[0],camera),projected(poly[k],camera),projected(poly[k+1],camera));
        }
      }
    });
    faces.sort((a,b)=>a.floor!==b.floor?(a.floor?-1:1):a.floor?(a.y-b.y||b.z-a.z):b.z-a.z);
    ctx.lineJoin='round';ctx.lineWidth=.55;
    for(const f of faces){ctx.globalAlpha=f.alpha;ctx.fillStyle=f.c;ctx.strokeStyle=f.c;ctx.beginPath();ctx.moveTo(f.A.x,f.A.y);ctx.lineTo(f.B.x,f.B.y);ctx.lineTo(f.C.x,f.C.y);ctx.closePath();ctx.fill();if(f.alpha>=.98)ctx.stroke()}
    // Map the TV canvas to the projected screen with two clipped affine triangles.
    ctx.globalAlpha=1;
    for(const {corners:[tl,tr,br,bl],image} of screens){
      const w=image.width,h=image.height;
      const tri=(a,b,c,origin,hx,vy)=>{
        ctx.save();ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.lineTo(c.x,c.y);ctx.closePath();ctx.clip();
        ctx.transform(hx.x/w,hx.y/w,vy.x/h,vy.y/h,origin.x,origin.y);ctx.drawImage(image,0,0);ctx.restore();
      };
      tri(tl,tr,bl,tl,{x:tr.x-tl.x,y:tr.y-tl.y},{x:bl.x-tl.x,y:bl.y-tl.y});
      tri(br,bl,tr,{x:tr.x+bl.x-br.x,y:tr.y+bl.y-br.y},{x:br.x-bl.x,y:br.y-bl.y},{x:br.x-tr.x,y:br.y-tr.y});
    }
    ctx.globalAlpha=.85;ctx.lineWidth=2.4;ctx.lineCap='round';for(const {pts,c} of lines){ctx.strokeStyle=c;ctx.beginPath();let started=false;for(const q of pts){if(!q){started=false;continue}if(!started){ctx.moveTo(q.x,q.y);started=true}else ctx.lineTo(q.x,q.y)}ctx.stroke()}
    ctx.globalAlpha=.9;for(const {q,c,size} of particles){ctx.fillStyle=c;ctx.beginPath();ctx.arc(q.x,q.y,Math.max(1.05,Math.min(4,size*height/(2*Math.tan(camera.fov*Math.PI/360)*q.z))),0,Math.PI*2);ctx.fill()}
    ctx.globalAlpha=1;for(const {q,image,s} of sprites){const scale=height/(2*Math.tan(camera.fov*Math.PI/360)*q.z),w=s.x*scale,h=s.y*scale;ctx.drawImage(image,q.x-w/2,q.y-h/2,w,h)}
  }
  return {domElement:canvas,setPixelRatio(r){dpr=Math.min(r,1.25)},setSize,render,shadowMap:{},isSoftware:true};
}
