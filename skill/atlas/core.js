/* Chart Atlas v1. One catalogue for the skill, browser and standalone stories. */
(() => {
'use strict';
const charts=new Map();
const colors=['#087863','#f16a36','#7662bc','#dda329','#56bca5','#d74e64','#307eb4','#954879'];
const goals={
 'Compare categories':['Rank','bar','dot-plot','pareto'],
 'Track a trend':['Time','multi-line','small-multiples','indexed-lines'],
 'Explain a change':['Change','waterfall','dumbbell','slope'],
 'Show the mix':['Composition','percent-stacked','stacked-area','mosaic','donut','waffle'],
 'Check variation':['Distribution','histogram','box-plot','violin','ecdf'],
 'Find a relationship':['Relationship','scatter','density','connected-scatter'],
 'Trace a flow':['Flow','sankey','chord','arc-diagram'],
 'Explore a hierarchy':['Hierarchy','treemap','sunburst','tree'],
 'Spot patterns':['Matrix','heatmap','calendar','bubble-matrix'],
 'Map places':['Geography','choropleth','bubble-map','spike-map']
};
 const checks=[
 'Use a common unit and one row per category. Use a forest plot when the uncertainty matters.',
 'Order periods explicitly. Preserve missing observations and avoid connecting across gaps.',
 'Use pairs for matched groups. Use a waterfall only for additive contributions that reconcile.',
 'Define the whole. Keep parts exclusive and exhaustive. Prefer stacked shares for mix over time.',
 'Use raw observations. Compare quantiles before choosing a smoothing method.',
 'Check that x and y describe the same observation. Associations alone cannot establish cause.',
 'Use source and destination pairs with the same unit. Total links may count a person more than once.',
 'Choose a unique parent for each item. Use a tree for structure and treemap for quantity.',
 'Blank cells are unknown. Check the grain and comparability of every row and column.',
 'Use percentages for filled regions and symbols for totals. Verify codes and coordinate order.'
 ];
function register(c){
 if(!/^[a-z][a-z0-9-]+$/.test(c.id)||charts.has(c.id))throw Error('Invalid or duplicate chart ID '+c.id);
 charts.set(c.id,c);
}
function fail(s){throw new Error(s)}
function validate(c,rows){
 if(!c)fail('Choose a chart from the atlas.');
 if(!Array.isArray(rows)||!rows.length||rows.length>500)fail('Supply 1 to 500 data rows.');
 const clean=rows.map((r,i)=>{
  if(!r||typeof r!=='object'||Object.keys(r).length!==c.fields.length||!c.fields.every(f=>Object.hasOwn(r,f)))fail('Expected columns '+c.fields.join(', ')+'.');
  return Object.fromEntries(c.fields.map(f=>{
   const v=r[f];const s=String(v).trim();
   if(!['string','number'].includes(typeof v)||!s||s.length>60||/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(s))fail('Row '+(i+1)+' needs a short, non-empty '+f+'.');
   if(!c.numeric.includes(f))return [f,s];
   if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)||!Number.isFinite(+s)||Math.abs(+s)>1e15||(+s!==0&&Math.abs(+s)<1e-12))fail('Row '+(i+1)+' needs a finite '+f+' between −10¹⁵ and 10¹⁵. Remove commas, units and percent signs.');
   return [f,+s];
  }));
 });
 c.validate?.(clean);
 return clean;
}
// Quoted fields and escaped quotes are supported. Newlines in labels are not.
function parse(input){
 if(typeof input!=='string'||input.length>250000)fail('Choose a CSV under 250,000 characters.');
 const lines=input.replace(/^\uFEFF/,'').trim().split(/\r\n?|\n/).filter(line=>line.trim());
 if(lines.length<2||lines.length>501)fail('Include a header and 1 to 500 data rows.');
 const cells=lines.map((line,i)=>{
  const re=/(?:"((?:[^"]|"")*)"|([^",]*))(,|$)/y, row=[];
  for(;;){
   const m=re.exec(line);if(!m)fail('Check the quotes on line '+(i+1)+'.');
   row.push((m[1]?.replaceAll('""','"')??m[2]).trim());
   if(!m[3])break;
   if(row.length>32)fail('Use at most 32 columns.');
  }return row;
 });
 const header=cells.shift();
 if(header.some(k=>!k||k.length>60)||new Set(header).size!==header.length)fail('Use unique, non-empty column names.');
 return cells.map((row,i)=>{
  if(row.length!==header.length)fail('Line '+(i+2)+' needs '+header.length+' columns.');
  return Object.fromEntries(header.map((h,j)=>[h,row[j]]));
 });
}
function csv(c,rows=c.sample){
 const quote=v=>/[",\r\n]/.test(String(v))?'"'+String(v).replaceAll('"','""')+'"':String(v);
 return [c.fields.join(','),...rows.map(r=>c.fields.map(f=>quote(r[f])).join(','))].join('\n');
}
function match(c,query){
 const phrase=query.toLowerCase().replaceAll('-',' ').trim();
 const aliases=[[/confidence interval|error bar|credible interval|uncertaint|precision|forest plot/,'interval'],[/pie chart|pie$|doughnut/,'donut'],[/market share|share over time|changing mix|mix change/,'percent-stacked'],[/rank over time|rank change/,'bump'],[/traffic flow|user journey|where.*go next|source.*destination|transition flow/,'sankey'],[/waterfall|variance bridge|contributions|drivers.*change/,'waterfall'],[/daily pattern|seasonality|calendar/,'calendar'],[/outliers?|interquartile|quartiles?|widest spread/,'box-plot'],[/correlation|relationship between/,'scatter'],[/geographic|location|bubble map/,'bubble-map'],[/country rate|choropleth/,'choropleth'],[/change over time|time series|line chart/,'multi-line'],[/heat map|cohort/,'heatmap'],[/percentile/,'ecdf'],[/bar chart|compare categories/,'bar']];
 if(phrase===c.name.toLowerCase()||phrase===c.id.replaceAll('-',' '))return 200;
 if(aliases.some(([pattern,id])=>id===c.id&&pattern.test(phrase)))return 90;
 const terms=query.toLowerCase().split(/[^a-z0-9]+/).filter(t=>t.length>1&&!['the','and','is','to','how','for','an','can','my','in','of','what','should','do','by','show','are','did','which','chart','charts','plot','data','compare','use','best','graph'].includes(t));
 const info=[c.name,c.family,c.id,c.shape,c.question,c.when,c.read,c.fields.join(' ')].join(' ').toLowerCase();
 const synonyms={network:'Flow',traffic:'Flow',migration:'Flow',seasonality:'Matrix',weekday:'Matrix',share:'Composition',composition:'Composition',rank:'Rank',top:'Rank',before:'Change',growth:'Time',trend:'Time',monthly:'Time',over:'Time',uncertainty:'interval',parts:'Composition',nested:'Hierarchy',countries:'Geography',cities:'Geography',location:'Geography',places:'Geography',correlation:'Relationship',spread:'Distribution',outliers:'Distribution',variance:'waterfall',drivers:'waterfall',retention:'heatmap',cohort:'heatmap',funnel:'sankey',percentile:'ecdf'};
 const goal=Object.keys(goals).find(g=>g.toLowerCase()===query.toLowerCase());
 if(goal)return goals[goal].includes(c.id)?30-goals[goal].indexOf(c.id):c.family===goals[goal][0]?10:0;
 return terms.reduce((total,t)=>total+(c.name.toLowerCase().includes(t)?9:info.includes(t)?2:0)+([c.family,c.id,c.shape].includes(synonyms[t])?8:0),0);
}
function recommend(query='',rows=null){
 return [...charts.values()].map(c=>{
  if(rows)try{validate(c,rows)}catch{return null}
  return {c,score:match(c,query)};
 }).filter(t=>t&&(!query||t.score>0)).sort((a,b)=>b.score-a.score).map(t=>t.c);
}
function render(element,c,raw,mini=false){
 const rows=validate(c,raw),d3=globalThis.d3,W=640,H=360;
 const svg=d3.select(element).attr('xmlns','http://www.w3.org/2000/svg').attr('viewBox','0 0 640 360').attr('role','img').attr('aria-label',c.name+'. '+c.read).attr('font-family','Arial, sans-serif').attr('color','#294a42');
 svg.selectAll('*').remove();
 svg.append('title').text(c.name);
 function mark(sel,label){
  if(!mini)sel.each(function(d,i){
   const info=typeof label==='function'?label.call(this,d,i):label;
   if(info==null)return;
   this.setAttribute('data-tip',info);this.setAttribute('aria-label',info);
   d3.select(this).append('title').text(info);
  });
  return sel;
 }
 function text(x,y,str,{size=14,fill='#25453d',anchor='middle',weight=400}={}){
  return svg.append('text').attr('x',x).attr('y',y).attr('text-anchor',anchor).attr('fill',fill).attr('font-size',size).attr('font-weight',weight).text(str);
 }
 c.draw({svg,d3,W,H,colors,rows,mini,mark,text});
 if(!mini){let first=element.querySelector('[data-tip]');if(first)first.setAttribute('tabindex','0')}
 return element;
}
function describe(c,raw,audience='Executive',question=''){
 const rows=validate(c,raw),n=rows.length,nums=c.numeric;
 const f=nums.includes('value')?'value':nums.includes('after')?'after':nums.includes('y')?'y':nums.at(-1);
 const ctx=r=>c.fields.filter(k=>!nums.includes(k)).map(k=>r[k]).join(' / ');
 const fmt=n=>n.toLocaleString('en-US',{maximumSignificantDigits:6});
 const sorted=[...rows].sort((a,b)=>a[f]-b[f]),lo=sorted[0],hi=sorted.at(-1);
 const high=ctx(hi)||'row '+(rows.indexOf(hi)+1);
 let takeaway=hi[f]===lo[f]?'All '+n+' observations have the same '+f+' ('+fmt(hi[f])+').':high+' has '+(rows.filter(r=>r[f]===hi[f]).length>1?'a joint':'the')+' highest '+f+' at '+fmt(hi[f])+'.';
 if(c.shape==='paired'){
  const r=[...rows].sort((a,b)=>Math.abs(b.after-b.before)-Math.abs(a.after-a.before))[0];
  takeaway=r.before===r.after?'All paired values stayed the same.':'The largest absolute change is '+fmt(Math.abs(r.after-r.before))+' for '+r.label+' ('+fmt(r.before)+' to '+fmt(r.after)+').';
 }else if(c.family==='Distribution'){
  const mid=(sorted[Math.floor((n-1)/2)][f]+sorted[Math.floor(n/2)][f])/2;
  takeaway='The median across '+n+' observations is '+fmt(mid)+'.';
 }else if(c.shape==='links'){
  takeaway='The largest single link runs from '+hi.source+' to '+hi.target+' ('+fmt(hi[f])+').';
 }
 if(typeof c.describe==='function')takeaway=c.describe(rows);
 if(c.id==='interval'){
  const a=[...rows].sort((a,b)=>(a.high-a.low)-(b.high-b.low))[0];
  takeaway=a.label+' has a minimum interval width of '+fmt(a.high-a.low)+' ('+fmt(a.low)+' to '+fmt(a.high)+'). Compare only intervals with the same coverage.';
 }
 if(c.id==='box-plot'||c.id==='ridgeline'){
  function quantile(a,q){const k=(a.length-1)*q,l=Math.floor(k);return a[l]+(a[Math.ceil(k)]-a[l])*(k-l)}
  const stats=[...new Set(rows.map(r=>r.group))].map(group=>{
   const a=rows.filter(r=>r.group===group).map(r=>r.value).sort((a,b)=>a-b);
   return {group,iqr:quantile(a,.75)-quantile(a,.25),median:quantile(a,.5)};
  });
  const key=c.id==='box-plot'?'iqr':'median';stats.sort((a,b)=>b[key]-a[key]);
  const top=stats[0];takeaway=top.group+' has the '+(top[key]===stats[1]?.[key]?'joint ':'')+(key==='iqr'?'widest interquartile range':'highest median')+' ('+fmt(top[key])+').';
 }
 if(c.id==='dot-plot'){
  let i=1;for(let j=2;j<sorted.length;j++)if(sorted[j].value-sorted[j-1].value<sorted[i].value-sorted[i-1].value)i=j;
  takeaway=sorted[i-1].label+' and '+sorted[i].label+' form a closest pair, with a gap of '+fmt(sorted[i].value-sorted[i-1].value)+'.';
 }
 if(c.id==='waterfall')takeaway='The supplied contributions sum to '+fmt(rows.reduce((s,r)=>s+r.value,0))+'. The largest absolute contribution is '+[...rows].sort((a,b)=>Math.abs(b.value)-Math.abs(a.value))[0].label+'.';
 if(c.shape==='links'&&c.id!=='force-network'){
  const tokens=' '+question.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' ';
  const named=[...new Set(rows.map(r=>r.target))].filter(v=>v.length>2&&tokens.includes(' '+v.toLowerCase()+' '));
  if(named.length===1){
   const group=rows.filter(r=>r.target===named[0]).sort((a,b)=>b.value-a.value),sum=group.reduce((s,r)=>s+r.value,0);
   if(group.length&&sum>0)takeaway=group[0].source+' supplied '+fmt(group[0].value)+' of '+fmt(sum)+' incoming units to '+named[0]+' ('+fmt(100*group[0].value/sum)+'%).';
  }
 }
 const range='Across '+n+' rows, '+f+' ranges from '+fmt(lo[f])+' to '+fmt(hi[f])+'.';
 return audience==='Analyst'?range+' '+takeaway:audience==='Presenter'?'Start with '+(ctx(hi)||'the plotted observations')+'. '+takeaway:takeaway;
}
globalThis.Atlas={charts,checks,register,goals,colors,validate,parse,csv,recommend,render,describe};
})();