(()=>{
'use strict';
const $=id=>document.getElementById(id),put=(id,value)=>$(id).textContent=value;
const tag=(name,text='',cls='')=>{const el=document.createElement(name);el.textContent=text;el.className=cls;return el};
const link=(label,url)=>{const el=tag('a',label+' ↗');el.href=url;el.target='_blank';el.rel='noopener noreferrer';return el};
const {fmt}=Desk;
const fixed=globalThis.SynthesisInput;
const states={hold:'What we still need to know',context:'Two views, with limits',tradeoff:'A gain comes with a trade-off',adverse:'Both measures moved against their goals',aligned:'Both measures moved toward their goals',uneven:'The averages hide a split',challenged:'A concern changes the decision'};
function finding(f){
 const el=tag('div'),chart=tag('div'),detail=tag('details','','audit'),table=tag('table');
 el.append(tag('h3',f.metric,'metric'),tag('p',(f.synthetic?'Synthetic · ':'')+f.label+' · '+({higher:'Higher is better',lower:'Lower is better',observe:'Context only'})[f.goal],'kicker'),
 tag('p',Synthesis.reading(f),'proof'),chart,detail);
 StoryCharts.chart(chart,f.graph,null,true);
 detail.append(tag('summary','Inspect the evidence and source'));
 for(const line of [f.claim,f.volumeCheck?.text,f.counter,f.reason,f.threshold,f.method,f.caveat,f.source])if(line)detail.append(tag('p',line));
 for(const [t,u] of f.links)detail.append(link(t,u));
 table.setAttribute('aria-label',f.metric);table.tabIndex=0;
 f.table.forEach((row,i)=>{const tr=tag('tr');tr.append(...row.map(v=>tag(i?'td':'th',v)));table.append(tr)});
 detail.append(table);
 return el;
}
function matrix(m){
 $('matrix').hidden=!m.groups;
 if(!m.groups)return;
 const {rows,opposite}=m.groups,keys=$('keys'),lens=$('lens'),filter=$('filter');
 put('guide','Rate direction in order · '+m.findings.map(x=>x.metric).join(' / ')+'. Select a group to inspect it.');
 filter.hidden=!opposite.length;
 filter.setAttribute('aria-pressed','false');
 const arrow=x=>x.delta>0?'↑':x.delta<0?'↓':'→';
 const show=i=>{
  const r=rows[i];
  [...keys.children].forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
  const pair=tag('div','','pair');
  [r.first,r.second].forEach((s,j)=>{
   const f=m.findings[j],item=tag('div'),scale=f.scale;
   item.append(tag('p',f.metric),tag('b',fmt(s.before.rate*scale)+' → '+fmt(s.after.rate*scale)+' '+f.changeUnit),
    tag('p',[s.before,s.after].map((v,k)=>f.periods[k]+' · '+fmt(v.count)+' of '+fmt(v.base)).join('  /  ')));
   if(s.delta*s.countDelta<0)item.append(tag('p','The count '+Desk.move(s.countDelta)+' while the rate '+Desk.move(s.delta)+'.'));
   pair.append(item);
  });
  lens.replaceChildren(tag('h3',r.name+(r.opposite?' · Opposite directions':'')),pair);
  if(r.againstGoal)lens.append(tag('p','At least one rate moved against its stated goal.'));
 };
 keys.replaceChildren(...rows.map((r,i)=>{
  const item=tag('button',r.name,r.opposite?'split':'');
  item.append(tag('span',arrow(r.first)+'  '+arrow(r.second)));
  item.setAttribute('aria-label',r.name+' · first rate '+Desk.move(r.first.delta)+', second rate '+Desk.move(r.second.delta));
  item.onclick=()=>show(i);return item;
 }));
 filter.onclick=()=>{
  const only=filter.getAttribute('aria-pressed')!=='true';
  filter.setAttribute('aria-pressed',String(only));
  [...keys.children].forEach((el,j)=>el.hidden=only&&!rows[j].opposite);
  if(only&&keys.querySelector('[aria-pressed=true]').hidden)show(rows.findIndex(x=>x.opposite));
 };
 show(Math.max(0,rows.findIndex(x=>x.opposite)));
}
function download(body,ext,type){
 const url=URL.createObjectURL(new Blob([body],{type}));
 const a=tag('a');a.href=url;a.download='decision.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
// The browser export freezes the selected charts. No executable code or form contents.
function snapshot(m){
 const doc=document.implementation.createHTMLDocument(m.question);
 const meta=tag('meta');meta.name='viewport';meta.content='width=device-width,initial-scale=1';
 const encoding=tag('meta');encoding.setAttribute('charset','utf-8');
 doc.head.prepend(encoding,meta);
 doc.head.append(tag('style','body{max-width:880px;margin:5% auto;padding:0 5%;color:#12332c;font:17px/1.52 system-ui;overflow-wrap:anywhere}h1,h2{font:2.1em/1.13 Georgia,serif}h2{font-size:1.6em}h3{margin-bottom:6px}p{margin:6px 0 16px}svg{width:100%;height:auto}#decision{background:#e3f1e8;padding:20px;font:1.4em/1.4 Georgia,serif}.kicker{color:#075d4a}details{margin:18px 0}summary{font-weight:bold;cursor:pointer}table{font:14px/1.4 system-ui;display:block;overflow:auto}td,th{padding:6px;text-align:left;border-bottom:1px solid #ccc}a{display:block;color:#036145}li b{margin-right:10px}'));
 const copy=id=>$(id).cloneNode(true);
 doc.body.append(copy('mode'),copy('question'),copy('opening'),tag('p',m.storyboard.name+' · '+m.storyboard.rationale));
 for(const scene of m.storyboard.scenes){
  const section=copy(scene.id);
  section.querySelectorAll('.chartNav,.hint,.explainer,.lab,#matrix').forEach(n=>n.remove());
  section.querySelectorAll('svg [tabindex]').forEach(n=>n.removeAttribute('tabindex'));
  if(scene.id==='exceptions'&&m.groups)section.append(tag('p','Opposite directions · '+(m.groups.opposite.join(', ')||'None')),tag('p','Against a stated goal · '+(m.groups.againstGoal.join(', ')||'None')));
  doc.body.append(section);
 }
 return '<!doctype html>'+doc.documentElement.outerHTML;
}
function artifact(m){
 const {id}=m.storyboard,flight=m.id==='flight',box=$('artifact'),v=m.account;
 const poster=flight&&id==='investigation';
 $('jacket').hidden=!poster;box.hidden=poster;box.replaceChildren();
 if(poster){
  if(!$('plane').childNodes.length)plane($('plane'));
  $('tag').replaceChildren(...m.findings.map((x,i)=>{
   const el=tag('div',['All bags','Mobility devices'][i]);
   el.append(tag('b',x.levels.map(r=>fmt(r)).join(' → ')),tag('span','Per 1,000 loaded'));
   return el;
  }));
  return;
 }
 const flag=t=>box.append(tag('span',t,'eyebrow'));
 const entry=(title,body)=>{const row=tag('div','','entry');row.append(tag('b',title),tag('p',body));box.append(row)};
 if(id==='human'){
  flag(flight?'One itinerary · 2023':'One account · '+v.role);
  if(v.timeline)for(const [date,event] of v.timeline)entry(date,event);
  else entry(v.source,v.scope);
  box.append(tag('p',v.timeline?v.source:'Read the figures before drawing a wider conclusion.','attribution'));
 }else if(id==='strategy'){
  flag('Decision note');
  entry('Question',m.question);
  entry('Review condition',m.test);
 }else if(id==='challenge'){
  flag('Your prediction');
  const result=tag('p','','response'),buttons=tag('div','','choices');
  result.setAttribute('role','status');
  box.append(tag('h2',flight?'What happened to the rate?':'What would you do?'),buttons,result);
  for(const choice of flight?['Fell','Stayed flat','Rose']:['Act now','Wait','Need more evidence']){
   const b=tag('button',choice,'pill');b.setAttribute('aria-pressed','false');
   b.onclick=()=>{
    [...buttons.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    result.textContent=flight?(choice==='Rose'?'Yes. ':'The rate rose. ')+m.reply:m.decision;
   };buttons.append(b);
  }
 }else if(id==='options'){
  flag('Two paths');
  entry('Proceed',m.proposal);entry('Wait for evidence',m.test);
 }else if(id==='mechanism'){
  const f=Direction.worked(m),[a,b]=f.totals;
  flag('Hold the first rate fixed');
  entry(fmt(a.count)+' ÷ '+fmt(a.base)+' × '+fmt(b.base),'Baseline rate × new exposure');
  entry(fmt(f.expected)+' expected · '+fmt(b.count)+' observed',f.metric+' · A comparison at a fixed rate cannot establish a cause.');
 }else if(id==='monitor'){
  flag('Next review');entry('Current reading',states[m.state]);entry('Watch for',m.objection);
 }else{
  flag(id==='synthesis'?'Two sources · '+m.relationship:'Two measures');
  m.findings.forEach(x=>entry(x.metric,Synthesis.reading(x)));
 }
}
function renderRule(m){
 const box=$('rule');box.replaceChildren();
 if(!m.gate)return;
 box.append(tag('h3','The two-period test'),tag('p',m.gate.summary));
 const grid=tag('div','','rulegrid');
 for(const r of m.gate.rows){
  const card=tag('div','',r.pass?'met':'miss');
  card.append(tag('span',r.period+' · '+r.metric),tag('b',r.display),tag('span','Target '+r.target+' · '+r.result),tag('p',fmt(r.count)+' of '+fmt(r.base)));
  grid.append(card);
 }
 box.append(grid);
 if(m.id!=='refunds')return;
 const lab=tag('div','','lab'),label=tag('label','What if fewer May cases reopened?'),slider=tag('input'),out=tag('output');
 slider.type='range';slider.min=0;slider.max=120;slider.value=72;slider.id='scenario';label.htmlFor=slider.id;out.setAttribute('for',slider.id);
 slider.oninput=()=>{
  const n=Number(slider.value),may=m.gate.rows[3];
  const value=fmt(100*n/may.base,2)+'%';
  out.textContent='Scenario · '+n+' of '+fmt(may.base)+' ('+value+'). '+(n<=may.bound?'May clears both targets. April still missed the speed target, so a second qualifying month is needed.':'May still exceeds the reopening limit by '+(n-may.bound)+' cases.');
  slider.setAttribute('aria-valuetext',n+' reopened, '+value);
 };
 const reset=tag('button','Reset to observed','pill');reset.onclick=()=>{slider.value=72;slider.oninput()};
 slider.oninput();lab.append(label,slider,out,reset,tag('p','This scenario changes only the illustration. Exports keep the observed pilot figures.','fine'));box.append(lab);
}
const params=new URLSearchParams(location.search);
function arrange(model){
 let m=model;
 const menu=$('other'),bar=$('styles');
 function switchTo(style){
  m=Direction.direct(m,{...m.storyboard,style});
  show();
  if(!fixed&&m.id!=='custom'&&location.protocol!=='file:'){
   const query=new URLSearchParams({case:m.id,style});
   history.replaceState(null,'',location.pathname+'?'+query);
  }
 }
 const buttons=Direction.definitions.slice(0,4).map(d=>{
  const el=tag('button',d.name);
  const reason=Direction.unavailable(m,d.id);
  el.disabled=!!reason;el.title=reason||d.why;el.onclick=()=>switchTo(d.id);return el;
 });
 bar.replaceChildren(...buttons);
 menu.replaceChildren(new Option('More structures',''),new Option('Choose for me','auto'));
 menu.options[0].disabled=true;
 for(const d of Direction.definitions.slice(4)){
  const el=new Option(d.name,d.id);el.disabled=!!Direction.unavailable(m,d.id);menu.add(el);
 }
 menu.onchange=()=>switchTo(menu.value);
 $('why').onclick=()=>{const plan=$('plan');plan.hidden=!plan.hidden;$('why').setAttribute('aria-expanded',String(!plan.hidden))};
 function show(){
  const p=m.storyboard;
  document.body.dataset.style=p.id;
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(p.id===Direction.definitions[i].id)));
  menu.value=Direction.definitions.slice(4).some(d=>d.id===p.id)?p.id:'';
  const recommendation=Direction.definitions.find(d=>d.id===p.recommended);
  const restrictions=Direction.definitions.map(d=>Direction.unavailable(m,d.id)).filter(Boolean).join(' ');
  put('reason',p.rationale+' '+(p.id!==p.recommended?'Suggested opening · '+recommendation.name+'. ':'')+restrictions);
  $('sequence').replaceChildren(...p.scenes.map((s,i)=>{const a=tag('a',(i+1)+'  '+s.label);a.href='#'+s.id;return a}));
  $('technique').hidden=!!fixed;
  if(!fixed)$('technique').href='atlas.html#'+p.technique;
  put('bridge',(p.id==='mechanism'?Direction.worked(m).text+' ':'')+m.bridge);
  put('question',p.title);put('opening',p.intro);artifact(m);
  $('start').href='#'+p.scenes[0].id;put('start','Start with '+p.scenes[0].label.toLowerCase()+' ↓');
  $('short').href=p.id==='strategy'?'#evidence':'#call';put('short',p.id==='strategy'?'Check the evidence':'Read the decision');
  for(const [i,s] of p.scenes.entries()){
   const section=$(s.id);$('scenes').append(section);
   section.querySelector('.kicker').textContent='0'+(i+1)+'   '+(s.id==='life'?m.account?'Account · '+m.account.role:'Missing evidence':s.label);
  }
  put('doubt',p.id==='challenge'?'Put the prediction to the test.':p.id==='options'?'What does each option risk?':'The strongest objection');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.querySelector('.hero').animate){
   document.querySelector('.hero').animate([{opacity:.65},{opacity:1}],{duration:260});
  }
  $('snapshot').onclick=()=>download(snapshot(m),'html','text/html');
  $('memo').onclick=()=>download(Direction.outline(m)+'\n---\n\n'+Synthesis.memo(m),'md','text/markdown');
  $('json').onclick=()=>download(JSON.stringify(m,null,2),'json','application/json');
  $('board').onclick=()=>download(Direction.outline(m),'storyboard.md','text/markdown');
 }
 show();
}
function render(m){
 const flight=m.id==='flight',v=m.account;
 document.title=m.question+' · Narrative synthesis';
 put('mode',flight?'US air travel   /   2023–24   /   Decision exercise':m.synthetic?'Synthetic evidence · Practice only':'Narrative synthesis · Supplied evidence');
 put('first',flight?'Both rates fell. Is that enough?':'What each measure tells us');
 put('context',(flight?'These 15 carriers report how many items they mishandle for every 1,000 loaded. Each chart has its own scale. ':'')+m.context);
 $('findings').replaceChildren(...m.findings.map(finding));
 put('turn',m.id==='refunds'?'Faster resolution came with more reopenings.':flight?'Fewer mishandled devices, a higher rate.':states[m.state]);
 put('bridge',m.bridge);
 matrix(m);renderRule(m);
 put('role','03   '+(v?'Account · '+v.role:'Missing evidence'));
 put('human',flight?'A hundred days later, still waiting.':v?'What changes when we listen?':'Whose experience is missing?');
 put('impact',flight?'The tables count mishandled devices. They don’t measure the days someone spends waiting for a chair they can use.':v?v.check:'Seek an account from someone affected by this decision. Ask what changed for them and what the measures overlook.');
 $('stamp').hidden=!flight;
 put('account',v?v.text:'No account supplied.');
 $('credit').replaceChildren(...(v?[v.url?link(v.source,v.url):tag('span',v.source)]:[]));
 $('timeline').replaceChildren(...(v?.timeline||[]).map(([date,note])=>{
  const li=tag('li');li.append(tag('b',date),tag('span',note));return li;
 }));
 put('scope',v?.scope||'');
 put('verdict',flight?'Count the days, too.':m.question);
 put('concern',m.objection);
 for(const key of ['argument','proposal','reply','decision','test'])put(key,m[key]);
 $('again').hidden=flight||!!fixed;
 $('question').setAttribute('aria-live','polite');
 $('lesson').hidden=!flight||!!fixed;
 arrange(m);
 $('print').onclick=()=>window.print();
}
const form=$('form'),dialog=$('composer');
if(fixed){
 $('create').hidden=true;$('home').removeAttribute('href');dialog.remove();
}else{
 $('create').onclick=()=>dialog.showModal();
 dialog.querySelector('.close').onclick=()=>dialog.close();
 const sample=$('sample');
 form.oninput=()=>{sample.disabled=true;put('error','')};
 sample.onclick=()=>{
  const data={question:'Should we expand weekend delivery?',proposal:'Extend the weekend pilot to all depots.',relationship:'overlap',
   metric1:'On-time deliveries',unit1:'orders',goal1:'higher',source1:'Illustrative pilot log',focus1:'rate',
   metric2:'Damage reports',unit2:'orders',goal2:'lower',source2:'Illustrative support log',focus2:'rate',
   csv1:'period,count,base\nApril,820,1000\nMay,1080,1200',csv2:'period,count,base\nApril,10,1000\nMay,24,1200',
   objection:'Could the rise in damage reports just reflect higher volume?',
   test:'Revisit if the damage rate returns to 10 or fewer per 1,000 orders while at least 90% arrive on time.'};
  for(const [key,val] of Object.entries(data))form.elements.namedItem(key).value=val;
  for(const i of [1,2])form.elements.namedItem('synthetic'+i).checked=true;
  sample.disabled=true;
 };
 form.onsubmit=e=>{
  e.preventDefault();
  try{
   const d=Object.fromEntries(new FormData(form));
   const signals=[1,2].map(i=>({metric:d['metric'+i],unit:d['unit'+i],source:d['source'+i],goal:d['goal'+i],focus:d['focus'+i],synthetic:!!d['synthetic'+i],ordered:!!d['ordered'+i]}));
   const account=d.account||d.scope||d.credit?{text:d.account,source:d.credit,scope:d.scope,role:d.role}:null;
   const input=Synthesis.prepare({...d,signals,account,objection:d.objection||null},[d.csv1,d.csv2]);
   if(!!d.target1!==!!d.target2)throw Error('Enter both targets or leave both blank.');
   if(d.target1)input.targets=[d.target1,d.target2].map(x=>Math.round(100*Number(x)));
   render(Direction.build(input,{audience:d.audience}));dialog.close();put('create','Edit my story');window.scrollTo(0,0);
  }catch(err){put('error',err.message)}
 };
}
const initialId=params.get('case')==='refunds'?'refunds':'flight';
const asked=Direction.definitions.find(d=>d.id===params.get('style'))?.id;
render(Direction.build(fixed||{id:initialId,direction:{style:asked}}));
if(!fixed&&new URLSearchParams(location.search).get('import')==='1')dialog.showModal();
})();
