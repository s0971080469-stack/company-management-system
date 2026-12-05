// Match Contract Management's calendar-year overlap rule; missing bounds remain open.
// A contract spanning both years is selectable in both groups, with the same stored name.
export function personnelSiteFilterGroups(contracts, year) {
  return [
    { label: "一般案場", options: ["公司總部", "機動組"] },
    ...[Number(year), Number(year) + 1].map((calendarYear, index) => {
      const yearStart = `${calendarYear}-01-01`, yearEnd = `${calendarYear}-12-31`;
      return {
        label: `${calendarYear - 1911} 年度（${index === 0 ? "當年度" : "下一年度"}）`,
        options: [...new Set(contracts
          .filter(contract => (contract.startDate || yearStart) <= yearEnd && (contract.endDate || yearEnd) >= yearStart)
          .map(contract => contract.title).filter(title => title && !["公司總部", "機動組"].includes(title)))],
      };
    }),
  ];
}

export function personnelSiteFilterOptions(contracts, year) {
  return [...new Set(personnelSiteFilterGroups(contracts, year).flatMap(group => group.options))];
}

export const personnelFilterYear = (now = new Date()) => new Intl.DateTimeFormat("en", {
  timeZone: "Asia/Taipei", year: "numeric",
}).format(now);

// Combine all selected filters; selecting a company must not skip the site filter.
export function filterPersonnel(employees, { query = "", company = "全部", site = "全部", knownCompanies = [] } = {}) {
  return employees.filter(employee => {
    const text = `${employee.name || ""}${employee.dept || ""}${employee.title || ""}`.toLowerCase();
    if (!text.includes(query.toLowerCase())) return false;
    if (company !== "全部") {
      if (company === "其他") {
        if (!employee.company || knownCompanies.includes(employee.company)) return false;
      } else if (employee.company !== company) return false;
    }
    return site === "全部" || (employee.siteName || "") === site;
  });
}
