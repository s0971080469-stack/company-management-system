// Keep the existing insuranceExpiry key so previously saved dates remain intact.
export const VEHICLE_DEADLINES = [
  { key: "insuranceExpiry", label: "強制險", kind: "insurance", notifiedKey: "insuranceOverdueNotifiedFor" },
  { key: "voluntaryInsuranceExpiry", label: "任意險", kind: "voluntaryInsurance", notifiedKey: "voluntaryInsuranceOverdueNotifiedFor" },
  { key: "inspectionExpiry", label: "驗車", kind: "inspection", notifiedKey: "inspectionOverdueNotifiedFor" },
];

export const vehicleHasDeadline = (vehicle, matches) => VEHICLE_DEADLINES.some(({ key }) => Boolean(vehicle[key]) && matches(vehicle[key]));

export const vehicleDeadlineEntries = (vehicle) => VEHICLE_DEADLINES.map(({ key, label }) => [label, vehicle[key]]);
