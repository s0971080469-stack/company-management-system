import test from "node:test";
import assert from "node:assert/strict";
import { employeeSalaryForYear, withEmployeeSalaryYear } from "../src/employeeSalary.js";
import { createEmployeePayroll, assertSalaryMatches, generatePayrollForMonth } from "../src/payrollGeneration.js";
import { payrollNetAmount } from "../src/payrollApproval.js";
import { personnelYearOptions } from "../src/personnelFilters.js";

const employee = { id: "e1", name: "年度薪資測試", status: "在職", siteName: "公司總部", company: "綠石環保",
  baseSalary: "32000", additions: [{ id: "bonus", name: "獎金", amount: "3000" }],
  deductions: [{ id: "deduct", name: "扣款", amount: "500" }], laborInsurance: "800", healthInsurance: "500", pensionSelf: "300",
  advances: [{ id: "advance", amount: "1000", date: "2026-12-01" }], insuranceGrade: "45800" };
const nextSalary = { baseSalary: "40000", additions: [{ name: "津貼", amount: "4000" }], deductions: [{ name: "請假", amount: "200" }],
  laborInsurance: "900", healthInsurance: "600", pensionSelf: "400", advances: [{ amount: "2000", date: "2027-01-05" }] };
let sequence = 0;
const makeId = () => `row-${++sequence}`;
const reload = value => JSON.parse(JSON.stringify(value));

for (const [firstYear, otherYear] of [["2026", "2027"], ["2027", "2026"]]) {
  test(`先修改${firstYear}薪資及全部加減項，${otherYear}保留原值；儲存重讀後雙向獨立`, () => {
    const before = JSON.stringify(employee);
    const originalSalary = employeeSalaryForYear(employee, otherYear);
    let updated = reload(withEmployeeSalaryYear(employee, firstYear, nextSalary));
    assert.deepEqual(employeeSalaryForYear(updated, firstYear), nextSalary);
    assert.deepEqual(employeeSalaryForYear(updated, otherYear), originalSalary);
    assert.equal(payrollNetAmount(employeeSalaryForYear(updated, firstYear)), 39900);
    assert.equal(payrollNetAmount(employeeSalaryForYear(updated, otherYear)), 31900);
    updated = reload(withEmployeeSalaryYear(updated, otherYear, { baseSalary: "35000" }));
    assert.equal(employeeSalaryForYear(updated, otherYear).baseSalary, "35000");
    assert.deepEqual(employeeSalaryForYear(updated, firstYear), nextSalary);
    assert.deepEqual(employeeSalaryForYear(updated, "2028"), originalSalary);
    assert.equal(JSON.stringify(employee), before);
    assert.equal(updated.baseSalary, employee.baseSalary);
    assert.equal(updated.company, employee.company);
    assert.equal(updated.insuranceGrade, employee.insuranceGrade);
  });
}

test("清空金額、零值、移除加減項及借支不回填另一年度或原本數字", () => {
  const empty = { baseSalary: "", additions: [], deductions: [], laborInsurance: 0, healthInsurance: "", pensionSelf: 0, advances: [] };
  const updated = reload(withEmployeeSalaryYear(employee, "2027", empty));
  assert.deepEqual(employeeSalaryForYear(updated, "2027"), empty);
  assert.equal(payrollNetAmount(employeeSalaryForYear(updated, "2027")), 0);
  assert.equal(payrollNetAmount(employeeSalaryForYear(updated, "2026")), 31900);
  const row = createEmployeePayroll(updated, "2027-01", makeId);
  assert.equal(row.baseSalary, 0);
  assert.deepEqual(row.advances, []);
  assertSalaryMatches(updated, row);
});

test("年度項目、原有項目與傳入變更不共用可變物件", () => {
  const changes = reload(nextSalary);
  const updated = withEmployeeSalaryYear(employee, "2027", changes);
  changes.additions[0].amount = 999;
  const draft = employeeSalaryForYear(updated, "2027");
  draft.additions[0].amount = 123;
  draft.advances[0].date = "2027-02-01";
  assert.deepEqual(employeeSalaryForYear(updated, "2027"), nextSalary);
  assert.equal(employee.additions[0].amount, "3000");
  assert.equal(employee.advances[0].date, "2026-12-01");
});

test("舊借支與缺省資料可沿用，保存當年後不影響另年且錯誤金額仍阻擋產生", () => {
  const legacy = { baseSalary: 30000, advance: "500", advanceDate: "2026-10-01" };
  const updated = withEmployeeSalaryYear(legacy, "2027", { advances: [] });
  assert.deepEqual(employeeSalaryForYear(updated, "2026").advances, [{ amount: "500", date: "2026-10-01" }]);
  assert.deepEqual(employeeSalaryForYear(updated, "2027").advances, []);
  assert.equal(payrollNetAmount(employeeSalaryForYear({}, "2027")), 0);
  assert.throws(() => withEmployeeSalaryYear(employee, "116", {}), /年度/);
  const bad = withEmployeeSalaryYear(employee, "2027", { baseSalary: "bad" });
  assert.throws(() => createEmployeePayroll(bad, "2027-01", makeId), /無效數字/);
  assert.doesNotThrow(() => createEmployeePayroll(bad, "2026-12", makeId));
});

test("新增薪資依月份讀取對應年度並驗算，既有薪資及批准資料不被回改", () => {
  const old = { ...createEmployeePayroll(employee, "2026-12", makeId), status: "已發放", releaseApproval: { at: "2026-12-31" } };
  const oldBefore = JSON.stringify(old);
  const updated = withEmployeeSalaryYear(employee, "2027", nextSalary);
  const thisYear = createEmployeePayroll(updated, "2026-11", makeId);
  const next = generatePayrollForMonth({ payroll: [old], employees: [updated], month: "2027-01", isAdmin: true,
    createRow: (e, month) => createEmployeePayroll(e, month, makeId) });
  assert.equal(payrollNetAmount(thisYear), 31900);
  assert.equal(payrollNetAmount(next.rows[1]), 39900);
  assertSalaryMatches(updated, thisYear);
  assertSalaryMatches(updated, next.rows[1]);
  assert.throws(() => assertSalaryMatches(updated, { ...thisYear, month: "2027-01" }), /不一致/);
  assert.equal(next.rows[0], old);
  assert.equal(JSON.stringify(old), oldBefore);
  assert.equal(generatePayrollForMonth({ payroll: next.rows, employees: [withEmployeeSalaryYear(updated, "2027", { baseSalary: 50000 })],
    month: "2027-01", isAdmin: true, createRow: () => { throw new Error("不得覆蓋"); } }).addedCount, 0);
});

test("即使沒有舊契約仍保留已有薪資設定的年度入口", () => {
  const updated = withEmployeeSalaryYear(employee, "2025", { baseSalary: 28000 });
  assert.deepEqual(personnelYearOptions([], "2026", [updated]), ["2025", "2026", "2027"]);
});
