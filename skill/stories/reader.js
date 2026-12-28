(()=>{
'use strict';
const $=id=>document.getElementById(id);
const {fmt,sign,specs}=Desk;
const fixed=globalThis.InvestigationInput;
const params=new URLSearchParams(location.search);
const ids=['flight','pit','bags','sun'];
const el=(tag,text,cls)=>{
 const node=document.createElement(tag);
 if(text!=null)node.textContent=text;
 if(cls)node.className=cls;
 return node;
};
function button(label,handler){
 const b=el('button',label,'pill');
 b.type='button';b.onclick=handler;
 return b;
}
const press=(b,yes)=>b.setAttribute('aria-pressed',String(yes));
function table(rows){
 const t=el('table');
 rows.forEach((r,i)=>{
  const tr=el('tr');
  for(const cell of r)tr.append(el(i?'td':'th',cell));
  t.append(tr);
 });
 return t;
}
let config,current,call='',byRate=false;
function timing(box,m){
 const {groups,meanDelta,tailDelta,medianDelta}=m.data;
 const ceiling=Math.max(...groups.map(g=>g.max));
 box.append(el('p',m.src.metric+' · '+m.src.unit,'micro'));
 for(const [label,key,diff] of [['Mean','mean',meanDelta],m.plan.candidates[0].key==='median'?['Median','median',medianDelta]:[m.format(m.value),'tail',tailDelta]]){
  const lap=el('div',null,'lap'),top=el('div',null,'row');
  top.append(el('strong',label),el('strong',sign(diff)));
  lap.append(top);
  for(const g of groups){
   const line=el('div',null,'row'),track=el('div',null,'track'),fill=el('span');
   line.append(el('span',g.label),el('b',fmt(g[key])));
   fill.style.width=(ceiling?g[key]*100/ceiling:0)+'%';
   track.append(fill);lap.append(line,track);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    fill.animate([{width:'0%'},{width:fill.style.width}],{duration:550,easing:'ease-out'});
  }
  box.append(lap);
 }
 box.append(el('small','Both scales run from zero to '+fmt(ceiling)+'. Changes compare the second group with the first.'));
}
function tickets(box,m){
 const nav=el('div',null,'toggle'),pair=el('div',null,'tickets');
 const buttons=['Count','Rate'].map((label,i)=>button(label,()=>{byRate=!!i;update()}));
 nav.append(...buttons);
 const delta=el('strong'),caption=el('p');
 function update(){
  buttons.forEach((b,i)=>press(b,byRate===!!i));
  pair.replaceChildren();
  for(const g of m.data.groups){
   const t=el('div',null,'ticket');
   t.append(el('b',g.label),el('strong',fmt(byRate?g.rate:g.count)),el('span',byRate?'per '+fmt(m.value)+' '+m.src.unit:m.src.metric),
    el('small',fmt(g.base)+' '+m.src.unit));pair.append(t);
  }
  delta.textContent=sign(byRate?m.data.rateDelta:m.data.countDelta);
  caption.textContent=byRate?'Change per '+fmt(m.value)+' '+m.src.unit:'Change in '+m.src.metric;
 }
 update();box.append(nav,pair,delta,caption);
}
function calendar(box,m){
 const {r,n,pairs}=m.data;
 const strip=el('div',null,'calendar');
 strip.tabIndex=0;strip.setAttribute('role','region');strip.setAttribute('aria-label','Paired readings. Scroll horizontally for all pairs.');
 const max=k=>Math.max(...m.src.rows.map(row=>row[k]))||1;
 const mx=max('x'),my=max('y');
 for(const p of pairs){
  const pair=el('div',null,'pair');
  const reading=(when,v,ceiling)=>{
   const d=el('div',when);d.append(el('b',fmt(v)));
   d.style.setProperty('--level',v*100/ceiling+'%');return d;
  };
  pair.append(reading(p.from,p.x,mx),el('span','↓'),reading(p.to,p.y,my));
  strip.append(pair);
 }
 box.append(el('p',m.src.metric,'micro'),strip,el('p',m.src.unit,'micro'),el('br'),
  el('strong','r = '+fmt(r)+' · '+n+' pairs'),el('p','Scroll across the pairs. Each row is shaded relative to its own maximum. '+(r==null?'One series is constant.':'')));
}
let shown=false,localLabel='',step=1;
function scenario(box,m){
 const {data:d,value:v,src}=m,[a,b]=d.groups;
 const unit='per '+fmt(v)+' '+src.unit;
 const steps=[
  [a.label+' · Observed',a.rate,'Each group has its original share and rate.'],
  ['New mix · Scenario',d.adjusted,'Only the shares change. The '+a.label+' rates stay fixed.'],
  [b.label+' · Observed',b.rate,'Both the shares and the rates now match '+b.label+'.']
 ];
 const nav=el('div',null,'stages'),display=el('div',null,'readout'),note=el('p'),value=el('strong');
 const buttons=steps.map(([title],i)=>button(title,()=>show(i)));
 function show(i){
  step=i;
  buttons.forEach((b,j)=>press(b,i===j));
  note.textContent=steps[i][2];
  value.textContent=fmt(steps[i][1]*v);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)value.animate([{transform:'translateY(-8px)',opacity:.5},{transform:'translateY(0)',opacity:1}],{duration:260});
 }
 nav.append(...buttons);
 display.append(value,el('span',unit));
 box.append(el('p','Hold one thing fixed','micro'),nav,display,note);
 const row=el('div',null,'stages');
 for(const [label,x] of [['Mix',d.mix],['Within groups',d.within],['Net change',d.rateDelta]]){
  const cell=el('div');cell.append(el('small',label),el('b',sign(x*v)));row.append(cell);
 }
 box.append(row);show(step);
}
function groups(m){
 const target=$('groups'),flight=m.id==='flight';
 target.hidden=m.kind!=='segmented'||$('brief').hidden;
 if(target.hidden)return;
 const {segments,groups:[a,b],rateDelta}=m.data;
 const works=m.plan.candidates[0].key==='workload';
 const key=works?'countDelta':'delta',factor=works?1:m.value;
 const rows=segments.slice().sort((x,y)=>Math.abs(y[key])-Math.abs(x[key])||x.label.localeCompare(y.label));
 const change=works?m.data.countDelta:rateDelta;
 const against=rows.filter(z=>z[key]*change<0);
 const conflicts=rows.filter(z=>z.delta*z.countDelta<0);
 const noun=flight?'airlines':'groups';
 const label=works?'cases':'per '+fmt(m.value)+' '+m.src.unit;
 $('local').textContent=flight?'The airline departures board':'Inside each group';
 $('exceptions').textContent=against.length?against.length+' of '+rows.length+' '+noun+' went the other way.':change?'No group moved against the total.':'Look inside the flat total.';
 $('groupNote').textContent='Select a row to compare the count and rate. The board shows changes in '+(works?'case counts':'rates')+' from '+a.label+' to '+b.label+', largest absolute movement first.';
 const board=$('board'),detail=$('single');
 board.replaceChildren();
 const caption=el('div',null,'row');caption.append(el('span',flight?'Operating carrier':'Segment'),el('span','Change · '+label));board.append(caption);
 const buttons=rows.map(z=>{
  const b=button('',()=>select(z));b.className='boardrow';
  b.append(el('span',z.label),el('small',z[key]*change<0?'Against trend':z.countDelta*z.delta<0?'Count vs rate':''),el('b',sign(z[key]*factor)));
  return b;
 });
 function select(z){
  localLabel=z.label;
  buttons.forEach((button,i)=>press(button,rows[i]===z));
  const contrary=z.delta*z.countDelta<0;
  detail.replaceChildren(el('p',z.label,'kicker'),el('h3',contrary?'Count and rate moved apart.':'The count '+Desk.move(z.countDelta)+'. The rate '+Desk.move(z.delta)+'.'),
   el('p',m.src.metric+' went from '+fmt(z.before.count)+' to '+fmt(z.after.count)+' ('+sign(z.countDelta)+').'),
   el('p','The rate went from '+fmt(z.before.rate*m.value)+' to '+fmt(z.after.rate*m.value)+' per '+fmt(m.value)+' '+m.src.unit+'.'),
   el('p','This group’s share of the base went from '+fmt(z.before.share*100,2)+'% to '+fmt(z.after.share*100,2)+'%.','note'));
  if(flight&&z.label==='SkyWest'&&!fixed){const a=el('a','Explore the SkyWest case','pill');a.href='investigate.html?case=bags';detail.append(a)}
 }
 board.append(...buttons);
 select(rows.find(z=>z.label===localLabel)||conflicts[0]||against[0]||rows[0]);
}
function arrange(m){
 const {plan:p}=m;
 const workshop=p.audience==='team',hidden=workshop&&!shown;
 $('brief').hidden=$('test').hidden=$('records').hidden=hidden;
 $('reveal').hidden=!hidden;
 $('approach').textContent=hidden?'Make a prediction before opening the evidence.':Editorial.audiences[p.audience]+' · '+p.treatment;
 $('focus').value=p.focus;$('audience').value=config.audience||'auto';
 $('finding').textContent=({lead:'The lead',joint:'Joint finding',hold:'Evidence limit'})[p.status]+' · '+p.candidates[0].label;
 $('reason').textContent=p.reason+' '+p.selectionRule;
 $('counter').textContent=p.counter;
 $('ranked').replaceChildren(...p.candidates.map(c=>{
  const box=el('div'),b=button(c.label,()=>{refocus(c.key);if($('brief').hidden)$('deskbar').scrollIntoView();else $('brief').focus()});
  press(b,p.selected.includes(c.key));
  const copy=el('div');
  copy.append(el('b',c.headline),el('p',c.reason));
  box.append(b,copy);return box;
 }));
 $('cutoff').hidden=p.focus==='auto';
 $('min-label').textContent='Minimum magnitude · '+p.candidates[0].unit;
 $('minimum').max=String(Math.max(1e12,p.minimum));
 $('minimum').value=p.minimum;
 $('limit').textContent=p.threshold||(p.focus==='auto'?'Choose a specific measure to test a decision threshold.':'Zero means no minimum. A change exactly at the boundary qualifies.');
 $('invitation').textContent=workshop?p.prompt:m.kind==='segmented'?'Choose the decision':'Make your call';
 $('calls').hidden=workshop;
 $('predictions').hidden=!workshop;
 if(workshop){
  $('predictions').replaceChildren(...p.predictions.map(answer=>button(answer,()=>{
   call=p.prompt+' '+answer;shown=true;
   measure(current.value,true);
   $('test').focus();
  })));
  $('response').textContent=call?(call+' · '+(p.answer?'Result · '+p.answer:p.reason)):'Compare your prediction with the evidence.';
 }
 const first=p.audience==='executive'?$('brief'):$('test');
 if($('deskbar').nextElementSibling!==first)$('deskbar').after(first);
 $('test').querySelector('a').hidden=p.audience==='executive';
 for(const id of ['save','print','memo'])$(id).disabled=hidden;
 $('warning').textContent=hidden?'Reveal the finding to save the brief.':'Exports contain the evidence and editorial reasoning. Review the included records before sharing.';
 groups(m);
}
function refocus(focus){
 if(current.plan.audience==='team'){call='';shown=false}
 config.focus=focus;config.minimum=0;localLabel='';
 if(current.kind==='rate')byRate=focus==='rate';
 measure(current.value,true);
}
$('focus').onchange=()=>refocus($('focus').value);
for(const id of ['audience','delivery'])for(const [k,name] of Object.entries(Editorial.audiences))$(id).add(new Option(name,k));
$('audience').onchange=()=>{shown=false;call='';$('response').textContent='Test the evidence';config.audience=$('audience').value;measure(current.value,true)};
$('cutoff').onsubmit=e=>{e.preventDefault();config.minimum=Number($('minimum').value);measure(current.value,true);$('brief').focus()};
$('reveal').onclick=()=>{shown=true;measure(current.value);$('test').focus()};
function measure(value,resetChart=false){
 if(current&&value!==current.value&&['rate','segmented'].includes(current.kind)&&config.focus!=='workload'&&config.minimum){
  config.minimum=Number((config.minimum*value/current.value).toPrecision(15));
 }
 config.value=value;const m=current=Editorial.build(config);
 arrange(m);
 for(const key of ['turn','setup','control','method','claim','proof','action','caveat'])$(key).textContent=m[key];
 $('choice').value=value;
 for(const b of $('presets').children)press(b,b.value===String(value));
 const scene=$('scene');scene.replaceChildren();
 ({segmented:scenario,distribution:timing,rate:tickets,lag:calendar})[m.kind](scene,m);
 const old=!resetChart&&$('chart').querySelector('[aria-pressed=true]')?.textContent;
 StoryCharts.chart($('chart'),m.graph);
 if(old)for(const b of $('chart').querySelectorAll('button'))if(b.textContent===old)b.click();
 $('tables').replaceChildren(table(m.table));
 if(m.kind==='lag')$('tables').append(table([['First period','Second period','X','Y'],...m.data.pairs.map(p=>[p.from,p.to,p.x,p.y])]));
}
function openStory(c){
 config={...c};
 const m=Editorial.build(config),{src,id}=m;
 current=null;shown=false;step=1;localLabel='';$('ranking').open=false;
 $('focus').replaceChildren(new Option('Automatic','auto'),...m.plan.candidates.map(c=>new Option(c.label,c.key)));
 call='';byRate=false;
 document.body.dataset.case=id;
 document.title=src.title+' · Data Storytelling Toolkit';
 $('response').textContent='Test the evidence';
 $('records').open=false;
 for(const b of $('books').children)press(b,b.dataset.id===id);
 for(const key of ['name','title','lead','note'])$(key).textContent=src[key];
 $('calls').replaceChildren(...src.choices.map((answer,i)=>button(answer,e=>{
  call=answer;shown=true;
  const focus={distribution:['mean','tail','auto'],rate:['workload','rate','auto'],lag:['timing','timing','auto'],segmented:['workload','rate','within']}[m.kind];
  const previous=config.focus;
  config.focus=id==='sun'?'peaks':id==='pit'&&i===2?'tail':focus[i];if(previous!==config.focus)config.minimum=0;localLabel='';
  for(const b of $('calls').children)press(b,b===e.currentTarget);
  $('response').textContent='Your call · '+answer;
  if(id==='pit'){
   measure(i===2?99:90,true);
   $('response').textContent+=[' · A shorter average hides a slower P90',' · P90 added '+fmt(current.data.tailDelta)+' seconds',' · The longest visit got faster'][i];
  }
  if(m.kind==='segmented'||id==='sun')measure(current.value,true);
  if(id==='sun')$('response').textContent+=[ ' · Most total sunshine',' · Warmest afternoons',' · The peaks are two months apart'][i];
  if(m.kind==='rate'){
   byRate=i===1;measure(current.value,true);
   if(id==='bags')$('response').textContent+=[' · The team handled '+fmt(current.data.countDelta)+' more cases',' · The share of affected bags fell',' · The desk got busier as the rate fell'][i];
  }
  if(m.custom&&m.kind==='lag')measure(i===1?Math.max(current.value,1):0,true);
  if(m.custom&&m.kind==='distribution')measure(current.value,true);
  const target=current.plan.audience==='executive'?$('brief'):$('test');
  target.focus({preventScroll:true});$('deskbar').scrollIntoView();
 })));
 if(m.custom){
  $('art').replaceChildren(el('p',specs[m.kind].title,'micro'),el('strong',src.rows.length),el('p','records · '+src.metric+' / '+src.unit));
 }else if(id==='flight')plane($('poster'));else poster($('poster'),id);
 $('sources').replaceChildren(...src.links.map(([label,url])=>{
  const a=el('a',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
 }));
 if(!m.custom){
  $('sources').append(button('Download data',()=>{
   if(current.kind==='segmented')return download(Atlas.csv({fields:specs.segmented.fields},current.src.rows),'csv','text/csv');
   const fields=current.table[0].map(v=>v.replaceAll(',',''));
   const rows=current.table.slice(1).map(r=>Object.fromEntries(fields.map((k,i)=>[k,r[i]])));
   download(Atlas.csv({fields},rows),'csv','text/csv');
  }));
 }
 $('choice').replaceChildren(...m.options.map(x=>new Option(m.format(x),x)));
 $('choice').hidden=m.options.length<=7;$('presets').hidden=!$('choice').hidden;
 $('control').htmlFor=$('choice').hidden?'':'choice';
 $('presets').replaceChildren(...($('choice').hidden?m.options:[]).map(x=>{
  const b=button(m.format(x),()=>change(x));b.value=x;return b;
 }));
 $('choice').onchange=()=>change(+$('choice').value);
 function change(v){if(current.plan.audience==='team')call='';if(m.kind==='rate')byRate=true;measure(v)}
 $('more').hidden=!!fixed;
 if(!fixed){
  $('lesson').href='atlas.html#'+({segmented:'freeze',distribution:'zoom',rate:'equation',lag:'timeline'})[m.kind];
  const next=ids[(ids.indexOf(id)+1)%ids.length];
  $('next').textContent='Next · '+Observations[next].name+' →';$('next').href='investigate.html?case='+next;
 }
 measure(m.value,true);
}
function download(text,ext,type){
 const url=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}));
 const a=el('a');a.href=url;a.download=current.id+'-'+current.kind+'-'+current.value+'.'+ext;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function brief(){
 const d=document.implementation.createHTMLDocument(current.src.title);
 const meta=el('meta');meta.name='viewport';meta.content='width=device-width,initial-scale=1';
 const charset=el('meta');charset.setAttribute('charset','utf-8');
 d.head.prepend(charset,meta);
 d.head.append(el('style','body{margin:5% auto;width:90%;max-width:800px;color:#163830;font:17px/1.5 system-ui;overflow-wrap:anywhere}h1,h2{line-height:1.15;font-family:Georgia,serif}svg{width:100%;height:auto}table{display:block;overflow:auto;border-collapse:collapse;font-variant-numeric:tabular-nums}td,th{padding:8px;border:1px solid #ccc;white-space:nowrap}a{display:block;color:#06564b}'));
 const m=current,article=d.body;
 article.append(el('p',m.src.name),el('h1',m.src.title));
 if(call)article.append(el('p','Initial call · '+call));
 article.append(el('h2',m.claim),el('p',m.proof),el('h3','Keep in view'),el('p',m.plan.counter),el('h3',m.graph.title),el('p',m.graph.unit),
  $('chart').querySelector('svg').cloneNode(true),el('h2','Decision'),el('p',m.action),el('p',m.caveat),el('h2','Method'),el('p',m.method),el('p',m.src.note));
 const details=el('details');details.append(el('summary','Why this headline?'));
 for(const [label,value] of Editorial.notes(m))if(label!=='Keep in view')details.append(el('h3',label),el('p',value));
 article.append(details,el('h2','Evidence'),$('tables').cloneNode(true));
 for(const a of $('sources').querySelectorAll('a'))article.append(a.cloneNode(true));
 return '<!doctype html>'+d.documentElement.outerHTML;
}
$('save').onclick=()=>download(brief(),'html','text/html');
$('memo').onclick=()=>download(Editorial.memo(current,call),'md','text/markdown');
$('print').onclick=()=>window.print();
// A file never chooses a date order or an ambiguous mapping on the reader's behalf.
let scan;
const templates={
 segmented:'period,segment,conversions,visitors\nJan,Web,81,90\nJan,App,1,10\nFeb,Web,10,10\nFeb,App,18,90',
 distribution:'period,minutes\n'+[...Array.from({length:10},(_,i)=>'A,'+(i+1)),...Array.from({length:10},(_,i)=>'B,'+(i<8?2:12))].join('\n'),
 rate:'year,events,eligible\n2023,12,200\n2024,15,300',
 lag:'week,spend,orders\nW1,5,2\nW2,12,6\nW3,8,10\nW4,15,8\nW5,6,15\nW6,9,7'
};
const hints={segmented:"Use the same 2–30 non-overlapping segments in both periods. Check the group totals before interpreting the split.",distribution:'Two groups of 10–250 readings each. Use nonnegative values.',rate:'Exactly two periods. Counts must be whole numbers within a positive eligible base.',lag:'6–120 rows with consecutive, unique periods and two nonnegative measurements.'};
for(const [k,s] of Object.entries(specs)){
 $('templates').append(button(s.title,()=>{
  $('file').value='';$('csv').value=templates[k];$('synthetic').checked=true;inspect();
 }));
}
function inspect(){
 $('build').disabled=true;$('fields').hidden=true;$('match').textContent=$('error').textContent='';
 $('ordered').checked=false;$('question').value=$('source').value='';
 if(!$('csv').value.trim())return;
 try{
  scan=Desk.inspect($('csv').value);
  $('kind').replaceChildren(new Option('Choose the question',''),...scan.options.map(o=>new Option(specs[o.key].title+(o.ready?' · fits these columns':''),o.key)));
  $('kind').value=scan.suggestion||'';
  const names=scan.columns.map(h=>h.toLowerCase());
 const route=['cohort','age','count','base'].every(h=>names.includes(h))?['compare.html?import=1','Use the cohort reader for matched ages']:
  ['period','segment','visitors','conversions'].every(h=>names.includes(h))?['index.html?story=mix','Use the mix shift reader for segmented conversions']:null;
 $('match').textContent=scan.data.length+' records. '+(scan.suggestion?'Suggested from your columns. Review the mapping below.':'No single match. Choose a question and map your columns.');
  if(route){
   const a=el('a',route[1]+' ↗');a.href=route[0];a.style.textDecoration='underline';
   $('match').append(el('br'),a,el('small',' · Reopen the CSV there.'));
  }
  $('fields').hidden=false;mapping();
 }catch(e){$('error').textContent=e.message}
}
function mapping(){
 const k=$('kind').value,s=specs[k];
 $('error').textContent=$('why').textContent=$('metric').value=$('unit').value='';
 $('ordered').checked=false;$('confirm').hidden=k!=='lag';$('build').disabled=!s;
 document.querySelector('.labels').hidden=!s;
 $('maps').replaceChildren();if(!s)return;
 const match=scan.options.find(o=>o.key===k);
 $('why').textContent=s.why+' '+hints[k];
 $('metricLabel').textContent=k==='lag'?'X label':'Measure label';
 $('unitLabel').textContent=k==='lag'?'Y label':['rate','segmented'].includes(k)?'Base label':'Units';
 s.fields.forEach((field,i)=>{
  const label=el('label',({segment:'Segment',period:'Period or group',value:'Reading',count:'Event count',base:'Eligible base',x:'Earlier X',y:'Later Y'})[field]),select=el('select');
  select.append(new Option('Select column',''),...scan.columns.map(v=>new Option(v,v)));
  select.value=match.mapping[i];label.append(select);$('maps').append(label);
  select.onchange=()=>{$('error').textContent='';$('ordered').checked=false};
 });
 if(match.mapping.every(Boolean))$('error').textContent=match.reason;
}
$('file').onchange=async()=>{
 const f=$('file').files[0];if(!f)return;
 $('csv').value='';inspect();
 try{
  if(f.size>1000000)throw Error('Choose a smaller CSV, up to 250,000 characters.');
  const text=await f.text();if(f!==$('file').files[0])return;
  $('csv').value=text;$('synthetic').checked=false;inspect();
 }catch(e){if(f===$('file').files[0]){$('csv').value='';inspect();$('error').textContent=e.message}}
};
$('csv').oninput=()=>{$('file').value='';inspect()};
$('kind').onchange=mapping;
$('form').onsubmit=e=>{
 e.preventDefault();
 try{
  const c=Desk.fromCSV($('csv').value,{kind:$('kind').value,mapping:Array.from($('maps').querySelectorAll('select'),s=>s.value),
   question:$('question').value||undefined,source:$('source').value||undefined,
   metric:$('metric').value||undefined,unit:$('unit').value||undefined,synthetic:$('synthetic').checked,ordered:$('ordered').checked});
  c.audience=$('delivery').value;openStory(c);$('dialog').close();if(location.protocol!=='file:')history.replaceState(null,'',location.pathname);window.scrollTo(0,0);
 }catch(e){$('error').textContent=e.message}
};
$('close').onclick=()=>$('dialog').close();
$('custom').onclick=()=>$('dialog').showModal();
for(const b of $('books').children)b.onclick=()=>location.assign('investigate.html?case='+b.dataset.id);
if(fixed){$('home').removeAttribute('href');$('books').hidden=$('custom').hidden=true}
openStory(fixed||{id:ids.includes(params.get('case'))?params.get('case'):'flight'});
if(!fixed&&params.get('import')==='1')$('dialog').showModal();
})();
