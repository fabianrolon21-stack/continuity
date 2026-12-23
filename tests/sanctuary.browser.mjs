// Starts a disposable loopback fixture with no external responses or real user records.
// node tests/sanctuary.browser.mjs [compute] after building with puppeteer-core and @sparticuz/chromium available.
import chromium from '@sparticuz/chromium'
import puppeteer from 'puppeteer-core'
import http from 'node:http'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:4184',logs=[],errorLog=[]
const identity={id:'synthetic_owner',email:'test@example.invalid',role:'user',privacy_policy:{master_firewall:true,channels:{}}}
const now=new Date().toISOString()
const docs={JournalEntry:[{id:'note1',title:'Blue umbrella',content:'Work became easier with more breaks.',date:now.slice(0,10),created_by_id:identity.id,created_date:now}],CheckIn:[{id:'chk1',date:now.slice(0,10),mood:7,energy:3,stress_level:7,created_by_id:identity.id,created_date:now}]}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,base),path=url.pathname
 if(path.startsWith('/api/')){
  logs.push([req.method,path])
  const n=path.split('/entities/')[1]?.split('/')[0],items=docs[n]||[]
  let data=path.includes('/User/me')?identity:path.includes('public-settings')?{id:'demo',public_settings:{}}:items
  if(path.endsWith('/functions/omniRead'))data={rows:[],checked:2,failed:[]}
  res.setHeader('Content-Type','application/json')
  if(n&&req.method==='POST'){
   let s='';req.on('data',buf=>s+=buf);req.on('end',()=>{const row={id:'syntheticrow',created_by_id:identity.id,...JSON.parse(s)};docs[n]=[...items,row];res.end(JSON.stringify(row))})
   return
  }
  res.end(JSON.stringify(data));return
 }
 const file=path.startsWith('/assets/')||/^\/(sw\.js|manifest\.json|bison.*\.(svg|js))$/.test(path)?'dist'+path:'dist/index.html'
 if(!fs.existsSync(file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',file.endsWith('.woff2')?'font/woff2':file.endsWith('js')?'application/javascript':file.endsWith('css')?'text/css':file.endsWith('svg')?'image/svg+xml':file.endsWith('json')?'application/json':'text/html')
 res.end(fs.readFileSync(file))
})
await new Promise(r=>server.listen(4184,'127.0.0.1',r))
let browser
try{
browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:'shell'})
const page=await browser.newPage()
page.on('pageerror',e=>{console.log('PAGEERROR',e.stack.slice(0,380));errorLog.push(e.message)})
page.on('console',e=>{if(e.type()==='error')console.log('console',e.text().slice(0,180))})
await page.setRequestInterception(true)
const requests=[]
page.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.url());if(r.url().startsWith('http')&&!r.url().startsWith(base))r.respond({status:200,body:'',contentType:'text/css'});else r.continue()})
await page.evaluateOnNewDocument(()=>{localStorage.setItem('base44_access_token','mock');localStorage.setItem('continuity.walkthrough.3.synthetic_owner','1');localStorage.setItem('base44_analytics_denied','1')})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const visit=async path=>{await page.goto(base+path,{waitUntil:'domcontentloaded'});await sleep(740)}
const body=()=>page.evaluate(()=>document.body.innerText.slice(-720))
const wait=async text=>{await page.waitForFunction(s=>document.body.innerText.includes(s),{timeout:4600},text)}
const btn=async(name,selector='button,summary,a')=>{
 const h=await page.evaluateHandle((label,sel)=>[...document.querySelectorAll(sel)].find(x=>x.offsetHeight&&x.textContent.trim().includes(label)),name,selector)
 if(!h.asElement())throw Error('No '+name+' in '+(await body()).slice(-430))
 await h.asElement().evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));await sleep(180);await h.asElement().click();await sleep(220)
}
const dims=()=>page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,...['.s-top','.habitat','.workspace','.feed','.compose','.s-dock','.b-dialog'].map(s=>{const r=document.querySelector(s)?.getBoundingClientRect();return r&&[r.y|0,r.height|0,r.right|0]})])
const input=async(sel,str)=>{await page.focus(sel);await page.keyboard.down('Control');await page.keyboard.press('KeyA');await page.keyboard.up('Control');await page.keyboard.sendCharacter(str);await sleep(80)}
const send=async s=>{await input('.compose textarea',s);await page.keyboard.press('Enter');await sleep(370)}
const photo=name=>page.screenshot({path:'/tmp/'+name+'.jpg',type:'jpeg',quality:85})
const click=async s=>{await page.click(s);await sleep(230)}
await page.setViewport({width:390,height:844})

if(process.argv[2]==='compute'){
await visit('/for-you')
await wait('Your Top Three')
await click('.s-dock button')
await wait('Sanctuary')
await sleep(1400);await photo('alive_map')
console.log('map',await dims(),await page.$$eval('.j-scene button',x=>x.map(n=>n.textContent)))
await btn('Replay trail','dialog button')
await btn('Pause today','dialog button');await wait('Resume')
await btn('Resume','dialog button')
await btn('Campfire','.j-scene button')
await wait('What’s on your mind')
await send('show my calibration')
await wait('Clarity Brief')
assert.equal(await page.$eval('.j-brief .j-line',n=>n.textContent.includes('50%')),true)
await sleep(600)
await photo('alive_chat')
assert.equal(await page.evaluate(()=>{const reply=document.querySelector('.botline .bubble').getBoundingClientRect(),feed=document.querySelector('.feed').getBoundingClientRect();return reply.top>=feed.top-2&&reply.bottom<feed.bottom}),true)
await btn('Layers & next steps','.j-brief summary')
await btn('More data would help','.j-brief summary')
await btn('Log Twin state','.j-brief button');await wait('+1 Twin observation')
console.log('PASS real gap closure')
await btn('Next steps','.j-brief summary')
await btn('Save to Vault','.j-brief button');await wait('Saved · Vault')
await visit('/vault')
await wait('Brier scores')
await visit('/commons')
await wait('Commons & Free Tiers')
await btn('Test ButterflyGate')
await wait('Branch C')
await btn('Energy & limits','summary')
await page.select('article details select','low')
await btn('Save limits')
await wait('Limits saved')
await visit('/bison');await wait('What’s on your mind')
await send('what can you do')
await wait('Credits paused')
console.log('PASS credit fallback')
await visit('/for-you')
await wait('Your Top Three')
await click('.s-ribbon button[aria-label=Privacy]')
await btn('Device compute','summary')
await btn('Lend Local Compute','button')
await wait('Device compute · lent')
await btn('Lend Local Compute','button')
await wait('Device compute · off')
await click('dialog [aria-label=Close]')
for(const width of [320,360,390,430,960]){
 await page.setViewport({width,height:800})
 await sleep(280)
 const m=await dims()
 console.log(width,m[1],await page.$eval('.s-head',n=>[n.scrollWidth,n.clientWidth]))
 assert.equal(m[0],m[1])
}
console.log('PASS mobile navigation')
}else{
await visit('/for-you');console.log('for-you',await body());await photo('home4')
await wait('Your Top Three')
await click('.s-dock a[href="/bison"]');await photo('studio4')
console.log('studio',await body(),await dims())
await click('.s-dock button');await wait('Shadow Twin');await photo('mapx');await click('dialog [aria-label=Close]')
await click('.s-ribbon button[aria-label=Privacy]');await wait('Knowledge & search');await photo('fire4');await click('dialog [aria-label=Close]')
await sleep(250)
const receipts=()=>page.evaluate(()=>['bison.compute.synthetic_owner','bison.budget.2.synthetic_owner','bison.journey.synthetic_owner'].map(k=>localStorage.getItem(k)))
const before=await receipts()
requests.length=0
await send('What if I send a message and delete every file?')
await wait('SANDBOX BUBBLE ACTIVE');await photo('bubble4')
await btn('Try another branch','dialog button')
await btn('Replay','dialog button')
await wait('Reality vs Sandbox')
await wait('Clarity Brief')
assert.deepEqual(before,await receipts())
console.log('bubble requests',requests);assert.deepEqual(requests,[])
await btn('Promote to Real Plan','dialog button')
await btn('Cancel','dialog button')
assert.equal(docs.JournalEntry.length,1)
console.log('PASS containment')
await btn('Decide','.workspace nav button')
await btn('Seal a prediction','.workspace button')
await input('dialog input[placeholder="What did you choose?"]','Apply for the job')
await input('dialog input[maxlength="200"]','I will be happy I applied')
await input('dialog input[aria-label="Probability percent"]','70')
await btn('Seal my call','dialog button')
await wait('Sealed in Vault')
await btn('View calibration','dialog a')
await wait('70%')
console.log('PASS seal',await body())
await visit('/lab?mode=Wall')
await input('textarea[aria-label="Binary events"]','10011'.repeat(50))
await btn('Append events')
await wait('250 events')
await btn('Seal holdout')
await page.select('[aria-label=Baseline]','iid_shuffle');await btn('Shuffle preview')
await btn('Run search');await wait('Models');await photo('wall4')
await btn('Next · Freeze')
await btn('Freeze models');await wait('Predict unseen')
await btn('Predict unseen')
await wait('Reveal once')
await visit('/lab?mode=Wall');await wait('Reveal once');await btn('Reveal once');await wait('Next · Scale')
await wait('beat the reference');await wait('mean gap between forecasts');await btn('Save tool in Forge');await wait('Open in Forge');console.log('PASS user and independent Shadow, persisted holdout')
await btn('Next · Scale');await photo('charts4')
await btn('Next · Wall')
await btn('Next · Study')
await btn('Save to Vault & start fresh')
await click('.s-dock a[href="/vault"]')
await btn('Reports','.s-rail button')
await wait('Confirmed insights')
console.log('PASS wall')
await visit('/lab?mode=Wall')
await wait('more observations needed')
assert.equal(await page.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent.includes('Seal holdout')).disabled),true)
console.log('PASS reused window blocked')
await visit('/forge')
await wait('Run frozen predictor');await btn('Run frozen predictor');await wait('Next Yes');console.log('PASS frozen predictor')
await visit('/bison')
await send('show my calibration')
await wait('Brier scores');console.log('PASS Bison local calibration');await photo('readx')
await send('show my wall reports')
await wait('beat the reference');console.log('PASS Bison local report')
await page.evaluate(()=>{const real=Date.now;Date.now=()=>real()+31*86400000})
await click('.s-dock a[href="/for-you"]')
await page.waitForSelector('.s-autopsy select',{timeout:3000})
await page.select('.s-autopsy select','sound')
await btn('No · reveal','.s-autopsy button');await wait('Even odds')
await wait('0.490')
console.log('PASS resolved 70% No, Brier .49')
await visit('/lab?mode=Canary')
await btn('Run canary')
await wait('Pass');console.log('PASS canary')
await visit('/privacy')
await btn('Block external channels','.s-toggle')
await btn('Knowledge & search','summary')
await btn('Web / Wikipedia','.s-toggle')
await wait('1 channels open');console.log('PASS privacy count')
await btn('Block external channels','.s-toggle')
await wait('0 channels open');console.log('PASS closed firewall')
}
assert.equal(errorLog.length,0);console.log('PAGE ERRORS',errorLog.length)
}catch(e){console.log('FAIL',e.stack.slice(0,720),logs.slice(-2));try{const p=(await browser.pages()).at(-1);console.log('LAST',await p.evaluate(()=>document.body.innerText.slice(-450)))}catch{}process.exitCode=1}finally{await browser?.close();server.close()}
