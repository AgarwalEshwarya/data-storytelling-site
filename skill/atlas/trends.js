/* Atlas v1. Ordered observations only. Every period uses the first-seen order. */
(() => {
  'use strict';
  const seriesSample = [
    ['Search', 52,59,77,96,91,70,56,47,48,59,70,98,116,102,84,81],
    ['Direct', 73,78,67,56,43,41,45,49,61,78,79,72,61,55,52,58],
    ['Social', 24,28,33,39,48,57,73,87,81,64,46,39,54,65,83,108],
    ['Partners', 34,42,46,37,29,26,27,34,47,56,64,59,48,42,38,47]
  ];
  const series = Array.from({length:16}, (_,i) => seriesSample.map(r => ({
    period:'W'+String(i+1).padStart(2,'0'), series:r[0], value:r[i+1]
  }))).flat();
  const paired = [['East',68,88],['West',79,59],['North',62,76],['South',43,63],
    ['Central',56,42],['Coastal',29,49],['Islands',35,23],['Highlands',17,32]]
    .map(([label,before,after])=>({label,before,after}));
  const trajectory = [[18,22],[26,28],[32,44],[39,62],[52,73],[68,78],
    [76,69],[72,54],[58,47],[49,51],[55,62],[83,88]]
    .map(([x,y],i)=>({period:'W'+(i+1),x,y}));
  const source = {
    series:{fields:['period','series','value'],numeric:['value'],sample:series},
    paired:{fields:['label','before','after'],numeric:['before','after'],sample:paired},
    trajectory:{fields:['period','x','y'],numeric:['x','y'],sample:trajectory}
  };
  const ink='#26433e', muted='#536a68', rule='#627f7c';
  const short=(x,n=12)=>String(x).length>n?String(x).slice(0,n-1)+'…':String(x);
  const unique=(rows,key)=>[...new Set(rows.map(r=>r[key]))];
  const needsPositive=['area','stacked-area','streamgraph','horizon','stacked-columns','percent-stacked'];
  function matrix(rows){
    const periods=unique(rows,'period'), keys=unique(rows,'series');
    const table=new Map(periods.map(p=>[p,new Map()]));
    for(const r of rows){
      const col=table.get(r.period);
      if(col.has(r.series))throw Error('Use a single value for each period and series.');
      col.set(r.series,r.value);
    }
    const values=periods.map(p=>keys.map(k=>table.get(p).get(k)));
    if(values.flat().some(v=>v==null))throw Error('Supply every series in each period. Missing values are not zeros.');
    return {periods,keys,values};
  }
  function validate(id,shape,rows){
    const s=source[shape];
    if(rows.length<2)throw Error('At least two rows are required.');
    for(const r of rows)for(const key of s.fields){
      if(s.numeric.includes(key)?!Number.isFinite(r[key]):!String(r[key]??'').trim())throw Error('Invalid '+key+' value.');
      if(s.numeric.includes(key)&&Math.abs(r[key])>1e100)throw Error('Rescale very large values first.');
    }
    if(shape==='paired'){
      if(rows.length>12||unique(rows,'label').length!==rows.length)throw Error('Use 2–12 distinct labels, one row per pair.');
      return;
    }
    if(shape==='trajectory'){
      if(rows.length>40||unique(rows,'period').length!==rows.length)throw Error('Use 2–40 distinct periods, one point per period.');
      return;
    }
    const {periods,keys,values}=matrix(rows);
    const maxPeriods=id.includes('stacked')&&id!=='stacked-area'?42:100;
    if(periods.length<2||periods.length>maxPeriods)throw Error('Supply 2–'+maxPeriods+' ordered periods.');
    if(keys.length>8)throw Error('Use up to eight series.');
    if(['bump','percent-stacked','streamgraph','stacked-area','stacked-columns'].includes(id)&&keys.length<2)throw Error('Use at least two series for this view.');
    if(needsPositive.includes(id)&&rows.some(r=>r.value<0))throw Error('This view requires nonnegative values. Try multi-line for signed values.');
    if(needsPositive.includes(id)&&!rows.some(r=>r.value>0))throw Error('Include a positive observation.');
    if(id==='percent-stacked'&&values.some(v=>v.every(x=>x===0)))throw Error('Zero-total periods have no defined share.');
    if(id==='indexed-lines'&&values[0].some(v=>v<=0))throw Error('An index needs a positive starting value for each series.');
    if(id==='indexed-lines'&&values.some(v=>v.some((z,k)=>!Number.isFinite(100*z/values[0][k]))))throw Error('Rescale values before indexing.');
    if(id==='bump'&&values.some(v=>new Set(v).size!==v.length))throw Error('Tie detected. Use multi-line or define a ranking rule first.');
  }

  function primitives(c){
    const {d3,svg,mark,mini,text,colors}=c;
    const fmt=n=>n===0?'0':Math.abs(n)>=10000||Math.abs(n)<.001?d3.format('.3~s')(n):d3.format(',.4~g')(n);
    const label=(x,y,t,o={})=>{if(!mini)text(x,y,String(t),{size:13,fill:muted,...o})};
    const line=(x1,y1,x2,y2,color=rule,width=1,opacity=.22)=>svg.append('line')
      .attr('x1',x1).attr('y1',y1).attr('x2',x2).attr('y2',y2).attr('stroke',color)
      .attr('stroke-width',width).attr('opacity',opacity);
    const tip=(sel,s)=>{mark(sel,()=>String(s));return sel};
    const dot=(x,y,r,color,s,stroke='#fff',w=1.5)=>tip(svg.append('circle')
      .attr('cx',x).attr('cy',y).attr('r',r).attr('fill',color).attr('stroke',stroke).attr('stroke-width',w),s);
    const legend=(names,inks=colors)=>{
      if(mini)return 0;
      const cols=Math.min(4,names.length), width=574/cols;
      names.forEach((k,i)=>{
        const x=45+i%cols*width,y=19+Math.floor(i/cols)*20;
        dot(x,y,5,inks[i],k,'none',0);
        label(x+10,y+4,short(k,Math.floor((width-18)/9)),{anchor:'start',fill:ink});
      });
      return Math.ceil(names.length/cols)*20+19;
    };
    const periods=(domain,x,b)=>{
      const max=6,step=Math.max(1,Math.ceil((domain.length-1)/(max-1)));
      domain.forEach((p,i)=>{
        if(i===0||i===domain.length-1||(i%step===0&&domain.length-1-i>=step*.65)){
          const x0=x(p)+(x.bandwidth?x.bandwidth()/2:0);
          label(x0,b+22,short(p,9),{anchor:i===domain.length-1?'end':i===0?'start':'middle'});
        }
      });
    };
    const scale=(a,b,range,baseline=false)=>{
      if(baseline){a=Math.min(a,0);b=Math.max(b,0)}
      if(a===b){if(a===0)b=1;else {a-=Math.abs(a)*.1;b+=Math.abs(b)*.1}}
      return d3.scaleLinear().domain([a,b]).nice(5).range(range);
    };
    const grid=(y,l,r,formatter=fmt)=>{
      if(mini)return;
      y.ticks(5).forEach(t=>{
        line(l,y(t),r,y(t),rule,1,t===0?.5:.16);
        label(l-9,y(t)+4,formatter(t),{anchor:'end'});
      });
    };
    return {fmt,label,line,tip,dot,legend,periods,scale,grid};
  }

  function ordered(c,id){
    const {rows,svg,d3,W,H,mini,colors}=c, {periods:p,keys:k,values:v}=matrix(rows);
    const a=primitives(c), {dot,tip,line,legend,label,grid,scale,fmt}=a;
    const split=id==='small-multiples'||id==='horizon';
    const top=mini?15:split?14:id==='area'?24:legend(k)+8;
    const left=mini?14:split?116:72,right=W-(mini?14:25),bottom=H-(mini?14:35);
    const bars=id==='stacked-columns'||id==='percent-stacked';
    const x=(bars?d3.scaleBand().padding(.16):d3.scalePoint()).domain(p).range([left,right]);
    const point=(i,j)=>k[j]+' · '+p[i]+' · '+v[i][j];
    const xp=(_,i)=>x(p[i]);
    const raw=v.flat(),lo=d3.min(raw),hi=d3.max(raw);
    const totals=v.map(vs=>d3.sum(vs));
    a.periods(p,x,bottom);
    if(split){
      const h=(bottom-top)/k.length, band=hi/3;
      const y=scale(lo,hi,[h-7,5],true);
      k.forEach((key,j)=>{
        const base=top+j*h,series=v.map(r=>r[j]),col=colors[j];
        label(left-10,base+h/2+3,short(key,11),{anchor:'end',fill:ink});
        line(left,base+h-2,right,base+h-2,rule,1,.18);
        if(id==='horizon'){
          for(let level=0;level<3;level++){
            const height=t=>Math.max(0,Math.min(1,t/band-level))*(h-10);
            // Insert every band crossing so a folded slope keeps its original time.
            const points=[];
            series.forEach((value,i)=>{
              if(i&&series[i-1]!==value){
                const prev=series[i-1];
                const cuts=[band,2*band].map(cut=>(cut-prev)/(value-prev)).filter(t=>t>0&&t<1).sort((a,b)=>a-b);
                for(const t of cuts)points.push([x(p[i-1])+t*(x(p[i])-x(p[i-1])),prev+t*(value-prev)]);
              }
              points.push([x(p[i]),value]);
            });
            svg.append('path').attr('fill',colors[0]).attr('fill-opacity',[.23,.46,.94][level])
              .attr('d',d3.area().x(d=>d[0]).y0(base+h-4).y1(d=>base+h-4-height(d[1]))(points));
          }
          series.forEach((_,i)=>tip(line(x(p[i]),base+4,x(p[i]),base+h-4,'transparent',Math.min(30,(right-left)/p.length),1),point(i,j)));
        }else{
          const y0=base+y(0), yy=d=>base+y(d);
          svg.append('path').attr('d',d3.area().x(xp).y0(y0).y1(yy)(series)).attr('fill',col).attr('opacity',.16);
          svg.append('path').attr('d',d3.line().x(xp).y(yy)(series)).attr('stroke',col).attr('stroke-width',mini?5:2.4).attr('fill','none');
          line(left,y0,right,y0,rule,1,.3);
          series.forEach((n,i)=>dot(x(p[i]),yy(n),i===series.length-1?4.5:2.8,col,point(i,j),'none',0));
        }
      });
      label(left,11,id==='horizon'?'Three bands · '+fmt(band)+' per band':'Shared scale · '+y.domain().map(fmt).join(' to '),{anchor:'start'});
    }else if(id==='area'){
      const y=scale(0,d3.max(totals),[bottom,top]);grid(y,left,right);
      svg.append('path').attr('d',d3.area().x(xp).y0(bottom).y1(y)(totals)).attr('fill',colors[0]).attr('fill-opacity',.42);
      svg.append('path').attr('d',d3.line().x(xp).y(y)(totals)).attr('fill','none').attr('stroke',colors[0]).attr('stroke-width',mini?6:3);
      const peak=totals.indexOf(d3.max(totals));
      totals.forEach((z,i)=>dot(x(p[i]),y(z),i===peak?6:3,i===peak?colors[1]:colors[0],p[i]+' · Total '+z));
      label(x(p[peak]),y(totals[peak])-9,fmt(totals[peak]),{anchor:peak===p.length-1?'end':'middle',weight:700,fill:ink});
    }else if(['stacked-area','streamgraph','stacked-columns','percent-stacked'].includes(id)){
      const percent=id==='percent-stacked',stream=id==='streamgraph';
      const layers=d3.stack().keys(d3.range(k.length))
        .offset(percent?d3.stackOffsetExpand:stream?d3.stackOffsetWiggle:d3.stackOffsetNone)(v);
      const y=scale(d3.min(layers.flat(),d=>d[0]),d3.max(layers.flat(),d=>d[1]),[bottom,top]);
      if(percent)y.domain([0,1]);
      if(!stream)grid(y,left,right,percent?d3.format('.0%'):fmt);
      layers.forEach((layer,j)=>{
        if(!bars)svg.append('path').attr('d',d3.area().x(xp).y0(d=>y(d[0])).y1(d=>y(d[1]))(layer))
          .attr('fill',colors[j]).attr('stroke','#fff').attr('stroke-width',mini?2:1).attr('stroke-linejoin','round');
        layer.forEach(([low,high],i)=>{
          const note=point(i,j)+(percent?' · '+d3.format('.1%')(high-low):'');
          if(bars)tip(svg.append('rect').attr('x',x(p[i])).attr('width',x.bandwidth()).attr('y',y(high))
            .attr('height',Math.max(0,y(low)-y(high))).attr('fill',colors[j]).attr('stroke','#fff').attr('stroke-width',.7),note);
          else tip(line(x(p[i]),y(low),x(p[i]),y(high),'transparent',Math.min(35,(right-left)/(p.length-1)),1),note);
        });
      });
    }else{
      const rank=id==='bump',indexed=id==='indexed-lines';
      const values=v.map(row=>row.map((val,j)=>rank?1+row.filter(z=>z>val).length:indexed?val*100/v[0][j]:val));
      const y=rank?d3.scaleLinear().domain([1,k.length]).range([top+8,bottom-5]):scale(d3.min(values.flat()),d3.max(values.flat()),[bottom,top]);
      if(rank){
        k.forEach((_,j)=>{line(left,y(j+1),right,y(j+1));label(left-12,y(j+1)+4,'#'+(j+1),{anchor:'end'})});
      }else grid(y,left,right);
      if(indexed)line(left,y(100),right,y(100),ink,1.8,.6).attr('stroke-dasharray','5 4');
      k.forEach((key,j)=>{
        const ys=values.map(r=>r[j]);
        const trace=d3.line().x(xp).y(y).curve(rank?d3.curveBumpX||d3.curveMonotoneX:d3.curveLinear);
        svg.append('path').attr('fill','none').attr('stroke',colors[j]).attr('stroke-linejoin','round')
          .attr('stroke-width',rank?(mini?7:4):mini?5:2.8).attr('d',trace(ys));
        ys.forEach((z,i)=>dot(x(p[i]),y(z),rank?5.7:i===ys.length-1?5:ys.length>42?2.3:3.6,colors[j],
          point(i,j)+(rank?' · Rank '+z:indexed?' · Index '+fmt(z):''),'white',ys.length>42?.5:1.3));
      });
    }
  }

  function compare(c,id){
    const {rows,svg,d3,W,H,mini,colors}=c;
    const {dot,tip,line,legend,label,scale,fmt,grid}=primitives(c);
    const change=id==='change-bars',slope=id==='slope',grouped=id==='grouped-bar';
    const top=mini?12:slope?48:legend(change?['Increase','Decrease']:['Before','After'])+4;
    const low=H-(mini?12:slope?16:34);
    const values=rows.flatMap(r=>change?[r.after-r.before]:[r.before,r.after]);
    const left=mini?12:slope?165:127,right=W-(mini?12:slope?165:29);
    const xy=scale(d3.min(values),d3.max(values),slope?[low,top]:[left,right],grouped||change);
    const summary=r=>r.label+' · Before '+r.before+' · After '+r.after+' · Change '+fmt(r.after-r.before);
    if(slope){
      label(left,22,'Before',{weight:700});label(right,22,'After',{weight:700});
      const labels=side=>{
        const sorted=rows.slice().sort((a,b)=>b[side]-a[side]);
        const map=new Map();let last=top-20;
        sorted.forEach((r,i)=>{last=Math.min(low-20*(rows.length-i-1),Math.max(last+20,xy(r[side])));map.set(r,last)});
        return map;
      };
      const a=labels('before'),b=labels('after');
      rows.forEach(r=>{
        const u=xy(r.before),v=xy(r.after),col=r.after===r.before?muted:r.after>r.before?colors[0]:colors[1];
        tip(line(left,u,right,v,col,mini?7:3,.85),summary(r));
        dot(left,u,mini?9:5,col,summary(r));dot(right,v,mini?9:5,col,summary(r));
        if(!mini){line(left-16,a.get(r),left-5,u,col,1,.6);line(right+5,v,right+16,b.get(r),col,1,.6)}
        label(left-19,a.get(r)+4,short(r.label,9)+'  '+fmt(r.before),{anchor:'end',fill:ink});
        label(right+19,b.get(r)+4,fmt(r.after)+'  '+short(r.label,9),{anchor:'start',fill:ink});
      });
      return;
    }
    const h=(low-top)/rows.length;
    if(!mini||change)xy.ticks(5).forEach(v=>{
      line(xy(v),top,xy(v),low,rule,v===0?1.5:1,v===0?.75:.15);
      label(xy(v),low+19,fmt(v));
    });
    rows.forEach((r,i)=>{
      const y=top+(i+.5)*h;
      label(left-9,y+4,short(r.label,12),{anchor:'end',fill:ink});
      if(grouped||change){
        (change?[r.after-r.before]:[r.before,r.after]).forEach((z,j)=>{
          const height=h*(change?.62:.33),center=y+(change?0:(j-.5)*h*.38);
          const col=change?(z<0?colors[1]:colors[0]):colors[j];
          if(!z){dot(xy(0),center,2,col,summary(r));return}
          tip(svg.append('rect').attr('x',Math.min(xy(0),xy(z))).attr('y',center-height/2)
            .attr('width',Math.abs(xy(z)-xy(0))).attr('height',height).attr('rx',1.8).attr('fill',col),summary(r));
        });
      }else{
        tip(line(xy(r.before),y,xy(r.after),y,ink,mini?7:3,.55),summary(r));
        dot(xy(r.before),y,mini?11:7,colors[0],summary(r));
        dot(xy(r.after),y,mini?8:5.4,colors[1],summary(r));
      }
    });
  }

  function path(c){
    const {rows,svg,d3,W,H,colors,mini}=c;
    const {dot,line,label,scale,fmt,grid,tip}=primitives(c);
    const l=mini?17:72,r=W-(mini?16:49),t=mini?16:41,b=H-(mini?17:49);
    const x=scale(...d3.extent(rows,d=>d.x),[l,r]),y=scale(...d3.extent(rows,d=>d.y),[b,t]);
    grid(y,l,r);
    if(!mini)x.ticks(6).forEach(z=>{line(x(z),t,x(z),b,rule,1,.12);label(x(z),b+18,fmt(z))});
    label(l,16,'Y',{anchor:'start',weight:700});label(r,b+37,'X',{anchor:'end',weight:700});
    rows.slice(1).forEach((pt,i)=>{
      const prev=rows[i],u=x(prev.x),v=y(prev.y),a=x(pt.x),z=y(pt.y);
      const col=d3.interpolateRgb(colors[0],colors[2])(i/Math.max(1,rows.length-2));
      const note=prev.period+' to '+pt.period;
      tip(line(u,v,a,z,col,mini?6:3,.93),note);
      if(Math.hypot(a-u,z-v)>25)tip(svg.append('path').attr('d','M-5,-5L6,0L-5,5Z')
        .attr('transform','translate('+((u+a)/2)+','+((v+z)/2)+') rotate('+(Math.atan2(z-v,a-u)*180/Math.PI)+')').attr('fill',col),note);
    });
    rows.forEach((row,i)=>{
      const end=i===rows.length-1, start=i===0;
      dot(x(row.x),y(row.y),mini?9:end||start?7:4.5,end?colors[1]:colors[0],row.period+' · X '+row.x+' · Y '+row.y);
      if(start||end)label(x(row.x),y(row.y)-12,(start?'Start · ':'End · ')+short(row.period,8),{anchor:x(row.x)>W/2?'end':'start',weight:700,fill:ink});
    });
  }

  // Describe the quantity the chart actually encodes. A peak in one component
  // need not be the peak of the stack, nor the highest indexed result.
  function describeTime(id,rows){
    const n=value=>value.toLocaleString('en-US',{maximumSignificantDigits:6});
    const {periods,keys,values}=matrix(rows);
    const last=periods.length-1;
    const peak=data=>data.indexOf(Math.max(...data));
    const totals=values.map(row=>row.reduce((sum,value)=>sum+value,0));
    if(['stacked-area','stacked-columns','area','streamgraph'].includes(id)){
      const i=peak(totals);
      return 'The combined total reaches its maximum of '+n(totals[i])+' in '+periods[i]+
        (totals.filter(t=>t===totals[i]).length>1?' (tied).':'.');
    }
    if(id==='percent-stacked'){
      const k=peak(values[last]);
      const share=i=>n(100*values[i][k]/totals[i])+'%';
      return keys[k]+' accounts for '+share(last)+' of the total in '+periods[last]+
        ', compared with '+share(0)+' in '+periods[0]+'.';
    }
    if(id==='bump'){
      const first=keys[peak(values[0])],end=keys[peak(values[last])];
      return first===end?first+' ranks first in both '+periods[0]+' and '+periods[last]+'.':
        first+' led in '+periods[0]+'. '+end+' leads in '+periods[last]+'.';
    }
    if(id==='indexed-lines'){
      const levels=values[last].map((end,k)=>100*end/values[0][k]);
      const k=peak(levels);
      return keys[k]+' ends at an index of '+n(levels[k])+' in '+periods[last]+
        ', relative to 100 in '+periods[0]+' ('+n(values[0][k])+' to '+n(values[last][k])+').';
    }
    const change=values[last].map((end,k)=>Math.abs(end-values[0][k]));
    const k=peak(change);
    if(!change[k])return 'Every series ends at its starting value. Check intermediate periods for fluctuations.';
    return keys[k]+' moves from '+n(values[0][k])+' in '+periods[0]+' to '+
      n(values[last][k])+' in '+periods[last]+'.';
  }
  function describeTrajectory(rows){
    const point=r=>r.period+' (X '+r.x+', Y '+r.y+')';
    return 'The path starts at '+point(rows[0])+' and ends at '+point(rows[rows.length-1])+'.';
  }
  function add(shape,id,name,question,when,avoid,read,alternative){
    globalThis.Atlas.register({id,name,family:shape==='series'?'Time':'Change',shape,...source[shape],
      question,when,avoid,read,alternative,
      validate:rows=>validate(id,shape,rows),
      ...(shape==='series'?{describe:rows=>describeTime(id,rows)}:shape==='trajectory'?{describe:describeTrajectory}:{}),
      draw:c=>shape==='series'?ordered(c,id):shape==='paired'?compare(c,id):path(c)});
  }
  const time=(...args)=>add('series',...args), pair=(...args)=>add('paired',...args);
  time('multi-line','Multi-line chart','Which acquisition channels accelerated?',
    'Compare a few metrics in the same units at regular intervals. Order rows from earliest to latest.',
    'Many crossing lines hide the pattern. Split them into panels.',
    'Each line follows one channel. Height gives its value at each period.','small-multiples');
  time('area','Area chart','When did total order volume peak?',
    'Emphasize the size of one total over equally spaced periods. Groups must be disjoint and additive.',
    'Never sum rates, overlapping audiences or stock balances across groups without checking additivity.',
    'The top edge gives the sum across series for each period. Fill runs down to zero.','stacked-area');
  time('stacked-area','Stacked area','Did the source of growth shift?',
    'Show additive volumes and the total together for disjoint categories over ordered periods.',
    'Changing baselines obscure small differences within upper layers. Do not stack rates.',
    'The thickness of each band gives its value. The outer edge shows the total.','percent-stacked');
  time('streamgraph','Streamgraph','When did each channel have its moment?',
    'Show broad waves in nonnegative, additive volumes over equally spaced periods.',
    'The moving baseline makes exact values hard to compare. Avoid for targets and accounting.',
    'Follow the thickness of a ribbon. Its vertical position has no quantitative meaning.','stacked-area');
  time('small-multiples','Small multiples','Which channels follow a different pattern?',
    'Separate overlapping series while preserving equal scales and common time intervals.',
    'Different units or vastly different magnitudes may call for indices first.',
    'Compare heights across aligned panels using the common scale. Each line has its own zero baseline.','indexed-lines');
  time('bump','Bump chart','Who took the lead in weekly orders?',
    'Track ordinal position among a stable set of competitors over ordered periods.',
    'Ranks hide the size of gaps. Resolve ties explicitly before using this view.',
    'Rank one is highest. A crossing means the order changed between observations.','multi-line');
  time('horizon','Horizon chart','Where did sustained demand spikes occur?',
    'Scan many nonnegative series with a shared scale and evenly spaced observations.',
    'Folded bands require explanation. For precise readings prefer small multiples.',
    'Three equal bands fold onto one strip. Darker fills indicate higher bands. Inspect points for values.','small-multiples');
  time('indexed-lines','Indexed lines','Which channel grew fastest from its own starting point?',
    'Compare relative growth from a meaningful common period, with strictly positive starting values.',
    'Tiny or anomalous starting values can exaggerate growth. Show absolute levels alongside.',
    'All series start at 100. An index of 120 means a 20% increase from that series’ start.','multi-line');
  time('stacked-columns','Stacked columns','How did weekly order totals break down?',
    'Show totals and their nonnegative, mutually exclusive contributions for discrete periods.',
    'Do not stack overlapping populations or percentages with separate denominators.',
    'Column height gives the total. Segment height gives its contribution.','percent-stacked');
  time('percent-stacked','100% stacked columns','How did our channel mix change?',
    'Compare shares of a complete, disjoint total even when the overall volume changes.',
    'Equal heights hide changes in total volume. A period with zero total has no shares.',
    'Each column represents 100% of its period. Segment height is the series value divided by that total.','stacked-columns');
  pair('slope','Slope chart','Which markets changed direction after launch?',
    'Follow a small set of matched groups between two comparable snapshots.',
    'Crossings can obscure groups. Two observations cannot establish a trend or a cause.',
    'Each connector links the same group. Its direction shows the sign of the change.','dumbbell');
  pair('dumbbell','Dumbbell chart','Where is the widest before-and-after gap?',
    'Compare paired values in the same units across several named groups.',
    'A short gap may be within uncertainty. This view does not establish statistical significance.',
    'Read positions on the common scale. The distance between the dots is the absolute gap.','change-bars');
  pair('grouped-bar','Grouped bars','How large were regional sales in each period?',
    'Compare two absolute quantities per group using a shared zero baseline.',
    'Small differences are hard to compare when totals are large. Use a change chart.',
    'Bar lengths show signed levels measured from zero, with a pair for each market.','dumbbell');
  pair('change-bars','Diverging change bars','Where did sales rise or fall most?',
    'Compare absolute changes in a common unit, centred on zero.',
    'The chart hides starting levels. Differences in rates are points rather than relative changes.',
    'After minus before. Negative changes extend left and positive changes right.','grouped-bar');
  add('trajectory','connected-scatter','Connected scatterplot','How did spend and sales move together over time?',
    'Follow two continuous measures for one entity. Supply observations in chronological order.',
    'Crossing paths can hide sequence. A loop does not imply causation. Reshape to series for a time view.',
    'Each point pairs X and Y for one period. Arrows trace the sequence from start to end.','multi-line');
})();
