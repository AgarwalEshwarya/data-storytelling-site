/* Atlas v1. Original layouts for grouped amounts, directed links, grids and daily observations. */
(() => {
  'use strict';
  const tau = Math.PI * 2;
  const ink = '#16392f', muted = '#50675f', pale = '#dce5df', paper = '#fffef9';
  const unique = (rows, key) => [...new Set(rows.map(d => d[key]))];
  const show = n => Number(n.toPrecision(7)).toLocaleString('en-US', { maximumSignificantDigits: 7 });
  const cut = (s, n) => s.length > n ? s.slice(0, n-1) + '…' : s;
  const fit = (s, w, size=13) => cut(s, Math.max(1, Math.floor(w/(size*.65))));
  const pt = (a,r) => [Math.sin(a)*r,-Math.cos(a)*r];
  function contrast(d3, color) {
    const c = d3.rgb(color);
    const l = [c.r,c.g,c.b].map(n => n/255 <= .04045 ? n/3294.6 : Math.pow((n/255+.055)/1.055,2.4));
    return .2126*l[0]+.7152*l[1]+.0722*l[2] > .179 ? '#111' : '#fff';
  }
  function check(rows, fields, limit, allowNegative=false) {
    if (!rows.length || rows.length > limit) throw Error('Provide between 1 and '+limit+' rows for this view.');
    const seen = new Set();
    let magnitude = 0;
    for (const r of rows) {
      const key = JSON.stringify(fields.map(k=>r[k]));
      if (seen.has(key)) throw Error('Duplicate '+fields.join(' / ')+'. Resolve duplicate keys before plotting.');
      seen.add(key);
      if (!Number.isFinite(r.value) || (!allowNegative && r.value < 0)) throw Error('Use finite '+(allowNegative?'':'non-negative ')+'values.');
      magnitude += Math.abs(r.value);
    }
    if (!Number.isFinite(magnitude)) throw Error('Rescale the values. Their absolute sum overflows.');
    return magnitude;
  }
  function describeGroups(rows,id,shape){
    if(!rows.length)return 'No observations available.';
    const groups=new Map();
    let total=0;
    for (const r of rows){
      const label=shape==='hierarchy' ? r.group : id==='force-network'
        ? JSON.stringify([r.source,r.target].sort()) : r.target;
      groups.set(label,(groups.get(label)||0)+r.value);
      total+=r.value;
    }
    const highest=Math.max(...groups.values());
    const leaders=[...groups].filter(d=>d[1]===highest);
    const first=leaders[0][0];
    const tied=leaders.length>1?'joint ':'';
    if(shape==='hierarchy')return first+' has the '+tied+'largest group total, '+show(highest)+' out of '+show(total)+' across all groups.';
    if(id==='force-network')return JSON.parse(first).join(' and ')+' have the '+tied+'largest combined link weight ('+show(highest)+'), adding both directions.';
    return first+' has the '+tied+'largest incoming total, '+show(highest)+' out of '+show(total)+' across the supplied links.';
  }
  function register(family,shape,keys,sample,validate,entries){
    for(const [id,name,question,when,avoid,read,alternative,draw] of entries){
      globalThis.Atlas.register({id,name,family,shape,fields:[...keys,'value'],numeric:['value'],
        sample,question,when,avoid,read,alternative,validate,draw,
        ...(['hierarchy','links'].includes(shape)?{describe:rows=>describeGroups(rows,id,shape)}:{})});
    }
  }

  const products = [
    ['Courses',['Spanish',89],['French',52],['German',45],['Italian',32],['English',95]],
    ['Practice',['Reviews',56],['Quizzes',26],['Dialogs',45],['Flashcards',36]],
    ['Community',['Feedback',34],['Groups',27],['Challenges',19],['Events',13]],
    ['Coaching',['Tutoring',69],['Workshops',13],['Clinics',17]]
  ].flatMap(([group,...items])=>items.map(([label,value])=>({group,label,value})));
  function treeData({d3,rows}){
    const children = unique(rows,'group').map((group,index)=>({index,label:group,
      children:rows.filter(r=>r.group===group).map((r,j)=>({...r,index,j}))}));
    return d3.hierarchy({label:'Total',children}).sum(d=>d.value||0);
  }
  function treeInk(ctx,d){
    if(!d.depth) return ink;
    const color=ctx.colors[d.data.index%ctx.colors.length];
    return d.depth===1 ? color : ctx.d3.interpolateRgb(color,paper)(.08+.115*(d.data.j%5));
  }
  const hierarchyTip = d => (d.depth===2 ? d.data.group+' / ' : '')+d.data.label+' · '+show(d.value);
  function rectangles(ctx, stack){
    const {svg,d3,W,H,mini,mark,text}=ctx, root=treeData(ctx);
    if(stack) d3.partition().size([W-32,H-30]).padding(2)(root);
    else d3.treemap().size([W-32,H-30]).paddingTop(mini?4:24).paddingInner(3)
      .paddingBottom(4).paddingLeft(4).paddingRight(4)(root.sort((a,b)=>b.value-a.value));
    const rects = svg.append('g').attr('transform','translate(16,15)').selectAll('rect')
      .data(root.descendants().filter(d=>stack||d.depth)).enter().append('rect')
      .attr('x',d=>d.x0).attr('y',d=>d.y0).attr('width',d=>d.x1-d.x0)
      .attr('height',d=>d.y1-d.y0).attr('rx',stack?2:4)
      .attr('fill',d=>!stack&&d.depth===1?d3.interpolateRgb(treeInk(ctx,d),paper)(.79):treeInk(ctx,d));
    mark(rects,hierarchyTip);
    if(mini)return;
    rects.each(d=>{
      const w=d.x1-d.x0,h=d.y1-d.y0;
      if(w<27 || h<20)return;
      const band=!stack&&d.depth===1, size=d.depth===2?13:14;
      const x=16+(d.x0+d.x1)/2, y=15+d.y0+(band?16:h/2+4);
      const fill=band?ink:contrast(d3,treeInk(ctx,d));
      const value=show(d.value), both=d.data.label+' · '+value;
      const label=band ? both : d.data.label;
      const twoLines=!band&&h>41&&w>Math.max(35,value.length*9+8);
      if(w>40)text(x,y-(twoLines?9:0),fit(label,w-6,size),{size,weight:600,fill});
      if(twoLines || w<=40&&w>value.length*9+3)text(x,y+(w>40?10:0),value,{size:12,fill});
    });
  }
  function sunburst(ctx) {
    const {svg,d3,W,H,mark,text,mini}=ctx,root=treeData(ctx);
    d3.partition().size([tau,3])(root);
    const arc=d3.arc().startAngle(d=>d.x0).endAngle(d=>d.x1)
      .innerRadius(d=>d.depth===1?54:110).outerRadius(d=>d.depth===1?107:165)
      .padAngle(d=>Math.min(.012,(d.x1-d.x0)/5)).padRadius(120).cornerRadius(2);
    const slices=svg.append('g').attr('transform','translate('+W/2+','+H/2+')').selectAll('path')
      .data(root.descendants().slice(1)).enter().append('path').attr('d',arc).attr('fill',d=>treeInk(ctx,d));
    mark(slices,hierarchyTip);
    if(mini)return;
    text(W/2,H/2-6,'Total',{size:13,fill:muted});
    text(W/2,H/2+17,fit(show(root.value),90,17),{size:17,weight:700});
    for(const d of root.children){
      if(d.x1-d.x0<.37)continue;
      const [x,y]=pt((d.x0+d.x1)/2,82), fill=contrast(d3,treeInk(ctx,d));
      text(W/2+x,H/2+y+4,fit(show(d.value),Math.min(49,60*(d.x1-d.x0))),{size:13,weight:700,fill});
    }
    legend(ctx, root.children.map(d=>[d.data.label,treeInk(ctx,d)]));
  }
  function legend({svg,text,W,H},pairs){
    pairs.forEach(([name,col],i)=>{
      const x=i<4?12:W-133, y=H/2-42+28*(i%4);
      svg.append('circle').attr('cx',x+6).attr('cy',y-4).attr('r',5).attr('fill',col);
      text(x+17,y,cut(name,13),{size:13,anchor:'start',fill:ink});
    });
  }
  function packing(ctx){
    const {svg,d3,W,H,mini,mark,text}=ctx,root=treeData(ctx).sort((a,b)=>b.value-a.value);
    d3.pack().size([W,H-12]).padding(4)(root);
    const dots=svg.selectAll('circle').data(root.descendants().slice(1)).enter().append('circle')
      .attr('cx',d=>d.x).attr('cy',d=>d.y+6).attr('r',d=>d.r).attr('fill',d=>treeInk(ctx,d))
      .attr('fill-opacity',d=>d.depth===1?.12:1).attr('stroke',d=>d.depth===1?treeInk(ctx,d):'none');
    mark(dots,hierarchyTip);
    if(mini)return;
    for(const d of root.leaves())if(d.r>18){
      const fill=contrast(d3,treeInk(ctx,d));
      if(d.r>=26)text(d.x,d.y+3,fit(d.data.label,d.r*1.7,12),{size:12,fill});
      text(d.x,d.y+(d.r>=26?18:10),fit(show(d.value),d.r*1.6,13),{size:13,weight:700,fill});
    }
    legend(ctx,root.children.map(d=>[d.data.label,treeInk(ctx,d)]));
  }
  function dendrogram(ctx,radial){
    const {d3,W,H,svg,text,mini,mark}=ctx,root=treeData(ctx);
    const n=root.leaves().length;
    if(radial)d3.cluster().size([tau,134]).separation((a,b)=>a.parent===b.parent?1:1.45)(root);
    else d3.tree().size([H-14,mini?574:444]).separation((a,b)=>a.parent===b.parent?1:1.4)(root);
    const layer=svg.append('g').attr('transform',radial?'translate('+W/2+','+H/2+')':'translate(30,7)');
    const link=radial ? d3.linkRadial().angle(d=>d.x).radius(d=>d.y):d3.linkHorizontal().x(d=>d.y).y(d=>d.x);
    layer.selectAll('path').data(root.links()).enter().append('path').attr('d',link)
      .attr('fill','none').attr('stroke',l=>treeInk(ctx,l.target))
      .attr('stroke-width',d=>d.source.depth?(mini?3:1.8):(mini?5:3)).attr('opacity',.78);
    const dots=layer.selectAll('circle').data(root.descendants()).enter().append('circle')
      .attr('transform',d=>'translate('+(radial?pt(d.x,d.y):[d.y,d.x])+')')
      .attr('r',d=>d.depth===0?10:d.depth===1?8:mini?6:4.6)
      .attr('fill',d=>treeInk(ctx,d)).attr('stroke',paper).attr('stroke-width',1.4);
    mark(dots,hierarchyTip);
    if(mini)return;
    if(radial){
      legend(ctx,root.children.map(d=>[d.data.label,treeInk(ctx,d)]));
      const lastY=[-1e3,-1e3];
      const labels=root.leaves().map(d=>({d,xy:pt(d.x,149)})).sort((a,b)=>a.xy[1]-b.xy[1]);
      for(const {d,xy:[x,y]} of labels){
        const side=Number(x>=0);
        if(y-lastY[side]<15 || Math.abs(y)<63) continue;
        lastY[side]=y;
        text(W/2+x,H/2+y+4,cut(d.data.label,11),{anchor:side?'start':'end',size:12,fill:ink});
      }
    }else{
      for(const d of root.descendants().slice(1)){
        if(d.depth===1){
          text(30+d.y,7+d.x-12,cut(d.data.label,19),{size:13,weight:700});
        }else if(n<=18){
          text(42+d.y,11+d.x,cut(d.data.label+' · '+show(d.value),18),{anchor:'start',size:12});
        }
      }
    }
  }
  register('Hierarchy','hierarchy',['group','label'],products,rows=>{
    if(!check(rows,['group','label'],48)||rows.some(r=>r.value===0))throw Error('Provide strictly positive leaf amounts for every group.');
    if(unique(rows,'group').length>8)throw Error('Limit the hierarchy to eight parent groups.');
  },[
    ['treemap','Treemap','Which products account for most usage?','Compare many positive parts within a small set of groups.','Avoid overlapping categories or tiny differences that require a common baseline.','Rectangle area represents the leaf amount. Color groups related items.','icicle',c=>rectangles(c,false)],
    ['sunburst','Sunburst','Which branches make up the largest share of activity?','Show nested shares while preserving the path from the whole to the item.','Avoid comparing areas across rings. Outer rings have more space.','Start at the center. Angular span represents share of the total, with each outer arc inside its parent span.','icicle',sunburst],
    ['icicle','Icicle','How is the total divided, first by group and then by item?','Compare nested shares on a common horizontal scale.','Avoid mixing counts with rates or counting the same item twice.','Read downward from the total. Width encodes amount at every level.','treemap',c=>rectangles(c,true)],
    ['circle-pack','Circle packing','Where are the largest individual products concentrated?','Give dominant items visual prominence within groups.','Avoid estimating group totals from outer circles. Packing introduces gaps.','Only filled leaf areas encode amounts. Outlines enclose the parent groups.','treemap',packing],
    ['tree','Tidy tree','Which product belongs to which family?','Explain structure, ownership or category membership.','Avoid using branch length or node size to compare amounts.','Trace a path from the total through each group to its items. Inspect a node for its sum.','icicle',c=>dendrogram(c,false)],
    ['radial-cluster','Radial cluster','How do product families branch out from the catalog?','Fan out a broad hierarchy with leaves at one radius.','Avoid inferring quantitative distance or relationships from neighboring leaf positions.','Follow the colored branches from the root. Node placement shows membership, not magnitude.','tree',c=>dendrogram(c,true)]
  ]);

  const stations=['Search','Learn','Explore','Practice','Review','Connect','Profile','Support'];
  const paths=[[0,1,540],[0,2,328],[0,6,146],[1,3,405],[1,2,148],[1,4,213],[2,5,297],[2,1,147],[2,6,61],[3,4,331],[3,5,169],[4,1,229],[4,5,72],[5,6,136],[5,7,60],[6,7,63],[6,1,167],[7,0,80]];
  const journeys=paths.map(([a,b,value])=>({source:stations[a],target:stations[b],value}));
  const names=rows=>[...new Set(rows.flatMap(d=>[d.source,d.target]))];
  const journeyTip=r=>r.source+' → '+r.target+' · '+show(r.value);
  function flow(ctx, circular){
    const {d3,svg,rows,W,H,mini,colors,mark,text}=ctx;
    const all=names(rows);
    const links=rows.map(d=>({...d}));
    const total=d3.sum(links,d=>d.value);
    const group=(id,role)=>links.filter(d=>d[role]===id).sort((a,b)=>{
      const key=role==='source'?'target':'source';
      return all.indexOf(a[key])-all.indexOf(b[key]);
    });
    const sets=(role)=>all.map((id,i)=>{
      const outgoing=role==='target'?[]:group(id,'source'),incoming=role==='source'?[]:group(id,'target');
      return {id,outgoing,incoming,value:d3.sum([...outgoing,...incoming],d=>d.value),color:colors[i%colors.length]};
    }).filter(d=>d.value);
    const sides=circular?[sets('both')]:[sets('source'),sets('target')];
    const count=Math.max(...sides.map(a=>a.length)), gap=circular?.038:Math.min(11,85/count);
    const span=circular?tau:(mini?330:286);
    const scale=(span-gap*(count-(circular?0:1)))/(circular?2:1);
    sides.forEach((groups,index)=>{
      let cursor=circular?gap/2:(H-span+(count-groups.length)*gap)/2+(!mini?10:0);
      for(const g of groups){
        g.start=cursor;
        for(const r of g.outgoing){
          r.a=cursor;r.color=g.color;r.width=r.value/total*scale;cursor+=r.width;
        }
        for(const r of g.incoming){
          r.b=cursor;cursor+=r.value/total*scale;
        }
        g.end=cursor;cursor+=gap;g.index=index;
      }
    });
    if(circular){
      const layer=svg.append('g').attr('transform','translate('+W/2+','+H/2+')');
      const r=139, q=128;
      function ribbon(d){
        const {a,b,width:w}=d;
        return 'M'+pt(a,r)+' A'+r+','+r+' 0 0 1 '+pt(a+w,r)+' Q0,0 '+pt(b,q)+' L'+pt(b+w/2,r)+' L'+pt(b+w,q)+' Q0,0 '+pt(a,r)+'Z';
      }
      const ribbons=layer.selectAll('.ribbon').data(links).enter().append('path').attr('d',ribbon)
        .attr('fill',d=>d.color).attr('opacity',.67).attr('stroke',paper).attr('stroke-width',.65);
      mark(ribbons,journeyTip);
      const arc=d3.arc().innerRadius(141).outerRadius(156).startAngle(d=>d.start).endAngle(d=>d.end).cornerRadius(3);
      const arcs=layer.selectAll('.outer').data(sides[0]).enter().append('path').attr('d',arc).attr('fill',d=>d.color);
      mark(arcs,d=>d.id+' · inbound + outbound '+show(d.value));
      if(!mini){
        const labels=sides[0].map(d=>({d,xy:pt((d.start+d.end)/2,168)})).sort((a,b)=>a.xy[1]-b.xy[1]);
        const prev=[-1e3,-1e3];
        for(const {d,xy:[x,y]} of labels){
          const i=Number(x>=0);
          if(y-prev[i]<16)continue;
          prev[i]=y;
          text(W/2+x,H/2+y+4,cut(d.id,14),{anchor:i?'start':'end',size:13});
        }
      }
    }else{
      const left=mini?44:126,right=W-left;
      const ribbons=svg.append('g').selectAll('path').data(links).enter().append('path')
        .attr('d',d=>'M'+left+','+(d.a+d.width/2)+' C'+(W*.49)+','+(d.a+d.width/2)+' '+(W*.51)+','+(d.b+d.width/2)+' '+right+','+(d.b+d.width/2))
        .attr('stroke',d=>d.color).attr('stroke-width',d=>d.width).attr('opacity',.58).attr('fill','none');
      mark(ribbons,journeyTip);
      const nodes=svg.append('g').selectAll('rect').data(sides.flat()).enter().append('rect')
        .attr('x',d=>d.index?right:left-12).attr('width',12).attr('y',d=>d.start)
        .attr('height',d=>d.end-d.start).attr('rx',2).attr('fill',d=>d.color);
      mark(nodes,d=>d.id+(d.index?' · received ':' · sent ')+show(d.value));
      if(!mini){
        text(left-6,22,'FROM',{size:12,anchor:'end',fill:muted,weight:600});
        text(right+6,22,'TO',{size:12,anchor:'start',fill:muted,weight:600});
        sides.forEach(groups=>{
          let y=-100;
          for(const d of groups){
            const yc=(d.start+d.end)/2;
            if(yc-y<15)continue;
            text(d.index?right+19:left-19,yc+4,cut(d.id,12),{anchor:d.index?'start':'end',size:13});
            y=yc;
          }
        });
      }
    }
  }
  function arcDiagram({d3,svg,W,H,rows,colors,mark,mini,text}){
    const all=names(rows), x=d3.scalePoint().domain(all).range([47,W-47]), max=d3.max(rows,d=>d.value);
    const y=H/2;
    const arcs=svg.append('g').selectAll('path').data(rows).enter().append('path')
      .attr('d',d=>{
        const a=x(d.source),b=x(d.target),h=Math.sign(a-b)*Math.sqrt(Math.abs(b-a)/(W-94))*192;
        return 'M'+a+','+y+' C'+a+','+(y+h)+' '+b+','+(y+h)+' '+b+','+y;
      }).attr('stroke',d=>colors[all.indexOf(d.source)%colors.length])
      .attr('stroke-width',d=>d.value/max*14).attr('opacity',.76).attr('fill','none');
    mark(arcs,journeyTip);
    const dots=svg.append('g').selectAll('circle').data(all).enter().append('circle')
      .attr('cx',x).attr('cy',y).attr('r',mini?12:8).attr('stroke',paper).attr('stroke-width',2)
      .attr('fill',(d,i)=>colors[i%colors.length]);
    mark(dots,d=>d+' · outbound '+show(d3.sum(rows.filter(r=>r.source===d),r=>r.value)));
    if(!mini)all.forEach(d=>text(x(d),y+23,fit(d,x.step()-6,12),{size:12,weight:600}));
  }
  function network({d3,rows,svg,W,H,colors,text,mini,mark}){
    const all=names(rows);
    const merge=new Map();
    for(const row of rows){
      const [i,j]=[all.indexOf(row.source),all.indexOf(row.target)].sort((a,b)=>a-b);
      const key=i+'-'+j;
      if(!merge.has(key))merge.set(key,{source:i,target:j,value:0});
      merge.get(key).value+=row.value;
    }
    const links=[...merge.values()],nodes=all.map((id,i)=>({id,i,x:Math.sin(i*tau/all.length)*160,y:Math.cos(i*tau/all.length)*90}));
    const sim=d3.forceSimulation(nodes).stop().force('links',d3.forceLink(links).distance(105))
      .force('repel',d3.forceManyBody().strength(-840)).force('collision',d3.forceCollide(49))
      .force('center',d3.forceCenter(0,0));
    for(let i=0;i<180;i++)sim.tick();
    const x=d3.scaleLinear().domain(d3.extent(nodes,d=>d.x)).range([62,W-62]);
    const y=d3.scaleLinear().domain(d3.extent(nodes,d=>d.y)).range([33,H-33]);
    const max=d3.max(links,d=>d.value);
    const edges=svg.append('g').selectAll('line').data(links).enter().append('line')
      .attr('x1',d=>x(d.source.x)).attr('x2',d=>x(d.target.x)).attr('y1',d=>y(d.source.y)).attr('y2',d=>y(d.target.y))
      .attr('stroke',ink).attr('opacity',.48).attr('stroke-width',d=>14*(d.value/max));
    mark(edges,d=>d.source.id+' ↔ '+d.target.id+' · '+show(d.value)+' combined');
    const dots=svg.append('g').selectAll('circle').data(nodes).enter().append('circle')
      .attr('cx',d=>x(d.x)).attr('cy',d=>y(d.y)).attr('r',mini?20:15).attr('stroke',paper).attr('stroke-width',2.5)
      .attr('fill',d=>colors[d.i%colors.length]);
    mark(dots,d=>d.id+' · total incident '+show(d3.sum(rows.filter(r=>r.source===d.id||r.target===d.id),r=>r.value)));
    if(!mini)for(const d of nodes)text(x(d.x),y(d.y)+28,cut(d.id,13),{size:12,weight:700});
  }
  function adjacency(ctx){
    const all=names(ctx.rows);
    grid({...ctx,rows:ctx.rows.map(r=>({row:r.source,column:r.target,value:r.value}))},false,all);
  }
  register('Flow','links',['source','target'],journeys,rows=>{
    if(!check(rows,['source','target'],132)||rows.some(r=>r.value===0))throw Error('Use strictly positive link amounts.');
    if(names(rows).length>12)throw Error('Use up to twelve distinct nodes.');
    if(rows.some(r=>r.source===r.target))throw Error('Use links between distinct nodes. Separate self-links for review.');
  },[
    ['sankey','Sankey','Which parts of the product send users to practice?','Compare a single transition between two stages measured in the same unit.','Avoid treating repeated events as unique users or inferring journeys across multiple steps.','Read from left to right. Link thickness is the amount sent. Node height sums the adjoining links.','adjacency',c=>flow(c,false)],
    ['chord','Directed chord','Which destinations exchange the most traffic?','Show exchanges among a small set of peers with both incoming and outgoing links.','Avoid dense flows or precise ranking. Each transfer contributes to both endpoint totals.','Follow a ribbon from its colored source to its pointed destination. Outer arcs sum arrivals and departures.','sankey',c=>flow(c,true)],
    ['arc-diagram','Arc diagram','Where do visitors skip steps or move back?','Show connections across a meaningful node order. Order rows so nodes first appear in sequence.','Avoid treating longer arcs as heavier flows or assigning meaning to arbitrary order.','Top arcs move right, bottom arcs move left. Width encodes amount. Color marks the origin.','adjacency',arcDiagram],
    ['force-network','Force network','Which product areas are tightly connected?','Look for linked neighborhoods when direction is secondary.','Avoid reading physical distance as affinity or treating node positions as stable across updates.','Line thickness adds both directions. Each circle is a node. The layout is exploratory.','chord',network],
    ['adjacency','Adjacency matrix','Where are transitions concentrated across every pair?','Compare many directed links without crossings.','Avoid interpreting blank cells as measured zeros. Omitted links may be unknown.','Rows send to columns. Darker cells represent larger link values.','sankey',adjacency]
  ]);

  const weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const activity=weekdays.flatMap((row,i)=>Array.from({length:12},(_,j)=>({
    row,column:String(j*2).padStart(2,'0'),
    value:Math.round(2+65*Math.exp(-((j-8+i*.35)**2)/4)+28*Math.exp(-((j-3-i*.4)**2)/2)+9*(1+Math.sin(i*3+j*2)))
  })));
  function ramp(ctx){
    const {d3,rows}=ctx;
    const max=d3.max(rows,r=>r.value);
    const palette=d3.interpolateRgbBasis(['#e5f3e8','#a6ded0','#44ac9d','#097465','#06332d']);
    return v=>palette(max?v/max:0);
  }
  function grid(ctx,bubble,all){
    const {svg,d3,rows,text,mini,mark,W,H}=ctx;
    const ys=all||unique(rows,'row'),xs=all||unique(rows,'column');
    const margin=mini?16:104;
    const x=d3.scaleBand().domain(xs).range([margin,W-18]).padding(.065);
    const y=d3.scaleBand().domain(ys).range([mini?12:40,H-(mini?12:38)]).padding(.07);
    const w=x.bandwidth(),h=y.bandwidth(),max=d3.max(rows,r=>r.value);
    const color=ramp(ctx);
    let cells;
    if(bubble){
      const radius=Math.min(w,h)/2;
      cells=svg.append('g').selectAll('circle').data(rows).enter().append('circle')
        .attr('cx',d=>x(d.column)+w/2).attr('cy',d=>y(d.row)+h/2)
        .attr('r',d=>d.value?radius*Math.sqrt(d.value/max):2)
        .attr('fill',d=>d.value?color(d.value):'none').attr('stroke',d=>d.value?'#128971':'#81948c');
    }else{
      cells=svg.append('g').selectAll('rect').data(rows).enter().append('rect')
        .attr('x',d=>x(d.column)).attr('y',d=>y(d.row)).attr('width',w).attr('height',h)
        .attr('rx',Math.min(5,w*.12,h*.12)).attr('fill',d=>color(d.value)).attr('stroke','#ceded4').attr('stroke-width',.6);
    }
    mark(cells,d=>d.row+(all?' → ':' / ')+d.column+' · '+show(d.value));
    if(mini)return;
    ys.forEach(s=>text(margin-7,y(s)+h/2+4,cut(s,11),{anchor:'end',size:12}));
    xs.forEach(s=>text(x(s)+w/2,27,fit(s,w,12),{size:12}));
    if(!bubble)for(const d of rows)if(w>show(d.value).length*8+5 && h>16){
      text(x(d.column)+w/2,y(d.row)+h/2+4,show(d.value),{size:12,fill:contrast(d3,color(d.value))});
    }
    text(margin,H-12,(bubble?'Area':'Shade')+' scale · 0 to '+show(max)+'     /     Blank = no observation',{size:12,fill:muted,anchor:'start'});
  }
  register('Matrix','matrix',['row','column'],activity,rows=>{
    check(rows,['row','column'],320);
    if(unique(rows,'column').length>20||unique(rows,'row').length>16)throw Error('Limit the grid to 16 rows and 20 columns.');
  },[
    ['heatmap','Heatmap','Which days and time slots see peak activity?','Look for clusters in a rectangular table of non-negative values. Keep like units across cells.','Avoid mixing denominators or treating missing cells as zero.','Read row and column labels in input order. Darker cells mean higher values.','bubble-matrix',c=>grid(c,false)],
    ['bubble-matrix','Bubble matrix','Where is demand concentrated by day and time slot?','Highlight the largest intersections while retaining the full grid.','Avoid comparing nearly equal quantities by area.','Circle area represents value. An empty ring marks zero. A blank position has no observation.','heatmap',c=>grid(c,true)]
  ]);
  const day=86400000;
  const daily=Array.from({length:365},(_,i)=>({
    date:new Date(Date.UTC(2026,0,1)+i*day).toISOString().slice(0,10),
    value:Math.round((112+43*Math.sin(i/18)+29*Math.cos(i/7.9)+32*Math.cos(i*2.78))*((i+3)%7>4?.41:1))
  }));
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function calendar(ctx,round){
    const {d3,W,H,svg,rows,text,mini,mark,colors}=ctx;
    const year=Number(rows[0].date.slice(0,4)),start=Date.UTC(year,0,1), count=(Date.UTC(year+1,0,1)-start)/day;
    const offset=(new Date(start).getUTCDay()+6)%7;
    const color=ramp(ctx),max=d3.max(rows,d=>d.value);
    const points=rows.map(d=>({...d,i:(Date.parse(d.date)-start)/day}));
    let cells;
    if(round){
      const a=tau/count,group=svg.append('g').attr('transform','translate('+W/2+','+H/2+')');
      group.append('circle').attr('r',61).attr('fill','none').attr('stroke',pale);
      const arc=d3.arc().startAngle(d=>d.i*a).endAngle(d=>(d.i+.88)*a)
        .innerRadius(61).outerRadius(d=>61+(max?d.value/max*92:0));
      cells=group.selectAll('path').data(points).enter().append('path')
        .attr('d',arc).attr('fill',d=>colors[new Date(d.date).getUTCMonth()%3]);
      if(!mini){
        text(W/2,H/2-4,String(year),{size:21,weight:700});
        text(W/2,H/2+16,'Max '+fit(show(max),73,12),{size:12,fill:muted});
        months.forEach((name,m)=>{
          const [x,y]=pt(a*((Date.UTC(year,m,1)-start)/day+14),168);
          text(W/2+x,H/2+y+4,name,{size:12});
        });
      }
    }else{
      const cw=(W-(mini?24:70))/Math.ceil((count+offset)/7),ch=mini?39:32;
      const sx=mini?12:55, sy=(H-7*ch)/2;
      const x=i=>sx+Math.floor((i+offset)/7)*cw,y=i=>sy+(i+offset)%7*ch;
      cells=svg.append('g').selectAll('rect').data(points).enter().append('rect')
        .attr('x',d=>x(d.i)).attr('y',d=>y(d.i)).attr('width',cw-1.2).attr('height',ch-2)
        .attr('rx',2).attr('fill',d=>color(d.value)).attr('stroke','#d4e4d8').attr('stroke-width',.45);
      if(!mini){
        weekdays.forEach((s,i)=>text(sx-9,sy+(i+.5)*ch+4,s,{anchor:'end',size:12}));
        months.forEach((s,m)=>text(x((Date.UTC(year,m,1)-start)/day),sy-13,s,{anchor:'start',size:12}));
        text(sx,H-32,year+' · darker means more · 0 to '+show(max)+' · blanks are unobserved',{size:13,fill:muted,anchor:'start'});
      }
    }
    mark(cells,d=>d.date+' · '+show(d.value));
  }
  register('Matrix','calendar',['date'],daily,rows=>{
    check(rows,['date'],366);
    for(const r of rows){
      if(!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||
         new Date(r.date).toISOString().slice(0,10)!==r.date||r.date.slice(0,4)!==rows[0].date.slice(0,4))
        throw Error('Use valid YYYY-MM-DD dates within one calendar year.');
    }
  },[
    ['calendar','Calendar heatmap','Which weekdays repeatedly bring more signups?','Inspect daily seasonality and holidays within one calendar year.','Avoid averaging across incomplete weeks or treating missing days as quiet days.','Weeks run left to right from Monday. Darker rectangles mean larger daily values.','radial-calendar',c=>calendar(c,false)],
    ['radial-calendar','Radial calendar','Where do peaks occur in the annual cycle?','Find bursts and seasonal cycles in a complete year of positive daily values.','Avoid precise comparisons across the circle. Check the table to distinguish zero and missing days.','Start on January 1 at the top. Read clockwise. Bar length from the inner ring encodes value. Color changes monthly.','calendar',c=>calendar(c,true)]
  ]);
})();
