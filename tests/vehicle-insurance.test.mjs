import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { VEHICLE_DEADLINES, vehicleHasDeadline, vehicleDeadlineEntries } from "../src/vehicleDeadlines.js";

test("停用車輛保留灰紫底，所有狀態統一窄版白底灰框黑字，保留到期警示優先順序", async () => {
  const app=await readFile(new URL("../src/App.jsx",import.meta.url),"utf8");
  assert.ok(app.includes('["停用", "#E6DDF0"]'));
  assert.match(app,/const rowColor = overdue \? "#FBEFF0" : flagged \? "#FFF7E5"[^;]*v.status === "停用" \? "#E6DDF0"/);
  assert.ok(app.includes('style={{ width: 80, padding: "4px 8px", fontSize: 12, background: "#FFFFFF", color: "#000000", borderColor: "#D1D5DB", fontWeight: 700 }}'));
});

test("原保險日期直接作為強制險，舊資料不會被修改或複製至任意險", () => {
  const v={insuranceExpiry:"2026-12-01",inspectionExpiry:"2027-01-01"};
  const before=JSON.stringify(v);
  assert.deepEqual(vehicleDeadlineEntries(v),[["強制險","2026-12-01"],["任意險",undefined],["驗車","2027-01-01"]]);
  assert.equal(JSON.stringify(v),before);
  assert.equal(vehicleHasDeadline({},()=>true),false);
});
test("只填任意險也參與到期、逾期及今日提醒，空值不參與", () => {
  for (const key of ["insuranceExpiry","voluntaryInsuranceExpiry","inspectionExpiry"]) {
    assert.equal(vehicleHasDeadline({[key]:"2026-11-22"},d=>d==="2026-11-22"),true);
    assert.equal(vehicleHasDeadline({[key]:"2026-11-21"},d=>d<"2026-11-22"),true);
    assert.equal(vehicleHasDeadline({[key]:""},()=>true),false);
  }
  const rows=[{insuranceExpiry:"2026-11-22",voluntaryInsuranceExpiry:"2026-11-22"}];
  assert.equal(rows.filter(v=>vehicleHasDeadline(v,()=>true)).length,1);
});
test("三種到期通知標記獨立，既有通知鍵不更換避免重複通知", () => {
  assert.deepEqual(VEHICLE_DEADLINES.map(d=>d.kind),["insurance","voluntaryInsurance","inspection"]);
  assert.deepEqual(VEHICLE_DEADLINES.map(d=>d.notifiedKey),["insuranceOverdueNotifiedFor","voluntaryInsuranceOverdueNotifiedFor","inspectionOverdueNotifiedFor"]);
});
test("車輛清單與編輯表單顯示兩種保險並沿用整筆儲存", async () => {
  const app=await readFile(new URL("../src/App.jsx",import.meta.url),"utf8");
  assert.ok(app.includes('"強制險到期日", "任意險到期日", "驗車到期日"'));
  assert.match(app,/<Field label="任意險到期日"><TextInput type="date" value=\{f.voluntaryInsuranceExpiry \|\| ""\} onChange=\{set\("voluntaryInsuranceExpiry"\)\}/);
  assert.match(app,/v.voluntaryInsuranceExpiry \? fmtDate\(v.voluntaryInsuranceExpiry\) : "—"/);
  assert.ok(app.includes("vehicles.map((v) => (v.id === data.id ? data : v))"));
  assert.ok(app.includes("dueToday: (v) => vehicleHasDeadline(v, isToday)"));
});
