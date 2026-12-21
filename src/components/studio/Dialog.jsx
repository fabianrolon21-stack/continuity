import { useRef, useEffect } from "react";
import { X } from "lucide-react";
export default function Dialog({heading,close,z,children}){
 const ref=useRef(null);
 useEffect(()=>{const d=ref.current;d.showModal();return ()=>d.close()},[]);
 return <dialog ref={ref} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}} aria-labelledby="b-title">
 <div className="dialogBody"><div className="space dhead"><h2 id="b-title">{heading}</h2><button className="icon" onClick={close} aria-label={z?"关闭":"Close"}><X/></button></div>
 <div className="dcontent">{children}</div></div></dialog>
}
