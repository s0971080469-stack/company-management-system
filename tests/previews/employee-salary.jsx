import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { EmployeesView } from "../../src/App.jsx";
import "../../src/index.css";

const baseEmployee = { status: "在職", siteName: "公司總部", company: "綠石環保", insuranceStatus: "加保", hireDate: "2026-01-01", additions: [], deductions: [], advances: [] };
const initialEmployees = [
  { ...baseEmployee, id: "salary-full", name: "加減項示範員工", baseSalary: "32000", additions: [{ id: "bonus", name: "獎金", amount: "2000" }, { id: "allowance", name: "津貼", amount: 1000 }], deductions: [{ id: "late", name: "遲到扣款", amount: "500" }], laborInsurance: "800", healthInsurance: "500", pensionSelf: "300", advances: [{ id: "advance", date: "2026-12-01", amount: "1000" }], insuranceGrade: "45800" },
  { ...baseEmployee, id: "salary-base", name: "僅底薪示範員工", baseSalary: "32000" },
  { ...baseEmployee, id: "salary-empty", name: "未設定薪資員工", baseSalary: "" },
  { ...baseEmployee, id: "salary-legacy", name: "舊借支示範員工", baseSalary: 32000, advances: undefined, advance: 2000 },
];

function Preview() {
  const [employees, setEmployees] = useState(initialEmployees);
  return <main style={{ padding: 24, background: "#f3f3ef", minHeight: "100vh" }}>
    <section style={{ padding: 16, background: "#eaf3f8", color: "#244858", borderRadius: 10, marginBottom: 18 }}>
      <strong>人員管理・薪資總額測試</strong>
      <p>全部為模擬資料，不讀寫正式資料。清單「薪資總額」包含員工資料內的加減項、保費與借支，投保級距不計入。</p>
      <p>加減項示範：32,000＋3,000－500－800－500－300－1,000＝31,900 元。</p>
      <p>可點「編輯」修改金額並儲存，確認清單即時更新；重新整理會恢復模擬資料。</p>
    </section>
    <EmployeesView ctx={{ employees, contracts: [], now: new Date("2026-12-05T12:00:00+08:00"), persist: { employees: setEmployees }, askDelete: () => {} }} />
  </main>;
}

if (import.meta.env.DEV) createRoot(document.getElementById("root")).render(<Preview />);
