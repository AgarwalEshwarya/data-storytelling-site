// Deterministic editorial decisions. Compare like units only. A directed brief
// keeps its chosen measure even when the evidence cannot clear the threshold.
(()=>{
'use strict';
const {fmt,sign,move}=Desk;
const lenses={
 workload:['Workload',/\b(staff(?:ing)?|workload|headcount|capacity|counts?|how many|volume|desk|rota|shifts?)\b/i],
 rate:['Overall rate',/\b(rate[s]?|risk|likelihood|incidence|service|quality|conversion|reliability|frequency|how often)\b/i],
 mix:['Change in mix',/\b(mix|composition|weights?|shares?|allocation|redistribution)\b/i],
 within:['Within groups',/\b(within|drivers?|explain|breakdown|decompos\w*|why|behind|like.for.like)\b/i],
 median:['Median',/\b(median|midpoint)\b/i],
 mean:['Average',/\b(mean|average|typical)\b/i],
 tail:['Percentile',/\b(p\d\d|percentile|promise|sla|tail|slow(?:est|er)?|nine in ten)\b/i],
 timing:['Association',/\b(lag|lags|delayed?|delay|shift|relationship|association|correlat\w*|linked)\b/i],
 peaks:['Peak timing',/\b(peak[s]?|highest|warmest|sunniest|festival|book|maximum|which month)\b/i]
};
const audiences={auto:'Automatic',executive:'Executive briefing',analyst:'Investigation',team:'Team discussion'};
const reject=message=>{throw Error(message)};
const pair=(k,title,unit,rows,why)=>({title,unit,rows,why,ids:k==='bars'?['grouped-bar','dumbbell']:['dumbbell','grouped-bar']});
const bridge=(title,unit,labels,values)=>({title,unit,rows:labels.map((label,i)=>({label,value:values[i]})),ids:['waterfall','diverging-bar'],why:'A waterfall shows how signed amounts add up. Diverging bars give both contributions the same zero baseline.'});
const direction=(x,noun)=>x===0?'No change in '+noun:fmt(Math.abs(x))+(x<0?' fewer ':' more ')+noun;
const compare=(s,t)=>s===t?0:s<t?-1:1;
const near=(x,y)=>Math.abs(x-y)<=Number.EPSILON*8*Math.max(Math.abs(x),Math.abs(y));
function candidates(m){
 const {data:d,src:s,value:v,kind,custom}=m;
 const list=[];
 function add(key,change,unit,headline,context,counter,next,why,graph,priority,limit=''){
  list.push({key,label:lenses[key][0],change,unit,headline,context,counter,next,why,graph,priority,limit});
 }
 if(kind==='distribution'){
  const [a,b]=d.groups,score='P'+v,mean='The average '+move(d.meanDelta)+(d.meanDelta?' by '+fmt(Math.abs(d.meanDelta))+' '+s.unit:'')+'.';
  const tail=score+' '+move(d.tailDelta)+(d.tailDelta?' by '+fmt(Math.abs(d.tailDelta))+' '+s.unit:'')+'.';
  const where=a.label+' to '+b.label+' · '+s.metric;
  const detail=where+' averaged '+fmt(a.mean)+' and '+fmt(b.mean)+' '+s.unit+'.';
  const rare=where+' at '+score+' was '+fmt(a.tail)+' and '+fmt(b.tail)+' '+s.unit+'.';
  const comparison=pair('bars','Centre and upper end',s.unit+' · Before = '+a.label+', After = '+b.label,
    [['Mean','mean'],['Median','median'],[score,'tail'],['Maximum','max']].map(([label,k])=>({label,before:a[k],after:b[k]})),
    'Bars show levels from zero. The dumbbell highlights differences across the same summaries.');
  add('mean',d.meanDelta,s.unit,mean,detail,tail+' '+rare,'Use the mean for total time or cost planning only when the unit and volume support it. Check the highest values separately.',
   'Every reading contributes to the mean. It can hide a change near a service limit.',comparison,d.reversal?2:3);
  const median='The median '+move(d.medianDelta)+(d.medianDelta?' by '+fmt(Math.abs(d.medianDelta))+' '+s.unit:'')+'.';
  add('median',d.medianDelta,s.unit,median,where+' had middle values of '+fmt(a.median,5)+' and '+fmt(b.median,5)+' '+s.unit+'.',mean+' '+tail,
   'Compare the middle observation with the cases close to the service limit.','The median averages the middle pair in even samples. Nearest-rank P50 can give a different value.',
   custom?{...m.graph,ids:['box-plot','strip','ecdf']}:comparison,1);
  add('tail',d.tailDelta,s.unit,tail,rare,mean+' '+detail,m.action,
   d.reversal?'The percentile and mean move in opposite directions. A service promise depends on its coverage.':'A percentile asks how far the threshold must extend to cover the chosen share.',
   custom?{...m.graph,ids:['ecdf','strip','box-plot']}:m.graph,d.reversal?4:2);
 }else if(kind==='lag'){
  const rows=s.rows,r=d.r,n=d.n;
  const peak=k=>rows.map((p,i)=>p[k]===Math.max(...rows.map(z=>z[k]))?i:-1).filter(i=>i>=0);
  const x=peak('x'),y=peak('y'),unique=x.length===1&&y.length===1;
  const gap=unique?y[0]-x[0]:null;
  const when=unique?s.metric+' peaked in '+rows[x[0]].period+'. '+s.unit+' peaked in '+rows[y[0]].period+'.':'At least one measure has tied peaks.';
  const corr='At '+m.format(v)+' apart, Pearson r '+(r==null?'is undefined':'= '+fmt(r))+' across '+n+' pairs.';
  const reasons=r==null?'A paired series is constant. Correlation is undefined.':n<6?'Only '+n+' pairs remain. Use a longer series before leading with this correlation.':'';
  add('timing',r,'absolute r',corr,m.method,when+' Common trends and seasonality can move both series together.',
   'Validate this preselected offset on another period before relying on it.','Use the specified pairing. Searching offsets for a high correlation can mislead.',m.graph,custom?3:1,reasons);
  const long=rows.some(z=>z.period.length>12);
  const graph=rows.length<=40?{ids:['connected-scatter'],unit:'X = '+s.metric+' · Y = '+s.unit+' · original periods',title:'Follow the calendar',why:'The path joins observations in their original order. Each point is one unshifted period.',rows:rows.map(({period,x,y},i)=>({period:long?'#'+(i+1):period,x,y}))}:null;
  add('peaks',gap,'intervals',when,m.proof,corr+' The distance between peaks does not measure a causal delay.',m.action,
   'A scheduling decision depends on the observed peaks. It does not require a correlation model.',graph||{...m.graph,rows:rows.map(({period,x,y},i)=>({label:long?'#'+(i+1):period,x,y})),unit:'X = '+s.metric+' · Y = '+s.unit+' · original periods'},custom?1:4,unique?'':'Several periods share a maximum. There is no unique distance between peaks.');
 }else{
  const multi=kind==='segmented',[a,b]=d.groups,factor=multi?v:1;
  const rateDelta=d.rateDelta*factor,den='per '+fmt(v)+' '+s.unit;
  const label=a.label+' to '+b.label;
  const countText=label+' · '+(s.metric==='count'?'Cases':s.metric)+' went from '+fmt(a.count)+' to '+fmt(b.count)+' as the base moved from '+fmt(a.base)+' to '+fmt(b.base)+' '+s.unit+'.';
  const rateText=label+' · '+(s.metric==='count'?'The rate':s.metric)+' went from '+fmt(a.rate*factor)+' to '+fmt(b.rate*factor)+' '+den+'.';
  const countHead=custom?(s.metric==='count'?'The count':s.metric)+' '+move(d.countDelta)+(d.countDelta?' by '+fmt(Math.abs(d.countDelta)):'')+'.':direction(d.countDelta,'mishandled bags')+'.';
  const rateHead='The rate '+move(rateDelta)+(rateDelta?' by '+fmt(Math.abs(rateDelta))+' '+den:'')+'.';
  const group=custom?'groups':'airlines';
  const rows=d.segments||[];
  const opposite=rows.filter(z=>z.delta*rateDelta<0),wrongWay=rows.filter(z=>z.countDelta*z.delta<0);
  const names=opposite.slice(0,4).map(z=>z.label);
  const exception=opposite.length?opposite.length+' of '+rows.length+' '+group+' moved the other way, including '+names.join(', ')+'.':'';
  const largest=wrongWay.slice().sort((p,q)=>Math.abs(q.countDelta)-Math.abs(p.countDelta)||compare(p.label,q.label))[0];
  const local=largest?largest.label+' recorded '+direction(largest.countDelta,'cases')+' while its rate '+move(largest.delta)+' by '+fmt(Math.abs(largest.delta*v))+' '+den+'.':'';
  const countGraph=bridge('Reconcile the change in cases',s.metric+' · change in count',['Volume','Rate'],[d.volumeEffect,d.rateEffect]);
  const countReason='At the old rate, the change in volume would account for '+sign(d.volumeEffect,2)+' cases. The change in rate accounts for '+sign(d.rateEffect,2)+'.';
  add('workload',d.countDelta,'cases',countHead,countText+' '+countReason,local||rateHead+' '+rateText,
   'Check peak hours, handling time and local demand before changing staffing. Period totals alone cannot size a shift.',
   'Every case adds work, even if individual risk falls.',countGraph,d.countDelta*rateDelta<0?3:1);
  const rateGraph={title:'Cases per common base',unit:den,ids:['bar','dot-plot'],rows:[a,b].map((g,i)=>({label:[a,b].some(z=>z.label.length>12)?'Period '+(i+1):g.label,value:g.rate*factor})),why:'A common base makes the two periods comparable. Counts alone depend on how many opportunities there were.'};
  add('rate',rateDelta,den,rateHead,rateText,exception||countHead+' '+countText,
   exception?'Investigate the exceptions before applying this conclusion to every group.':'Check eligibility and reporting coverage in both periods before interpreting the rate.',
   'Use the whole eligible population as the denominator. Total cases alone can change with volume.',rateGraph,3);
  if(multi){
   const mix=d.mix*v,within=d.within*v;
   const middle='With '+b.label+' shares and '+a.label+' rates the result would be '+fmt(d.adjusted*v)+' '+den+'.';
   const reversal=opposite.length===rows.length?'The rate '+move(rateDelta)+' overall but '+move(-rateDelta)+' in every group.':'';
   const mixHeadline='The new mix alone would have '+(mix===0?'left the rate unchanged':(mix<0?'lowered':'raised')+' the rate by '+fmt(Math.abs(mix))+' '+den)+'.';
   const withinHeadline=custom?'Changes within groups contributed '+sign(within)+' '+den+'.':rows.filter(r=>r.delta<0).length+' airlines had lower rates. The new mix would have raised the overall rate.';
   const tied=near(Math.abs(mix),Math.abs(within));
   const dominance=tied?'Both components have equal absolute size.':Math.abs(mix)>Math.abs(within)?'The mix accounts for the larger movement.':'Rate changes inside groups account for the larger movement.';
   const priority=d.reversal||mix*within<0?5:3;
   const compareWhy='Both components use the same scale. '+dominance+(d.reversal?' The overall and within-group directions disagree.':'');
   const bigger=(x,y)=>tied?4:Math.abs(x)>Math.abs(y)?priority+1:2;
   add('mix',mix,den,reversal||mixHeadline,rateText+' '+middle+(reversal?' '+mixHeadline:''),withinHeadline+' '+exception,
    reversal?'Before changing the product, check who entered each group. Repeat the comparison with the mix held fixed.':'Review where the eligible population shifted. Keep the original group rates fixed when describing this scenario.',compareWhy,m.graph,bigger(mix,within));
   add('within',within,den,withinHeadline,rateText+' '+middle+' Updating group rates contributed '+sign(within)+' '+den+'.',mixHeadline+' '+exception,
    custom?'Review the individual groups before crediting a policy change. Look for changes in eligibility and reporting.':'Start with '+rows.slice().sort((a,b)=>b.delta-a.delta)[0].label+', where the rate increased most. Check the routes and reporting practices before deciding what to change.',compareWhy,m.graph,bigger(within,mix));
  }
 }
 return list;
}

// Policy order is public. Priorities express editorial preference, never a probability.
function build(config){
 const question=config.question||'',explicit=config.focus||'auto',requested=config.audience||'auto';
 if(!Object.hasOwn(audiences,requested))reject('Choose auto, executive, analyst or team.');
 const percentiles=[...question.matchAll(/\bp(\d{1,3})\b|\b(\d{1,3})(?:st|nd|rd|th)?\s+percentile\b/gi)].map(m=>Number(m[1]||m[2]));
 const percentile=percentiles[0];
 const chosen=percentile>=50&&percentile<=99&&config.kind==='distribution'&&config.value==null?{...config,value:percentile}:config;
 const m=Desk.model(chosen),list=candidates(m);
 const targeted=explicit!=='auto';
 if(targeted&&!list.some(c=>c.key===explicit))reject('This comparison cannot answer that focus. Choose '+list.map(c=>c.key).join(', ')+'.');
 const minimum=config.minimum??0;
 if(!Number.isFinite(minimum)||minimum<0||minimum>1e16)reject('Use a nonnegative minimum of up to 10 quadrillion.');
 if(minimum&&!targeted)reject('Choose a specific focus before setting a minimum. The measures have different units.');
 const audience=requested!=='auto'?requested:/\b(board|executive|ceo|leadership|briefing)\b/i.test(question)?'executive':
  /\b(workshop|discuss|training|team meeting)\b/i.test(question)?'team':
  /\b(investigate|analyst|audit|diagnos\w*)\b/i.test(question)?'analyst':m.custom||m.id==='flight'?'executive':'analyst';
 const whyChange=/\b(why|explain|driver[s]?|breakdown|decompos\w*)\b/i.test(question);
 const matched=list.filter(c=>lenses[c.key][1].test(question)||c.key==='mix'&&whyChange);
 const mismatch=percentiles.length&&(m.kind!=='distribution'||percentiles.some(p=>p!==m.value));
 const wrongFamily=!targeted&&!matched.length&&Object.entries(lenses).some(([key,[,pattern]])=>key!=='within'&&pattern.test(question));
 const blocked=/\b(caus(?:e[sd]?|ing|al|ality)|prov(?:e|es|en)|proof|responsible for|guarantee|statistical(?:ly)? significant|predict\w*|forecast\w*)\b/i.test(question);
 const unavailable=m.kind==='rate'&&/\b(mix|composition|within groups?|segments?|by groups?|by channel|by region|by carrier|breakdown)\b/i.test(question);
 const goal=targeted?explicit:matched.length===1?matched[0].key:null;
 for(const c of list){
  c.relevance=goal===c.key?3:matched.includes(c)?2:1;
  c.valid=!c.limit;
  c.priority=c.change===0&&c.key!=='peaks'?0:c.priority;
  c.reason=c.limit||c.why;
 }
 list.sort((a,b)=>b.relevance-a.relevance||Number(b.valid)-Number(a.valid)||b.priority-a.priority||compare(a.key,b.key));
 const top=list[0];
 const same=list.filter(c=>c.valid&&c.priority===top.priority&&c.relevance===top.relevance);
 let hold=blocked?'The question asks for a conclusion these descriptive records cannot establish.':unavailable?'Overall counts cannot separate changes in mix from changes inside groups.':'';
 if(!hold&&mismatch)hold='The question names a percentile outside this comparison. Show one requested percentile from P50 through P99.';
 if(!hold&&wrongFamily)hold='The question names a measure this table cannot directly answer.';
 if(!hold&&top.limit)hold=top.limit;
 if(!hold&&minimum>0&&Math.abs(top.change)<minimum&&!near(Math.abs(top.change),minimum))hold='The observed magnitude of '+fmt(Math.abs(top.change),8)+' '+top.unit+' falls below the stated minimum of '+fmt(minimum,8)+'.';
 if(!hold&&top.priority===0&&top.change===0)hold=top.key==='timing'?'There is no linear association in the paired readings.':'The requested measure did not change. There is no directional finding.';
 const joint=!hold&&same.length>1;
 const status=hold?'hold':joint?'joint':'lead';
 const reason=hold||(joint?'These readings have equal priority. Show both before choosing an action.':
  (targeted?'You selected '+top.label.toLowerCase()+'. ':goal?'The question points to '+top.label.toLowerCase()+'. ':matched.length>1?'The question fits several measures. ':'')+top.why);
 const threshold=minimum?'Required magnitude ≥ '+fmt(minimum,8)+' '+top.unit+'.':'';
 const context=joint?same.map(c=>c.headline).join(' '):top.headline;
 const headline=hold?'Hold the recommendation.':context;
 const counter=hold?top.limit||top.counter:joint?same[1].context:top.counter;
 const next=hold?(mismatch?'Match the selected percentile to the question or supply a revised brief.':wrongFamily?'Check the question and provide the required fields.':blocked?'Define the comparison or study that could test the claim. Use the figures below as descriptive evidence only.':
  unavailable?'Supply counts and eligible totals for each segment in both periods.':
  top.limit?'Collect enough comparable observations to resolve this limitation.':'Keep the current decision open and check the next comparable period.'):joint?'Agree which decision matters before prioritising these findings.':top.next;
 const prompt=({workload:'How did the number of cases change?',rate:'How did the rate change?',mix:'What would changing the mix alone do to the rate?',within:'How did changing the rates inside groups affect the total?',mean:'How did the average change?',median:'How did the median change?',tail:'How did P'+m.value+' change?',peaks:'When did the second measure peak relative to the first?',timing:'Which way do these paired readings move together?'})[top.key];
 const predictions=top.key==='peaks'?['Earlier','Same time','Later']:top.key==='timing'?['Negative','Zero','Positive']:['Down','Unchanged','Up'];
 const answer=top.limit||hold||joint?null:predictions[Math.sign(top.change)+1];
 const treatment={executive:'Start with the decision, then check the exception and evidence.',team:'Give everyone a chance to predict the outcome before revealing the finding.',analyst:'Test the comparison, then inspect the result, alternatives and source rows.'}[audience];
 const selectionRule='An explicit focus takes priority. Otherwise the question guides the choice. Ties favour supported contrasts and larger contributions in the same units. Equal priorities stay together.';
 const plan={predictions,answer,selectionRule,status,focus:explicit,audience,goal,minimum,headline,reason,threshold,counter,next,prompt,treatment,
  selected:hold?[]:joint?same.map(c=>c.key):[top.key],candidates:list.map(({graph,...c})=>({...c,chart:graph.ids[0]}))};
 const graph=top.graph;
 // Very small decomposition residuals can sit below Atlas' numeric range.
 if(graph.rows.some(row=>Object.values(row).some(x=>typeof x==='number'&&x!==0&&Math.abs(x)<1e-12))){
  const original=graph.rows;
  const largest=Math.max(...original.map(x=>Math.abs(x.value)));
  if(largest<1e-12){
   const power=Math.floor(Math.log10(largest));
   graph.rows=original.map(r=>({...r,value:r.value/10**power}));
   graph.unit+=' · units of 10^'+power;
  }else{
   graph.rows=original.map(r=>({...r,value:Math.abs(r.value)<1e-12?0:r.value}));
   graph.unit+=' · chart rounds changes below 10⁻¹² to zero';
  }
 }
 const proof=hold?reason+' '+(top.limit||mismatch||unavailable||wrongFamily||blocked?m.proof:top.headline+' '+top.context):top.context;
 return {...m,plan,graph,claim:headline,proof,action:next};
}
function notes(m){
 const p=m.plan;
 return [['Editorial choice',audiences[p.audience]+' · '+p.treatment],['Why this lead',[p.reason,p.threshold,p.selectionRule].filter(Boolean).join(' ')],['Keep in view',p.counter],
 ...(p.audience==='team'?[['Discussion',p.prompt+' '+(p.answer||'Consider the evidence together.')]]:[]),
 ...p.candidates.map(c=>[c.label,c.headline+' '+c.reason])];
}
function memo(m,call=''){
 const escape=s=>s.replace(/[\\*_{}\[\]()<>#|~\x60]/g,'\\$&');
 const evidence=Desk.memo(m,call);
 const rationale=notes(m).filter(([key])=>key!=='Keep in view').map(([key,value])=>'### '+key+'\n\n'+escape(value)).join('\n\n');
 return evidence.replace('\n## Decision\n',()=> '\n## Keep in view\n\n'+escape(m.plan.counter)+'\n\n## Decision\n')
  .replace('\n## Evidence\n',()=> '\n## Editorial reasoning\n\n'+rationale+'\n\n## Evidence\n');
}
globalThis.Editorial=Object.freeze({build,notes,memo,audiences,lenses});
})();
