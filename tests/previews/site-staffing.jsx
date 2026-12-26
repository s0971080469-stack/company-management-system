import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { Users, Menu, ShieldCheck, RotateCcw, X } from "lucide-react";
import { Sidebar, NAV } from "../../src/App.jsx";
import SidebarBrand from "../../src/SidebarBrand.jsx";
import SiteStaffing from "../../src/SiteStaffing.jsx";
import { staffingContractsFixture as contracts, staffingEmployeesFixture as employees, staffingRowsFixture as fixture } from "../fixtures/site-staffing.js";
import "../../src/index.css";
import "./site-staffing.css";

const key = "preview:site-staffing:v1";
const initial = () => { try { const data=JSON.parse(sessionStorage.getItem(key)); return Array.isArray(data) ? data : fixture; } catch { return fixture; } };
function Preview() {
  const [rows,setRows]=useState(initial), [nav,setNav]=useState(false), [hint,setHint]=useState(""), [fail,setFail]=useState(false);
  const save = async value => {
    if (fail) return false;
    const snapshot=JSON.parse(JSON.stringify(value)); sessionStorage.setItem(key,JSON.stringify(snapshot)); setRows(snapshot); return true;
  };
  return <div className="ss-preview-shell">
    {nav&&<button className="ss-preview-backdrop" aria-label="關閉導覽" onClick={()=>setNav(false)}/>}
    <aside className={`ss-preview-sidebar ${nav?"is-open":""}`}><Sidebar className="sidebar-forest sidebar-midnight" brandIcon={<SidebarBrand/>} nav={NAV} tab="siteStaffing" employees={employees} sysUsers={[]} realIsAdmin={false} matchedUser={{name:"版面預覽",role:"管理員"}} onSignOut={()=>setHint("此為測試頁，沒有登入正式帳號。")}
      setTab={tab=>{setNav(false);if(tab!=="siteStaffing")setHint("此頁提供「場域人員編排」操作測試，其他導覽顯示新增位置。");}}/></aside>
    <div className="ss-preview-main"><header className="ss-preview-topbar"><button aria-label="開啟導覽" onClick={()=>setNav(true)}><Menu size={20}/></button><span><Users size={21}/></span><strong>場域人員編排</strong><small>公司管理系統 · 測試預覽</small></header>
      <main className="ss-preview-content"><div className="ss-preview-banner"><span><ShieldCheck size={17}/>全部為模擬資料，不讀寫正式系統。可新增、編輯及切換年度測試。</span><button onClick={()=>{sessionStorage.removeItem(key);setRows(fixture);setFail(false);setHint("已還原示範資料。");}}><RotateCcw size={14}/>重設示範資料</button></div>
        {hint&&<div className="ss-preview-hint" role="status">{hint}<button aria-label="關閉預覽提示" onClick={()=>setHint("")}><X size={14}/></button></div>}
        <SiteStaffing ctx={{siteStaffing:rows,contracts,employees,persist:{siteStaffing:save},now:new Date(),currentUser:{name:"測試管理員"}}}/>
        <details className="ss-preview-tests"><summary>測試選項</summary><label><input type="checkbox" checked={fail} onChange={e=>setFail(e.target.checked)}/>模擬儲存失敗（確認編輯內容會保留）</label></details>
      </main>
    </div>
  </div>;
}
if (import.meta.env.DEV) createRoot(document.getElementById("root")).render(<Preview/>);
