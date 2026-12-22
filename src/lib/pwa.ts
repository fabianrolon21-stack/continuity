import {requireOutside} from './containment'
export async function installShell(){
 requireOutside()
 if(!navigator.serviceWorker||!window.isSecureContext)throw Error('Open the secure standalone app first.')
 const files=Array.from(document.querySelectorAll<HTMLScriptElement|HTMLLinkElement>('script[type=module][src],link[rel=stylesheet]')).map(n=>new URL('src' in n?n.src:n.href)).filter(u=>u.origin===location.origin&&u.pathname.startsWith('/assets/')).map(u=>u.pathname)
 for(const entry of performance.getEntriesByType('resource')){
  const url=new URL(entry.name)
  if(url.origin===location.origin&&url.pathname.startsWith('/assets/')&&url.pathname.endsWith('.woff2'))files.push(url.pathname)
 }
 if(!files.some(f=>f.endsWith('.js')))throw Error('Install from the production build. This preview can still work offline in the open tab.')
 const current=await navigator.serviceWorker.getRegistration()
 if(current?.active&&!current.active.scriptURL.endsWith('/sw.js'))throw Error('Existing site worker retained.')
 await navigator.serviceWorker.register('/sw.js',{scope:'/'})
 const ready=await navigator.serviceWorker.ready
 return new Promise<string>((resolve,reject)=>{
  const c=new MessageChannel()
  const timer=setTimeout(()=>reject(Error('No response from browser cache.')),10000)
  c.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data);c.port1.close()}
  ready.active?.postMessage({files},[c.port2])
 })
}
