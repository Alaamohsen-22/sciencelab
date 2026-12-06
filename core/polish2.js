/* Small polish (2026-12-06): remember the last student name on this device (so saved stars come back)
   and show a greeting with the name inside the lesson pages. */
(function(){
 const nm=()=>{try{return (sessionStorage.getItem('lab-student')||localStorage.getItem('lab-last-student')||'').trim().slice(0,70);}catch{return '';}};
 let prefilled=false;
 function prefill(){
  if(prefilled)return;
  const inp=document.querySelector('#cover-student');if(!inp)return;
  prefilled=true;
  let last='';try{last=(localStorage.getItem('lab-last-student')||'').trim().slice(0,70);}catch{}
  if(last&&!inp.value){inp.value=last;inp.dispatchEvent(new Event('input',{bubbles:true}));}
 }
 function hello(){
  const tb=document.querySelector('.topbar');if(!tb)return;
  const old=tb.querySelector('.sx-hello');
  const cover=document.querySelector('main.cover,.cover');
  const n=nm();
  if(!n||cover){if(old)old.remove();return;}
  const text='أهلًا يا '+n+' 👋';
  if(old){if(old.textContent!==text)old.textContent=text;return;}
  const s=document.createElement('p');s.className='sx-hello';s.textContent=text;
  const brand=tb.querySelector('.brand');if(brand)brand.after(s);else tb.prepend(s);
 }
 setInterval(()=>{try{prefill();hello();}catch{}},500);
})();
