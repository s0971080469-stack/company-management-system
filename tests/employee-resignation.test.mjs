import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { generatePayrollForMonth } from "../src/payrollGeneration.js";
import { personnelForYear, personnelYearOptions, filterPersonnel } from "../src/personnelFilters.js";

const source = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
const view = source.split("export function EmployeesView")[1].split("function EmployeeForm")[0];
const form = source.split("function EmployeeForm")[1].split("const sumAmounts")[0];

test("人員清單在到職日後顯示離職日，沿用民國日期且在職顯示破折號", () => {
  assert.match(view, /"到職日", "離職日", "薪資總額"/);
  assert.match(view, /fmtDate\(e.hireDate\)\}<\/td>\s*<td style=\{td\}>\{e.status === "離職" \? fmtDate\(e.resignationDate\) : "—"\}<\/td>/);
  assert.match(view, /e.status === "離職" \? fmtDate\(e.resignationDate\) : "—"/);
  assert.match(view, /\.\.\.data,/); // save preserves the newly selected field and all existing employee fields
});
test("離職才展開日期欄位，舊資料空值相容且保存完整表單", () => {
  assert.match(form, /f.status === "離職" &&/);
  assert.match(form, /type="date" value=\{f.resignationDate \|\| ""\} onChange=\{set\("resignationDate"\)\}/);
  assert.match(form, /onSave\(f\)/);
});
test("新增離職日不改變薪資規則，不刪除既有月份或替離職員工新增", () => {
  const existing = { id: "old", employeeId: "left", month: "2026-11" };
  const result = generatePayrollForMonth({ payroll: [existing], employees: [
    { id: "left", status: "離職", resignationDate: "2026-10-29" },
    { id: "active", status: "在職" },
  ], month: "2026-11", isAdmin: true, createRow: e => ({ employeeId: e.id, month: "2026-11" }) });
  assert.equal(result.rows[0], existing);
  assert.equal(result.addedCount, 1);
  assert.equal(result.rows[1].employeeId, "active");
});

test("115年已填離職日者保留當年，116年起不再顯示，包括總部、機動及已排次年案場", () => {
  const employees = ["公司總部", "機動組", "", "契約已移除"].map((siteName, index) => ({
    id: `left-${index}`, name: `離職員工${index}`, status: "離職", siteName,
    resignationDate: "2026-12-31", siteAssignments: { "2027": "116年度新案場" },
  }));
  const before = JSON.stringify(employees);
  assert.deepEqual(personnelForYear(employees, [], "2026"), employees);
  assert.deepEqual(personnelForYear(employees, [], "2027"), []);
  assert.deepEqual(personnelForYear(employees, [], "2028"), []);
  assert.equal(JSON.stringify(employees), before);
});

test("116年1月1日離職仍列入116年，直到117年才隱藏；交叉篩選不讓舊離職員工重新出現", () => {
  const employees = [
    { id: "previous", name: "示範甲", company: "綠石環保", status: "離職", siteName: "公司總部", resignationDate: "2026-12-31" },
    { id: "current", name: "示範乙", company: "綠石環保", status: "離職", siteName: "公司總部", resignationDate: "2027-01-01" },
  ];
  const current = personnelForYear(employees, [], "2027");
  assert.deepEqual(current.map(e => e.id), ["current"]);
  assert.deepEqual(filterPersonnel(current, { year: "2027", company: "綠石環保", site: "公司總部", query: "示範" }).map(e => e.id), ["current"]);
  assert.deepEqual(personnelForYear(employees, [], "2028"), []);
});

test("未填或無效離職日不推測年度；恢復在職時不受殘留舊離職日影響", () => {
  const employees = [undefined, "", "invalid", "2026-02-30", "2026-13-01"].map((resignationDate, index) => ({ id: index, status: "離職", siteName: "公司總部", resignationDate }));
  employees.push({ id: "active", status: "在職", siteName: "公司總部", resignationDate: "2026-12-31" });
  assert.deepEqual(personnelForYear(employees, [], "2027"), employees);
});

test("跨年度後即使沒有舊契約仍保留離職年度入口，不刪除員工歷史資料", () => {
  const employees = [{ id: "history", status: "離職", siteName: "公司總部", resignationDate: "2026-12-31" }];
  assert.deepEqual(personnelYearOptions([], "2027", employees), ["2026", "2027", "2028"]);
  assert.deepEqual(personnelForYear(employees, [], "2026"), employees);
  assert.deepEqual(personnelForYear(employees, [], "2027"), []);
});
