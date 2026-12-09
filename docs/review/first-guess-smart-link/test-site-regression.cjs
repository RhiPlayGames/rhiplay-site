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
    const tests = await Promise.all([
      ['phone',390,844], ['tablet',800,1100], ['desktop',1440,1000]
    ].map(async ([name,width,height])=>{
      const {browserContextId}=await send('Target.createBrowserContext');
      const {targetId}=await send('Target.createTarget',{url:'about:blank',browserContextId});
      const {sessionId:s}=await send('Target.attachToTarget',{targetId,flatten:true});
      const events=[];logs.set(s,events);
      for(const key of ['Page','Network','Runtime','Log']) await send(key+'.enable',{},s);
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600},s);
      const evalJS=async expression=>{
        const response=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},s);
        if(response.exceptionDetails) throw Error(response.exceptionDetails.exception?.description||response.exceptionDetails.text);
        return response.result.value;
      };
      const baseUrl=process.argv[2]+'/'
      const result=[];
      const paths=[...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>https:\/\/rhiplaygames\.com\/([^<]*)<\/loc>/g)].map(match=>match[1]); assert.equal(paths.length,35);
      for(const route of paths){
        await send('Page.navigate',{url:baseUrl+route},s);
        for(let i=0;i<80;i++){
          const ready=await evalJS('location.href === '+JSON.stringify(baseUrl+route)+' && document.readyState === "complete"');
          if(ready)break;
          await sleep(100);
        }
        await evalJS('Promise.all([...document.images].map(img => img.decode().catch(() => null))).then(() => true)'); if(route==='') await sleep(500);
        await evalJS('document.fonts.ready.then(()=>true)'); const layout=await evalJS('({title:document.title,scrollWidth:document.documentElement.scrollWidth,width:innerWidth,h1:document.querySelector("h1")?.innerText,adTags:[...document.scripts].filter(n=>n.src.includes("adsbygoogle.js")).length})');
        assert(layout.h1,route); const assets=await evalJS('([...document.images].filter(img => !img.naturalWidth).map(img => img.getAttribute("src")))'); if(assets.length){await sleep(800); const unresolved=await evalJS('([...document.images].filter(img=>!img.naturalWidth).map(img=>img.getAttribute("src")))'); assert.deepEqual(unresolved,[],name+' '+route);} if(route.startsWith('guide-') || ['sports','food-and-drink','general-knowledge','books-and-literature','art-and-culture','technology-and-inventions','trivia','game-modes'].some(slug=>route===slug+'.html')){assert.equal(await evalJS('getComputedStyle(document.body).backgroundColor'),'rgb(255, 255, 255)',route); assert.equal(await evalJS('getComputedStyle(document.querySelector("main a:not(.btn)")).color'),'rgb(254, 94, 2)',route);}
        assert(layout.scrollWidth<=layout.width,JSON.stringify({name,route,layout}));
        if(['science','geography','history','animals','music','film','daily-trivia','sports','food-and-drink','general-knowledge','books-and-literature','art-and-culture','technology-and-inventions'].some(topic=>route===topic+'.html')){
          const play=await evalJS(`(() => {
            const questions=[...document.querySelectorAll('.question')];
            const complete=[];
            questions.forEach((q,i)=>{
              const box=q.querySelector('.clue-play');
              const form=box.querySelector('form'), input=form.querySelector('input');
              const next=box.querySelector('.next');
              const details=q.querySelector('details');
              if(!details.hidden || q.querySelectorAll('.clues li:not([hidden])').length!==1) throw Error('initial clue/details state');
              const correct=q.querySelector('[data-answer=true]').textContent;
              if(i===1 || i===2) next.click();
              if(i===2) {
                next.click();
                if(!next.disabled) throw Error('last clue button still active');
              }
              if(i===3) {
                for(let wrong=0;wrong<3;wrong++){
                  input.value='qaz unmapped wrong answer';form.requestSubmit();
                  if(wrong<2&&!box.querySelector('.clue-status').textContent.includes((2-wrong)+' guesses left'))throw Error('lives');
                }
              } else if(i===4) box.querySelector('.reveal').click();
              else {
                input.value=q.querySelector('[data-answer=true]').dataset.aliases?.split('|')[0] && i>4 ? q.querySelector('[data-answer=true]').dataset.aliases.split('|')[0] : correct;
                form.requestSubmit();
              }
              if(!details.open || details.hidden || !box.hidden) throw Error('finish not displayed '+i+' '+correct);
              complete.push(q.querySelector('.feedback').textContent);
            });
            return {count:questions.length,score:document.querySelector('#score').textContent,complete};
          })()`);
          const expected=route==='daily-trivia.html'?5:12;
          assert.equal(play.count,expected);
          assert(play.score.startsWith((60+30*(expected-5))+' points'),JSON.stringify(play));
          assert(play.complete[0].includes('+30')&&play.complete[1].includes('+20')&&play.complete[2].includes('+10')&&play.complete[3].startsWith('Answer:')&&play.complete[4].startsWith('Answer:'));
          {
            await evalJS('document.querySelector("#restart").click(); true');
            let score='';
            for(let i=0;i<20;i++){await sleep(120);score=await evalJS('document.querySelector("#score")?.textContent');if(score?.startsWith('0 points'))break;}
            assert(score?.startsWith('0 points'));
          }
          result.push({route,layout,play});
        } else result.push({route,layout});
      }
            const dailyCoverage=[];
      if (name==='desktop') {
        const source=fs.readFileSync('daily-trivia.js','utf8');
        const bank=JSON.parse(source.split('const bank = ')[1].split('];')[0]+']');
        assert.equal(bank.length,36);
        const remaining=new Set(bank.map((_,i)=>i));
        const dayChoices=Array.from({length:36},(_,n)=>{
          const when=new Date(Date.UTC(2026,11,8+n,12)), day=Math.floor(when.getTime()/86400000);
          return {when,indices:Array.from({length:5},(_,i)=>(day*5+i*13)%36)};
        });
        while(remaining.size){
          dayChoices.sort((a,b)=>b.indices.filter(i=>remaining.has(i)).length-a.indices.filter(i=>remaining.has(i)).length);
          const date=dayChoices.shift();
          const source='globalThis.Date=class extends Date{constructor(...args){super(...(args.length?args:['+date.when.getTime()+']));}};';
          const {identifier}=await send('Page.addScriptToEvaluateOnNewDocument',{source},s);
          const url=baseUrl+'daily-trivia.html?qaDate='+date.when.toISOString().slice(0,10);
          await send('Page.navigate',{url},s);
          let ready=false;
          for(let i=0;i<80;i++){
            try {ready=await evalJS('location.href === '+JSON.stringify(url)+' && !!document.querySelector(".clue-play form")');}catch{}
            if(ready) break;
            await sleep(100);
          }
          assert(ready,url);
          const shown=await evalJS(`(() => {
            const answers=[];
            document.querySelectorAll('.question').forEach(q=>{
              const answer=q.querySelector('[data-answer=true]').textContent;
              const form=q.querySelector('form');
              form.querySelector('input').value=answer;
              form.requestSubmit();
              if(!q.querySelector('.feedback').textContent.includes('+30') || !q.querySelector('details').open) throw Error('Daily trivia failed');
              answers.push(answer);
            });
            return answers;
          })()`);
          assert.deepEqual(shown,date.indices.map(i=>bank[i][0]));
          for(const i of date.indices) remaining.delete(i);
          dailyCoverage.push({date:date.when.toISOString().slice(0,10),bankPositions:date.indices.map(i=>i+1)});
          await send('Page.removeScriptToEvaluateOnNewDocument',{identifier},s);
        }
      }      const exceptions=events.filter(x=>x.method==='Runtime.exceptionThrown').map(x=>x.params.exceptionDetails.text);
      assert.deepEqual(exceptions,[]);
      const ads=events.filter(x=>x.method==='Network.requestWillBeSent').map(x=>new URL(x.params.request.url)).filter(u=>/googlesyndication|doubleclick|fundingchoices/.test(u.hostname)).map(u=>u.host+u.pathname);
      await send('Target.disposeBrowserContext',{browserContextId});
            const adAuctions=events.filter(x=>x.method==='Network.requestWillBeSent'&&/\/(pagead\/ads|gampad\/ads)(?:\?|$)/.test(x.params.request.url));
      assert.equal(adAuctions.length,0,'Unexpected production ad request on site');
      return {name,result,dailyCoverage,ads:[...new Set(ads)].map(p=>p.replace(/\/(el|f)\/[\w-]+/,'/$1/[redacted]')),exceptions,adAuctions:adAuctions.length};
    }));
    fs.writeFileSync(path.join(base,'docs/review/first-guess-smart-link','website-regression.json'),JSON.stringify(tests,null,2));
    const visits=tests.flatMap(t=>t.result);const quizzes=visits.filter(v=>v.play); console.log(JSON.stringify({layouts:visits.length,walkthroughs:quizzes.length,questionInteractions:quizzes.reduce((n,v)=>n+v.play.count,0),restarts:quizzes.length}));
  } finally {ws.close();}
}
run().catch(e=>{ console.error(e);process.exitCode=1; }).finally(()=>{chrome.kill();});
