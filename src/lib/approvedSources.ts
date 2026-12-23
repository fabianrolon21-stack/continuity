import {requireOutside} from './containment'
import {requireCompute,freeResourceBroker} from './freeResourceBroker'
import {readCached} from './bison/privacy/firewallPolicy'

const indicators={
 unemployment:['SL.UEM.TOTL.ZS','US unemployment · % of labor force'],
 internet:['IT.NET.USER.ZS','US internet use · % of population']
}
export function referenceFor(q:string){
 if(!/\b(us|usa|united states|u\.s\.)\b/i.test(q))return ''
 return /unemployment rate/i.test(q)?'unemployment':/internet (use|access)/i.test(q)?'internet':''
}
function check(...channels:string[]){
 requireOutside()
 const p=readCached()
 if(freeResourceBroker.disabled||!freeResourceBroker.uid||!['US','global'].includes(freeResourceBroker.region)||p.master_firewall!==false||p.lockdown||channels.some(c=>!p.channels?.[c]))throw Error('Check the channel and location policy.')
}
async function once(url:string,init:RequestInit,channels:string[]){
 check(...channels)
 const uid=freeResourceBroker.uid
 const c=new AbortController(),cancel=()=>c.abort()
 window.addEventListener('bison:contain',cancel)
 const timer=setTimeout(cancel,12000)
 try{
  const r=await fetch(url,{...init,redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:c.signal})
  if(!r.ok||!r.body)throw Error('Source unavailable. No automatic retry.')
  const reader=r.body.getReader(),decoder=new TextDecoder()
  let text='',size=0
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   if((size+=value.length)>65536){await reader.cancel();throw Error('Response too large.')}
   text+=decoder.decode(value,{stream:true})
  }
  check(...channels)
  if(uid!==freeResourceBroker.uid)throw Error('Profile changed.')
  return JSON.parse(text+decoder.decode())
 }finally{clearTimeout(timer);window.removeEventListener('bison:contain',cancel)}
}
export function cachedRate(id:string){
 try{
  check('web')
  const row=JSON.parse(localStorage.getItem('bison.rate.'+freeResourceBroker.uid+'.'+id)||'null')
  if(row&&Date.now()-row.at<86400000&&Object.hasOwn(indicators,id)&&row.source==='https://data.worldbank.org/indicator/'+indicators[id][0])return row
 }catch{}
 return null
}
export async function publicRate(id:string,refId?:string){
 if(!Object.hasOwn(indicators,id))return null
 const cached=cachedRate(id)
 if(cached)return cached
 const [code,label]=indicators[id]
 await requireCompute('reference','read',{refId})
 const data=await once('https://api.worldbank.org/v2/country/USA/indicator/'+code+'?format=json&mrnev=5',{},['web'])
 const events=data[1]?.filter(r=>r.indicator?.id===code&&r.countryiso3code==='USA'&&/^\d{4}$/.test(r.date)&&Number.isFinite(r.value)&&r.value>=0&&r.value<=100)?.sort((a,b)=>b.date-a.date)
 if(!events?.length)throw Error('No comparable data.')
 const values=events.map(e=>e.value)
 const rate={referenceClass:label,value:values[0],range:[Math.min(...values),Math.max(...values)],asOf:events[0].date,from:events.at(-1).date,at:Date.now(),source:'https://data.worldbank.org/indicator/'+code}
 localStorage.setItem('bison.rate.'+freeResourceBroker.uid+'.'+id,JSON.stringify(rate))
 return rate
}
export function ownEndpoint(raw:string){
 const u=new URL(raw)
 if(u.username||u.password||u.search||u.hash||!['/api/chat','/v1/chat/completions'].includes(u.pathname))throw Error('Use the full /api/chat or /v1/chat/completions URL with no query or credentials.')
 const local=['localhost','127.0.0.1','[::1]'].includes(u.hostname)
 if(u.protocol!=='https:'&&!(local&&u.protocol==='http:'))throw Error('Use HTTPS outside loopback.')
 return {url:u.href,local,ollama:u.pathname==='/api/chat'}
}
export async function ownModel(raw:string,key:string,model:string,summary:{observations:number;survivors:number;reviews:number}){
 const {url,local,ollama}=ownEndpoint(raw)
 if(!/^[\w:./-]{1,100}$/.test(model)||key.length>500||/[\r\n]/.test(key)||key&&new URL(url).protocol!=='https:')throw Error('Check model name. Keys require HTTPS.')
 const counts=[summary.observations,summary.survivors,summary.reviews]
 if(!counts.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid counts.')
 const content='Reply in two short sentences with one reversible way to improve study quality. Do not invent results. Counts for observations, surviving models and reviewed calls, respectively: '+counts.join(', ')
 const body=JSON.stringify({model,stream:false,messages:[{role:'user',content}],...(ollama?{options:{num_predict:160}}:{max_tokens:160})})
 await requireCompute('byok',local?'local':'remote',{tokens:body.length+160,dataVolumeMB:body.length/1e6})
 const data=await once(url,{method:'POST',body,headers:{'Content-Type':'application/json',...key?{Authorization:'Bearer '+key}:{}}},['custom_api','external_ai'])
 const result=ollama?data?.message?.content:data?.choices?.[0]?.message?.content
 if(typeof result!=='string')throw Error('No model response.')
 return result.slice(0,700)
}
