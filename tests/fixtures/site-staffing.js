export const staffingContractsFixture = [
  { id:"c114", no:"C-114-001", title:"114年度河岸綠地維護", contractorCompany:"綠石環保", startDate:"2025-01-01", endDate:"2025-12-31" },
  { id:"c115a", no:"C-115-008", title:"115年度濱海園區環境清潔維護", contractorCompany:"歐克環境", startDate:"2026-01-01", endDate:"2026-12-31" },
  { id:"c115b", no:"C-115-012", title:"115年度青禾社區公共區域清潔", contractorCompany:"綠石環保", startDate:"2026-01-01", endDate:"2026-12-31" },
  { id:"c115c", no:"C-115-019", title:"115年度行政中心病媒防治", contractorCompany:"上藝除蟲", startDate:"2026-01-01", endDate:"2026-12-31" },
  { id:"c115d", no:"C-115-022", title:"115年度科技園區駐點服務", contractorCompany:"維娜科技", startDate:"2026-01-01", endDate:"2026-12-31" },
  { id:"c116a", no:"C-116-001", title:"116年度濱海園區環境清潔維護", contractorCompany:"歐克環境", startDate:"2027-01-01", endDate:"2027-12-31" },
  { id:"c116b", no:"C-116-002", title:"116年度青禾社區公共區域清潔", contractorCompany:"綠石環保", startDate:"2027-01-01", endDate:"2027-12-31" },
];
export const staffingEmployeesFixture = [
  {id:"e1",name:"林怡安",no:"E-001",status:"在職",siteName:"115年度濱海園區環境清潔維護",phone:"0900000001",email:"lin@example.com",
    baseSalary:30000, salaryByYear:{
      "2026":{baseSalary:31000, additions:[{amount:3500}], deductions:[{amount:500}], laborInsurance:800, healthInsurance:500, pensionSelf:300, advances:[{amount:400}]},
      "2027":{baseSalary:36000, additions:[{amount:2000}], laborInsurance:1000, healthInsurance:500},
    }},
  {id:"e2",name:"陳柏宇",no:"E-002",status:"在職",siteName:"115年度濱海園區環境清潔維護",phone:"0900 000 002",email:"chen@example.com",baseSalary:34000},
  {id:"e3",name:"王雅婷",no:"E-003",status:"在職",siteName:"115年度青禾社區公共區域清潔",phone:"0900-000-003",email:"wang@example.com",baseSalary:31500},
  {id:"e4",name:"吳志明",no:"E-004",status:"在職",siteName:"機動組",phone:"071234567",baseSalary:35000},
  {id:"e5",name:"張淑芬",no:"E-005",status:"在職",siteName:"115年度科技園區駐點服務",baseSalary:33000},
  {id:"e6",name:"林佩蓉",no:"E-006",status:"在職",siteName:"公司總部",baseSalary:38000},
];
const row = (id, year, contractId, employeeId, area, salary, note) => {
  const c=staffingContractsFixture.find(c=>c.id===contractId), e=staffingEmployeesFixture.find(e=>e.id===employeeId);
  return {id,year,contractId,siteName:c?.title||"臨時支援案場",company:c?.contractorCompany||"",employeeId,personName:e?.name||"許先生",area,salary,note};
};
export const staffingRowsFixture = [
  row("r1","2026","c115a","e1","A 棟 1–3 樓、大廳",32000,"早班 08:00–17:00"),
  row("r2","2026","c115a","e2","戶外步道、停車場",34000,"戶外區域清潔維護"),
  row("r3","2026","c115b","e3","中庭、梯廳與公共設施",31500,"週一至週五"),
  row("r4","2026","c115c","e4","全區病媒防治",8500,"每月定期巡檢"),
  row("r5","2026","c115d","e5","行政大樓、會議室",33000,"含例行巡檢"),
  row("r6","2026","","","活動場地","","待確認服務範圍"),
  row("r7","2027","c116a","e1","A 棟全區",35000,"116年度另行安排"),
  row("r8","2027","c116b","e3","中庭、梯廳與公共設施",33000,"新年度編排"),
];
