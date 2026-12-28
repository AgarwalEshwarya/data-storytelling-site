/* Distribution and relationship studies. All sample values are synthetic. */
(() => {
const {register}=globalThis.Atlas;
let seed=253;const u=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const gaussian=()=>Math.sqrt(-2*Math.log(1-u()))*Math.sin(u()*Math.PI*2);
const observations=['Web','Android','iOS','Tablet'].flatMap((group,i)=>Array.from({length:75},()=>({group,value:Math.round(10*(36+i*13+(7+3*i)*gaussian()))/10})));
const points=Array.from({length:130},(_,i)=>{
 const x=Math.max(1,Math.round(50+20*gaussian()));
 return {label:'Market '+(i+1),x,y:Math.round(10+x*.51+9*gaussian()+i%3*9)};
});
const weighted=points.slice(0,50).map(p=>({...p,size:Math.round(50+u()*850)}));
const groupData={shape:'observations',fields:['group','value'],numeric:['value'],sample:observations};
const pairData={shape:'points',fields:['label','x','y'],numeric:['x','y'],sample:points};
const weightedData={shape:'weighted',fields:['label','x','y','size'],numeric:['x','y','size'],sample:weighted};
function define(id,name,question,when,avoid,read,alternative,data=groupData){
 const dist=data===groupData;
 register({id,name,question,when,avoid,read,alternative,...data,family:dist?'Distribution':'Relationship',
  validate(rows){
   if(rows.length<3)throw Error('Include at least three observations.');
   if(dist){
    const count=new Map();rows.forEach(r=>count.set(r.group,(count.get(r.group)||0)+1));
    if(count.size>7)throw Error('Show no more than seven groups at a time.');
    if(['violin','ridgeline'].includes(id)&&[...count.values()].some(n=>n<12))throw Error('Use at least twelve observations per group for a density estimate.');
    if(id==='box-plot'&&[...count.values()].some(n=>n<4))throw Error('Use at least four observations in each group.');
   }else{
    if(new Set(rows.map(r=>r.label)).size!==rows.length)throw Error('Use a unique label for each observation.');
    if(id==='bubble'&&rows.some(d=>d.size<=0))throw Error('Area needs a positive size for each observation.');
    if(id==='density'&&rows.length<20)throw Error('Density contours need at least 20 observations.');
   }
  },draw:ctx=>draw(id,dist,ctx)});
}
define('histogram','Histogram','Where do response times cluster?','Count raw observations inside equal-width intervals. Groups are pooled.','Do not feed in pre-aggregated means. Bin width affects apparent peaks.','Horizontal position is the observed value. Bar height counts observations.','ecdf');
define('box-plot','Box plot','Which platforms have the widest spread?','Compare medians, quartiles and unusual observations by group.','A box can hide several peaks. Do not treat flagged points as mistakes.','Boxes span the middle half. Whiskers stop at observed values inside 1.5 IQR fences.','violin');
define('violin','Violin plot','Are there two distinct clusters within a group?','Compare smoothed distribution shapes for sufficiently populated groups.','Avoid tiny groups. Smoothing can invent or obscure peaks.','Width reflects relative density on a shared scale. Each dot marks the median.','box-plot');
define('ridgeline','Ridgeline plot','How does the typical wait shift across channels?','Compare the shape and location of several distributions in natural order.','Keep the same units and bandwidth. Density is not sample size.','Each ridge is a smoothed distribution. The horizontal scale is shared.','violin');
define('ecdf','Cumulative distribution','What fraction of visits meet a threshold?','Read percentiles or threshold attainment without bins.','A curve hides individual timing and does not show uncertainty.','At any x, height is the fraction at or below that value within the group.','histogram');
define('strip','Strip plot','Which groups have extreme individual observations?','Keep individual cases visible when samples are modest.','Vertical jitter has no numerical meaning. Overplotting can hide repeats.','Read each dot horizontally within its row. Vertical offsets separate cases.','box-plot');
define('scatter','Scatterplot','Do two measures move together across markets?','Explore association between two numeric measures on the same units of observation.','Do not infer cause or ignore subgroup effects.','Each point is one labelled observation with x horizontal and y vertical.','density',pairData);
define('bubble','Bubble chart','Which large markets combine reach with high conversion?','Add a positive measure of scale to a two-variable comparison.','Overlapping areas obscure small cases. Check the underlying values.','Centre gives x and y. Circle area represents size.','scatter',weightedData);
define('density','Density contours','Where are combinations of measures most common?','Find dense regions when individual points overlap.','Contours depend on bandwidth. These are not confidence intervals.','Darker nested contours indicate greater estimated density in screen space.','scatter',pairData);
define('binned-scatter','Binned scatterplot','Which combination of measures is most frequent?','Show counts in a regular grid instead of overlapping points.','Results depend on the bin boundaries and grid resolution.','Darker tiles contain more observations. Empty cells contain none.','scatter',pairData);
define('scatter-matrix','Scatterplot matrix','How do reach, response and size relate in pairs?','Screen all three numeric pairs before selecting one comparison.','A pairwise pattern may disappear after controlling for the third measure.','Columns supply x and rows supply y. Diagonals label each measure.','bubble',weightedData);
function draw(id,dist,{d3,rows,colors,svg,mark,mini,text}){
 const f=d3.format('.4~g'),rect=(x,y,w,h,fill)=>svg.append('rect').attr('x',x).attr('y',y).attr('width',w).attr('height',h).attr('fill',fill);
 const dot=(x,y,r,color)=>svg.append('circle').attr('cx',x).attr('cy',y).attr('r',r).attr('fill',color);
 const path=(d,fill='none',stroke='none',w=1.5)=>svg.append('path').attr('d',d).attr('fill',fill).attr('stroke',stroke).attr('stroke-width',w);
 const grouped=dist&&!['histogram','ecdf'].includes(id);
 const L=mini?16:grouped?112:78,R=mini?626:606,T=mini?16:34,B=mini?343:313;
 const span=values=>{let [a,b]=d3.extent(values);const pad=(b-a||Math.abs(a)||1)*.07;return [a-pad,b+pad]};
 const X=d3.scaleLinear(span(rows.map(r=>dist?r.value:r.x)),[L,R]).nice();
 const Y=d3.scaleLinear(span(rows.map(r=>r.y||0)),[B,T]).nice();
 const axis=(y=Y,fmt=f)=>{
  if(mini)return;
  for(const t of X.ticks(5))text(X(t),B+22,f(t));
  if(y)for(const t of y.ticks(4)){path('M'+L+' '+y(t)+'H'+R,'none','#dce4e0',1);text(L-9,y(t)+5,fmt(t),{anchor:'end'})}
  path('M'+L+' '+B+'H'+R,'none','#99b2a9',1);
  if(!dist){text(R+15,B+5,'x');text(L-9,T-13,'y')}
 };
 if(id==='histogram'){
  const bins=d3.bin().value(d=>d.value).domain(X.domain()).thresholds(X.ticks(22))(rows);
  Y.domain([0,d3.max(bins,d=>d.length)]).nice();axis();
  bins.forEach((b,i)=>mark(rect(X(b.x0)+1,Y(b.length),Math.max(0,X(b.x1)-X(b.x0)-2),B-Y(b.length),colors[0]).attr('opacity',.55+.45*b.length/Y.domain()[1]),'['+f(b.x0)+', '+f(b.x1)+(i===bins.length-1?']':')')+' · '+b.length+' observations'));
  return;
 }
 if(dist){
  const groups=[...d3.group(rows,r=>r.group)];
  const ecdf=id==='ecdf',step=(B-T)/groups.length;
  const h=Math.max((X.domain()[1]-X.domain()[0])/32,1e-15);
  Y.domain([0,1]);axis(ecdf?Y:null,d3.format('.0%'));
  const series=groups.map(([group,data],i)=>{
   const v=data.map(d=>d.value).sort(d3.ascending);
   const density=d3.range(121).map(j=>{const x=X.invert(L+(R-L)*j/120);return [x,d3.mean(v,z=>Math.exp(-.5*((x-z)/h)**2))/(h*Math.sqrt(2*Math.PI))]});
   return {v,group,density,i};
  });
  const peak=d3.max(series,s=>d3.max(s.density,d=>d[1]));
  for(const {v,group,density,i} of series){
   const color=colors[i],y=T+step*(i+.5),median=d3.median(v);
   const small=group.length>12?group.slice(0,11)+'…':group;
   if(!mini&&!ecdf)text(L-12,y+4,small,{anchor:'end',size:13});
   const tip=group+' · n = '+v.length+' · median '+f(median);
   if(ecdf){
    const pts=[[X.domain()[0],0],...v.map((a,j)=>[a,(j+1)/v.length]),[X.domain()[1],1]];
    mark(path(d3.line().curve(d3.curveStepAfter).x(d=>X(d[0])).y(d=>Y(d[1]))(pts),'none',color,mini?5:2.5),tip);
    v.forEach((a,j)=>mark(dot(X(a),Y((j+1)/v.length),3,color).attr('opacity',.01),group+' ≤ '+f(a)+' · '+d3.format('.1%')(d3.bisectRight(v,a)/v.length)));
    if(!mini)text(L+(R-L)*(i+.5)/groups.length,18,small.slice(0,9),{size:12,fill:color,weight:700});
   }else if(id==='strip'){
    v.forEach((a,j)=>mark(dot(X(a),y+step*.6*((j*.61803%1)-.5),mini?5:3.8,color).attr('opacity',.63),group+' · '+a));
   }else if(id==='box-plot'){
    const a=d3.quantileSorted(v,.25),b=d3.quantileSorted(v,.75),iqr=b-a;
    const inner=v.filter(z=>z>=a-1.5*iqr&&z<=b+1.5*iqr);
    const [low,high]=d3.extent(inner);
    path('M'+X(low)+' '+y+'H'+X(high),'none',color,2);
    for(const z of [low,high])rect(X(z)-1,y-step*.12,2,step*.24,color);
    mark(rect(X(a),y-step*.28,Math.max(1,X(b)-X(a)),step*.56,color),tip+' · Q1 '+f(a)+' · Q3 '+f(b));
    mark(rect(X(median)-1.5,y-step*.28,3,step*.56,'#142b29'),tip);
    v.filter(z=>z<low||z>high).forEach(z=>mark(dot(X(z),y,4,color),group+' · '+z));
   }else{
    const violin=id==='violin',mid=violin?y:y+step*.4,amp=step*(violin?.43:.94)/peak;
    const curve=d3.area().x(d=>X(d[0])).y1(d=>mid-amp*d[1]).y0(d=>mid+(violin?amp*d[1]:0));
    mark(path(curve(density),color,color).attr('opacity',.83),tip+' · bandwidth '+f(h));
    if(violin)dot(X(median),mid,5,'white').attr('stroke','#183631');
   }
  }
  return;
 }
 if(id==='scatter-matrix'){
  const keys=['x','y','size'];
  keys.forEach((a,i)=>keys.forEach((b,j)=>{
   const x=48+i*182,y=10+j*114;
   rect(x,y,176,108,'#e7f1eb');
   if(a===b){text(x+88,y+60,a,{size:22});return}
   const sx=d3.scaleLinear(span(rows.map(r=>r[a])),[x+5,x+171]),sy=d3.scaleLinear(span(rows.map(r=>r[b])),[y+103,y+5]);
   rows.forEach(r=>mark(dot(sx(r[a]),sy(r[b]),3,colors[i]).attr('opacity',.65),r.label+' · '+a+' '+r[a]+' · '+b+' '+r[b]));
  }));return;
 }
 axis();
 if(id==='density'){
  const contours=d3.contourDensity().size([640,360]).x(r=>X(r.x)).y(r=>Y(r.y)).bandwidth(17).thresholds(13)(rows);
  const fill=d3.scaleSequential([0,d3.max(contours,d=>d.value)||1],d3.interpolateViridis);
  contours.forEach(d=>mark(path(d3.geoPath()(d),fill(d.value),'#fff',.55).attr('opacity',.86),'Relative density · '+f(d.value)+' per square pixel'));
  rows.forEach(r=>mark(dot(X(r.x),Y(r.y),1.8,'#132c26'),r.label+' · '+r.x+', '+r.y));
 }else if(id==='binned-scatter'){
  const w=(R-L)/18,h=(B-T)/10;
  const bins=d3.rollups(rows,a=>a.length,r=>Math.floor((X(r.x)-L)/w),r=>Math.floor((Y(r.y)-T)/h));
  const max=d3.max(bins,([i,b])=>d3.max(b,([j,n])=>n));
  bins.forEach(([i,b])=>b.forEach(([j,n])=>mark(rect(L+w*i,T+h*j,w-1,h-1,colors[0]).attr('opacity',.16+.84*n/max),n+' observations · x '+f(X.invert(L+w*i))+' to '+f(X.invert(L+w*(i+1)))+' · y '+f(Y.invert(T+h*(j+1)))+' to '+f(Y.invert(T+h*j)))));
 }else{
  const bubble=id==='bubble',size=d3.scaleSqrt([0,d3.max(rows,r=>r.size)||1],[0,21]);
  for(const r of rows.slice().sort((a,b)=>(b.size||0)-(a.size||0))){
   mark(dot(X(r.x),Y(r.y),bubble?size(r.size):mini?6:4.8,colors[0]).attr('stroke','#fff').attr('fill-opacity',.68),r.label+' · x '+r.x+' · y '+r.y+(bubble?' · size '+r.size:''));
  }
 }
}
})();