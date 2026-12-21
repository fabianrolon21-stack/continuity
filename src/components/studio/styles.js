
const CSS = `
.bsn{
 --ink:#101116;--card:#18191f;--line:#303138;--soft:#23252d;--lime:#bff884;--dim:#aaaeba;
 color-scheme:dark;position:fixed;inset:0;isolation:isolate;background:var(--ink);
 background-image:radial-gradient(ellipse at 24% 32%,#30274659,transparent 60%);
 color:#f6f6f8;font:400 16px/1.5 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;
 letter-spacing:-.012em;overflow:auto;z-index:5;overscroll-behavior:none;
 *{box-sizing:border-box}
 h2,h3,b,strong,small,p{color:inherit;margin:0;line-height:1.4}
 h2{font-size:1.32rem;letter-spacing:-.04em;font-weight:720}
 h3{font-size:1rem;font-weight:650}
 p{color:#c3c5cf;white-space:pre-line;overflow-wrap:anywhere;line-height:1.6}
 small,.mini,time{font-size:.8125rem;color:var(--dim)}
 input,textarea,button,a,summary{font:inherit;color:inherit;outline-offset:3px}
 button,a,summary{cursor:pointer;text-decoration:none;-webkit-tap-highlight-color:transparent}
 button{border:0;display:inline-flex;align-items:center;justify-content:center;gap:8px;line-height:1.25;font-size:.91rem;font-weight:550;
  background:none;box-shadow:none;transition:background .15s,color .15s,transform .15s,border-color .15s;padding:0}
 button:active:not(:disabled){transform:scale(.97)}
 button:disabled{cursor:default;opacity:.55}
 button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,summary:focus-visible{outline:2px solid var(--lime)}
 svg{flex:none;display:block}.lucide:not([width="15"],[width="14"],[width="16"],[width="40"]){width:19px;height:19px;stroke-width:1.85}
 .shell{max-width:1210px;display:flex;flex-direction:column;height:var(--visible,100dvh);max-height:1000px;min-height:645px;margin:auto;
  padding:0 30px clamp(20px,4.6vh,48px)}
 .space,.row,.controls,.brand,.autos,.meter span,.location,.who,.footnote button,.botline,.event,.compose,.quick,.filter{
  display:flex;align-items:center;gap:10px}
 .space{justify-content:space-between}.wrap{flex-wrap:wrap}
 .stack{display:flex;flex-direction:column;gap:16px;min-width:0}
 .icon{flex:none;display:inline-grid;place-items:center;width:38px;height:38px;border-radius:11px;color:#c3c6d0;gap:0}
 .icon:hover,.btn:hover,.pack:hover,.quick button:hover,.chip:hover,.registry button:hover,.ideas button:hover,.items button:hover,.tray button:hover{background:#33353f;color:white;border-color:#555967}
 .mast{height:clamp(68px,10vh,94px);flex:none;padding:0 2px}
 .brand{gap:11px}.brand>svg{color:var(--lime);width:103px}
 .ai,.who span{background:#bff88414;color:var(--lime);font:700 .78rem/1.45 ui-monospace,monospace;border-radius:5px;padding:1px 6px;letter-spacing:.03em}
 .ai{border:1px solid #bbff862e}
 .controls{gap:7px}.controls>.icon{border:1px solid var(--line)}
 .pack,.btn,.chip,.quick button{min-height:38px;padding:0 14px;border-radius:11px;border:1px solid #393a43;background:#22232a}
 .pack{margin-right:8px;gap:5px}.pack svg{color:var(--lime);margin-right:4px}
 main{display:grid;grid-template-columns:minmax(0, .95fr) minmax(0,1.15fr);gap:22px;min-height:0;flex:1}
 .panel{border:1px solid var(--line);border-radius:24px;overflow:hidden;background:var(--card);box-shadow:0 16px 40px #0002}
 .habitat,.workspace{display:flex;flex-direction:column;min-width:0;min-height:0}
 .scene{isolation:isolate;position:relative;overflow:hidden;flex:1;min-height:0;background:#36265c;user-select:none}
 .woods,.woods canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated}
 .woods i{position:absolute;width:3px;height:3px;background:#fff5af;box-shadow:0 0 6px 1px #fdda5b8a;animation:bfly 3s infinite ease-in-out}
 .rain,.snow{filter:saturate(.65) hue-rotate(-12deg)}
 .rain i,.snow i{width:1px;height:12px;background:#cedeef70;box-shadow:none;animation-name:brainfall;animation-timing-function:linear}
 .snow i{width:4px;height:4px;background:white;border-radius:50%}
 .sceneTop,.sceneFoot{position:absolute;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:18px;z-index:2}
 .sceneTop{top:0;pointer-events:none}.sceneTop button{pointer-events:auto}
 .location,.glass,.xp,.change{color:#faf7ff;background:#100e239c;border:1px solid #f2e9ff30;border-radius:10px;backdrop-filter:blur(6px)}
 .location{padding:8px 12px;font-size:.8125rem;font-weight:600}.location svg{color:#ffdf8c}
 .sceneFoot{bottom:0;pointer-events:none;padding:14px 18px}
 .xp,.change{display:flex;align-items:center;font:600 .75rem/1.1 ui-monospace,monospace;gap:9px;padding:8px 10px;background:#0a151ac2}
 .xp span{width:62px;background:#ffffff2b;height:5px;border-radius:2px;overflow:hidden}.xp b,.change{color:var(--lime)}
 .xp i,.track i{display:block;height:100%;background:var(--lime);transition:width .45s ease-out}
 .shadow{position:absolute;bottom:12%;width:37%;height:6.5%;left:31.5%;border-radius:50%;background:#060e1e83;box-shadow:0 0 8px #0a0b2670}
 .actor{position:absolute;bottom:11%;left:50%;translate:-50% 0;aspect-ratio:64/52;height:55%;max-width:58%;border-radius:40%;display:block;touch-action:manipulation}
 .bodyJoint,.calf{width:100%;height:100%;overflow:visible;pointer-events:none}
 .actor .bhead{animation:breatheB 3s ease-in-out infinite;transform-origin:24px 40px}
 .tail{transform-origin:54px 30px;animation:bTail 3.8s ease-in-out infinite}
 .eyepair.open{animation:blinkB 4.3s infinite;transform-origin:25px 26px}
 .eyepair.shut{display:none}.gleam{transform:translateX(var(--look,0));transition:transform .12s}
 .sleep .bodyJoint{transform:translateY(10%) scaleY(.78)}.zzz{position:absolute;right:6%;top:10%;font:bold 20px monospace;color:white;animation:bfly 2s infinite}
 .berry .nose,.apple .nose,.hay .nose,.water .nose{animation:chewB .25s 6}
 .ball .bodyJoint,.disc .bodyJoint,.pet .bodyJoint,.puzzle .bodyJoint,.plush .bodyJoint{animation:hopB 1.1s}
 .spr{width:27px;height:27px;filter:drop-shadow(0 3px 0 #1116)}
 .burst,.gift{position:absolute;top:56%;left:41%;z-index:1;pointer-events:none}
 .gift{animation:eatB 1.6s both;translate:-50% -50%}.gift .spr{width:40px;height:40px}
 .disc .gift{animation-name:discB}.ball .gift{animation-name:ballB}.plush .gift,.puzzle .gift{animation-name:puzzleB}
 .burst b{position:absolute;animation:popB 1.3s .15s both;color:#fff5a0;font-size:22px;text-shadow:0 2px #422043}
 .burst b:nth-child(3n+1){color:#ff839e}
 .tray{position:absolute;display:flex;gap:6px;bottom:10px;left:10px;right:10px;z-index:4;padding:9px;background:#17171efa;box-shadow:0 8px 25px #0005;border:1px solid #ffffff28;border-radius:16px}
 .tray button:not(.icon){flex:1;flex-direction:column;gap:4px;padding:8px 2px;border-radius:11px}
 .tray .icon{width:26px;height:30px}
 .care{display:flex;flex-direction:column;gap:clamp(13px,2.45vh,24px);padding:clamp(16px,2.65vh,26px) 24px 22px}
 .care h2{font-size:1.45rem}.mood{background:#bbf68415;border-radius:30px;color:var(--lime);padding:3px 10px;font-size:.8rem;font-weight:600}
 .autos{color:#c2c4cb;font-size:.88rem;min-height:32px}.autos i{width:34px;background:#41434d;padding:3px;border-radius:20px}
 .autos i:after{content:"";display:block;width:14px;height:14px;border-radius:50%;background:white;transition:transform .2s}
 .autos[aria-checked=true] i{background:var(--lime)}.autos[aria-checked=true] i:after{background:#203218;transform:translateX(14px)}
 .meters{display:grid;gap:clamp(6px,1.18vh,13px)}
 .meter{display:grid;grid-template-columns:96px 1fr 40px;gap:14px;align-items:center;font-size:.9rem}
 .meter span{gap:9px;color:#dfe0e6}.meter svg{color:var(--v);fill:color-mix(in srgb,var(--v) 16%,transparent)}
 .meter b{text-align:right;color:var(--v);font:600 .85rem ui-monospace,monospace}
 .track{height:7px;border-radius:3px;background:#33353f;overflow:hidden}
 .track i{background:var(--v);border-radius:inherit}
 .items{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
 .items button{flex-direction:column;gap:6px;border:1px solid #373942;border-bottom-width:3px;background:#24262e;border-radius:14px;padding:11px 3px 10px;color:#f4f4fa}
 .items button[aria-expanded=true]{border-color:var(--lime)}
 .big{position:fixed;inset:12px;z-index:5;box-shadow:0 0 0 20px var(--ink)}.big .care{width:100%;max-width:660px;margin:auto}
 nav{display:grid;grid-template-columns:repeat(4,1fr);border-bottom:1px solid var(--line);flex:none;padding:0 14px}
 nav button{height:66px;color:var(--dim);position:relative;font-size:.94rem}
 nav button[aria-pressed=true],nav button:hover{color:var(--lime)}
 nav button[aria-pressed=true]:after{content:"";position:absolute;bottom:-1px;height:3px;left:7%;right:7%;border-radius:2px;background:var(--lime)}
 nav b{border-radius:50%;background:var(--lime);color:#121612;padding:0 5px;font-size:.75rem}
 .feed,.dcontent{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#41444e transparent;padding:24px 26px;overflow-wrap:anywhere}
 .conversation{display:flex;flex-direction:column;gap:18px}
 .botline{align-items:flex-start;gap:12px;max-width:92%}
 .avatar{width:39px;flex:none;height:39px;padding:2px 3px 5px;border:1px solid #685040;background:#483325;border-radius:13px}
 .who{font-weight:650;gap:8px;min-height:26px;margin-bottom:6px;font-size:.94rem}
 .who span{font-size:.75rem}.who time{font-weight:400;font-size:.75rem}.who .icon{width:24px;height:24px}
 .bubble,.mine{padding:14px 18px;border-radius:4px 19px 19px 19px;background:#25262e;color:#ebebf2;white-space:pre-wrap;line-height:1.6}
 .bubble a{display:block;color:var(--lime);text-decoration:underline}
 .mine{align-self:flex-end;background:var(--lime);color:#172313;max-width:83%;border-radius:18px 18px 4px 18px}
 .welcome .bubble{padding:18px 21px}.welcome .bubble p{color:#d8d9e2;margin-top:6px}
 .bubble strong{font-size:1.16rem;letter-spacing:-.025em}
 .ideas{margin:24px 8% 0 51px;display:grid;gap:10px}
 .ideas button{text-align:left;border:1px solid #343640;border-radius:15px;padding:13px 16px;justify-content:flex-start;gap:14px;background:#1d1e25}
 .ideas i{height:38px;width:38px;display:grid;place-items:center;background:#302a48;color:#b8a6ff;border-radius:11px}
 .ideas button:nth-child(2) i{background:#193645;color:#79cdf6}
 .ideas button:nth-child(3) i{background:#3a3024;color:#ffd588}
 .ideas small,.registry small,.event small{display:block;margin-top:2px;font-weight:400}
 footer{padding:12px 24px 18px}
 .compose{padding:8px 9px;border-radius:18px;border:1px solid #42444e;background:#24252c;gap:6px}
 .compose:focus-within{border-color:var(--lime)}.compose .icon{width:34px}
 textarea,input:not([type=checkbox],[type=radio],[type=range]){display:block;box-sizing:border-box;min-width:0;width:100%;border-radius:11px;border:1px solid #41434e;background:#111217;padding:11px;color:#f5f5f9;font:400 1rem/1.5 system-ui;resize:vertical}
 .compose textarea{resize:none;max-height:100px;min-height:40px;field-sizing:content;flex:1;border:none;background:transparent;outline:0;padding:8px 0}
 input::placeholder,textarea::placeholder{color:#a5a6b0}
 .send,.primary{border-radius:12px;background:var(--lime);color:#192512;font-weight:700;padding:12px 17px;min-height:44px}
 .primary:hover,.send:hover{background:#d2ffa6}.send{min-height:40px;width:40px;padding:5px}
 .send:disabled{opacity:.85}
 .quick{gap:7px;overflow-x:auto;padding:3px 0 12px;scrollbar-width:none}.quick button,.chip{min-height:32px;padding:0 12px;color:#cccdd6;font-size:.82rem;white-space:nowrap}
 .footnote{padding:10px 4px 0}.footnote button{color:var(--dim);font-size:.8rem;gap:7px;min-height:22px}
 .dot{background:var(--lime);width:7px;height:7px;border-radius:50%}
 dialog{position:fixed;margin:auto;inset:0;padding:0;border:1px solid #41444e;color:#fff;background:var(--card);border-radius:21px;width:min(530px,94vw);overflow:hidden;max-height:92dvh}
 dialog::backdrop{background:#06060cbd;backdrop-filter:blur(5px)}
 .dialogBody{display:flex;flex-direction:column;max-height:90dvh}.dhead{padding:14px 20px;border-bottom:1px solid var(--line)}
 .box,.option,.result{padding:16px;background:#202129;border:1px solid #363842;border-radius:16px;overflow-wrap:anywhere}
 .sticky{position:sticky;top:-24px;z-index:2;background:#23252d;gap:10px}
 .result{background:#202923}.result h3{color:var(--lime)}
 .twocol,.registry,.toolgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
 .toolgrid{margin-top:10px;gap:9px}.toolgrid button{justify-content:flex-start;min-height:56px;text-align:left}.toolgrid svg{color:var(--lime)}
 label{display:flex;flex-direction:column;gap:7px;font-size:.92rem;font-weight:550}label.row{flex-direction:row;cursor:pointer}
 input{accent-color:var(--lime)}input[type=checkbox],input[type=radio]{width:18px;height:18px;flex:none}
 .option{padding:13px}.option label+label{margin-top:14px;font-size:.845rem}.option+.option input{accent-color:#b3a1ff}
 .split{display:flex;height:10px;overflow:hidden;border-radius:9px}.split i{background:var(--lime)}.split i+i{background:#72727b}.split i+i+i{background:#b3a1ff}
 .registry button{flex-direction:column;gap:4px;padding:10px;background:var(--soft);text-align:left;border:1px solid var(--line);border-radius:12px;align-items:flex-start}
 .registry button[aria-pressed=true]{border-color:var(--lime)}
 .filter{flex-direction:row;filter:none}
 .event{align-items:baseline;border-bottom:1px solid var(--line);padding-bottom:10px}
 summary{color:var(--lime)}details p{margin:12px 0;font-size:.9rem}
 .paused{padding:30px;margin:auto;max-width:440px}.paused svg{color:var(--lime)}.paused button svg{color:#171a11}
 .snack{position:fixed;bottom:7%;left:50%;z-index:8;translate:-50% 0;background:#373944;border:1px solid #686b78;box-shadow:0 8px 22px #0005;border-radius:12px;padding:13px 20px;max-width:88%;max-height:40vh;overflow:auto;overflow-wrap:anywhere}
 .failure{color:#ffabab;margin-top:12px}.danger{background:#ff9093}.danger:hover{background:#ffaab0}
 &.typing .habitat:not(.big),&.typing .quick{display:none}
 &.eco *{animation:none!important;transition:none!important}
 @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
 @media(max-width:990px){
 .shell{padding:0 16px 16px}main{gap:14px;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}
 .care,.feed,footer{padding:16px}.ideas{margin:16px 0 0 50px}.botline{max-width:100%}.meter{gap:8px}
 nav{padding:0 4px}nav button{height:54px;font-size:.875rem;gap:5px}
 }
 @media(max-width:780px){
 .shell{max-width:620px;height:var(--visible,100dvh);min-height:0;padding:0 10px max(8px,env(safe-area-inset-bottom));max-height:none}
 .mast{height:56px}.brand>svg{width:82px}.brand{gap:6px}.controls{gap:3px}.pack{margin:0;padding:0 8px;min-height:34px}
 .pack span{display:none}.icon{width:34px;height:34px}.controls .icon{border:none}
 main{display:flex;flex-direction:column;gap:9px}.habitat{flex:none}.panel{border-radius:17px}
 .habitat:not(.big) .scene{height:clamp(144px,25dvh,260px);flex:none}
 .sceneTop{padding:9px}.sceneFoot{padding:8px}.xp{padding:6px 7px;gap:5px;font-size:.75rem}.xp span{display:none}
 .location{padding:6px 9px}.actor{height:65%;bottom:9%}
 .care{padding:8px 12px 11px;gap:8px}.care h2{font-size:1rem}.care .space{height:26px}
 .autos{font-size:.82rem}.meters{grid-template-columns:repeat(5,1fr);gap:10px}
 .meter{grid-template-columns:17px 1fr;gap:4px;font-size:.76rem}
 .meter span{font-size:0;gap:0}.meter b{font-size:.8rem;text-align:center}.track{height:4px;grid-row:2;grid-column:span 2}
 .items{gap:6px}.items button{gap:5px;flex-direction:row;height:42px;padding:4px 1px;border-radius:10px;font-size:.85rem}
 .spr{width:21px;height:21px}.tray{padding:7px;gap:3px}.tray small{display:none}
 .workspace{flex:1}.compact:not(.big){display:none}
 nav button{height:45px;font-size:.82rem;gap:4px}nav button .lucide{width:16px;height:16px}
 .feed{padding:14px}.who{margin-bottom:3px}.bubble,.mine,.welcome .bubble{padding:10px 13px}
 .bubble strong{font-size:1rem}.bubble,.mine{line-height:1.45}.welcome .bubble p{margin-top:3px;line-height:1.42}
 .avatar{width:33px;height:33px}.botline{gap:8px}
 .ideas{margin:12px 0 0;gap:6px;display:flex;flex-wrap:wrap}.ideas i{height:auto;width:auto;background:none!important}
 .ideas button{padding:9px;gap:5px;font-size:.82rem;border-radius:10px}.ideas small{display:none}
 .ideas button .lucide{width:16px;height:16px}
 footer{padding:5px 10px 8px}.footnote{padding-top:5px}.compose{padding:5px 6px;border-radius:14px}
 .quick{padding-bottom:6px}.quick button{font-size:.8rem}
 .sticky{top:-24px}.tray button{font-size:.8rem}
 .option{padding:9px}.option label+label{font-size:.8rem}.option .space{gap:4px}
 .toolgrid button{padding:6px 9px}.dcontent{padding:18px}
 }
 @media(max-width:780px) and (max-height:720px){
 .habitat:not(.big) .scene{height:125px}.care>.space{height:21px}
 .mast{height:46px}.quick{display:none}.care .autos{display:flex}.care{padding:7px 11px}
 }
 @media(max-width:780px) and (max-height:570px){
 .habitat:not(.big){display:none}.footnote{display:none}
 }
 @media(max-width:380px){.brand .ai,nav button .lucide{display:none}.meter{gap:2px}.items button{font-size:.795rem}.items .spr{width:16px}.controls .icon{width:30px}}
}
@keyframes bfly{0%,100%{opacity:.35;transform:translateY(3px)}50%{opacity:1;transform:translateY(-5px)}}
@keyframes brainfall{from{transform:translate(8px,-34vh)}to{transform:translate(-14px,64vh)}}
@keyframes breatheB{50%{transform:translateY(-.75px)}}
@keyframes bTail{20%,60%{transform:rotate(9deg)}35%,75%{transform:rotate(-11deg)}}
@keyframes blinkB{0%,43%,48%,100%{transform:scaleY(1)}45%,46%{transform:scaleY(.1)}}
@keyframes chewB{50%{transform:translateY(1.2px)}}
@keyframes hopB{20%{transform:translateY(3%)}40%{transform:translateY(-18%) rotate(-5deg)}62%{transform:translateY(0)}77%{transform:translateY(-6%)}}
@keyframes eatB{0%{transform:translateY(-90px) rotate(-40deg)}45%,65%{transform:scale(1.1)}100%{transform:scale(0)}}
@keyframes ballB{0%{transform:translate(-110px,-40px)}25%{transform:translate(-58px,42px)}56%{transform:translate(70px,-55px) rotate(290deg)}100%{transform:scale(0) rotate(480deg)}}
@keyframes discB{0%{transform:translate(-120px,-50px)}50%{transform:translate(98px,-28px) rotate(360deg)}100%{transform:rotate(600deg) scale(0)}}
@keyframes puzzleB{0%,100%{transform:scale(0)}50%{transform:rotate(25deg) scale(1.4)}}
@keyframes popB{from{opacity:1;transform:scale(.3)}to{opacity:0;transform:translate(var(--dx),var(--dy))}}
`;

export { CSS };
