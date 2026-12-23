import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { VehiclesView } from "../../src/App.jsx";
import "../../src/index.css";

const users = ["帳號示範甲", "帳號示範乙", "帳號示範丙"].map((name, index) => ({ id: `account-${index}`, name, status: "啟用" }));
const employees = [{ id: "old-employee", name: "舊使用人示範" }];
const base = { model: "測試工作車", dept: "環境維護", purchaseDate: "", insuranceExpiry: "", voluntaryInsuranceExpiry: "", inspectionExpiry: "", status: "使用中", note: "" };
const initial = [
  { ...base, id: "company", plate: "DEMO-101", registeredOwner: "綠石環保" },
  { ...base, id: "account", plate: "DEMO-102", registeredOwner: "帳號示範甲" },
  { ...base, id: "legacy", plate: "DEMO-103", driverId: "old-employee" },
];

function Preview() {
  const [vehicles, setVehicles] = useState(initial);
  const [notice, setNotice] = useState("");
  return <main style={{ padding: 24, minHeight: "100vh", background: "#f3f3ef", fontFamily: "'PingFang TC','Microsoft JhengHei','Segoe UI',system-ui,sans-serif" }}>
    <div style={{ padding: 14, marginBottom: 18, borderRadius: 10, background: "#eaf3f8", color: "#244858" }}>
      <strong>車輛管理・登記車主測試</strong>
      <p>全部為模擬資料，不讀寫正式資料。可新增或編輯車輛，選擇五個公司選項或三位示範帳號；正式系統會自動讀取實際帳號姓名。</p>
      <p>可搜尋登記車主，舊車輛原有資料也會保留；重新整理會恢復測試資料。</p>
    </div>
    {notice && <p role="status">{notice}</p>}
    <VehiclesView ctx={{ vehicles, employees, sysUsers: users, persist: { vehicles: rows => { setVehicles(JSON.parse(JSON.stringify(rows))); setNotice("模擬車輛已儲存。"); } }, askDelete: () => {} }} />
  </main>;
}
if (import.meta.env.DEV) createRoot(document.getElementById("root")).render(<Preview />);
