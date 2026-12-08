(function(){
"use strict";
var rm=matchMedia("(prefers-reduced-motion: reduce)").matches,io="IntersectionObserver" in window;

/* Menu mobile */
document.querySelectorAll(".burger").forEach(function(b){
  var nav=b.closest("nav");
  function set(o){nav.classList.toggle("open",o);b.setAttribute("aria-expanded",String(o))}
  b.addEventListener("click",function(e){e.stopPropagation();set(!nav.classList.contains("open"))});
  nav.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){set(false)})});
  document.addEventListener("click",function(e){if(!nav.contains(e.target))set(false)});
  addEventListener("keydown",function(e){if(e.key==="Escape")set(false)});
  addEventListener("resize",function(){if(innerWidth>768)set(false)});
});

/* Barre de progression + retour en haut */
var pb=document.createElement("div");pb.className="progress";pb.setAttribute("aria-hidden","true");document.body.prepend(pb);
var up=document.createElement("button");up.type="button";up.className="totop";up.textContent="↑";up.setAttribute("aria-label","Haut de page / Back to top");
up.addEventListener("click",function(){scrollTo({top:0,behavior:rm?"auto":"smooth"})});document.body.appendChild(up);
var tick=false;
function onScroll(){if(tick)return;tick=true;requestAnimationFrame(function(){
  var m=document.documentElement.scrollHeight-innerHeight;
  pb.style.transform="scaleX("+(m>0?Math.min(scrollY/m,1):0)+")";
  up.classList.toggle("show",scrollY>600);tick=false})}
addEventListener("scroll",onScroll,{passive:true});onScroll();

/* Texte d'expertise qui défile */
document.querySelectorAll(".rot").forEach(function(el){
  var w=(el.dataset.words||"").split("|");if(rm||w.length<2)return;
  var i=0,j=0,del=false;
  (function step(){
    var word=w[i],d=del?35:70;el.textContent=word.slice(0,j);
    if(!del){if(j<word.length)j++;else{del=true;d=1500}}
    else{if(j>0)j--;else{del=false;i=(i+1)%w.length;d=300}}
    setTimeout(step,d)})();
});

/* Compteurs animés */
function count(el){
  var t=el.textContent.trim(),n=parseInt(t,10);if(isNaN(n)||rm)return;
  var suf=t.replace(/^\d+/,""),t0=null,dur=1100;
  function f(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/dur,1),e=1-Math.pow(1-p,3);
    el.textContent=Math.round(n*e)+suf;if(p<1)requestAnimationFrame(f)}
  el.textContent="0"+suf;requestAnimationFrame(f)}
if(io){var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);co.unobserve(e.target)}})},{threshold:.6});
  document.querySelectorAll(".stat b,.tile b").forEach(function(b){co.observe(b)})}

/* Barres de niveau */
if(io&&!rm){
  var bo=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.style.width=e.target.dataset.w;bo.unobserve(e.target)}})},{threshold:.5});
  document.querySelectorAll(".level .bar i").forEach(function(i){i.dataset.w=i.style.width;i.style.width="0";bo.observe(i)})}

/* Apparition progressive des cartes */
if(io&&!rm){
  var ro=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){
    var el=e.target;el.classList.add("in");ro.unobserve(el);
    setTimeout(function(){el.classList.remove("rv","in");el.style.removeProperty("--d")},1200)}})},{threshold:.15});
  document.querySelectorAll(".win,.tile,.cert,.grid>div,.job,.tags li").forEach(function(el){
    var sibs=Array.prototype.filter.call(el.parentNode.children,function(c){return c.tagName===el.tagName});
    el.style.setProperty("--d",(sibs.indexOf(el)%6)*70+"ms");el.classList.add("rv");ro.observe(el)})}

/* Légère inclinaison 3D de la fiche (souris uniquement) */
if(!rm&&matchMedia("(hover:hover) and (pointer:fine)").matches){
  document.querySelectorAll(".card").forEach(function(c){
    c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.style.transform="perspective(800px) rotateY("+(x*6)+"deg) rotateX("+(-y*6)+"deg)"});
    c.addEventListener("pointerleave",function(){c.style.transform=""})})}

/* Titres animés de « Ce que j'apporte » : lettre par lettre */
(function(){
  var ts=document.querySelectorAll("#apport .win b,#en-apport .win b");if(!ts.length)return;
  ts.forEach(function(b,k){
    var txt=b.textContent;b.setAttribute("aria-label",txt);b.textContent="";var i=0;
    b.style.setProperty("--c",k%4);
    txt.split(" ").forEach(function(word,wi){
      var w=document.createElement("span");w.className="w";w.setAttribute("aria-hidden","true");
      word.split("").forEach(function(c){var s=document.createElement("span");s.className="ch";s.textContent=c;s.style.setProperty("--i",i++);w.appendChild(s)});
      if(wi)b.appendChild(document.createTextNode(" "));b.appendChild(w);i++});
  });
  if(rm||!io){ts.forEach(function(b){b.classList.add("go")});return}
  var to=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("go");to.unobserve(e.target)}})},{threshold:.8});
  ts.forEach(function(b){to.observe(b)});
})();
})();
