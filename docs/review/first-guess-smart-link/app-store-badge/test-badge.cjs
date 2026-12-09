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
      pending.set(n,{resolve,reject});
      ws.send(JSON.stringify({id:n,method,params,sessionId}));
    });
  }
  ws.onmessage=event=>{
    const data=JSON.parse(event.data);
    if(data.id){
      const item=pending.get(data.id);
      pending.delete(data.id);
      if(data.error) item?.reject(data.error);
      else item?.resolve(data.result);
    } else logs.get(data.sessionId)?.push(data);
  };
  try {
    const results = [];
    for (const [name,width,height] of [['small-phone',320,760],['phone',390,844],['tablet',800,1100],['desktop',1440,1000]]) {
      const {targetId}=await send('Target.createTarget',{url:'about:blank'});
      const {sessionId:s}=await send('Target.attachToTarget',{targetId,flatten:true});
      await send('Page.enable',{},s);
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600},s);
      await send('Page.navigate',{url:process.argv[2]+'/first-guess.html'},s);
      let layout;
      for(let i=0;i<120;i++){
        const {result}=await send('Runtime.evaluate',{expression:`(() => {
          const row=document.querySelector('.first-guess-download-actions');
          if (!row || document.fonts.status !== 'loaded') return null;
          if (row.getBoundingClientRect().bottom > innerHeight) row.scrollIntoView({block:"center"});
          const rect=e=>{const {x,y,width,height}=e.getBoundingClientRect();return {x,y,width,height}};
          return {overflow:document.documentElement.scrollWidth>innerWidth,
            links:[...row.children].map(link=>({url:link.href,label:link.innerText,box:rect(link),image:link.firstElementChild && {alt:link.firstElementChild.alt,loaded:link.firstElementChild.naturalWidth,box:rect(link.firstElementChild)}}))};
        })()`,returnByValue:true},s);
        layout=result?.value;
        if(layout?.links[1]?.image?.loaded && layout.links[2]?.image?.loaded) break;
        await sleep(100);
      }
      assert.deepEqual(layout.links.map(link=>link.url),[
        'https://play.rhiplaygames.com/','https://apps.apple.com/app/id6820224210','https://play.google.com/store/apps/details?id=com.rhiplaygames.firstguess'
      ]);
      const [play,apple,google]=layout.links;
      assert.equal(play.label,'Play First Guess');
      assert.equal(apple.image.alt,'Download on the App Store');
      assert.equal(google.image.alt,'Get it on Google Play');
      assert.equal(apple.image.loaded,3840);
      assert.equal(google.image.loaded,500);
      assert.equal(layout.overflow,false);
      assert.equal(apple.image.box.height,google.image.box.height);
      assert.equal(apple.image.box.y,google.image.box.y);
      assert.equal(google.box.x-(apple.box.x+apple.box.width),12);
      assert(apple.box.height>=44 && google.box.height>=44);
      assert(google.box.x+google.box.width<=width && google.box.y+google.box.height<=height,JSON.stringify({name,width,height,layout}));
      const shot=await send('Page.captureScreenshot',{format:'png'},s);
      fs.writeFileSync(path.join(__dirname,name+'.png'),Buffer.from(shot.data,'base64'));
      results.push({name,width,height,...layout});
      await send('Target.closeTarget',{targetId});
    }
    fs.writeFileSync(path.join(__dirname,'layout-results.json'),JSON.stringify(results,null,2)+'\n');
    console.log(JSON.stringify(results.map(({name,links})=>({name,badgeHeight:links[1].image.box.height}))));
  } finally {ws.close();}
}
run().catch(e=>{ console.error(e);process.exitCode=1; }).finally(()=>{chrome.kill();});
