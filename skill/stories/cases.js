/* Published observations and controlled comparisons. No model or network at playback. */
(()=>{
'use strict';
const sky=[
 ['Sinaloa','Mexico','18:10',34],['Mexico City','Mexico','18:10',22],
 ['Durango','Mexico','18:15',57],['Coahuila','Mexico','18:15',43],
 ['Ontario','Canada','19:15',21],['Quebec','Canada','19:25',27],
 ['New Brunswick','Canada','19:30',40],['Prince Edward Island','Canada','19:35',48],
 ['Nova Scotia','Canada','19:35',27],['Newfoundland and Labrador','Canada','19:40',32]
];
// Only the published regional peaks are available. No values between observations.
const events=[...new Set(sky.map(r=>r[2]))].map(time=>({
 time,places:sky.filter(r=>r[2]===time).map(([place,country,,drop])=>({place,country,drop}))
}));
const sum=(rows,k)=>rows.reduce((n,r)=>n+r[k],0);
const jury=sum(Euro.rows,1),publicPts=sum(Euro.rows,2),total=jury+publicPts;
const base=100*publicPts/total;
const official=Euro.rows.map(([country,j,a])=>[country,j,a,j+a]);
const [winner,second]=official;
const edge=(winner[1]-second[1])/jury,reverse=(second[2]-winner[2])/publicPts;
const crossing=100*edge/(edge+reverse);
const rounded=(n,d=1)=>Number(n.toFixed(d));
const period=(p,series,value)=>({period:String(p),series,value});
const cat=(label,value)=>({label,value});
const graph=(title,unit,rows,ids,why,labels)=>({title,unit,rows,ids,why,labels});
const region=name=>name==='Prince Edward Island'?'P.E.I.':name==='Newfoundland and Labrador'?'N.L.':name;
const dvdRows=DVD.rows,first=dvdRows[0],last=dvdRows.at(-1);
const margin=r=>100*r[2]/r[1];
const table=(header,rows)=>({header,rows});
const cases={
 dvd:{
  name:'Netflix',tag:'Strategy',when:'United States · 2012–18',title:'When would you retire the red envelope?',
  lead:'Imagine it’s January 2019. Netflix has lost two thirds of its paying DVD memberships in six years. You have one decision to take to the board.',
  ask:'Would you stop mailing discs?',choices:['Set a shutdown date','Keep it running','Ask for one more number'],
  replies:['A deadline could free up resources. First, check what those resources still earn.','The segment still contributes. How much would it have to earn to justify another year?','The test is what the business keeps after serving the customers who remain.'],
  chapters:[
   ['The vanishing queue','8.05 million paid DVD memberships at the end of 2012. Just 2.71 million by the end of 2018. Revenue fell even faster. A falling line makes closing the business feel like the obvious move.',
   'Look at what stayed behind. The cost of serving the segment fell faster than revenue.'],
   ['The business got smaller. The margin got bigger.','For every dollar of DVD revenue, Netflix kept about 47 cents in segment contribution in 2012. By 2018 it kept 58 cents. Yet annual contribution dollars still fell every year.',
   'In 2018 the segment contributed $212.5 million before other corporate expenses. That is the figure a shutdown proposal needs to confront.']
  ],
  graphs:[
   graph('What shrank fastest?','Index · 2012 = 100',dvdRows.flatMap(r=>[period(r[0],'Paid memberships',rounded(r[3]*100/first[3],2)),period(r[0],'Revenue',rounded(r[1]*100/first[1],2)),period(r[0],'Contribution',rounded(r[2]*100/first[2],2))]),['multi-line','small-multiples'],'A shared starting point lets you compare how quickly subscriptions and dollars fell. Separate panels make the slope of each series easier to follow.'),
   graph('Where each DVD dollar went','Share of annual segment revenue · %',dvdRows.flatMap(r=>[period(r[0],'Contribution',rounded(margin(r),2)),period(r[0],'Segment costs',rounded(100-margin(r),2))]),['percent-stacked','multi-line'],'The columns hold each year at one dollar. Switch to lines to see when the two shares crossed.')
  ],
  labTitle:'What if the last disc shipped earlier?',labText:'Move the cut-off to the end of any year. The red envelopes show the contribution Netflix recorded after that year, through 2018. How much is in the stack?',
  control:['Last year of service',2012,2018,1,2015],quick:[2012,2015,2018],
  caution:'Historical sum only. This cannot tell us what closing would have saved or how many DVD customers would have moved to streaming.',
  conclusion:'Put a price on staying open.',action:'Ask for the next year’s avoidable costs, customer migration and cost of closing. Compare the incremental value of one more year with the best use of those resources. Falling membership alone cannot settle the decision.',
  after:'Netflix later announced that the final discs would ship on 29 September 2023. It cited the difficulty of maintaining service as the business shrank.',
  takeaway:'US DVD paid memberships fell 66.4% from 2012 to 2018. Contribution margin rose 10.8 percentage points, even as annual contribution fell to $212.5 million.',
  table:table(['Year','Revenue ($000)','Contribution ($000)','Paid (000)','Margin'],dvdRows.map(r=>[...r,margin(r).toFixed(2)+'%'])),
  method:DVD.units+' Contribution equals revenue less segment cost of revenues and any segment marketing. Margin divides that amount by segment revenue. Index values divide each series by its own 2012 value and multiply by 100. The board question is a retrospective exercise.',
  sources:[...DVD.sources,{title:'Netflix · The final season',url:'https://about.netflix.com/en/news/netflix-dvd-the-final-season',note:'Company announcement, 18 April 2023. Used only for the epilogue.'}]
 },
 euro:{
  name:'Eurovision',tag:'Scoring',when:'Malmö · 11 May 2024',title:'The crowd picked Croatia. Who took the trophy?',
  lead:'Croatia earned 337 points from viewers. Switzerland earned 226. The public had a clear favourite, but two groups were keeping score.',
  ask:'Was a 111-point lead enough?',choices:['Croatia held on','Switzerland caught up','Someone else won'],
  replies:['It would have been enough if the audience had decided alone.','Yes. The decisive number came from the juries.','Ukraine came third with 453 points. The final margin came down to Switzerland and Croatia.'],
  chapters:[
   ['The juries left a 155-point gap.','Switzerland picked up 365 jury points. Croatia got 210. Compare the split for the six highest finishers. The longer a country’s line, the further the two groups were apart.',
   'The public gave Croatia a 111-point edge. That still left Switzerland 44 points ahead.'],
   ['Two groups, one trophy.','Nemo won for Switzerland with 591 points. Croatia finished on 547. A single score hides the disagreement that produced it.',
   'What if viewers had controlled a little more of the result? Recalculate the whole final below.']
  ],
  graphs:[
   graph('How the six highest finishers split','Points awarded · jury and audience',official.slice(0,6).map(([label,before,after])=>({label,before,after})),['dumbbell','grouped-bar'],'A dumbbell exposes the gap between the jury and the public. Bars compare the point totals from zero.', ['Jury','Public']),
   graph('How Switzerland finished 44 points ahead','Switzerland minus Croatia · points', [cat('Juries',winner[1]-second[1]),cat('Public',winner[2]-second[2])],['waterfall','diverging-bar'],'The waterfall adds the two advantages to recover the winning margin. Diverging bars separate the opposing votes.')
  ],
  labTitle:'How much power should viewers have?',labText:'Give viewers a different share of the points. Keep all 25 finalists’ jury and public scores fixed within their own groups.',
  control:['Public share of total points',0,100,.1,base],quick:[base,58,59,100],
  caution:'A hypothetical rule change. Votes and judging could have changed under different rules. A tie here is left unresolved.',
  conclusion:'Decide what your score rewards.',action:'Before ranking teams, products or suppliers, show the ranking under plausible weights. If the leader flips, agree on the trade-off before acting on the score.',
  after:'The lead changes at a public share of about '+crossing.toFixed(2)+'%. At 58% Switzerland still leads. At 59% Croatia leads.',
  takeaway:'Switzerland won by 44 points. A 155-point jury advantage outweighed a 111-point public deficit.',
  table:table(['Finalist','Jury','Public','Official total'],official),
  method:'Official points are added directly. The jury awarded '+jury+' points and the audience '+publicPts+', including the Rest of the World vote. This gives viewers '+base.toFixed(2)+'% of the available points. For every finalist the experiment multiplies each group’s share of its own pool by its new weight and distributes all '+total+' points. Scores are sorted before rounding. The first chart shows the top six by final score.',
  sources:Euro.sources
 },
 eclipse:{
  name:'Eclipse',tag:'Operations',when:'North America · 8 April 2024',title:'Would you roll back the release?',
  lead:'At 18:15 UTC, Cloudflare saw traffic in Durango, Mexico, running 57% below the same time a week earlier. Imagine you’re on call and your team just shipped an update.',
  ask:'What would you check first?',choices:['The release log','Traffic elsewhere','Errors and latency'],
  replies:['Check the deployment footprint. A geographic pattern can make or break that theory.','Good comparison. Now follow the timing from Mexico to Canada.','Check service health alongside demand. The traffic figures alone cannot tell us whether requests failed.'],
  chapters:[
   ['The dip travelled north.','In Sinaloa the largest drop came at 18:10 UTC. Durango followed five minutes later. In Canada, Ontario’s low came at 19:15 and Prince Edward Island’s at 19:35.',
   'The timing matched the day a total solar eclipse crossed North America. The US picture alone would have hidden much of the variation.'],
   ['One event. Very different signals.','At 19:00 UTC, Cloudflare reported a US request decline of 12% and an 8% decline in bytes delivered. In Vermont, the largest local traffic drop reached 60%. Those figures measure different things at different times.',
   'Compare ten regional peaks in Mexico and Canada. Each is measured against the same time a week earlier, with its own local peak time.']
  ],
  graphs:[
   graph('When each place reached its deepest dip','Minutes after 18:00 UTC · each regional peak',sky.map(([name,,t])=>cat(region(name),(+t.slice(0,2)-18)*60+Number(t.slice(-2)))),['dot-plot','bar'],'A shared time scale reveals two clusters. The gap between clusters contains no US rows here. No continuous traffic data is inferred.'),
   graph('How far traffic fell','Largest reported drop · % below prior week',sky.map(([name,,,v])=>cat(region(name),v)),['bar','dot-plot'],'The bars show the size of each fall from zero. The dots help compare close values. The peaks occurred at different times.')
  ],
  labTitle:'Which regions would set off your alert?',labText:'Try a rule that flags a region when its biggest traffic decline reaches a threshold. Each region counts once.',
  control:['Drop threshold',10,65,1,40],quick:[20,40,50,60],
  caution:'This replay uses ten published peaks. It cannot identify outages, estimate false alarms or tell you how long a drop lasted.',
  conclusion:'Check service health before rolling back.',action:'Compare error rates, latency and deployment coverage with the geography of demand. A regional dip with stable service health calls for a different response from failed requests after a release.',
  after:'The eclipse and measured changes were real. The release and on-call decision are fictional. Cloudflare’s observations cover its network and cannot establish individual motives.',
  takeaway:'Durango’s traffic dip reached 57%. Prince Edward Island’s reached 48% eighty minutes later. Geography and timing make the eclipse a plausible explanation to check.',
  table:table(['Place','Country','Peak UTC','Drop'],sky.map(([n,c,t,v])=>[n,c,t,v+'%'])),
  method:'Cloudflare compared traffic with the previous week in five-minute intervals. This table uses the four Mexican and six Canadian locations in its published regional tables. P.E.I. is Prince Edward Island. N.L. is Newfoundland and Labrador. National and Vermont figures are separate context. The replay counts reported drops at or above the chosen threshold.',
  sources:[{title:'Cloudflare Radar · Eclipse traffic',url:'https://blog.cloudflare.com/total-eclipse-internet-traffic-impacts-mexico-us-canada/',note:'9 April 2024. Regional tables for Mexico and Canada, US overview and Vermont peak.'},{title:'NASA · 2024 total eclipse',url:'https://science.nasa.gov/eclipses/future-eclipses/eclipse-2024/',note:'Date and direction of the eclipse across North America.'}]
 }
};
function experiment(id,x){
 const c=cases[id];
 if(!Object.hasOwn(cases,id)||!Number.isFinite(x)||x<c.control[1]||x>c.control[2]||id!=='euro'&&!Number.isInteger(x))throw Error('Out of range');
 if(id==='dvd'){
  const tail=dvdRows.filter(r=>r[0]>x),money=sum(tail,2);
  return {input:String(x),metric:'$'+(money/1000).toLocaleString('en-US',{maximumFractionDigits:1})+'m',caption:tail.length===1?'Reported contribution in 2018.':tail.length?'Reported contribution from '+(x+1)+' through 2018.':'2018 ends the observation window. No subsequent years are included.',amount:money,items:dvdRows.map(r=>[String(r[0]),r[0]>x,'$'+(r[2]/1000).toFixed(1)+'m'])};
 }
 if(id==='euro'){
  const w=x/100;
  const rank=official.map(([name,j,a])=>[name,total*((1-w)*j/jury+w*a/publicPts)]).sort((a,b)=>b[1]-a[1]);
  const gap=rank[0][1]-rank[1][1];
  return {input:x.toFixed(2)+'%',metric:gap<1e-8?'Tie':rank[0][0],caption:gap<1e-8?'The leaders have equal scores.':rank[0][0]+' leads '+rank[1][0]+' by '+gap.toFixed(2)+' points.',rank};
 }
 const selected=sky.filter(r=>r[3]>=x);
 return {input:x+'%',metric:selected.length+' of '+sky.length,caption:selected.length?'Regions above or at your threshold.':'No region reaches this threshold.',items:sky.map(r=>[r[0],r[3]>=x])};
}
function summary(id,value=cases[id].control[4],choice=null){
 const c=cases[id];
 const state=experiment(id,value);
 const call=choice==null?[]:['## Your initial call',c.choices[choice]];
 return ['# '+c.title,c.name+' · '+c.when,...call,'## What happened',c.takeaway,'## Your exercise',c.control[0]+' · '+state.input,state.metric+' — '+state.caption,c.caution,'## Recommendation',c.action,c.after,'## Method',c.method,'## Sources',c.sources.map(s=>'- ['+s.title+']('+s.url+') — '+s.note).join('\n'),''].join('\n\n');
}
const rename=t=>t.replace(/before/ig,'Jury').replace(/after/ig,'Public').replace(/ · Change /g,' · Public minus jury ');
globalThis.Field={cases,experiment,summary,base,crossing,rename,events};
})();
