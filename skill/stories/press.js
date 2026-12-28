// All reader choices stay in memory. Only the reviewed edition leaves the page.
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const {get,ids}=Practice,root=$('edition'),fixed=globalThis.PracticeInput;
const request=fixed?.id||new URLSearchParams(location.search).get('case');
const id=ids.includes(request)?request:ids[0],c=get(id),next=ids[(ids.indexOf(id)+1)%ids.length];
const url=k=>'practice.html?case='+k;
document.body.dataset.issue=id;
document.title=c.title+' · On deadline';
if(fixed){$('home').removeAttribute('href');$('issues').hidden=true}
else $('issues').innerHTML=ids.map(k=>`<a href="${url(k)}" ${k===id?'aria-current="page"':''}>${get(k).label}</a>`).join('');
let first,mode,inspected,draft;
const button=(key,line,cls='go')=>`<button class="${cls}" id="${key}">${line}</button>`;
function mast(step){
 return `<div class="mast"><b>On deadline <i>/</i> 0${ids.indexOf(id)+1}</b><ol aria-label="Progress">${['Call','Check','File'].map((t,i)=>`<li ${step===i?'aria-current="step"':''}>${i+1} · ${t}</li>`).join('')}</ol>${step?button('reset','Start over','restart'):'<span>~3 min</span>'}</div>`;
}
const source=()=>`<ul>${c.sources.map(([l,u])=>`<li><a href="${u}" target="_blank" rel="noopener noreferrer">${l} ↗</a></li>`).join('')}</ul>`;
const table=()=>`<div class="scroll"><table><thead><tr>${c.header.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${c.rows.map(row=>`<tr>${row.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const evidence=()=>`<details class="notes"><summary>Source records &amp; calculations</summary>${table()}<p>${c.method}</p>${source()}</details>`;
const stamp=()=>`<div class="stamp">${c.desk} &nbsp; / &nbsp; ${c.date}</div>`;
const art=i=>`<div class="art">${Plates.svg(id,i)}</div>`;
const options=opts=>`<div class="options">${opts.map(([txt],i)=>`<button data-answer="${i}"><b>${'ABC'[i]}</b><span>${txt}</span></button>`).join('')}</div>`;
function mount(html,focus=true){
 root.innerHTML=html;
 if($('reset'))$('reset').onclick=()=>start();
 if(focus){
  const heading=root.querySelector('h1');
  heading.tabIndex=-1;heading.focus({preventScroll:true});window.scrollTo(0,0);
 }
}
function choose(fn){
 for(const b of root.querySelectorAll('[data-answer]'))b.onclick=()=>fn(+b.dataset.answer);
}
function start(focus=true){
 mode=0;first=null;inspected=false;draft='';
 mount(mast(0)+`<div class="page"><div class="lead">${stamp()}<h1>${c.title}</h1><p>${c.scene}</p></div>
 <div class="visual">${art()}<p class="credit">Fictional newsroom scenario based on published figures.</p></div>
 <section class="decision"><h3>${c.call}</h3>${options(c.first)}</section></div>`,focus);
 choose(i=>{first=i;check()});
}
function check(){
 mount(mast(1)+`<div class="page review"><div class="lead">${stamp()}<h1>${c.move}</h1>
 <div class="reply"><strong>You chose · ${c.first[first][0]}</strong><p>${c.first[first][1]}</p></div>
 <p>${c.prompt}</p></div>
 <div class="visual"><div id="plate">${art(mode)}</div><div class="switches" role="group" aria-label="Compare evidence">
 ${c.modes.map((l,i)=>`<button aria-pressed="${mode===i}" data-mode="${i}">${l}</button>`).join('')}</div>
 <p id="reading" aria-live="polite">${c.read(mode)}</p></div>
 <div class="decision"><div id="unlock" ${inspected?'':'hidden'}><h3>${c.turn}</h3><p>${c.story}</p>${button('write','Choose a headline →')}</div>
 <p class="cue" id="cue" ${inspected?'hidden':''}>Try a different setting on the illustration to open the next step.</p></div></div>
 <div class="records" id="records" ${inspected?'':'hidden'}><div id="plot"></div><div><div class="stamp">Reporting notes</div><h2>Check the claim</h2><p>${c.limit}</p>${evidence()}</div></div>`);
 $('write').onclick=file;
 const modes=root.querySelectorAll('[data-mode]');
 for(const b of modes)b.onclick=()=>{
  mode=+b.dataset.mode;
  for(const el of modes)el.setAttribute('aria-pressed',String(b===el));
  $('plate').innerHTML=art(mode);$('reading').textContent=c.read(mode);
  if(mode!==0&&!inspected){inspected=true;$('records').hidden=false;StoryCharts.chart($('plot'),c.chart);$('cue').hidden=true;$('unlock').hidden=false}
 };
 if(inspected)StoryCharts.chart($('plot'),c.chart);
}
function file(){
 mount(mast(2)+`<div class="page"><div class="lead">${stamp()}<h1>What goes to print?</h1>
 <p>${c.read(mode)}</p>${mode===0?'<p>'+c.read(1)+'</p>':''}</div>
 <div class="visual">${art(mode)}<p class="credit">${c.limit}</p>${button('back','← Recheck evidence','restart')}</div>
 <div class="decision"><label for="draft">Try your own headline first <small>· Optional, stays here</small></label>
 <textarea rows="2" id="draft" maxlength="180" placeholder="Write the line you’d send…"></textarea>
 <h3>Pick the strongest of these three.</h3>${options(c.final)}</div></div>`);
 $('draft').value=draft;
 $('draft').oninput=e=>draft=e.target.value;
 $('back').onclick=check;
 choose(result);
}
function result(i){
 const ok=i===c.best;
 mount(mast(3)+`<div class="page done"><div class="lead">${stamp()}<h1>${ok?'Ready for print.':'One more edit.'}</h1>
 ${draft.trim()?'<p class="draft"><strong>Your draft · </strong><span id="local"></span></p>':''}
 <div class="reply"><strong>${c.final[i][0]}</strong><p>${c.final[i][1]}</p></div>
 <h3>Editor’s headline</h3><h2>${c.final[c.best][0]}</h2></div>
 <div class="visual">${art(1)}<p class="credit">Editor’s comparison · ${c.read(1)}</p></div>
 <div class="decision"><p>${c.limit}</p><div class="buttons">${button('save','Save illustrated story ↓')}${button('revise','Edit again','pill')}</div>
 <p class="credit" id="status" role="status">Offline HTML with the editor’s copy and sources. Your answers and draft stay private.</p></div></div>
 <div class="after"><section><div class="stamp">Take it to work</div><h2>${c.transfer}</h2>
 ${fixed?'':`<a class="go" href="${url(next)}">Next · ${get(next).label} →</a>`}
 ${button('guide','Facilitator notes ↓','pill')}${fixed?'':`<p class="technique"><a href="atlas.html#${{finish:'zoom',netflix:'equation',berkeley:'freeze'}[id]}">See how the technique works ↗</a></p>`}</section><section><h3>Check the record</h3><p>${c.story}</p>${evidence()}</section></div>`);
 if($('local'))$('local').textContent=draft;
 $('revise').onclick=file;
 $('save').onclick=()=>download(id+'-edition.html',edition(),'text/html');
 $('guide').onclick=()=>download(id+'-workshop.md',Practice.guide(id),'text/markdown');
}
function download(name,body,type){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}));
 a.download=name;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 $('status').textContent='Download requested · '+name;
}
function edition(){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.title}</title>
 <style>body{margin:5% auto;padding:0 6%;max-width:860px;font:17px/1.55 Georgia,serif;color:#152d2a;background:#fffdf7}
 h1{font-size:clamp(2rem,5vw,3.8rem);letter-spacing:-.045em;line-height:1.09;margin:.5em 0}svg{width:100%;border-radius:12px}
 b,.stamp,h3{font:bold 14px/1.45 system-ui;letter-spacing:.07em;text-transform:uppercase}b{display:block;border-bottom:3px double;padding-bottom:8px;margin-bottom:1em}
 a{color:#00584a}table{width:100%;text-align:left;font:14px/1.4 system-ui;border-collapse:collapse}td,th{border-bottom:1px solid #ccc;padding:.5em .22em}
 .scroll{overflow:auto}section{clear:both;border-top:1px solid;padding-top:1em}h3{margin-top:2em}
 @media(min-width:650px){.art{float:right;width:48%;margin:0 0 20px 30px}}@media print{body{font-size:11pt;margin:0;padding:0}h1{font-size:26pt}.art,table,section{break-inside:avoid}a:after{content:" (" attr(href) ")";overflow-wrap:anywhere;font-size:9pt}}</style></head>
 <body><b>On deadline &nbsp; / &nbsp; Data Storytelling Toolkit</b>${stamp()}<h1>${c.final[c.best][0]}</h1>${art(1)}
 <p>${c.read(0)}</p><p>${c.read(1)}</p><p>${c.story}</p><p><em>${c.limit}</em></p>
 <section><h3>The record</h3>${table()}<p>${c.method}</p>${source()}</section></body></html>`;
}
start(false);
})();
