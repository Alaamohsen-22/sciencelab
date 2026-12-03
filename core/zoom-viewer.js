/* Inline zoom: the existing zoom buttons toggle .is-zoomed / .cp-zoomed; CSS (polish.css) grows the diagram in place.
   This only recentres the scrolled diagram after the toggle so the middle stays in view. */
(()=>{
 const SEL='[data-zoom],[data-zoom-practice],[data-hcl-zoom]';
 const ZOOMED='.bond-view.is-zoomed,.bond-practice-view.is-zoomed,.cp-bench.cp-zoomed';
 function centre(){document.querySelectorAll(ZOOMED).forEach(v=>{if(v.dataset.zvCentred)return;v.dataset.zvCentred='1';v.scrollLeft=(v.scrollWidth-v.clientWidth)/2;v.scrollTop=0;});
  document.querySelectorAll('.bond-view:not(.is-zoomed),.bond-practice-view:not(.is-zoomed),.cp-bench:not(.cp-zoomed)').forEach(v=>{delete v.dataset.zvCentred;});}
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest(SEL)){setTimeout(centre,0);setTimeout(centre,120);}},true);
})();
