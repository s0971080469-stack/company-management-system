import { personnelSiteFilterGroups } from "./personnelFilters.js";
import { payrollSiteOf } from "./payrollApproval.js";
import { employeeSiteForYear } from "./employeeSites.js";

export const payrollBossOfSite = (site, contracts) => contracts.find(contract => contract.title === site)?.owner === "夏壽松" ? "夏壽松" : "夏碩亞";

// Options do not depend on whether payroll has already been generated for this month.
// Keep historical row sites reachable, without changing employee assignments or payroll.
export function payrollFilterSites({ contracts, employees, rows, month, boss = "全部" }) {
  const validMonth = /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
  const annual = validMonth ? personnelSiteFilterGroups(contracts, month.slice(0, 4))[1].options : [];
  const names = ["公司總部", "機動組", ...annual,
    ...employees.filter(employee => employee.status === "在職").map(employee => employeeSiteForYear(employee, month.slice(0, 4))),
    ...rows.filter(row => row.month === month).map(row => payrollSiteOf(row, employees))];
  return ["全部", ...new Set(names.filter(name => name && (boss === "全部" || payrollBossOfSite(name, contracts) === boss)))];
}

export const validPayrollSite = (site, sites) => sites.includes(site) ? site : "全部";
