(()=>{
'use strict';
const $=id=>document.getElementById(id);
const el=(t,txt,cls)=>{const node=document.createElement(t);if(txt!=null)node.textContent=txt;if(cls)node.className=cls;return node};
function save(file,body,type){
 const a=el('a'),url=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}));
 a.download=file;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),20000);
}
const fixed=globalThis.ComparisonInput,params=new URLSearchParams(location.search);
const {model,rate,gap}=Cohorts;
let input,m,aligned,sets;
if(fixed){
 for(const id of ['books','custom','why','editor'])$(id).hidden=true;
 $('home').removeAttribute('href');
}else if(location.protocol==='file:')$('home').href='field.html';
function seatGroup(name,base,individual){
 const count=individual?base:100,columns=individual?Math.ceil(Math.sqrt(base*1.15)):10;
 const rows=Math.ceil(count/columns),width=300,h=268,cell=Math.min(288/columns,238/rows);
 const node=el('div',null,'group'),label=el('span',name,'seatLabel'),score=el('strong'),total=el('div',null,'total');
 const svg=d3.create('svg').attr('viewBox','0 0 '+width+' '+h).attr('aria-hidden',true);
 // Fixed slots represent aggregate counts. They do not identify individual students.
 const marks=svg.selectAll('path').data(d3.range(count)).join('path')
  .attr('d',individual?'M-5 0L0 -2.4L5 0L0 2.4Z M-3 1.8L0 3L3 1.8V3.7Q0 5.5 -3 3.7Z':'M-4 -4h8v8h-8z')
  .attr('transform',i=>{
   const x=(i%columns-(columns-1)/2)*cell;
   const y=(Math.floor(i/columns)-(rows-1)/2)*cell;
   return 'translate('+(150+x)+' '+(126+y+(individual?12*(x/150)**2:0))+') scale('+cell/11+')';
  });
 node.append(label,score,svg.node(),total);
 return {node,paint(r,age){
  label.textContent=name+' · '+(age==null?'No reading':m.unit+' '+age);
  score.textContent=rate(r);
  total.textContent=r?.count==null?'No observation at this time':r.count.toLocaleString('en-US')+' of '+base.toLocaleString('en-US');
  const n=r?.count==null?null:individual?r.count:Math.round(100*r.count/base);
  svg.style('visibility',n==null?'hidden':'visible');
  marks.attr('class',i=>i<n?'mark lit':'mark');
 }};
}
function stage(){
 const chosen=aligned?m.names.map(name=>m.rows.find(r=>r.cohort===name&&r.age===m.age)):m.latest;
 sets.forEach((s,i)=>s.paint(chosen[i],aligned?m.age:chosen[i]?.age));
 $('snapshot').setAttribute('aria-pressed',String(!aligned));
 $('align').setAttribute('aria-pressed',String(aligned));
 const same=!!(chosen[0]&&chosen[1]&&chosen[0].age===chosen[1].age);
 const diff=aligned?m.selected?.delta:same?m.pairs.find(p=>p.age===chosen[0].age)?.delta:m.naive;
 $('gap').textContent=diff==null?'Unknown':gap(diff);
 $('verdict').textContent=aligned?m.lead:m.mismatch?'An uneven comparison. The two readings cover different amounts of time.':same?'Both groups have reached the same follow-up. Try an earlier one.':'One group lacks a reading.';
}
function showTarget(){
 const box=$('required');
 box.replaceChildren();
 box.hidden=!m.target||!$('threshold').validity.valid;
 if(box.hidden)return;
 const {base,needed,text}=m.target;
 box.append(el('h3','What would it take?'),el('p',text));
 if(needed==null)return;
 const label=el('label','Test a hypothetical count'),count=el('input'),status=el('output');
 count.type='number';count.min='0';count.max=String(base);count.step='1';count.id='trial';count.required=true;
 label.htmlFor=count.id;status.setAttribute('for',count.id);
 function test(n){
  count.value=n;
  status.textContent=!count.validity.valid?'Use a whole count from 0 to '+base+'.':
   n+' of '+base+' · '+rate({count:Number(n),base})+' · '+(Number(n)<needed?'Below target':'Meets target');
 }
 const buttons=el('div',null,'links');
 for(const n of [needed-1,needed]){
  const b=el('button','Test '+n,'pill');b.onclick=()=>test(n);buttons.append(b);
 }
 count.oninput=()=>test(count.value);
 box.append(label,count,status,buttons);
 test(needed-1);
}
function proof(draw=true){
 showTarget();
 const p=m.selected;
 $('check').textContent=m.check;$('check').hidden=!m.check;
 $('lead').textContent=m.lead;$('numbers').textContent=m.observation;
 $('action').textContent=m.action;$('limit').textContent=m.limit;
 $('align').textContent=m.age==null?'Check for a match':'Both at '+m.unit.toLowerCase()+' '+m.age;
 $('rules').textContent='A percentage point (pp) is the difference between two percentages. Subtract the first group’s rate from the second. Round only for display. The default uses the latest shared observation after entry. An explicitly selected time always takes priority, even if a count is missing. '+m.opening;
 if(!draw)return;
 const chart=$('chart');chart.className='';chart.replaceChildren();
 if(p)StoryCharts.chart(chart,Cohorts.graph(m));
 else{
  chart.className='empty';chart.append(el('h3','Wait for both counts.'));
  for(const name of m.names){
   const r=m.rows.find(r=>r.cohort===name&&r.age===m.age);
   chart.append(el('p',name+' · '+rate(r)));
  }
  chart.append(el('p',m.observation));
  if(m.ranked.length){
   const b=el('button','Compare at '+m.unit.toLowerCase()+' '+m.ranked[0].age,'pill primary');
   b.onclick=()=>{$('age').value=String(m.ranked[0].age);refresh(true)};chart.append(b);
  }
 }
}
function render(config){
 const next=model(config);
 input=config;m=next;aligned=!!fixed||m.id==='custom';
 sets=m.names.map(n=>seatGroup(n,m.rows.find(r=>r.cohort===n).base,m.publicData));
 $('seats').replaceChildren(...sets.map(s=>s.node));
 for(const b of $('books').children)b.setAttribute('aria-pressed',String(b.dataset.case===m.id));
 $('eyebrow').textContent=m.source.name;
 const custom=m.id==='custom',mary=m.id==='mary',mit=m.id==='mit';
 $('title').textContent=mary?'Did the newer class fall behind?':mit?'Which class finished faster?':custom?m.metric+' at the same age':'Did retention really jump?';
 document.title=$('title').textContent+' · Data Storytelling';
 $('question').textContent=mary?'It’s summer 2025. Two groups entered college two years apart. You’re about to publish the graduation figures. Would you say the newer group did worse?':mit?'Two groups entered MIT a year apart. If you care about graduating on time, which number should lead the story?':m.metric+' · '+m.names.join(' versus ')+'. Compare the latest readings, then give both groups the same amount of time.';
 $('key').textContent=m.publicData?'One cap per student. Bright caps count graduates. Caps show totals. They do not track individuals.':'Each grid represents 100% of a group. Bright tiles show the rate rounded to whole percent.';
 $('turn').textContent=mary?'Two extra years change the headline.':mit?'Four years or six?':'Hold the window steady.';
 $('story').textContent=mary?'Of the 209 graduates who entered in 2019, 31 finished in years five or six. At the four-year mark, 178 had graduated. Now compare that rate with the 2021 entrants. Try year six to see what remains unknown.':mit?'At four years, the newer group has a higher completion rate. By six years the earlier group has edged ahead. Change the window and check whether the difference is large enough to matter.':m.opening+' Compare the same point in each group’s journey before making a decision.';
 if(m.id==='theatre'){
  $('title').textContent='Do we open a second stage?';
  document.title=$('title').textContent+' · Data Storytelling';
  $('question').textContent='At the community theatre, 129 of April’s 160 new members are still paying after one month. The board needs a three-point improvement over March at month two. Can you sign the lease?';
  $('turn').textContent='One month is still missing.';
  $('story').textContent='March kept 84 of 125 members after two months. April’s second month is still open. Find the smallest April count that clears the board’s rule. Try one fewer. Then change the threshold to see what a different rule would require.';
 }
 const age=$('age');age.replaceChildren();
 const ages=m.ages.slice();if(m.age!==null&&!ages.includes(m.age))ages.push(m.age);
 if(m.age===null)age.add(new Option('No shared follow-up',''));
 for(const a of ages.sort((a,b)=>a-b))age.add(new Option(m.unit+' '+a+(m.pairs.some(p=>p.age===a)?'':' · incomplete'),String(a)));
 age.value=m.age==null?'':String(m.age);
 $('threshold').value=m.threshold;$('invalid').textContent='';$('report').disabled=$('memo').disabled=$('print').disabled=false;
 $('method').textContent=m.source.method;$('refs').replaceChildren();
 for(const [label,url] of m.source.links){const link=el('a',label);link.href=url;link.target='_blank';link.rel='noopener noreferrer';$('refs').append(link)}
 const table=el('table');
 const lines=[['Group',m.unit,'Base','Count','Rate'],...m.rows.map(r=>[r.cohort,r.age,r.base,r.count??'Unknown',rate(r)])];
 lines.forEach((row,i)=>{const tr=table.insertRow();for(const v of row)tr.append(el(i?'td':'th',v))});
 $('rows').replaceChildren(table);$('download').hidden=custom;
 stage();proof();
}
function refresh(draw){
 const valid=$('threshold').validity.valid;
 $('response').hidden=!valid;
 $('invalid').textContent=valid?'':'Enter a number between 0 and 100. The last valid brief is paused.';
 $('report').disabled=$('memo').disabled=$('print').disabled=!valid;
 $('lead').closest('section').hidden=!valid;
 const age=$('age').value;
 m=model({...input,age:age===''?null:Number(age),threshold:valid?Number($('threshold').value):m.threshold});
 if(draw)aligned=true;
 stage();proof(draw);
}
$('age').onchange=()=>refresh(true);$('threshold').oninput=()=>refresh(false);
$('align').onclick=()=>{aligned=true;stage()};$('snapshot').onclick=()=>{aligned=false;stage()};
function start(config){
 $('response').hidden=false;$('lead').closest('section').hidden=false;
 render(config);
 if(!fixed&&location.protocol!=='file:')history.replaceState(null,'',location.pathname+(m.id==='custom'?'':'?case='+m.id));
}
for(const b of $('books').children)b.onclick=()=>start(b.dataset.case==='theatre'?{id:'theatre'}:{id:b.dataset.case,threshold:1});
$('report').onclick=()=>{
 // Build a script-free handout from the current matched evidence, independent of the opening view.
 const doc=document.implementation.createHTMLDocument(m.metric+' · '+m.source.name);
 const meta=el('meta');meta.setAttribute('charset','utf-8');doc.head.prepend(meta);
 const view=el('meta');view.name='viewport';view.content='width=device-width,initial-scale=1';doc.head.append(view);
 doc.head.append(el('style',`
 body{max-width:920px;width:88%;margin:6% auto;font:17px/1.55 system-ui,sans-serif;color:#192843;overflow-wrap:anywhere}
 h1{font:normal clamp(34px,5.5vw,57px)/1.1 Georgia,serif;letter-spacing:-.04em;margin:20px 0}
 h2{font-size:1.12em;margin:27px 0 10px}p{margin:10px 0}
 header{border-top:4px solid #276857;padding-top:16px;color:#276857;font-weight:bold}
 article{background:#eef5f2;border-radius:12px;padding:15px 22px;margin:24px 0}
 article h2{margin-top:0}figure{margin:25px 0;break-inside:avoid}svg{display:block;width:100%;max-width:620px;margin:auto}
 table{width:100%;border-collapse:collapse;font-size:.92rem}th,td{text-align:left;border-bottom:1px solid #dce3e5;padding:8px 4px}
 a{color:#036657;display:block}small,figcaption{color:#4e5e70;font-size:.9rem}
 @media print{body{margin:2% auto;width:95%;font-size:11pt}svg{max-height:28vh}h1{font-size:28pt}table,article{break-inside:avoid}a:after{content:' (' attr(href) ')'}}
 `));
 const body=doc.body,advice=el('article');
 body.append(el('header',m.source.name+' · '+m.metric),el('h1',m.lead),el('p',m.observation));
 if(m.check)body.append(el('p',m.check));
 advice.append(el('h2','Decision'),el('p',m.action),el('small','Minimum gap · '+m.threshold+' pp. '+m.limit));
 if(m.target)advice.append(el('h2','Conditional target'),el('p',m.target.text));
 body.append(advice);
 if(m.selected){
  const visual=el('figure'),svg=$('chart').querySelector('svg').cloneNode(true);
  svg.querySelectorAll('[tabindex]').forEach(n=>n.removeAttribute('tabindex'));
  visual.append(el('h2',Cohorts.graph(m).title),svg,el('figcaption',Cohorts.graph(m).unit));
  body.append(visual);
 }
 body.append(el('h2','What to check'),el('p',m.opening),el('p','The difference is the second rate minus the first, in percentage points. Each figure is rounded separately.'),el('h2','Evidence'),el('p',m.source.method),$('rows').querySelector('table').cloneNode(true),$('refs').cloneNode(true));
 save('comparison.html','<!doctype html>'+doc.documentElement.outerHTML,'text/html');
};
$('memo').onclick=()=>save('comparison.md',Cohorts.memo(m),'text/markdown');
$('print').onclick=()=>{aligned=true;stage();window.print()};
$('download').onclick=()=>save(m.id+'.csv',m.csv,'text/csv');
$('template').onclick=()=>save('practice.csv',Cohorts.sample,'text/csv');
$('custom').onclick=()=>{$('error').textContent='';$('editor').showModal()};
$('close').onclick=()=>$('editor').close();
$('file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 $('csv').value='';$('error').textContent='';$('apply').disabled=true;$('file').disabled=true;
 try{if(f.size>65536)throw Error('Use a file under 64 KB.');$('csv').value=await f.text()}
 catch(err){$('error').textContent=err.message}
 finally{$('apply').disabled=false;$('file').disabled=false;e.target.value=''}
};
$('form').onsubmit=e=>{
 e.preventDefault();
 try{
  const config={id:'custom',csv:$('csv').value,metric:$('metric').value,unit:$('unit').value,threshold:0};
  model(config);start(config);$('editor').close();window.scrollTo(0,0);
 }catch(err){$('error').textContent=err.message}
};
const id=params.get('case');
start(fixed||(id==='theatre'?{id}:{id:['mary','mit','sample'].includes(id)?id:'mary',threshold:1}));
if(!fixed&&params.has('import'))$('custom').click();
})();
