import test from "node:test";
import assert from "node:assert/strict";
import { vehicleOwnerOptions, vehicleOwnerName } from "../src/vehicleOwners.js";

test("五個公司選項在前，再列系統帳號姓名；空白及重複名稱不另增選項", () => {
  const users = [{ name: "帳號甲" }, { name: "帳號乙" }, { name: "帳號丙" }, { name: " 帳號甲 " }, { name: "" }, {}, { name: "綠石環保" }];
  assert.deepEqual(vehicleOwnerOptions(users), ["綠石環保", "歐克環境", "上藝除蟲", "維娜科技", "其他", "帳號甲", "帳號乙", "帳號丙"]);
  assert.equal(vehicleOwnerOptions().length, 5);
  assert.ok(vehicleOwnerOptions([{ name: "新帳號名稱" }]).includes("新帳號名稱"));
});

test("舊使用人仍顯示，讀取不改寫車輛；新登記車主優先並可明確清空", () => {
  const employees = [{ id: "employee-1", name: "舊使用人" }];
  const vehicle = { id: "v1", driverId: "employee-1", insuranceExpiry: "2027-01-01", status: "停用" };
  const before = JSON.stringify(vehicle);
  assert.equal(vehicleOwnerName(vehicle, employees), "舊使用人");
  assert.equal(JSON.stringify(vehicle), before);
  for (const owner of ["歐克環境", "帳號甲", "其他", ""]) {
    const saved = JSON.parse(JSON.stringify({ ...vehicle, registeredOwner: owner }));
    assert.equal(vehicleOwnerName(saved, employees), owner);
    assert.equal(saved.insuranceExpiry, vehicle.insuranceExpiry);
    assert.equal(saved.status, vehicle.status);
    assert.equal(saved.driverId, vehicle.driverId);
  }
  assert.equal(vehicleOwnerName({ driverId: "missing" }, employees), "");
});

test("帳號移除後既有車主名稱仍保留，選單只提供目前帳號", () => {
  const vehicle = { registeredOwner: "舊帳號姓名" };
  assert.equal(vehicleOwnerName(vehicle), "舊帳號姓名");
  assert.ok(!vehicleOwnerOptions([{ name: "新帳號姓名" }]).includes("舊帳號姓名"));
});
