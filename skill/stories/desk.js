// Reader and CLI share one evidence model. Inputs never supply markup or source URLs.
(()=>{
'use strict';
const specs={
 segmented:{title:'Rates by segment',fields:['period','segment','count','base'],prompt:'Did the mix change, or did rates change inside each group?',why:'Compare volume, incidence and the mix of groups. Use mutually exclusive segments covering the same population in both periods.'},
 distribution:{title:'Average and high values',fields:['period','value'],defaults:['Duration','units'],prompt:'Did the average hide a change at the high end?',why:'Two groups of individual observations let us inspect the whole distribution.'},
 rate:{title:'Count and rate',fields:['period','count','base'],defaults:['Events','eligible cases'],prompt:'Did the number of events and the rate move together?',why:'Two event counts with eligible totals let us separate volume from incidence.'},
 lag:{title:'Timing and correlation',fields:['period','x','y'],defaults:['First measure','Second measure'],prompt:'Does the relationship change if we shift the timing?',why:'Ordered pairs let us compare simultaneous readings with delayed ones.'}
};
const aliases={segment:['segment','carrier','channel','region','category','platform'],period:['period','month','date','week','year','group','cohort'],value:['value','seconds','duration','wait','latency','minutes'],count:['count','events','orders','conversions','incidents'],base:['base','visitors','eligible','total','exposure'],x:['x','input','spend'],y:['y','output','revenue','orders']};
const fail=m=>{throw Error(m)};
const plain=(v,max=50)=>{
 if(typeof v!=='string'||!v.trim()||v.length>max||/[<>\p{C}\p{Zl}\p{Zp}]/u.test(v))fail('Use a short, plain-text label of up to '+max+' characters.');
 return v.trim();
};
const fmt=(n,d=3)=>n==null?'Undefined':n!==0&&Math.abs(n)<.5*10**-d?n.toExponential(2):n.toLocaleString('en-US',{maximumFractionDigits:d});
const sign=(n,d=3)=>(n>0?'+':'')+fmt(n,d);
const move=n=>n>0?'rose':n<0?'fell':'held steady';
const badge=(n,d=3)=>n===0?'unchanged':(n>0?'up ':'down ')+fmt(Math.abs(n),d);
const corr=n=>n==null?'undefined':fmt(n);
const byCase={flight:"segmented",pit:'distribution',bags:'rate',sun:'lag'};
const inputs={distribution:[50,75,80,85,90,95,99],rate:[100,1000,10000,1000000]};
const defaults={segmented:1000,distribution:90,rate:1000,lag:0};
function inspect(csv){
 if(typeof csv!=='string'||!csv.trim())fail('Supply a CSV with headers and measured rows.');
 if(/\n[ \t]*\n/.test(csv.trim().replace(/\r\n?/g,'\n')))fail('Remove blank records and check for gaps before importing.');
 const data=Atlas.parse(csv),columns=Object.keys(data[0]);
 if(columns.length>24)fail('Choose a table with at most 24 columns.');
 const options=Object.entries(specs).map(([key,spec])=>{
  const fields=spec.fields;
  const mapping=fields.map(k=>{
   const list=columns.filter(h=>aliases[k].includes(h.toLowerCase()));
   return list.length===1?list[0]:'';
  });
  let reason='',ready=false;
  if(mapping.every(Boolean)){
   try{(key==="segmented"?Split.analyse:Metrics[key])(mapRows(data,key,mapping));ready=true}catch(e){reason=e.message}
  }else reason='Select the columns to check this question.';
  return {key,mapping,ready,reason};
 });
 const ready=options.filter(x=>x.ready);
 return {data,columns,options,suggestion:ready.length===1?ready[0].key:null};
}
function mapRows(data,kind,mapping){
 const keys=specs[kind]?.fields;
 if(!keys||!Array.isArray(mapping)||mapping.length!==keys.length||mapping.some(h=>!Object.hasOwn(data[0],h))||new Set(mapping).size!==keys.length)fail('Select a distinct source column for every field.');
 return data.map((r,i)=>Object.fromEntries(keys.map((k,j)=>{
  const v=r[mapping[j]];
  if(k==='period'||k==='segment')return [k,v];
  if(!/^\d+(?:\.\d{1,9})?$/.test(v)||v.replace(/^0+/,'').replace('.','').length>15)
   fail('Row '+(i+1)+' needs a nonnegative number in '+mapping[j]+'. Leave out separators. Missing values cannot be read as zero.');
  return [k,Number(v)];
 })));
}
function fromCSV(csv,{kind,mapping,metric,unit,question,source,ordered=false,synthetic=false}={}){
 const check=inspect(csv),k=kind||check.suggestion;
 if(!Object.hasOwn(specs,k))fail('Choose an analysis and map the columns. There is no single supported match.');
 if(k==='lag'&&ordered!==true)fail('Confirm that each row represents the next equally spaced interval, in order.');
 const map=mapping??check.options.find(o=>o.key===k).mapping;
 const rows=mapRows(check.data,k,map);
 if(k==='segmented')Split.analyse(rows);else Metrics[k](rows);
 const timed=k==='distribution'&&['minutes','seconds'].includes(map[1].toLowerCase());
 return {id:'custom',kind:k,rows,metric:plain(metric??(timed?'Duration':map[k==='segmented'?2:1])),unit:plain(unit??(map[k==='segmented'?3:2]==='base'?'eligible cases':map[k==='segmented'?3:2])??(timed?map[1]:'units')),
  question:question==null?null:plain(question,140),source:source==null?null:plain(source,140),synthetic:!!synthetic};
}
function segmented(common){
 const {src,value:v}=common;
 if(!inputs.rate.includes(v))fail('Choose a scale of 100, 1000, 10000 or 1000000.');
 const data=Split.analyse(src.rows);
 const {groups:[a,b],mix,within,rateDelta,segments}=data;
 const den='per '+fmt(v)+' '+src.unit;
 const claim='The overall rate '+move(rateDelta)+'.';
 const proof=a.label+' to '+b.label+' · '+src.metric+' went from '+fmt(a.count)+' to '+fmt(b.count)+'. The rate went from '+fmt(a.rate*v)+' to '+fmt(b.rate*v)+' '+den+'.';
 const method='Apply '+a.label+' rates to the '+b.label+' mix. That moves the rate by '+sign(mix*v)+' '+den+'. Updating each group’s rate then adds '+sign(within*v)+'. The split depends on this order. Display scale: raw fraction × '+fmtInt(v)+' ('+den+').';
 const graph={title:'Separate the two changes',unit:'Change '+den,ids:['waterfall','diverging-bar'],rows:[{label:'Mix',value:mix*v},{label:'Within',value:within*v}],why:'The waterfall reconciles both contributions to the total. Diverging bars compare their directions from zero.'};
 return {...common,data,claim,proof,method,graph,
  control:'Compare rates per',options:inputs.rate,format:fmtInt,
  turn:'What if only the mix had changed?',
  setup:'Keep each group’s original rate. Give it its new share of the total. Then reveal what actually happened. The middle step shows what would happen if only the mix changed.',
  caveat:'These figures describe '+segments.length+' matched groups. Other differences inside them can still matter. This comparison cannot establish cause.',
  action:'Check which groups changed most before applying the overall result to them.',
  table:[['Period','Segment',src.metric,src.unit,'Rate '+den],...src.rows.map(r=>[r.period,r.segment,r.count,r.base,fmt(v*r.count/r.base,6)])]};
}
function fixedPit(p){
 const {groups,percentiles}=Observations.pit,idx=percentiles.indexOf(p);
 if(idx<0)fail('Choose one of the available percentile presets.');
 const g=groups.map(a=>({...a,mean:a.total/a.n,tail:a.quantiles[idx]}));
 const meanDelta=g[1].mean-g[0].mean,tailDelta=+(g[1].tail-g[0].tail).toFixed(3);
 const medianDelta=+(g[1].median-g[0].median).toFixed(4);
 return {groups:g,percentile:p,meanDelta,tailDelta,medianDelta,reversal:meanDelta*tailDelta<0};
}
function model(config){
 const {id}=config,custom=id==='custom';
 if(!custom&&!Object.hasOwn(byCase,id))fail('Choose flight, pit, bags, sun or custom.');
 if(!custom&&['rows','csv','kind','metric','unit','question','source','synthetic'].some(key=>Object.hasOwn(config,key)))fail('Keep published examples separate from supplied input.');
 const kind=custom?config.kind:byCase[id];
 if(!Object.hasOwn(specs,kind))fail('Choose a supported investigation.');
 const spec=specs[kind],v=config.value??defaults[kind];
 const src=custom?{name:config.synthetic?'Synthetic CSV':'Your CSV',title:config.question?plain(config.question,140):spec.prompt,lead:config.question?spec.prompt+' '+spec.why:spec.why,links:[],metric:plain(config.metric),unit:plain(config.unit),rows:config.rows,
 note:(config.source?'Source · '+plain(config.source,140)+'. ':'')+'Supplied records in file order. Check coverage, definitions and units before sharing. '+(kind==='lag'?'One row must represent each consecutive interval.':'The first group is the reference.'),
 choices:{segmented:['Workload','Overall rate','Mix and performance'],distribution:['Typical values','High values','Both'],rate:['Total workload','Rate','Both'],lag:['Same period','Later period','Unsure']}[kind]}:Observations[id];
 const {metric,unit,rows}=src;
 if(kind==='segmented')return segmented({id,custom,kind,src,value:v});
 const data=id==='pit'?fixedPit(v):Metrics[kind](rows,v);
 const common={id,custom,kind,src,data,value:v};
 if(kind==='distribution'){
  const {groups:[a,b],meanDelta,tailDelta,reversal}=data;
  const q='P'+v, ys=[a,b],measures=[['Mean','mean'],['Median','median'],[q,'tail'],['Maximum','max']];
  const claim=(custom?metric+' · ':'')+'The mean '+move(meanDelta)+'. '+q+' '+move(tailDelta)+'.';
  const proof=a.label+' to '+b.label+' · Mean '+fmt(a.mean)+' to '+fmt(b.mean)+' '+unit+' ('+sign(meanDelta)+'). '+q+' '+fmt(a.tail)+' to '+fmt(b.tail)+' '+unit+' ('+sign(tailDelta)+').';
  const note='Sort each group from low to high. '+q+' is observation '+Math.ceil(a.n*v/100)+' of '+a.n+' and '+Math.ceil(b.n*v/100)+' of '+b.n+' respectively. We round ranks up. A median averages the middle two in an even sample.';
  const long=ys.some(g=>g.label.length>12);
  const short=period=>long?(period===a.label?'A':'B'):period;
  const graph=custom?{title:metric+' by group',unit:unit+' · '+(long?'A = '+a.label+' · B = '+b.label:a.label+' and '+b.label),ids:['strip','box-plot','ecdf'],rows:rows.map(({period,value})=>({group:short(period),value})),why:'Dots retain individual values. Boxes compare quartiles. The cumulative curve shows the share at or below each value.'}:
  {title:'Which stop would you plan for?',unit:'Seconds · Before = 2024, After = 2025',ids:['dumbbell','grouped-bar'],rows:measures.map(([label,key])=>({label,before:a[key],after:b[key]})),why:'The line shows the difference between editions. Grouped bars show how large that difference is relative to the entire pit visit.'};
  const table=custom?[['Group',metric+' · '+unit],...rows.map(r=>[r.period,r.value])]:[['Year','Stops','Sum (s)','Mean (s)','Median (s)',...src.percentiles.map(p=>'P'+p),'Max (s)'],...ys.map(g=>[g.label,g.n,g.total,fmt(g.mean),g.median,...g.quantiles,g.max])];
  return {...common,claim,proof,graph,table,method:note,
   control:'Choose a percentile',options:custom?Array.from({length:50},(_,i)=>50+i):inputs.distribution,format:x=>'P'+x,
   turn:reversal?'The average points the other way.':'Look beyond the average.',
   setup:custom?'The mean gives every observation a vote. A percentile asks how high you need to go to cover a chosen share of cases. Change that share and watch the gap.':'Imagine a time target that nine stops in ten must beat or match. P90 puts the focus on slow visits. Change it to P99, which picks the single longest visit in each of these small samples.',
   caveat:'A high percentile can rest on one or two observations. The groups contain '+a.n+' and '+b.n+' records. These differences alone cannot establish a cause.',
   action:custom?'Decide which part of the distribution matters for '+metric+'. Inspect the individual cases near '+q+' before changing a target.':'For a nine-in-ten target, check P90 across more races before changing the pit strategy. Keep the maximum separate from the typical visit.'};
 }
 if(kind==='rate'){
  const {groups:[a,b],countDelta,rateDelta,rateEffect,volumeEffect,reversal}=data;
  const den='per '+fmt(v)+' '+unit;
  const claim=custom?'The count '+move(countDelta)+'. The rate '+move(rateDelta)+'.':'More bags went astray. The rate per bag fell.';
  const proof=a.label+' to '+b.label+' · '+metric+' went from '+fmt(a.count)+' to '+fmt(b.count)+' ('+sign(countDelta)+'). The rate went from '+fmt(a.rate)+' to '+fmt(b.rate)+' '+den+' ('+sign(rateDelta)+').';
  const method='Hold the first rate fixed and change the base. That accounts for '+sign(volumeEffect,2)+' events. Apply the rate change to the new base for '+sign(rateEffect,2)+'. Together they explain the count change of '+sign(countDelta)+'. Components are rounded separately. Display scale: raw fraction × '+fmtInt(v)+' ('+den+').';
  const pieces=[{label:'Volume',value:volumeEffect},{label:'Rate',value:rateEffect}];
  const graph={title:'Where the extra cases came from',unit:metric+' · change in count',ids:['waterfall','diverging-bar'],rows:pieces,why:'A waterfall reconciles changes to the net total. Diverging bars put both components on the same zero line.'};
  if(countDelta<=0)graph.title='What changed the total?';
  return {...common,claim,proof,method,graph,table:[['Period',metric,unit,'Rate '+den],...[a,b].map(g=>[g.label,g.count,g.base,fmt(g.rate,6)])],
   control:'Compare rates per',options:inputs.rate,format:fmtInt,turn:reversal?(custom?'The count and rate moved in opposite directions.':'A busier desk. A safer bet for your bag.'):'Separate workload from incidence.',
   setup:custom?'A count measures how many cases occurred. Divide by the eligible base to understand how often they occurred.':'A baggage desk handles every reported problem. A traveller cares about how often a bag goes astray. Those questions call for different measures.',
   caveat:'This split is an arithmetic comparison using the initial rate. It cannot identify what changed the rate. Rescaling the denominator leaves the underlying risk unchanged.',
   action:custom?'Use counts to size the workload. Compare rates to review incidence, after checking the eligible population in each period.':'Plan staffing around the higher number of mishandled bags. For a service review, show the lower rate alongside the larger number of bags loaded.'};
 }
 const {r,n,maxDelay,pairs}=data;
 const r0=Metrics.lag(rows,0).r;
 const baseline=v?Metrics.correlation(rows.slice(0,n)):r0;
 const peaks=['x','y'].map(k=>rows.filter(t=>t[k]===Math.max(...rows.map(z=>z[k]))));
 const where=g=>g.length===1?g[0].period:g.length+' tied periods';
 const period=custom?'interval':'month',delay=v+' '+period+(v===1?'':'s');
 const claim=r==null?'Correlation is undefined because a paired series is constant.':custom?'At '+delay+' apart, r = '+corr(r)+'.':'May has the most sunshine. July has the warmest days.';
 const proof=metric+' peaks at '+fmt(peaks[0][0].x)+' ('+where(peaks[0])+'). '+unit+' peaks at '+fmt(peaks[1][0].y)+' ('+where(peaks[1])+'). The same-period correlation is '+corr(r0)+' across '+rows.length+' pairs.'+(v?' At a delay of '+delay+' it is '+corr(r)+' across '+n+' pairs.':'');
 const graph={title:'Compare the matched pairs',unit:'X = '+metric+' · Y = '+unit+' · '+n+' pairs',ids:['scatter','binned-scatter'],rows:pairs.map((p,i)=>({label:(i+1)+' · '+[...p.from].slice(0,10).join('')+' / '+[...p.to].slice(0,10).join(''),x:p.x,y:p.y})),why:'Each point is one pair. Binning shows how many pairs occupy the same region. Neither view measures causation.'};
 return {...common,claim,proof,graph,table:[['Period',metric,unit],...rows.map(p=>[p.period,p.x,p.y])],control:'Move the second reading later by',options:Array.from({length:maxDelay+1},(_,i)=>i),format:x=>x+' '+period+(x===1?'':'s'),
  method:(v?'Pair each X with Y exactly '+delay+' later. Drop unmatched ends without wrapping. For those same '+n+' starting periods, the unshifted correlation is '+corr(baseline)+'. ':'Pair both readings in the same period. ')+'Pearson r measures linear association. It is undefined if either series is constant.',
  turn:custom?'Which readings belong together?':'The sun and the heat keep different calendars.',
  setup:custom?'Check the order of the rows first. The offset changes both the pairing and the number of observations.':'May averages 189.5 hours of bright sunshine. July averages 160.93, yet its daily high is 4.54°C warmer. Shift the temperature readings to see how the pairing changes.',
  caveat:'A shared seasonal cycle or trend can produce an impressive correlation. Fewer pairs remain at longer delays. The largest correlation cannot identify a causal delay.',
  action:custom?'Choose the delay from the process you are investigating. Check it against a separate period before relying on it.':'For total sunshine, shortlist May. For warmth, shortlist July. Check rain, timing and shorter-term forecasts before booking.'};
}
function fmtInt(n){return fmt(n,0)}
const md=s=>String(s).replace(/[\\`*_{}\[\]()<>#|~]/g,'\\$&');
function memo(m,call=''){
 const a=['# '+md(m.src.title),md(m.src.name),...(call?['Initial call · '+md(call)]:[]),'## Finding',md(m.claim),md(m.proof),'## Decision',md(m.action),md(m.caveat),'## Method',md(m.method),md(m.src.note),'## Evidence',m.table.map((row,i)=>'| '+row.map(md).join(' | ')+' |'+(i===0?'\n|'+row.map(()=>'---').join('|')+'|':'')).join('\n')];
 if(m.kind==='lag')a.push('## Matched pairs','| From | To | X | Y |\n| --- | --- | --- | --- |\n'+m.data.pairs.map(p=>'| '+[p.from,p.to,p.x,p.y].map(md).join(' | ')+' |').join('\n'));
 for(const [title,url] of m.src.links)a.push('['+title+']('+url+')');
 return a.join('\n\n')+'\n';
}
globalThis.Desk={model,fromCSV,inspect,specs,memo,fmt,sign,move,badge};
})();
