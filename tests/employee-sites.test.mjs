import test from "node:test";
import assert from "node:assert/strict";
import { employeeSiteForYear, withEmployeeSiteYear } from "../src/employeeSites.js";
import { personnelForYear, personnelYearOptions, filterPersonnel } from "../src/personnelFilters.js";
import { payrollSiteOf, payrollApprovalSignature, hasPayrollApproval, payrollSiteGroups } from "../src/payrollApproval.js";
import { createEmployeePayroll } from "../src/payrollGeneration.js";
import { payrollFilterSites } from "../src/payrollFilters.js";

const employee={id:"e1",name:"示範員工",siteName:"115案場",status:"在職",baseSalary:32000};
const contracts=[{title:"115案場",startDate:"2026-01-01",endDate:"2026-12-31"},{title:"116案場",startDate:"2027-01-01",endDate:"2027-12-31"}];
test("新增明年案場後，今年原案場與員工身分不變；JSON儲存重讀保留兩年",()=>{
  const original=JSON.stringify(employee);
  const updated=JSON.parse(JSON.stringify(withEmployeeSiteYear(employee,"2027","116案場")));
  assert.equal(updated.id,employee.id);
  assert.equal(updated.siteName,"115案場");
  assert.equal(employeeSiteForYear(updated,"2026"),"115案場");
  assert.equal(employeeSiteForYear(updated,"2027"),"116案場");
  assert.equal(JSON.stringify(employee),original);
  for (const year of ["2026","2027"]) assert.equal(personnelForYear([updated],contracts,year).length,1);
  assert.equal(filterPersonnel([updated],{year:"2027",site:"116案場"}).length,1);
  assert.equal(filterPersonnel([updated],{year:"2026",site:"116案場"}).length,0);
});
test("各年度可反覆修改及清空，空值不回復成舊案場",()=>{
  let updated=withEmployeeSiteYear(employee,"2027","116案場");
  updated=withEmployeeSiteYear(updated,"2026","公司總部");
  updated=withEmployeeSiteYear(updated,"2027","");
  assert.equal(employeeSiteForYear(updated,"2026"),"公司總部");
  assert.equal(employeeSiteForYear(updated,"2027"),"");
  assert.equal(payrollSiteOf({employeeId:"e1",month:"2027-01",siteName:"116案場"},[updated]),"");
  assert.equal(employeeSiteForYear(employee,"2026"),"115案場");
});
test("公司總部及機動組延續舊設定，個別年度調派不影響其他年",()=>{
  for (const siteName of ["公司總部","機動組"]) {
    const updated=withEmployeeSiteYear({...employee,siteName},"2027","116案場");
    assert.equal(employeeSiteForYear(updated,"2026"),siteName);
    assert.equal(employeeSiteForYear(updated,"2028"),siteName);
    assert.equal(employeeSiteForYear(updated,"2027"),"116案場");
  }
});
test("契約移除後仍能查看已存年度案場",()=>{
  const updated=withEmployeeSiteYear(employee,"2025","114舊案場");
  assert.deepEqual(personnelYearOptions([],"2026",[updated]),["2025","2026","2027"]);
  assert.equal(personnelForYear([updated],[],"2025").length,1);
});
test("薪資產生、清單及篩選讀取月份對應年度，不改既有薪資金額",()=>{
  const updated=withEmployeeSiteYear(employee,"2027","116案場");
  const oldRow=createEmployeePayroll(employee,"2026-12",()=>"old");
  const before=JSON.stringify(oldRow);
  const newRow=createEmployeePayroll(updated,"2027-01",()=>"new");
  assert.equal(newRow.siteName,"116案場");
  assert.equal(payrollSiteOf(oldRow,[updated]),"115案場");
  assert.equal(payrollSiteOf(newRow,[updated]),"116案場");
  assert.equal(payrollSiteOf(newRow,[]),"116案場");
  assert.equal(newRow.baseSalary,oldRow.baseSalary);
  assert.equal(JSON.stringify(oldRow),before);
  const options=payrollFilterSites({contracts:[],employees:[updated],rows:[],month:"2027-01"});
  assert.ok(options.includes("116案場"));
  assert.ok(!options.includes("115案場"));
});
test("改明年度案場不影響今年已批准簽章，只影響對應年份的分組",()=>{
  const oldRow=createEmployeePayroll(employee,"2026-12",()=>"old");
  oldRow.releaseApproval={at:"2026-12-05",signature:payrollApprovalSignature(oldRow,"115案場")};
  const updated=withEmployeeSiteYear(employee,"2027","116案場");
  assert.ok(hasPayrollApproval(oldRow,payrollSiteOf(oldRow,[updated])));
  const newRow=createEmployeePayroll(updated,"2027-01",()=>"new");
  assert.deepEqual(payrollSiteGroups([oldRow,newRow],[updated]).map(group=>group.site),["115案場","116案場"]);
});
