import {packages} from '@/lib/packageRuntime';
import {Link} from 'react-router-dom';
import { useState } from "react";
import { Search } from "lucide-react";
import { translate, pad, time, groups, cnGroups } from "@/components/studio/core";
export default function Registry({z,log,run}){
 const t=translate(z),[q,setQ]=useState(""),[selected,select]=useState(4);
 const pkg=packages[selected-1],group=p=>p.group===4?t('Defense / Network','防护与网络'):(z?cnGroups:groups)[p.group];
 const hits=log.filter(row=>row.ids.includes(selected));
 return <div className="stack">
 <p>{t("Explore the design and see which features ran this session. Some packages implement only part of their original design.","查看设计及本次运行记录。部分模块只实现了原设计中的部分功能。")}</p>
 <div className="box stack sticky">
 <h3>#{pkg.id} {pkg.name}</h3><p>{z?pkg.zh:pkg.en}</p>
 <div className="row wrap">{t("Links","关联")}{pkg.links.map(id=><button className="chip" key={id} onClick={()=>select(id)}>#{id}</button>)}</div>
 <div className="row wrap"><button className="chip" onClick={()=>run(pkg)}>Run in Sandbox</button><Link className="chip" to={'/forge?forge='+pkg.id}>Open in Forge</Link><Link className="chip" to="/twin">Inspect Twin</Link></div>
 <small>{hits.length?t("Last event","最近事件")+" · "+hits[0].label+" · "+time(hits[0].at):t("No event in recent activity","近期无记录")}</small>
 </div>
 <label className="filter"><Search/><input aria-label={t("Search packages","搜索模块")} placeholder={t("Name, number or group","名称、编号或分组")} value={q} onChange={e=>setQ(e.target.value)}/></label>
 <div className="registry">{packages.filter(p=>(p.id+" "+p.name+" "+group(p)+" "+p.en+" "+p.zh).toLowerCase().includes(q.toLowerCase())).map(p=>
 <button key={p.id} onClick={()=>select(p.id)} aria-pressed={p===pkg}><small>#{pad(p.id)} · {group(p)}</small>{p.name}</button>)}</div></div>
}