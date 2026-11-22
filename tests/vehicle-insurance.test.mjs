import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { VEHICLE_DEADLINES, vehicleHasDeadline, vehicleDeadlineEntries } from "../src/vehicleDeadlines.js";

test("車輛清單改為唯讀狀態燈，狀態在編輯表單修改並保留警示底色", async () => {
  const app=await readFile(new URL("../src/App.jsx",import.meta.url),"utf8");
  assert.ok(app.includes('["停用", "#E6DDF0"]'));
  assert.match(app,/const rowColor = overdue \? "#FBEFF0" : flagged \? "#FFF7E5"[^;]*v.status === "停用" \? "#E6DDF0"/);
  const view=app.slice(app.indexOf("export function VehiclesView"),app.indexOf("function VehicleForm"));
  assert.ok(!view.includes("<Select"));
  assert.ok(view.includes('{v.status || "未設定"}'));
  for (const [status, color] of [["使用中", "#16836B"], ["保養中", "#B7791F"], ["停用", "#82649B"]]) {
    assert.ok(app.includes(`"${status}": { light: "${color}"`));
  }
  assert.ok(view.includes("VEHICLE_STATUS_TONES[v.status] || VEHICLE_STATUS_FALLBACK"));
  assert.ok(view.includes('minWidth: 66'));
  assert.ok(view.includes('padding: "2px 7px", borderRadius: 6'));
  assert.ok(view.includes('border: `1px solid ${statusTone.border}`, background: "#FFFFFF"'));
  assert.ok(view.includes('statusTone.halo'));
  assert.ok(view.includes('aria-hidden="true"'));
  const form=app.slice(app.indexOf("function VehicleForm"),app.indexOf("const emptySysUser"));
  assert.ok(form.includes('<Select value={f.status} onChange={set("status")}>'));
  for (const status of ["使用中", "保養中", "停用"]) assert.ok(form.includes(`<option value="${status}">${status}</option>`));
  assert.ok(form.includes("onSave(f)"));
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
