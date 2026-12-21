import { CalendarDays, Copy, Mail, Dices } from "lucide-react";
import { translate, validPlan, preflight } from "@/components/studio/core";
export default function Choices({z,plan,setPlan,res,run,open}){
 const t=translate(z),valid=validPlan(plan);
 const update=patch=>setPlan({...plan,...patch});
 const edit=(key,i,v)=>{const a=[...plan[key]];a[i]=v;update({[key]:a})};
 const title=t("Your question","决策问题");
 return <div className="stack">
 <div><h2>{t("Compare two options","比较两个方案")}</h2><p>{t("Start with the example or enter your own estimates. Use the same point scale for both options.","可编辑示例或填写自己的估计。请使用相同的分值标准。")}</p></div>
 <label>{title}<input maxLength={160} value={plan.q} onChange={e=>update({q:e.target.value})}/></label>
 <div className="twocol">{["A","B"].map((key,j)=><div className="option" key={key}>
 <label>{t("Option ","方案 ")+key}<input value={j?plan.b:plan.a} maxLength={160} onChange={e=>update({[key.toLowerCase()]:e.target.value})}/></label>
 {[t("Success chance","成功率"),t("Gain if it works","成功收益"),t("Loss if it fails","失败损失"),t("Cost either way","固定成本")].map((name,i)=><label key={i}>
 <span className="space">{name}<b>{plan[key][i]}{i?"":"%"}</b></span>
 <input type="range" min="0" max="100" aria-label={key+" "+name} value={plan[key][i]} onChange={e=>edit(key,i,+e.target.value)}/></label>)}
 </div>)}</div>
 {!valid&&<p>{t("Enter a question and two different options.","请填写问题和两个不同的方案。")}</p>}
 <div className="row wrap"><button className="primary" onClick={run} disabled={!valid}><Dices/>{t("Run 600 trials","模拟 600 次")}</button>
 <button className="btn" disabled={!valid} onClick={()=>open("calendar")}><CalendarDays/>{t("Set check-in","安排复查")}</button></div>
 {res&&<div className="result stack" role="status">
 <h3>{res.ev[0]===res.ev[1]?t("Even on expected points","预期得分相同"):t("Higher expected score · ","预期得分较高 · ")+(res.ev[0]>res.ev[1]?"A":"B")}</h3>
 <div className="space"><b>A · {res.ev[0]}</b><span>{t("Expected points","预期得分")}</span><b>B · {res.ev[1]}</b></div>
 <div className="split">{[0,2,1].map(i=><i key={i} style={{width:res.wins[i]/6+"%"}}/>)}</div>
 <div className="space mini"><span>A · {res.wins[0]}</span><span>{t("Ties","平局")} · {res.wins[2]}</span><span>B · {res.wins[1]}</span></div>
 <p>{preflight(plan,z)}</p>
 <div className="row wrap"><button className="btn" onClick={()=>open("copy")}><Copy/>{t("Copy brief","复制摘要")}</button><button className="btn" onClick={()=>open("mail")}><Mail/>{t("Draft email","草拟邮件")}</button></div></div>}
 <details><summary>{t("How the comparison works","计算方式")}</summary><p>{t("Expected points = chance × gain − (1 − chance) × loss − cost. Each pair of independent random draws is also tested in reverse order to balance sampling noise. The bar shows which score was higher each round. Your estimates drive the result. Game stats never affect it.","预期得分 = 成功率 × 收益 − 失败率 × 损失 − 成本。每对独立随机数还会调换顺序再算一次。颜色表示每轮得分较高的方案。结果只取决于你的估计，与游戏数值无关。")}</p></details>
 </div>
}
