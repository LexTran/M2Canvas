(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
$$('a[aria-disabled=true]').forEach(link => link.addEventListener('click', ev => ev.preventDefault()));
const film = $('#movie'), take = $('#take'), poster = $('#poster');
const chapters = $$('.chapters button');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const play = media => media.play().catch(() => {media.controls=true});
function startFilm(time){
  take.pause();
  const opening = !poster.hidden;
  poster.hidden=true;
  if(opening) film.muted=false;
  if(time!==undefined) film.currentTime=time;
  play(film);
}
poster.onclick=()=>startFilm(0);
$('#watch').addEventListener('click',()=>startFilm());
chapters.forEach(b=>b.onclick=()=>{startFilm(Number(b.dataset.at)); $('#film').scrollIntoView({block:'start'});});
film.addEventListener('play',()=>{take.pause();poster.hidden=true});
film.addEventListener('ended',()=>{poster.hidden=false; chapters.forEach(b=>b.classList.remove('active'))});
film.addEventListener('timeupdate',()=>{
  const active=chapters.filter(b=>Number(b.dataset.at)<=film.currentTime+.03).pop();
  chapters.forEach(b=>b.classList.toggle('active',b===active));
});
// In-memory cues work from file:// without fetching cross-origin text tracks.
const tracks={};
for(const [lang,label] of [['en','English'],['zh','简体中文']]){
 if(!window.VTTCue)break;
 const track=film.addTextTrack('captions',label,lang);
 track.mode='hidden';
 for(const sub of window.filmSubs){
   const cue=new VTTCue(sub.start,sub.end,sub[lang]);
   cue.size=92;track.addCue(cue);
 }
 tracks[lang]=track;track.mode='disabled';
}
$('#subs').onchange=()=>{
 for(const [lang,track] of Object.entries(tracks))track.mode=$('#subs').value===lang?'showing':'disabled';
};
film.textTracks.addEventListener('change',()=>{
 const active=Object.keys(tracks).find(k=>tracks[k].mode==='showing');
 $('#subs').value=active||'off';
});
let mode='t', ix=0, visible=false, paused=false, manual=false;
const examples=()=>window.samples.filter(s=>s.key[0]===mode);
const names={t28:'Bend and gesture',t0:'Walk in a circle',t5:'Stamp down',t36:'Point forward',t23:'Walk and gesture',t22:'Adjust a coat'};
const label=(item,j)=>names[item.key]||item.dataset+' '+(item.track||'clip '+(j+1));
function soundLabel(){$('#sound').textContent=take.muted?'Play with music':'Mute music'}
function waveform(key) {
 const vals=window.amplitudes[key];
 $('#waveform').hidden=!vals;
 $('#bars').replaceChildren();
 if(!vals)return;
 $('#seek').value='0';
 for(const val of vals){
  const bar=document.createElement('span');bar.style.height=val+'%';$('#bars').append(bar);
 }
}
$('#seek').oninput=()=>{
 if(Number.isFinite(take.duration))take.currentTime=take.duration*Number($('#seek').value)/1000;
};
take.ontimeupdate=()=>{
 if(mode!=='m'||!take.duration)return;
 const v=take.currentTime/take.duration;
 $('#seek').value=Math.round(1000*v);
 $('#seek').setAttribute('aria-valuetext',take.currentTime.toFixed(2)+' s');
 const bars=$$('#bars span');
 bars.forEach((b,i)=>b.classList.toggle('heard',i/bars.length<=v));
};
function select(n,auto=true){
 const list=examples();
 ix=(n+list.length)%list.length;
 const item=list[ix], music=mode==='m';
 $('#source').textContent=item.dataset;
 $('#inputType').textContent=music?'Music condition':'Text prompt';
 $('#prompt').textContent=music?(item.track?'Track '+item.track:'OmniHuMo • excerpt '+(ix===3?'01':'02')):'“'+item.prompt.trim()+'”';
 $('#counter').textContent=String(ix+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');
 $('#runtime').textContent=(item.frames/item.fps).toFixed(2)+' s   ·   '+item.fps+' fps'+(music?'   ·   Original audio':'   ·   Generated motion');
 $('#sound').hidden=!music;waveform(item.key);
 if(!music)take.muted=true;
 take.pause();
 take.poster='static/images/'+item.key+'.jpg';
 take.src='static/videos/'+item.key+'.mp4';
 take.setAttribute('aria-label','Generated motion for '+label(item,ix));
 take.load();paused=false;
 $$('#choices button').forEach((b,j)=>b.setAttribute('aria-pressed',String(ix===j)));
 if(auto){manual=true;film.pause();play(take)}
 soundLabel();
}
function setTask(value,auto=true){
 mode=value;
 $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(value===b.dataset.mode)));
 const choices=$('#choices');
 choices.replaceChildren();
 examples().forEach((item,j)=>{
  const b=document.createElement('button'),image=new Image();
  b.setAttribute('aria-label',label(item,j));
  b.title=label(item,j);image.src='static/images/'+item.key+'.jpg';image.alt='';
  b.append(image);b.onclick=()=>select(j);choices.append(b);
 });
 select(0,auto);
}
$$('[data-mode]').forEach(b=>b.onclick=()=>setTask(b.dataset.mode));
$('.prev').onclick=()=>select(ix-1);$('.next').onclick=()=>select(ix+1);
$('#sound').onclick=()=>{film.pause();take.muted=!take.muted;soundLabel();if(take.paused)play(take)};
take.addEventListener('volumechange',soundLabel);
take.addEventListener('play',()=>{film.pause();paused=false});
take.addEventListener('pause',()=>{if(visible&&take.readyState>=3)paused=true});
setTask('t',false);
const galleryObserver=new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;
 if(visible&&film.paused&&!paused&&(!reduced||manual)&&take.muted)play(take);
 if(!visible&&!take.paused)take.pause();
},{threshold:.26});
galleryObserver.observe(take);
$('#gallery').onkeydown=e=>{
 if(e.target===take)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(ix+(e.key==='ArrowLeft'?-1:1))}
};
const sc=window.scanData;
const slider=$('#position');let timer;
function updateRow(idx){
 slider.value=idx;
 $('#pose').src='static/images/pose'+sc.frames[idx]+'.png';
 $('#scan').style.setProperty('--row',(100*sc.rows[idx]/255)+'%');
 const seconds=(sc.frames[idx]/30).toFixed(2)+' s';
 $('#instant').textContent=seconds;
 slider.setAttribute('aria-valuetext',seconds);
}
function stop(){
 clearInterval(timer);timer=null;
 $('#cycle').innerHTML='<svg><use href="#play"/></svg>';
 $('#cycle').setAttribute('aria-label','Play six reference poses');
}
$('#cycle').onclick=()=>{
 if(timer)return stop();
 $('#cycle').textContent='Ⅱ';$('#cycle').setAttribute('aria-label','Pause reference poses');
 updateRow(0);
 timer=setInterval(()=>{if(+slider.value===5)return stop();updateRow(+slider.value+1)},600);
};
slider.oninput=()=>{stop();updateRow(+slider.value)};
updateRow(3);
const diagrams={
 overview:['Training and inference with the shared autoencoder and flow Transformer',$('#explain').textContent],
 motivation:['Pose vectors in MDM and EDGE, discrete tokens in AnyMo and continuous motion and music canvases in M²Canvas','MDM and EDGE use pose vectors with different frame rates and dimensions. AnyMo maps motion to discrete tokens. M²Canvas places motion and music on a shared time axis and generates both limb movements and the global path.'],
 canvas:['Motion and music canvases with white lines marking the same instant in both grids','The motion canvas maps x, y and z coordinates to red, green and blue. Each row of the music canvas stores 512 audio features in 256 pairs. Column j holds features j and j + 256 in red and green, with blue set to zero.'],
 root:['Decoded and reference root paths with first differences, second differences and changes in heading','The trajectory loss compares displacement, changes in velocity and wrapped heading differences. Across the angle boundary, a change from +179° to −179° counts as a 2° turn.']
};
$$('[data-diagram]').forEach(b=>b.onclick=()=>{
 $$('[data-diagram]').forEach(btn=>btn.setAttribute('aria-pressed',String(b===btn)));
 const name=b.dataset.diagram;
 $('#diagram').src='static/images/'+name+'.png';
 $('#diagram').alt=diagrams[name][0];$('#explain').textContent=diagrams[name][1];
});
const resultView = $('#result-view');
function showResults() {
  const key = resultView.value;
  $$('[data-results]').forEach(panel => {
    panel.hidden = panel.dataset.results !== key;
    if (!panel.hidden) panel.querySelectorAll('.table-scroll').forEach(el => { el.scrollLeft = 0; });
  });
  $('.score-key').hidden = key === 'summary' || key === 'ratings';
}
const wideResults = $$('.matrix');
function markWide(el) {
  const overflow = el.scrollWidth > el.clientWidth + 1;
  el.classList.toggle('wide-table', overflow);
  el.tabIndex = overflow ? 0 : -1;
}
const observeWidths = new ResizeObserver(entries => entries.forEach(e => markWide(e.target)));
wideResults.forEach(el => observeWidths.observe(el));
resultView.addEventListener('change', showResults);
$('.result-picker').hidden = false;
showResults();
const dialog=$('#lightbox');
$('.enlarge').onclick=()=>{
 $('#large').src=$('#diagram').src;$('#large').alt=$('#diagram').alt;
 dialog.showModal();$('#lightbox div').scrollLeft=0;
};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
$('#copy').onclick=async()=>{
 const content=$('#bibtex').textContent;
 let ok=false;
 try{await navigator.clipboard.writeText(content);ok=true}
 catch{
  const sel=window.getSelection(),range=document.createRange();
  range.selectNodeContents($('#bibtex'));sel.removeAllRanges();sel.addRange(range);
  ok=document.execCommand('copy');if(ok)sel.removeAllRanges();
 }
 $('#copy').textContent=ok?'Copied':'Select and copy';
 setTimeout(()=>$('#copy').textContent='Copy BibTeX',1800);
};
const nav=$$('.navitems a');
function syncNav(){
 const curr=nav.filter(a=>$(a.hash).getBoundingClientRect().top<=130).pop();
 nav.forEach(a=>a.classList.toggle('active',curr===a));
}
window.addEventListener('scroll',syncNav,{passive:true});syncNav();
})();
