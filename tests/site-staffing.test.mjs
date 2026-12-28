import test from "node:test";
import assert from "node:assert/strict";
import { staffingYears, staffingContracts, filterStaffing, staffingStats, staffingContact, selectStaffingPerson, staffingSiteColors, cleanStaffingDraft, changeStaffingRow, planStaffingCopy, applyStaffingCopy } from "../src/siteStaffing.js";
import { staffingContractsFixture as contracts, staffingRowsFixture as rows, staffingEmployeesFixture as staff } from "./fixtures/site-staffing.js";

test("年度依台灣日期，契約只提供所選年度，跨年度契約可在兩年選取", () => {
  assert.deepEqual(staffingYears(contracts,rows,new Date("2026-12-26T00:00:00Z")),["2025","2026","2027","2028"]);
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

test("複製完整的上年度編排，保留現有資料、聯絡連結、薪資與自訂欄位", () => {
  const before = structuredClone(rows);
  const plan = planStaffingCopy(rows, contracts, "2027");
  assert.equal(plan.sourceYear, "2026");
  assert.equal(plan.targetCount, 2);
  assert.equal(plan.drafts.length, 6);
  const next = applyStaffingCopy(rows, contracts, plan, "測試管理員");
  assert.deepEqual(rows, before);
  assert.deepEqual(next.slice(0, rows.length), before);
  assert.equal(new Set(next.map(r => r.id)).size, rows.length + 6);
  const copies = next.slice(rows.length);
  for (const [i, copy] of copies.entries()) {
    const source = rows[i];
    assert.equal(copy.year, "2027");
    assert.equal(copy.copiedFromId, source.id);
    assert.equal(copy.createdBy, "測試管理員");
    assert.equal(copy.updatedAt, copy.createdAt);
    assert.ok(Number.isFinite(Date.parse(copy.createdAt)));
    for (const field of ["siteName","company","employeeId","personName","area","salary","note"])
      assert.equal(copy[field], source[field]);
    assert.equal(copy.contractId, "");
  }
  assert.equal(staffingContact(copies[0], [{ id: "e1", phone: "新電話" }]).phone, "新電話");
  assert.equal(copies.at(-1).salary, "");
});

test("新年度修改後再複製不會重複，補入新編排時不改舊資料，可再複製到下一年", () => {
  const makePlan = data => planStaffingCopy(data, contracts, 2027);
  const initial = applyStaffingCopy(rows, contracts, makePlan(rows), "甲");
  const copy = initial.find(r => r.copiedFromId === "r1");
  const edited = changeStaffingRow(initial, { ...copy, siteName: "新案名", salary: 0 }, copy);
  assert.equal(edited.find(r => r.id === "r1").salary, 32000);
  assert.equal(makePlan(edited).drafts.length, 0);
  assert.equal(applyStaffingCopy(edited, contracts, makePlan(edited), "甲"), edited);
  const added = changeStaffingRow(edited, { ...rows[0], id: "new", area: "新區域" });
  assert.deepEqual(makePlan(added).drafts.map(d => d.copiedFromId), ["new"]);
  const plan = planStaffingCopy(added, contracts, "2028");
  assert.equal(plan.sourceCount, 8);
  assert.equal(plan.drafts.find(d => d.copiedFromId === copy.id).salary, 0);
});

test("相同的手動編排只抵一筆，保留跨年契約，同名人員依 ID 區分", () => {
  const cross = [{ ...contracts[1], endDate: "2027-01-31" }];
  const source = { ...rows[0], salary: 0 };
  const list = [source, { ...source, id: "second" }, { ...source, id: "other", employeeId: "other" },
    { ...source, year: "2027", id: "manual" }];
  const plan = planStaffingCopy(list, cross, "2027");
  assert.deepEqual(plan.drafts.map(r => r.copiedFromId), ["second","other"]);
  assert.ok(plan.drafts.every(r => r.contractId === source.contractId));
  const updated = applyStaffingCopy(list, cross, plan, "乙");
  assert.equal(planStaffingCopy(updated, cross, "2027").drafts.length, 0);
});

test("上年度空白不跨年找資料，確認前資料變動則要求重新確認", () => {
  const empty = planStaffingCopy(rows, contracts, "2026");
  assert.equal(empty.sourceCount, 0);
  assert.equal(applyStaffingCopy(rows, contracts, empty, "甲"), rows);
  const plan = planStaffingCopy(rows, contracts, "2027");
  const changed = changeStaffingRow(rows, { ...rows[0], area:"已更動" }, rows[0]);
  assert.throws(() => applyStaffingCopy(changed, contracts, plan, "甲"), /重新確認/);
  assert.throws(() => applyStaffingCopy(rows.slice(0,-1), contracts, plan, "甲"), /重新確認/);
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
test("選取負責人員依編排年度帶入加減項、保費、勞退及借支後的薪資總額", () => {
  const person = { id: "e1", label: "林怡安" };
  const salary = year => selectStaffingPerson({ year }, person, staff).salary;
  assert.equal(salary("2026"), 32000);
  assert.equal(salary("2027"), 36500);
  assert.equal(salary("2025"), 30000);
});

test("改選同名人員依 ID 更新金額，手填姓名不沿用前一人薪資，也不以姓名猜測", () => {
  const employees = [...staff, { id: "other", name: "林怡安", baseSalary: 0 }];
  const selected = selectStaffingPerson(rows[0], { id: "other", label: "林怡安" }, employees);
  assert.equal(selected.employeeId, "other");
  assert.equal(selected.salary, 0);
  const unlinked = selectStaffingPerson(rows[0], { id: "", label: "陳柏宇" }, employees);
  assert.equal(unlinked.employeeId, "");
  assert.equal(unlinked.salary, "");
  const manual = selectStaffingPerson({ ...unlinked, salary: "8500" }, { id: "", label: "外聘人員" }, employees);
  assert.equal(manual.salary, "8500");
  assert.equal(selectStaffingPerson(manual, { id: "e2", label: "陳柏宇" }, employees).salary, 34000);
});

test("編排手動調整後獨立儲存，原人員、同人其他編排與跨年度複製均不會重新計算", () => {
  const before = JSON.stringify(staff);
  const draft = selectStaffingPerson({ year: "2026", siteName: "第二案場" }, { id: "e1", label: "林怡安" }, staff);
  const record = cleanStaffingDraft({ ...draft, id: "new", salary: "8500.50" });
  const saved = changeStaffingRow(rows, record);
  assert.equal(saved.at(-1).salary, 8500.5);
  assert.equal(saved[0].salary, 32000);
  assert.equal(JSON.stringify(staff), before);
  assert.equal(selectStaffingPerson(draft, { id: "e1", label: "林怡安" }, staff).salary, 32000);
  assert.equal(planStaffingCopy(saved, contracts, "2027").drafts.find(d => d.copiedFromId === "new").salary, 8500.5);
  assert.ok(!("salaryByYear" in record) && !("baseSalary" in record));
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
