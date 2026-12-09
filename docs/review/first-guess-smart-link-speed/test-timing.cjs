const {spawn} = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const base = process.cwd();
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rhiplay-remediation-browser-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--no-first-run', '--remote-debugging-port=0', '--user-data-dir='+dir, 'about:blank'
], {windowsHide:true,stdio:'ignore'});
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function run() {
  const portFile=path.join(dir,'DevToolsActivePort');
  for(let i=0;i<80&&!fs.existsSync(portFile);i++) await sleep(100);
  const [port, endpoint]=fs.readFileSync(portFile,'utf8').split(/\r?\n/);
  const ws=new WebSocket('ws://127.0.0.1:'+port+endpoint);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  const pending=new Map(), logs=new Map();
  let id=0;
  function send(method,params={},sessionId) {
    return new Promise((resolve,reject)=>{
      const n=++id;
      const timer=setTimeout(()=>reject(Error("Timed out: "+method)),8000);
      pending.set(n,{resolve,reject,timer});
      ws.send(JSON.stringify({id:n,method,params,sessionId}));
    });
  }
  ws.onmessage=event=>{
    const data=JSON.parse(event.data);
    if(data.id){
      const item=pending.get(data.id);
      pending.delete(data.id); clearTimeout(item?.timer);
      if(data.error) item?.reject(data.error);
      else item?.resolve(data.result);
    } else logs.get(data.sessionId)?.push(data);
  };
  try {
    const results=[];
    for(const [variant,origin] of [['live','https://rhiplaygames.com'],['candidate',process.argv[2]]]){
      for(let i=0;i<5;i++){
        const {browserContextId}=await send('Target.createBrowserContext');
        const {targetId}=await send('Target.createTarget',{url:'about:blank',browserContextId});
        const {sessionId:s}=await send('Target.attachToTarget',{targetId,flatten:true});
        const events=[];logs.set(s,events);
        for(const key of ['Page','Network','Runtime']) await send(key+'.enable',{},s);
        const route=origin+'/first-guess/play?utm_campaign=timing-qa';
        const target='https://play.rhiplaygames.com/?utm_campaign=timing-qa';
        await send('Fetch.enable',{patterns:[{urlPattern:'https://play.rhiplaygames.com/*'}]},s);
        if(variant==='candidate'&&i===4){
          await send('Network.setBlockedURLs',{urls:['*/firstguessRlogo.webp','*/apple.webp','*/google.webp','*Oswald-Medium.ttf','*Inter_24pt-Medium.ttf']},s);
        }
        const started=send('Page.navigate',{url:route},s); started.catch(()=>{});
        const find=(method,predicate)=>events.find(e=>e.method===method&&predicate(e.params))?.params;
        for(let tries=0;tries<150&&!find('Fetch.requestPaused',p=>p.request.url===target);tries++) await sleep(80);
        const paused=find('Fetch.requestPaused',p=>p.request.url===target);
        assert(paused,variant+' did not redirect');
        await sleep(400);
        await send('Fetch.fulfillRequest',{requestId:paused.requestId,responseCode:204},s);
        await started;
        await sleep(1600);
        const timing=await send('Runtime.evaluate',{expression:`(() => ({
          visible: getComputedStyle(document.querySelector('main')).visibility === 'visible',
          painted: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
          scriptEnd:performance.getEntriesByType('resource').find(entry => entry.name.includes('/assets/smart-link/play.js')).responseEnd,
          now:performance.now()
        }))()`,returnByValue:true},s);
        const docRequest=find('Network.requestWillBeSent',p=>p.request.url===route);
        const destinationRequest=find('Network.requestWillBeSent',p=>p.request.url===target);
        assert(docRequest&&destinationRequest);
        const time=(destinationRequest.timestamp-docRequest.timestamp)*1000;
        const {visible,painted,scriptEnd}=timing.result.value;
        assert(visible,'Chooser should be visible after the blocked navigation');
        if(variant==='candidate' && i!==4) assert(painted === null || painted > time + 300,JSON.stringify({painted,time}));
        results.push({variant,trial:i+1,requestMs:Math.round(time),scriptToRequestMs:Math.round(time-scriptEnd),firstContentfulPaintMs:painted,visible,imagesAndFontsBlocked:variant==='candidate'&&i===4});
        await send('Target.disposeBrowserContext',{browserContextId});
      }
    }
    fs.writeFileSync(path.join(__dirname,'timing.json'),JSON.stringify(results,null,2)+'\n');
    console.log(JSON.stringify(results));

  } finally {ws.close();}
}
run().catch(e=>{ console.error(e);process.exitCode=1; }).finally(()=>{chrome.kill();});
