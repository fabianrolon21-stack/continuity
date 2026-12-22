// Tab-local exclusive lease. No action handler, device adapter or transport
// is supplied to the simulation worker.
let lease:string|null=null
export const inBubble=()=>lease!==null
export function requireOutside(){
 if(inBubble())throw Error('Locked inside the bubble.')
}
export function enterSandbox(){
 requireOutside()
 lease=crypto.randomUUID()
 window.dispatchEvent(new Event('bison:contain'))
 return lease
}
export function exitSandbox(key:string){
 if(key!==lease)return false
 lease=null
 window.dispatchEvent(new Event('bison:release'))
 return true
}
// Catch background SDK requests from older panels for the duration of the lease.
// This only covers this page. It does not intercept an already dispatched request.
if(typeof window!=='undefined'){
 const f=window.fetch.bind(window),s=XMLHttpRequest.prototype.send
 window.fetch=(...args)=>inBubble()?Promise.reject(new DOMException('Bubble','AbortError')):f(...args)
 XMLHttpRequest.prototype.send=function(body){requireOutside();s.call(this,body)}
}
