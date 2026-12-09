const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process');
const base=process.argv[2]||'http://127.0.0.1:5000',edge=process.argv.includes('--edge');
const output=process.env.SMART_LINK_QA_OUTPUT||__dirname;
const exe=edge?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'C:/Program Files/Google/Chrome/Application/chrome.exe';
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'smart-link-'));
const browser=spawn(exe,['--headless=new','--no-first-run','--disable-background-timer-throttling','--disable-renderer-backgrounding','--remote-debugging-port=0','--user-data-dir='+temp,'about:blank'],{windowsHide:true,stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const apple='https://apps.apple.com/app/id6820224210',google='https://play.google.com/store/apps/details?id=com.rhiplaygames.firstguess',web='https://play.rhiplaygames.com/';
const query='?feature=daily-flash-5&utm_source=facebook&utm_medium=paid_social&utm_campaign=first_guess&utm_content=hero-2&utm_term=ignored&gclid=private&fbclid=private&email=private%40example.com&next=https%3A%2F%2Fevil.example%2F&url=http%3A%2F%2Fevil.example';
const tagged=web+'?feature=daily-flash-5&utm_source=facebook&utm_medium=paid_social&utm_campaign=first_guess&utm_content=hero-2';
const iphone='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1';
const ipad=iphone.replace('iPhone; CPU iPhone OS','iPad; CPU OS');
const mac='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15';
const phone='Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
const tablet=phone.replace('Pixel 8','SM-X610').replace(' Mobile','');
const linux='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const cases=edge?[['windows-edge',null,0,tagged]]:[
 ['iphone-safari',iphone,5,apple,[390,844]],['ipad-safari',ipad,5,apple,[820,1180]],
 ['ipad-desktop',mac,5,apple,[820,1180]],['mac-safari',mac,0,tagged],
 ['android-phone',phone,5,google,[393,851]],['android-tablet',tablet,5,google,[800,1100]],
 ['android-desktop-hint',linux,5,google,null,{hint:'Android'}],
 ['facebook-ios',iphone+' [FBAN/FBIOS;FBDV/iPhone16,1;FBAV/514.0]',5,apple],
 ['instagram-ios',iphone+' Instagram 379.0 (iPhone16,1; iOS 18_6; en_GB)',5,apple],
 ['facebook-android',phone+' [FBAN/FB4A;FBAV/514.0]',5,google],
 ['instagram-android',phone+' Instagram 379.0 Android',5,google],
 ['windows-chrome',null,0,tagged],['linux-chrome',linux,0,tagged],
 ['unknown-device','Example Handheld/1.0',2,null],['ambiguous-desktop-tablet',linux,5,null],
 ['share-crawler','facebookexternalhit/1.1',0,null],
 ['back-navigation',null,0,tagged,null,{back:true}],['legacy-back-navigation',null,0,tagged,null,{back:true,legacy:true}],['legacy-blocked',null,0,tagged,null,{legacy:true}],
 ['no-js-apple',null,0,null,[390,844],{manual:['play-apple',apple]}],
 ['no-js-google',null,0,null,null,{manual:['play-android',google]}],
 ['no-js-web',null,0,null,null,{manual:['play-web',web]}],
 ['invalid-and-repeat-campaign',null,0,web+'?feature=home&utm_medium=social',null,
  {query:'?utm_source=two&utm_source=three&utm_medium=social&utm_campaign=person%40example.com&utm_content=https%3A%2F%2Fevil.example'}]
];
(async()=>{
 const portFile=path.join(temp,'DevToolsActivePort');
 for(let i=0;i<100&&!fs.existsSync(portFile);i++)await wait(100);
 const [port,ep]=fs.readFileSync(portFile,'utf8').split(/\r?\n/);
 const ws=new WebSocket('ws://127.0.0.1:'+port+ep);
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
 let id=0;const pending=new Map(),states=new Map();
 const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{
  const i=++id,timer=setTimeout(()=>{pending.delete(i);reject(Error(method+' timed out'));},10000);
  pending.set(i,{resolve,reject,timer});ws.send(JSON.stringify({id:i,method,params,sessionId}));
 });
 ws.onmessage=e=>{
  const o=JSON.parse(e.data);
  if(o.id){const p=pending.get(o.id);pending.delete(o.id);if(p){clearTimeout(p.timer);o.error?p.reject(o.error):p.resolve(o.result)}return;}
  const s=states.get(o.sessionId);if(!s)return;
  if(o.method==='Runtime.exceptionThrown')s.errors.push(o.params.exceptionDetails.text);
  if(o.method==='Fetch.requestPaused'){
   const req=o.params.request;
   if (!(s.back && req.url.endsWith('/favicon.ico') && o.params.resourceType!=='Document')) s.attempts.push({url:req.url,referrer:req.headers.Referer||req.headers.referer||''});
   const response=s.back?{responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/html'}],
     body:Buffer.from('<!doctype html><title>QA destination</title><h1>Reached the test destination</h1>').toString('base64')}:{responseCode:204};
   send('Fetch.fulfillRequest',{requestId:o.params.requestId,...response},o.sessionId).catch(x=>s.errors.push(String(x)));
  }
 };
 async function test([name,ua,touch,expected,view=[1440,930],opts={}]){
  const {browserContextId}=await send('Target.createBrowserContext');
  const {targetId}=await send('Target.createTarget',{url:'about:blank',browserContextId});
  const {sessionId:s}=await send('Target.attachToTarget',{targetId,flatten:true});
  const state={attempts:[],errors:[],back:opts.back};states.set(s,state);
  try{
   for(const k of ['Page','Runtime','Network'])await send(k+'.enable',{},s);
   if(ua){
    await send('Network.setUserAgentOverride',{userAgent:ua,platform:ua===mac?'MacIntel':''},s);
    const source='Object.defineProperty(navigator,"maxTouchPoints",{value:'+touch+'});Object.defineProperty(navigator,"userAgentData",{value:'+JSON.stringify(opts.hint?{platform:opts.hint}:null)+'});';
    await send('Page.addScriptToEvaluateOnNewDocument',{source},s);
   }
   if(opts.legacy) await send('Page.addScriptToEvaluateOnNewDocument',{source:'Object.defineProperty(window,"navigation",{value:undefined});'},s);
   const [width,height]=view||[1440,930];
   await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<650},s);
   await send('Fetch.enable',{patterns:[{urlPattern:'https://*'}]},s);
   if(opts.manual)await send('Emulation.setScriptExecutionDisabled',{value:true},s);
   const route=base+'/first-guess/open'+(opts.query||query);
   await send('Page.navigate',{url:route},s);
   await wait(expected&&!opts.back?2300:900);
   if(opts.manual)await send('Emulation.setScriptExecutionDisabled',{value:false},s);
   const evalJS=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},s);
    assert(!r.exceptionDetails,r.exceptionDetails?.text);return r.result.value;};
   if(opts.back){
    assert.equal(await evalJS('document.title'),'QA destination');
    const {entries,currentIndex}=await send('Page.getNavigationHistory',{},s);
    assert.equal(entries[currentIndex-1]?.url,route,'Chooser must remain in browser history');
    await send('Page.navigateToHistoryEntry',{entryId:entries[currentIndex-1].id},s);
    await wait(2400);
   }
   assert.equal(await evalJS('location.href'),route);
   if(opts.legacy&&!opts.back){
    const {entries,currentIndex}=await send('Page.getNavigationHistory',{},s);
    assert.notEqual(entries[currentIndex-1]?.url,route,'Blocked legacy navigation must restore the original chooser entry');
   }
   assert.deepEqual(state.attempts.map(a=>a.url),expected?[expected]:[],name);
   if(expected&&!opts.back) {
    for(let i=0;i<25;i++){
     if((await evalJS('document.querySelector("#play-status")?.textContent || ""')).includes("open, choose"))break;
     await wait(150);
    }
   }
   await evalJS('Promise.all([document.fonts.ready, ...[...document.images].map(img => img.decode().catch(() => null))]).then(() => true)');
   const layout=await evalJS('({status:document.querySelector("#play-status").textContent,links:[...document.querySelectorAll("nav a")].map(a=>a.href),fit:innerWidth>=document.documentElement.scrollWidth,images:[...document.images].every(i=>i.complete&&i.naturalWidth>0),fonts:document.fonts.check("500 16px Inter")&&document.fonts.check("500 24px Oswald"),cookies:document.cookie,storage:[localStorage.length,sessionStorage.length]})');
   assert.deepEqual(layout.links,[apple,google,opts.manual?web:opts.query?expected:tagged],name);
   assert(layout.fit&&layout.images&&layout.fonts,JSON.stringify({name,layout}));
   assert.equal(layout.cookies,'');assert.deepEqual(layout.storage,[0,0]);
   if(expected&&!opts.back)assert.match(layout.status,/open, choose/,name);
   if(!expected)assert.equal(layout.status,'Choose where to play or get the app.');
   if(['iphone-safari','ipad-desktop','windows-chrome','no-js-apple'].includes(name)){
    const image=await send('Page.captureScreenshot',{format:'png'},s);
    fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(image.data,'base64'));
   }
   if(opts.manual){
    const location=await evalJS('(() => {const r=document.getElementById('+JSON.stringify(opts.manual[0])+').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()');
    await send('Emulation.setScriptExecutionDisabled',{value:true},s);
    for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,...location,button:'left',clickCount:1},s);
    await wait(450);
    assert.deepEqual(state.attempts.map(a=>a.url),[opts.manual[1]]);
   }
   assert(state.attempts.every(a=>!a.referrer));
   assert.deepEqual(state.errors,[]);
   return {name,viewport:[width,height],automatic:expected,manual:opts.manual?.[1]||null,
    javascriptDisabledDuringLoad:!!opts.manual,backChecked:!!opts.back,attempts:state.attempts,layout};
  }catch(error){throw Error(name+": "+(error.stack||error.message));}finally{states.delete(s);await send('Target.disposeBrowserContext',{browserContextId});}
 }
 try{
  const results=[];
  for(let i=0;i<cases.length;i+=4)results.push(...await Promise.all(cases.slice(i,i+4).map(test)));
  fs.writeFileSync(path.join(output,edge?'edge-browser.json':'chrome-browser.json'),JSON.stringify(results,null,2)+'\n');
  console.log(results.length+' browser cases passed.');
 }finally{ws.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{browser.kill();setTimeout(()=>{try{fs.rmSync(temp,{recursive:true,force:true})}catch{}},900);});
