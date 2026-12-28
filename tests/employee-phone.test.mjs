import assert from "node:assert/strict";
import test from "node:test";
import { formatEmployeePhone } from "../src/employeePhone.js";
import { staffingContact } from "../src/siteStaffing.js";

test("人員手機顯示統一分段，保留國碼及前置零", () => {
  for (const input of ["0912345678", "0912-345-678", "0912 345 678", "０９１２－３４５６７８", " 0912–345678 "]) {
    assert.equal(formatEmployeePhone(input), "0912-345-678");
  }
  assert.equal(formatEmployeePhone("+886912345678"), "+886 912-345-678");
});

test("純數字市話依區碼分段，已分段市話不更動", () => {
  assert.equal(formatEmployeePhone("071234567"), "07-123-4567");
  assert.equal(formatEmployeePhone("0212345678"), "02-1234-5678");
  assert.equal(formatEmployeePhone("07-1234567"), "07-1234567");
});

test("無電話、未辨識區碼、分機及多組電話不猜測分段", () => {
  assert.equal(formatEmployeePhone(undefined), "");
  assert.equal(formatEmployeePhone(null), "");
  for (const input of ["", "037123456", "02-1234-5678", "07-1234567 分機 8", "091234567", "0912345678#9", "0912345678 / 0987654321"]) {
    assert.equal(formatEmployeePhone(input), input);
  }
});

test("場域編排跟隨員工後補或修改的手機，顯示分段但不改動原始值", () => {
  const employee = { id: "e1" };
  const readContact = () => staffingContact({ employeeId: employee.id }, [employee]);
  assert.equal(formatEmployeePhone(readContact().phone), "");
  employee.phone = "0900000001";
  assert.equal(formatEmployeePhone(readContact().phone), "0900-000-001");
  assert.equal(readContact().phone, "0900000001");
  employee.phone = "0900 000 002";
  assert.equal(formatEmployeePhone(readContact().phone), "0900-000-002");
  assert.equal(employee.phone, "0900 000 002");
});
