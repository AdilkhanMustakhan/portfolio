/* motion extras: the route tracker, the dot field in Contact.
   Everything here is optional: with reduced motion the labels and the field stay still. */
(function(){
'use strict';
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var FINE=matchMedia('(hover: hover) and (pointer: fine)').matches;

/* (the label decoding effect was removed at the owner's request) */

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

})();
