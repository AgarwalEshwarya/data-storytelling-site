// A portable projection of the eight core structure IDs. A treatment is a
// reading path through one evidence model. It cannot edit the recommendation.
(()=>{
'use strict';
const catalog={
 investigation:['Investigation','diagnostic_overview_detail','zoom','evidence exceptions life objection call','Start wide, then look for where the pattern breaks.'],
 human:['Human story','evidence_contradiction_synthesis','journey','life evidence exceptions objection call','Start with one experience, then test how far it can travel.'],
 strategy:['Strategic brief','answer_first','verdict','call objection evidence exceptions life','Give a decision maker the recommendation first, then let them challenge it.'],
 challenge:['Challenge','expectation_result_learning','predict','objection exceptions evidence life call','Make a prediction before seeing the result. Compare your reasoning with the evidence.'],
 change:['Before and after','baseline_change_implication','contrast','evidence life exceptions objection call','Establish the baseline before asking what changed for people.'],
 options:['Weigh the options','question_options_tradeoffs','challenge','objection life evidence exceptions call','Compare the proposal with a pause. Identify what each choice puts at risk.'],
 mechanism:['Worked example','mechanism_example_boundaries','equation','exceptions evidence objection life call','Hold the baseline rate fixed. Work through the arithmetic before interpreting the change.'],
 synthesis:['Weigh the evidence','evidence_contradiction_synthesis','evidence','evidence objection life exceptions call','Put the strongest objection next to the result before drawing the sources together.'],
 monitor:['Watchlist','status_risks_next_observation','annotation','exceptions objection life evidence call','Name what remains unresolved and specify the observation that could change the call.']
};
const definitions=Object.entries(catalog).map(([id,[name,structure,technique,order,why]])=>({id,name,structure,technique,order:order.split(' '),why}));
const labels={life:'Experience',objection:'Objection',call:'Decision',evidence:'Evidence',exceptions:'Closer look'};
const choose=(x,allowed)=>{if(!allowed.includes(x))throw Error('Choose '+allowed.join(', ')+'.');return x};
function options(o={}){
 return {style:choose(o.style??'auto',['auto',...Object.keys(catalog)]),
  audience:choose(o.audience??'auto',['auto','executive','analyst','team','public']),
  delivery:choose(o.delivery??'auto',['auto','meeting','readout','workshop','article'])};
}
function unavailable(m,id){
 if(id==='human'&&!m.account)return 'A human opening needs a sourced account and its limits.';
 if(id==='mechanism'&&!m.findings.some(f=>f.volumeCheck&&f.status==='lead'))return 'A worked example needs a supported rate and its denominator.';
 return '';
}
function recommend(m,p){
 if(['hold','context'].includes(m.state))return ['monitor','The decision needs further evidence. Start with the next test.'];
 if(p.delivery==='workshop'||p.audience==='team')return ['challenge','Let participants make a call before the group discusses it.'];
 if(p.audience==='executive'||p.delivery==='meeting'||p.delivery==='readout')return ['strategy','The audience needs the proposed action and its limit up front.'];
 if(p.audience==='analyst')return ['investigation','Inspect the supporting numbers and exceptions before the decision.'];
 if(m.account&&(p.audience==='public'||p.delivery==='article'))return ['human','The account gives readers a concrete way to understand the stakes.'];
 if(m.groups)return ['investigation','Comparable groups let the reader check whether the overall direction holds locally.'];
 if(m.state==='tradeoff')return ['options','The two goals pull in different directions.'];
 if(m.account?.role==='challenge')return ['human','The account raises a question that changes the decision.'];
 if(m.state==='adverse')return ['monitor','Both signals need attention at the next review.'];
 if(/\b(why|volume|base|explain)\b/i.test(m.question)&&!unavailable(m,'mechanism'))return ['mechanism','The question calls for a worked rate comparison.'];
 return m.account?['synthesis','Read the account in the context of both findings.']:['change','The clearest entry point is the comparison between periods.'];
}
function worked(m){
 const eligible=m.findings.filter(f=>f.volumeCheck&&f.status==='lead');
 if(m.id==='flight'){
  const {before,after}=m.groups.rows.find(x=>x.name==='Endeavor').second;
  const expected=before.count*after.base/before.base;
  return {metric:'Endeavor · Mishandled devices',totals:[before,after],expected,observed:after.count,
   text:'At Endeavor’s 2023 rate, the 2024 load of '+Desk.fmt(after.base)+' devices would imply about '+Desk.fmt(expected,1)+' mishandled devices. The airline reported '+after.count+'.'};
 }
 const f=eligible.find(f=>f.favorable===false)||eligible[0];
 return f&&{metric:f.metric,totals:f.totals,...f.volumeCheck};
}
function cover(m,id){
 const [a,b]=m.findings,flight=m.id==='flight',v=m.account;
 const rate=worked(m);
 const titles={
  investigation:[m.question,flight?'Mishandling rates fell for both bags and mobility devices. Look at the 15 carriers separately and the picture changes.':'Follow '+a.metric+' and '+b.metric+' from the overall result to the limits of the comparison.'],
  human:[flight?'The flight John Morris couldn’t take.':m.question,flight?'On July 4, John Morris was due to fly to Sydney. More than a hundred days after his wheelchair was damaged, it was still unsafe to use.':v?.text],
  strategy:[flight?'Keep the review open.':m.question,flight?'Track how long passengers go without a usable chair. Check the carriers that moved against the trend before signing off.':m.decision],
  challenge:[flight?'Fewer incidents. A safer trip?':m.question,flight?'Endeavor went from 75 mishandled wheelchairs and scooters to 70. What would you expect happened to the rate per device?':'Consider the proposal before you see the results. '+m.proposal],
  options:[flight?'Close the review or change the test?':m.question,'Consider what it would take to act on this proposal. '+m.proposal],
  mechanism:[flight?'Why did the rate rise?':m.question,rate?.text],
  change:[flight?'What changed in a year?':m.question,Synthesis.reading(a)],
  synthesis:[m.question,'Read the two measures together. '+m.context],
  monitor:[flight?'What should we check next?':m.question,m.test]
 };
 return titles[id];
}
function normalizeMetadata(raw){
 if(raw==null)return null;
 if(typeof raw!=='object'||Array.isArray(raw))throw Error('Canonical metadata must be an object.');
 const out={};
 if(raw.sourceSha256!=null){
  if(typeof raw.sourceSha256!=='string'||!raw.sourceSha256.trim())throw Error('sourceSha256 must be a non-empty string.');
  out.sourceSha256=raw.sourceSha256;
 }
 if(raw.omittedSceneIds!=null){
  if(!Array.isArray(raw.omittedSceneIds)||raw.omittedSceneIds.some(x=>typeof x!=='string'||!x.trim()))throw Error('omittedSceneIds must be an array of non-empty strings.');
  out.omittedSceneIds=[...raw.omittedSceneIds];
 }
 if(raw.scenes!=null){
  if(typeof raw.scenes!=='object'||Array.isArray(raw.scenes))throw Error('Canonical scene metadata must be an object keyed by scene ID.');
  const scenes=Object.create(null);
  for(const [k,v] of Object.entries(raw.scenes)){
   if(!v||typeof v!=='object'||Array.isArray(v))continue;
   const entry={};
   if(typeof v.alt==='string'&&v.alt.trim())entry.alt=v.alt;
   if(Array.isArray(v.evidenceIds)&&v.evidenceIds.every(x=>typeof x==='string'&&x.trim()))entry.evidenceIds=[...v.evidenceIds];
   if(typeof v.missingEvidenceReason==='string'&&v.missingEvidenceReason.trim())entry.missingEvidenceReason=v.missingEvidenceReason;
   if(Object.keys(entry).length)scenes[k]=entry;
  }
  if(Object.keys(scenes).length)out.scenes=scenes;
 }
 return Object.keys(out).length?out:null;
}
function scenes(m,route,meta=null){
 const v=m.account;
 const content={
  life:[v?'Whose experience changes the question?':'Whose experience is missing?',v?v.text+' — '+v.source+' · '+v.scope:'No account was supplied. Find out who is affected before generalising.',v?.timeline?'Dated repair timeline':v?'Attributed field note':'Evidence gap',v?['account']:[]],
  objection:['What would a skeptic ask?',m.objection+' '+m.reply,'Objection and evidence check',['objection','reply']],
  call:[m.question,m.decision+' '+m.test,'Decision and reconsideration test',['decision','test']],
  evidence:['What did the two measures show?',m.findings.map(Synthesis.reading).join(' ')+' '+m.context,m.findings.map(x=>x.graph.ids[0]).join(' + '),['findings.0','findings.1','context']],
  exceptions:[route.id==='mechanism'?'What if the old rate had held?':'Where does the headline fall short?',m.bridge,m.groups?'Linked group comparison':m.gate?'Decision rule by period':'Scope and limitations',['bridge',...(m.groups?['groups']:[]),...(m.gate?['gate']:[])]]
 };
 return route.order.map((id,i)=>{
  let [title,text,visual,refs]=content[id];
  if(route.id==='mechanism'&&id==='exceptions'){
   text=worked(m).text+' '+text;
   visual='Fixed-rate calculation · '+visual;
   refs=[...refs,'findings.0','findings.1'];
  }
  const previous=route.order[i-1];
  const handoff={life:'Ask what the measures leave out.',objection:'Put the strongest objection to the test.',call:'Decide what to do and when to reconsider.',evidence:'Check both denominators and periods.',exceptions:'Check whether the headline survives closer inspection.'};
  const out={id,label:labels[id],title,text,visual,refs,transition:previous?handoff[id]:'Opening'};
  if(id==='life'&&!v){
   out.evidenceStatus='missing';
   out.missingEvidenceReason='No sourced human account was supplied.';
  }
  const extra=meta?.scenes&&Object.hasOwn(meta.scenes,id)?meta.scenes[id]:null;
  if(extra){
   if(extra.alt)out.alt=extra.alt;
   if(extra.evidenceIds)out.evidenceIds=[...extra.evidenceIds];
   if(extra.missingEvidenceReason&&!out.missingEvidenceReason)out.missingEvidenceReason=extra.missingEvidenceReason;
  }
  return out;
 });
}
function direct(model,request={}){
 const p=options(request),[recommended,reason]=recommend(model,p);
 const id=p.style==='auto'?recommended:p.style;
 const error=unavailable(model,id);
 if(error)throw Error(error);
 const rawMeta=request.metadata??(request.sourceSha256!=null||request.omittedSceneIds!=null?request:null);
 const meta=normalizeMetadata(rawMeta);
 const route=definitions.find(d=>d.id===id);
 const [title,opening]=cover(model,id);
 const intro=model.state==='hold'&&id!=='strategy'?'Decision on hold. '+opening:opening;
 const storyboard={version:1,...p,id,name:route.name,structure:route.structure,technique:route.technique,recommended,
  rationale:p.style==='auto'?reason:route.why,title,intro,scenes:scenes(model,route,meta)};
 if(meta?.sourceSha256)storyboard.sourceSha256=meta.sourceSha256;
 if(meta?.omittedSceneIds)storyboard.omittedSceneIds=[...meta.omittedSceneIds];
 if(meta)storyboard.metadata=meta;
 return {...model,storyboard};
}
const esc=s=>String(s).replace(/[\\\x60*_{}\[\]()<>#|~!+]/g,'\\$&').replace(/^-/,'\\-');
function outline(m){
 const p=m.storyboard;
 const lines=['# '+esc(p.title),m.synthetic?'**Synthetic exercise**':m.id==='flight'?'Published data · hypothetical review':'Supplied evidence',
  esc(p.name+' · '+p.rationale),esc(p.intro),'## Proposal',esc(m.proposal)];
 if(p.omittedSceneIds?.length)lines.push('Omitted scenes · '+p.omittedSceneIds.map(esc).join(', '));
 for(const [i,s] of p.scenes.entries()){
  lines.push('## '+(i+1)+'. '+esc(s.title),esc(s.text),esc(s.transition+' · '+s.visual));
  if(s.missingEvidenceReason)lines.push('Missing evidence — '+esc(s.missingEvidenceReason));
  if(s.alt)lines.push('Alt text — '+esc(s.alt));
  if(s.evidenceIds?.length)lines.push('Evidence IDs — '+s.evidenceIds.map(esc).join(', '));
  if(s.id==='exceptions'&&m.gate)lines.push(esc(m.gate.summary),...m.gate.rows.map(r=>esc(r.description)));
 }
 lines.push('## Sources and limits');
 if(p.sourceSha256)lines.push('Source SHA-256 · '+esc(p.sourceSha256));
 for(const f of m.findings){
  lines.push(esc(f.metric+' · '+f.source),esc(f.caveat));
  for(const [label,url] of f.links)lines.push('['+esc(label)+']('+url+')');
 }
 if(m.account?.url)lines.push('['+esc(m.account.source)+']('+m.account.url+')');
 return lines.join('\n\n')+'\n';
}
// A rule is optional. Evaluate counts exactly at whole basis-point boundaries.
// Passing a rule never releases a hold, a trade-off or an unresolved account.
function gate(m,rule){
 if(rule==null)return m;
 const [a,b]=m.findings;
 if(!Array.isArray(rule)||rule.length!==2||rule.some(x=>!Number.isInteger(x)||x<0||x>10000))throw Error('Supply two whole basis-point targets between 0 and 10,000.');
 if(!a.levels||!b.levels||[a,b].some(f=>f.goal==='observe')||a.periods.some((p,i)=>p!==b.periods[i]))throw Error('The two-period rule needs two rates, matching periods and higher or lower goals.');
 const rows=a.periods.flatMap((period,k)=>[a,b].map((f,j)=>{
  const {count,base}=f.totals[k],higher=f.goal==='higher';
  const scaled=BigInt(base)*BigInt(rule[j]);
  const bound=Number((scaled+(higher?9999n:0n))/10000n);
  const pass=higher?count>=bound:count<=bound;
  const target=(higher?'≥ ':'≤ ')+rule[j]/100+'%';
  const gap=Math.abs(count-bound);
  const result=pass?'Met':'Missed by '+Desk.fmt(gap)+(gap===1?' case':' cases');
  const rounded=Desk.fmt(100*count/base,4);
  const display=!pass&&rounded===String(rule[j]/100)?(higher?'Just below ':'Just above ')+rounded+'%':rounded+'%';
  const description=period+' · '+f.metric+' · '+Desk.fmt(count)+' of '+Desk.fmt(base)+' ('+display+') · '+target+' · '+result;
  return {period,metric:f.metric,target,count,base,bound,pass,display,result,description};
 }));
 const pass=rows.every(x=>x.pass);
 const summary=pass?'Both supplied periods met both targets. Verify that the periods are consecutive and complete before relying on this result.':'Both measures must clear their targets in each supplied period. '+rows.filter(r=>!r.pass).map(r=>r.period+' · '+r.metric+' · '+r.result+'.').join(' ');
 const decision=pass?m.decision+' '+summary:(m.synthetic?'Practice only. ':'')+'Keep the proposal on hold. '+summary+(m.account?.role==='challenge'?' Investigate the reported concern before proceeding.':'');
 return {...m,signalState:m.state,state:pass?m.state:'hold',gate:{rows,pass,summary,targets:rule},decision};
}
function refunds(){
 const input=Synthesis.prepare({
  question:'Should we roll out instant refunds?',relationship:'overlap',proposal:'Offer instant refunds across the business.',
  signals:[{metric:'Resolved in 24 hours',unit:'refund requests',source:'Synthetic operations log · April and May',focus:'rate',goal:'higher',value:100,synthetic:true},
   {metric:'Reopened within 7 days',unit:'refund requests',source:'Synthetic follow-up log · April and May',focus:'rate',goal:'lower',value:100,synthetic:true}],
  objection:'The team handled 20% more requests. Could volume explain the rise in reopenings?',
  account:{source:'Synthetic merchant interview · May',text:'The refund showed as resolved while the customer was still waiting for the bank credit.',scope:'One illustrative account. Check bank-credit timestamps before equating status with receipt.',role:'challenge'},
  test:'Require two consecutive complete months with at least 90% resolved in 24 hours and at most 4% reopened. Wait for all seven-day follow-ups. The pilot has no control group.'
 },['period,count,base\nApril,800,1000\nMay,1104,1200','period,count,base\nApril,40,1000\nMay,72,1200']);
 return {...input,targets:[9000,400]};
}
function build(input,prefs){
 const data=input.id==='refunds'?refunds():input;
 let m=gate(Synthesis.build(data),data.targets);
 if(input.id==='refunds'){
  m={...m,id:'refunds',decision:'Keep instant refunds in pilot. Audit the time to bank credit and wait for two qualifying months.',
   argument:'May cleared the speed target with 92% of requests resolved in a day. But 6% reopened, 24 cases above the limit. A status change can come before the money arrives. The pilot cannot tell us what would have happened without it.',
   reply:'At April’s 4% rate, 1,200 requests imply 48 reopenings. May had 72. Higher volume accounts for 8 of the 32 additional cases at the old rate. The remaining 24 reflect the rate change. There is no control group to identify a cause.'};
 }
 return direct(m,prefs??input.direction);
}
globalThis.Direction={worked,definitions,options,unavailable,direct,build,outline,gate,refunds};
})();
