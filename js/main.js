const $ = s => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = $('header');
function menu(open){
  header.classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',open);
  $('#menu').textContent=open?'Zamknij':'Menu';
}
header.onclick=e=>menu(e.target===$('#menu')&&!header.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape') menu(false)});
const scrollHeader=()=>header.classList.toggle('solid',scrollY>45);
addEventListener('scroll',scrollHeader);
scrollHeader();

if(site.intro){
  const v=$('#intro'), play=$('#play'), sound=$('#sound'), expand=$('#expand');
  v.muted=true;
  v.defaultMuted=true;
  v.poster='images/dom.webp';
  v.src='videos/'+site.intro;
  v.hidden=play.hidden=sound.hidden=false;
  const fullScreen=v.requestFullscreen||v.webkitRequestFullscreen||v.webkitEnterFullscreen;
  expand.hidden=!fullScreen;
  expand.onclick=()=>{
    if(fullScreen) {
      try { const result=fullScreen.call(v); if(result?.catch) result.catch(()=>{}); } catch {}
    }
  };
  play.onclick=()=>{ if(v.paused) v.play().catch(()=>{}); else v.pause(); };
  v.onplay=()=>play.textContent='Pauza';
  v.onpause=()=>play.textContent='Odtwórz';
  sound.onclick=()=>{
    v.muted=!v.muted;
    sound.textContent=v.muted?'Włącz dźwięk':'Wycisz';
  };
  v.onerror=()=>v.hidden=play.hidden=sound.hidden=expand.hidden=true;
  if(!reduced) v.play().catch(()=>{});
}
if(site.process){
  const video=document.createElement('video');
  video.controls=true;
  video.poster=$('#process').src;
  video.src='videos/'+site.process;
  video.preload='none';
  $('#process').replaceWith(video);
}
const modal=$('dialog'), body=$('#body');
function show(title){
  $('#title').textContent=title;
  body.replaceChildren();
  modal.showModal();
  modal.scrollTop=0;
}
$('#close').onclick=()=>modal.close();
$('dialog a').onclick=()=>modal.close();
function demo(){location.href='demo/?v=0.4.25';}
document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=demo);
function add(parent,tag,text){
  const el=document.createElement(tag);
  el.textContent=text;
  parent.append(el);
  return el;
}
function showScene(scene){
  const panel=add(body,'div','');
  panel.className='scene-preview';
  const rooms=add(panel,'ul','');
  for(const name of scene.rooms) add(rooms,'li',name);
  const action=add(panel,'button','Wypróbuj scenę „'+scene.name+'”');
  action.type='button';
  const status=add(panel,'div','Symulacja · Światła włączone');
  status.setAttribute('role','status');
  action.onclick=()=>{
    const off=panel.classList.toggle('lights-off');
    status.textContent=off?'Symulacja · Światła zgaszone':'Symulacja · Światła włączone';
    action.textContent=off?'Włącz światła ponownie':'Wypróbuj scenę „'+scene.name+'”';
  };
}
const demoTile={name:'Demo',image:'demo.webp',lead:'Steruj inteligentnym domem w 3D i porównaj trzy warianty automatyki.'};
for(const item of [...site.products,demoTile]){
  const card=add($('.grid'),'article','');
  card.className=item===demoTile?'demo-card':'product-card';
  if(item.recommended) card.classList.add('recommended');
  const tile=add(card,'button','');
  tile.className='tile';
  const picture=add(tile,'img','');
  picture.alt='';
  picture.loading='lazy';
  picture.src='images/'+item.image;
  add(tile,'strong',item.name);
  if(item.recommended) add(tile,'em','Rekomendowany').className='recommendation';
  add(tile,'i','↗').setAttribute('aria-hidden','true');
  add(card,'p',item.lead);
  if(item.movie&&!reduced){
    const movie=add(tile,'video','');
    movie.muted=movie.loop=movie.playsInline=true;
    movie.poster=picture.src;
    movie.preload='none';
    movie.src='videos/'+item.movie;
    tile.onmouseenter=tile.onfocus=()=>movie.play().catch(()=>{});
    tile.onmouseleave=tile.onblur=()=>movie.pause();
  }
  tile.onclick=item===demoTile?demo:()=>{
    show(item.name);
    add(body,'p',item.detail);
    if(item.scene) showScene(item.scene);
    if(item.features){
      const features=add(body,'ul','');
      features.className='package-features';
      for(const [title,description] of item.features){
        const row=add(features,'li','');
        add(row,'strong',title);
        add(row,'p',description);
      }
    }
    if(item.movie){
      const v=add(body,'video','');
      v.src='videos/'+item.movie;
      v.controls=true;
      v.style.width='100%';
    }
  };
}
modal.onclose=()=>body.replaceChildren();
$('#compare').onclick=()=>{
  show('Porównaj rozwiązania');
  for(const p of site.products){
    const group=add(body,'section','');
    group.className='comparison-item';
    if(p.recommended) group.classList.add('recommended');
    add(group,'h3',p.name+(p.recommended?' — rekomendowany':''));
    add(group,'p',p.lead);
  }
  add(body,'p','Zakres każdego wariantu dopasowujemy indywidualnie do Twojego domu i potrzeb.').className='comparison-note';
};
for(const p of site.projects){
  $('#realizacje').hidden=$('a[href="#realizacje"]').hidden=false;
  const card=add($('.projects'),'article','');
  const photo=add(card,'img','');
  photo.src='images/'+p.image;
  photo.alt=p.title;
  add(card,'h3',p.title);
  add(card,'p',p.description);
}
const contactForm=$('#contact-form');
const statusText=$('#status');
const sendButton=contactForm.querySelector('button[type="submit"]');
const sendLabel=sendButton.querySelector('.send-label');
const alternatives=$('#contact-alternatives');
const emailFallback=$('#email-fallback');
const copyFallback=$('#copy-fallback');
const copyStatus=$('#copy-status');
let sending=false;

function contactData(){
  return Object.fromEntries(new FormData(contactForm).entries());
}
function messageText(data){
  return [data.name ? 'Imię: '+data.name : '', 'E-mail: '+data.email, '', data.message].join('\n').trim();
}
function updateFallback(){
  const data=contactData();
  emailFallback.href='mailto:'+site.email+'?subject='+encodeURIComponent(data.subject)+'&body='+encodeURIComponent(messageText(data));
}
function contactStatus(type,message){
  statusText.dataset.state=type;
  statusText.textContent=message;
}
function contactFailure(message){
  contactStatus('error',message);
  alternatives.hidden=false;
  copyStatus.textContent='';
  updateFallback();
  sendLabel.textContent='Spróbuj ponownie';
}
contactForm.addEventListener('input',()=>{
  if(!alternatives.hidden){
    updateFallback();
    copyStatus.textContent='';
  }
});
copyFallback.addEventListener('click',async ()=>{
  try {
    await navigator.clipboard.writeText(messageText(contactData()));
    copyStatus.textContent='Skopiowano zapytanie. Wklej je do wiadomości e-mail.';
  } catch {
    const field=contactForm.querySelector('textarea');
    field.focus();
    field.select();
    copyStatus.textContent='Zaznaczono treść zapytania. Skopiuj ją ręcznie.';
  }
});
contactForm.addEventListener('submit',async e=>{
  e.preventDefault();
  if(sending) return;
  const data=contactData();
  if(!String(data.message||'').trim()){
    contactForm.querySelector('textarea').focus();
    contactFailure('Wpisz treść zapytania.');
    return;
  }
  sending=true;
  sendButton.disabled=true;
  sendLabel.textContent='Wysyłanie…';
  alternatives.hidden=true;
  copyStatus.textContent='';
  contactStatus('pending','Przekazujemy zapytanie do wysyłki…');
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{
    // Web3Forms AJAX: żądanie bez przechodzenia na zewnętrzną stronę.
    delete data.redirect;
    const response=await fetch(contactForm.action,{
      method:'POST',
      headers:{'Accept':'application/json','Content-Type':'application/json'},
      body:JSON.stringify(data),
      signal:controller.signal
    });
    if(!response.ok) throw new Error('HTTP '+response.status);
    const result=await response.json();
    if(result.success!==true && result.success!=='true') throw new Error('Submission not confirmed');
    // Nie usuwaj tekstu zmienionego przez klienta w trakcie wysyłki.
    const current=contactData();
    if(current.name===data.name && current.email===data.email && current.message===data.message) contactForm.reset();
    contactStatus('success','Dziękujemy! Formularz został przyjęty do wysyłki. Skontaktujemy się z Tobą na podany adres e-mail.');
    sendLabel.textContent='Wyślij zapytanie';
  }catch{
    contactFailure('Nie udało się potwierdzić wysyłki. Twoje zapytanie nadal jest w formularzu. Możesz spróbować ponownie lub wysłać je bezpośrednio e-mailem.');
  }finally{
    clearTimeout(timeout);
    sending=false;
    sendButton.disabled=false;
  }
});
addEventListener('pageshow',()=>{
  if(!sending) sendButton.disabled=false;
});

