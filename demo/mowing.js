// The mower cuts only while moving along a row, not during transit or turns.
export const DOCK={x:13,z:10};
export const ROW_WIDTH=.48;
export const ROWS=Array.from({length:8},(_,i)=>({from:i%2?-5.5:9.9,to:i%2?9.9:-5.5,z:8.1+i*ROW_WIDTH}));
export function createMowing(){
  return {...DOCK,heading:0,phase:'dock',row:0,distance:0,cut:ROWS.map(()=>0)};
}
const move=(m,x,z,speed,dt)=>{
  const dx=x-m.x,dz=z-m.z,len=Math.hypot(dx,dz);
  if(len<.00001){m.x=x;m.z=z;return true}
  const angle=Math.atan2(dx,dz);
  const delta=Math.atan2(Math.sin(angle-m.heading),Math.cos(angle-m.heading));
  m.heading+=Math.max(-dt*5,Math.min(dt*5,delta));
  const step=Math.min(len,speed*dt);
  m.x+=dx*step/len;m.z+=dz*step/len;
  return step>=len;
};
export function advanceMowing(m,enabled,dt){
  if(dt<=0)return;
  if(!enabled){
    if(m.phase==='dock')return;
    m.phase='return';
    if(move(m,DOCK.x,DOCK.z,2.4,dt)){m.phase='dock';m.heading=0;}
    return;
  }
  if(m.phase==='dock'||m.phase==='return')m.phase='approach';
  const row=ROWS[m.row],dir=Math.sign(row.to-row.from);
  if(m.phase==='approach'){
    if(move(m,row.from+dir*m.distance,row.z,2.4,dt))m.phase='cut';
    return;
  }
  const done=move(m,row.to,row.z,2.55,dt);
  m.distance=Math.min(Math.abs(row.to-row.from),Math.abs(m.x-row.from));
  m.cut[m.row]=Math.max(m.cut[m.row],m.distance);
  if(done){m.row=(m.row+1)%ROWS.length;m.distance=0;m.phase='approach'}
}
