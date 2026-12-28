// Combine two editorial findings without summing or scoring unlike measures.
(()=>{
'use strict';
const {fmt}=Desk;
function check(ok,msg){if(!ok)throw Error(msg)}
function label(x,key,max=360){
 check(typeof x==='string'&&x.trim()&&x.length<=max&&!/[<>\p{C}\p{Zl}\p{Zp}]/u.test(x),'Use plain text for '+key+' (1–'+max+' characters).');
 return x.trim();
}
function choice(x,list){check(list.includes(x),'Choose '+list.join(', ')+'.');return x}
const relationships={
 overlap:'The populations overlap. Keep the denominators separate and never add the counts.',
 distinct:'The author identifies distinct populations. Evidence from one may not transfer to the other.',
 unknown:'Overlap has not been checked. Verify coverage and eligibility before combining conclusions.'
};
const roles={
 challenge:'Resolve this concern before acting. Check similar cases and look for evidence that would contradict it.',
 context:'Use this account to identify an outcome the measures may miss. Check how often it occurs.',
 support:'This account illustrates the proposed interpretation. Seek contrary cases before generalising.'
};
function prepare(brief,csvs){
 check(brief&&Array.isArray(brief.signals)&&brief.signals.length===2&&csvs.length===2,'Provide exactly two signals.');
 const signals=brief.signals.map((s,i)=>{
  try{
   check(s&&[s.synthetic,s.ordered].every(x=>x===undefined||typeof x==='boolean'),'Use boolean values for synthetic and ordered.');
   const source=label(s.source,'source',140),metric=label(s.metric,'metric',50),unit=label(s.unit,'unit',50);
   const config=Desk.fromCSV(csvs[i],{...s,source,metric,unit});
   const minimum=s.minimum??0;
   check(Number.isFinite(minimum)&&minimum>=0&&minimum<=1e12,'Check your minimum change.');
   return {config:{...config,focus:s.focus??'auto',minimum,value:s.value},goal:choice(s.goal??'observe',['lower','higher','observe'])};
  }catch(e){throw Error('Evidence '+(i+1)+' · '+e.message)}
 });
 const v=brief.account;
 const account=v==null?null:{text:label(v.text,'account',600),source:label(v.source,'account source'),scope:label(v.scope,'account scope'),role:choice(v.role,Object.keys(roles))};
 return {id:'custom',signals,account,question:label(brief.question,'decision',140),proposal:label(brief.proposal,'proposal'),
  test:label(brief.test,'reconsideration test'),objection:brief.objection==null?null:label(brief.objection,'objection'),
  relationship:choice(brief.relationship??'unknown',Object.keys(relationships))};
}
const flight=()=>({
 id:'flight',question:'Can we close the accessibility review?',relationship:'overlap',
 proposal:'Close the review because both annual mishandling rates fell.',
 objection:'Both rates fell, and Endeavor reported fewer mishandled devices. Why keep the review open?',
 test:'Set a recovery target with wheelchair users before the next review. Reconsider closure if comparable carrier rates improve and follow-up confirms timely access to a usable device, including unresolved cases.',
 signals:[{config:{id:'flight',focus:'rate'},goal:'lower'},
 {config:{id:'custom',rows:Mobility.rows,kind:'segmented',metric:'Mishandled wheelchairs and scooters',unit:'devices loaded',focus:'rate'},goal:'lower'}],
 account:{text:'John Morris wrote that damage to his power wheelchair left it unsafe to use. More than 100 days after the March flight, he had to cancel a trip to Sydney.',
 timeline:[['22 Mar','Morris reports damage after a Boston–Washington flight.'],['03 Jun','The chair comes back with repairs unfinished.'],['04 Jul','He cannot take his planned trip to Sydney.']],
 source:'John Morris · Wheelchair Travel · 4 July 2023',role:'challenge',
 url:'https://wheelchairtravel.org/after-100-days-american-airlines-failed-wheelchair-repair/',
 scope:'Morris described earlier damage too. His account involves American Airlines. It cannot establish how often this occurs or be linked to an individual DOT record.'}
});
function finding({config,goal},i,example){
 const m=Editorial.build(config),c=m.plan.candidates[0];
 let volumeCheck=null;
 if(c.key==='rate'){
  const [a,b]=m.data.groups;
  const expected=a.count*b.base/a.base;
  volumeCheck={expected,observed:b.count,text: m.src.metric+' · At the '+a.label+' rate, '+fmt(b.base)+' '+m.src.unit+' in '+b.label+' would imply '+fmt(expected)+' cases. The recorded count was '+fmt(b.count)+'.'};
 }
 const directional=m.plan.status==='lead'&&goal!=='observe'&&['rate','workload','mean','tail','median'].includes(c.key);
 const favorable=directional?(goal==='lower'?c.change<0:c.change>0):null;
 return {totals:c.key==='rate'?m.data.groups.map(({count,base})=>({count,base})):null,volumeCheck,levels:c.key==='rate'?m.data.groups.map(g=>g.count/g.base*m.value):null,scale:m.value,metric:m.src.metric,unit:m.src.unit,goal,focus:c.key,label:c.label,favorable,change:c.change,changeUnit:c.unit,
  periods:m.data.groups?.map(g=>g.label)??m.src.rows.map(r=>r.period),status:m.plan.status,reason:m.plan.reason,threshold:m.plan.threshold,
  claim:m.claim,proof:m.proof,counter:m.plan.counter,method:m.method,caveat:m.caveat,graph:m.graph,table:m.table,
  source:example?(i?Mobility.note:m.src.note):m.src.note,links:example&&i?[[Mobility.source,Mobility.url]]:m.src.links,
  synthetic:!!config.synthetic,segments:c.key==='rate'?m.data.segments:undefined};
}
function crosscheck(a,b){
 if(!a.segments||!b.segments)return null;
 const second=new Map(b.segments.map(s=>[s.label,s]));
 if(a.segments.length!==second.size||!a.segments.every(s=>second.has(s.label)))return null;
 const rows=a.segments.map(x=>{
  const y=second.get(x.label);
  const missed=(f,z)=>f.goal==='lower'?z.delta>0:f.goal==='higher'&&z.delta<0;
  return {name:x.label,first:x,second:y,opposite:x.delta*y.delta<0,againstGoal:missed(a,x)||missed(b,y)};
 });
 return {rows,againstGoal:rows.filter(r=>r.againstGoal).map(r=>r.name),opposite:rows.filter(r=>r.opposite).map(r=>r.name)};
}
const reading=f=>['timing','peaks','within','mix'].includes(f.focus)?f.metric+' · '+f.claim+' '+f.proof:f.proof;
function build(input){
 const example=input.id==='flight';
 check(example||input.id==='custom','Choose flight or custom.');
 const brief=example?flight():input;
 const {question,signals,relationship,proposal,test,objection,account}=brief;
 const [a,b]=signals.map((s,i)=>finding(s,i,example));
 const canonical=s=>s.config.rows.map(x=>JSON.stringify(x)).sort().join('\n');
 const duplicate=!example&&canonical(signals[0])===canonical(signals[1]);
 const aligned=a.periods.length===b.periods.length&&a.periods.every((p,i)=>p===b.periods[i]);
 const groups=aligned&&!duplicate&&a.synthetic===b.synthetic&&relationship!=='unknown'?crosscheck(a,b):null;
 const unresolved=[a,b].filter(x=>x.status!=='lead');
 const synthetic=a.synthetic||b.synthetic,mixed=a.synthetic!==b.synthetic;
 const context=relationships[relationship]+(example?' The baggage totals already include these devices.':'')+' Treat these as separate views, never as independent votes.';
 const unsupported=/\b(caus\w*|responsible for|led to|made .* happen|prov(?:e[sd]?|ing)|proof|guarantee\w*|significan(?:ce|t|tly)|predict\w*|forecast\w*)\b/i.test(question);
 let state,bridge,reply,decision;
 if(unsupported||unresolved.length){
  state='hold';
  bridge=unsupported?'These comparisons cannot answer the requested causal, statistical or predictive question.':unresolved.map(x=>x.metric+' — '+x.reason).join(' ');
  reply='One clear reading cannot resolve a missing comparison or a tied editorial choice.';
  decision='Keep the decision open. Resolve the evidence gap before acting.';
 }else if(mixed||duplicate||!aligned||relationship==='unknown'||a.favorable===null||b.favorable===null){
  state='context';
  bridge=mixed?'Synthetic and supplied evidence cannot support a shared operational conclusion.':duplicate?'Both readings use identical mapped rows. A second view cannot corroborate the first.':
   !aligned?'The windows or period labels do not line up. Read each result in its own time frame.':
   relationship==='unknown'?relationships.unknown:'At least one finding lacks a directional goal or measures timing or a contribution. It supplies context only.';
  reply='The second finding changes what to check, but cannot confirm the first on these terms.';
  decision='Keep the proposal open. Establish comparable periods, scope and decision measures first.';
 }else if(a.favorable!==b.favorable){
  state='tradeoff';
  const [win,cost]=a.favorable?[a,b]:[b,a];
  bridge=win.metric+' moved in the desired direction while '+cost.metric+' moved against its goal.';
  reply='The improvement in one measure cannot settle the trade-off on its own.';
  decision='Pause the proposal. Agree a limit for '+cost.metric+' and check the affected cases before proceeding.';
 }else if(!a.favorable){
  state='adverse';bridge='Both measures moved against the stated goals.';
  reply='Check changes in eligibility and case mix before attributing either shift to an intervention.';
  decision='Review the deterioration in both measures before committing to the proposal.';
 }else{
  state='aligned';bridge='Both measures moved toward their goals over the same labelled periods.';
  reply='The two readings alone cannot establish what produced these changes or whether they will last.';
  decision='Take the proposal to a limited review. Check the stated condition before expanding it.';
 }
 const split=groups?.opposite.length;
 if(split){
  bridge+=' In '+split+' of '+groups.rows.length+' matched groups the rates moved in opposite directions, including '+groups.opposite[0]+'.';
  }
 if(groups?.againstGoal.length&&a.favorable!==null&&b.favorable!==null){
  bridge+=' At least one rate moved against its goal in '+groups.againstGoal.length+' of '+groups.rows.length+' groups, including '+groups.againstGoal[0]+'.';
  if(state==='aligned'){state='uneven';decision='Check those exceptions before extending the proposal to every group.'}
 }
 if(account?.role==='challenge'){
  if(state==='aligned'){state='challenged';decision='Hold the proposal until the concern in the account has been checked.'}
  else decision+=' Investigate the reported concern separately.';
 }
 let argument=reading(a)+' '+reading(b)+' '+bridge;
 if(!example){
  if(a.levels&&b.levels&&['tradeoff','aligned','challenged','adverse','uneven'].includes(state)){
   const [first,next]=state==='tradeoff'&&!a.favorable?[b,a]:[a,b];
   const range=f=>'from '+fmt(f.levels[0])+' to '+fmt(f.levels[1])+' '+f.changeUnit;
   const shift=f=>f.change>0?'rose':'fell';
   const sentenceCase=t=>/^[A-Z][a-z]/.test(t)?t[0].toLowerCase()+t.slice(1):t;
   const join=state==='tradeoff'?'That improvement came alongside a '+(next.change>0?'rise':'fall')+' in '+sentenceCase(next.metric):
    next.metric+' '+shift(next);
   argument='From '+first.periods[0]+' to '+first.periods[1]+', '+sentenceCase(first.metric)+' '+shift(first)+' '+range(first)+'. '+join+' '+range(next)+'. ';
   argument+=state==='tradeoff'?'The decision depends on what level of '+sentenceCase(next.metric)+' is acceptable.':bridge;
  }
  const checks=[a,b].filter(f=>f.volumeCheck&&f.status==='lead');
  if(checks.length&&(/\b(volume|counts?|orders|base|exposure|traffic|busier|workload)\b/i.test(objection||'')||state==='tradeoff')){
   const relevant=checks.filter(f=>f.favorable===false);
   reply=(relevant.length?relevant:checks).map(f=>f.volumeCheck.text).join(' ')+' '+reply;
  }
  if(objection)reply+=' Check whether this addresses the objection before acting.';
  if(synthetic)decision='Practice only. '+decision;
 }
 if(account&&!example)argument+=' '+(account.role==='challenge'?'A concern to test':account.role==='support'?'An illustration':'One perspective')+' from '+account.source+' — '+account.text+' Scope · '+account.scope;
 if(example){
  const r=groups.rows.find(x=>x.name==='Endeavor'),{before,after}=r.second;
  argument='Across 15 US carriers, both mishandling rates fell. At Endeavor, fewer devices were mishandled, yet the device rate rose because the number loaded fell faster. For John Morris, the question was how long he could be without a working chair. Neither rate measures that.';
  bridge='At '+groups.opposite.length+' carriers the rates moved in opposite directions. Endeavor’s baggage rate fell while its device rate rose. At Allegiant, both rates rose.';
  reply='Endeavor went from '+before.count+' mishandled devices to '+after.count+', but loads fell from '+fmt(before.base)+' to '+fmt(after.base)+'. That raises the rate from '+fmt(before.rate*1000)+' to '+fmt(after.rate*1000)+' per 1,000 devices. The small change warrants a check. A single year cannot establish a trend.';
  decision='Keep the review open. Check the exceptions at Endeavor and Allegiant. Track days without a usable chair across carriers, alongside incident rates.';
 }
 const objectionText=objection||((state==='aligned'||state==='uneven')?'Could the overall result hide people who were worse off?':'Why not decide using '+a.metric+' alone?');
 return {version:1,id:brief.id,question,synthetic,relationship,context,proposal,argument,bridge,state,groups,
  account:account?{...account,check:roles[account.role]}:null,objection:objectionText,reply,decision,test,
  findings:[a,b].map(({segments,...x})=>x)};
}
const escape=s=>String(s).replace(/[\\\x60*_{}\[\]()<>#|~!+]/g,'\\$&').replace(/^-/,'\\-');
function memo(m){
 const out=['# '+escape(m.question),m.synthetic?'**Synthetic evidence included. Practice only.**':m.id==='flight'?'Published evidence · hypothetical review':'Supplied evidence · author’s proposal',
 '## Proposal under review',escape(m.proposal),'## The argument',escape(m.argument),escape(m.context)];
 for(const f of m.findings){
  out.push('## '+escape(f.metric),escape([f.synthetic?'Synthetic':'Evidence',f.status,f.label,'Goal · '+f.goal,f.threshold].filter(Boolean).join(' · ')),
   ...[f.claim,f.proof,f.volumeCheck?.text,f.counter,f.reason,f.method,f.caveat,f.source].filter(Boolean).map(escape),
   ...f.links.map(([t,u])=>'['+escape(t)+']('+u+')'),
   f.table.map((r,i)=>'| '+r.map(escape).join(' | ')+' |'+(i?'':'\n|'+r.map(()=>'---').join('|')+'|')).join('\n'));
 }
 out.push('## Reading the findings together',escape(m.bridge));
 if(m.groups)out.push('Opposite directions · '+(m.groups.opposite.map(escape).join(', ')||'None'),'Against a stated goal · '+(m.groups.againstGoal.map(escape).join(', ')||'None'));
 const v=m.account;
 if(v)out.push('## Account · '+v.role,escape(v.text),...(v.timeline||[]).map(([date,note])=>escape(date+' 2023 · '+note)),v.url?'['+escape(v.source)+']('+v.url+')':escape(v.source),escape(v.scope),escape(v.check));
 else out.push('No qualitative account supplied.');
 out.push('## Objection',escape(m.objection),'## Evidence check',escape(m.reply),'## Recommendation',escape(m.decision),'## When to reconsider',escape(m.test));
 return out.join('\n\n')+'\n';
}
globalThis.Synthesis={prepare,build,memo,reading};
})();
