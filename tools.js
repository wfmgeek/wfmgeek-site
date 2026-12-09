/* WFM Geek Toolbox: calculation logic (pure functions) + small UI binder.
   Formulas are documented on each tool page. Nothing leaves the browser. */
var WFM=(function(){
  /* Erlang C via the stable Erlang B recursion: B(0)=1, B(k)=A*B(k-1)/(k+A*B(k-1)). */
  function erlangC(N,A){var b=1;for(var k=1;k<=N;k++)b=A*b/(k+A*b);return N*b/(N-A*(1-b))}
  function erlangStats(N,A,aht,tt){var pw=erlangC(N,A);return{pw:pw,sl:Math.max(0,1-pw*Math.exp(-(N-A)*tt/aht)),asa:pw*aht/(N-A),occ:A/N}}
  /* Smallest integer N > A meeting the service level target (and occupancy cap). */
  function erlangSolve(o){
    var A=o.vol*o.aht/(o.int*60);
    if(A===0)return{A:0,N:0,sched:0,s:null};
    var N=Math.floor(A)+1,s;
    for(;N<A+100000;N++){s=erlangStats(N,A,o.aht,o.tt);if(s.sl>=o.sl&&s.occ<=o.occ)break}
    return{A:A,N:N,sched:Math.ceil(N/(1-o.shr)),s:s};
  }
  function shrink(o){
    var t=o.planned+o.unplanned;
    return{total:t,cap:1-t,sched:o.req/(1-t),whole:Math.ceil(o.req/(1-t)-1e-9),extra:o.req/(1-t)-o.req};
  }
  function fte(o){
    var hrs=o.vol*o.aht/60;
    var prod=hrs/o.paid;
    var sched=hrs/(o.paid*(1-o.shr)*o.occ);
    return{hrs:hrs,prod:prod,sched:sched,whole:Math.ceil(sched-1e-9)};
  }
  return{erlangC:erlangC,erlangStats:erlangStats,erlangSolve:erlangSolve,shrink:shrink,fte:fte};
})();
if(typeof module!=='undefined')module.exports=WFM;

if(typeof document!=='undefined')(function(){
  var root=document.querySelector('[data-tool]');if(!root)return;
  var $=function(id){return document.getElementById(id)};
  var num=function(id){return parseFloat($(id).value)};
  var pct=function(v){return (v*100).toFixed(1)+'%'};
  var fix=function(v,d){return v.toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d})};
  var set=function(id,t){$(id).textContent=t};
  var tool=root.getAttribute('data-tool');
  var defs={};root.querySelectorAll('input,select').forEach(function(i){defs[i.id]=i.value});
  var err=function(m){set('err',m);root.classList.toggle('bad',!!m);return !!m};

  var run={
    erlang:function(){
      var o={vol:num('vol'),int:num('int'),aht:num('aht'),sl:num('sl')/100,tt:num('tt'),occ:num('occ')/100,shr:num('shr')/100};
      if(err(!(o.vol>=0)?'Enter a contact volume of 0 or more.':!(o.aht>0)?'Handling time must be above 0 seconds.':!(o.sl>0&&o.sl<1)?'Service level must be between 0 and 100%.':!(o.tt>=0)?'Answer time can’t be negative.':!(o.occ>0&&o.occ<=1)?'Max occupancy must be between 1 and 100%.':!(o.shr>=0&&o.shr<1)?'Shrinkage must be below 100%.':''))return;
      var r=WFM.erlangSolve(o);
      if(!r.N){['rN','rS'].forEach(function(k){set(k,'0')});['rSL','rASA','rOcc','rPw'].forEach(function(k){set(k,'–')});set('rA','0.00');$('bars').innerHTML='';set('read','No workload in this interval, so no agents are needed.');return}
      set('rN',r.N);set('rS',r.sched);set('rSL',pct(r.s.sl));set('rASA',Math.round(r.s.asa)+' sec');set('rOcc',pct(r.s.occ));set('rA',r.A.toFixed(2));set('rPw',pct(r.s.pw));
      var lo=Math.max(Math.floor(r.A)+1,r.N-3),h='';
      for(var k=lo;k<=r.N+3;k++){var t=WFM.erlangStats(k,r.A,o.aht,o.tt);h+='<div class="bar'+(t.sl>=o.sl?' ok':'')+(k===r.N?' pick':'')+'"><span>'+k+' agents</span><span class="t"><i style="width:'+(t.sl*100).toFixed(1)+'%"></i></span><span>'+pct(t.sl)+'</span></div>'}
      $('bars').innerHTML=h;
      var less=r.N-1>r.A?WFM.erlangStats(r.N-1,r.A,o.aht,o.tt):null;
      set('read','You need '+r.N+' agents handling contacts to answer '+(o.sl*100)+'% within '+o.tt+' seconds. With '+(o.shr*100)+'% shrinkage, schedule '+r.sched+'.'+(less?' One agent fewer drops service level to '+pct(less.sl)+'.':''));
    },
    shrink:function(){
      var useHrs=$('mode').value==='hours',o={req:num('req')};
      if(useHrs){var sh=num('sh'),uh=num('uh');if(err(!(sh>0)?'Scheduled hours must be above 0.':!(uh>=0&&uh<sh)?'Unavailable hours must be 0 or more and below scheduled hours.':''))return;o.planned=uh/sh;o.unplanned=0}
      else{o.planned=num('pl')/100;o.unplanned=num('up')/100}
      if(err(!(o.req>=0)?'Enter the productive staff you need (0 or more).':!(o.planned>=0&&o.unplanned>=0)?'Shrinkage can’t be negative.':!(o.planned+o.unplanned<1)?'Total shrinkage must be below 100%.':''))return;
      var r=WFM.shrink(o);
      set('rT',pct(r.total));set('rC',pct(r.cap));set('rSc',fix(r.sched,2));set('rW',r.whole);set('rE',fix(r.extra,2));
      $('split').innerHTML='<i style="width:'+(r.cap*100).toFixed(1)+'%;background:var(--violet)"></i><i style="width:'+(o.planned*100).toFixed(1)+'%;background:var(--coral)"></i><i style="width:'+(o.unplanned*100).toFixed(1)+'%;background:#ffb3a3"></i>';
      set('read','For every 100 scheduled hours, only '+(r.cap*100).toFixed(1)+' are spent on productive work. To have '+fix(o.req,1)+' people productive, schedule '+fix(r.sched,2)+' FTE, which means '+r.whole+' people on the rota.');
    },
    fte:function(){
      var o={vol:num('vol'),aht:num('aht'),paid:num('paid'),shr:num('shr')/100,occ:num('occ')/100};
      if(err(!(o.vol>=0)?'Enter a volume of 0 or more.':!(o.aht>0)?'Handling time must be above 0 minutes.':!(o.paid>0)?'Paid hours per FTE must be above 0.':!(o.shr>=0&&o.shr<1)?'Shrinkage must be below 100%.':!(o.occ>0&&o.occ<=1)?'Occupancy must be between 1 and 100%.':''))return;
      var r=WFM.fte(o);
      set('rH',fix(r.hrs,1));set('rP',fix(r.prod,2));set('rSc',fix(r.sched,2));set('rW',r.whole);
      set('read','This workload is '+fix(r.hrs,0)+' hours of handling. At '+(o.occ*100)+'% occupancy and '+(o.shr*100)+'% shrinkage, you need '+fix(r.sched,2)+' FTE, so plan for '+r.whole+' people.');
    }
  }[tool];
  var go=function(){run&&run()};
  root.addEventListener('input',go);root.addEventListener('change',function(){var m=$('mode');if(m){root.querySelectorAll('.m-pct').forEach(function(e){e.hidden=m.value==='hours'});root.querySelectorAll('.m-hrs').forEach(function(e){e.hidden=m.value!=='hours'})}go()});
  var rs=$('reset');if(rs)rs.addEventListener('click',function(){for(var k in defs)$(k).value=defs[k];root.dispatchEvent(new Event('change'))});
  root.addEventListener('submit',function(e){e.preventDefault()});
  root.dispatchEvent(new Event('change'));
})();
