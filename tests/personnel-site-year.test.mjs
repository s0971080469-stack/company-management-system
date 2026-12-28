import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { personnelDefaultYear, personnelFilterYear, personnelSiteFilterOptions, personnelSiteFilterGroups, filterPersonnel, personnelYearOptions, personnelYearGroups, personnelForYear } from "../src/personnelFilters.js";
import { staffingYears } from "../src/siteStaffing.js";

const contracts = [
  {title:"115年度案場",startDate:"2026-01-01",endDate:"2026-12-31"},
  {title:"116年度案場",startDate:"2027-01-01",endDate:"2027-12-31"},
  {title:"跨年案場",startDate:"2026-06-01",endDate:"2027-05-31"},
  {title:"117年度案場",startDate:"2028-01-01",endDate:"2028-12-31"},
];
test("顯示當年度與下一年度契約，排除過期及更後年度並去重",()=>{
  assert.deepEqual(personnelSiteFilterOptions(contracts,"2027"),["公司總部","機動組","116年度案場","跨年案場","117年度案場"]);
  assert.deepEqual(personnelSiteFilterOptions(contracts,"2026"),["公司總部","機動組","115年度案場","跨年案場","116年度案場"]);
});
test("年度依起訖日期分組，跨年契約列在兩組但不改寫儲存案名",()=>{
  assert.deepEqual(personnelSiteFilterGroups(contracts,"2026"),[
    {label:"一般案場",options:["公司總部","機動組"]},
    {label:"115 年度（當年度）",options:["115年度案場","跨年案場"]},
    {label:"116 年度（下一年度）",options:["116年度案場","跨年案場"]},
  ]);
  assert.deepEqual(personnelSiteFilterGroups([],"2027").map(group=>group.options),[["公司總部","機動組"],[],[]]);
});
test("台灣跨年時切換年度，不受瀏覽器所在地時區影響",()=>{
  assert.equal(personnelFilterYear(new Date("2026-12-31T15:59:59Z")),"2026");
  assert.equal(personnelFilterYear(new Date("2026-12-31T16:00:00Z")),"2027");
});
test("人員管理及場域編排每年台灣時間 12 月 1 日起預選隔年，元旦不再多跳一年", () => {
  for (const year of [2026, 2027, 2028]) {
    const next = year + 1;
    assert.equal(personnelDefaultYear(new Date(`${year}-11-30T15:59:59.999Z`)), String(year));
    assert.equal(personnelDefaultYear(new Date(`${year}-11-30T16:00:00.000Z`)), String(next));
    assert.equal(personnelDefaultYear(new Date(`${year}-12-31T15:59:59.999Z`)), String(next));
    assert.equal(personnelDefaultYear(new Date(`${year}-12-31T16:00:00.000Z`)), String(next));
  }
});
test("台灣時間 12 月 1 日兩頁同步開放後年，預選隔年，即使沒有契約或人員也可選", () => {
  for (const [instant, selected, expected] of [
    ["2026-11-30T15:59:59.999Z", "2026", ["2026", "2027"]],
    ["2026-11-30T16:00:00.000Z", "2027", ["2026", "2027", "2028"]],
    ["2026-12-31T15:59:59.999Z", "2027", ["2026", "2027", "2028"]],
    ["2026-12-31T16:00:00.000Z", "2027", ["2027", "2028"]],
    ["2027-11-30T16:00:00.000Z", "2028", ["2027", "2028", "2029"]],
  ]) {
    const now = new Date(instant);
    const defaultYear = personnelDefaultYear(now);
    assert.equal(defaultYear, selected);
    assert.deepEqual(personnelYearOptions([], personnelFilterYear(now), [], defaultYear), expected);
    assert.deepEqual(staffingYears([], [], now), expected);
  }
});
test("12 月保留歷史資料年度，手動選後年不會讓選項再向後延伸", () => {
  const now = new Date("2026-12-01T00:00:00+08:00");
  const allContracts = [...contracts, {title:"跨年工程", startDate:"2026-01-01", endDate:"2030-12-31"}];
  const staff = [{ siteAssignments: { 2025: "舊案場" }, salaryByYear: { 2028: {}, 2029: {} } }];
  const options = personnelYearOptions(allContracts, personnelFilterYear(now), staff, personnelDefaultYear(now));
  assert.deepEqual(options, ["2025", "2026", "2027", "2028"]);
  assert.deepEqual(staffingYears(allContracts, [{year:"2025"}, {year:"2028"}], now), options);
});
test("上下界含當年度首末日，空日期沿用契約管理規則且案名去重",()=>{
  assert.deepEqual(personnelSiteFilterOptions([
    {title:"首日",endDate:"2027-01-01"}, {title:"末日",startDate:"2027-12-31"},
    {title:"未填日期"}, {title:"未填日期"}, {title:""},
  ],"2027"),["公司總部","機動組","首日","末日","未填日期"]);
});
test("舊案場員工在全部篩選仍顯示，選新案場才限縮；不改寫輸入",()=>{
  const employees=[{name:"甲",siteName:"115年度案場"},{name:"乙",siteName:"116年度案場"}];
  const before=JSON.stringify({contracts,employees});
  personnelSiteFilterOptions(contracts,"2027");
  assert.equal(filterPersonnel(employees).length,2);
  assert.deepEqual(filterPersonnel(employees,{site:"116年度案場"}),[employees[1]]);
  assert.equal(JSON.stringify({contracts,employees}),before);
});
test("上方年度控制與員工編輯有各自年度選擇，清單名稱仍保留原資料",async()=>{
  const src=await readFile(new URL("../src/App.jsx",import.meta.url),"utf8");
  const view=src.split("export function EmployeesView")[1].split("function EmployeeForm")[0];
  assert.match(view,/sites=\{filterSiteOptions\}/);
  assert.match(view,/<EmployeeForm data=\{modal.data\} contracts=\{contracts\} years=\{years\} initialYear=\{filterYear\}/);
  assert.match(view,/personnelForYear\(employees, contracts, filterYear\)/);
  assert.match(view,/onYearChange=\{value => \{ setSelectedYear\(value\); setSiteFilter\("全部"\); \}\}/);
  assert.match(view,/sites=\{filterSiteOptions\} siteGroups=\{siteGroups\}/);
  assert.match(view,/\{siteOf\(e\) \|\| "—"\}/);
  assert.match(view,/setSiteFilter\(effectiveSiteFilter\)/);
});

test("預選當年時保留舊年度入口並提供當年及明年",()=>{
  assert.deepEqual(personnelYearOptions(contracts,"2026"),["2026","2027"]);
  assert.deepEqual(personnelYearOptions(contracts,"2027"),["2026","2027","2028"]);
  assert.deepEqual(personnelYearOptions([],"2026"),["2026","2027"]);
});
test("單年度選單不混入其他年度，固定案場永遠在上方",()=>{
  assert.deepEqual(personnelYearGroups(contracts,"2026"),[
    {label:"一般案場",options:["公司總部","機動組"]},
    {label:"115 年度契約",options:["115年度案場","跨年案場"]},
  ]);
  assert.deepEqual(personnelYearGroups(contracts,"2027")[1].options,["116年度案場","跨年案場"]);
});
test("年度分類同步限縮員工；總部、機動、跨年、未指定與孤立案名保留且不改資料",()=>{
  const employees=["115年度案場","116年度案場","跨年案場","公司總部","機動組","","舊名稱"].map((siteName,index)=>({id:index,name:`員工${index}`,siteName,company:"綠石環保"}));
  const before=JSON.stringify({employees,contracts});
  assert.deepEqual(personnelForYear(employees,contracts,"2026").map(row=>row.id),[0,2,3,4,5,6]);
  const next=personnelForYear(employees,contracts,"2027");
  assert.deepEqual(next.map(row=>row.id),[1,2,3,4,5,6]);
  assert.deepEqual(filterPersonnel(next,{company:"綠石環保",site:"116年度案場",query:"員工1"}).map(row=>row.id),[1]);
  assert.equal(JSON.stringify({employees,contracts}),before);
});
test("編輯舊案場不自動清空，提供不可重選的保留提示及原案名說明",async()=>{
  const src=await readFile(new URL("../src/App.jsx",import.meta.url),"utf8");
  const form=src.split("function EmployeeForm")[1].split("const sumAmounts")[0];
  assert.match(form,/Boolean\(selectedSite && !siteOptions.includes\(selectedSite\)\)/);
  assert.match(form,/<option value=\{selectedSite\} disabled>保留原案場（未變更）<\/option>/);
  assert.match(form,/原案場：\{selectedSite\}/);
  assert.match(form,/onSave\(f\)/);
});
