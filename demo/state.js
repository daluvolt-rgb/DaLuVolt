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
 D('switch.coffee','kitchen','Ekspres do kawy','switch',0,0),
 D('light.living_main','living','Światło centralne','light',0,35),
 D('light.living_led','living','LED przy telewizorze','light',0,30,{color:'#62a5ff'}),
 D('cover.living','living','Rolety salonu','cover',1,80),
 D('switch.tv','living','Telewizor','switch',0,0),
 D('switch.ac','living','Klimatyzacja','switch',1,0),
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
 {id:'morning',name:'Pobudka',icon:'☀'}, {id:'cinema',name:'Kino / TV',icon:'▣'},
 {id:'sleep',name:'Idę spać',icon:'☾'}, {id:'away',name:'Wychodzę',icon:'↗'},
 {id:'terrace',name:'Taras',icon:'☼',tier:2}, {id:'return',name:'Wracam',icon:'⌂'}
];
export const TIMES={day:'08:00 · Dzień',evening:'17:30 · Wieczór',night:'23:00 · Noc',rain:'14:30 · Deszcz'};
export function createState(tier=2){return {tier,room:'home',time:'evening',scene:null,values:Object.fromEntries(DEVICES.map(d=>[d.id,d.tier<=tier?d.initial:0])),colors:Object.fromEntries(DEVICES.filter(d=>d.color).map(d=>[d.id,d.color]))}}
export function setValue(state,id,val){
 const d=BY_ID[id];if(!d||d.tier>state.tier)return false;
 if(d.kind==='climate'&&!Number.isFinite(Number(val)))return false;
 const v=d.kind==='climate'?Math.max(d.min,Math.min(d.max,Math.round(Number(val)/d.step)*d.step)):d.kind==='switch'?(Number(val)?1:0):Math.max(0,Math.min(100,Number(val)||0));
 if(id.startsWith('switch.irrigation')&&v){if(state.time==='rain'||state.values['switch.mower'])return false;for(const k of Object.keys(state.values))if(k.startsWith('switch.irrigation'))state.values[k]=0}
 if(id==='switch.mower'&&v){if(state.time==='rain')return false;for(const k of Object.keys(state.values))if(k.startsWith('switch.irrigation'))state.values[k]=0}
 state.values[id]=v;return true;
}
export function setTier(state,tier){
 const oldTier=state.tier;state.tier=tier;for(const d of DEVICES){if(d.tier>tier)state.values[d.id]=0;else if(d.kind==='climate'&&d.tier>oldTier)state.values[d.id]=d.initial;}
 if(state.scene==='terrace'&&tier<2)state.scene=null;
}
export function setTime(state,time){if(!TIMES[time])return;state.time=time;if(time==='rain'){setValue(state,'switch.mower',0);for(const d of DEVICES.filter(d=>d.id.startsWith('switch.irrigation')))setValue(state,d.id,0)}}
export function runScene(state,id){
 const scene=SCENES.find(s=>s.id===id);if(!scene||scene.tier>state.tier)return false;
 const set=(id,v)=>setValue(state,id,v);
 const lights=(v)=>DEVICES.filter(d=>d.kind==='light'&&d.room!=='garden').forEach(d=>set(d.id,v));
 const blinds=v=>['kitchen','living','bedroom'].forEach(r=>set('cover.'+r,v));
 const garden=v=>DEVICES.filter(d=>d.kind==='light'&&d.room==='garden').forEach(d=>set(d.id,v));
 state.scene=id;
 switch(id){
 case 'morning':setTime(state,'day');state.room='bedroom';lights(0);set('light.kitchen_led',55);set('light.bedroom_main',25);blinds(100);set('switch.coffee',1);set('switch.circulation',1);set('switch.tv',0);set('switch.alarm',0);garden(0);break;
 case 'cinema':setTime(state,'evening');state.room='living';set('light.living_main',0);set('light.living_led',20);set('cover.living',0);set('switch.tv',1);break;
 case 'sleep':setTime(state,'night');state.room='home';lights(0);blinds(0);garden(60);set('switch.tv',0);set('switch.coffee',0);set('switch.circulation',0);set('switch.alarm',1);break;
 case 'away':setTime(state,'day');state.room='home';lights(0);garden(0);set('switch.tv',0);set('switch.coffee',0);set('switch.circulation',0);set('climate.heating',18);set('switch.alarm',1);set('cover.garage',0);break;
 case 'terrace':setTime(state,'night');state.room='garden';garden(90);set('light.living_led',30);break;
 case 'return':setTime(state,'evening');state.room='home';set('light.living_main',70);set('light.kitchen_main',60);garden(70);set('climate.heating',22);set('switch.alarm',0);set('cover.garage',100);break;
 }
 return true;
}
export function roomDevices(state){return state.room==='home'?DEVICES.filter(d=>['light.living_main','light.kitchen_main','light.bedroom_main','light.garden_path','switch.alarm','cover.garage','climate.heating'].includes(d.id)):DEVICES.filter(d=>d.room===state.room)}
