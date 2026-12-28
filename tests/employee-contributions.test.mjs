import test from "node:test";
import assert from "node:assert/strict";
import { contributionTable } from "../src/employeeContributions.js";

test("年度級距表依員工資料年度採用對應起薪與整月負擔", () => {
  for (const [year, minimum, laborFee, healthFee, count] of [
    ["2025", 28590, 715, 443, 59],
    ["2026", 29500, 738, 458, 58],
    ["2027", 30900, 804, 479, 57],
  ]) {
    const labor = contributionTable("labor", year);
    const health = contributionTable("health", year);
    assert.deepEqual(labor.rows[0], { grade: 1, from: 1, to: minimum, base: minimum, fee: laborFee });
    assert.equal(health.rows[0].base, minimum);
    assert.equal(health.rows[0].fee, healthFee);
    assert.equal(health.rows.length, count);
    assert.equal(health.draft, year === "2027");
    assert.equal(labor.draft, false);
    assert.equal(contributionTable("pension", year).draft, false);
  }
});

test("部分工時保留低薪級距，普通事故及就保分開取整，原表連結隨投保項目切換", () => {
  const combined = contributionTable("labor", 2026, { partTime: true });
  const ordinary = contributionTable("labor", 2026, { partTime: true, employment: false });
  assert.notEqual(combined.source, ordinary.source);
  assert.equal(combined.rows.length, 28);
  assert.equal(combined.rows[0].base, 11100);
  assert.equal(combined.rows[0].grade, null);
  assert.equal(combined.rows.find(row => row.base === 28590).fee, 715);
  assert.equal(ordinary.rows.find(row => row.base === 29500).fee, 679);
  assert.equal(combined.rows.find(row => row.grade === 1).from, 28591);
  assert.equal(combined.rows.at(-1).fee, 1145);
});

test("健保逐人取整，最高計費眷屬數為 3 人", () => {
  const fee = dependents => contributionTable("health", 2027, { dependents }).rows[0].fee;
  assert.deepEqual([0, 1, 2, 3, 4].map(fee), [479, 958, 1437, 1916, 1916]);
});

test("勞退個人自提試算可為零，依 62 級月提繳工資計算", () => {
  const rows = contributionTable("pension", 2027, { pensionRate: 3 }).rows;
  assert.equal(rows.length, 62);
  assert.equal(rows[0].fee, 45);
  assert.equal(rows.find(row => row.base === 30900).fee, 927);
  assert.equal(rows.at(-1).fee, 4500);
  assert.ok(contributionTable("pension", 2027, { pensionRate: 0 }).rows.every(row => row.fee === 0));
});

test("所有薪資範圍連續且涵蓋上限，未收錄年度不套用其他年度級距", () => {
  for (const [kind, cap] of [["labor", 45800], ["health", 313000], ["pension", 150000]]) {
    for (const year of [2025, 2026, 2027]) {
      const { rows } = contributionTable(kind, year);
      assert.equal(rows[0].from, 1);
      for (const [i, row] of rows.entries()) {
        assert.equal(row.grade, i + 1);
        assert.ok(row.from <= row.base);
        if (i) assert.equal(row.from, rows[i - 1].to + 1);
      }
      assert.equal(rows.at(-1).to, Infinity);
      assert.equal(rows.at(-1).base, cap);
    }
    assert.deepEqual(contributionTable(kind, 2028).rows, []);
    assert.deepEqual(contributionTable(kind, 2024).rows, []);
  }
});
