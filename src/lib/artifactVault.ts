import {disk,readLocal,artifactsChanged} from './fabric'
import {pack} from './toolForge'
import {requireOutside} from './containment'
const MAX=8*1024*1024
async function digest(buffer:ArrayBuffer){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))).map(v=>v.toString(16).padStart(2,'0')).join('')
}
const check=(ok:boolean)=>{if(!ok)throw Error('Use a supported file up to 8 MB. ZIP packs must be uncompressed Bison packs.')}
async function fromFile(file:File){
 const ext=file.name.toLowerCase().split('.').pop()||''
 check(file.size>0&&file.size<=MAX&&/^(pdf|csv|md|json|txt|jpg|jpeg|png|webp|mp3|wav|ogg|m4a|webm)$/.test(ext))
 const data=await file.arrayBuffer(),id=await digest(data)
 let summary='',workflow:any,validated=false
 if(ext==='pdf'){
  const pdf=await import('pdfjs-dist')
  pdf.GlobalWorkerOptions.workerSrc=(await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
  const task=pdf.getDocument({data:new Uint8Array(data),isEvalSupported:false,disableFontFace:true,useSystemFonts:false})
  try{
   const doc=await task.promise
   for(let i=1;i<=Math.min(doc.numPages,5)&&summary.length<1500;i++){
    const page=await doc.getPage(i)
    summary+=(await page.getTextContent()).items.map((x:any)=>x.str||'').join(' ')
   }
   summary=summary||doc.numPages+' pages · no text layer'
  }finally{await task.destroy()}
 }else if(['csv','md','json','txt'].includes(ext)){
  summary=await file.slice(0,5000).text()
  if(ext==='json'){
   const x=JSON.parse(await file.text())
   if(x?.permissions||x?.code){workflow=await pack(x);validated=true}
   else if(x?.is_sandbox===true&&typeof x.scenario==='string'&&x.scenario.trim().length&&x.scenario.length<=1600){
    workflow={scenario:x.scenario};validated=true
   }
  }
 }else summary=ext.toUpperCase()+' · '+file.size+' bytes · device only'
 return {id,title:file.name.slice(-140),createdAt:new Date().toISOString(),format:ext,size:file.size,digest:id,summary:summary.replace(/\s+/g,' ').slice(0,1500),localKey:'file/'+id,validated,workflow,archiveId:'archive/'+id,sequenceId:'sequence/'+id,blob:file}
}
export async function ingest(uid:string,file:File){
 requireOutside();check(!!file&&file.size<=MAX+64000)
 let items:File[]=[file]
 if(file.name.toLowerCase().endsWith('.zip')){
  const JSZip=(await import('jszip')).default
  const zip=await JSZip.loadAsync(file)
  const entries=Object.values(zip.files).filter(e=>!e.dir)
  check(entries.length>0&&entries.length<=20)
  let total=0
  for(const entry of entries){
   const x=(entry as any)._data
   check(!!x&&x.compression?.magic==='\x00\x00'&&x.compressedSize===x.uncompressedSize&&(total+=x.uncompressedSize)<=MAX&&/^[^/\\]+$/.test(entry.name)&&!/\.zip$/i.test(entry.name))
  }
  items=[]
  for(const e of entries)items.push(new File([await e.async('blob')],e.name))
 }
 const rows=await readLocal(uid,'Artifact')
 for(const f of items){
  const {blob,...entry}=await fromFile(f)
  if(rows.some(x=>x.id===entry.id))continue
  check(rows.length<60)
  await disk(uid,entry.localKey,blob)
  await disk(uid,entry.archiveId,{title:entry.title,description:entry.summary,artifactId:entry.id})
  await disk(uid,entry.sequenceId,{artifactId:entry.id,words:entry.summary.split(/\s+/).length,summaryBytes:new TextEncoder().encode(entry.summary).length,bytes:entry.size})
  rows.unshift(entry)
 }
 await disk(uid,'Artifact',rows);await artifactsChanged();return rows
}
export async function exportZip(uid:string,rows:any[]){
 requireOutside()
 check(rows.length>0&&rows.length<=20&&rows.reduce((n,r)=>n+r.size,0)<=MAX)
 const Zip=(await import('jszip')).default,zip=new Zip()
 for(const [i,r] of rows.entries())zip.file(i+'-'+r.title.replace(/[\\/]/g,'_'),await disk(uid,r.localKey))
 return zip.generateAsync({type:'blob',compression:'STORE'})
}
