import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Check, Pause, Play, ArrowLeft } from "lucide-react";
import { Sidebar, NAV } from "../../src/App.jsx";
import SidebarBrand from "../../src/SidebarBrand.jsx";
import "../../src/index.css";
import "../../src/SidebarForest.css";
import "./sidebar-color-comparison.css";

const palettes = [
  { id:"A", key:"silver", name:"霧銀灰", english:"SILVER MIST", description:"霧白過渡到鋼灰，明亮、俐落，像精密設備的金屬面板。", colors:["#e5e9ee", "#c7cfd7", "#aab7c4"], tag:"清爽科技" },
  { id:"B", key:"violet", name:"暮光紫", english:"DUSK VIOLET", description:"煙燻紫過渡到深墨紫，帶有前衛感，也襯托樹形的綠光。", colors:["#594b6a", "#40364e", "#292532"], tag:"沉穩前衛" },
  { id:"C", key:"sand", name:"沙岩米", english:"SANDSTONE", description:"奶油米過渡到暖沙棕，柔和、溫潤，營造精品般的質感。", colors:["#f4ecdf", "#e5d5bc", "#cfb99b"], tag:"溫暖質感" },
  { id:"D", key:"midnight", name:"儀錶板藍", english:"DASHBOARD BLUE", description:"擴大儀錶板深藍範圍，中下段進一步壓暗，保留細緻的縱向漸層。", colors:["#192c43", "#1b3045", "#20384d"], tag:"沉穩科技" },
];
// A compact, identical menu sample keeps all four palettes comparable at once.
const sampleNav = NAV.slice(0, 4);

function Preview() {
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState("");
  const [tab, setTab] = useState("dashboard");
  const [notice, setNotice] = useState("");
  const choice = palettes.find(p => p.id === selected);
  return <main className="color-study">
    <div className="color-study-topline"><a href="./sidebar-brand-applied.html"><ArrowLeft size={14}/>返回目前套用測試</a><span>僅配色提案 · 未套用正式網站</span></div>
    <header className="color-study-heading"><div><p className="color-study-eyebrow">COMPANY OS / COLOR EXPLORATION</p><h1>四種漸層，放在一起看</h1><p className="color-study-intro">同一款 03 森光之樹、同樣 42px 大小與動畫。兩款明亮、兩款深色，側欄都不使用綠色漸層。</p></div><button className="color-motion-toggle" aria-pressed={paused} onClick={() => setPaused(v => !v)}>{paused ? <Play size={14}/> : <Pause size={14}/>}<span>{paused ? "播放全部動畫" : "暫停全部動畫"}</span></button></header>
    <section className="color-study-grid" aria-label="四款側邊欄配色比較">
      {palettes.map(p => <article key={p.id} className={`color-study-card ${selected === p.id ? "is-selected" : ""}`} aria-labelledby={`palette-${p.id}`}>
        <header className="color-card-heading"><div className="color-card-title"><span className="color-card-index">{p.id}</span><div><h2 id={`palette-${p.id}`}>{p.name}</h2><p>{p.english}</p></div></div><span className="color-card-tag">{p.tag}</span></header>
        <div className={`sidebar-color-sample palette-${p.key}`}>
          <Sidebar className="sidebar-forest" tab={tab} setTab={setTab} nav={sampleNav} employees={[]} sysUsers={[]} matchedUser={{name:"示範管理員",role:"預覽"}} realIsAdmin={false} brandIcon={<SidebarBrand paused={paused}/>} onSignOut={() => setNotice("這是配色比較頁，不會登出正式系統或變更資料。")}/>
        </div>
        <div className="color-card-details"><p>{p.description}</p><div className="color-card-bottom"><div className="color-card-swatches" aria-label={`${p.name}漸層色票`}>{p.colors.map(color => <span key={color} style={{background:color}} title={color}/>)}</div><button className="color-choice" aria-pressed={selected === p.id} aria-label={`選擇配色 ${p.id} ${p.name}`} onClick={() => { setSelected(p.id); setNotice(""); }}>{selected === p.id ? <><Check size={14}/>已選 {p.id}</> : <>選擇 {p.id} ↗</>}</button></div></div>
      </article>)}
    </section>
    <div className="color-study-selection" role="status">{notice || (choice ? `目前偏好：${choice.id} ${choice.name}。僅標記本頁選擇，尚未套用；你可以在對話告訴我想用哪一款。` : "可直接比較四款，或點選卡片下方的選擇按鈕。原本的暖石墨測試版仍保留，正式網站不變。")}</div>
    <footer className="color-study-footer"><span>側欄選單可同步切換，方便比較選取與一般狀態。</span><span>模擬預覽 · 無正式資料與通知</span></footer>
  </main>;
}
if (import.meta.env.DEV) {
  const root = createRoot(document.getElementById("root"));
  root.render(<Preview/>);
  if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
}
