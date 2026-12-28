import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { EmployeesView } from "../../src/App.jsx";
import SiteStaffing from "../../src/SiteStaffing.jsx";
import { staffingEmployeesFixture, staffingContractsFixture as contracts, staffingRowsFixture } from "../fixtures/site-staffing.js";
import "../../src/index.css";

const dates = [
  ["2026-11-30T23:59:59", "115 年 11 月 30 日 23:59"],
  ["2026-12-01T00:00:00", "115 年 12 月 1 日 00:00"],
  ["2027-01-01T00:00:00", "116 年 1 月 1 日 00:00"],
  ["2027-12-01T00:00:00", "116 年 12 月 1 日 00:00"],
];
const initialEmployees = staffingEmployeesFixture.map(e => ({
  ...e, company: "綠石環保", insuranceStatus: "加保", hireDate: "2026-01-01",
  siteAssignments: Object.fromEntries(staffingRowsFixture.filter(r => r.employeeId === e.id).map(r => [r.year, r.siteName])),
}));

function Preview() {
  const [page, setPage] = useState("人員管理");
  const [date, setDate] = useState(dates[1][0]);
  const [employees, setEmployees] = useState(initialEmployees);
  const [rows, setRows] = useState(staffingRowsFixture);
  const ctx = {
    employees, contracts, siteStaffing: rows, now: new Date(date + "+08:00"),
    currentUser: { name: "測試管理員" }, askDelete: (_, remove) => remove(),
    persist: { employees: setEmployees, siteStaffing: async value => { setRows(value); return true; } },
  };
  return <main style={{ padding: "clamp(10px, 2vw, 28px)", background: "#f3f3ef", minHeight: "100vh" }}>
    <section style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, padding: 14, background: "#fff", color: "#244858", borderRadius: 12, marginBottom: 16 }}>
      {["人員管理", "場域人員編排"].map(name => <button type="button" key={name} aria-pressed={name === page} onClick={() => setPage(name)}
        style={{ borderRadius: 7, border: "1px solid #dae5ec", padding: "8px 14px", background: page === name ? "#15455a" : "#fff", color: page === name ? "#fff" : "#244858", cursor: "pointer" }}>{name}</button>)}
      <label>模擬台灣時間 <select value={date} onChange={e => setDate(e.target.value)} style={{ padding: 7, border: "1px solid #b9cfd9", borderRadius: 7 }}>
        {dates.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
      <small>僅使用模擬資料。每年 12 月 1 日預選隔年，同時開放後年。切換時間可重新檢查預設年度。</small>
    </section>
    {page === "人員管理" ? <EmployeesView key={date} ctx={ctx}/> : <SiteStaffing key={date} ctx={ctx}/>}
  </main>;
}

if (import.meta.env.DEV) createRoot(document.getElementById("root")).render(<Preview/>);
