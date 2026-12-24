import {PACKAGES,ROOMS,DEVICES,BY_ID,SCENES,TIMES,createState,setValue,setTier,setTime,sceneSteps,applySceneStep,roomDevices,energyState} from './state.js?v=0.4.13';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let state=createState(), model=null, haReady=false, haAvailable=false, provider=null, sceneTimer=null, sceneRun=null;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const status=t=>$('#scene-status').textContent=t;
const deviceName=d=>state.room==='home'&&d.room!=='home'?ROOMS.find(r=>r.id===d.room).name+' · '+d.name:d.name;
const valueLabel=(d,v)=>d.kind==='climate'?v.toFixed(1)+' °C nastawa':d.kind==='switch'?(v?'Włączone':'Wyłączone'):d.kind==='cover'?v+'% otwarcia':v?v+'% jasności':'Wyłączone';
function selectRoom(id,detail='room'){
 if(!ROOMS.some(r=>r.id===id)||detail==='mower'&&state.tier<2)return;
 cancelScene(true);
 if(state.room!==id||detail!=='mower'){state.room=id;render();$('.device-scroll').scrollTop=0}
 model?.focus(id==='tech'?'home':id,false,detail);
 if(detail==='mower')status('Robot koszący · widok z drona');
}
function announceDevice(d,v){status(d.name+' · '+valueLabel(d,v))}
function change(id,v,source='native'){
 const d=BY_ID[id];if(!d)return;cancelScene();
 if(!setValue(state,id,v)){status('Funkcja niedostępna w tym pakiecie');if(source!=='ha')syncHA();refreshValues();return}
 state.scene=null;announceDevice(d,state.values[id]);refreshValues();model?.update(state);
 // Interlocks may turn other entities off. Synchronize only after the backend's event.
 if(source!=='ha')syncHA();
}
function cancelScene(announce=false){
 clearTimeout(sceneTimer);sceneTimer=null;
 if(!sceneRun)return;
 sceneRun=null;state.scene=null;$('#scene-stop').hidden=true;
 $$('[data-scene]').forEach(b=>b.setAttribute('aria-pressed','false'));
 if(announce)status('Sekwencja przerwana · sterowanie ręczne');
}
function reset(){cancelScene();const tier=state.tier;state=createState(tier);status('Demo zresetowane');render();model?.focus('home',true);syncHA()}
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
   frame(sc.room);status(sc.name+' · ustawienia gotowe');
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
     model?.update(state);refreshValues();syncHA();
     // Covers need longer to visibly complete their movement. TV gets time to show the film.
     wait(()=>{run.step++;next()},step.detail==='blind'||step.detail==='gate'?1550:step.detail==='tv'?1750:1200);
   },step.room==='home'?1250:1400);
 }
 refreshValues();next();
}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function hexColor(rgb){return '#'+rgb.map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('')}
function haEntity(d){
 let v=state.values[d.id],attributes={friendly_name:d.name},sv=v?'on':'off';
 if(d.kind==='light'){attributes={...attributes,brightness:Math.round(v*2.55),supported_color_modes:d.color?['rgb']:['brightness'],color_mode:d.color?'rgb':'brightness',...(d.color?{rgb_color:rgb(state.colors[d.id])}:{})}}
 else if(d.kind==='climate'){
 const ac=d.id==='climate.ac';sv=ac?(state.values['switch.ac']?'cool':'off'):'heat';
 attributes={...attributes,temperature:v,current_temperature:ac?25:21,min_temp:d.min,max_temp:d.max,target_temp_step:d.step,hvac_modes:ac?['off','cool']:['heat'],hvac_action:ac?(sv==='cool'?'cooling':'off'):(v>21?'heating':'idle'),supported_features:ac?385:1}
 }
 else if(d.kind==='cover'){sv=v?'open':'closed';attributes={...attributes,current_position:v,supported_features:15,device_class:d.id==='cover.garage'?'garage':'blind'}}
 return {entity_id:d.id,state:sv,attributes,area_id:d.room};
}
function syncHA(){if(haReady&&provider){provider.entities=DEVICES.filter(d=>!d.internal&&d.tier<=state.tier).map(haEntity)}}
function consumeHA(e){
 const states=e.detail?.states;if(!states||e.currentTarget!==provider)return;
 let changes=[];
 for(const d of DEVICES){if(d.internal||d.tier>state.tier)continue;const s=states[d.id];if(!s)continue;
 if(d.id==='climate.ac'){const on=s.state==='cool'?1:0;if(on!==state.values['switch.ac'])changes.push(['switch.ac',on]);}
 let v=d.kind==='climate'?(s.attributes.temperature??state.values[d.id]):d.kind==='light'?(s.state==='on'?Math.round((s.attributes.brightness??255)/2.55):0):d.kind==='cover'?(s.state==='closed'?0:(s.attributes.current_position??100)):s.state==='on'?1:0;
 if(v!==state.values[d.id])changes.push([d.id,v]);
 if(d.color&&s.attributes.rgb_color){const c=hexColor(s.attributes.rgb_color);if(c!==state.colors[d.id]){cancelScene();state.colors[d.id]=c;model?.update(state)}}
 }
 // Apply off events first and reconcile interlocks once, after the complete HA snapshot.
 changes.sort((a,b)=>Number(!!a[1])-Number(!!b[1]));
 changes.forEach(([id,v])=>change(id,v,'ha'));
 if(changes.some(([id])=>id==='switch.mower'||id.startsWith('switch.irrigation')))syncHA();
}
function cardConfig(d){
 return {type:'tile',entity:d.id,name:deviceName(d),vertical:false,tap_action:{action:d.kind==='switch'?'toggle':'more-info'},icon_tap_action:{action:['cover','climate'].includes(d.kind)?'more-info':'toggle'},...(d.kind==='light'?{features:[{type:'light-brightness'}]}:d.kind==='cover'?{features:[{type:'cover-position'}]}:d.kind==='climate'?{features:[...(d.id==='climate.ac'?[{type:'climate-hvac-modes',hvac_modes:['off','cool']}]:[]),{type:'target-temperature'}]}:{})}
}
function renderHA(list,container){
 provider=el('ha-embed-provider');provider.setAttribute('color-scheme','dark');provider.entities=DEVICES.filter(d=>!d.internal&&d.tier<=state.tier).map(haEntity);provider.addEventListener('states-changed',consumeHA);
 for(const d of list){const card=el('ha-embed-card');card.config=cardConfig(d);provider.append(card)}
 container.append(provider);
}
function temperatureDevice(d){
 const card=el('div','device');card.dataset.device=d.id;const title=el('div','device-row');title.append(el('div','device-name',deviceName(d)));
 if(d.id==='climate.ac'){const toggle=el('button','toggle');toggle.setAttribute('aria-label','Klimatyzacja');toggle.setAttribute('aria-pressed',String(!!state.values['switch.ac']));toggle.onclick=()=>change('switch.ac',state.values['switch.ac']?0:1);title.append(toggle)}
 card.append(title);
 const controls=el('div','temperature-controls');
 const down=el('button','','−'),up=el('button','','+'),out=el('output','',state.values[d.id].toFixed(1)+' °C');
 down.setAttribute('aria-label','Zmniejsz temperaturę');up.setAttribute('aria-label','Zwiększ temperaturę');
 down.onclick=()=>change(d.id,state.values[d.id]-d.step);up.onclick=()=>change(d.id,state.values[d.id]+d.step);
 controls.append(down,out,up);card.append(controls,el('p','temperature-note',d.id==='climate.ac'?'Temperatura w salonie: 25,0 °C · nastawa chłodzenia':'Temperatura w domu: 21,0 °C · nastawa ogrzewania'));return card;
}
function nativeDevice(d){
 if(d.kind==='climate')return temperatureDevice(d);
 const card=el('div','device');card.dataset.device=d.id;const row=el('div','device-row'),name=el('div','device-name');name.append(el('b','',deviceName(d)),el('small','value-label',valueLabel(d,state.values[d.id])));row.append(name);
 const toggle=el('button','toggle');toggle.type='button';toggle.setAttribute('aria-label',d.name);toggle.setAttribute('aria-pressed',String(!!state.values[d.id]));toggle.addEventListener('click',()=>change(d.id,state.values[d.id]?0:d.kind==='switch'?1:100));row.append(toggle);card.append(row);
 if(d.kind!=='switch'){
 const rr=el('div','range-row'),range=el('input');range.type='range';range.min='0';range.max='100';range.value=state.values[d.id];range.setAttribute('aria-label',d.name+(d.kind==='cover'?' — otwarcie':' — jasność'));range.addEventListener('input',()=>change(d.id,range.value));rr.append(range);const out=el('output','',state.values[d.id]+'%');rr.append(out);
 if(d.color){const c=el('input');c.type='color';c.value=state.colors[d.id];c.setAttribute('aria-label',d.name+' — kolor');c.addEventListener('input',()=>{cancelScene();state.colors[d.id]=c.value;state.scene=null;status(d.name+' · zmiana koloru');model?.update(state);syncHA()});rr.append(c)}card.append(rr);
 }return card;
}
function renderEnergy(){
 const e=energyState(state),a=$('#energy'),strip=$('#energy-flow');
 const kw=v=>v.toFixed(1).replace('.',',')+' kW';
 function stream(id,power,reverse=false){const bar=$(id);bar.classList.toggle('inactive',power<.01);bar.classList.toggle('reverse',reverse);bar.style.setProperty('--speed',Math.max(.22,2.4/(.35+power)).toFixed(2)+'s');}
 strip.hidden=!['home','tech','living','garage'].includes(state.room);
 $('#flow-pv').textContent=kw(e.pv);$('#flow-home').textContent=kw(e.load);$('#flow-grid').textContent=kw(e.gridIn||e.gridOut);
 $('#grid-label').textContent=e.gridOut>0?'Oddawanie':'Pobór z sieci';
 stream('#solar-stream',e.pv);stream('#grid-stream',e.gridIn||e.gridOut,e.gridOut>0);
 a.hidden=state.room!=='tech';if(a.hidden)return;
 const metrics=[['Fotowoltaika',e.pv],['Zużycie domu',e.load],['Pobór z sieci',e.gridIn],['Oddawanie do sieci',e.gridOut],['Klimatyzacja',e.ac],['Ogrzewanie',e.heat],['Ładowanie samochodu',e.ev],['Oświetlenie',e.lights]];
 a.replaceChildren(el('h4','energy-title','Przepływ energii · symulacja'));const grid=el('div','energy-metrics');for(const [k,v] of metrics){const b=el('div','',k);b.append(el('b','',kw(v)));grid.append(b)}a.append(grid)
}
function refreshValues(){
 $$('.device').forEach(card=>{const d=BY_ID[card.dataset.device],v=state.values[d.id];if(d.kind==='climate'){card.querySelector('output').textContent=v.toFixed(1)+' °C';if(d.id==='climate.ac')card.querySelector('.toggle').setAttribute('aria-pressed',String(!!state.values['switch.ac']));return}card.querySelector('.value-label').textContent=valueLabel(d,v);card.querySelector('.toggle').setAttribute('aria-pressed',String(!!v));const r=card.querySelector('input[type=range]');if(r)r.value=v;const o=card.querySelector('output');if(o)o.textContent=v+'%'});
 $$('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===state.scene)));
 renderEnergy();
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
 if(haReady&&available.length)renderHA(available,list);else{provider=null;available.forEach(d=>list.append(nativeDevice(d)))}
 $('#panel-name').textContent=haReady?'Home Assistant · symulacja':'Panel DaLuVolt · symulacja';$('#panel-mode').hidden=!haAvailable;$('#panel-mode').textContent=haReady?'Panel prosty':'Panel HA';
 $('#locked').replaceChildren();if(locked.length){$('#locked').append(el('p','locked-title','Dostępne w wyższym pakiecie'));for(const d of locked){const b=el('div','locked-device');b.append(el('span','','🔒 '+d.name),el('small','',PACKAGES[d.tier]));$('#locked').append(b)}}
 renderEnergy();model?.update(state);
}
$$('[data-package]').forEach(b=>b.addEventListener('click',()=>{cancelScene();state.scene=null;setTier(state,Number(b.dataset.package));status('Pakiet '+PACKAGES[state.tier]);render();if(state.room==='garden'&&state.tier<2)model?.focus('garden');syncHA()}));
$$('[data-time]').forEach(b=>b.addEventListener('click',()=>{cancelScene();state.scene=null;setTime(state,b.dataset.time);status(TIMES[state.time]);render();syncHA()}));
$('#panel-mode').onclick=()=>{haReady=!haReady;render()};
$('#whole').onclick=()=>selectRoom('home');$('#mower-view').onclick=()=>selectRoom('garden','mower');$('#scene-stop').onclick=()=>cancelScene(true);$('#reset').onclick=reset;
render();
// Official open-source Home Assistant frontend cards, with a local mock provider.
// If the external module cannot load, the independent DaLuVolt controls remain usable.
const script=document.createElement('script');script.type='module';script.src='https://demo.home-assistant.io/embed.js';
script.onload=async()=>{try{await Promise.race([Promise.all([customElements.whenDefined('ha-embed-provider'),customElements.whenDefined('ha-embed-card')]),new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),6000))]);haAvailable=true;haReady=true;render()}catch{haReady=false;render()}};
script.onerror=()=>{haReady=false;render()};document.head.append(script);
(async()=>{try{const {createVilla}=await import('./villa.js?v=0.4.13');model=createVilla($('#viewport'),(id,detail)=>selectRoom(id,detail),()=>{cancelScene(true);status('Kamera · sterowanie ręczne')});model.update(state);model.focus(state.room==='tech'?'home':state.room,true);$('#model-status').hidden=true;if(model.software)document.querySelector('.model-note').textContent='Model 3D · przeciągnij: obrót · dwa palce: przesunięcie i zoom · mysz: rolka / prawy przycisk.'}catch(e){console.warn('Model 3D:',e);$('#model-status').textContent='Widok 3D niedostępny w tej przeglądarce. Panel symulacji nadal działa.'}})();
