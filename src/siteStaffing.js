import { personnelFilterYear, personnelYearOptions } from "./personnelFilters.js";

export function staffingYears(contracts, rows, now = new Date()) {
  const current = personnelFilterYear(now);
  return [...new Set([...personnelYearOptions(contracts, current), ...rows.map(r => String(r.year))])]
    .filter(y => /^\d{4}$/.test(y) && Number(y) >= 1912 && Number(y) <= 9999)
    .sort((a, b) => Number(a) - Number(b));
}

export function staffingContracts(contracts, year) {
  return contracts.filter(c => c.title?.trim()
    && (c.startDate || `${year}-01-01`) <= `${year}-12-31`
    && (c.endDate || `${year}-12-31`) >= `${year}-01-01`);
}

export function filterStaffing(rows, { year, site = "", query = "" }) {
  const term = query.trim().toLocaleLowerCase();
  return rows.filter(r => String(r.year) === String(year) && (!site || r.siteName === site)
    && [r.siteName, r.personName, r.area, r.note, r.company].join(" ").toLocaleLowerCase().includes(term));
}

export function staffingStats(rows) {
  return {
    sites: new Set(rows.map(r => r.siteName).filter(Boolean)).size,
    assignments: rows.length,
    people: new Set(rows.map(r => r.employeeId || r.personName.trim()).filter(Boolean)).size,
    salary: rows.reduce((sum, r) => sum + (Number(r.salary) || 0), 0),
    missingSalary: rows.filter(r => r.salary === "" || r.salary == null).length,
  };
}

// Resolve by employee ID so duplicate names never expose another person's details.
// Read the current employee record instead of storing a stale contact snapshot.
export function staffingContact(row, employees = []) {
  const employee = row.employeeId && employees.find(e => e.id === row.employeeId);
  return { linked: Boolean(employee), phone: employee?.phone || "", email: employee?.email || "" };
}

export function staffingSiteColors(rows) {
  const hues = [207, 162, 32, 273, 343, 67, 186, 15];
  return new Map([...new Set(rows.map(r => r.siteName.trim()))].map((site, index) => {
    const hue = hues[index] ?? (index * 137.508) % 360;
    return [site, { background: `hsl(${hue} 50% 94%)`, hover: `hsl(${hue} 50% 91%)`, accent: `hsl(${hue} 35% 62%)` }];
  }));
}

export function cleanStaffingDraft(draft) {
  const year = String(draft.year);
  if (!/^\d{4}$/.test(year) || Number(year) < 1912) throw new Error("請選擇有效年度。");
  const siteName = (draft.siteName || "").trim(), personName = (draft.personName || "").trim();
  if (!siteName) throw new Error("請選擇或輸入案名。");
  if (!personName) throw new Error("請選擇或輸入負責人員。");
  const raw = draft.salary == null ? "" : String(draft.salary).trim();
  const salary = raw === "" ? "" : Number(raw);
  if (raw !== "" && (!/^\d+(\.\d{1,2})?$/.test(raw) || !Number.isFinite(salary) || salary > 99999999))
    throw new Error("薪資請填入 0～99,999,999 的數字，最多兩位小數。");
  return { ...draft, year, siteName, personName, area: (draft.area || "").trim(), note: (draft.note || "").trim(), salary };
}

// Refuse a stale edit/delete instead of restoring a record someone else changed.
export function changeStaffingRow(rows, next, original = null) {
  if (original) {
    const current = rows.find(r => r.id === original.id);
    if (!current || JSON.stringify(current) !== JSON.stringify(original))
      throw new Error("這筆編排已被其他人更新，請關閉編輯後重新開啟。");
    if (!next) return rows.filter(r => r.id !== original.id);
    if (String(next.year) !== String(original.year)) throw new Error("請在對應年度另建編排，不可移動既有年度紀錄。");
    return rows.map(r => r.id === original.id ? { ...next, id: original.id } : r);
  }
  if (!next?.id || rows.some(r => r.id === next.id)) throw new Error("編排編號重複，請重新新增。");
  return [...rows, next];
}
