// Annual salary defaults use Gregorian keys. Original top-level amounts remain
// the fixed fallback for years not configured yet; editing a year never rewrites it.
export const hasEmployeeSalaryYear = (employee, year) => Boolean(employee?.salaryByYear && Object.prototype.hasOwnProperty.call(employee.salaryByYear, String(year)));

export function employeeSalaryForYear(employee = {}, year) {
  const source = hasEmployeeSalaryYear(employee, year) ? employee.salaryByYear[String(year)] : employee;
  const items = value => Array.isArray(value) ? value.map(item => ({ ...item })) : value ?? [];
  return {
    baseSalary: source.baseSalary ?? "",
    additions: items(source.additions),
    deductions: items(source.deductions),
    laborInsurance: source.laborInsurance ?? 0,
    healthInsurance: source.healthInsurance ?? 0,
    pensionSelf: source.pensionSelf ?? 0,
    advances: source.advances == null && source.advance != null
      ? [{ amount: source.advance, date: source.advanceDate || "" }]
      : items(source.advances),
  };
}

export function withEmployeeSalaryYear(employee, year, changes) {
  if (!/^\d{4}$/.test(String(year))) throw new Error("請選擇有效的薪資年度。");
  const salary = employeeSalaryForYear({ ...employeeSalaryForYear(employee, year), ...changes });
  return { ...employee, salaryByYear: { ...employee.salaryByYear, [String(year)]: salary } };
}
