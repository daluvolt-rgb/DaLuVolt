import {PACKAGES,ROOMS,BY_ID,SCENES,TIMES,createState,setValue,setTier,applyDayMode,sceneSteps,applySceneStep,roomDevices,energyState} from './state.js?v=0.4.25';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let state=createState(), model=null, sceneTimer=null, sceneRun=null;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const status=t=>$('#scene-status').textContent=t;
const deviceName=d=>state.room==='home'&&d.room!=='home'?ROOMS.find(r=>r.id===d.room).name+' · '+d.name:d.name;
const valueLabel=(d,v)=>d.id==='switch.alarm'?(v?'Uzbrojony · czujki aktywne':'Rozbrojony'):d.kind==='climate'?v.toFixed(1)+' °C nastawa':d.kind==='switch'?(v?'Włączone':'Wyłączone'):d.kind==='cover'?v+'% otwarcia':v?v+'% jasności':'Wyłączone';
function selectRoom(id,detail='room'){
 if(!ROOMS.some(r=>r.id===id)||detail==='mower'&&state.tier<2)return;
 cancelScene(true);
 if(state.room!==id||detail!=='mower'){state.room=id;render();$('.device-scroll').scrollTop=0}
 model?.focus(id==='tech'?'home':id,false,detail);
 if(detail==='mower')status('Robot koszący · widok z drona');
}
function announceDevice(d,v){status(d.name+' · '+valueLabel(d,v))}
const sections=Object.keys(BY_ID).filter(id=>id.startsWith('switch.irrigation'));
const sectionMs=60000;
let watering=null, wateringTimer;
function cancelWatering(){
 clearTimeout(wateringTimer);
 watering=null;
}
function updateWaterLabels(){
 for(const card of $$('.device[data-device^="switch.irrigation"]')){
   const active=watering?.id===card.dataset.device;
   card.querySelector('.water-stop').hidden=!active;
   if(active){
     const left=Math.max(0,Math.ceil((watering.until-Date.now())/1000));
     card.querySelector('.value-label').textContent='Pozostało '+left+' s · etap '+(watering.step+1)+' z '+sections.length;
   }
 }
}
function tickWatering(){
 clearTimeout(wateringTimer);
 if(!watering)return;
 const {id,first,start}=watering;
 if(!state.values[id]){cancelWatering();return}
 // Recalculate from the start time when a background tab resumes.
 const step=Math.max(0,Math.floor((Date.now()-start)/sectionMs));
 if(step!==watering.step){
   if(step>=sections.length){
     setValue(state,id,0);
     cancelWatering();
     if(!sceneRun)status('Podlewanie zakończone');
   }else{
     const next=sections[(first+step)%sections.length];
     setValue(state,next,1);
     watering={first,start,id:next,step,until:start+(step+1)*sectionMs};
     if(!sceneRun)announceDevice(BY_ID[next],1);
   }
   refreshValues();model?.update(state);
 }
 if(!watering)return;
 updateWaterLabels();
 wateringTimer=setTimeout(tickWatering,Math.max(1,Math.min(1000,watering.until-Date.now())));
}
document.addEventListener('visibilitychange',tickWatering);
window.addEventListener('pageshow',tickWatering);
function change(id,v){
 const d=BY_ID[id];if(!d)return;cancelScene();
 const beforeCWU=!!state.values['switch.circulation'],beforeHeat=!!state.values['switch.heating'],beforeAC=['switch.ac','switch.ac_kitchen','switch.ac_bedroom'].some(k=>state.values[k]);
 if(!setValue(state,id,v)){status('Funkcja niedostępna w tym pakiecie');refreshValues();return}
 if(sections.includes(id)){
   cancelWatering();
   if(v){const start=Date.now();watering={id,first:sections.indexOf(id),start,step:0,until:start+sectionMs};tickWatering()}
 }else if(id==='switch.mower'&&v)cancelWatering();
 state.scene=null;announceDevice(d,state.values[id]);
 if(beforeAC&&!['switch.ac','switch.ac_kitchen','switch.ac_bedroom'].some(k=>state.values[k])&&state.values['switch.heating'])status('Ogrzewanie podłogowe · klimatyzacja wyłączona');
 else if(beforeHeat&&!state.values['switch.heating']&&['switch.ac','switch.ac_kitchen','switch.ac_bedroom'].some(k=>state.values[k]))status('Klimatyzacja · ogrzewanie wyłączone');
 if(id!=='switch.circulation'&&!beforeCWU&&state.values['switch.circulation'])status($('#scene-status').textContent+' · CWU automatycznie włączona');
 refreshValues();model?.update(state);

}
function cancelScene(announce=false){
 clearTimeout(sceneTimer);sceneTimer=null;
 if(!sceneRun)return;
 sceneRun=null;state.scene=null;$('#scene-stop').hidden=true;
 $$('[data-scene]').forEach(b=>b.setAttribute('aria-pressed','false'));
 if(announce)status('Sekwencja przerwana · sterowanie ręczne');
}
function reset(){cancelScene();cancelWatering();const tier=state.tier;state=createState(tier);status('Demo zresetowane');render();model?.focus('home',true)}
function scene(id){
 const sc=SCENES.find(s=>s.id===id);if(!sc||sc.tier>state.tier)return;
 if(sceneRun?.id===id){cancelScene(true);return}
 cancelScene();
 const steps=sceneSteps(state,id);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const run={id,step:0};sceneRun=run;state.scene=id;$('#scene-stop').hidden=false;
 const valid=()=>sceneRun===run;
 const wait=(fn,ms)=>{sceneTimer=setTimeout(()=>{if(valid())fn()},reduced?Math.min(ms,350):ms)};
 const frame=(room,detail='room')=>{
   if(state.room!==room){state.room=room;render();$('.device-scroll').scrollTop=0}
   model?.focus(room==='tech'?'home':room,false,detail);
 };
 const finish=()=>{
   frame(sc.room);status(id==='away'&&state.values['switch.alarm']?'SECURITY · dom pod ochroną':sc.name+' · ustawienia gotowe');
   sceneRun=null;sceneTimer=null;$('#scene-stop').hidden=true;refreshValues();
 };
 function next(){
   if(!valid())return;
   if(run.step>=steps.length){finish();return}
   const step=steps[run.step],prefix=(run.step+1)+'/'+steps.length+' · ';
   frame(step.room,step.detail);
   status(prefix+step.label);
   // Let the camera settle while the device is still in its original state.
   wait(()=>{
     applySceneStep(state,step);
     if(step.time){$$('[data-time]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.time===state.time)));$('#view-time').textContent=TIMES[state.time]}
     model?.update(state);refreshValues();
     // Covers need longer to visibly complete their movement. TV gets time to show the film.
     wait(()=>{run.step++;next()},step.detail==='blind'||step.detail==='gate'?1550:step.detail==='tv'||step.detail==='sensor'?1750:step.detail==='security'?2300:step.actions.some(([key])=>key==='light.garden_pool')?3200:1200);
   },step.room==='home'?1250:1400);
 }
 refreshValues();next();
}
const formatTemp=v=>Number(v).toLocaleString('pl-PL',{minimumFractionDigits:0,maximumFractionDigits:1});
function updateThermostat(card,d){
 const v=state.values[d.id],on=!!state.values[d.power];
 const fraction=(v-d.min)/(d.max-d.min),angle=225+270*fraction;
 const dial=card.querySelector('.thermostat-dial');
 dial.style.setProperty('--sweep',270*fraction+'deg');
 dial.style.setProperty('--knob-angle',angle+'deg');
 dial.setAttribute('aria-valuenow',String(v));dial.setAttribute('aria-valuetext',formatTemp(v)+' stopni Celsjusza');
 card.classList.toggle('climate-active',on);
 card.querySelector('.thermostat-state').textContent=on?'Chłodzenie':'Wyłączona';
 card.querySelector('output').textContent=formatTemp(v)+'°C';
 card.querySelector('.temp-down').disabled=v<=d.min;
 card.querySelector('.temp-up').disabled=v>=d.max;
 card.querySelector('.toggle').setAttribute('aria-pressed',String(on));
}
function temperatureDevice(d){
 const card=el('div','device thermostat');card.dataset.device=d.id;
 const title=el('div','device-row');title.append(el('b','device-name',deviceName(d)));
 const on=el('button','toggle');on.type='button';on.setAttribute('aria-label','Włącz lub wyłącz klimatyzację');on.onclick=()=>change(d.power,state.values[d.power]?0:1);title.append(on);
 card.append(title);
 const dial=el('div','thermostat-dial');dial.tabIndex=0;dial.setAttribute('role','slider');dial.setAttribute('aria-label','Nastawa temperatury — '+deviceName(d));dial.setAttribute('aria-valuemin',String(d.min));dial.setAttribute('aria-valuemax',String(d.max));
 const arc=el('div','thermostat-arc'),knob=el('span','thermostat-knob'),centre=el('div','thermostat-centre');
 arc.setAttribute('aria-hidden','true');knob.setAttribute('aria-hidden','true');
 centre.append(el('span','thermostat-state'),el('output','',''),el('span','thermostat-unit','Nastawa'),el('span','thermostat-current','🌡 '+formatTemp(d.current)+' °C w pomieszczeniu'));
 // The lower gap is not part of the dial; dragging across it chooses the nearer end.
 function adjust(e){
   const r=dial.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
   let a=(Math.atan2(x,-y)*180/Math.PI+360-225)%360;if(a<0)a+=360;
   if(a>270)a=a<315?270:0;
   const val=d.min+(d.max-d.min)*a/270;
   const next=Math.round(val/d.step)*d.step;if(next!==state.values[d.id])change(d.id,next);
 }
 let dragging=false;
 dial.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;const r=dial.getBoundingClientRect();
   const radius=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
   if(radius<r.width*.31||radius>r.width*.53)return;
   dragging=true;dial.setPointerCapture(e.pointerId);adjust(e);e.preventDefault();
 });
 dial.addEventListener('pointermove',e=>{if(dragging)adjust(e)});
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])dial.addEventListener(evt,()=>{dragging=false});
 dial.addEventListener('keydown',e=>{let v=state.values[d.id];if(['ArrowUp','ArrowRight'].includes(e.key))v+=d.step;else if(['ArrowDown','ArrowLeft'].includes(e.key))v-=d.step;else if(e.key==='Home')v=d.min;else if(e.key==='End')v=d.max;else return;e.preventDefault();change(d.id,v)});
 dial.append(arc,knob,centre);for(const side of ['top','left','right','bottom-left','bottom-right']){const hit=el('span','thermostat-hit hit-'+side);hit.setAttribute('aria-hidden','true');dial.append(hit)}card.append(dial);
 const controls=el('div','thermostat-buttons'),down=el('button','temp-down','−'),up=el('button','temp-up','+');
 down.type=up.type='button';down.setAttribute('aria-label','Zmniejsz temperaturę');up.setAttribute('aria-label','Zwiększ temperaturę');
 down.onclick=()=>change(d.id,state.values[d.id]-d.step);up.onclick=()=>change(d.id,state.values[d.id]+d.step);
 controls.append(down,up);card.append(controls);updateThermostat(card,d);return card;
}
function updateHeating(card,d){
 const v=state.values[d.id],on=!!state.values['switch.heating'],heating=on&&v>d.current;
 card.classList.toggle('heating-active',heating);
 card.querySelector('.heating-state').textContent=heating?'Grzeje':on?'Czuwanie':'Wyłączone';
 card.querySelector('.toggle').setAttribute('aria-pressed',String(on));
 card.querySelector('output').textContent=formatTemp(v)+' °C';
 card.querySelector('.temp-down').disabled=v<=d.min;
 card.querySelector('.temp-up').disabled=v>=d.max;
}
function heatingDevice(d){
 const card=el('div','device heating-card');card.dataset.device=d.id;
 const title=el('div','device-row'),name=el('b','device-name',deviceName(d));
 const toggle=el('button','toggle');toggle.type='button';toggle.setAttribute('aria-label','Włącz lub wyłącz ogrzewanie podłogowe');toggle.onclick=()=>change('switch.heating',state.values['switch.heating']?0:1);
 const meta=el('div','device-name');meta.append(name,el('small','heating-state'));title.append(meta,toggle);card.append(title);
 const row=el('div','heating-adjust'),down=el('button','temp-down','−'),up=el('button','temp-up','+'),reading=el('div','heating-reading');
 down.type=up.type='button';down.setAttribute('aria-label','Zmniejsz temperaturę ogrzewania');up.setAttribute('aria-label','Zwiększ temperaturę ogrzewania');
 down.onclick=()=>change(d.id,state.values[d.id]-d.step);up.onclick=()=>change(d.id,state.values[d.id]+d.step);
 reading.append(el('output'),el('small','','Nastawa'));
 row.append(down,reading,up);card.append(row,el('div','heating-current','Temperatura w domu: '+formatTemp(d.current)+' °C'));updateHeating(card,d);return card;
}
function nativeDevice(d){
 if(d.kind==='climate')return d.power?temperatureDevice(d):heatingDevice(d);
 const card=el('div','device');card.dataset.device=d.id;const row=el('div','device-row'),name=el('div','device-name');name.append(el('b','',deviceName(d)),el('small','value-label',valueLabel(d,state.values[d.id])));row.append(name);
 const toggle=el('button','toggle');toggle.type='button';toggle.setAttribute('aria-label',d.name);toggle.setAttribute('aria-pressed',String(!!state.values[d.id]));toggle.addEventListener('click',()=>change(d.id,sections.includes(d.id)?1:state.values[d.id]?0:d.kind==='switch'?1:100));if(sections.includes(d.id)){
   const stop=el('button','text-btn water-stop','Stop');
   stop.type='button';stop.hidden=true;
   stop.setAttribute('aria-label','Zatrzymaj podlewanie');
   stop.onclick=()=>change(d.id,0);
   row.append(stop);
   toggle.title='Uruchom cykl od tej sekcji lub zacznij od nowa';
 }
 row.append(toggle);card.append(row);
 if(d.kind!=='switch'){
 const rr=el('div','range-row'),range=el('input');range.type='range';range.min='0';range.max='100';range.value=state.values[d.id];range.setAttribute('aria-label',d.name+(d.kind==='cover'?' — otwarcie':' — jasność'));range.addEventListener('input',()=>change(d.id,range.value));rr.append(range);const out=el('output','',state.values[d.id]+'%');rr.append(out);
 if(d.color){const c=el('input');c.type='color';c.value=state.colors[d.id];c.setAttribute('aria-label',d.name+' — kolor');c.addEventListener('input',()=>{cancelScene();state.colors[d.id]=c.value;state.scene=null;status(d.name+' · zmiana koloru');model?.update(state)});rr.append(c)}card.append(rr);
 }return card;
}
function renderEnergy(){
 const e=energyState(state),a=$('#energy'),strip=$('#energy-flow');
 const kw=v=>v.toFixed(1).replace('.',',')+' kW';
 function stream(id,power,reverse=false){const bar=$(id);bar.classList.toggle('inactive',power<.01);bar.classList.toggle('reverse',reverse);bar.style.setProperty('--speed',Math.max(.22,2.4/(.35+power)).toFixed(2)+'s');}
 strip.hidden=!['home','tech','living','garage','kitchen','bedroom'].includes(state.room);
 $('#flow-pv').textContent=kw(e.pv);$('#flow-home').textContent=kw(e.load);$('#flow-grid').textContent=kw(e.gridIn||e.gridOut);
 $('#grid-label').textContent=e.gridOut>0?'Oddawanie':'Pobór z sieci';
 stream('#solar-stream',e.pv);stream('#grid-stream',e.gridIn||e.gridOut,e.gridOut>0);
 a.hidden=state.room!=='tech';if(a.hidden)return;
 const metrics=[['Fotowoltaika',e.pv],['Zużycie domu',e.load],['Pobór z sieci',e.gridIn],['Oddawanie do sieci',e.gridOut],['Klimatyzacja',e.ac],['Ogrzewanie podłogowe',e.heat],['Ładowanie samochodu',e.ev],['Oświetlenie',e.lights]];
 a.replaceChildren(el('h4','energy-title','Przepływ energii · symulacja'));const grid=el('div','energy-metrics');for(const [k,v] of metrics){const b=el('div','',k);b.append(el('b','',kw(v)));grid.append(b)}a.append(grid)
}
function refreshValues(){
 $$('.device').forEach(card=>{const d=BY_ID[card.dataset.device],v=state.values[d.id];if(d.kind==='climate'){if(d.power)updateThermostat(card,d);else updateHeating(card,d);return}card.querySelector('.value-label').textContent=valueLabel(d,v);card.querySelector('.toggle').setAttribute('aria-pressed',String(!!v));const r=card.querySelector('input[type=range]');if(r)r.value=v;const o=card.querySelector('output');if(o)o.textContent=v+'%'});
 $$('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===state.scene)));
 updateWaterLabels();renderEnergy();
}
function render(){
 $$('[data-package]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.package)===state.tier)));
 $$('[data-time]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.time===state.time)));
 const room=ROOMS.find(r=>r.id===state.room);$('#mower-view').hidden=state.room!=='garden'||state.tier<2;$('#view-name').textContent=['home','tech'].includes(state.room)?'Cała posesja':room.name;$('#view-time').textContent=TIMES[state.time];$('#room-heading').textContent=room.name;
 $('#rooms').replaceChildren();for(const r of ROOMS){const b=el('button','',r.icon+' '+r.name);b.setAttribute('aria-pressed',String(r.id===state.room));b.addEventListener('click',()=>{selectRoom(r.id)});$('#rooms').append(b)}
 $('#scenes').replaceChildren();for(const s of SCENES){const b=el('button');b.dataset.scene=s.id;b.setAttribute('aria-pressed',String(state.scene===s.id));b.disabled=(s.tier??0)>state.tier;b.append(el('span','',s.icon),document.createTextNode(s.name+(b.disabled?' 🔒':'')));b.addEventListener('click',()=>scene(s.id));$('#scenes').append(b)}
 const all=roomDevices(state),available=all.filter(d=>d.tier<=state.tier),locked=all.filter(d=>d.tier>state.tier);
 $('#device-count').textContent=available.length+' z '+all.length+' funkcji · '+PACKAGES[state.tier];
 const list=el('div','devices-grid');$('#devices').replaceChildren(list);
 if(!available.length)list.append(el('p','locked-title','Brak urządzeń w tym wariancie.'));
 available.forEach(d=>list.append(nativeDevice(d)));
 $('#locked').replaceChildren();if(locked.length){$('#locked').append(el('p','locked-title','Dostępne w wyższym pakiecie'));for(const d of locked){const b=el('div','locked-device');b.append(el('span','','🔒 '+d.name),el('small','',PACKAGES[d.tier]));$('#locked').append(b)}}
 updateWaterLabels();renderEnergy();model?.update(state);
}
$$('[data-package]').forEach(b=>b.addEventListener('click',()=>{cancelScene();state.scene=null;setTier(state,Number(b.dataset.package));if(watering&&!state.values[watering.id])cancelWatering();status('Pakiet '+PACKAGES[state.tier]);render();if(state.room==='garden'&&state.tier<2)model?.focus('garden')}));
$$('[data-time]').forEach(b=>b.addEventListener('click',()=>{cancelScene();state.scene=null;applyDayMode(state,b.dataset.time);const parts=[TIMES[state.time]];if(state.tier>=1&&state.time!=='evening')parts.push(state.time==='day'?'Rolety otwarte':'Rolety zamknięte');if(state.tier===2)parts.push(state.time==='day'?'Ogród zgaszony':'Ogród oświetlony');status(parts.join(' · '));render()}));
$('#whole').onclick=()=>selectRoom('home');$('#mower-view').onclick=()=>selectRoom('garden','mower');$('#scene-stop').onclick=()=>cancelScene(true);$('#reset').onclick=reset;
render();
(async()=>{try{const {createVilla}=await import('./villa.js?v=0.4.25');model=createVilla($('#viewport'),(id,detail)=>selectRoom(id,detail),()=>{cancelScene(true);status('Kamera · sterowanie ręczne')});model.update(state);model.focus(state.room==='tech'?'home':state.room,true);$('#model-status').hidden=true;if(model.software)document.querySelector('.model-note').textContent='Model 3D · przeciągnij: obrót · dwa palce: przesunięcie i zoom · mysz: rolka / prawy przycisk.'}catch(e){console.warn('Model 3D:',e);$('#model-status').textContent='Widok 3D niedostępny w tej przeglądarce. Panel symulacji nadal działa.'}})();
