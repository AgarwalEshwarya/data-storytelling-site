// Narrative routes and arithmetic are shared by the site, embedded reader and CLI.
(()=>{
'use strict';
const num=(n,d=2)=>Number(n.toFixed(d)).toLocaleString('en-US',{maximumFractionDigits:d});
const pct=n=>num(n*100,4)+'%';
const pp=n=>Math.abs(n)<5e-9?'0 pp':(n>0?'+':'')+num(n*100,4)+' pp';
const pool={start:100000,joined:12000,left:11500};
const compound={start:100,rate:.01,steps:52};
const sequence={
 investigation:[0,1,2,3,4,5],
 executive:[5,3,2],
 workshop:[1,2,4,3,5]
};
const styleNames={investigation:'Investigation',executive:'Executive brief',workshop:'Workshop'};
const labels=['The question','Your prediction','The evidence','The explanation','What if?','The decision'];
function direct(brief=''){
 if(Object.hasOwn(sequence,brief))return brief;
 if(/workshop|classroom|students|training|teach|facilitat|exercise/i.test(brief))return 'workshop';
 if(/\b(executives?|board|leadership|brief|ceo|elt|one.page|decision memo)\b/i.test(brief))return 'executive';
 return 'investigation';
}
function build(kind='mix',csv=null,brief='',markSynthetic=false){
 if(csv!=null&&kind!=='mix')throw Error('Only conversion accepts CSV in this edition.');
 const route=direct(brief),order=sequence[route];
 const common={kind,route,order,style:styleNames[route],synthetic:true,isSample:true,labels:[...labels]};
 const scene=(title,body,technique)=>({title,body,technique});
 let s;
 if(kind==='mix'){
  const source=csv??Facts.sample;
  const data=Facts.analyze(source);
  const isSample=JSON.stringify(data)===JSON.stringify(Facts.analyze(Facts.sample));
  const isSynthetic=Boolean(isSample||markSynthetic);
  const {periods,segments,rates,mix,within,delta}=data;
  const [a,b]=segments;
  const names=segments.map(g=>isSample&&g.name==='SelfServe'?'Self-serve':g.name);
  const dates=isSample?['January','February']:periods;
  const n=BigInt;
  const v=i=>n(a.visitors[i])+n(b.visitors[i]), k=i=>n(a.conversions[i])+n(b.conversions[i]);
  const D=k(1)*v(0)-k(0)*v(1);
  const P=n(a.visitors[1])*v(0)-n(a.visitors[0])*v(1);
  const M=P*(n(a.conversions[0])*n(b.visitors[0])-n(b.conversions[0])*n(a.visitors[0]));
  const W=D*n(a.visitors[0])*n(b.visitors[0])-M;
  const ensure=(exact,val)=>{if(exact!==0n&&Math.abs(val)<1e-6)throw Error('A change or rate is too small for this display. Review at higher precision.')};
  ensure(D,delta);ensure(P,a.shares[1]-a.shares[0]);ensure(M,mix);ensure(W,within);
  for(const g of segments){
   ensure(n(g.conversions[1])*n(g.visitors[0])-n(g.conversions[0])*n(g.visitors[1]),g.rates[1]-g.rates[0]);
   for(const i of [0,1]){
    ensure(n(g.visitors[i]),g.shares[i]);ensure(n(g.conversions[i]),g.rates[i]);
    ensure(n(g.visitors[i]-g.conversions[i]),1-g.rates[i]);
   }
  }
  const sign=n=>Math.abs(n)<1e-12?0:Math.sign(n);
  if([delta,mix,within,...rates,...segments.flatMap(g=>[...g.shares,...g.rates,g.rates[1]-g.rates[0]])].some(v=>sign(v)&&Math.abs(v)<1e-6))throw Error('A change or rate is too small for this display. Review at higher precision.');
  const changed=segments.map(g=>!!sign(g.rates[1]-g.rates[0]));
  const correct=changed[0]?changed[1]?2:0:changed[1]?1:3;
  const direction=sign(delta)===0?'held steady':delta>0?'rose':'fell';
  const steady=correct===3;
  const bridge='Visitor mix contributed '+pp(mix)+'. Within-group rates contributed '+pp(within)+'.';
  const shift=names[0]+' accounted for '+pct(a.shares[0])+' of visitors in '+dates[0]+' and '+pct(a.shares[1])+' in '+dates[1]+'.';
  const counts=[0,1].map(i=>segments.reduce((n,g)=>n+g.conversions[i],0));
  const totals=[0,1].map(i=>segments.reduce((n,g)=>n+g.visitors[i],0));
  const text='Conversion '+direction+' ('+pct(rates[0])+' → '+pct(rates[1])+').';
  const stats=segments.map((g,i)=>({
   name:names[i],from:g.rates[0],to:g.rates[1],diff:g.rates[1]-g.rates[0],rSign:sign(g.rates[1]-g.rates[0]),
   shareFrom:g.shares[0],shareTo:g.shares[1],shareDiff:g.shares[1]-g.shares[0]
  }));
  const changedStats=stats.filter(g=>g.rSign!==0);
  const rising=stats.filter(g=>g.rSign>0);
  const falling=stats.filter(g=>g.rSign<0);
  const shareChanged=sign(stats[0].shareDiff)!==0;
  const shareUp=shareChanged?(stats[0].shareDiff>0?stats[0]:stats[1]):null;
  const shareDown=shareChanged?(stats[0].shareDiff>0?stats[1]:stats[0]):null;
  const fmtRate=g=>g.rSign?g.name+' ('+pct(g.from)+' → '+pct(g.to)+')':g.name+' (held at '+pct(g.from)+')';
  const fmtList=list=>list.map(fmtRate).join(' and ');
  const nameList=list=>list.map(g=>g.name).join(' and ');
  const movedShare=shareUp?shareUp.name+'’s share rose from '+pct(shareUp.shareFrom)+' to '+pct(shareUp.shareTo)+' while '+shareDown.name+'’s fell from '+pct(shareDown.shareFrom)+' to '+pct(shareDown.shareTo):'';
  const dSign=sign(delta),mSign=sign(mix),wSign=sign(within);
  let verdict,consequence,driver='';
  if(isSample){
   verdict=!dSign?'The overall rate held steady.':steady?'The mix explains the entire change.':!mSign?'The change sits within the groups.':!wSign?'The rate changes cancel out.':'Two effects shape the result.';
   consequence=steady&&dSign?'Hold the rollback. Check which channels sent fewer enterprise visitors and test checkout separately.':steady?'Check volumes and acquisition costs before deciding what to change.':'Review the changing segment rates and traffic sources separately before intervening.';
  }else if(!dSign&&!mSign&&!wSign){
   if(steady){
    verdict='No material rate or mix shift.';
    driver=shareUp?shareUp.name+'’s share moved from '+pct(shareUp.shareFrom)+' to '+pct(shareUp.shareTo)+', but both groups converted at '+pct(stats[0].from)+'.':'Both segment rates and visitor shares held steady between '+dates[0]+' and '+dates[1]+'.';
    consequence='Hold changes based on these rates alone. Check whether visitor volume, acquisition cost, or sample size warrant closer monitoring, and revisit if either segment rate moves or mix shifts between groups with different rates.';
   }else{
    verdict='Overall rate held steady as segment rates offset.';
    driver='Opposite moves in '+fmtList(rising)+' and '+fmtList(falling)+' offset at '+dates[1]+' weights.';
    consequence='Do not treat the flat '+pct(rates[1])+' headline as stability. Inspect '+fmtList(falling)+' separately from '+fmtList(rising)+' and confirm tracking and traffic definitions before changing budget or funnel flow. Revisit if the offsetting segment stops compensating or acquisition costs shift.';
   }
  }else if(!dSign){
   verdict='Headline held steady as opposing effects cancelled.';
   driver='Mix ('+pp(mix)+') offset within-group movement ('+pp(within)+'): '+movedShare+'; '+fmtList(changedStats)+'.';
   consequence=wSign<0
    ?'Do not treat the flat '+pct(rates[1])+' headline as stability. Inspect the drop in '+fmtList(falling)+' and verify tracking, imports, and acquisition comparability before changing budget or funnel flow. Revisit if '+nameList(falling)+' recovers toward '+dates[0]+' rates or mix stops offsetting the decline.'
    :'Do not treat the flat '+pct(rates[1])+' headline as stability. Check why share shifted away from '+shareDown.name+' ('+pct(shareDown.shareFrom)+' → '+pct(shareDown.shareTo)+') alongside the gain in '+fmtList(rising)+' before reallocating budget. Revisit if the gains in '+nameList(rising)+' fade or the mix drag widens.';
  }else if(steady){
   verdict=dSign>0?'Mix shift accounts for the entire rise.':'Mix shift accounts for the entire fall.';
   driver=shareUp.name+'’s share rose from '+pct(shareUp.shareFrom)+' to '+pct(shareUp.shareTo)+' while both segment rates held steady ('+stats[0].name+' '+pct(stats[0].from)+'; '+stats[1].name+' '+pct(stats[1].from)+').';
   consequence=dSign>0
    ?'Hold funnel or product changes on this rate alone—no group’s own conversion rate improved. Check why '+shareUp.name+'’s share of visitors rose from '+pct(shareUp.shareFrom)+' to '+pct(shareUp.shareTo)+' and verify acquisition cost and tracking comparability before scaling spend. Reassess this hold only after confirming within-group rate gains at comparable tracking; acceptable unit cost per conversion alone warrants reassessment, not automatic expansion.'
    :'Hold funnel or product rollbacks on this headline alone—neither segment converted worse. Check why '+shareDown.name+'’s share of visitors fell from '+pct(shareDown.shareFrom)+' to '+pct(shareDown.shareTo)+' and verify traffic sources and tracking comparability before intervening. Revisit if a segment’s own conversion rate falls or acquisition cost worsens at comparable tracking.';
  }else if(!wSign){
   verdict='The rate changes cancel out.';
   driver='Mix contributed '+pp(mix)+' ('+shareUp.name+' '+pct(shareUp.shareFrom)+' → '+pct(shareUp.shareTo)+'), while opposite segment moves ('+fmtList(rising)+' vs '+fmtList(falling)+') summed to 0 pp at '+dates[1]+' weights.';
   consequence='Do not credit the headline '+direction+' solely to audience mix or funnel changes. Inspect '+fmtList(falling)+' separately from '+fmtList(rising)+' and check tracking, imports, and cost comparability before reallocating budget. Revisit if either segment rate breaks the offset or share shifts back.';
  }else if(!mSign){
   verdict=dSign>0?'Within-group rate gains drove the rise.':'Within-group rate drops drove the fall.';
   driver=shareChanged?'Mix contributed 0 pp (equal '+dates[0]+' rates at '+pct(stats[0].from)+', though '+movedShare+'); movement sat inside '+fmtList(changedStats)+'.':'Group shares held flat (mix 0 pp); movement sat inside '+fmtList(changedStats)+'.';
   consequence=dSign>0
    ?'Audit '+fmtList(rising)+' for tracking or import errors, definition changes, and product or channel updates before scaling spend—these counts cannot establish incrementality or cost per conversion. Pause or reverse scaling if corrected data removes the gain in '+nameList(rising)+' or unit acquisition cost worsens.'
    :'Audit '+fmtList(falling)+' first for tracking or import errors, definition changes, and traffic-quality shifts before changing budget or rolling back broadly. Reassess a pause only after confirming clean data and rate recovery in '+nameList(falling)+'; acceptable unit cost per conversion alone warrants reassessment, not automatic expansion.';
  }else if(mSign===wSign){
   const absMix=Math.abs(mix),absWithin=Math.abs(within);
   const leader=absMix>absWithin+1e-12?'Visitor mix led the '+(dSign>0?'rise':'fall'):absWithin>absMix+1e-12?'Within-group rates led the '+(dSign>0?'rise':'fall'):'Mix and within-group rates contributed equally';
   verdict=dSign>0?'Mix and segment rates both lifted conversion.':'Mix and segment rates both pulled conversion down.';
   driver=leader+' (mix '+pp(mix)+', within '+pp(within)+'): '+movedShare+'; '+fmtList(changedStats)+'.';
   consequence=dSign>0
    ?'Do not expand spend on headline growth alone—counts cannot establish incrementality or cost per conversion. Verify tracking, imports, and unit costs for '+fmtList(rising)+' alongside why '+shareUp.name+'’s share of visitors rose from '+pct(shareUp.shareFrom)+' to '+pct(shareUp.shareTo)+'. Lift a cautious hold only with clean tracking and verified acquisition economics; reassess if '+nameList(rising)+' drops or mix shifts back.'
    :'Pause broad rollbacks or budget expansion until you verify tracking, imports, and traffic quality inside '+fmtList(falling)+' and check why '+shareDown.name+'’s share of visitors fell from '+pct(shareDown.shareFrom)+' to '+pct(shareDown.shareTo)+'. Reassess once clean data confirms recovery in '+nameList(falling)+'; lower cost per conversion alone warrants reassessment, not automatic expansion.';
  }else if(mSign>0&&dSign<0){
   verdict='Within-group drop overrode the mix tailwind.';
   driver='Mix contributed '+pp(mix)+' ('+shareUp.name+' '+pct(shareUp.shareFrom)+' → '+pct(shareUp.shareTo)+'), while within-group changes contributed '+pp(within)+' ('+falling.map(g=>g.name+' '+pct(g.from)+' → '+pct(g.to)).join(' and ')+(rising.length?'; partly offset by '+rising.map(g=>g.name+' '+pct(g.from)+' → '+pct(g.to)).join(' and '):'')+'), pulling conversion down to '+pct(rates[1])+'.';
   consequence='Do not expand or scale '+nameList(falling)+' on headline share or prior-period rates: its own conversion rate fell ('+falling.map(g=>g.name+' '+pct(g.from)+' → '+pct(g.to)).join(' and ')+'), overriding the '+pp(mix)+' mix tailwind. Verify data and import accuracy, traffic quality, and acquisition cost before reallocating budget. Reassess only after clean tracking confirms rate recovery toward '+dates[0]+' baselines; lower cost per conversion alone warrants reassessment, not automatic expansion.';
  }else if(mSign<0&&dSign>0){
   verdict='Within-group gains overrode the mix drag.';
   driver='Within-group gains contributed '+pp(within)+' ('+rising.map(g=>g.name+' '+pct(g.from)+' → '+pct(g.to)).join(' and ')+'), overriding the '+pp(mix)+' mix drag ('+shareDown.name+' '+pct(shareDown.shareFrom)+' → '+pct(shareDown.shareTo)+').';
   consequence='Do not assume the audience shift is harmless because the headline rose to '+pct(rates[1])+'. Audit both '+fmtList(rising)+' (tracking, imports, comparability) and why '+shareDown.name+'’s share of visitors fell from '+pct(shareDown.shareFrom)+' to '+pct(shareDown.shareTo)+' before scaling spend. Reverse any expansion if corrected data removes the gain in '+nameList(rising)+' or mix drag widens faster than segment rates improve.';
  }else if(mSign>0&&dSign>0){
   verdict='Mix tailwind masked a within-group drop.';
   driver='Mix contributed '+pp(mix)+' ('+shareUp.name+' '+pct(shareUp.shareFrom)+' → '+pct(shareUp.shareTo)+'), overriding the '+pp(within)+' within-group drop ('+falling.map(g=>g.name+' '+pct(g.from)+' → '+pct(g.to)).join(' and ')+').';
   consequence='Do not scale on the '+pct(rates[1])+' headline rise—within-group performance weakened in '+fmtList(falling)+' and was only masked by visitor mix. Verify data and import accuracy, traffic quality, and acquisition cost for both groups before expanding budget. Revisit if clean tracking confirms '+nameList(falling)+' recovers toward '+dates[0]+' rates or the mix tailwind fades.';
  }else{
   verdict='Mix drag overrode within-group gains.';
   driver='Mix contributed '+pp(mix)+' ('+shareDown.name+' '+pct(shareDown.shareFrom)+' → '+pct(shareDown.shareTo)+'), overriding the '+pp(within)+' within-group gain ('+rising.map(g=>g.name+' '+pct(g.from)+' → '+pct(g.to)).join(' and ')+').';
   consequence='Hold broad funnel rollbacks—'+fmtList(rising)+' improved, and the '+pct(rates[1])+' headline fell because share shifted away from '+shareDown.name+' ('+pct(shareDown.shareFrom)+' → '+pct(shareDown.shareTo)+'). Check why traffic mix shifted and verify tracking comparability before changing budget or product flow. Revisit if the mix drag reverses or '+nameList(rising)+' loses its gain.';
  }
  const statement=isSample?text+' '+bridge:text+' '+bridge+' '+driver;
  const boundary='These counts cannot establish why behaviour or traffic changed.';
  const rows=dates.flatMap((d,i)=>segments.map((g,j)=>[d,names[j],num(g.visitors[i]),num(g.conversions[i]),pct(g.rates[i])]));
  s={data,source,synthetic:isSynthetic,isSample,names,dates,totals,counts,title:isSample?'The missing 300':'Inside the conversion rate',
   hook:isSample?'Where did 300 conversions go?':text,
   scenes:[
    scene(isSample?'Should you roll back checkout?':text,isSample?'At 9 a.m. the team votes on rolling back a new checkout. January brought 5,600 orders. February brought 5,300. Each month drew 100,000 visitors. Would you stop the release?':dates[0]+' had '+num(counts[0])+' conversions from '+num(totals[0])+' visitors. '+dates[1]+' had '+num(counts[1])+' from '+num(totals[1])+'. Can the audience mix explain the rate?','reveal'),
    scene('Whose conversion rate changed?',text+' Before looking at the breakdown, pick the group whose own rate you think changed.','predict'),
    scene(steady?'Both rates held steady.':'Look inside each group.',segments.map((g,j)=>names[j]+' converted at '+pct(g.rates[0])+' in '+dates[0]+' and '+pct(g.rates[1])+' in '+dates[1]+'.').join(' '),'population'),
    scene(steady&&sign(delta)?'The audience changed.':'Weights matter too.',shift+' '+(isSample?'For every 1,000 visitors, enterprise generated 80 conversions and self-serve generated 50. Multiply that gap of 30 by ten groups of 1,000. There are the missing 300.':bridge),steady?'freeze':'contrast'),
    scene(isSample?'Win back 300 orders.':'Change the audience.', isSample?'Keep February’s rates. Find the smallest whole percentage of enterprise traffic that brings 100,000 visits back to 5,600 orders.':'Hold both '+dates[1]+' rates fixed. Adjust the share of '+names[0]+' visitors. The remaining share goes to '+names[1]+'.','slider'),
    scene(verdict,bridge+' '+(driver?driver+' ':'')+consequence,'verdict')],
   choices:[names[0]+' only',names[1]+' only','Both groups','Neither group'],correct,
   statement,action:consequence,boundary,
   header:['Period','Segment','Visitors','Converted','Rate'],rows,
   method:'Divide conversions by visitors in each period. Weight changes in visitor share by first-period rates. Weight changes in rates by second-period shares. Their sum is the overall change in percentage points (pp). Figures are rounded for display. Each figure shows 1% of the period’s audience, rounded to whole figures. The figures do not track individuals.',
   control:{label:names[0]+' share',min:0,max:100,step:isSample?1:'any',initial:a.shares[1]*100,other:a.shares[0]*100,button:'Use first mix'}};
 }else if(kind==='pool'){
  const {end,delta}=Mechanisms.pool(pool);
  const statement='12,000 joined and 11,500 left. The subscriber base grew by '+num(delta)+' to '+num(end)+'.';
  const action='Check when subscribers left and which plans they were on before buying another campaign.';
  s={title:'The leaking bucket',params:pool,statement,action,boundary:'The totals reveal no reason for leaving. The tank illustrates a balance, with no assumed capacity limit.',
   scenes:[
    scene('Does the new show get a second season?','A podcast studio needs 103,000 paid subscribers at month end to renew its show. It opened with 100,000. A campaign brought in 12,000. Would you book the studio?','reveal'),
    scene('Can you tell where the month ended?','We started with 100,000 subscribers and 12,000 joined. Choose what those two figures establish.','predict'),
    scene('The renewal list arrives.','11,500 subscribers left during the same month. Each departure offsets one arrival in the closing balance.','reservoir'),
    scene('The show is 2,500 subscribers short.',statement+' That is 0.5% net growth.','contrast'),
    scene('Save the season.','Hold arrivals at 12,000. How many departures could the studio absorb and still finish with 103,000 subscribers?','slider'),
    scene('Wait before booking.',statement+' '+action,'verdict')],
   choices:['112,000 subscribers','100,500 subscribers','We need departures'],correct:2,
   header:['Movement','Subscribers'],rows:[['Opening balance',num(pool.start)],['Joined',num(pool.joined)],['Left',num(pool.left)],['Closing balance',num(end)]],
   method:'Opening balance plus additions minus departures equals closing balance. Net growth divides the change by the opening balance. Assume consistent definitions and no other adjustments.',
   control:{label:'Monthly departures',min:0,max:20000,step:100,initial:11500,other:12000,button:'Break even'}};
 }else if(kind==='compound'){
  const {end,simple}=Mechanisms.compound(compound);
  const statement='After 52 weeks, a weekly 1% gain takes an index from 100 to '+num(end)+'. Adding one point per week reaches '+num(simple)+'.';
  const action='Ask sales which base they used before reserving equipment. The two rules reach 150 in weeks 41 and 50.';
  s={title:'The power of 1%',params:compound,statement,action,boundary:'This illustration assumes an identical weekly rate. Real growth can reverse or slow. This is not a forecast.',
   scenes:[
    scene('Can the presses keep up?','A publisher can print 50% more copies before it needs a second press. Demand starts at an index of 100. Sales expects 1% weekly growth. Production pencilled in week 50.','reveal'),
    scene('Where will you finish?','Start at 100. Each week adds 1% of the latest index. Which answer is closest after 52 weeks?','predict'),
    scene('Week one looks identical.','Adding one point and growing by 1% both bring the index to 101. The next gain is where the rules part ways.','compound'),
    scene('Each week starts a little higher.',statement+' The orange area represents the extra '+num(end-simple)+' points.','contrast'),
    scene('When do you need the press?','Find the first full week when compounded demand reaches an index of 150. Compare that date with the team’s week 50 estimate.','slider'),
    scene('Plan for a nine-week difference.',statement+' '+action,'verdict')],
   choices:['About 105','Exactly 152','About 168','More than 200'],correct:2,
   header:['Assumption or outcome','Value'],rows:[['Starting index','100'],['Weekly growth','1%'],['Weeks','52'],['One point per week',num(simple)],['Compounded index',num(end)]],
   method:'Compounded index = 100 × 1.01 raised to the number of weeks. The fixed increment comparator is 100 + weeks. Disc area represents index value. Rings are an illustration of accumulated growth.',
   control:{label:'Weeks',min:1,max:104,step:1,initial:52,other:1,button:'First week'}};
 }else throw Error('Choose mix, pool or compound.');
 const out={...common,...s};
 if(out.isSample)out.goal={mix:20,pool:9000,compound:41}[kind];
 const directions={
  mix:['Introduce the conversion count difference inside a circle of 100 visitor shares.','Ask which rates changed before showing the groups.','Arrange the same 100 slots by first-period share. Compare the rates.','Switch to the second period. Slots show rounded shares, never individual transitions.','Reweight visitors with comparison rates fixed.','Show the second period and reconcile the two contributions.'],
  pool:['Show the opening balance and inlet. Keep losses hidden.','Ask if the available terms determine the closing balance.','Reveal the outlet while keeping the starting level visible.','Reconcile opening stock, arrivals and losses with the closing level.','Vary departures and identify the break-even point.','Return to observed example flows before deciding.'],
  compound:['Place the opening index at the centre of the tree.','Invite a prediction before revealing the final area.','Show the matching first increment.','Separate the initial disc, fixed gain and excess growth by area.','Change weeks and compare areas at the same scale.','Return to week 52 and explain the assumption.']
 };
 out.scenes.forEach((scene,i)=>scene.direction=directions[kind][i]);
 if(route==='executive'&&kind==='mix')out.scenes[5].body=textForBrief(out);
 if(route==='executive'){out.labels[5]='Recommendation';out.labels[3]='Rationale';out.labels[2]='Supporting facts'}
 if(route==='workshop'){out.labels[1]='Make a prediction';out.labels[4]='Run an experiment';out.labels[5]='Group discussion'}
 return out;
}
function textForBrief(s){return s.statement+' '+s.action}
function simulate(s,v){
 const c=s.control;
 if(!Number.isFinite(v)||v<c.min||v>c.max)throw Error('Outside scenario range.');
 if(s.kind==='mix')return {result:pct(Facts.scenario(s.data,v/100))+' conversion',input:num(v,4)+'%',params:{share:v/100}};
 if(s.kind==='pool'){
  const params={...s.params,left:v},a=Mechanisms.pool(params);
  return {input:num(v),result:num(a.end)+' subscribers · '+(a.delta>0?'+':'')+num(a.delta)+' net',params};
 }
 const params={...s.params,steps:v},a=Mechanisms.compound(params);
 return {input:num(v),result:num(a.end)+' compounded · '+num(a.simple)+' fixed',params};
}
function feedback(s,v){
 if(s.goal==null)return '';
 const d=v-s.goal;
 if(s.kind==='mix')return num(Math.round(Facts.scenario(s.data,v/100)*s.totals[1]))+' orders. '+(d===0?'Exactly 5,600. The traffic mix alone can close the gap.':d>0?'Target cleared. Try a smaller share.':'Below target. Raise the enterprise share.');
 if(s.kind==='pool')return d===0?'Exactly enough to renew. That takes 2,500 fewer departures.':d>0?num(d)+' subscribers short of renewal.':num(-d)+' above the renewal threshold. Try allowing more departures.';
 return d===0?'First week at capacity. That is nine weeks earlier than planned.':d<0?'Still below 150. Try a later week.':'Over 150. Can you find the first week?';
}
function memo(s,format='brief'){
 const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replace(/([\\|*_\u0060#\[\]!])/g,'\\$1');
 const body=['# '+s.title,'',s.synthetic?'Synthetic example':'Supplied conversion CSV','',safe(s.statement),'','## Recommended action','',safe(s.action),'',s.boundary,''];
 if(format==='storyboard'){
  body.push('## '+s.style,'');
  s.order.forEach((i,j)=>{const a=s.scenes[i];body.push('### '+(j+1)+'. '+safe(a.title),'',safe(a.body),'', 'Visual direction — '+a.direction,'');
   if(i===4&&s.goal!=null)body.push('Target · '+simulate(s,s.goal).input+'. '+feedback(s,s.goal),'');
   if(i===1)body.push('Choices — '+s.choices.map(safe).join(' / ')+'. Discuss after the reveal. Answer — '+safe(s.choices[s.correct])+'.','');
  });
 }
 body.push('## Evidence','',...[s.header,s.header.map(()=> '---'),...s.rows].map(r=>'| '+r.map(safe).join(' | ')),'',s.method,'');
 return body.join('\n');
}
globalThis.Stories={build,direct,sequence,styleNames,simulate,feedback,memo,pct,pp,num};
})();
