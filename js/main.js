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
function demo(){
  show('Demo domu');
  body.append($('#demo').content.cloneNode(true));
  const sliders=body.querySelectorAll('input'), buttons=body.querySelectorAll('button');
  function update(scene){
    sliders.forEach(s=>s.previousElementSibling.value=s.value+'%');
    $('.room img').style.opacity=.12+.0088*sliders[0].value;
    $('.room div').style.height=sliders[1].value+'%';
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===scene));
  }
  sliders.forEach(s=>s.oninput=()=>update());
  buttons.forEach((b,i)=>b.onclick=()=>{
    sliders[0].value=[90,55,18][i];
    sliders[1].value=[0,25,72][i];
    update(i);
  });
  update(0);
}
document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=demo);
function add(parent,tag,text){
  const el=document.createElement(tag);
  el.textContent=text;
  parent.append(el);
  return el;
}
const demoTile={name:'Demo',image:'demo.webp',lead:'Sprawdź, jak światło i rolety zmieniają nastrój w salonie.'};
for(const item of [demoTile,...site.products]){
  const card=add($('.grid'),'article','');
  const tile=add(card,'button','');
  tile.className='tile';
  const picture=add(tile,'img','');
  picture.alt='';
  picture.loading='lazy';
  picture.src='images/'+item.image;
  add(tile,'strong',item.name);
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
  for(const p of [...site.products.slice(1),site.products[0]]){
    add(body,'h3',p.name);
    add(body,'p',p.lead);
  }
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
const statusText=$('#status');
statusText.textContent=site.email?'Otworzymy program pocztowy. Możesz też napisać na '+site.email:'Wersja demonstracyjna. Adres firmy nie został jeszcze ustawiony. Możesz skopiować treść zapytania.';
if(!site.email) $('form button').textContent='Kopiuj zapytanie';
$('form').onsubmit=async e=>{
  e.preventDefault();
  const field=$('textarea');
  if(site.email){
    location.href='mailto:'+site.email+'?subject=Smart%20Home&body='+encodeURIComponent(field.value);
    return;
  }
  try{
    await navigator.clipboard.writeText(field.value);
    statusText.textContent='Skopiowano treść. Wiadomość nie została wysłana.';
  }catch{
    field.select();
    statusText.textContent='Skopiuj zaznaczoną treść. Wiadomość nie została wysłana.';
  }
};
