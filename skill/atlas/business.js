/* Original D3 views for business comparisons, uncertainty and composition. */
(() => {
const A=globalThis.Atlas;
const categories=['Search','Direct','Partner','Affiliate','Social','Email','Events','Referral'];
const sample=values=>values.map((value,i)=>({label:categories[i],value}));
const positive=sample([378,291,182,138,126,96,62,45]);
const signed=sample([106,68,-32,-27,38,25,-52,11]);
const common={shape:'categories',fields:['label','value'],numeric:['value'],sample:positive};
const rules=(rows,limit)=>{
 if(rows.length<2||rows.length>limit)throw Error('Use 2 to '+limit+' categories.');
 if(new Set(rows.map(d=>d.label)).size!==rows.length)throw Error('Use one row per label.');
};
function add(id,name,family,question,when,avoid,read,alternative,opt={}){
 A.register({...common,id,name,family,question,when,avoid,read,alternative,
 validate(rows){
  rules(rows,family==='Composition'?8:16);
  if(!['diverging-bar','waterfall','bar','dot-plot'].includes(id)&&(rows.some(d=>d.value<0)||!rows.some(d=>d.value>0)))throw Error('Use nonnegative amounts with a positive total.');
 },draw:ctx=>draw(id,ctx),...opt});
}
add('bar','Ranked bars','Rank','Which channel brings the most orders?','Sort a handful of comparable categories by magnitude.','Do not sort an ordered sequence such as funnel stages.','Compare bar ends on a common zero baseline.','dot-plot');
add('dot-plot','Cleveland dot plot','Rank','Which channels are almost tied?','Compare closely spaced values on one position scale.','A difference smaller than measurement error is not a reliable rank.','Read horizontal position. Each row represents one category.','bar');
add('diverging-bar','Diverging bars','Rank','Which teams beat or missed plan?','Show signed gaps around a meaningful zero.','Avoid centring raw totals on an arbitrary average.','Orange extends below zero and green extends above it.','waterfall',{sample:signed});
add('pareto','Pareto chart','Rank','Where do most orders come from?','Find the smallest set accounting for most of a nonnegative total.','Do not add overlapping populations or percentages.','The bars rank amounts on the left axis. The orange line accumulates share on the right.','bar');
add('waterfall','Waterfall','Change','What drove the net change?','Reconcile mutually exclusive signed contributions in business order.','Use only additive amounts in the same unit. The opening balance is zero.','Each step starts at the previous endpoint. The dark bar is the net sum.','diverging-bar',{sample:signed});
add('donut','Donut','Composition','How is the order mix split?','Show a few distinct parts of one total while keeping the total visible.','Avoid many tiny slices or comparing similar shares.','Arc length encodes share of the total shown in the middle.','bar');
add('waffle','Waffle chart','Composition','How many orders in every hundred come from each channel?','Give a rounded, human-scale picture of a composition.','Tiny shares can disappear after rounding. Use bars for precision.','Each tile is one percentage point, apportioned by largest remainder.','donut');
add('radial-bar','Radial bars','Composition','How large are categories in a repeating cycle?','Emphasise a cycle such as days of the week in natural order.','Circular positions are harder to rank. Do not imply a cycle for nominal labels.','Compare wedge areas from the inner baseline in clockwise order.','bar',{sample:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((label,i)=>({label,value:[64,71,77,52,106,128,97][i]}))});
add('interval','Forest plot','Rank','Which estimates are most precise?','Display comparable point estimates and supplied uncertainty bounds.','Overlapping intervals alone are not a test of a difference. State how bounds were calculated.','Each dot is an estimate and the line spans its lower and upper limits.','dot-plot',{
 shape:'interval',fields:['label','low','value','high'],numeric:['low','value','high'],
 sample:positive.map(({label},i)=>{const value=[12,8,3,-3,9,2,14,6][i];return{label,value,low:value-i%4-2,high:value+2+i%3}}),
 validate(rows){rules(rows,14);if(rows.some(d=>d.low>d.value||d.high<d.value))throw Error('Each estimate must lie inside its interval.')}
});
function draw(id,{d3,svg,rows,mini,mark,text,colors}){
 const concise=d3.format('.4~g'),f=n=>Math.abs(n)>=10000?d3.format('.4~s')(n):concise(n),short=s=>s.length>15?s.slice(0,14)+'…':s;
 const tip=d=>d.label+' · '+d.value,rect=(x,y,w,h,color)=>svg.append('rect').attr('x',x).attr('y',y).attr('width',w).attr('height',h).attr('rx',2).attr('fill',color);
 const line=(x1,y1,x2,y2,color='#aec3bb',width=1)=>svg.append('line').attr('x1',x1).attr('x2',x2).attr('y1',y1).attr('y2',y2).attr('stroke',color).attr('stroke-width',width);
 const dot=(x,y,color,r=7)=>svg.append('circle').attr('cx',x).attr('cy',y).attr('fill',color).attr('r',r);
 const sum=d3.sum(rows,d=>d.value),max=d3.max(rows,d=>d.value),min=d3.min(rows,d=>d.value);
 const rank=[...rows].sort((a,b)=>b.value-a.value);
 if(['donut','waffle','radial-bar'].includes(id)){
  const cx=mini?320:195,cy=180;
  if(!mini)rows.forEach((d,i)=>{
   const y=cy-(rows.length-1)*18+i*36;dot(388,y,colors[i],6);
   text(403,y+5,short(d.label),{anchor:'start'});text(624,y+5,id==='radial-bar'?f(d.value):d3.format('.1%')(d.value/sum),{anchor:'end',weight:700});
  });
  if(id==='waffle'){
   const order=rows.map((d,i)=>({i,n:Math.floor(d.value/sum*100),r:d.value/sum*100%1}));
   let left=100-d3.sum(order,d=>d.n);
   [...order].sort((a,b)=>b.r-a.r).slice(0,left).forEach(d=>d.n++);
   const size=mini?30:28;
   let k=0;
   order.forEach(({i,n})=>{for(let j=0;j<n;j++,k++)mark(rect(cx-size*5+k%10*size,cy-size*5+Math.floor(k/10)*size,size-3,size-3,colors[i]),tip(rows[i])+' · '+n+' tiles')});
  }else{
   const radial=id==='radial-bar',arc=d3.arc().innerRadius(radial?38:87).outerRadius(d=>radial?Math.sqrt(38**2+d.data.value/max*(160**2-38**2)):154).cornerRadius(3);
   const pie=d3.pie().value(d=>radial?1:d.value).sort(null).padAngle(.014)(rows);
   mark(svg.selectAll('path').data(pie).join('path').attr('transform','translate('+cx+',180)').attr('fill',(d,i)=>colors[i]).attr('d',arc),d=>tip(d.data));
   if(!radial&&!mini){text(cx,174,f(sum),{size:30,weight:700});text(cx,198,'Total')}
  }
  return;
 }
 if(['pareto','waterfall'].includes(id)){
  const p=id==='pareto';let run=0;
  const data=(p?rank:rows).map(d=>{const start=run;run+=d.value;return {...d,start,end:run}});
  if(!p)data.push({label:'Net',value:sum,start:0,end:sum,net:true});
  const y=d3.scaleLinear().domain(p?[0,max||1]:[Math.min(0,...data.map(d=>d.end)),Math.max(0,...data.map(d=>d.end))||1]).nice().range([mini?335:289,23]);
  const x=d3.scaleBand().domain(data.map((_,i)=>i)).range([mini?10:76,mini?630:574]).padding(.2),w=x.bandwidth();
  const pct=d3.scaleLinear().domain([0,1]).range(y.range());
  if(!mini)for(const v of y.ticks(5)){line(74,y(v),575,y(v),'#dae3df');text(66,y(v)+4,f(v),{anchor:'end'})}
  line(x.range()[0],y(0),x.range()[1],y(0),'#74978a');
  data.forEach((d,i)=>{
   const a=y(p?0:d.start),b=y(p?d.value:d.end);
   if(i&&!p&&!d.net)line(x(i-1)+w,a,x(i),a);
   mark(rect(x(i),Math.min(a,b),w,Math.abs(a-b),d.net?'#163e35':d.value<0?colors[1]:colors[0]),tip(d));
   if(!mini)text(x(i)+w/2,309,d.label.slice(0,8),{anchor:'end',size:12}).attr('transform','rotate(-45 '+(x(i)+w/2)+' 309)');
  });
  if(p){
   svg.append('path').attr('d',d3.line().x((_,i)=>x(i)+w/2).y(d=>pct(d.end/sum))(data)).attr('fill','none').attr('stroke',colors[1]).attr('stroke-width',3);
   data.forEach((d,i)=>mark(dot(x(i)+w/2,pct(d.end/sum),colors[1],5),d.label+' · '+d3.format('.2%')(d.end/sum)+' cumulative'));
   if(!mini)for(const q of [0,.5,1])text(585,pct(q)+4,d3.format('.0%')(q),{anchor:'start',fill:'#9d420f'});
  }
  return;
 }
 const interval=id==='interval',dots=id==='dot-plot',div=id==='diverging-bar';
 const domain=interval?[d3.min(rows,d=>d.low),d3.max(rows,d=>d.high)]:dots?[min,max]:[Math.min(0,min),Math.max(0,max)];
 if(div){const m=Math.max(-min,max)||1;domain[0]=-m;domain[1]=m}
 if(domain[0]===domain[1]){domain[0]-=1;domain[1]+=1}
 const x=d3.scaleLinear().domain(domain).nice().range([mini?18:153,mini?620:598]),data=interval?rows:rank;
 const step=(mini?328:290)/data.length;
 if(!mini)for(const v of x.ticks(5)){line(x(v),15,x(v),316,v===0?'#75958b':'#d8e3df');text(x(v),339,f(v))}
 data.forEach((d,i)=>{
  const y=20+(i+.5)*step,ink=d.value<0?colors[1]:colors[0];
  if(!mini)text(138,y+5,short(d.label),{anchor:'end'});
  if(interval||dots){
   line(interval?x(d.low):x.range()[0],y,interval?x(d.high):x.range()[1],y,interval?colors[4]:'#c1d5cd',interval?5:1.5);
   mark(dot(x(d.value),y,ink,mini?10:6),tip(d)+(interval?' ['+d.low+', '+d.high+']':''));
  }else mark(rect(Math.min(x(d.value),x(0)),y-step*.32,Math.abs(x(d.value)-x(0)),step*.64,ink).attr('opacity',div?1:1-i*.42/data.length),tip(d));
 });
}
})();
// A mosaic encodes two dimensions of an additive cross-tabulation.
(() => {
 const sample=['Web','iOS','Android','Partner'].flatMap((column,i)=>
  ['Annual','Monthly','Trial'].map((row,j)=>({row,column,value:[[85,48,20],[45,22,30],[10,25,32],[9,15,18]][i][j]})));
 globalThis.Atlas.register({id:'mosaic',name:'Marimekko',family:'Composition',shape:'matrix',fields:['row','column','value'],numeric:['value'],sample,
  question:'Which channel combines scale with a strong annual mix?',
  when:'Compare total size and internal composition together for a small cross-tabulation.',
  read:'Width is column total. Height is share within the column. Area is the amount.',
  avoid:'Do not use rates or overlapping categories. Thin columns obscure differences.',
  alternative:'heatmap',
  validate(rows){
   const keys=new Set(rows.map(r=>JSON.stringify([r.row,r.column]))),cols=new Set(rows.map(r=>r.column)),groups=new Set(rows.map(r=>r.row));
   if(keys.size!==rows.length||cols.size*groups.size!==rows.length||cols.size>8||groups.size>6||groups.size<2||cols.size<2)throw Error('Use a complete table with 2–8 columns and 2–6 groups, one amount per pair.');
   if(rows.some(r=>r.value<0)||[...cols].some(c=>!rows.some(r=>r.column===c&&r.value>0)))throw Error('Use nonnegative amounts with positive column totals.');
  },
  draw({rows,d3,mini,svg,text,mark,colors}){
   const total=d3.sum(rows,r=>r.value),groups=[...new Set(rows.map(r=>r.row))];let x=18;
   for(const [col,parts] of d3.group(rows,r=>r.column)){
    const amount=d3.sum(parts,r=>r.value),w=604*amount/total;let y=mini?12:48;
    groups.forEach((g,i)=>{
     const r=parts.find(d=>d.row===g),h=(mini?336:268)*r.value/amount;
     if(h>0)mark(svg.append('rect').attr('x',x).attr('y',y).attr('width',w).attr('height',h).attr('fill',colors[i]).attr('stroke','white').attr('stroke-width',2),col+' · '+g+' · '+r.value+' ('+d3.format('.1%')(r.value/amount)+')');
     y+=h;
    });
    if(!mini&&w>24)text(x+w/2,338,col.slice(0,Math.floor(w/9)),{size:13});
    x+=w;
   }
   if(!mini)groups.forEach((g,i)=>{const x=18+i*604/groups.length;svg.append('circle').attr('cx',x+6).attr('cy',21).attr('r',6).attr('fill',colors[i]);text(x+17,26,g.slice(0,Math.floor(68/groups.length)),{anchor:'start',size:13})});
  }
 });
})();
