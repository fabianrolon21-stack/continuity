const ports=new Set()
self.onconnect=event=>{
 const p=event.ports[0]
 ports.add(p)
 p.onmessage=e=>ports.forEach(dst=>{if(p!==dst)dst.postMessage(e.data)})
 p.onmessageerror=()=>ports.delete(p)
 p.start()
}
