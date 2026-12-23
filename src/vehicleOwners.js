export const VEHICLE_OWNER_COMPANIES = ["綠石環保", "歐克環境", "上藝除蟲", "維娜科技", "其他"];

export function vehicleOwnerOptions(sysUsers = []) {
  return [...new Set([...VEHICLE_OWNER_COMPANIES, ...sysUsers.map(user => (user.name || "").trim()).filter(Boolean)])];
}

export function vehicleOwnerName(vehicle, employees = []) {
  // An explicit empty owner must not bring back the old employee assignment.
  if (Object.prototype.hasOwnProperty.call(vehicle, "registeredOwner")) return vehicle.registeredOwner || "";
  return employees.find(employee => employee.id === vehicle.driverId)?.name || "";
}
