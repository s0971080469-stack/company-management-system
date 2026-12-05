import React, {useState, useEffect} from "react";
import {createRoot} from "react-dom/client";
import {PayrollOverview} from "../../src/WorkforceOverview.jsx";
import {payrollFilterSites, payrollBossOfSite, validPayrollSite} from "../../src/payrollFilters.js";
import {payrollSiteOf} from "../../src/payrollApproval.js";
import {nextPayrollMonth} from "../../src/payrollGeneration.js";
import "../../src/index.css";

const contracts=[
  {title:"115年度文化中心清潔案",startDate:"2026-01-01",endDate:"2026-12-31",owner:"夏碩亞"},
  {title:"116年度文化中心清潔案",startDate:"2027-01-01",endDate:"2027-12-31",owner:"夏碩亞"},
  {title:"116年度園區維護案",startDate:"2027-01-01",endDate:"2027-12-31",owner:"夏壽松"},
];
const employees=[
  {id:"a",name:"示範員工甲",status:"在職",siteName:"公司總部"},
  {id:"b",name:"示範員工乙",status:"在職",siteName:"機動組"},
  {id:"c",name:"示範員工丙",status:"在職",siteName:"116年度文化中心清潔案"},
];
const initialRows=employees.map(employee=>({id:employee.id,employeeId:employee.id,employeeName:employee.name,month:"2026-12",baseSalary:32000}));
const money=value=>`NT$ ${value.toLocaleString("zh-TW")}`;
const monthLabel=value=>`民國 ${Number(value.slice(0,4))-1911} 年 ${Number(value.slice(5))} 月`;
function Preview(){
  const [month,setMonth]=useState("2027-01");
  const [site,setSite]=useState("全部");
  const [boss,setBoss]=useState("全部");
  const [payroll,setPayroll]=useState(initialRows);
  const sites=payrollFilterSites({contracts,employees,rows:payroll,month,boss});
  const effectiveSite=validPayrollSite(site,sites);
  useEffect(()=>{if(site!==effectiveSite)setSite(effectiveSite);},[site,effectiveSite]);
  const rows=payroll.filter(row=>row.month===month && (boss==="全部" || payrollBossOfSite(payrollSiteOf(row,employees),contracts)===boss) && (effectiveSite==="全部" || payrollSiteOf(row,employees)===effectiveSite));
  const total=rows.reduce((sum,row)=>sum+row.baseSalary,0);
  const generate=target=>{
    setPayroll(previous=>[...previous,...employees.filter(employee=>!previous.some(row=>row.employeeId===employee.id&&row.month===target)).map(employee=>({id:`${target}-${employee.id}`,employeeId:employee.id,employeeName:employee.name,month:target,baseSalary:32000}))]);
    setMonth(target);
  };
  return <main style={{padding:24,background:"#f3f3ef",minHeight:"100vh"}}>
    <section style={{padding:16,background:"#eaf3f8",color:"#244858",borderRadius:10,marginBottom:18}}>
      <strong>薪資表・跨年度案場測試</strong>
      <p>全部為模擬資料，不讀寫正式薪資、不傳送通知。116年1月尚無薪資，仍可選取案場。</p>
      <p>可切換115年12月／116年1月，測試舊選項消失時自動回到全部；公司總部及機動組跨年保留。</p>
    </section>
    <PayrollOverview rowCount={rows.length} totalNet={total} paidNet={0} unpaidNet={total} paidCount={0} heldNet={0} heldCount={0}
      month={month} nextMonth={nextPayrollMonth(month)} boss={boss} site={effectiveSite} sites={sites}
      onBossChange={value=>{setBoss(value);setSite("全部");}} onSiteChange={setSite}
      monthControl={<select aria-label="薪資月份" value={month} onChange={e=>setMonth(e.target.value)}><option value="2026-12">115年12月</option><option value="2027-01">116年1月</option><option value="2027-02">116年2月</option></select>}
      approvalControl={null} generateLocked={false} nextGenerateLocked={false} generating={false}
      generationNotice="預覽中的產生按鈕只新增模擬資料，不影響正式薪資。"
      onGenerate={generate} onPrint={()=>window.print()} formatMoney={money} formatMonth={monthLabel}/>
    <section style={{padding:20,background:"white",borderRadius:12,marginTop:16}}>
      {!rows.length ? <p>目前沒有符合條件的薪資資料；上方案場選單仍可使用。</p> : <table style={{width:"100%",borderCollapse:"collapse"}}><thead><tr>{["員工","所屬案場","薪資月份","底薪"].map(title=><th key={title} style={{textAlign:"left",padding:12}}>{title}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.id}>{[row.employeeName,payrollSiteOf(row,employees),monthLabel(row.month),money(row.baseSalary)].map((value,index)=><td key={index} style={{padding:12,borderTop:"1px solid #eee"}}>{value}</td>)}</tr>)}</tbody></table>}
    </section>
  </main>;
}
if(import.meta.env.DEV)createRoot(document.getElementById("root")).render(<Preview/>);
