import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Menu, ShieldCheck } from "lucide-react";
import { Sidebar, NAV } from "../../src/App.jsx";
import SidebarBrand from "../../src/SidebarBrand.jsx";
import DashboardOverview from "../../src/DashboardOverview.jsx";
import { dashboardFixture } from "../fixtures/dashboard-overview.js";
import "../../src/index.css";
import "../../src/SidebarForest.css";
import "../../src/SidebarMidnight.css";
import "./sidebar-brand-applied.css";

const mock = dashboardFixture("normal", true);
const employees = Array.from({ length: mock.summary.activeEmp }, (_, i) => ({ id: `demo-${i}`, status: "在職" }));
function StatusBadge({ status }) { return <span className="brand-test-status">{status}</span>; }
function Preview({ palette = "warm" }) {
  const midnight = palette === "midnight";
  const [paused, setPaused] = useState(false);
  const [navOpen, setNavOpen] = useState(true);
  const [notice, setNotice] = useState("");
  const showPreviewNotice = key => setNotice(`「${NAV.find(n => n.key === key)?.label || key}」僅示範選單位置，此頁不開啟正式資料。`);
  return <div className={`brand-test-shell${midnight ? " brand-test-midnight" : ""}`}>
    {navOpen && <button className="brand-test-backdrop" aria-label="關閉側邊欄" onClick={() => setNavOpen(false)}/>}
    <aside className={`brand-test-sidebar ${navOpen ? "is-open" : ""}`} aria-label="系統側邊欄" onKeyDown={e => { if (e.key === "Escape") setNavOpen(false); }}>
      <Sidebar className={`sidebar-forest${midnight ? " sidebar-midnight" : ""}`} tab="dashboard" setTab={key => { showPreviewNotice(key); setNavOpen(false); }} nav={NAV} employees={employees} sysUsers={[]} realIsAdmin={false} matchedUser={{ name:"管理員", role:"測試預覽" }} brandIcon={<SidebarBrand paused={paused}/>} onSignOut={() => setNotice("這是獨立測試頁，不會登出你的正式帳號。")}/>
    </aside>
    <div className="brand-test-main">
      <header className="brand-test-topbar"><button className="brand-test-menu" aria-label="開啟側邊欄" onClick={() => setNavOpen(true)}><Menu size={18}/></button><strong>總覽儀表板</strong><span>{midnight ? "D 儀錶板藍" : "03 森光之樹"} · 套用測試</span></header>
      <main className="brand-test-content">
        <section className="brand-test-toolbar" aria-label="預覽設定"><p><ShieldCheck size={16}/>{midnight ? "D 儀錶板藍側欄 · 無底框動態樹" : "暖石墨 × 香檳側欄 · 42px 動態樹標誌"} · 模擬資料 · 不讀寫正式資料</p><div><button type="button" aria-pressed={paused} onClick={() => setPaused(v => !v)}>{paused ? "播放圖示動畫" : "暫停圖示動畫"}</button><a href="./sidebar-color-comparison.html">比較四款新配色 ↗</a><a href="./sidebar-brand-motion.html">返回四款提案 ↗</a></div></section>
        {notice && <div className="brand-test-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="關閉提示">×</button></div>}
        <DashboardOverview {...mock} StatusBadge={StatusBadge} navigate={showPreviewNotice}/>
      </main>
    </div>
  </div>;
}
// Do not mount the authenticated app or its data/notification effects.
if (import.meta.env.DEV) {
  const element = document.getElementById("root");
  const root = createRoot(element);
  root.render(<Preview palette={element.dataset.palette}/>);
  if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
}
