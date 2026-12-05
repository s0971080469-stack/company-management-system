// Store Gregorian year keys; UI labels use ROC years. Keep siteName as the
// untouched legacy fallback so adding a future assignment never rewrites history.
export const hasEmployeeSiteYear = (employee, year) => Boolean(employee?.siteAssignments && Object.prototype.hasOwnProperty.call(employee.siteAssignments, String(year)));

export function employeeSiteForYear(employee, year) {
  if (hasEmployeeSiteYear(employee, year)) return employee.siteAssignments[String(year)] || "";
  return employee?.siteName || "";
}

export function withEmployeeSiteYear(employee, year, site) {
  if (!/^\d{4}$/.test(String(year))) throw new Error("請選擇有效的案場年度。");
  return { ...employee, siteAssignments: { ...employee.siteAssignments, [String(year)]: site || "" } };
}
