(()=>{
'use strict';
const $=id=>document.getElementById(id);
function el(tag,txt,cls){const e=document.createElement(tag);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e}
function button(label,fn,cls='pill'){const b=el('button',label,cls);b.onclick=fn;return b}
function download(filename,data,type='text/markdown'){
 const a=el('a'),url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
 a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
const fixed=globalThis.StoryInput;
const params=new URLSearchParams(location.search);
let kind=fixed?.kind||params.get('story')||'mix',csv=fixed?.csv??null;
if(!['mix','pool','compound'].includes(kind))kind='mix';
$('style').value=Stories.direct(fixed?.brief||params.get('style')||'');
let customSynthetic=!!fixed?.synthetic;
let s,pos=0,guess=null,value,previous=false;
if(fixed){
 for(const id of ['books','home','atlas','cases','assignments','upload','why'])$(id).hidden=true;
 $('home').parentNode.prepend(el('strong','Data Storytelling Toolkit'));
}else if(location.protocol==='file:')$('home').href='index.html';
function load(start=null){
 s=Stories.build(kind,csv,$('style').value,customSynthetic);
 pos=Math.max(0,s.order.indexOf(start));guess=null;value=s.control.initial;previous=false;
 $('illustration').replaceChildren();
 $('illustration').replaceWith($('illustration').cloneNode(false));
 document.body.dataset.route=s.route;
 for(const b of $('books').children){
  b.setAttribute('aria-pressed',String(kind===b.dataset.kind));
  if(b.dataset.kind==='mix')b.textContent=s.kind==='mix'&&s.title!=='The missing 300'?'Your conversion story':'The missing 300';
 }
 document.title=s.title+' · '+s.style;
 render();
}
function draw(svg,i,v=s.control.initial,prev=false){
 if(kind==='mix')Population.draw(svg,s,i,v,prev);
 else Mechanisms.draw(svg,kind,i===4?Stories.simulate(s,v).params:s.params,i);
}
function caption(i){
 if(kind==='mix')return i<2?'100 equal shares of the audience':(i===4?'Scenario · ':'')+'Each figure represents 1% of visitors, rounded. Individuals are not tracked.';
 if(kind==='pool')return 'One month · Tank level shows subscribers. Pipe widths are illustrative.';
 return 'Area shows index value. Rings illustrate accumulation, independent of the week count.';
}
function track(i){
 $('track').replaceChildren(...s.order.map((id,j)=>{
  const b=button(String(j+1).padStart(2,'0'),()=>go(j),'step');
  b.title=s.labels[id];b.setAttribute('aria-label','Scene '+(j+1)+' · '+s.labels[id]);
  if(id===i)b.setAttribute('aria-current','step');return b;
 }));
 $('back').disabled=pos===0;
 $('forward').textContent=pos===s.order.length-1?'Replay ↻':i===1?(guess===null?'Skip to reveal →':'Reveal answer →'):s.route==='executive'&&i===5?'See the proof →':'Continue →';
}
function closeGraph(){
 $('graph').hidden=true;$('inspect').setAttribute('aria-expanded','false');$('inspect').textContent='See the chart';
}
$('inspect').onclick=()=>{
 if(!$('graph').hidden)return closeGraph();
 $('graph').hidden=false;$('inspect').setAttribute('aria-expanded','true');$('inspect').textContent='Hide chart';
 StoryCharts.chart($('graph'),StoryCharts.practice(s));
 $('graph').scrollIntoView({block:'nearest'});
};
function render(){
 closeGraph();
 const i=s.order[pos],a=s.scenes[i],box=$('interaction');
 previous=false;
 $('byline').textContent=(s.synthetic?'Synthetic example':'Your CSV')+'  /  '+s.labels[i];
 $('title').textContent=a.title;
 $('copy').textContent=a.body;
 $('limit').hidden=!(i===5||s.route==='executive'&&i===2);
 $('limit').textContent=s.boundary;
 $('caption').textContent=caption(i);
 $('why').href='atlas.html#'+a.technique;
 $('why').textContent='Behind this scene ↗';
 box.replaceChildren();
 if(i===1){
  const group=el('div',null,'choices');
  s.choices.forEach((txt,n)=>{
   const b=button(txt,()=>{guess=n;[...group.children].forEach((x,j)=>x.setAttribute('aria-pressed',String(n===j)));track(i)},'answer');
   b.setAttribute('aria-pressed',String(guess===n));group.append(b);
  });
  box.append(group);
 }
 if(i===2&&kind!=='compound'&&guess!==null)box.append(el('p',(guess===s.correct?'You called it. ':'You chose “'+s.choices[guess]+'”. ')+(kind==='pool'?'We needed the number of departures.':s.correct===3?'Neither group’s rate changed.':'Correct answer — '+s.choices[s.correct]+'.'),'note'));
 if(i===2&&kind==='compound'&&guess!==null)box.append(el('p','Your prediction for week 52 was “'+s.choices[guess]+'”. Compare it with the next scene.','note'));
 if(i===3&&kind==='compound'&&guess!==null)box.append(el('p','Your prediction was “'+s.choices[guess]+'”. The closest answer is '+s.choices[s.correct]+'.','note'));
 if(i===3&&kind==='mix'){
  const swap=button('Compare first period',()=>{
   previous=!previous;swap.textContent=previous?'Show second period':'Compare first period';
   draw($('illustration'),i,value,previous);
  });box.append(swap);
 }
 if(i===4){
  const c=s.control,field=el('div',null,'slider'),label=el('label',c.label),input=el('input'),read=el('strong'),result=el('output');
  input.type='range';input.id='scenario';label.htmlFor=input.id;input.min=c.min;input.max=c.max;input.step=c.step;input.value=value;
  result.setAttribute('for',input.id);result.setAttribute('aria-live','polite');
  function update(n){
   value=n;input.value=n;
   const sim=Stories.simulate(s,n);
   read.textContent=sim.input;result.textContent=[sim.result,Stories.feedback(s,n)].filter(Boolean).join(" · ");draw($('illustration'),i,value);
  }
  input.oninput=()=>update(+input.value);
  const row=el('div',null,'row');row.append(label,read);
  const buttons=el('div',null,'links');buttons.append(button(c.button,()=>update(c.other),'plain'),button('Reset',()=>update(c.initial),'plain'));
  field.append(row,input,result,buttons,el('p','Hypothetical scenario. The original numbers stay unchanged.','note'));
  box.append(field);update(value);
 }
 if(i===5&&s.route==='workshop')box.append(el('p','Discuss together. Which assumption would you check first? What evidence would change your decision?','discussion'));
 if(i!==4)draw($('illustration'),i);
 track(i);
 if(!fixed&&location.protocol!=='file:')history.replaceState(null,'','?story='+kind+'&style='+s.route+(csv===null?'&scene='+i:''));
}
function go(j){
 if(j<0||j>=s.order.length)return;
 pos=j;render();
 if(matchMedia('(max-width:800px)').matches)document.querySelector('.spread').scrollIntoView({block:'start'});
}
$('back').onclick=()=>go(pos-1);
$('forward').onclick=()=>{if(pos===s.order.length-1){value=s.control.initial;guess=null;go(0)}else go(pos+1)};
$('style').onchange=()=>load();
for(const b of $('books').children)b.onclick=()=>{if(kind===b.dataset.kind&&csv!==null){$('upload').click();return}kind=b.dataset.kind;csv=null;customSynthetic=false;load()};
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented)return;
 if(document.querySelector('dialog[open]')||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowRight')go(pos+1);if(e.key==='ArrowLeft')go(pos-1);
});
function evidence(){
 const div=el('div');
 div.append(el('p',(s.synthetic?'Synthetic example':'Supplied conversion data')+' · Original inputs and calculations','kicker'));
 const table=el('table');
 for(const row of [s.header,...s.rows]){const tr=table.insertRow();for(const cell of row)tr.append(el(row===s.header?'th':'td',cell))}
 div.append(table,el('p',s.method),el('p',s.boundary,'note'));return div;
}
$('proof').onclick=()=>{$('source').replaceChildren(evidence());$('evidence').showModal()};
for(const d of document.querySelectorAll('dialog'))d.querySelector('.close').onclick=()=>d.close();
$('upload').onclick=()=>{
 $('synthetic').checked=customSynthetic;$('error').textContent='';$('csv').value=csv??Facts.sample;$('file').value='';$('input').showModal();
};
$('example').onclick=()=>{$('csv').value=Facts.sample;$('file').value='';$('error').textContent=''};
$('file').onchange=async()=>{
 const file=$('file').files[0];if(!file)return;
 $('csv').value='';$('apply').disabled=true;
 try{if(file.size>65536)throw Error('Choose a small four-row CSV.');$('csv').value=await file.text();$('error').textContent=''}
 catch(e){$('error').textContent=e.message}finally{$('apply').disabled=false}
};
$('apply').onclick=()=>{
 try{const txt=$('csv').value;Stories.build('mix',txt,$('style').value);csv=txt;customSynthetic=$('synthetic').checked;kind='mix';load();$('input').close()}
 catch(e){$('error').textContent=e.message}
};
$('brief').onclick=()=>download(kind+'-decision.md',Stories.memo(s));
$('board').onclick=()=>download(kind+'-storyboard.md',Stories.memo(s,'storyboard'));
$('save').onclick=()=>{
 const main=el('main');main.append(el('small',(s.synthetic?'Synthetic example':'Your CSV')+' / '+s.style),el('h1',s.title));
 for(const i of s.order){
  const article=el('article'),a=s.scenes[i],svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  draw(svg,i,i===4?value:s.control.initial);
  article.append(el('h2',a.title),el('p',a.body));
  if(i===1)article.append(el('p',s.choices.join(' / ')));
  if(i===4){const sim=Stories.simulate(s,value);article.append(el('p','Hypothetical · '+s.control.label+' '+sim.input+' → '+sim.result))}
  article.append(svg,el('small',caption(i)));if(i===5)article.append(el('p',s.boundary));main.append(article);
 }
 main.append(el('h2','Evidence'),evidence());
 download(kind+'-illustrated.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Illustrated story</title><style>body{color:#112d26;background:#faf9f4;font:18px/1.5 Arial;margin:6% auto;padding:0 5%;max-width:740px;overflow-wrap:anywhere}h1,h2{font:normal 2em/1.1 Georgia}article{border-top:1px solid #b4c5ba;margin:2em 0;break-inside:avoid}svg{max-width:600px;width:100%;display:block;margin:auto}th,td{font-size:.8em;text-align:left;padding:4px}small{color:#376157}</style>'+main.outerHTML+'</html>','text/html');
};
load(params.has('scene')?Number(params.get('scene')):null);
})();
