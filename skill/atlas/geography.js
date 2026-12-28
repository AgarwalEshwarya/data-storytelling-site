/* Decode the quantized Natural Earth polygons once. No basemap service or location lookup. */
(() => {
 const A=globalThis.Atlas,top=A.world;
 const {scale,translate}=top.transform;
 const arcs=top.arcs.map(arc=>{let x=0,y=0;return arc.map(([dx,dy])=>[(x+=dx)*scale[0]+translate[0],(y+=dy)*scale[1]+translate[1]])});
 const polygon=poly=>poly.map(ring=>ring.flatMap((n,i)=>{
  const points=n<0?arcs[~n].slice().reverse():arcs[n];
  return i?points.slice(1):points;
 }));
 const countries=top.objects.countries.geometries.map(g=>({type:'Feature',id:g.id,properties:{},geometry:{type:g.type,coordinates:g.type==='Polygon'?polygon(g.arcs):g.arcs.map(polygon)}}));
 const cities=[['London',-.12,51.5,78],['New York',-74,40.7,108],['São Paulo',-46.6,-23.5,58],['Tokyo',139.7,35.7,90],['Delhi',77.2,28.6,117],['Sydney',151.2,-33.9,42],['Singapore',103.8,1.35,56],['Nairobi',36.8,-1.29,37],['Lagos',3.4,6.5,48],['Vancouver',-123,49,57],['Mexico City',-99.1,19.4,75],['Lima',-77,-12,31],['Istanbul',28.9,41,69],['Cape Town',18.4,-33.9,46],['Jakarta',106.8,-6.2,38]].map(([label,lon,lat,value])=>({label,lon,lat,value}));
 const rates=[840,124,484,76,32,604,152,170,826,250,276,724,380,578,752,643,818,710,404,566,356,360,156,392,36,554,792,364,682,410,764,586,12,834,496,398,608,704,504,616,804].map((code,i)=>({code,value:10+(i*29)%86}));
 function add(id,name,question,when,avoid,read,alternative){
  const fill=id==='choropleth',fields=fill?['code','value']:['label','lon','lat','value'];
  A.register({id,name,question,when,avoid,read,alternative,family:'Geography',shape:fill?'countries':'locations',fields,numeric:fill?fields:fields.slice(1),sample:fill?rates:cities,
   validate(rows){
    if(new Set(rows.map(r=>fill?r.code:r.label)).size!==rows.length)throw Error('Use unique places.');
    if(fill){
     if(rows.some(r=>!Number.isInteger(r.code)||r.code<=0||!countries.some(f=>f.id===r.code)))throw Error('Use numeric country codes in the 110m map. Small territories may be unavailable.');
     if(rows.some(r=>r.value<0||r.value>100))throw Error('Supply comparable percentages between 0 and 100.');
    }else if(rows.some(r=>Math.abs(r.lon)>180||Math.abs(r.lat)>90||r.value<=0))throw Error('Use valid longitude and latitude in degrees and positive values.');
   },
   describe(rows){
    const hi=rows.reduce((a,b)=>a.value>=b.value?a:b);
    return (fill?'Country code '+hi.code:hi.label)+' has a maximum observed value of '+hi.value+(fill?'%':'')+' among '+rows.length+' supplied locations.';
   },
   draw({d3,rows,svg,colors,mark,text,mini}){
    const proj=d3.geoEqualEarth().fitExtent([[20,10],[620,mini?350:305]],{type:'Sphere'}),path=d3.geoPath(proj);
    const byId=new Map(rows.map(r=>[r.code,r.value])),col=d3.scaleSequential([0,100],d3.interpolateYlGnBu);
    svg.append('path').attr('d',path({type:'Sphere'})).attr('fill','#edf4f1');
    const country=svg.selectAll('.country').data(countries).join('path').attr('class','country').attr('d',path).attr('stroke','white').attr('stroke-width',.56).attr('fill',d=>fill&&byId.has(d.id)?col(byId.get(d.id)):'#c4d5d0');
    if(fill){
     mark(country.filter(d=>byId.has(d.id)),d=>'Code '+d.id+' · '+byId.get(d.id)+'%');
     if(!mini){
      d3.range(100).forEach(i=>svg.append('rect').attr('x',114+i*2.2).attr('y',324).attr('width',2.5).attr('height',11).attr('fill',col(i)));
      text(91,335,'0%');text(363,335,'100%');text(487,335,'Grey = no data');
     }
    }else{
     const max=d3.max(rows,d=>d.value),spike=id==='spike-map';
     rows.slice().sort((a,b)=>b.value-a.value).forEach(r=>{
      const [x,y]=proj([r.lon,r.lat]),h=40*r.value/max;
      const m=spike?svg.append('path').attr('d','M'+(x-4)+','+y+'l4,-'+h+'l4,'+h+'Z'):svg.append('circle').attr('cx',x).attr('cy',y).attr('r',16*Math.sqrt(r.value/max));
      mark(m.attr('fill',spike?colors[0]:colors[1]).attr('fill-opacity',.81).attr('stroke','white').attr('stroke-width',.7),r.label+' · '+r.value);
     });
     if(!mini)text(320,336,(spike?'Tallest spike':'Largest circle')+' = '+max+'   ·   Supplied locations only');
    }
   }
  });
 }
 add('bubble-map','Proportional symbol map','Where are most orders placed?','Show positive totals at coordinates while retaining geographic context.','Overlapping symbols hide places. Use ranked bars when geography is incidental.','Area scales with value at each longitude and latitude.','spike-map');
 add('spike-map','Spike map','Which cities stand out on a crowded map?','Show positive totals on point locations with narrow marks.','Avoid very dense or polar clusters. Compare height from each local base.','The tip rises from the supplied location by a height proportional to value.','bubble-map');
 add('choropleth','Choropleth','Where is adoption highest as a percentage?','Compare percentages with consistent denominators by numeric ISO country code.','Never use raw totals. Large land areas can dominate visually. Use country-level data only.','Colour runs from 0% to 100%. Grey means missing. Boundaries are illustrative.','bar');
})();