import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
import {fileURLToPath} from "node:url";
import {build} from "esbuild";
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {operationsFixture,money,isOverdue,isExpiringSoon,daysUntil} from "./fixtures/operations-overview.js";
const bundle=await build({entryPoints:[fileURLToPath(new URL("../src/OperationsOverview.jsx",import.meta.url))],bundle:true,platform:"node",format:"cjs",write:false,packages:"external",loader:{".css":"empty"},logLevel:"silent"});
const module={exports:{}};new Function("require","module","exports",bundle.outputFiles[0].text)(createRequire(import.meta.url),module,module.exports);
const {OperationsOverview,OperationsFilters,OperationsSearch,VehicleReminders,AttendanceControls}=module.exports;
const render=(c,p)=>renderToStaticMarkup(React.createElement(c,p));
const nodes=e=>!e||typeof e!=="object"?[]:Array.isArray(e)?e.flatMap(nodes):[e,...nodes(e.props?.children)];

test("每月請款契約名稱縮窄且完整換行，不影響契約管理",async()=>{
  const css=await readFile(new URL("../src/OperationsOverview.css",import.meta.url),"utf8");
  assert.match(css,/\.tracking-contract-title \{[^}]*width:180px;[^}]*white-space:normal;[^}]*overflow-wrap:anywhere/);
  const app=await readFile(new URL("../src/App.jsx",import.meta.url),"utf8");
  assert.equal(app.indexOf('className="tracking-contract-title"')>app.indexOf('export function ContractBillingView'),true);
  assert.match(app,/<strong className="tracking-contract-title">\{c.title\}<\/strong>/);
});

test("正式請款選定公司後仍套用月份與關鍵字",async()=>{
  const app=await readFile(new URL("../src/App.jsx",import.meta.url),"utf8");
  const view=app.slice(app.indexOf("export function ContractBillingView("));
  const rules=view.slice(view.indexOf("const filtered = contracts.filter"),view.indexOf("const recordFor ="));
  const filter=new Function("contracts","inMonth","companyFilter","query","KNOWN_COMPANIES",`${rules};return filtered;`);
  const rows=[{no:"CT-001",title:"甲",contractorCompany:"歐克環境"},{no:"CT-002",title:"乙",contractorCompany:"歐克環境"},{no:"CT-003",title:"其他",contractorCompany:"自訂公司"}];
  assert.deepEqual(filter(rows,()=>true,"歐克環境","ct-001",["歐克環境"]).map(r=>r.no),["CT-001"]);
  assert.equal(filter(rows,()=>true,"其他","不存在",["歐克環境"]).length,0);
  assert.equal(filter(rows,()=>false,"全部","",["歐克環境"]).length,0);
});

test("請款篩選依承攬公司、月份、搜尋排列於同一列，其他分類位置不變",()=>{
  const children=[React.createElement("div",{className:"month-filter-bar",key:"month"}),React.createElement("input",{type:"search",key:"search"})];
  const tracking=OperationsFilters({optionLabel:"承攬公司",options:["全部"],children});
  assert.match(tracking.props.className,/operations-filters--tracking-inline/);
  const controls=nodes(tracking).find(n=>n.props?.className === "operations-filter-controls");
  const order=nodes(controls).filter(n=>n.props?.className === "operations-options" || n.props?.className === "month-filter-bar" || n.type === "input");
  assert.deepEqual(order.map(n=>n.props.className || n.type),["operations-options","month-filter-bar","input"]);
  const ledger=OperationsFilters({options:["收入","支出"],children});
  assert.equal(ledger.props.className,"operations-filters");
  assert.equal(nodes(nodes(ledger).find(n=>n.props?.className === "operations-filter-controls")).some(n=>n.props?.className === "operations-options"),false);
});

test("帳務入口分類與月份同列，分類在前且回呼保持正常",()=>{
  let selected;
  const ledger=OperationsFilters({title:"帳務清單篩選",options:["全部","收入","支出"],selected:"全部",onSelect:value=>{selected=value;},children:React.createElement("div",{className:"month-filter-bar"})});
  assert.match(ledger.props.className,/operations-filters--ledger-inline/);
  const controls=nodes(ledger).find(n=>n.props?.className === "operations-filter-controls");
  const order=nodes(controls).filter(n=>["operations-options","month-filter-bar"].includes(n.props?.className));
  assert.deepEqual(order.map(n=>n.props.className),["operations-options","month-filter-bar"]);
  const income=nodes(controls).find(n=>n.key==="收入");
  income.type(income.props).props.onClick();
  assert.equal(selected,"收入");
});

test("帳務分類沿用公司按鈕樣式，色點與選取底色區分收支",()=>{
  for(const selected of ["全部","收入","支出"]){
    const tree=OperationsFilters({title:"帳務清單篩選",options:["全部","收入","支出"],selected});
    const buttons=nodes(tree).filter(n=>["全部","收入","支出"].includes(n.key)).map(n=>n.type(n.props));
    assert.equal(buttons.length,3);
    for(const button of buttons){
      assert.equal(button.props.className,"company-filter-button");
      assert.equal(button.props["aria-pressed"],button.props.title===selected);
      assert.equal(nodes(button).filter(n=>n.type==="i").length,1);
      assert.equal(button.props.style.borderRadius,6);
      assert.equal(button.props.style.minHeight,30);
      if(button.props.title!==selected) assert.equal(button.props.style.background,"#fff");
      else assert.notEqual(button.props.style.background,"#fff");
    }
    assert.notEqual(buttons[1].props.style.color,buttons[2].props.style.color);
  }
});

test("精簡篩選高度僅套用請款與帳務，手機仍保留原按鈕大小",async()=>{
  const css=await readFile(new URL("../src/OperationsOverview.css",import.meta.url),"utf8");
  const compact=css.split("/* Only billing tracking and ledger filters use this compact density. */")[1].split("@media print")[0];
  assert.match(compact,/aria-label="請款清單篩選"/);
  assert.match(compact,/aria-label="帳務清單篩選"/);
  assert.match(compact,/@media\(min-width:681px\)/);
  assert.match(compact,/min-height:34px/);
  assert.doesNotMatch(compact,/font-size|display:none|車輛清單篩選|月份出勤/);
});
test("四頁保留原統計項目與傳入值，打卡頁不增加無根據統計",()=>{
  for(const [kind,stats,count] of [["tracking",{count:8,billed:3,unbilled:5},3],["vehicles",{count:5,active:3,expiring:2,overdue:1},4],["ledger",{income:100,expense:120,net:-20},3],["attendance",{},0]]){
    const before=JSON.stringify(stats),html=render(OperationsOverview,{kind,stats,period:"115年10月",formatMoney:money});
    assert.equal((html.match(/<article /g)||[]).length,count); assert.ok(!html.includes("NaN")); assert.equal(JSON.stringify(stats),before);
  }
  const ledger=render(OperationsOverview,{kind:"ledger",stats:{income:100,expense:120,net:-20},formatMoney:money});
  assert.ok(ledger.includes("-20"));assert.ok(ledger.includes("全部月份・不受下方清單篩選影響"));
});
test("空資料、大額與長月份標示不隱藏或注入HTML",()=>{
  const html=render(OperationsOverview,{kind:"ledger",stats:{income:1234567890123,expense:0,net:1234567890123},formatMoney:money});
  assert.ok(html.includes("1,234,567,890,123"));
  const tracking=render(OperationsOverview,{kind:"tracking",stats:{count:0,billed:0,unbilled:0},period:"<script>test</script>"});
  assert.ok(tracking.includes("&lt;script&gt;"));assert.equal((tracking.match(/<strong>0<\/strong>/g)||[]).length,3);
});
test("新增按鈕與公司、收入支出篩選回呼保持原值與配色",()=>{
  let called=0,selected;
  nodes(OperationsOverview({kind:"vehicles",stats:{},onNew:()=>called++})).find(n=>n.type==="button").props.onClick();assert.equal(called,1);
  const buttons=nodes(OperationsFilters({options:["全部","歐克環境"],selected:"歐克環境",onSelect:v=>selected=v,colorOf:()=>"#ECF2FB"})).filter(n=>n.type==="button");
  assert.equal(buttons[1].props["aria-pressed"],true);assert.equal(buttons[1].props.style.background,"#ECF2FB");buttons[1].props.onClick();assert.equal(selected,"歐克環境");
  let query;nodes(OperationsSearch({label:"搜尋",query:"",onChange:v=>query=v})).find(n=>n.type==="input").props.onChange({target:{value:"新搜尋"}});assert.equal(query,"新搜尋");
});
test("車輛提醒完整保留車牌、車型、到期日數、今日及雙重提醒",()=>{
  const {vehicles}=operationsFixture();const overdue=vehicles.filter(v=>isOverdue(v.insuranceExpiry)||isOverdue(v.inspectionExpiry));const expiring=vehicles.filter(v=>isExpiringSoon(v.insuranceExpiry)||isExpiringSoon(v.inspectionExpiry));
  const html=render(VehicleReminders,{overdue,expiring,isOverdue,isExpiringSoon,daysUntil});
  for(const text of ["DEMO-100","示範工作車","強制險已逾期 3 天","驗車剩 12 天","強制險剩 5 天","驗車今日到期"]) assert.ok(html.includes(text),text);
  assert.equal((html.match(/DEMO-100/g)||[]).length,2);
  assert.ok(!render(VehicleReminders,{overdue:[],expiring:[]}).includes("<section"));
});
test("多筆車輛明細全部渲染且以固定高度捲動，不截斷資料",async()=>{
  const rows=operationsFixture("many").vehicles;
  const html=render(VehicleReminders,{overdue:rows,expiring:[],isOverdue,isExpiringSoon,daysUntil});
  assert.equal((html.match(/<li>/g)||[]).length,24);
  const css=await readFile(new URL("../src/OperationsOverview.css",import.meta.url),"utf8");
  assert.match(css,/\.operations-vehicle-reminders \.operations-reminder ul \{[^}]*max-height:116px; overflow:auto/);
  assert.ok(css.includes("@media(max-width:680px)"));
});
test("車輛提醒雙欄精簡、搜尋列限制寬度，手機保留可操作高度",async()=>{
  const css=await readFile(new URL("../src/OperationsOverview.css",import.meta.url),"utf8");
  assert.match(css,/\.operations-vehicle-reminders \{ display:grid; grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css,/\[aria-label="車輛清單篩選"\] \{[^}]*max-width:720px/);
  assert.match(css,/@media\(max-width:900px\) \{ \.operations-vehicle-reminders \{ grid-template-columns:minmax\(0,1fr\)/);
  assert.match(css,/\[aria-label="車輛清單篩選"\] \.operations-search input \{ min-height:40px/);
});
test("打卡元件只呈現傳入控制項，停用狀態不被改寫",()=>{
  let called=0;
  const control=React.createElement("button",{disabled:true,onClick:()=>called++},"上班打卡");
  const tree=AttendanceControls({time:"08:30:25",date:"115/10/21",employeeControl:React.createElement("strong",null,"示範員工"),actions:control,locationControl:"座標資訊"});
  const html=renderToStaticMarkup(tree);assert.ok(html.includes("disabled"));assert.ok(html.includes("08:30:25"));assert.ok(html.includes("115/10/21"));assert.equal(called,0);
  assert.equal(nodes(tree).find(n=>n.type==="button").props.onClick,control.props.onClick);
});
test("正式整合保留原權限、請款鎖定、打卡條件及帳務統計來源",async()=>{
  const app=await readFile(new URL("../src/App.jsx",import.meta.url),"utf8");
  for(const snippet of ["const restricted = !isAdmin","if (restricted && !myEmployeeId)","employeeControl={restricted ?", "disabled={!empId || (selfRecord && selfRecord.clockIn)}", "disabled={!empId || !selfRecord || !selfRecord.clockIn || selfRecord.clockOut}","onClick={useCurrentLocationAsCompany}","const locked = billed && !isAdmin", "掃描檔案尚未上傳，不可以打勾", "stats={{ income, expense, net: income - expense }}", "const income = accounting.filter", "const expense = accounting.filter", "billed: billedCount, unbilled: filtered.length - billedCount", "const expiringVehicles = vehicles.filter", "const overdueVehicles = vehicles.filter"]) assert.ok(app.includes(snippet),snippet);
});
test("預覽隔離正式資料，含空資料、多筆、員工身分及參考頁",async()=>{
  const preview=await readFile(new URL("./previews/operations-overview.jsx",import.meta.url),"utf8");
  const component=await readFile(new URL("../src/OperationsOverview.jsx",import.meta.url),"utf8");
  for(const text of [preview,component]) assert.doesNotMatch(text,/supabase|AuthGate|App\.jsx["']|localStorage|fetch\(|persist\.|navigator.geolocation/);
  for(const text of ["import.meta.env.DEV","BillingOverview","empty","many","預覽身分"]) assert.ok(preview.includes(text));
});
