import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { EmployeesView } from "../../src/App.jsx";
import "../../src/index.css";

const contracts = [{ title: "示範案場", startDate: "2025-01-01", endDate: "2027-12-31" }];
const now = new Date("2026-12-28T12:00:00+08:00");

function Preview() {
  const [employees, setEmployees] = useState([{
    id: "example", name: "示範員工", company: "綠石環保", status: "在職", siteName: "公司總部",
    hireDate: "2025-01-01", baseSalary: "35000", insuranceStatus: "加保",
    laborInsurance: "944", healthInsurance: "563", pensionSelf: "0",
  }]);
  return (
    <main style={{ padding: "clamp(12px, 2vw, 28px)", background: "#f3f3ef", minHeight: "100vh" }}>
      <p style={{ margin: "0 0 16px", color: "#42596b", fontSize: 14 }}>
        測試頁・僅使用模擬員工。點「新增員工」，在薪資預設項目中點自付額旁的表格圖示。
      </p>
      <EmployeesView ctx={{ employees, contracts, now, persist: { employees: setEmployees }, askDelete: () => {} }} />
    </main>
  );
}

if (import.meta.env.DEV) createRoot(document.getElementById("root")).render(<Preview />);
