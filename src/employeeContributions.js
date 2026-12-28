// Calendar years, matching salaryByYear. Publish a year only after checking the
// agency tables; never carry an old rate or minimum forward to an unknown year.
const schedules = {
  2025: {
    minimum: 28590, steps: [28800, 30300], laborPerThousand: 23,
    labor: 24806, ordinary: 24812, pension: 24831, health: "cp-17545-f87bd-2576-1",
  },
  2026: {
    minimum: 29500, steps: [29500, 30300], laborPerThousand: 23,
    labor: 25696, ordinary: 25693, pension: 25709, health: "cp-19418-9eefb-2576-1",
  },
  2027: {
    minimum: 30900, steps: [29500, 30900], laborPerThousand: 24,
    labor: 26671, ordinary: 26668, pension: 26719, health: "cp-20789-fd959-2576-1", healthDraft: true,
  },
};

export const contributionYears = Object.keys(schedules);
const archives = {
  labor: "https://www.bli.gov.tw/0102606.html",
  health: "https://www.nhi.gov.tw/ch/lp-2576-1.html",
  pension: "https://www.bli.gov.tw/0101077.html",
};

const aboveLaborCap = [
  48200, 50600, 53000, 55400, 57800, 60800, 63800, 66800, 69800, 72800, 76500,
  80200, 83900, 87600, 92100, 96600, 101100, 105600, 110100, 115500, 120900,
  126300, 131700, 137100, 142500, 147900, 150000,
];

function grades(kind, schedule, partTime) {
  const labor = [
    11100, 12540, 13500, 15840, 16500, 17280, 17880, 19047, 20008, 21009, 22000,
    23100, 24000, 25250, 26400, 27600, 28590, ...schedule.steps,
    31800, 33300, 34800, 36300, 38200, 40100, 42000, 43900, 45800,
  ];
  if (kind === "pension") return [1500, 3000, 4500, 6000, 7500, 8700, 9900, ...labor, ...aboveLaborCap];
  const regular = labor.filter(base => base >= schedule.minimum);
  if (kind === "labor") return partTime ? labor : regular;
  return [
    ...regular, ...aboveLaborCap, 156400, 162800, 169200, 175600, 182000, 189500,
    197000, 204500, 212000, 219500, 228200, 236900, 245600, 254300, 263000,
    273000, 283000, 293000, 303000, 313000,
  ];
}

// Full-month employee shares. BLI rounds ordinary and employment separately.
// NHI charges the rounded per-person amount for up to three dependents.
export function contributionTable(kind, year, {
  partTime = false, employment = true, dependents = 0, pensionRate = 6,
} = {}) {
  const schedule = schedules[year];
  if (!schedule) return { rows: [], source: archives[kind] };
  const file = kind === "labor" && !employment ? schedule.ordinary : schedule[kind];
  const source = kind === "health" ? "https://www.nhi.gov.tw/ch/" + file + ".html" : "https://www.bli.gov.tw/Files/" + file;
  const amounts = grades(kind, schedule, partTime);
  const firstGrade = kind === "labor" ? amounts.indexOf(schedule.minimum) : 0;
  const rows = amounts.map((base, index) => {
    let fee;
    if (kind === "labor") {
      fee = Math.round(base * schedule.laborPerThousand / 1000) + (employment ? Math.round(base * 2 / 1000) : 0);
    } else if (kind === "health") {
      fee = Math.round(base * 1551 / 100000) * (1 + Math.min(dependents, 3)); // 5.17% × 30%
    } else {
      fee = Math.round(base * pensionRate / 100);
    }
    return {
      grade: index < firstGrade ? null : index - firstGrade + 1,
      from: index ? amounts[index - 1] + 1 : 1,
      to: index === amounts.length - 1 ? Infinity : base,
      base, fee,
    };
  });
  return { rows, source, draft: kind === "health" && Boolean(schedule.healthDraft) };
}
