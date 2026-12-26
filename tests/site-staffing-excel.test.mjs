import test from "node:test";
import assert from "node:assert/strict";
import ExcelJS from "exceljs";
import { createStaffingWorkbook, staffingXlsx } from "../src/siteStaffingExcel.js";
import { staffingRowsFixture as rows, staffingEmployeesFixture as employees } from "./fixtures/site-staffing.js";

async function reopen(records, people = employees, year = "2026") {
  const bytes = await staffingXlsx(records, people, { year, allRows: rows });
  const saved = new ExcelJS.Workbook();
  await saved.xlsx.load(bytes);
  return saved.worksheets[0];
}

test("XLSX 保留格式、中文、案場底色、表格篩選、固定列及薪資合計", async () => {
  const selected = rows.filter(r => r.year === "2026");
  const sheet = await reopen(selected);
  assert.equal(sheet.name, "115年度編排");
  assert.equal(sheet.getCell("C6").value, selected[0].siteName);
  assert.equal(sheet.getCell("H6").value, 32000);
  assert.equal(sheet.getCell("H6").numFmt, "#,##0");
  assert.equal(sheet.getCell("H11").value, null);
  assert.equal(sheet.getCell("H12").formula, "SUM(H6:H11)");
  assert.equal(sheet.getCell("H12").result, 139000);
  assert.equal(sheet.getCell("C6").alignment.wrapText, true);
  assert.ok(sheet.getColumn("C").width >= 38);
  assert.ok(sheet.getRow(6).height >= 14);
  assert.equal(sheet.getCell("C6").fill.fgColor.argb, sheet.getCell("C7").fill.fgColor.argb);
  assert.notEqual(sheet.getCell("C6").fill.fgColor.argb, sheet.getCell("C8").fill.fgColor.argb);
  assert.ok(sheet.getTable("StaffingTable"));
  assert.equal(sheet.views[0].ySplit, 5);
  assert.equal(sheet.views[0].xSplit, 3);
  assert.equal(sheet.pageSetup.orientation, "landscape");
  assert.equal(sheet.pageSetup.fitToWidth, 1);
});

test("後補聯絡方式立即帶入匯出，電話前置零與公式樣式文字保留為文字", async () => {
  const record = { ...rows[0], siteName: "=SUM(1,2)", note: "+CMD", salary: 0 };
  const empty = await reopen([record], [{ id:"e1" }]);
  assert.equal(empty.getCell("F6").text, "");
  const sheet = await reopen([record], [{ id:"e1", phone:"0900000009", email:"new@example.com" }]);
  assert.equal(sheet.getCell("F6").value, "0900000009");
  assert.equal(sheet.getCell("F6").numFmt, "@");
  assert.equal(sheet.getCell("G6").value, "new@example.com");
  assert.equal(sheet.getCell("C6").value, "=SUM(1,2)");
  assert.equal(sheet.getCell("C6").type, ExcelJS.ValueType.String);
  assert.equal(sheet.getCell("I6").value, "+CMD");
  assert.equal(sheet.getCell("H6").value, 0);
});

test("只匯出選取年度／篩選資料，小數保留，長文字和換行獲得足夠列高", async () => {
  const record = { ...rows[7], note:"第一行\n第二行\n第三行", salary:33000.25 };
  const sheet = await reopen([record], employees, "2027");
  assert.equal(sheet.name, "116年度編排");
  assert.equal(sheet.getCell("D6").value, record.personName);
  assert.equal(sheet.getCell("H6").value, 33000.25);
  assert.equal(sheet.getCell("H6").numFmt, "#,##0.00");
  assert.equal(sheet.getCell("H7").result, 33000.25);
  assert.ok(sheet.getRow(6).height >= 45);
  assert.throws(() => createStaffingWorkbook(rows, employees, { year:"2027" }), /同一年度/);
});
