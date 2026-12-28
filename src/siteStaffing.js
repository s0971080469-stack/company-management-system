import { personnelDefaultYear, personnelFilterYear, personnelYearOptions } from "./personnelFilters.js";
import { employeeSalaryForYear } from "./employeeSalary.js";
import { payrollNetAmount } from "./payrollApproval.js";

export function staffingYears(contracts, rows, now = new Date()) {
  const years = personnelYearOptions(contracts, personnelFilterYear(now), [], personnelDefaultYear(now));
  return [...new Set([...years, ...rows.map(r => String(r.year))])]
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

// Snapshot the displayed total only on selection. Opening an existing assignment
// must never replace a saved amount with today's employee settings.
export function selectStaffingPerson(draft, { id, label }, employees) {
  const employee = id && employees.find(e => e.id === id);
  if (!employee) {
    // Clear the former person's amount when switching to a typed name.
    return { ...draft, employeeId: "", personName: label, salary: draft.employeeId ? "" : draft.salary };
  }
  const total = payrollNetAmount(employeeSalaryForYear(employee, draft.year));
  return { ...draft, employeeId: employee.id, personName: employee.name,
    salary: Number.isFinite(total) ? Math.round(total) : "" };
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

// Count identical manual entries individually. Two shifts from the same year
// may legitimately have the same details and must not collapse into one.
function assignmentKey(row) {
  return JSON.stringify([row.siteName, row.company || "", row.employeeId || "", row.personName,
    row.area || "", String(row.salary ?? ""), row.note || ""]);
}

export function planStaffingCopy(rows, contracts, targetYear) {
  const year = String(targetYear);
  if (!/^\d{4}$/.test(year) || Number(year) < 1912) throw new Error("請選擇有效年度。");
  const sourceYear = String(Number(year) - 1);
  const source = filterStaffing(rows, { year: sourceYear });
  const target = filterStaffing(rows, { year });
  const activeContracts = new Set(staffingContracts(contracts, year).map(c => c.id));
  const copied = new Set();
  const manual = new Map();
  for (const row of target) {
    if (row.copiedFromId) copied.add(row.copiedFromId);
    else {
      const key = assignmentKey(row);
      manual.set(key, (manual.get(key) || 0) + 1);
    }
  }
  const drafts = [];
  for (const row of source) {
    if (copied.has(row.id)) continue;
    const key = assignmentKey(row);
    if (manual.get(key)) {
      manual.set(key, manual.get(key) - 1);
      continue;
    }
    // Keep the original name. Only a contract covering both years can stay linked.
    drafts.push({
      year, copiedFromId: row.id, siteName: row.siteName, company: row.company || "",
      contractId: activeContracts.has(row.contractId) ? row.contractId : "",
      personName: row.personName, employeeId: row.employeeId || "",
      area: row.area || "", salary: row.salary ?? "", note: row.note || "",
    });
  }
  return { year, sourceYear, sourceCount: source.length, targetCount: target.length, drafts };
}

export function applyStaffingCopy(rows, contracts, plan, actor) {
  const latest = planStaffingCopy(rows, contracts, plan.year);
  if (JSON.stringify(latest) !== JSON.stringify(plan))
    throw new Error("編排或契約資料已更新，請關閉視窗後重新確認。");
  if (!latest.drafts.length) return rows;
  const stamp = new Date().toISOString();
  return [...rows, ...latest.drafts.map(draft => ({
    ...draft, id: crypto.randomUUID(),
    createdAt: stamp, createdBy: actor, updatedAt: stamp, updatedBy: actor,
  }))];
}
