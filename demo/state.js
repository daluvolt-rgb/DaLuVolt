export const PACKAGES=['Essential','Comfort','Exclusive'];
export const ROOMS=[
 {id:'home',name:'Cały dom',icon:'⌂'}, {id:'kitchen',name:'Kuchnia',icon:'◫'},
 {id:'living',name:'Salon',icon:'▣'}, {id:'bedroom',name:'Sypialnia',icon:'☾'},
 {id:'bath',name:'Łazienka',icon:'◉'}, {id:'garage',name:'Garaż',icon:'▥'},
 {id:'garden',name:'Ogród',icon:'❀'}, {id:'tech',name:'Energia',icon:'ϟ'}
];
const D=(id,room,name,kind,tier,initial=0,extra={})=>({id,room,name,kind,tier,initial,...extra});
export const DEVICES=[
 D('light.kitchen_main','kitchen','Światło centralne','light',0,65),
 D('light.kitchen_led','kitchen','LED pod szafkami','light',0,40,{color:'#ffd5a1'}),
 D('cover.kitchen','kitchen','Roleta','cover',1,80),
 D('light.living_main','living','Światło centralne','light',0,35),
 D('light.living_led','living','LED przy telewizorze','light',0,30,{color:'#62a5ff'}),
 D('cover.living','living','Rolety salonu','cover',1,80),
 D('switch.tv','living','Telewizor','switch',0,0),
 D('switch.ac','living','Klimatyzacja','switch',1,0,{internal:true}),
 D('climate.ac','living','Klimatyzacja','climate',1,23,{min:16,max:30,step:.5}),
 D('light.bedroom_main','bedroom','Światło centralne','light',0,40),
 D('light.bedroom_led','bedroom','LED przy łóżku','light',0,25,{color:'#ffbe82'}),
 D('cover.bedroom','bedroom','Roleta sypialni','cover',1,70),
 D('light.bath_main','bath','Światło łazienki','light',0,0),
 D('switch.circulation','bath','Cyrkulacja CWU','switch',1,0),
 D('light.garage_main','garage','Światło garażu','light',0,0),
 D('cover.garage','garage','Brama garażowa','cover',2,0),
 D('light.garden_trees','garden','Podświetlenie drzew','light',2,65),
 D('light.garden_pool','garden','Oświetlenie basenu','light',2,60,{color:'#70caff'}),
 D('light.garden_path','garden','Taras i ścieżki','light',2,50),
 D('switch.irrigation1','garden','Podlewanie – sekcja 1','switch',2,0),
 D('switch.irrigation2','garden','Podlewanie – sekcja 2','switch',2,0),
 D('switch.irrigation3','garden','Podlewanie – sekcja 3','switch',2,0),
 D('switch.mower','garden','Robot koszący','switch',2,0),
 D('switch.alarm','home','Tryb nocny alarmu','switch',2,0),
 D('climate.heating','tech','Ogrzewanie','climate',1,22,{min:16,max:28,step:.5}),
 D('switch.ev','tech','Ładowanie samochodu','switch',2,0)
];
export const BY_ID=Object.fromEntries(DEVICES.map(d=>[d.id,d]));
export const SCENES=[
 {id:'sleep',name:'Idę spać',icon:'☾',room:'home',time:'night'},
 {id:'cinema',name:'Kino / TV',icon:'▣',room:'living',time:'evening'},
 {id:'away',name:'Wychodzę',icon:'↗',room:'home',time:'day'}
];
export const TIMES={day:'08:00 · Dzień',evening:'17:30 · Wieczór',night:'23:00 · Noc'};
export function createState(tier=2){return {tier,room:'home',time:'evening',scene:null,values:Object.fromEntries(DEVICES.map(d=>[d.id,d.tier<=tier?d.initial:0])),colors:Object.fromEntries(DEVICES.filter(d=>d.color).map(d=>[d.id,d.color]))}}
export function setValue(state,id,val){
 const d=BY_ID[id];if(!d||d.tier>state.tier)return false;
 if(d.kind==='climate'&&!Number.isFinite(Number(val)))return false;
 const v=d.kind==='climate'?Math.max(d.min,Math.min(d.max,Math.round(Number(val)/d.step)*d.step)):d.kind==='switch'?(Number(val)?1:0):Math.max(0,Math.min(100,Number(val)||0));
 if(id.startsWith('switch.irrigation')&&v){state.values['switch.mower']=0;for(const k of Object.keys(state.values))if(k.startsWith('switch.irrigation'))state.values[k]=0}
 if(id==='switch.mower'&&v){for(const k of Object.keys(state.values))if(k.startsWith('switch.irrigation'))state.values[k]=0}
 state.values[id]=v;return true;
}
export function setTier(state,tier){
 const oldTier=state.tier;state.tier=tier;for(const d of DEVICES){if(d.tier>tier)state.values[d.id]=0;else if(d.kind==='climate'&&d.tier>oldTier)state.values[d.id]=d.initial;}

}
export function setTime(state,time){if(!TIMES[time])return;state.time=time;}
export function runScene(state,id){
 const scene=SCENES.find(s=>s.id===id);if(!scene||scene.tier>state.tier)return false;
 const set=(id,v)=>setValue(state,id,v);
 const lights=(v)=>DEVICES.filter(d=>d.kind==='light'&&d.room!=='garden').forEach(d=>set(d.id,v));
 const blinds=v=>['kitchen','living','bedroom'].forEach(r=>set('cover.'+r,v));
 const garden=v=>DEVICES.filter(d=>d.kind==='light'&&d.room==='garden').forEach(d=>set(d.id,v));
 state.scene=id;
 switch(id){
 case 'cinema':setTime(state,'evening');state.room='living';set('light.living_main',0);set('light.living_led',50);set('cover.living',0);set('switch.tv',1);break;
 case 'sleep':setTime(state,'night');state.room='home';lights(0);blinds(0);garden(65);set('switch.tv',0);set('switch.ac',0);set('switch.circulation',0);set('switch.alarm',1);set('cover.garage',0);break;
 case 'away':setTime(state,'day');state.room='home';lights(0);blinds(0);garden(0);set('switch.tv',0);set('switch.ac',0);set('switch.circulation',0);set('climate.heating',18);set('switch.alarm',1);set('cover.garage',0);break;
 }
 return true;
}
export function roomDevices(state){
 if(state.room==='home')return DEVICES.filter(d=>['light.garden_trees','light.garden_pool','light.garden_path','cover.garage','switch.irrigation1','switch.irrigation2','switch.irrigation3','switch.mower'].includes(d.id));
 return DEVICES.filter(d=>!d.internal&&(d.room===state.room||(state.room==='garage'&&d.id==='switch.ev')));
}

// Illustrative instantaneous electrical power (kW), not actual meter readings.
export function energyState(s){
 const v=s.values,pv=s.tier===2?(s.time==='day'?5.2:s.time==='evening'?.8:0):0;
 const base=.35,lights=DEVICES.filter(d=>d.kind==='light').reduce((n,d)=>n+(v[d.id]||0)/100*(d.room==='garden'?.085:.045),0);
 const ac=v['switch.ac']?.30+Math.max(0,25-v['climate.ac'])*.16:0;
 const heat=s.tier>=1?Math.max(0,(v['climate.heating']-21)*.48):0;
 const ev=v['switch.ev']?3.7:0,tv=v['switch.tv']?.12:0,cwu=v['switch.circulation']?.045:0;
 const garden=(v['switch.mower']?.08:0)+(['switch.irrigation1','switch.irrigation2','switch.irrigation3'].some(id=>v[id])?.42:0);
 const load=base+lights+ac+heat+ev+tv+cwu+garden,usedPV=Math.min(pv,load),gridIn=Math.max(0,load-pv),gridOut=Math.max(0,pv-load);
 return {pv,load,usedPV,gridIn,gridOut,ac,heat,ev,lights};
}
