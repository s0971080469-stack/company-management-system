import { employeeSiteForYear, hasEmployeeSiteYear } from "./employeeSites.js";

function personnelResignationYear(employee) {
  const date = employee.resignationDate;
  if (employee.status !== "離職" || typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date ? date.slice(0, 4) : "";
}

// Match Contract Management's calendar-year overlap rule; missing bounds remain open.
export function personnelSitesForYear(contracts, year) {
  const yearStart = `${year}-01-01`, yearEnd = `${year}-12-31`;
  return [...new Set(contracts
    .filter(contract => (contract.startDate || yearStart) <= yearEnd && (contract.endDate || yearEnd) >= yearStart)
    .map(contract => contract.title).filter(title => title && !["公司總部", "機動組"].includes(title)))];
}

export function personnelYearOptions(contracts, currentYear, employees = [], defaultYear = currentYear) {
  // Keep the actual year and always offer one year beyond the initial selection.
  const lastYear = Number(defaultYear) + 1;
  const years = new Set([Number(currentYear), Number(defaultYear), lastYear]);
  for (const employee of employees) {
    for (const year of [...Object.keys(employee.siteAssignments || {}), ...Object.keys(employee.salaryByYear || {}), personnelResignationYear(employee)]) {
      if (/^\d{4}$/.test(year) && Number(year) >= 1912 && Number(year) <= lastYear) years.add(Number(year));
    }
  }
  for (const contract of contracts) {
    const start = Number((contract.startDate || contract.endDate || String(currentYear)).slice(0, 4));
    const end = Number((contract.endDate || String(currentYear)).slice(0, 4));
    for (let year = Math.max(1912, start); year <= Math.min(lastYear, end); year++) years.add(year);
  }
  return [...years].sort((a, b) => a - b).map(String);
}

export function personnelYearGroups(contracts, year) {
  return [
    { label: "一般案場", options: ["公司總部", "機動組"] },
    { label: `${Number(year) - 1911} 年度契約`, options: personnelSitesForYear(contracts, year) },
  ];
}

export function personnelForYear(employees, contracts, year) {
  const sites = new Set(personnelYearGroups(contracts, year).flatMap(group => group.options));
  const knownSites = new Set(contracts.map(contract => contract.title).filter(Boolean));
  // Unassigned or unmatched names stay accessible so the user can correct their assignment.
  return employees.filter(employee => {
    const resignationYear = personnelResignationYear(employee);
    // Keep the resignation year's history, even when a future site was already assigned.
    if (resignationYear && Number(resignationYear) < Number(year)) return false;
    const site = employeeSiteForYear(employee, year);
    return hasEmployeeSiteYear(employee, year) || !site || !knownSites.has(site) || sites.has(site);
  });
}

// A contract spanning both years is selectable in both groups, with the same stored name.
export function personnelSiteFilterGroups(contracts, year) {
  return [
    { label: "一般案場", options: ["公司總部", "機動組"] },
    ...[Number(year), Number(year) + 1].map((calendarYear, index) => {
      return {
        label: `${calendarYear - 1911} 年度（${index === 0 ? "當年度" : "下一年度"}）`,
        options: personnelSitesForYear(contracts, calendarYear),
      };
    }),
  ];
}

export function personnelSiteFilterOptions(contracts, year) {
  return [...new Set(personnelSiteFilterGroups(contracts, year).flatMap(group => group.options))];
}

const taipeiYear = new Intl.DateTimeFormat("en", { timeZone: "Asia/Taipei", year: "numeric" });
const taipeiMonth = new Intl.DateTimeFormat("en", { timeZone: "Asia/Taipei", month: "numeric" });
export const personnelFilterYear = (now = new Date()) => taipeiYear.format(now);

// The planning year advances on December 1. The calendar label still follows January 1.
export function personnelDefaultYear(now = new Date()) {
  const year = personnelFilterYear(now);
  return taipeiMonth.format(now) === "12" ? String(Number(year) + 1) : year;
}

// Combine all selected filters; selecting a company must not skip the site filter.
export function filterPersonnel(employees, { query = "", company = "全部", site = "全部", knownCompanies = [], year } = {}) {
  return employees.filter(employee => {
    const text = `${employee.name || ""}${employee.dept || ""}${employee.title || ""}`.toLowerCase();
    if (!text.includes(query.toLowerCase())) return false;
    if (company !== "全部") {
      if (company === "其他") {
        if (!employee.company || knownCompanies.includes(employee.company)) return false;
      } else if (employee.company !== company) return false;
    }
    return site === "全部" || employeeSiteForYear(employee, year) === site;
  });
}
