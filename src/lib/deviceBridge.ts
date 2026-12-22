import {requireOutside} from './containment'
import {readCached} from './bison/privacy/firewallPolicy'
import {deviceTwin} from './deviceTwin'
const supported=()=>({
 Bluetooth:'bluetooth' in navigator,Serial:'serial' in navigator,NFC:'NDEFReader' in window,
 Share:'share' in navigator,Clipboard:!!navigator.clipboard,Dictation:'SpeechRecognition' in window||'webkitSpeechRecognition' in window,
 Speech:'speechSynthesis' in window,Audio:'AudioContext' in window,Peer:'RTCPeerConnection' in window
})
export function gesture(event:any){
 requireOutside()
 const p=readCached()
 if(!event?.isTrusted||navigator.userActivation?.isActive===false)throw Error('Tap to approve.')
 if(p.lockdown||p.master_firewall||!p.channels?.tools)throw Error('Review External Tools in Privacy.')
}
export const DeviceBridge={
 supported,
 async test(key:string,event:Event){
  requireOutside()
  if(!event.isTrusted)throw Error('Tap to test.')
  if(!supported()[key]){
   deviceTwin.snapshot('Device fallback');deviceTwin.advance(60)
   return key+' unavailable · advanced the Twin one minute. No pairing.'
  }
  gesture(event)
  const nav:any=navigator
  switch(key){
   case 'Bluetooth':await nav.bluetooth.requestDevice({acceptAllDevices:true});break
   case 'Serial':await nav.serial.requestPort();break
   case 'NFC':{
    const reader=new (window as any).NDEFReader()
    const ctrl=new AbortController()
    const stop=()=>ctrl.abort()
    setTimeout(stop,8000);window.addEventListener('bison:contain',stop,{once:true})
    await reader.scan({signal:ctrl.signal});return 'NFC active for 8 seconds. No tag content saved.'
   }
   case 'Share':await nav.share({text:'Hello from Bison Valley'});break
   case 'Clipboard':await nav.clipboard.writeText('Hello from Bison Valley');break
   case 'Speech':{
    const voice=speechSynthesis.getVoices().find(v=>v.localService)
    if(!voice)throw Error('No offline voice available.')
    const s=new SpeechSynthesisUtterance('Hello from Bison Valley');s.voice=voice;speechSynthesis.speak(s);break
   }
   case 'Audio':{
    const c=new AudioContext(),o=c.createOscillator(),g=c.createGain()
    g.gain.value=.03;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.16);o.onended=()=>c.close();break
   }
   default:return 'Use the Studio microphone for dictation.'
  }
  return 'Browser request completed.'
 }
}
export class LocalPeer{
 pc?:RTCPeerConnection
 ch?:RTCDataChannel
 constructor(public update:(s:string)=>void){}
 close(){this.ch?.close();this.pc?.close();this.ch=undefined;this.pc=undefined}
 channel(c:RTCDataChannel){
  this.ch=c;c.onopen=()=>this.update('Direct channel open');c.onclose=()=>this.update('Closed')
  c.onmessage=e=>this.update(typeof e.data==='string'?e.data.slice(0,300):'Unsupported message')
 }
 async handshake(event:Event,remote?:string){
  gesture(event)
  const other=remote?JSON.parse(remote):null
  if(other&&(!['offer','answer'].includes(other.type)||typeof other.sdp!=='string'||other.sdp.length>30000||!other.sdp.includes('m=application')||/m=(audio|video)| typ (srflx|relay)/.test(other.sdp)))throw Error('Expected a local data channel offer or answer.')
  if(other?.type==='answer'){
   if(!this.pc)throw Error('Create an offer first.')
   await this.pc.setRemoteDescription(other);return ''
  }
  this.close()
  const pc=this.pc=new RTCPeerConnection({iceServers:[]})
  pc.ondatachannel=e=>this.channel(e.channel)
  if(other)await pc.setRemoteDescription(other)
  else this.channel(pc.createDataChannel('Bison'))
  await pc.setLocalDescription(other?await pc.createAnswer():await pc.createOffer())
  if(pc.iceGatheringState!=='complete')await new Promise<void>(resolve=>{
   const t=setTimeout(resolve,3000)
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);resolve()}}
  })
  return JSON.stringify(pc.localDescription)
 }
 send(event:Event,text:string){
  gesture(event)
  if(this.ch?.readyState!=='open')throw Error('Pair first.')
  this.ch.send(text.slice(0,300))
 }
}
