// A shared evidence model for the reader, standalone output and decision notes.
(()=>{
'use strict';
const sources={
 mary:{
  name:'St. Mary’s College of Maryland',
  csv:'cohort,age,base,count\nFall 2019,4,320,178\nFall 2019,5,320,203\nFall 2019,6,320,209\nFall 2021,4,381,241\nFall 2021,5,381,\nFall 2021,6,381,\n',
  method:'Full-time, first-time, first-year students. All Students rows, page 4. Counts are cumulative through summer 2025. The 2021 entrants had only four years of follow-up. The missing windows say nothing about eventual completion.',
  links:[['St. Mary’s · Retention and graduation by cohort, p. 4','https://www.smcm.edu/app/uploads/sites/60/2026/02/Retention-and-Graduation-Table-by-Cohort-Year-2-19-26.pdf#page=4']]
 },
 mit:{
  name:'Massachusetts Institute of Technology',
  csv:'cohort,age,base,count\nFall 2018,4,1113,921\nFall 2018,5,1113,1054\nFall 2018,6,1113,1073\nFall 2019,4,1101,946\nFall 2019,5,1101,1045\nFall 2019,6,1101,1054\n',
  method:'First-time, full-time bachelor’s entrants. Section B, total column. Use adjusted cohorts from C. Cumulative graduates are D, D + E, then D + E + F. Each window ends on 31 August. The final follow-ups end in 2024 and 2025 respectively.',
  links:[['MIT · 2018 entrants','https://ir.mit.edu/projects/2024-25-common-data-set/'],['MIT · 2019 entrants','https://ir.mit.edu/projects/2025-26-common-data-set/']]
 }
};
const sample='cohort,age,base,count\nJanuary,0,100,100\nJanuary,1,100,60\nJanuary,2,100,40\nFebruary,0,100,100\nFebruary,1,100,65\nFebruary,2,100,\n';
const theatre='cohort,age,base,count\nMarch,1,125,95\nMarch,2,125,84\nApril,1,160,129\nApril,2,160,\n';
const pct=r=>100*r.count/r.base;
const pretty=n=>Math.abs(n)>0&&Math.abs(n)<.005?'<0.005':Math.abs(n).toFixed(2);
const rate=r=>r?.count==null?'Unknown':pct(r)>=99.995&&r.count!==r.base?'<100%':pretty(pct(r))+'%';
const gap=n=>n!==0&&Math.abs(n)<.005?(n<0?'Down':'Up')+' <0.005 pp':(n>0?'+':n<0?'−':'')+pretty(n)+' pp';
function title(value){
 if(typeof value!=='string'||!value.trim()||value.length>60||/[\p{C}\p{Zl}\p{Zp}]/u.test(value))throw Error('Give the measure a short plain-text name.');
 return value.trim();
}
// The requested window stays primary. Report contradictory evidence without
// scanning for the largest effect or making an unsupported causal inference.
function sensitivity(a,p,unit,threshold,mismatch,naive){
 if(!p)return '';
 if(p.age===0)return 'This is the entry baseline. It cannot establish what happens after entry.';
 const time=age=>unit.toLowerCase()+' '+age;
 const opposite=a.ranked.find(other=>other.age>0&&other.delta*p.delta<0);
 if(opposite){
  const small=Math.abs(p.delta)<threshold||Math.abs(opposite.delta)<threshold;
  return 'The direction reverses. At '+time(p.age)+' the gap is '+gap(p.delta)+'. At '+time(opposite.age)+' it is '+gap(opposite.delta)+'. '+(small?'At least one gap falls below your threshold. ':'')+'Choose the deadline that matters for the decision.';
 }
 if(mismatch&&naive*p.delta<0)return 'The apparent direction reverses when both groups get the same time. The unmatched gap is '+gap(naive)+'. At '+time(p.age)+' the gap is '+gap(p.delta)+'.';
 if(mismatch&&!p.delta&&naive!==0)return 'The apparent gap disappears when both groups are compared at '+time(p.age)+'.';
 if(mismatch)return 'Using the latest readings gives '+gap(naive)+' across unequal windows. Compare both groups at '+time(p.age)+' for a gap of '+gap(p.delta)+'.';
 return '';
}
// A missing outcome can have a known decision boundary. Never put a scenario in rows.
function targetFor(rows,names,at,threshold,window){
 if(!at||!threshold)return null;
 const r=names.map(name=>rows.find(row=>row.cohort===name&&row.age===at));
 if(r[0]?.count==null||r[1]?.count!=null)return null;
 const base=rows.find(row=>row.cohort===names[1]).base,needed=Match.minimumAbove(r[0],base,threshold);
 const goal='If the goal is for '+names[1]+' to exceed '+names[0]+' by at least '+threshold+' pp at '+window+', ';
 const text=goal+(needed===null?'even '+base+' out of '+base+' would fall short.':'the minimum is '+needed+' of '+base+'. '+(needed-1)+' would fall short.')+' The actual count remains unknown.';
 return {needed,base,text};
}
function model(config){
 const {id}=config,stage=id==='theatre';
 const {age=stage?2:null,threshold=stage?3:0}=config;
 const publicData=Object.hasOwn(sources,id);
 if(!publicData&&!stage&&id!=='custom'&&id!=='sample')throw Error('Unknown example.');
 if(id!=='custom'&&config.csv!=null)throw Error('Only a custom story can take your data.');
 const source=publicData?sources[id]:{name:stage?'Community theatre · synthetic data':id==='sample'?'Practice · synthetic data':'Your CSV',links:[],method:'Each count is divided by the fixed starting size of its own group. Check that both groups use the same outcome definition, eligibility rules and time unit. A blank or absent count means unknown.'};
 const metric=publicData?'Graduated':stage||id==='sample'?'Retained':title(config.metric??'Outcome');
 const unit=publicData?'Year':stage||id==='sample'?'Month':(config.unit??'Period');
 if(!['Day','Week','Month','Quarter','Year','Period'].includes(unit))throw Error('Choose a supported unit.');
 const csv=publicData?source.csv:stage?theatre:id==='sample'?sample:config.csv;
 const rows=Match.parse(csv),a=Match.analyze(rows,{age,threshold});
 const {names,selected:p,status,latest}=a;
 const at=age??p?.age??null;
 const window=at==null?'a common follow-up':unit.toLowerCase()+' '+at;
 const left=latest[0],right=latest[1];
 const mismatch=!!(left&&right&&left.age!==right.age);
 const naive=mismatch?Number(100n*(BigInt(right.count)*BigInt(left.base)-BigInt(left.count)*BigInt(right.base)))/Number(BigInt(left.base)*BigInt(right.base)):null;
 const check=sensitivity(a,p,unit,threshold,mismatch,naive);
 const opening=mismatch?'Comparing the last two readings gives '+gap(naive)+'. The latest measurements differ by '+Math.abs(right.age-left.age)+' '+unit.toLowerCase()+(Math.abs(right.age-left.age)===1?'':'s')+' of follow-up.':left&&right?'Both groups have observations at '+unit.toLowerCase()+' '+left.age+'. The answer can still depend on the window you choose.':'One group has no observed outcome. Keep that gap visible.';
 const lead={
  missing:at===null?(a.pairs.some(p=>p.age===0)?'Only the baseline is shared. Choose age zero to inspect it.':'There is no shared follow-up after entry.'):'There is no matched result for '+window+'.',
  tie:'The rates match at '+window+'.',
  small:'The difference at '+window+' falls below your threshold.',
  up:names[1]+' has the higher rate at '+window+'.',
  down:names[1]+' has the lower rate at '+window+'.'
 }[status];
 const observation=p?names[0]+' · '+rate(p.left)+' ('+p.left.count+'/'+p.left.base+'). '+names[1]+' · '+rate(p.right)+' ('+p.right.count+'/'+p.right.base+'). Difference '+gap(p.delta)+'.':'Both groups need an observed count at the same follow-up. Missing counts stay unknown.';
 const limit='This comparison is descriptive. The threshold is a decision rule and does not test statistical significance.';
 const actions={
  missing:'Withhold the comparison. Obtain the missing observation or explicitly choose a different window.',
  tie:'Report the tie. Look for other evidence before recommending a change.',
  small:'Report both rates and keep monitoring. This result alone does not meet your action threshold.',
  up:'Check how the groups differ before attributing the gap to a programme or policy.',
  down:'Investigate group composition and reporting coverage before proposing a remedy.'
 };
 let action=actions[status];
 if(stage)action='Hold expansion. The board requires April’s second-month retention to beat March’s by at least 3 percentage points. April’s second month is still open.'+(threshold!==3||at!==2?' This alternative test does not change the board rule.':'');
 if(id==='mary'&&at===4)action+=' Keep six-year graduation off the scorecard for the newer class until that window closes in summer 2027.';
 if(at===0&&p)action='Use this as a starting reference. Compare at a shared later observation before drawing conclusions about progress.';
 return {...a,id,age:at,threshold,target:targetFor(rows,names,at,threshold,window),source,metric,unit,csv,rows,publicData,mismatch,naive,opening,check,lead,observation,limit,action};
}
function graph(m){
 if(!m.selected)return null;
 const p=m.selected;
 const rows=[p.left,p.right].map((r,i)=>({label:(i?'B · ':'A · ')+[...r.cohort].slice(0,20).join(''),value:pct(r)}));
 const tips=rows.map(({label},i)=>{const r=i?p.right:p.left;return [label,r.cohort+' · '+rate(r)+' ('+r.count+'/'+r.base+')']});
 return {ids:['bar','dot-plot'],title:m.metric+' · '+m.unit+' '+p.age,unit:'% of each starting group · '+m.names.map((n,i)=>(i?'B':'A')+' = '+n).join(' · '),
 rows,tips,
 why:'Bars show the rates from zero. Dots zoom in on their separation. Check the scale before judging the size of a gap. The underlying counts and unrounded rates drive the comparison.'};
}
const escape=s=>String(s).replace(/[\\`*_{}\[\]()<>#+|~]/g,'\\$&');
function memo(m,prediction=''){
 const lines=['# '+escape(m.metric)+' · '+escape(m.source.name),escape(m.lead),escape(m.observation),...(m.check?[escape(m.check)]:[]),'## What to do',escape(m.action),'## How the comparison was chosen',escape(m.opening),
 'The second group is compared with the first. Threshold = '+m.threshold+' percentage point'+(m.threshold===1?'':'s')+'. Rates and differences are rounded separately.'];
 if(m.target)lines.push('## Conditional target',escape(m.target.text));
 if(prediction)lines.push('Initial call · '+escape(prediction));
 lines.push(escape(m.source.method),m.limit);
 const out=[...lines,'## Evidence','| Group | '+m.unit+' | Base | Count | Rate |\n|---|---:|---:|---:|---:|\n'+m.rows.map(r=>'| '+escape(r.cohort)+' | '+r.age+' | '+r.base+' | '+(r.count??'Unknown')+' | '+rate(r)+' |').join('\n')];
 for(const [name,url] of m.source.links)out.push('['+name+']('+url+')');
 return out.join('\n\n')+'\n';
}
globalThis.Cohorts={sources,sample,model,rate,gap,graph,memo};
})();
