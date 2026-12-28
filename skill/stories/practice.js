// The first screen is intentionally incomplete. Counts, comparisons and sources travel together.
(()=>{
'use strict';
const ids=['finish','netflix','berkeley'];
const plus=(n,d=2)=>(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(d);
const pct=(n)=>n.toFixed(2)+'%';
const n=x=>x.toLocaleString('en-US');
const finishers=[['Lyles',7,979,9784],['Thompson',4,979,9789],['Kerley',3,981],['Simbine',5,982],['Jacobs',9,985],['Tebogo',8,986],['Bednarek',2,988],['Seville',6,991]];
const paid={actual:-200,impact:-700,target:2500}; // thousands, letter precision
// Department, men admitted, men rejected, women admitted, women rejected.
const cells=[['A',512,313,89,19],['B',353,207,17,8],['C',120,205,202,391],['D',138,279,131,244],['E',53,138,94,299],['F',22,351,24,317]];
function race(fine){
 const pair=finishers.slice(0,2).map(([label,lane,cs,ms])=>({label,lane,ms:fine?ms:cs*10}));
 return {pair,gap:pair[1].ms-pair[0].ms};
}
function ledger(adjusted){
 const {target,actual,impact}=paid,net=actual-(adjusted?impact:0);
 return {net,miss:target-net,target};
}
function rates(mix){
 const groups=cells.map(([label,a,b,c,d])=>({label,m:a+b,w:c+d,am:a,aw:c,rm:100*a/(a+b),rw:100*c/(c+d)}));
 const sum=f=>groups.reduce((acc,g)=>acc+f(g),0);
 const m=sum(g=>g.m),w=sum(g=>g.w);
 const weight=(g,sex)=>mix===1?(g.m+g.w)/(m+w):mix===2?g.w/w:sex==='m'?g.m/m:g.w/w;
 const men=sum(g=>g.rm*weight(g,'m')),women=sum(g=>g.rw*weight(g,'w'));
 return {men,women,diff:women-men,m,w,am:sum(g=>g.am),aw:sum(g=>g.aw),groups,higher:sum(g=>Number(g.rw>g.rm))};
}
const data={
 finish:{
 label:'Paris',desk:'Sports desk',date:'4 August 2024',title:'Two runners. One time.',question:'Who gets the alert?',
 scene:'The men’s Olympic 100m final is over. Your feed shows Noah Lyles and Kishane Thompson at 9.79 seconds. Thompson reacted two milliseconds faster at the start. The editor wants a name.',
 call:'What do you send to the lock screen?',
 first:[
 ['“Dead heat in Paris.” Both clocks agree.','That headline could need a correction. The display has room for two decimals. A place can turn on the third.'],
 ['Hold the name. Ask for the finish sheet.','A short delay buys the one thing the feed left out. The results sheet gives the order and the finer readings together.'],
 ['“Thompson edges Lyles.” Use the faster start.','The gun started both clocks. Reaction time already counts toward the finish time. Subtracting it changes the race you’re reporting.']],
 move:'Read the last hundredth',modes:['Scoreboard','Timing sheet'],prompt:'Switch to the timing sheet. Where do the two marks land inside the last hundredth?',
 read:i=>i?'Lyles reached the line at 9.784 seconds. Thompson followed at 9.789. Subtract the two readings and the margin is '+race(true).gap+' milliseconds.':'The two marks line up at display precision. You still don’t know who won.',
 turn:'Why did the board say 9.79 twice?',
 story:'Try rounding 9.784 to the nearest hundredth. You get 9.78. Track officials take a time between hundredths up to the next hundredth. Both readings therefore go in the record as 9.79.',
 chart:{title:'The whole final fits inside 0.12 seconds',unit:'Official 100m times in seconds, to hundredths. Lower is faster. Labels include place.',ids:['dot-plot'],rows:finishers.map(([name,,cs],i)=>({label:(i+1)+' '+name,value:cs/100})),why:'Dots share a tight time scale. The first two align on purpose. A zero-based bar would make even the span of the entire field hard to see.'},
 header:['Place','Runner','Lane','Official (s)','Finer time (s)'],rows:finishers.map(([name,lane,cs,ms],i)=>[i+1,name,lane,(cs/100).toFixed(2),ms?(ms/1000).toFixed(3):'—']),
 method:'Timing diagram reconstructed from the results sheet. Reaction times were 0.178 s for Lyles and 0.176 s for Thompson. Only the first two finishers have thousandths listed.',
 final:[
 ['Lyles takes gold in 9.78 after officials break a tie','That rounds to the nearest hundredth. The official mark stays 9.79.'],
 ['Lyles wins by 0.005 seconds after a faster start','The margin is right. Thompson reacted faster. The result tells us who finished first.'],
 ['Lyles wins by five milliseconds as both men clock 9.79','You kept the official time and gave readers the missing precision.']],
 best:2,limit:'The times alone cannot tell us the distance between the runners at the line.',
 transfer:'Two suppliers both report 99.9% uptime. What precision would you ask for before awarding a performance bonus?',
 sources:[['Paris 2024 athletics results book · p. 3','https://iaafmedia.s3.amazonaws.com/misc/olympics/OG2024_ATHLETICS.pdf#page=3'],['World Athletics 2024 technical rules · 18.2, 19.13.2 and 19.23.1','https://worldathletics.org/download/download?filename=d88c772f-56b5-4945-a3a9-0a9d53a8b29d.pdf&urlslug=Competition+and+Technical+Rules+%E2%80%93+2024+Edition#page=129']]
 },
 netflix:{
 label:'Netflix',desk:'Business desk',date:'19 April 2022',title:'The number that went missing.',question:'Would you kill the story?',
 scene:'Netflix just reported a net loss of 200,000 paid memberships. Your editor circles a footnote. Suspending service in Russia cost roughly 700,000. “So they actually grew. Do we pull the story?”',
 call:'What do you ask for before you reply?',
 first:[
 ['January’s forecast. What did Netflix expect?','The forecast gives us a benchmark. A gain can still be a long way from the plan.'],
 ['Gross cancellations. Did 200,000 people quit?','Worth investigating, but a net change combines joins and departures. Even a perfect churn count would leave the forecast unchecked.'],
 ['A corrected headline showing 500,000 gained.','The subtraction works. Calling it a correction would erase the reported result. There’s a second number in the January letter.']],
 move:'Recover the January forecast',modes:['As reported','Exclude Russia effect'],prompt:'The January letter forecast 2.5 million paid net additions. Remove the suspension effect. How much of the miss survives?',
 read:i=>i?'Netflix estimates a gain of 500,000 on that basis. It still falls '+(ledger(true).miss/1000).toFixed(1)+' million short of January’s target.':'The gap runs from a loss of 200,000 to a forecast gain of 2.5 million. That puts 2.7 million memberships between plan and result.',
 turn:'Growth changes sign. The miss stays.',
 story:'The suspension accounts for about 26% of the gap to guidance. Even after allowing for it, Netflix reached just one fifth of the growth it had expected. That’s the story the footnote almost buried.',
 chart:{title:'Three numbers for the same quarter',unit:'Global streaming paid net additions, thousands. “Excl. effect” is Netflix’s estimate excluding the suspension.',ids:['diverging-bar','dot-plot'],rows:[{label:'Forecast',value:paid.target},{label:'Excl. effect',value:ledger(true).net},{label:'Reported',value:paid.actual}],why:'Bars make the crossing at zero visible. Switch to dots to compare distances to the forecast. Each row is a separate reading of the quarter. Adding them would double count.'},
 header:['Q1 2022','Paid net additions (thousands)'],rows:[['January forecast','+2,500'],['Reported','−200'],['Russia impact','−700'],['Excluding impact','+500']],
 method:'The letters round to tenths of a million. −0.2 − (−0.7) = +0.5 million. The share of the original 2.7 million shortfall accounted for by the suspension is 0.7 ÷ 2.7. Keep the January forecast fixed.',
 final:[
 ['Netflix loses 200,000 net memberships, still 2m shy of plan excluding Russia impact','You kept the reported loss separate from the adjusted shortfall.'],
 ['Netflix gains 500,000 paid memberships in first quarter','That gain only appears when you remove the effect of the suspension. Readers would take this as the reported number.'],
 ['Russia exit explains Netflix’s 2.7m subscriber miss','The effect explains about a quarter of that gap. The rest needs its own reporting.']],
 best:0,limit:'The adjusted figure is management’s estimate. It cannot tell us what would actually have happened or how many people cancelled.',
 transfer:'A retailer blames a sales miss on a week of closures. Which two numbers would tell you how much of the miss remains?',
 sources:[['Netflix Q4 2021 letter · Q1 outlook, p. 3','https://www.sec.gov/Archives/edgar/data/1065280/000106528022000035/ex991_q421.htm'],['Netflix Q1 2022 letter · pp. 1 and 4','https://s22.q4cdn.com/959853165/files/doc_financials/2022/q1/FINAL-Q1-22-Shareholder-Letter.pdf#page=4']]
 },
 berkeley:{
 label:'Berkeley',desk:'Campus desk',date:'Fall 1973',title:'Six doors into Berkeley.',question:'Can one number speak for six departments?',
 scene:'A student paper is investigating graduate admissions. Across the six largest departments, Berkeley admitted 44.52% of men and 30.35% of women. Your reporter wants to put the same gap on every department’s door.',
 call:'Which check do you commission?',
 first:[
 ['Get a larger sample to see if the overall gap holds.','A larger total could confirm the overall gap and still tell you very little about any one door.'],
 ['Compare the number of women and men admitted by each department.','Department B admitted 353 men and 17 women. Only 25 women applied there. A count hides the odds facing each group.'],
 ['Get applications and admissions by group at each door.','You need both counts. They tell you where people applied and how often each department admitted them.']],
 move:'Change who goes where',modes:['Observed','Pooled mix','Women’s mix'],prompt:'Give both groups the same distribution of applications across departments. Keep each department’s admission rates fixed.',
 read:i=>{const a=rates(i);return ['Observed rates use each group’s own application mix.','Weight both groups by all 4,526 applications.','Now give both groups the distribution of women’s applications.'][i]+' Women minus men is '+plus(a.diff)+' percentage points.'},
 turn:'Four doors tell a different story.',
 story:'Departments A and B admitted more than half of each group. They drew 51.47% of men’s applications and only 7.25% of women’s. Women had higher admission rates in four departments. Changing the weights changes the headline.',
 chart:{title:'At which doors was the rate higher for women?',unit:'Admission rate by department, %. Each pair compares men and women within one department.',ids:['dumbbell','grouped-bar'],rows:rates(0).groups.map(g=>({label:'Dept '+g.label,before:+g.rm.toFixed(2),after:+g.rw.toFixed(2)})),rename:s=>s.replaceAll('Before','Men').replaceAll('After','Women').replaceAll('Change','Women − men (pp)'),why:'Paired dots keep each comparison inside one department. Grouped bars restore the zero baseline. Check B’s small denominator in the source table before interpreting its gap.'},
 header:['Dept','Men admitted / applied','Women admitted / applied'],rows:rates(0).groups.map(g=>[g.label,g.am+' / '+g.m,g.aw+' / '+g.w]),
 method:'R’s UCBAdmissions data use historical Male and Female categories. For each group, multiply each department rate by its share of applications and sum. For the common mixes, use either pooled shares or women’s shares for both groups. Differences use unrounded rates.',
 final:[
 ['Berkeley departments admit women at rates 14 points below men','The gap describes the six departments combined. Its direction reverses in four of them.'],
 ['Women’s admission rate trails across six Berkeley departments but leads in four','You showed both comparisons and kept the scope of the data visible.'],
 ['Adjusting for department clears Berkeley of admissions bias','A reweighted comparison cannot tell us why applicants chose certain departments or how decisions were made.']],
 best:1,limit:'This table covers six departments. It cannot establish or rule out discrimination, or explain where people applied.',
 transfer:'Two hospitals report different survival rates. What would you check about the patients each one treats before comparing them?',
 sources:[['R datasets · UCBAdmissions, scope and provenance','https://stat.ethz.ch/R-manual/R-patched/library/datasets/html/UCBAdmissions.html'],['CRAN · admissions and rejections by department','https://cran.r-project.org/web/packages/vcdinteractive/vignettes/ucb-admissions.html']]
 }
};
function get(id){if(!ids.includes(id))throw Error('Choose finish, netflix or berkeley.');return data[id]}
function guide(id){
 const c=get(id);
 return ['# '+c.title,c.desk+' · '+c.date+' · Reconstructed newsroom exercise using published figures.',
 '## 1 · Give readers the assignment',c.scene,c.call,...c.first.map(([line],i)=>(i+1)+'. '+line),
 'Ask everyone to write a one-line alert privately. Collect a vote before showing the evidence.',
 '---','## 2 · Facilitator notes',...c.first.map(([line,reason])=>'**'+line+'**  \n'+reason),c.prompt,...c.modes.map((label,i)=>'**'+label+'**  \n'+c.read(i)),c.story,c.method,
 [c.header,c.header.map(()=> '---'),...c.rows].map(row=>'| '+row.join(' | ')+' |').join('\n'),
 '## 3 · File a second draft',...c.final.map(([line,reason],i)=>'**'+(i===c.best?'Publish · ':'Revise · ')+line+'**  \n'+reason),c.limit,c.transfer,
 '## Evidence',...c.sources.map(([label,url])=>'['+label+']('+url+')')].join('\n\n')+'\n';
}
globalThis.Practice={ids,get,race,ledger,rates,guide,plus,pct,n};
})();
