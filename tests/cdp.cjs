// Minimal Chrome DevTools driver (no playwright needed): node tests/cdp.cjs <script.js>
const {spawn}=require('child_process');
async function launch(width=390,height=800){
  const port=9300+Math.floor(Math.random()*500);
  const proc=spawn(process.env.CHROME||'/usr/bin/google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required',`--remote-debugging-port=${port}`,`--window-size=${width},${height}`,'--user-data-dir=/tmp/cdp-'+port,'about:blank'],{stdio:'ignore'});
  let list;for(let i=0;i<50;i++){try{list=await (await fetch(`http://127.0.0.1:${port}/json`)).json();if(list.find(t=>t.type==='page'))break}catch{}await new Promise(r=>setTimeout(r,200))}
  const ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend=new Map();const errors=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id)}else if(d.method==='Runtime.exceptionThrown')errors.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);else if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')errors.push(d.params.args.map(a=>a.value||a.description).join(' '))};
  const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
  await send('Runtime.enable');await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
  const ev=async(expr)=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)throw new Error(r.result.exceptionDetails.exception?.description||'eval failed: '+expr.slice(0,80));return r.result.result.value};
  const goto=async u=>{await send('Page.navigate',{url:u});await new Promise(r=>setTimeout(r,1200))};
  const shot=async f=>{const r=await send('Page.captureScreenshot',{format:'png'});require('fs').writeFileSync(f,Buffer.from(r.result.data,'base64'))};
  const close=()=>{ws.close();proc.kill()};
  return {ev,goto,shot,close,errors,send};
}
module.exports={launch};
