import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { VehiclesView } from "../../src/App.jsx";
import "../../src/index.css";

function relativeDate(days) {
  const d = new Date(); d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function Preview() {
  const [vehicles, setVehicles] = useState(() => [
    { id:"demo-inactive", plate:"DEMO-104", model:"停用車輛配色示範", driverId:"", dept:"機動組", purchaseDate:"", insuranceExpiry:relativeDate(90), voluntaryInsuranceExpiry:relativeDate(100), inspectionExpiry:relativeDate(100), status:"停用", note:"" },
    { id:"demo-old", plate:"DEMO-101", model:"既有資料・尚未填任意險", driverId:"", dept:"環境維護", purchaseDate:"", insuranceExpiry:relativeDate(90), inspectionExpiry:relativeDate(100), status:"使用中", note:"保留原保險日期，任意險未填時顯示 —" },
    { id:"demo-soon", plate:"DEMO-102", model:"任意險即將到期示範", driverId:"", dept:"環境維護", purchaseDate:"", insuranceExpiry:relativeDate(90), voluntaryInsuranceExpiry:relativeDate(5), inspectionExpiry:relativeDate(100), status:"保養中", note:"" },
    { id:"demo-late", plate:"DEMO-103", model:"雙險分別提醒示範", driverId:"", dept:"機動組", purchaseDate:"", insuranceExpiry:relativeDate(12), voluntaryInsuranceExpiry:relativeDate(-3), inspectionExpiry:relativeDate(100), status:"使用中", note:"" },
  ]);
  const [notice, setNotice] = useState("");
  return <main style={{padding:24, minHeight:"100vh", background:"#f3f3ef"}}>
    <div style={{padding:14,marginBottom:18,borderRadius:10,background:"#eaf3f8",color:"#244858"}}>車輛管理測試｜全部為模擬資料，不讀寫正式資料、不發送通知。清單以狀態標籤顯示，請點「編輯」修改狀態並儲存；重新整理即恢復。</div>
    {notice && <p role="status">{notice}</p>}
    <VehiclesView ctx={{vehicles,employees:[],persist:{vehicles:rows=>{setVehicles(rows);setNotice("模擬資料已儲存，正式資料未變更。");}},askDelete:()=>setNotice("此頁不執行刪除。")}}/>
  </main>;
}
if (import.meta.env.DEV) createRoot(document.getElementById("root")).render(<Preview/>);
