(()=>{
 const $=id=>document.getElementById(id);
 function el(t,txt,cls){const n=document.createElement(t);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n}
 const fixed=globalThis.FieldInput,query=new URLSearchParams(location.search);
 const key=fixed||query.get('case'),id=Object.hasOwn(Field.cases,key)?key:'dvd',c=Field.cases[id];
 document.body.dataset.id=id;document.title=c.name+' · '+c.title;
 const ids=Object.keys(Field.cases),next=ids[(ids.indexOf(id)+1)%ids.length];
 if(fixed){
  $('home').removeAttribute('href');$('editions').remove();document.querySelector('footer').remove();
 }else{
  if(location.protocol==='file:')$('home').href='index.html';
  $('next').textContent='Read next · '+Field.cases[next].name+' →';$('next').href='field.html?case='+next;
  $('editions').children[ids.indexOf(id)].setAttribute('aria-current','page');
 }
 for(const [node,txt] of Object.entries({date:c.name+' / '+c.when,headline:c.title,lead:c.lead,ask:c.ask,labhead:c.labTitle,instruction:c.labText,caution:c.caution,conclusion:c.conclusion,action:c.action,after:c.after,takeaway:c.takeaway,method:c.method}))$(node).textContent=txt;
 caseArt($('art'),id);
 let chosen=null,currentValue;
 c.choices.forEach((txt,i)=>{
  const b=el('button',txt,'answer');b.setAttribute('aria-pressed','false');
  b.onclick=()=>{chosen=i;[...$('answers').children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('reply').textContent=c.replies[i]};
  $('answers').append(b);
 });
 if(id==='eclipse'){
  // Step through observed peak times. This is an event log, not a continuous series.
  const replay=el('section',null,'replay'),controls=el('div',null,'stamps'),screen=el('div',null,'screen');
  screen.setAttribute('role','status');
  const times=Field.events.map(({time},i)=>{
   const b=el('button',time,'pill');b.onclick=()=>show(i);controls.append(b);return b;
  });
  function show(i){
   const {time,places}=Field.events[i];
   times.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
   screen.replaceChildren(el('strong',time+' UTC'),...places.map(p=>el('p',p.place+', '+p.country+' · down '+p.drop+'%')));
  }
  replay.append(el('p','Incident log / 8 April 2024','kicker'),el('h2','Follow the dip across time zones.'),
   el('p','Select a time to see which locations reached their deepest dip then. Only observed peak times appear. The hour between Mexico and Canada has no entries in this sample.'),controls,screen);
  $('chapters').append(replay);show(0);
 }
 c.chapters.forEach(([head,body,payoff],i)=>{
  const chapter=el('section',null,'chapter'),article=el('article'),box=el('div');
  chapter.id='part'+(i+1);article.append(el('p','0'+(i+1)+' / '+(i?'The turn':'The evidence'),'kicker'),el('h2',head),el('p',body),el('p',payoff,'key'));
  chapter.append(article,box);$('chapters').append(chapter);StoryCharts.chart(box,c.graphs[i],id+'/'+i);
 });
 const [name,min,max,step,initial]=c.control,range=$('input');
 $('controlName').textContent=name;range.min=min;range.max=max;range.step=id==='euro'?'any':step;
 function update(value){
  const state=Field.experiment(id,value);currentValue=value;range.value=value;
  $('inputValue').textContent=state.input;$('metric').textContent=state.metric;$('meaning').textContent=state.caption;
  if(state.rank)$('items').replaceChildren(...state.rank.slice(0,3).map(([n,score],i)=>{const place=el('span',null,'place');place.style.setProperty('--score',100*score/state.rank[0][1]+'%');place.append(el('b',(i+1)+'  '+n),el('i',score.toFixed(2)));return place}));
  else $('items').replaceChildren(...state.items.map(([n,on,amount])=>{
   const item=el('span',n,on?'on':'');
   item.setAttribute('aria-label',n+(amount?' · '+amount:'')+(on?' · included':' · excluded'));
   if(amount)item.append(el('b',amount));
   else if(on)item.prepend('✓ ');
   return item;
  }));
 }
 range.oninput=()=>update(+range.value);
 for(const v of c.quick){
  const b=el('button',id==='euro'&&v===initial?'Official split':v+(id==='dvd'?'':'%'),'pill');b.onclick=()=>update(v);$('quick').append(b);
 }
 if(id==='euro'){
  const ref=el('p','Official result · Switzerland 591, Croatia 547. Displayed scores and gaps are rounded separately.','reference');
  $('items').after(ref);
 }
 update(initial);
 for(const src of c.sources){
  const ref=el('div'),a=el('a',src.title+' ↗');a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';
  ref.append(a,el('p',src.note));$('refs').append(ref);
 }
 const rows=[c.table.header,...c.table.rows],table=el('table');
 rows.forEach((r,i)=>{const tr=table.insertRow();r.forEach(k=>tr.append(el(i?'td':'th',k)))});
 $('table').append(table);
 function save(filename,txt,type){
  const link=el('a'),url=URL.createObjectURL(new Blob([txt],{type}));link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
 }
 $('csv').onclick=()=>save(id+'-data.csv',rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n'),'text/csv;charset=utf-8');
 $('memo').onclick=()=>save(id+'-brief.md',Field.summary(id,currentValue,chosen),'text/markdown;charset=utf-8');
 $('print').onclick=()=>window.print();
 if(/^#part[12]$/.test(location.hash))$(location.hash.slice(1)).scrollIntoView({behavior:'instant'});
 if(query.get('mode')==='brief')$('decision').scrollIntoView();
})();
