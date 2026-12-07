(function(){
 try{
  const n=(sessionStorage.getItem('lab-student')||localStorage.getItem('lab-last-student')||'').trim().slice(0,70);
  const h=document.getElementById('hello');
  if(h&&n){h.textContent='أهلًا يا '+n+' 👋';h.hidden=false;}
 }catch{}
})();
