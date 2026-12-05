import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { EmployeesView } from "../../src/App.jsx";
import "../../src/index.css";

const contracts = [
  { id: "contract-115", title: "115年度清潔案", startDate: "2026-01-01", endDate: "2026-12-31" },
  { id: "contract-116", title: "116年度清潔案", startDate: "2027-01-01", endDate: "2027-12-31" },
];
const initialEmployees = [
  { id: "active", name: "在職示範員工", status: "在職", siteName: "公司總部" },
  { id: "left-site", name: "115年離職・已排116案場", status: "離職", siteName: "115年度清潔案", resignationDate: "2026-12-31", siteAssignments: { "2027": "116年度清潔案" } },
  { id: "left-headquarters", name: "115年離職・公司總部", status: "離職", siteName: "公司總部", resignationDate: "2026-10-25" },
  { id: "left-mobile", name: "115年離職・機動組", status: "離職", siteName: "機動組", resignationDate: "2026-11-30" },
  { id: "left-next", name: "116年1月離職示範", status: "離職", siteName: "公司總部", resignationDate: "2027-01-01" },
  { id: "left-undated", name: "未填離職日示範", status: "離職", siteName: "公司總部", resignationDate: "" },
].map(employee => ({ ...employee, hireDate: "2026-01-01", baseSalary: 32000, company: "綠石環保", insuranceStatus: "加保", additions: [], deductions: [], advances: [] }));

function Preview() {
  const [employees, setEmployees] = useState(initialEmployees);
  const [notice, setNotice] = useState("");
  const ctx = {
    employees, contracts, now: new Date("2026-12-05T12:00:00+08:00"),
    persist: { employees: rows => { setEmployees(rows); setNotice("測試資料已更新，重新整理即恢復；未修改正式資料。"); } },
    askDelete: () => setNotice("此測試頁不執行刪除，請使用編輯測試離職日。"),
  };
  return <main style={{ padding: "24px", background: "#f3f3ef", minHeight: "100vh" }}>
    <div style={{ marginBottom: 18, padding: 14, borderRadius: 10, background: "#eaf3f8", color: "#244858" }}>
      <strong>人員管理・離職年度篩選測試</strong>
      <p>全部為模擬資料，不讀寫正式人員或薪資。切換115年、116年，比較下方清單。</p>
      <p>115年顯示6位；116年不再顯示115年已填離職日的3位，保留在職、116年才離職及尚未填離職日的人員。</p>
      <p>公司總部、機動組或已安排116年度案場者，也適用離職次年度不顯示的規則。可編輯離職日期後儲存測試。</p>
    </div>
    {notice && <p role="status">{notice}</p>}
    <EmployeesView ctx={ctx} />
  </main>;
}
if (import.meta.env.DEV) createRoot(document.getElementById("root")).render(<Preview />);
