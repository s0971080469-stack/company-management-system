import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { EmployeesView } from "../../src/App.jsx";
import { createEmployeePayroll, generatePayrollForMonth, assertSalaryMatches } from "../../src/payrollGeneration.js";
import { payrollNetAmount } from "../../src/payrollApproval.js";
import "../../src/index.css";

const initialEmployees = [{ id: "annual-demo", name: "年度薪資示範員工", status: "在職", siteName: "公司總部", company: "綠石環保", insuranceStatus: "加保", hireDate: "2025-01-01",
  baseSalary: "32000", additions: [{ id: "bonus", name: "獎金", amount: "3000" }], deductions: [{ id: "deduct", name: "扣款", amount: "500" }],
  laborInsurance: "800", healthInsurance: "500", pensionSelf: "300", advances: [{ id: "advance", amount: "1000", date: "2026-12-01" }], insuranceGrade: "45800" }];
let sequence = 0;
const makeId = () => `preview-${++sequence}`;
const initialPayroll = [createEmployeePayroll(initialEmployees[0], "2026-12", makeId)];
const money = amount => `NT$ ${Number(amount).toLocaleString("zh-TW")}`;

function Preview() {
  const [employees, setEmployees] = useState(initialEmployees);
  const [payroll, setPayroll] = useState(initialPayroll);
  const [notice, setNotice] = useState("");
  const generate = month => {
    const result = generatePayrollForMonth({ employees, payroll, month, isAdmin: true, createRow: (employee, target) => {
      const row = createEmployeePayroll(employee, target, makeId);
      assertSalaryMatches(employee, row);
      return row;
    } });
    setPayroll(result.rows);
    setNotice(result.addedCount ? "已使用該年度薪資新增模擬薪資表。" : "該月已有模擬薪資表，保留原有金額。");
  };
  return <main style={{ padding: 24, background: "#f3f3ef", minHeight: "100vh", fontFamily: "'PingFang TC','Microsoft JhengHei','Segoe UI',system-ui,sans-serif" }}>
    <section style={{ padding: 16, background: "#eaf3f8", color: "#244858", borderRadius: 10, marginBottom: 18 }}>
      <strong>年度薪資獨立設定・測試頁</strong>
      <p>僅使用模擬資料，不讀寫正式系統。原薪資總額為31,900元，可分別修改115、116年的底薪、加減項、保費與借支，再切換年度確認彼此獨立。</p>
      <p>儲存後可重新開啟編輯確認；重新整理此頁會恢復初始測試資料。</p>
    </section>
    <EmployeesView ctx={{ employees, contracts: [], now: new Date("2026-12-09T12:00:00+08:00"),
      persist: { employees: value => setEmployees(JSON.parse(JSON.stringify(value))) }, askDelete: () => {} }} />
    <section aria-label="模擬薪資表驗證" style={{ padding: 20, background: "white", borderRadius: 12, marginTop: 24 }}>
      <h3>薪資表套用驗證</h3><p>115年12月為修改前已建立的薪資，金額會保留。下方按鈕只新增模擬薪資資料。</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button onClick={() => generate("2026-11")}>試算新增115年11月薪資</button>
        <button onClick={() => generate("2027-01")}>試算新增116年1月薪資</button>
      </div>
      <p role="status">{notice}</p>
      <table style={{ width: "100%", textAlign: "left", lineHeight: 2.4 }}><thead><tr><th>月份</th><th>底薪</th><th>薪資總額</th></tr></thead>
        <tbody>{payroll.map(row => <tr key={row.id}><td>{Number(row.month.slice(0, 4)) - 1911}年{row.month.slice(5)}月</td><td>{money(row.baseSalary)}</td><td>{money(payrollNetAmount(row))}</td></tr>)}</tbody>
      </table>
    </section>
  </main>;
}
if (import.meta.env.DEV) createRoot(document.getElementById("root")).render(<Preview />);
