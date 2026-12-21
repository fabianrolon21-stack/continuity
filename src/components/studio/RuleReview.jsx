import { useMemo, useState } from "react";
import { translate, clauses } from "@/components/studio/core";
export default function RuleReview({z}){
 const t=translate(z),[rule,setRule]=useState(""),[goal,setGoal]=useState("");
 const hits=useMemo(()=>clauses(rule),[rule]);
 return <div className="stack">
 <p>{t("Paste the exact section. This local keyword check can miss context or flag the wrong sentence. It cannot grant permission or give a legal opinion.","请粘贴条款原文。本地关键词匹配可能误判或遗漏内容，不能授予许可或提供法律意见。")}</p>
 <label>{t("What do you want to do?","你的目标是什么？")}<input value={goal} onChange={e=>setGoal(e.target.value)} maxLength={120}/></label>
 <label>{t("Terms or policy","条款或政策")}<textarea rows={5} maxLength={5000} value={rule} onChange={e=>setRule(e.target.value)}/></label>
 {rule.trim()&&<>
 {hits.map((rows,i)=><div className="box" key={i}><b>{[t("Possible restrictions","可能的限制"),t("Conditions to verify","需要确认的条件"),t("Other duties or permissions","其他义务或权限")][i]}</b>
 <p>{rows.join("\n\n")||t("No keyword match. Check the full text.","无匹配词。请核对全文。")}</p></div>)}
 <h3>{t("Request written clarification","申请书面说明")}</h3>
 <p>{t("Does the current agreement permit ","现行协议是否允许我")+ (goal||t("this use","这样操作")) +t("? Which section applies, what limits or approvals are required, and is there an official API or a smaller permitted scope?","？适用哪条规定？需要哪些限制或审批？是否有官方接口或更小的授权范围？")}</p>
 <p>{t("Check jurisdiction, effective date and any conflicting terms with a qualified professional before relying on an exception.","使用例外条款前，请与专业人士确认司法管辖区、生效日期及条款冲突。")}</p>
 </>}
 </div>
}
