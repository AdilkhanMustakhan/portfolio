/* v13 motion extras: decoding labels, the route tracker, the dot field in Contact.
   Everything here is optional: with reduced motion the labels and the field stay still. */
(function(){
'use strict';
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE=matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- 1. labels decode like data coming in ---------- */
var GLYPHS={en:'01<>/#%+=*ABCDEFHKMNPRSTXZ',ru:'01<>/#%+=*БГДЖЗИЛПФЦШЭЮЯ'};
function scramble(el,dur){
  if(RM||el._scr)return;
  var final=el.textContent;if(!final.trim())return;
  el._scr=1;el.classList.add('scr');
  var t0=performance.now(),n=final.length,L0=document.documentElement.lang;dur=dur||900;
  (function f(now){
    if(document.documentElement.lang!==L0){el._scr=0;return}
    var p=Math.min(1,(now-t0)/dur),out='';
    for(var i=0;i<n;i++){var c=final[i];
      if(c===' '||c==='—'||i/n<p*1.15-.15)out+=c;
      else{var G=GLYPHS[L0]||GLYPHS.en;out+=G[(Math.random()*G.length)|0]}}
    el.textContent=out;
    if(p<1)requestAnimationFrame(f);else{el.textContent=final;el._scr=0}
  })(t0);
}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){scramble(e.target);io.unobserve(e.target)}})},{rootMargin:'0px 0px -15% 0px'});
document.querySelectorAll('.kicker').forEach(function(k){if(!k.closest('#scene'))io.observe(k)});
/* the menu items and the contact cards decode again on hover */
if(FINE)document.querySelectorAll('nav.mnav a span, .c-card b').forEach(function(s){
  s.parentElement.addEventListener('pointerenter',function(){scramble(s,520)});
});

/* ---------- 2. the route: where you are on the page, like a parcel on its way ---------- */
var route=document.getElementById('route');
if(route){
  var stops=[].slice.call(route.querySelectorAll('a')),line=route.querySelector('.rline'),bar=line.querySelector('b'),truck=route.querySelector('.truck');
  var secs=stops.map(function(a){return document.getElementById(a.dataset.s)});
  var ys=[],tick=0;
  function yOf(el){return window.anchorY?window.anchorY(el):el.getBoundingClientRect().top+scrollY}
  function measure(){ys=secs.map(yOf)}
  function upd(){
    tick=0;if(!ys.length)measure();
    var y=scrollY+innerHeight*0.35,cur=-1;
    for(var i=0;i<ys.length;i++)if(y>=ys[i]-2)cur=i;
    route.classList.toggle('on',scrollY>ys[0]-innerHeight*0.6);
    /* position between stops, 0..1 along the line */
    var f;
    if(cur<0)f=0;else if(cur>=ys.length-1)f=1;
    else f=(cur+Math.min(1,(y-ys[cur])/Math.max(1,ys[cur+1]-ys[cur])))/(ys.length-1);
    var a=stops[0].offsetTop+6,b=stops[stops.length-1].offsetTop+6;
    truck.style.setProperty('--ty',(a-4.5+(b-a)*f).toFixed(1)+'px');
    bar.style.setProperty('--p',(f*100).toFixed(2)+'%');line.style.setProperty('--p',(f*100).toFixed(2)+'%');
    stops.forEach(function(s,i){s.classList.toggle('cur',i===cur);s.classList.toggle('past',i<cur)});
  }
  addEventListener('scroll',function(){if(!tick){tick=1;requestAnimationFrame(upd)}},{passive:true});
  addEventListener('resize',function(){measure();upd()});
  if(window.ScrollTrigger)ScrollTrigger.addEventListener('refresh',function(){measure();upd()});
  addEventListener('layoutchange',function(){setTimeout(function(){measure();upd()},700)});
  document.addEventListener('toggle',function(){setTimeout(function(){measure();upd()},800)},true);
  setTimeout(function(){measure();upd()},1200);
}

/* ---------- 3. Contact: a field of dots that leans away from the pointer ---------- */
var cv=document.getElementById('field');
if(cv){
  var cx=cv.getContext('2d'),sec=document.getElementById('contact'),W=0,H=0,DPR=Math.min(2,devicePixelRatio||1),GAP=26;
  var mx=-9999,my=-9999,tx=-9999,ty=-9999,vis=false,raf=0,t0=performance.now();
  function size(){var r=sec.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);GAP=W<700?22:26;draw(performance.now())}
  function draw(now){
    cx.clearRect(0,0,W,H);
    var ink=getComputedStyle(sec).getPropertyValue('--ink').trim()||'#f4f1ea';
    cx.fillStyle=ink;
    mx+=(tx-mx)*.14;my+=(ty-my)*.14;
    var t=(now-t0)/1000,R=160;
    /* with no pointer (phones), a slow ripple rolls out from the lower centre */
    var idle=!FINE,ox=W*.5,oy=H*.82,wave=(t*220)%(Math.max(W,H)*1.2);
    for(var y=GAP/2;y<H;y+=GAP)for(var x=GAP/2;x<W;x+=GAP){
      var dx=x-mx,dy=y-my,d=Math.sqrt(dx*dx+dy*dy),k=0,px=x,py=y;
      if(d<R){k=1-d/R;k*=k;px+=dx/d*k*14||0;py+=dy/d*k*14||0}
      if(idle&&!RM){var dd=Math.abs(Math.hypot(x-ox,y-oy)-wave);if(dd<60)k=Math.max(k,(1-dd/60)*.7)}
      cx.globalAlpha=.11+k*.6;
      cx.beginPath();cx.arc(px,py,1+k*1.9,0,6.283);cx.fill();
    }
    cx.globalAlpha=1;
  }
  function loop(now){draw(now);raf=vis&&!RM?requestAnimationFrame(loop):0}
  new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis&&!raf&&!RM)raf=requestAnimationFrame(loop)}).observe(sec);
  if(FINE)sec.addEventListener('pointermove',function(e){var r=sec.getBoundingClientRect();tx=e.clientX-r.left;ty=e.clientY-r.top});
  sec.addEventListener('pointerleave',function(){tx=ty=-9999});
  new ResizeObserver(size).observe(sec);
  document.querySelector('#thm')&&document.querySelector('#thm').addEventListener('click',function(){setTimeout(function(){draw(performance.now())},50)});
}
})();
