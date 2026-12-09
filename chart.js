(function(){
var svg=document.getElementById('flow');if(!svg)return;
var W=1200,H=280,B=244,T=26,N=28,iw=W/N;
var d=function(t){var g=function(m,s,a){return a*Math.exp(-Math.pow((t-m)/s,2))};return .16+g(.26,.1,.62)+g(.7,.12,.78)+g(.48,.2,.1)};
var noise=[.22,-.2,.12,-.3,.26,-.12,.3,-.24,.14,-.28,.2,.08,-.3,.24,-.18,.3,-.1,.2,-.26,.12,-.22,.28,-.14,.18,-.3,.1,-.2,.16];
var dm=[],a0=[],a1=[];
for(var i=0;i<N;i++){var v=d((i+.5)/N);dm.push(v);a0.push(Math.max(.05,Math.min(1,v+noise[i]*.62)));a1.push(Math.round(v*24)/24)}
var y=function(v){return B-v*(B-T)};
var ns='http://www.w3.org/2000/svg';
var mk=function(n,at,p){var e=document.createElementNS(ns,n);for(var k in at)e.setAttribute(k,at[k]);p.appendChild(e);return e};
var gaps=mk('g',{},svg),dp=[];
for(var s=0;s<=120;s++){var t=s/120;dp.push((t*W).toFixed(1)+','+y(d(t)).toFixed(1))}
mk('line',{x1:0,y1:B+.5,x2:W,y2:B+.5,stroke:'#3b33a6','stroke-width':1.5},svg);
var step=mk('path',{fill:'none',stroke:'#6fe0bc','stroke-width':3,'stroke-linejoin':'round'},svg);
mk('path',{d:'M'+dp.join('L'),fill:'none',stroke:'#fff','stroke-width':3.5,'stroke-linecap':'round','stroke-linejoin':'round'},svg);
var l1=mk('text',{x:W*.22,y:y(.9)-14,fill:'#fff','text-anchor':'middle'},svg);l1.textContent='Demand';
var l2=mk('text',{x:W*.74,y:y(1)+4,fill:'#6fe0bc','text-anchor':'start'},svg);l2.textContent='Schedule';
var x0=mk('text',{x:2,y:B+22,fill:'#8f89e8'},svg);x0.textContent='Start of day';
var x1=mk('text',{x:W-2,y:B+22,fill:'#8f89e8','text-anchor':'end'},svg);x1.textContent='End of day';
var rects=[];for(var i=0;i<N;i++)rects.push(mk('rect',{x:(i*iw+1).toFixed(1),width:(iw-2).toFixed(1),rx:2},gaps));
function draw(p){
 var path='';
 for(var i=0;i<N;i++){
  var loc=Math.max(0,Math.min(1,p*1.7-(i/N)*.7));loc=loc<.5?4*loc*loc*loc:1-Math.pow(-2*loc+2,3)/2;
  var v=a0[i]+(a1[i]-a0[i])*loc,yy=y(v),yd=y(dm[i]),r=rects[i];
  path+=(i?'L':'M')+(i*iw).toFixed(1)+','+yy.toFixed(1)+'L'+((i+1)*iw).toFixed(1)+','+yy.toFixed(1);
  var top=Math.min(yy,yd),h=Math.abs(yy-yd);
  r.setAttribute('y',top.toFixed(1));r.setAttribute('height',h.toFixed(1));
  r.setAttribute('fill',v<dm[i]?'#ff6a4d':'#8f89e8');r.setAttribute('opacity',v<dm[i]?'.85':'.35');
 }
 step.setAttribute('d',path);
}
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){draw(1);return}
draw(0);var st=null,dur=3000;
function f(ts){if(st===null)st=ts+700;var p=Math.max(0,Math.min(1,(ts-st)/dur));draw(p);if(p<1)requestAnimationFrame(f)}
requestAnimationFrame(f);
})();