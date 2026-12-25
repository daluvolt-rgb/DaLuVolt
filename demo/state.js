export const PACKAGES=['Essential','Comfort','Exclusive'];
export const ROOMS=[
 {id:'home',name:'Cały dom',icon:'⌂'}, {id:'kitchen',name:'Kuchnia',icon:'◫'},
 {id:'living',name:'Salon',icon:'▣'}, {id:'bedroom',name:'Sypialnia',icon:'☾'},
 {id:'bath',name:'Łazienka',icon:'◉'}, {id:'garage',name:'Garaż',icon:'▥'},
 {id:'garden',name:'Ogród',icon:'❀'}, {id:'tech',name:'Energia',icon:'ϟ'}
];
const D=(id,room,name,kind,tier,initial=0,extra={})=>({id,room,name,kind,tier,initial,...extra});
export const AC_ZONES=[
 {room:'living',id:'climate.ac',power:'switch.ac',current:25,base:.30,rate:.16},
 {room:'kitchen',id:'climate.ac_kitchen',power:'switch.ac_kitchen',current:25.5,base:.22,rate:.12},
 {room:'bedroom',id:'climate.ac_bedroom',power:'switch.ac_bedroom',current:24,base:.22,rate:.12}
];
const acDevices=room=>{const z=AC_ZONES.find(z=>z.room===room);return [
 D(z.power,room,'Klimatyzacja','switch',1,0,{internal:true}),
 D(z.id,room,'Klimatyzacja','climate',1,23,{min:16,max:30,step:.5,power:z.power,current:z.current})
]};
export const DEVICES=[
 D('light.kitchen_main','kitchen','Światło centralne','light',0,65),
 D('light.kitchen_led','kitchen','LED pod szafkami','light',0,40,{color:'#ffd5a1'}),
 D('cover.kitchen','kitchen','Roleta','cover',1,80),
 ...acDevices('kitchen'),
 D('light.living_main','living','Światło centralne','light',0,35),
 D('light.living_led','living','LED przy telewizorze','light',0,30,{color:'#62a5ff'}),
 D('cover.living','living','Rolety salonu','cover',1,80),
 D('switch.tv','living','Telewizor','switch',0,0),
 ...acDevices('living'),
 D('light.bedroom_main','bedroom','Światło centralne','light',0,40),
 D('light.bedroom_led','bedroom','LED przy łóżku','light',0,25,{color:'#ffbe82'}),
 D('cover.bedroom','bedroom','Roleta sypialni','cover',1,70),
 ...acDevices('bedroom'),
 D('light.bath_main','bath','Światło łazienki','light',0,0),
 D('switch.circulation','bath','Cyrkulacja CWU','switch',1,1),
 D('light.garage_main','garage','Światło garażu','light',0,0),
 D('cover.garage','garage','Brama garażowa','cover',2,0),
 D('light.garden_trees','garden','Podświetlenie drzew','light',2,65),
 D('light.garden_pool','garden','Oświetlenie basenu','light',2,60,{color:'#70caff'}),
 D('light.garden_path','garden','Taras i ścieżki','light',2,50),
 D('switch.irrigation1','garden','Podlewanie – sekcja 1','switch',2,0),
 D('switch.irrigation2','garden','Podlewanie – sekcja 2','switch',2,0),
 D('switch.irrigation3','garden','Podlewanie – sekcja 3','switch',2,0),
 D('switch.mower','garden','Robot koszący','switch',2,0),
 D('switch.alarm','home','Alarm · czujki ruchu','switch',2,0),
 D('switch.heating','tech','Ogrzewanie podłogowe','switch',1,1,{internal:true}),
 D('climate.heating','tech','Ogrzewanie podłogowe','climate',1,22,{min:16,max:28,step:.5,current:21}),
 D('switch.ev','tech','Ładowanie samochodu','switch',2,0)
];
export const BY_ID=Object.fromEntries(DEVICES.map(d=>[d.id,d]));
const GARDEN_LIGHTS=DEVICES.filter(d=>d.room==='garden'&&d.kind==='light');
const WINDOW_COVERS=DEVICES.filter(d=>d.kind==='cover'&&d.room!=='garage');
// Only an actual indoor activation signals presence, not a garden light, HVAC setpoint,
 // background heating or a refresh of an already active device.
 const PRESENCE_DEVICES=new Set([
   ...DEVICES.filter(d=>d.kind==='light'&&d.room!=='garden').map(d=>d.id),
   'switch.tv',...AC_ZONES.map(z=>z.power)
 ]);
export const SCENES=[
 {id:'sleep',name:'Idę spać',icon:'☾',room:'home',time:'night'},
 {id:'cinema',name:'Kino / TV',icon:'▣',room:'living',time:'night'},
 {id:'away',name:'Wychodzę',icon:'↗',room:'home'}
];
export const TIMES={day:'08:00 · Dzień',evening:'17:30 · Wieczór',night:'23:00 · Noc'};
export function createState(tier=2){return {tier,room:'home',time:'evening',scene:null,values:Object.fromEntries(DEVICES.map(d=>[d.id,d.tier<=tier?d.initial:0])),colors:Object.fromEntries(DEVICES.filter(d=>d.color).map(d=>[d.id,d.color])),gardenLevels:Object.fromEntries(GARDEN_LIGHTS.map(d=>[d.id,d.initial]))}}
export function setValue(state,id,val){
 const d=BY_ID[id];if(!d||d.tier>state.tier)return false;
 if(d.kind==='climate'&&!Number.isFinite(Number(val)))return false;
 const v=d.kind==='climate'?Math.max(d.min,Math.min(d.max,Math.round(Number(val)/d.step)*d.step)):d.kind==='switch'?(Number(val)?1:0):Math.max(0,Math.min(100,Number(val)||0));
 if(id.startsWith('switch.irrigation')&&v){state.values['switch.mower']=0;for(const k of Object.keys(state.values))if(k.startsWith('switch.irrigation'))state.values[k]=0}
 if(id==='switch.mower'&&v){for(const k of Object.keys(state.values))if(k.startsWith('switch.irrigation'))state.values[k]=0}
 // Last requested thermal mode wins; keep the other thermostat's saved setpoint.
 if(id==='switch.heating'&&v||id==='climate.heating'&&v>d.current){
   state.values['switch.heating']=1;
   for(const z of AC_ZONES)state.values[z.power]=0;
 }
 if(v&&AC_ZONES.some(z=>z.power===id))state.values['switch.heating']=0;
 const presence=state.tier>=BY_ID['switch.circulation'].tier&&PRESENCE_DEVICES.has(id)&&v>0&&!state.values[id];
 state.values[id]=v;
 if(d.room==='garden'&&d.kind==='light'&&v>0){state.gardenLevels??={};state.gardenLevels[id]=v;}
 if(presence)state.values['switch.circulation']=1;
 return true;
}
export function setTier(state,tier){
 const oldTier=state.tier;state.tier=tier;for(const d of DEVICES){if(d.tier>tier)state.values[d.id]=0;else if((d.kind==='climate'||d.id==='switch.heating')&&d.tier>oldTier)state.values[d.id]=d.initial;}
 if(oldTier<1&&tier>=1)state.values['switch.circulation']=Number([...PRESENCE_DEVICES].some(id=>state.values[id]>0));
}
export function setTime(state,time){if(!TIMES[time])return;state.time=time;}
 // The manual day-mode controls are independent of scene lighting rules.
 // Cinema may therefore set night visually without overriding the outdoor lights.
 export function applyDayMode(state,time){
   if(!TIMES[time])return false;
   setTime(state,time);
   for(const d of GARDEN_LIGHTS)setValue(state,d.id,time==='day'?0:state.gardenLevels?.[d.id]||d.initial);
   if(time==='day'||time==='night')for(const d of WINDOW_COVERS)setValue(state,d.id,time==='day'?100:0);
   return true;
 }
// A single source of truth for both cinematic playback and instant scene application.
// Skip actions already in their target state and unavailable functions.
export function sceneSteps(state,id){
 const sc=SCENES.find(s=>s.id===id);if(!sc||sc.tier>state.tier)return [];
 const steps=[];
 const add=(room,detail,label,changes)=>{const actions=changes.filter(([key,v])=>BY_ID[key].tier<=state.tier&&state.values[key]!==v);if(actions.length)steps.push({room,detail,label,actions})};
 const light=(room,v)=>DEVICES.filter(d=>d.room===room&&d.kind==='light').map(d=>[d.id,v]);
 const offLights=(room,label)=>add(room,'room',label,light(room,0));
 const blind=(room,label)=>add(room,'blind',label,[['cover.'+room,0]]);
 if(id!=='away')add('home','room','Alarm · rozbrajam ochronę wnętrza',[['switch.alarm',0]]);
 if(sc.time&&state.time!==sc.time)steps.push({room:'home',detail:'room',label:'Zapada noc',time:sc.time,actions:[]});
 if(id==='cinema'){
   add('bath','room','Łazienka · uruchamiam cyrkulację CWU',[['switch.circulation',1]]);
   for(const room of ['kitchen','bedroom','bath','garage'])offLights(room,ROOMS.find(r=>r.id===room).name+' · gaszę światła');
   for(const z of AC_ZONES.filter(z=>z.room!=='living'))add(z.room,'ac',ROOMS.find(r=>r.id===z.room).name+' · wyłączam klimatyzację',[[z.power,0]]);
   blind('living','Salon · zamykam rolety');
   add('living','room','Salon · światło centralne OFF, LED 40%',[['light.living_main',0],['light.living_led',40]]);
   add('living','ac','Salon · klimatyzacja 24°C',[['climate.ac',24],['switch.ac',1]]);
   add('living','tv','Salon · włączam telewizor',[['switch.tv',1]]);
 }else{
   add('living','tv','Salon · wyłączam telewizor',[['switch.tv',0]]);
   for(const z of AC_ZONES)add(z.room,'ac',ROOMS.find(r=>r.id===z.room).name+' · wyłączam klimatyzację',[[z.power,0]]);
   offLights('living','Salon · gaszę światła');blind('living','Salon · zamykam rolety');
   offLights('kitchen','Kuchnia · gaszę światła');blind('kitchen','Kuchnia · zamykam roletę');
   offLights('bedroom','Sypialnia · gaszę światła');blind('bedroom','Sypialnia · zamykam roletę');
   offLights('bath','Łazienka · gaszę światło');
   add('bath','room','Łazienka · wyłączam cyrkulację',[['switch.circulation',0]]);
   offLights('garage','Garaż · gaszę światło');
   add('garage','gate','Garaż · zamykam bramę',[['cover.garage',0]]);
   if(id==='away')add('tech','room','Energia · ogrzewanie podłogowe 18°C',[['climate.heating',18],['switch.heating',1]]);
   if(id==='sleep')add('garden','room','Ogród · włączam oświetlenie',light('garden',65));
   else {
     const dark=state.time!=='day';
     add('garden','room',dark?'Ogród · pozostawiam oświetlenie ścieżek i drzew':'Ogród · gaszę oświetlenie',[
       ['light.garden_trees',dark?45:0],['light.garden_path',dark?40:0],['light.garden_pool',0]]);
     add('living','sensor','Alarm · uzbrajam czujki ruchu',[['switch.alarm',1]]);
     if(state.tier===2)steps.push({room:'home',detail:'security',label:'Alarm · czujki ruchu aktywne we wszystkich pomieszczeniach',actions:[]});
   }
 }
 return steps;
}
export function applySceneStep(state,step){
 if(step.time)setTime(state,step.time);
 for(const [key,value] of step.actions)setValue(state,key,value);
}
export function runScene(state,id){
 const sc=SCENES.find(s=>s.id===id);if(!sc||sc.tier>state.tier)return false;
 for(const step of sceneSteps(state,id))applySceneStep(state,step);
 state.scene=id;state.room=sc.room;return true;
}
export function roomDevices(state){
 if(state.room==='home')return DEVICES.filter(d=>['light.garden_trees','light.garden_pool','light.garden_path','cover.garage','switch.irrigation1','switch.irrigation2','switch.irrigation3','switch.mower','switch.alarm'].includes(d.id));
 return DEVICES.filter(d=>!d.internal&&(d.room===state.room||(state.room==='garage'&&d.id==='switch.ev')));
}

// Illustrative instantaneous electrical power (kW), not actual meter readings.
export function energyState(s){
 const v=s.values,pv=s.tier===2?(s.time==='day'?5.2:s.time==='evening'?.8:0):0;
 const base=.35,lights=DEVICES.filter(d=>d.kind==='light').reduce((n,d)=>n+(v[d.id]||0)/100*(d.room==='garden'?.085:.045),0);
 const ac=AC_ZONES.reduce((sum,z)=>sum+(v[z.power]?z.base+Math.max(0,z.current-v[z.id])*z.rate:0),0);
 const heat=s.tier>=1&&v['switch.heating']?Math.max(0,(v['climate.heating']-21)*.48):0;
 const ev=v['switch.ev']?3.7:0,tv=v['switch.tv']?.12:0,cwu=v['switch.circulation']?.045:0;
 const garden=(v['switch.mower']?.08:0)+(['switch.irrigation1','switch.irrigation2','switch.irrigation3'].some(id=>v[id])?.42:0);
 const load=base+lights+ac+heat+ev+tv+cwu+garden,usedPV=Math.min(pv,load),gridIn=Math.max(0,load-pv),gridOut=Math.max(0,pv-load);
 return {pv,load,usedPV,gridIn,gridOut,ac,heat,ev,lights};
}
