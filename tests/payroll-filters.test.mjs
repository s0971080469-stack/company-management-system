import test from "node:test";
import assert from "node:assert/strict";
import { payrollFilterSites, payrollBossOfSite, validPayrollSite } from "../src/payrollFilters.js";

const contracts = [
  { title:"115年案場",startDate:"2026-01-01",endDate:"2026-12-31",owner:"夏碩亞" },
  { title:"116年案場",startDate:"2027-01-01",endDate:"2027-12-31",owner:"夏碩亞" },
  { title:"116年另一案場",startDate:"2027-01-01",endDate:"2027-12-31",owner:"夏壽松" },
  { title:"117年案場",startDate:"2028-01-01",endDate:"2028-12-31",owner:"夏碩亞" },
];
test("明年一月尚無薪資仍顯示固定案場、當年契約及在職員工原案場",()=>{
  const input={contracts,employees:[{id:"a",status:"在職",siteName:"115年案場"}],rows:[],month:"2027-01"};
  const before=JSON.stringify(input);
  assert.deepEqual(payrollFilterSites(input),["全部","公司總部","機動組","116年案場","116年另一案場","115年案場"]);
  assert.equal(JSON.stringify(input),before);
});
test("過期且未指派案場消失時回到全部，不留下空白選項",()=>{
  const sites=payrollFilterSites({contracts,employees:[],rows:[],month:"2027-01"});
  assert.equal(validPayrollSite("115年案場",sites),"全部");
  assert.equal(validPayrollSite("116年案場",sites),"116年案場");
  assert.equal(validPayrollSite("公司總部",sites),"公司總部");
});
test("老闆篩選沿用清單的負責人規則",()=>{
  const sites=payrollFilterSites({contracts,employees:[],rows:[],month:"2027-01",boss:"夏壽松"});
  assert.deepEqual(sites,["全部","116年另一案場"]);
  assert.equal(payrollBossOfSite("公司總部",contracts),"夏碩亞");
});
test("保留該月離職或已刪除員工薪資的歷史案場，排除其他月份且去重",()=>{
  const sites=payrollFilterSites({contracts:[],employees:[{id:"a",status:"離職",siteName:"歷史案場"},{id:"b",status:"離職",siteName:"無薪資案場"}],rows:[
    {employeeId:"a",month:"2027-01"},{employeeId:"a",month:"2027-01"},
    {employeeId:"deleted",month:"2027-01",siteName:"已刪除員工案場"},
    {employeeId:"x",month:"2026-12",siteName:"其他月份案場"},
  ],month:"2027-01"});
  assert.deepEqual(sites,["全部","公司總部","機動組","歷史案場","已刪除員工案場"]);
});
test("清除月份仍提供有效選項，不以無效年度產生契約案場",()=>{
  assert.deepEqual(payrollFilterSites({contracts,employees:[],rows:[],month:""}),["全部","公司總部","機動組"]);
});
