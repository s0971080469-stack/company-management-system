import ExcelJS from "exceljs";
import { staffingContact, staffingSiteColors, staffingStats } from "./siteStaffing.js";

const FONT = "Microsoft JhengHei";
const HEADERS = ["年度", "案名", "負責人員", "負責區域", "聯絡電話", "Email", "薪資（NT$）", "備註"];
const WIDTHS = [11, 38, 13, 24, 18, 28, 16, 32];
const HEADER_ROW = 5;

function fillHex(hsl) {
  const [h, s, l] = hsl.match(/[\d.]+/g).map(Number);
  const a = s / 100 * Math.min(l / 100, 1 - l / 100);
  const channel = n => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0");
  };
  return `FF${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}

// Count wide CJK characters conservatively to give wrapped text sufficient height.
function wrappedLines(value, width) {
  return String(value ?? "").split(/\r\n|\r|\n/).reduce((lines, part) => {
    const units = [...part].reduce((sum, ch) => sum + (ch.codePointAt(0) > 255 ? 2 : 1), 0);
    return lines + Math.max(1, Math.ceil(units / (width - 3)));
  }, 0);
}

export function createStaffingWorkbook(rows, employees, { year, allRows = rows } = {}) {
  if (!/^\d{4}$/.test(String(year)) || rows.some(r => String(r.year) !== String(year))) {
    throw new Error("匯出資料必須屬於同一年度。");
  }
  if (!rows.length) throw new Error("目前沒有可匯出的編排。");
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "公司管理系統";
  workbook.calcProperties.fullCalcOnLoad = true;
  const rocYear = Number(year) - 1911;
  const sheet = workbook.addWorksheet(`${rocYear}年度編排`, {
    properties: { defaultRowHeight: 14 },
    views: [{ state: "frozen", xSplit: 3, ySplit: HEADER_ROW, topLeftCell: "D6", activeCell: "D6", showGridLines: false, zoomScale: 100 }],
    pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0,
      margins: { left: 0.25, right: 0.25, top: 0.25, bottom: 0.25, header: 0.1, footer: 0.1 },
      printTitlesRow: "1:5" },
  });
  sheet.getColumn(1).width = 2;
  WIDTHS.forEach((width, i) => { sheet.getColumn(i + 2).width = width; });
  const data = rows.map(r => {
    const { phone, email } = staffingContact(r, employees);
    return [`${rocYear}年度`, r.siteName, r.personName, r.area || "", String(phone), String(email),
      r.salary === "" || r.salary == null ? null : Number(r.salary), r.note || ""];
  });
  sheet.addTable({ name: "StaffingTable", ref: "B5", headerRow: true, totalsRow: false,
    style: { theme: null, showRowStripes: false, showColumnStripes: false },
    columns: HEADERS.map(name => ({ name, filterButton: true })), rows: data });
  const lastData = HEADER_ROW + rows.length, totalRow = lastData + 1;
  for (let n = 2; n <= totalRow; n++) {
    for (let c = 2; c <= 9; c++) {
      const cell = sheet.getCell(n, c);
      cell.font = { name: FONT, size: 10, color: { argb: "FF21384B" } };
      cell.alignment = { vertical: "middle", horizontal: "left", wrapText: true };
    }
  }
  sheet.getCell("B2").value = `${rocYear}年度場域人員編排表`;
  sheet.getCell("B2").font = { name: FONT, size: 14, bold: true, color: { argb: "FF21384B" } };
  sheet.getCell("B2").alignment = { vertical: "middle", wrapText: false };
  sheet.getRow(2).height = 24;
  for (let c = 2; c <= 9; c++) sheet.getCell(2, c).border = { bottom: { style: "thin", color: { argb: "FFBCCDD9" } } };
  sheet.getCell("B3").value = sheet.name;
  sheet.getCell("B3").alignment = { vertical: "middle", wrapText: false };
  sheet.getCell("E3").value = `共 ${rows.length} 筆編排`;
  sheet.getCell("H3").value = "金額單位 NT$";
  for (let c = 2; c <= 9; c++) {
    const cell = sheet.getCell(HEADER_ROW, c);
    cell.font = { name: FONT, size: 10, bold: true, color: { argb: "FF21384B" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDFEAF1" } };
    cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    cell.border = { bottom: { style: "thin", color: { argb: "FFBCCDD9" } } };
  }
  sheet.getRow(HEADER_ROW).height = 20;
  const colors = staffingSiteColors([...allRows, ...rows]);
  rows.forEach((record, i) => {
    const row = sheet.getRow(HEADER_ROW + i + 1);
    const tint = colors.get(record.siteName.trim());
    row.height = Math.max(...data[i].map((value, col) => wrappedLines(value, WIDTHS[col]))) * 15;
    for (let c = 2; c <= 9; c++) {
      const cell = row.getCell(c);
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fillHex(tint.background) } };
      cell.border = { bottom: { style: "hair", color: { argb: "FFD5E0E7" } } };
      cell.numFmt = c === 8 ? (Number.isInteger(data[i][6]) ? "#,##0" : "#,##0.00") : "@";
      if (c === 8) cell.alignment = { vertical: "middle", horizontal: "right", wrapText: false };
    }
  });
  const stats = staffingStats(rows);
  sheet.getCell(totalRow, 3).value = "匯出薪資合計";
  sheet.getCell(totalRow, 8).value = { formula: `SUM(H6:H${lastData})`, result: stats.salary };
  sheet.getCell(totalRow, 8).numFmt = rows.some(r => r.salary !== "" && r.salary != null && !Number.isInteger(Number(r.salary))) ? "#,##0.00" : "#,##0";
  sheet.getCell(totalRow, 8).alignment = { horizontal: "right", vertical: "middle" };
  if (stats.missingSalary) sheet.getCell(totalRow, 9).value = `${stats.missingSalary} 筆薪資尚未填寫`;
  sheet.getRow(totalRow).height = 20;
  for (let c = 2; c <= 9; c++) {
    const cell = sheet.getCell(totalRow, c);
    cell.font = { name: FONT, size: 10, bold: true, color: { argb: "FF21384B" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE8EFF4" } };
    cell.border = { top: { style: "thin", color: { argb: "FF93AAB9" } } };
  }
  sheet.pageSetup.printArea = `B2:I${totalRow}`;
  return workbook;
}

export async function staffingXlsx(rows, employees, options) {
  return createStaffingWorkbook(rows, employees, options).xlsx.writeBuffer();
}
