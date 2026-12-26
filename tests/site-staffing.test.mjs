import test from "node:test";
import assert from "node:assert/strict";
import { staffingYears, staffingContracts, filterStaffing, staffingStats, staffingContact, staffingSiteColors, cleanStaffingDraft, changeStaffingRow } from "../src/siteStaffing.js";
import { staffingContractsFixture as contracts, staffingRowsFixture as rows } from "./fixtures/site-staffing.js";

test("年度依台灣日期，契約只提供所選年度，跨年度契約可在兩年選取", () => {
  assert.deepEqual(staffingYears(contracts,rows,new Date("2026-12-26T00:00:00Z")),["2025","2026","2027"]);
  assert.ok(staffingYears([],[],new Date("2026-12-31T16:30:00Z")).includes("2028"));
  assert.equal(staffingContracts(contracts,"2026").length,4);
  assert.equal(staffingContracts(contracts,"2027").length,2);
  const cross={title:"跨年維護",startDate:"2026-12-01",endDate:"2027-02-01"};
  for (const year of ["2026","2027"]) assert.equal(staffingContracts([cross],year).length,1);
  assert.equal(staffingContracts([cross],"2025").length,0);
});
test("年度、案場和一字搜尋組合，統計編排人次與填寫金額", () => {
  const yearRows=filterStaffing(rows,{year:"2026"});
  assert.equal(yearRows.length,6);
  assert.equal(filterStaffing(rows,{year:"2026",query:"林"}).length,1);
  assert.equal(filterStaffing(rows,{year:"2026",query:"停車"}).length,1);
  assert.equal(filterStaffing(rows,{year:"2026",site:contracts[1].title,query:"陳"}).length,1);
  assert.deepEqual(staffingStats(yearRows),{sites:5,assignments:6,people:6,salary:139000,missingSalary:1});
  assert.equal(staffingStats([...yearRows,yearRows[0]]).people,6);
});
test("新增、修改、刪除不動其他年度或輸入來源；舊資料已變動就拒絕覆寫", () => {
  const original=rows[0], next={...original,salary:36000};
  const before=JSON.stringify(rows), nextYear=JSON.stringify(filterStaffing(rows,{year:"2027"}));
  const edited=changeStaffingRow(rows,next,original);
  assert.equal(edited[0].salary,36000);
  assert.equal(JSON.stringify(filterStaffing(edited,{year:"2027"})),nextYear);
  assert.equal(JSON.stringify(rows),before);
  assert.throws(()=>changeStaffingRow(edited,{...next,salary:37000},original),/其他人更新/);
  assert.throws(()=>changeStaffingRow(rows,{...next,year:"2027"},original),/不可移動/);
  const added=changeStaffingRow(rows,{...next,id:"new"});
  assert.equal(added.length,rows.length+1);
  assert.throws(()=>changeStaffingRow(rows,next),/重複/);
  assert.equal(changeStaffingRow(rows,null,original).length,rows.length-1);
});
test("自行填入案名和姓名，薪資空白與零分別保存；擋負數及非有效金額", () => {
  const draft={year:"2027",siteName:" 自訂案場 ",personName:" 外聘人員 ",salary:"",area:" A區 "};
  assert.equal(cleanStaffingDraft(draft).siteName,"自訂案場");
  assert.equal(cleanStaffingDraft(draft).salary,"");
  assert.equal(cleanStaffingDraft({...draft,salary:"0"}).salary,0);
  assert.equal(cleanStaffingDraft({...draft,salary:"32000.50"}).salary,32000.5);
  for (const salary of ["-1","abc","1e5","Infinity","100000000","5.333"]) assert.throws(()=>cleanStaffingDraft({...draft,salary}),/薪資/);
  assert.throws(()=>cleanStaffingDraft({...draft,personName:" "}),/負責人員/);
  assert.throws(()=>cleanStaffingDraft({...draft,siteName:" "}),/案名/);
});
test("聯絡方式依人員 ID 讀取最新資料，同名及手填姓名不誤連結", () => {
  const record = { ...rows[0], phone: "舊快照不可使用" };
  const employees = [{ id: "e1", name: record.personName, phone: "0900-000-001", email: "lin@example.com" },
    { id: "other", name: record.personName, phone: "不可誤用" }];
  assert.deepEqual(staffingContact(record, employees), { linked:true, phone:"0900-000-001", email:"lin@example.com" });
  const updated = employees.map(e => e.id === "e1" ? { ...e, phone:"0900-000-009", email:"new@example.com" } : e);
  assert.equal(staffingContact(record, updated).phone, "0900-000-009");
  for (const employeeId of ["", "deleted"]) assert.deepEqual(staffingContact({ ...record, employeeId }, employees), { linked:false, phone:"", email:"" });
  assert.deepEqual(staffingContact(record, [{ id:"e1" }]), { linked:true, phone:"", email:"" });
});

test("同一案場使用同底色，其他案場區分，篩選不重新分配顏色", () => {
  const colors = staffingSiteColors(rows);
  assert.equal(colors.size, new Set(rows.map(r => r.siteName)).size);
  assert.equal(new Set([...colors.values()].map(c => c.background)).size, colors.size);
  const subset = filterStaffing(rows, { year:"2026", query:"陳" });
  assert.deepEqual(colors.get(subset[0].siteName), colors.get(rows[0].siteName));
});
