import {requireOutside} from './containment'
import {requireCompute,freeResourceBroker} from './freeResourceBroker'
import {serial} from './computeBudget'
import {hashText} from './toolForge'

export interface MeshNode {id:string;label:string;trust:'self'|'paired';enabled:boolean;maxConcurrentJobs:number;key:string}
export interface ComputeJob {id:string;sender:string;to:string;expires:number;kind:'simulate';world:'periodic'|'iid';sandboxOnly:true;budgetMs:number}
const enc=new TextEncoder()
const encode=(b:ArrayBuffer)=>btoa(String.fromCharCode(...new Uint8Array(b)))
const decode=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const ec={name:'ECDSA',namedCurve:'P-256'},algorithm={name:'ECDSA',hash:'SHA-256'}
const publicKey=(s:string)=>crypto.subtle.importKey('raw',decode(s),ec,false,['verify'])
const fingerprint=(key:string)=>hashText(key)
function check(txt:string,cap=2000000){
 requireOutside()
 if(typeof txt!=='string'||txt.length>cap||enc.encode(txt).length>cap)throw Error('Packet exceeds the size limit.')
}
export class ComputeMesh {
 private privateKey?:CryptoKey
 private nodes=new Map<string,MeshNode>()
 private id=''
 private owner=''
 private busy=false
 async identity(){
  requireOutside()
  const uid=freeResourceBroker.uid
  if(!uid)throw Error('Sign in first.')
  const pair=await crypto.subtle.generateKey(ec,false,['sign','verify']) as CryptoKeyPair
  const key=encode(await crypto.subtle.exportKey('raw',pair.publicKey)),id=await fingerprint(key)
  this.nodes.clear();this.owner=uid;this.id=id;this.privateKey=pair.privateKey
  this.nodes.set(id,{id,label:'This device',trust:'self',enabled:true,maxConcurrentJobs:1,key})
  return {key,id}
 }
 listNodes(){return [...this.nodes.values()].map(x=>({...x}))}
 disable(id:string){this.nodes.delete(id)}
 private session(){
  requireOutside()
  if(!this.privateKey||freeResourceBroker.uid!==this.owner||!this.owner)throw Error('Create a session key first.')
 }
 async registerPairedNode(key:string,expected:string){
  this.session()
  check(key,128);await publicKey(key)
  const id=await fingerprint(key)
  if(id!==expected.trim()||this.id===id)throw Error('Confirm the other device’s full fingerprint.')
  this.nodes.set(id,{id,key,trust:'paired',label:'Paired '+id.slice(0,10),enabled:true,maxConcurrentJobs:1})
  return id
 }
 async sign(to:string,world:ComputeJob['world']='periodic'){
  this.session()
  if(!this.nodes.get(to)?.enabled||!['periodic','iid'].includes(world))throw Error('Select a paired recipient.')
  await requireCompute('paired','synthetic')
  const job:ComputeJob={id:crypto.randomUUID(),sender:this.id,to,expires:Date.now()+300000,kind:'simulate',world,sandboxOnly:true,budgetMs:5000}
  const body=JSON.stringify(job)
  const signature=encode(await crypto.subtle.sign(algorithm,this.privateKey!,enc.encode(body)))
  return JSON.stringify({body,signature})
 }
 async dispatch(packet:string,run:(world:string,signal:AbortSignal)=>Promise<any>){
  this.session()
  check(packet)
  if(this.busy)throw Error('One job at a time.')
  this.busy=true
  const c=new AbortController(),cancel=()=>c.abort()
  let timeout
  try{
   const {body,signature}=JSON.parse(packet)
   check(body,1024);check(signature,128)
   const job=JSON.parse(body)
   const peer=this.nodes.get(job.sender)
   if(!peer?.enabled||job.to!==this.id||job.kind!=='simulate'||!['periodic','iid'].includes(job.world)||job.sandboxOnly!==true||job.budgetMs!==5000||
    !Number.isSafeInteger(job.expires)||job.expires<Date.now()||job.expires>Date.now()+300000||typeof job.id!=='string'||!/^[0-9a-f-]{36}$/.test(job.id)||
    !await crypto.subtle.verify(algorithm,await publicKey(peer.key),decode(signature),enc.encode(body)))throw Error('Invalid, expired or unpaired job.')
   this.session()
   const key='bison.mesh.seen.'+this.owner+'.'+this.id
   await serial(key,()=>{
    const seen=JSON.parse(localStorage.getItem(key)||'{}')
    if(seen[job.id])throw Error('This job already ran.')
    for(const id in seen)if(seen[id]<Date.now())delete seen[id]
    seen[job.id]=job.expires
    localStorage.setItem(key,JSON.stringify(seen))
   })
   await requireCompute('paired','synthetic',{charge:2,dataVolumeMB:enc.encode(packet).length/1e6})
   this.session()
   if(!this.nodes.has(job.sender)||job.expires<Date.now())throw Error('No longer paired or valid.')
   window.addEventListener('bison:contain',cancel)
   timeout=setTimeout(cancel,job.budgetMs)
   // Only the validated world identifier enters the bundled compute worker.
   return await run(job.world,c.signal)
  }finally{this.busy=false;clearTimeout(timeout);window.removeEventListener('bison:contain',cancel)}
 }
}
