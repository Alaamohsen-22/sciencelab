const {launch}=require('./cdp.cjs'),assert=require('node:assert/strict');
const ids=['microscopes','cell','division','reproduction','kinetic','potential','conservation','electronic','periodic','formula','waves','sound','classification','kingdoms1','plantae','animalia'];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const c=await launch();const base=process.env.BASE||'http://localhost:8123/';
await c.goto(base+'index.html');await c.ev("sessionStorage.setItem('lab-intro-seen','1');sessionStorage.setItem('lab-student','سارة')");await c.goto(base+'index.html');await wait(500);
const click=s=>c.ev(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)throw new Error('missing '+${JSON.stringify(s)});e.click();return true})()`);
await click('#begin').catch(async()=>{await c.ev("document.querySelector('#cover-student').value='سارة';document.querySelector('#begin').click()")});await wait(600);
assert.equal(await c.ev("document.querySelectorAll('[data-semester]').length"),2);
for(const [sem,n] of [[1,10],[2,9]]){await click(`[data-semester="${sem}"]`);await wait(300);assert.equal(await c.ev("document.querySelectorAll('[data-lesson]').length"),n,'sem '+sem);await click('#catalog-semesters');await wait(300)}
const results=[];
for(const id of ids){const sem=ids.indexOf(id)<10?1:2;await click(`[data-semester="${sem}"]`);await wait(200);await click(`[data-lesson="${id}"]`);await wait(500);
 const steps=await c.ev("document.querySelectorAll('[data-unit-page]').length");assert(steps>=5,id+' steps '+steps);
 for(let i=0;i<steps;i++){await click(`[data-unit-page="${i}"]`);await wait(120);const len=await c.ev("document.querySelector('.unit-content').innerText.length");assert(len>40,id+' empty step '+i+' len '+len);}
 results.push(id+':'+steps);await click('#unit-lessons');await wait(250);await click('#catalog-semesters');await wait(250)}
console.log(results.join(' '));console.log('errors',c.errors.length,c.errors.slice(0,8));c.close();process.exit(0)})().catch(e=>{console.error(e);process.exit(1)});
