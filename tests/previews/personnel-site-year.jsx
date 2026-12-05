import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import {EmployeesView} from "../../src/App.jsx";
import {employeeSiteForYear} from "../../src/employeeSites.js";
import {payrollSiteOf} from "../../src/payrollApproval.js";
import "../../src/index.css";
const contracts=[
  {title:"115年度文化中心清潔案",startDate:"2026-01-01",endDate:"2026-12-31"},
  {title:"116年度文化中心清潔案",startDate:"2027-01-01",endDate:"2027-12-31"},
  {title:"115至116年度跨年維護案",startDate:"2026-06-01",endDate:"2027-05-31"},
  {title:"117年度園區維護案",startDate:"2028-01-01",endDate:"2028-12-31"},
];
const mockKey="preview-personnel-annual-sites-v1";
const initialEmployees=()=>[
    ["示範員工甲",contracts[0].title],["示範員工乙",contracts[1].title],["示範員工丙",contracts[2].title],
    ["總部示範員工","公司總部"],["機動示範員工","機動組"],["待分派員工",""],["舊案名員工","原有案場（契約已移除）"],
  ].map(([name,siteName],i)=>({id:`demo-${i}`,name,siteName,status:"在職",company:"綠石環保",insuranceStatus:"加保",hireDate:"2026-01-01",baseSalary:32000,additions:[],deductions:[],advances:[]}));
function Preview(){
  const [year,setYear]=useState("2026");
  const [employees,setEmployees]=useState(()=>{
    try { return JSON.parse(sessionStorage.getItem(mockKey)) || initialEmployees(); }
    catch { return initialEmployees(); }
  });
  const saveEmployees=rows=>{
    sessionStorage.setItem(mockKey,JSON.stringify(rows));
    setEmployees(rows);
  };
  return <main style={{padding:24,background:"#f3f3ef",minHeight:"100vh"}}>
    <section style={{padding:16,background:"#eaf3f8",color:"#244858",borderRadius:10,marginBottom:18}}>
      <strong>人員管理・分年度保存案場測試</strong><p>僅使用本分頁的模擬資料，不讀寫正式資料。年度按鈕在「清單篩選」後方。</p>
      <label>模擬目前年度 <select aria-label="模擬目前年度" value={year} onChange={e=>setYear(e.target.value)}><option value="2026">115年度</option><option value="2027">116年度</option></select></label>
      <p>可編輯示範員工甲，選116年及新案場後儲存，再切回115年確認原案場仍保留。模擬資料重新整理後也會保留。</p>
      <button type="button" onClick={()=>saveEmployees(initialEmployees())}>重設模擬資料</button>
      <details style={{marginTop:10}}><summary>查看員工與薪資的年度案場對照</summary><div style={{overflowX:"auto"}}><table style={{minWidth:720,width:"100%",textAlign:"left"}}><thead><tr>{["員工","115年案場","116年案場","115年12月薪資案場","116年1月薪資案場"].map(title=><th key={title}>{title}</th>)}</tr></thead><tbody>{employees.map(employee=><tr key={employee.id}>{[employee.name,employeeSiteForYear(employee,"2026"),employeeSiteForYear(employee,"2027"),payrollSiteOf({employeeId:employee.id,month:"2026-12"},employees),payrollSiteOf({employeeId:employee.id,month:"2027-01"},employees)].map((text,index)=><td key={index} style={{padding:"8px 4px"}}>{text || "未指定"}</td>)}</tr>)}</tbody></table></div></details>
    </section>
    <EmployeesView ctx={{employees,contracts,now:new Date(`${year}-01-01T00:00:00+08:00`),persist:{employees:saveEmployees},askDelete:()=>{}}}/>
  </main>;
}
if(import.meta.env.DEV) createRoot(document.getElementById("root")).render(<Preview/>);
