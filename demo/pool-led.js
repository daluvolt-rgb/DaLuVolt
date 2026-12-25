// One reversible, smoothly eased sweep per on/off transition, shared by both renderers.
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
const ease=t=>t*t*(3-2*t);
export function createPoolLED(count,target){
 const level=clamp(target);
 return {levels:new Float32Array(count).fill(level),glow:new Float32Array(count),from:new Float32Array(count).fill(level),target:level,elapsed:0,duration:0,sweep:false};
}
export function advancePoolLED(s,target,dt,reduced=false){
 target=clamp(target);
 if(target!==s.target){
   s.from.set(s.levels);s.sweep=(s.target===0)!==(target===0);
   s.target=target;s.elapsed=0;s.duration=s.sweep?2.75:.34;
 }
 if(reduced||s.duration===0){s.levels.fill(s.target);s.glow.fill(0);s.duration=0;return;}
 s.elapsed=Math.min(s.duration,s.elapsed+Math.max(0,dt));
 const fade=s.sweep?.40:s.duration,travel=s.duration-fade;
 for(let i=0;i<s.levels.length;i++){
   const t=clamp((s.elapsed-travel*i/Math.max(1,s.levels.length-1))/fade);
   const from=s.from[i];s.levels[i]=from+(s.target-from)*ease(t);
   // A short, smooth comet head follows the advancing edge; no strobing.
   s.glow[i]=s.sweep&&Math.abs(from-s.target)>.01?Math.sin(Math.PI*t)*.48*Math.max(from,s.target):0;
 }
 if(s.elapsed>=s.duration){s.levels.fill(s.target);s.glow.fill(0);s.duration=0;}
}
