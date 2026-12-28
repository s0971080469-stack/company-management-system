import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { EmployeesView } from "../../src/App.jsx";
import "../../src/index.css";

const contracts = [2025, 2026, 2027].map(year => ({ id: `contract-${year}`, title: `${year - 1911}年度公共設施環境清潔維護及園藝整理勞務採購案`, startDate: `${year}-01-01`, endDate: `${year}-12-31` }));
const base = { company: "綠石環保", status: "在職", insuranceStatus: "加保", hireDate: "2025-01-01", baseSalary: 32000, additions: [], deductions: [], advances: [], dept: "行政部", title: "專員" };
const sharedEmployee = { ...base, id: "shared", name: "共同人員", siteName: "公司總部", phone: "0900000001", email: "demo@example.com", bankCode: "700", bankName: "中華郵政", bankAccount: "00000000000000" };
const initialEmployees = [sharedEmployee, ...contracts.flatMap((contract, yearIndex) => Array.from({ length: [2, 12, 3][yearIndex] }, (_, index) => ({
  ...base, id: `employee-${yearIndex}-${index}`, name: index === 0 ? "長姓名示範（測試）" : `測試員工${index + 1}`, siteName: contract.title,
  dept: index % 2 ? "" : "環境維護部", title: index % 2 ? "" : "清潔人員", phone: index === 0 ? "071234567" : index % 2 ? "" : "0900-000-000",
  email: index === 0 ? "long.personnel.preview@example.com" : "", baseSalary: index === 0 ? 1250000 : 32000,
  bankCode: "700", bankName: "中華郵政", bankAccount: "00000000000000", bankAccountNote: index === 0 ? "測試用備註，長內容仍完整換行" : "",
  ...(yearIndex === 1 && index === 11 ? { status: "離職", resignationDate: "2026-12-31" } : {}),
})))];

function Preview() {
  const [employees, setEmployees] = useState(initialEmployees);
  return <main style={{ padding: 24, background: "#f3f3ef", minHeight: "100vh", fontFamily: "'PingFang TC','Microsoft JhengHei','Segoe UI',system-ui,sans-serif" }}>
    <section style={{ padding: 16, background: "#eaf3f8", color: "#244858", borderRadius: 10, marginBottom: 18 }}>
      <strong>人員管理・年度表格尺寸測試</strong>
      <p>僅使用模擬資料，不讀寫正式系統。可切換114、115、116年，比較欄位寬度與基本列高；長案名、聯絡資訊與備註仍完整換行。</p>
      <p>各年度使用相同尺寸，資料筆數或空白欄位不會再讓欄寬改變。窄螢幕可在表格內左右滑動。</p>
    </section>
    <EmployeesView ctx={{ employees, contracts, now: new Date("2026-12-05T12:00:00+08:00"), persist: { employees: setEmployees }, askDelete: () => {} }} />
  </main>;
}
if (import.meta.env.DEV) createRoot(document.getElementById("root")).render(<Preview />);
