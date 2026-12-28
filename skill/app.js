import {makeBrief} from './brief.js';
import {analyze, sample, scenario} from './evidence.js';
import {setups} from './setup.js';
const $=id=>document.getElementById(id);
const all=q=>[...document.querySelectorAll(q)];
const node=(tag,text,cls='')=>{const el=document.createElement(tag);el.className=cls;if(text!=null)el.textContent=text;return el};
function button(text,fn,cls='text-link'){
 const el=node('button',text,cls);el.onclick=fn;return el;
}
function menu(open){
 document.querySelector('.menu').setAttribute('aria-expanded',String(open));
 $('nav').classList.toggle('open',open);
}
document.querySelector('.menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)});
for(const dialog of all('dialog')){
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{
  const r=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
 });
}
function setup(i){
 const item=setups[i];
 [...$('hosts').children].forEach((b,index)=>b.setAttribute('aria-pressed',String(i===index)));
 $('command').textContent='git clone https://github.com/AgarwalEshwarya/data-storytelling-toolkit.git &&\ncd data-storytelling-toolkit &&\n'+item.commands;
 $('note').textContent=item.note;$('prompt').textContent=item.prompt;
 $('promptTitle').textContent=i===3?'Try in Studio':'First prompt';
 $('promptTitle').parentElement.open=false;
 document.querySelector('[data-copy="prompt"]').textContent=i===3?'Copy instructions':'Copy prompt';
}
setups.forEach((item,i)=>$('hosts').append(button(item.name,()=>setup(i),'')));
setup(0);
for(const copy of all('[data-copy]'))copy.onclick=async()=>{
 const source=$(copy.dataset.copy),original=copy.innerHTML;
 copy.disabled=true;
 try{await navigator.clipboard.writeText(source.textContent);copy.textContent='Copied'}
 catch{const range=document.createRange();range.selectNodeContents(source);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);copy.textContent='Selected · use Ctrl/Cmd + C'}
 setTimeout(()=>{copy.innerHTML=original;copy.disabled=false},1750);
};

// Decorative covers. Story charts below use only the numerical inputs.
function covers(){
 let curve='',bars='',matrix='';
 for(let i=0;i<24;i++){
  const v=i/23;
  curve+='<path d="M-5 '+(100+v*55)+' C65 '+(80+v*82)+' 92 '+(-80+v*275)+' 192 '+(58+84*v)+' S305 '+(-66+210*v)+' 410 '+(44+v*91)+'" fill="none" stroke="#08614f" opacity="'+(1-v*.67)+'" stroke-width="1.4"/>';
 }
 $('cover0').innerHTML=curve+'<circle cx="192" cy="58" r="6" fill="#ff6a2a" stroke="#fff" stroke-width="2"/>';
 [45,66,91,62,102,78,110,129,89,75,114,140,115,144].forEach((h,i)=>{
  bars+='<rect x="'+(i*32-8)+'" y="'+(155-h)+'" width="25" height="'+h+'" rx="3" fill="'+(i===8?'#a83b16':'#fa6c30')+'" opacity="'+(.4+.6*i/14)+'"/>';
 });
 $('cover1').innerHTML=bars;
 for(let i=0;i<15;i++)for(let j=0;j<6;j++){
  const value=(Math.sin(i*.65+j*.9)+1)*.24+.45*j/5;
  matrix+='<rect x="'+(i*29-8)+'" y="'+(j*26+5)+'" width="25" height="22" rx="3" fill="#5850b3" opacity="'+(value+.06)+'"/>';
 }
 $('cover2').innerHTML=matrix;
}
covers();

const fmt=(n,min=0)=>n.toLocaleString('en-US',{minimumFractionDigits:min,maximumFractionDigits:3});
const pct=(r,min=1)=>r>0&&r<.000005?'<0.001%':r<1&&r>.999995?'>99.999%':fmt(100*r,min)+'%';
const pp=x=>(Math.abs(x)<1e-12?'0.0':(x<0?'−':'+')+(Math.abs(x)<.000005?Math.abs(x*100).toPrecision(2):fmt(Math.abs(x*100),1)))+' pp';
const chart=$('chart');
function metric(label,value,into=chart){
 const line=node('div',null,'metric');line.append(node('span',label),node('strong',value));into.append(line);
}
function bar(label,value,width,second){
 const row=node('div',null,'row');row.append(node('span',label),node('strong',value));
 const track=node('div',null,'track'),fill=node('span');
 fill.style.width=(100*width)+'%';if(second)fill.style.background='var(--second)';
 track.append(fill);chart.append(row,track);
}
function table(headers,rows,heat=false){
 const box=node('div',null,'twrap'),t=node('table'),head=t.createTHead().insertRow(),body=t.createTBody();
 for(const h of headers){const cell=node('th',h);cell.scope='col';head.append(cell)}
 for(const row of rows){
  const tr=body.insertRow();
  row.forEach((value,i)=>{
   const el=node(i?'td':'th',value??'—');if(!i)el.scope='row';
   if(heat&&i&&value!=null){el.style.setProperty('--shade',parseFloat(value)*.88+'%');el.style.color=parseFloat(value)>70?'white':'var(--ink)'}
   tr.append(el);
  });
 }
 box.append(t);return box;
}
function range(label,initial,min,max,step,onChange){
 const text=node('label',label),input=node('input'),result=node('output'),row=node('div',null,'row');
 input.id='scenario';input.type='range';text.htmlFor=input.id;
 Object.assign(input,{min,max,step,value:initial});
 row.append(text,result);chart.append(row,input);
 const apply=value=>{result.textContent=onChange(value);input.setAttribute('aria-valuetext',result.textContent)};
 input.oninput=()=>apply(+input.value);
 input.setExact=value=>{input.value=value;apply(value)};
 input.setExact(initial);return input;
}
function mixStory(csv){
 const data=analyze(csv),{rates,periods,segments,mix,within,delta}=data;
 const demo=csv.trim()===sample.trim();
 const [a,b]=segments;
 const name=s=>demo&&s===b?'Self-serve':s.name;
 const dates=demo?['January','February']:periods;
 const rows=periods.flatMap((p,i)=>segments.map(s=>[p,s.name,fmt(s.visitors[i]),fmt(s.conversions[i]),pct(s.rates[i])]));
 const steady=segments.every(s=>s.rates[0]===s.rates[1]);
 const direction=Math.abs(delta)<1e-12?'held steady':delta<0?'fell':'rose';
 const end=steady&&Math.abs(delta)>1e-12?'The mix explains the change.':'Separate the two effects.';
 const conclusion='Visitor mix contributed '+pp(mix)+'. Changes in segment rates contributed '+pp(within)+'.';
 const limit=demo?'Check which acquisition channels changed before redesigning checkout. These counts can’t tell us why the mix shifted.':'Check how each segment was defined and which visitors entered the funnel. This breakdown alone cannot establish cause.';
 return {label:'Conversion',source:csv,synthetic:demo,theme:'jade',
  scenes:[
   ['The question',demo?'Why did conversion fall?':'Conversion '+direction+'.','Overall conversion went from '+pct(rates[0])+' to '+pct(rates[1])+'. Did the experience change, or did we attract a different mix of visitors?',()=>{
    chart.append(node('h3','Overall conversion'));dates.forEach((p,i)=>bar(p,pct(rates[i]),rates[i]/Math.max(...rates,.001),i===0));metric('Change',pp(delta));
   }],
   ['Segment rates',steady?'Both rates held steady.':'Look inside each segment.',steady?'Neither group became less likely to convert. Each group converted at exactly the same rate in both periods.':'Compare each group with itself. The overall rate also depends on how many visitors each group brings.',()=>{
    chart.append(node('h3','Conversions per visitor'),table(['Segment',...dates],segments.map(s=>[name(s),...s.rates.map(r=>pct(r))])));
   }],
   ['Visitor mix',demo?'Fewer enterprise visitors.':'Who made up the traffic?',name(a)+' accounted for '+pct(a.shares[0],0)+' of visitors in '+dates[0]+' and '+pct(a.shares[1],0)+' in '+dates[1]+'. The overall rate weights each group by its share.',()=>{
    chart.append(node('h3','Share of total visitors'));
    dates.forEach((p,i)=>{
     const r=node('div',null,'row');r.append(node('span',p),node('strong',pct(a.shares[i],0)+' / '+pct(b.shares[i],0)));
     const track=node('div',null,'part');for(const s of segments){const f=node('span');f.style.width=s.shares[i]*100+'%';track.append(f)}
     chart.append(r,track);
    });
    const key=node('div',null,'legend');key.append(node('span',name(a)),node('span',name(b)));chart.append(key);
   }],
   ['Scenario','Change the mix.','Move the slider to test a different audience. Both segment rates stay fixed at their '+dates[1]+' values. This is a scenario, not a forecast.',()=>{
    const out=node('div',null,'big'),dots=node('div',null,'dots');
    dots.setAttribute('aria-hidden','true');
    for(let i=0;i<100;i++)dots.append(node('i'));
    chart.append(node('h3','Scenario conversion'),out,dots);
    const input=range(name(a)+' share',a.shares[1]*100,0,100,demo?1:.01,v=>{out.textContent=pct(scenario(data,v/100));
     [...dots.children].forEach((dot,i)=>dot.classList.toggle('on',i<Math.round(v)));
     return fmt(v)+'%'});
    const reset=v=>input.setExact(v*100);
    const controls=node('div',null,'row');controls.append(button('Use first mix',()=>reset(a.shares[0])),button('Reset',()=>reset(a.shares[1])));chart.append(controls);
   }],
   ['Decision',end,conclusion+' '+limit,()=>{
    chart.append(node('h3','What changed · percentage points'));metric('Visitor mix',pp(mix));metric('Segment rates',pp(within));metric('Total change',pp(delta));
   }]
  ],
  headers:['Period','Segment','Visitors','Converted','Rate'],rows,
  method:'Overall conversion = total conversions ÷ total visitors. For each segment, multiply the change in visitor share by its first-period rate. Sum those contributions to get the mix effect. Weight rate changes by second-period shares for the within-segment effect. One pp is one percentage point. Values are rounded for display.',
  summary:conclusion+' '+limit
 };
}
function revenue(){
 const plan=500,changes=[['New orders',64],['Discounts',-28],['Returns',-16]],net=changes.reduce((s,row)=>s+row[1],0),actual=plan+net;
 const money=n=>(n<0?'−':'')+'$'+Math.abs(n)+'k';
 const summary='New orders added '+money(changes[0][1])+'. Discounts and returns offset '+money(changes[0][1]-net)+' of that gain. Review discount depth and returns before expanding the promotion.';
 return {label:'Revenue',theme:'rust',synthetic:true,scenes:[
  ['The question','What put us over plan?','Net sales beat the quarterly plan by '+money(net)+'. Was the increase in orders enough to justify extending the promotion?',()=>{
   chart.append(node('h3','Quarterly net sales'));bar('Plan',money(plan),plan/actual,true);bar('Actual',money(actual),1);
  }],
  ['Contributions','Orders did the heavy lifting.',summary,()=>{
   chart.append(node('h3','Change from plan'));for(const [name,value] of changes)metric(name,(value>0?'+':'')+money(value));metric('Net change','+'+money(net));
  }],
  ['Scenario','How much room is left?','Move the discount cost while holding orders and returns fixed. This scenario ignores how demand might respond to a different price.',()=>{
   const out=node('div',null,'big'),gap=node('p');chart.append(node('h3','Scenario net sales'),out,gap);
   const slider=range('Discount cost',28,0,80,1,v=>{const total=actual+28-v;out.textContent=money(total);gap.textContent=total===plan?'On plan':money(Math.abs(total-plan))+(total<plan?' below plan':' above plan');return money(v)});
   chart.append(button('Reset',()=>{slider.value=28;slider.oninput()}));
  }]],headers:['Quarterly measure','USD thousands'],rows:[['Plan',plan],...changes,['Actual',actual]],method:'The three contributions are mutually exclusive changes against plan. Actual sales = plan + new orders − extra discounts − extra returns. The bridge does not estimate the causal effect of a promotion.',summary};
}
function retention(){
 const groups=[['Jan',1000,820,710,640],['Feb',1200,960,840,null],['Mar',800,null,null,null],['Apr',1500,null,null,null]];
 const rate=(i,m)=>groups[i][m+1]/groups[i][1];
 const summary='At month two, February retained '+pct(rate(1,2),0)+' against January’s '+pct(rate(0,2),0)+'. Wait for comparable follow-up before judging March or April.';
 return {label:'Retention',theme:'iris',synthetic:true,scenes:[
  ['The question','Are customers staying?','Start with paying subscribers in each signup month. Compare groups at the same age so that older groups don’t get extra time to lose customers.',()=>{
   chart.append(node('h3','Active at each anniversary'),table(['Joined','Start','M1','M2','M3'],groups.map(([month,n,...rest])=>[month,'100%',...rest.map(v=>v==null?null:pct(v/n,0))]),true),node('span','— No observation supplied','minor'));
  }],
  ['Compare','Match the follow-up time.',summary,()=>{
   function redraw(m){
     $('scene').querySelector('p').textContent=m===2?summary:'At month one, February retained '+pct(rate(1,1),0)+' against January’s '+pct(rate(0,1),0)+'. Compare both groups again after another month.';
     chart.replaceChildren(node('h3','Month '+m+' retention'));for(let i=0;i<2;i++)bar(groups[i][0],pct(rate(i,m),0),rate(i,m),i===0);
    metric('February vs January',pp(rate(1,m)-rate(0,m)));chart.append(button('Compare month '+(3-m),()=>redraw(3-m)))}
   redraw(2);
  }],
  ['Decision','Leave the blanks blank.','Only January has a third-month observation. Request the missing anniversaries and check eligibility before making a retention claim.',()=>{
   chart.append(node('h3','Groups with observed data'));for(const m of [1,2,3])metric('Month '+m,groups.filter(g=>g[m+1]!=null).length+' of '+groups.length);
  }]],headers:['Joined','Initial','M1','M2','M3'],rows:groups,summary,method:'Synthetic 2026 web signups in North America and EMEA. Each rate = active paying subscribers at that anniversary ÷ initial subscribers. Missing observations are excluded. The source has no month-one reading for March.'};
}
let story,step;
function show(next){
 step=next;
 const [label,title,text,render]=story.scenes[step];
 const h=node('h2',title);h.id='scene-title';
 $('scene').replaceChildren(node('div',(step+1)+' / '+story.scenes.length+' · '+label,'tag'),h,node('p',text));
 chart.replaceChildren();render();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)chart.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:280});
 const last=step===story.scenes.length-1;
 $('back').textContent=step?'Back':story.label==='Conversion'?'Edit CSV':'Close';
 $('next').textContent=last?'Save brief':'Next';
 [...$('progress').children].forEach((b,i)=>b.setAttribute('aria-current',String(i===step)));
 $('player').scrollTop=0;
}
function openStory(item){
 story=item;$('player').className=item.theme;
 $('kind').textContent=item.label+' · '+(item.synthetic?'Synthetic example':'Your CSV');
 $('progress').replaceChildren(...story.scenes.map(([label],i)=>{
  const b=button('',()=>show(i),'');b.setAttribute('aria-label','Scene '+(i+1)+', '+label);b.title=label;return b;
 }));
 show(0);$('player').showModal();
}
function download(){
 const activeNodes=[...chart.children];
 chart.replaceChildren();
 let text;
 try{
  story.scenes[0][3]();
  text=makeBrief(story,table(story.headers,story.rows),chart);
 }finally{chart.replaceChildren(...activeNodes)}
 const url=URL.createObjectURL(new Blob([text],{type:'text/html;charset=utf-8'}));
 const link=node('a');link.href=url;link.download=story.label.toLowerCase()+'-brief.html';link.click();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
$('proof').onclick=()=>{
 const title=node('h2','Behind the numbers');title.id='proof-head';
 $('record').replaceChildren(title,node('p',story.synthetic?'Synthetic data':'Your CSV'),table(story.headers,story.rows),node('p',story.method),node('p',story.summary),button('Save brief',download,'btn primary small'));
 $('evidence').showModal();
};
$('next').onclick=()=>step===story.scenes.length-1?download():show(step+1);
$('back').onclick=()=>{if(step)return show(step-1);$('player').close();if(story.label==='Conversion')openInput(story.source)};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false);
 if(!$('player').open||$('evidence').open||e.target.matches('input')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowRight'&&step<story.scenes.length-1)show(step+1);
 if(e.key==='ArrowLeft'&&step>0)show(step-1);
});
all('[data-story]').forEach(b=>b.onclick=()=>{
 const i=+b.dataset.story;
 openStory([()=>mixStory(sample),revenue,retention][i]());
});
const csv=$('csv');
csv.value=sample;
let draft=sample,editingSample=false;
function openInput(source){
 editingSample=source===sample;
 csv.value=source??draft;
 $('error').textContent='';$('input').showModal();
}
$('input').onclose=()=>{if(!editingSample||csv.value!==sample)draft=csv.value};
all('[data-input]').forEach(b=>b.onclick=()=>openInput());
$('reset').onclick=()=>{csv.value=sample;$('error').textContent=''};
$('file-picker').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 e.target.value='';$('error').textContent='';
 try{if(f.size>65536)throw new Error('Use a CSV file under 64 KB with four data rows.');csv.value=await f.text()}
 catch(err){csv.value='';$('error').textContent=err.message}
};
$('csv-form').onsubmit=e=>{
 e.preventDefault();
 try{const item=mixStory(csv.value);$('input').close();openStory(item)}
 catch(err){$('error').textContent=err.message}
};
