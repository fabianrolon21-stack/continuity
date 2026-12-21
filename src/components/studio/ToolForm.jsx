import { useState } from "react";
import { Volume2, Scale, CalendarDays, Copy, Mail, Bell, Download, Upload, Trash2, BookOpen, ShieldCheck, CloudSun, Timer, Coins, Pin } from "lucide-react";
import { translate } from "@/components/studio/core";
const TOOLS={
 timer:[Timer,"Set a reminder","设置提醒"],calendar:[CalendarDays,"Calendar event","日历事项"],copy:[Copy,"Copy brief","复制摘要"],mail:[Mail,"Email draft","邮件草稿"],
 notify:[Bell,"Test notification","测试通知"],speak:[Volume2,"Read aloud","朗读"],weather:[CloudSun,"Weather","天气"],fx:[Coins,"Exchange rates","汇率"],wiki:[BookOpen,"Wikipedia","维基百科"],terms:[Scale,"Review a policy","查看条款"],
 save:[Download,"Back up session","备份会话"],load:[Upload,"Restore session","恢复会话"],notes:[Pin,"Notebook","笔记"],verify:[ShieldCheck,"Verify receipts","验证记录"],clear:[Trash2,"Reset session","重置会话"]
};
export default function ToolForm({kind,z,doIt,preview,seed,busy}){
 const t=translate(z);
 const [msg,setMsg]=useState(seed?.msg??(["timer","notify"].includes(kind)?t("Take a short break","休息一下"):["weather","wiki"].includes(kind)?"":preview));
 const [delay,setDelay]=useState(seed?.delay||5),[system,setSystem]=useState(false);
 const [file,setFile]=useState(null),[pass,setPass]=useState(""),[repeat,setRepeat]=useState("");
 const [when,setWhen]=useState(()=>{const d=new Date(Date.now()+36e5);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)});
 const info={
 timer:t("Runs once while this page is open. A sleeping device may deliver it late. Pause or close the page to cancel.","仅在此页面打开时运行一次。设备休眠可能造成延迟。暂停或关闭页面即可取消。"),
 calendar:t("Download a 15-minute event in local time. Open the .ics file to add it to your calendar.","下载 15 分钟的日历事项。打开 .ics 文件后可添加到日历。"),
 copy:t("This will replace your clipboard with the text below.","以下文字会替换剪贴板内容。"),
 mail:t("Ask your email app to open an editable draft. You choose a recipient and send it.","请求邮件应用打开草稿。由你选择收件人并发送。"),
 notify:t("Request browser permission if needed. The message may appear on your lock screen.","必要时请求浏览器权限。消息可能出现在锁屏上。"),
 speak:t("Uses a local system voice if available. People nearby may hear this.","仅使用可用的本地语音。附近的人可能听到。"),
 weather:t("Send a city name to Open-Meteo and use its first match. Check the returned place. The scene follows rain or snow.","将城市名发送到 Open-Meteo 并使用第一项结果。请核对地点。场景会同步雨雪。"),
 wiki:t("Send this article title to Wikipedia. Results are shown as text only.","将此词条标题发送至维基百科。结果只以文本显示。"),
 fx:t("Request current USD reference rates from Frankfurter. This sends no chat text.","从 Frankfurter 获取美元参考汇率。不发送聊天内容。"),
 save:t("Encrypt your chat, notes, decision, game and recent receipts into a file. Save your passphrase separately. It cannot be recovered.","将对话、笔记、决策、游戏与近期记录加密备份。请另行保管密码，遗失后无法找回。"),
 load:t("Replaces the current session and cancels timers. Only restore your own encrypted backup. Permissions and old receipts stay inactive.","替换当前会话并取消计时。只恢复自己的加密备份。旧权限和记录不会启用。"),
 clear:t("Erase this page’s chat, notes, saved pet, timers and decisions. Files already downloaded and data sent to providers are outside this reset.","清除此页的聊天、笔记、宠物进度、计时和决策。不影响已下载文件或已发送给服务商的数据。")
 };
 const labels={timer:t("Start timer","开始计时"),copy:t("Copy","复制"),mail:t("Open draft","打开草稿"),calendar:t("Download .ics","下载 .ics"),notify:t("Request notification","请求通知"),speak:t("Speak","朗读"),save:t("Encrypt and download","加密并下载"),load:t("Replace session","替换会话"),clear:t("Erase this session","清除此会话")};
 const isArchive=kind==="load"||kind==="save",query=kind==="weather"||kind==="wiki";
 return <form className="stack" onSubmit={e=>{e.preventDefault();if(!busy)doIt(kind,{msg:msg.trim(),delay:+delay,system,when:new Date(when),pass,file})}}>
 <p>{info[kind]}</p>
 {isArchive?<>{kind==="load"&&<label>{t("Backup file","备份文件")}<input type="file" accept=".json,application/json" required onChange={e=>setFile(e.target.files?.[0])}/></label>}
 <label>{t("Passphrase · 12+ characters","密码 · 至少 12 个字符")}<input type="password" autoComplete="new-password" required minLength={12} maxLength={250} value={pass} onChange={e=>setPass(e.target.value)}/></label>
 {kind==="save"&&<label>{t("Repeat passphrase","重复密码")}<input type="password" value={repeat} autoComplete="new-password" required onChange={e=>setRepeat(e.target.value)}/></label>}</>:
 query?<label>{kind==="wiki"?t("Article title","词条名"):t("City","城市")}<input required maxLength={90} value={msg} onChange={e=>setMsg(e.target.value)}/></label>:
 !["clear","fx"].includes(kind)&&<label>{t("Text","内容")}<textarea rows={kind==="timer"||kind==="notify"?2:6} required maxLength={2000} value={msg} onChange={e=>setMsg(e.target.value)}/></label>}
 {kind==="timer"&&<>
 <label>{t("Minutes · 1 to 1440","分钟 · 1 至 1440")}<input type="number" required min={1} max={1440} step={1} value={delay} onChange={e=>setDelay(e.target.value)}/></label>
 <label className="row"><input type="checkbox" checked={system} onChange={e=>setSystem(e.target.checked)}/>{t("Also request a browser notification","同时请求浏览器通知")}</label></>}
 {kind==="calendar"&&<label>{t("Start time","开始时间")}<input type="datetime-local" required value={when} onChange={e=>setWhen(e.target.value)}/></label>}
 {kind==="mail"&&<small>{t("The draft includes an AI assistance label.","草稿注明由 AI 辅助。")}</small>}
 {kind==="save"&&repeat&&pass!==repeat&&<small>{t("Passphrases do not match.","密码不一致。")}</small>}
 <button className={"primary "+(kind==="clear"?"danger":"")} disabled={busy||kind==="save"&&repeat!==pass||!isArchive&&!["clear","fx"].includes(kind)&&!msg.trim()}>{busy?t("Working…","处理中…"):labels[kind]||t("Look up once","查询一次")}</button>
 </form>
}

export { TOOLS };
