(function(){
document.addEventListener("click",function(e){
  var c=e.target.closest(".copy");
  if(c){var t=c.getAttribute("data-email");var done=function(){var o=c.textContent;c.textContent="Copied";setTimeout(function(){c.textContent=o},1800)};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){window.prompt("Copy my email:",t)})}else{window.prompt("Copy my email:",t)}}
  var f=e.target.closest(".filters button");
  if(f){var k=f.getAttribute("data-f");document.querySelectorAll(".filters button").forEach(function(b){b.classList.toggle("on",b===f)});
    var first=true;document.querySelectorAll(".pc").forEach(function(p){var show=k==="all"||p.getAttribute("data-t")===k;p.classList.toggle("hide",!show);p.classList.toggle("feat",show&&first&&k==="all");if(show)first=false;if(k!=="all")p.classList.remove("feat")})}
});
})();