// A decorative, procedural point landscape. The surface is independent of the evidence charts.
const canvas = document.getElementById('mountains');
const foreground = document.createElement('canvas');
canvas.after(foreground);
const back = canvas.getContext('2d');
const front = foreground.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function draw(){
 const width=canvas.clientWidth, height=canvas.clientHeight;
 if(!width||!height)return;
 const scale=Math.min(2.5,Math.max(1.5,devicePixelRatio));
 if(canvas.width!==Math.round(width*scale)||canvas.height!==Math.round(height*scale)){
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
 }
 foreground.width=canvas.width;foreground.height=canvas.height;
 for(const ctx of [front,back]){
  ctx.setTransform(canvas.width/900,0,0,canvas.height/570,0,0);
  ctx.clearRect(0,0,900,570);
 }
 let c=back;
 let seed=1348;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {sin,cos,exp}=Math;
 const bell=t=>exp(-t*t);
 const sunX=601,sunY=162;
 c.save();c.beginPath();c.arc(sunX,sunY,112,0,7);c.clip();
 const sun=c.createLinearGradient(0,sunY-110,0,sunY+88);
 sun.addColorStop(0,'#ff5725');sun.addColorStop(.55,'#ff7735');sun.addColorStop(1,'#ffbc73');
 c.fillStyle=sun;c.fillRect(0,0,900,570);
 for(let j=0;j<21000;j++){
  c.fillStyle=j%3?'#ffd88b45':'#b841191f';
  c.fillRect(sunX+rand()*230-115,sunY+rand()*230-115,rand()*1.9,.95);
 }
 c.restore();
 const guides=[[266,213,406],[445,84,355],[745,119,430]];
 for(const [u,v,end] of guides){
  c.strokeStyle='#345f545c';c.lineWidth=1;c.setLineDash([2.5,5]);
  c.beginPath();c.moveTo(u,v);c.lineTo(u,end);c.stroke();c.setLineDash([]);
  c.fillStyle='#155345';c.beginPath();c.arc(u,v,4.3,0,7);c.fill();
 }
 const layers=[
 // x-position, height, spread, base, depth, ink
 [418,196,133,334,96,'#207e6b'],
 [759,127,134,350,87,'#2c9480'],
 [306,126,123,397,85,'#317f65'],
 [532,174,166,413,98,'#005948'],
 [801,127,137,432,94,'#0d433c'],
 [205,57,125,423,85,'#277961']
 ];
 function surface(u,z,l){
  const [a,h,w,b,d]=layers[l];
  const t=u-(a+Math.sin(l*7+z*3.7)*w*.27+z*w*.47);
  const ridge=h*bell(t/w)*(.72+.28*cos(z*3.6))*(1+.044*sin(t/25+z*4)+.024*sin(t/14-z*2));
  const wave=20*sin(u/69+z*4.1+l*2)+13*sin(u/37-z*2.3+l*4)+8*cos(u/108+z*6);
  return b+z*d-ridge+wave;
 }
 for(let l=0;l<layers.length;l++){
  const [a,,w,,,ink]=layers[l];
  const density=l<2?1.9:1;
  c=l<2?back:front;
  c.fillStyle=ink;
  for(let i=0;i<58;i++){
   const z=i/58;
   for(let j=0;j<238;j++){
    const u=a+(j-110)*3.24+55*z+Math.sin(i*.06)*9;
    const v=surface(u,z,l);
    const fade=bell((u-a-49*z)/(w*1.35))*Math.min(1,(1-z)*2.6);
    const left=Math.min(1,Math.max(0,(u-20)/183));
    const rough=(1-left)*60+(1-fade)*10+1;
    const scatter=rand()<.048?50:0;
    const px=u+(rand()-.5)*(rough+scatter),py=v+(rand()-.5)*(rough+scatter*2);
    const sz=(.84+rand()*.65+z*.46)*(1.15-.3*left);
    const opacity=fade*left/density*(.8+rand()*.45);
    if(opacity<.038||py>557)continue;
    c.globalAlpha=Math.min(1,opacity);
    c.beginPath();c.arc(px,py,sz,0,Math.PI*2);c.fill();
   }
  }
 }
 c.globalAlpha=1;
}
// Cache the two planes. Pointer motion only moves composited layers.
function move(x,y){
 canvas.style.transform='translate3d('+(-6*x)+'px,'+(-4*y)+'px,0)';
 foreground.style.transform='translate3d('+(10*x)+'px,'+(7*y)+'px,0)';
}
const art=canvas.parentElement;
art.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||reduced.matches)return;
 const box=art.getBoundingClientRect();
 move(2*(e.clientX-box.left)/box.width-1,2*(e.clientY-box.top)/box.height-1);
});
art.addEventListener('pointerleave',()=>move(0,0));
new ResizeObserver(draw).observe(canvas);
