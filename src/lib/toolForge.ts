import {requireOutside} from './containment'
export interface ForgedToolManifest{
 id:string;name:string;version:string;description:string
 inputSchema:Record<string,any>;outputSchema:Record<string,any>
 permissions:['simulate'];code:string;hash?:string;enabled?:boolean;createdAt?:string
}
export const example:ForgedToolManifest={id:'break-budget',name:'Break budget',version:'1.0',description:'How many minutes are left?',inputSchema:{minutes:'number'},outputSchema:{result:'number'},permissions:['simulate'],code:'input.minutes 5 - 0 max'}
// A small postfix number language. No JavaScript compilation, imports, object
// traversal, or host functions. Input names are direct own-properties only.
export function validateToolManifest(m:any){
 const errors:string[]=[]
 if(!m||!['id','name','version','description','code'].every(k=>typeof m[k]==='string'&&m[k].trim()))return {ok:false,errors:['Missing fields']}
 if(!/^[a-z][a-z0-9-]{0,63}$/.test(m.id)||!/^\d+(\.\d+){0,3}$/.test(m.version))errors.push('Check ID and version')
 if(!Array.isArray(m.permissions)||m.permissions.length!==1||m.permissions[0]!=='simulate')errors.push('Simulation permission only')
 if(m.code.length>2048||m.name.length>80||m.description.length>280||JSON.stringify(m).length>16000)errors.push('Tool too large')
 const fields=Object.keys(m.inputSchema||{})
 if(!fields.length||fields.length>24||fields.some(k=>!(/^[a-z][a-z0-9_]{0,39}$/i.test(k))||m.inputSchema[k]!=='number')||m.outputSchema?.result!=='number')errors.push('Only named number fields are supported')
 let depth=0
 for(const t of m.code.slice(0,2049).trim().split(/\s+/)){
  if(/^-?\d+(\.\d+)?$/.test(t)||t.startsWith('input.')&&fields.includes(t.slice(6)))depth++
  else if(['+','-','*','/','min','max'].includes(t)&&depth>=2)depth--
  else if(!['round','abs','sqrt'].includes(t)||depth<1){errors.push('Unsupported operation or missing number');break}
 }
 if(depth!==1)errors.push('The expression must yield one number')
 return {ok:errors.length===0,errors}
}
export async function hashText(text:string){
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
 return Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('')
}
export async function pack(m:any){
 const v=validateToolManifest(m)
 if(!v.ok)throw Error(v.errors.join(' · '))
 const {id,name,version,description,inputSchema,outputSchema,permissions,code}=m
 const body={id,name,version,description,inputSchema,outputSchema,permissions,code}
 const hash=await hashText(JSON.stringify(body))
 if(m.hash&&hash!==m.hash)throw Error('Content changed. Remove the old hash to create a new version.')
 return {...body,hash,enabled:false,createdAt:new Date().toISOString()}
}
export function downloadArtifact(filename:string,content:string|Blob,mime='application/json'){
 requireOutside()
 const href=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type:mime}))
 const a=document.createElement('a');a.href=href;a.download=filename;a.click()
 setTimeout(()=>URL.revokeObjectURL(href),4000)
}
export function importFileAsText(file:File){
 requireOutside()
 if(file.size>64000)throw Error('Use a small tool JSON.')
 return file.text()
}
export async function chooseFile(){
 requireOutside()
 const [entry]=await (window as any).showOpenFilePicker({multiple:false,types:[{description:'Bison tool',accept:{'application/json':['.json']}}]})
 return importFileAsText(await entry.getFile())
}
const runner=String.raw`self.onmessage=({data:{tokens,input}})=>{
 const s=[]
 for(const t of tokens){
  if(t.startsWith('input.'))s.push(input[t.slice(6)])
  else if(['abs','round','sqrt'].includes(t))s.push(Math[t](s.pop()))
  else if(['+','-','*','/','min','max'].includes(t)){
   const b=s.pop(),a=s.pop()
   s.push(t==='+'?a+b:t==='-'?a-b:t==='*'?a*b:t==='/'?a/b:t==='min'?Math.min(a,b):Math.max(a,b))
  }else s.push(Number(t))
  if(!Number.isFinite(s[s.length-1]))return self.postMessage(null)
 }
 self.postMessage(s[0])
}`
export async function runForgedToolInWorker(manifest:any,input:any,timeoutMs=1500):Promise<number>{
 const tool=await pack(manifest)
 const safeInput={}
 for(const key of Object.keys(tool.inputSchema)){
  if(!Number.isFinite(input?.[key]))throw Error('Expected a number for '+key)
  safeInput[key]=input[key]
 }
 requireOutside()
 const url=URL.createObjectURL(new Blob([runner],{type:'text/javascript'}))
 let worker:Worker|undefined,id
 try{
  const w=worker=new Worker(url)
  return await new Promise((resolve,reject)=>{
   id=setTimeout(()=>reject(Error('Tool timeout')),Math.max(0,Math.min(timeoutMs,1500)))
   w.onerror=()=>reject(Error('Worker unavailable'))
   w.onmessage=e=>Number.isFinite(e.data)?resolve(e.data):reject(Error('No finite result'))
   w.postMessage({tokens:tool.code.trim().split(/\s+/),input:safeInput})
  })
 }finally{clearTimeout(id);worker?.terminate();URL.revokeObjectURL(url)}
}
export class ToolRegistry{
 constructor(public id:string){}
 get key(){if(!this.id)throw Error('Sign in to keep tools');return 'bison.forge.v1.'+this.id}
 list():ForgedToolManifest[]{try{return JSON.parse(localStorage.getItem(this.key)||'[]')}catch{return []}}
 store(rows:ForgedToolManifest[]){requireOutside();localStorage.setItem(this.key,JSON.stringify(rows));return rows}
 async install(m:any){
  const entry=await pack(m),all=this.list()
  if(all.some(x=>x.id===entry.id&&x.version===entry.version))throw Error('Version exists. Change version first.')
  if(all.length>=60)throw Error('Version limit reached.')
  return this.store([entry,...all])
 }
 async enable(m:ForgedToolManifest,enabled:boolean){
  await pack(m)
  return this.store(this.list().map(x=>x.id===m.id?{...x,enabled:x.hash===m.hash&&enabled}:x))
 }
 rollback(id:string){
  const versions=this.list().filter(x=>x.id===id)
  const before=versions[versions.findIndex(x=>x.enabled)+1]
  if(!before||!versions.some(x=>x.enabled))throw Error('No older version to restore')
  return this.enable(before,true)
 }
}
