import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, Search, Table2, X } from "lucide-react";
import { contributionTable, contributionYears } from "./employeeContributions.js";
import "./EmployeeContributionFields.css";

const fields = [
  { kind: "labor", key: "laborInsurance", name: "勞保", base: "月投保薪資", note: "一般單位受僱勞工，按投保滿 30 日計算。" },
  { kind: "health", key: "healthInsurance", name: "健保", base: "月投保金額", note: "適用有一定雇主的受僱者，眷屬最多計入 3 人。" },
  { kind: "pension", key: "pensionSelf", name: "勞退", base: "月提繳工資", note: "按整月試算個人自願提繳金額，不含雇主提繳。" },
];
const money = value => value.toLocaleString("zh-TW");
function range({ from, to }) {
  if (from === 1) return money(to) + " 以下";
  if (to === Infinity) return money(from) + " 以上";
  return money(from) + " – " + money(to);
}

function ContributionDialog({ field, initialYear, onClose }) {
  const { kind, name, base, note } = field;
  const dialog = useRef(null);
  const titleId = useId();
  const [year, setYear] = useState(String(initialYear));
  const [wage, setWage] = useState("");
  const [partTime, setPartTime] = useState(false);
  const [employment, setEmployment] = useState(true);
  const [dependents, setDependents] = useState(0);
  const [pensionRate, setPensionRate] = useState(6);
  const years = [...new Set([...contributionYears, String(initialYear)])].sort();
  const { rows, source, draft } = contributionTable(kind, year, { partTime, employment, dependents, pensionRate });
  const amount = Number(wage.replace(/[,，\s]/g, ""));
  const visible = wage ? rows.filter(row => Number.isSafeInteger(amount) && row.from <= amount && amount <= row.to) : rows;

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  return createPortal(
    <dialog className="contribution-dialog" ref={dialog} aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <header>
        <Table2 size={21} aria-hidden="true" />
        <h3 id={titleId}>{name}級距表</h3>
        {draft && <strong className="contribution-draft">健保署草案</strong>}
        <button type="button" aria-label="關閉級距表" onClick={onClose}><X size={20} /></button>
      </header>
      <div className="contribution-tools">
        <label>查表年度
          <select value={year} onChange={event => setYear(event.target.value)}>
            {years.map(y => <option key={y} value={y}>{Number(y) - 1911} 年度</option>)}
          </select>
        </label>
        {rows.length > 0 && <>
          {kind === "labor" && <>
            <label>工作型態
              <select value={String(partTime)} onChange={event => setPartTime(event.target.value === "true")}>
                <option value="false">全時工作</option><option value="true">部分工時</option>
              </select>
            </label>
            <label>投保項目
              <select value={String(employment)} onChange={event => setEmployment(event.target.value === "true")}>
                <option value="true">勞保＋就保</option><option value="false">僅勞保</option>
              </select>
            </label>
          </>}
          {kind === "health" && <label>計費人數
            <select value={dependents} onChange={event => setDependents(Number(event.target.value))}>
              <option value="0">本人</option><option value="1">本人＋1 位眷屬</option>
              <option value="2">本人＋2 位眷屬</option><option value="3">本人＋3 位以上眷屬</option>
            </select>
          </label>}
          {kind === "pension" && <label>自提率試算
            <select value={pensionRate} onChange={event => setPensionRate(Number(event.target.value))}>
              {[0, 1, 2, 3, 4, 5, 6].map(rate => <option key={rate} value={rate}>{rate}%</option>)}
            </select>
          </label>}
          <label className="contribution-wage">月薪查詢
            <span><Search size={15} aria-hidden="true" />
              <input type="search" inputMode="numeric" placeholder="輸入月薪查級距" value={wage}
                onChange={event => setWage(event.target.value)} />
            </span>
          </label>
        </>}
      </div>
      {rows.length ? <>
        <p className="contribution-note">{draft && "費額尚未定案，請以正式公告為準。"}{note}金額單位為新臺幣元。</p>
        <div className="contribution-scroll" tabIndex={0} key={year + partTime + Boolean(wage)}>
          <table aria-label={Number(year) - 1911 + " 年度" + name + "級距表"}>
            <thead><tr>
              <th scope="col">級別</th><th scope="col">月薪範圍</th><th scope="col">{base}</th>
              <th scope="col">{kind === "pension" ? "每月自提" : "每月自付"}</th>
            </tr></thead>
            <tbody>
              {visible.map(row => <tr key={row.base}>
                <td>{row.grade ?? "部分"}</td><td>{range(row)}</td><td>{money(row.base)}</td><td>{money(row.fee)}</td>
              </tr>)}
              {!visible.length && <tr><td colSpan={4}>請輸入大於 0 的整數月薪</td></tr>}
            </tbody>
          </table>
        </div>
      </> : <p className="contribution-missing">
        尚未收錄 {Number(year) - 1911} 年度{name}級距表。可切換查表年度，或到下方官方網站查詢。
      </p>}
      <footer>
        <span>僅供查閱，不會修改員工資料</span>
        <a href={source} target="_blank" rel="noopener noreferrer">
          {kind === "health" ? "健保署" : "勞保局"}{rows.length ? "原表" : "網站"}<ExternalLink size={14} />
        </a>
      </footer>
    </dialog>, document.body,
  );
}

export default function EmployeeContributionFields({ year, salary, setSalary, Input }) {
  const [selected, setSelected] = useState(null);
  const id = useId();
  return (
    <div className="contribution-fields">
      {fields.map(field => (
        <div key={field.key}>
          <div className="contribution-label">
            <label htmlFor={id + field.key}>{field.name}自付額</label>
            <button type="button" title={"查看" + field.name + "級距表"} aria-label={"查看" + field.name + "級距表"}
              aria-haspopup="dialog" onClick={() => setSelected(field)}>
              <Table2 size={16} aria-hidden="true" />
            </button>
          </div>
          <Input id={id + field.key} aria-label={"員工" + field.name + "自付額"} type="number"
            value={salary[field.key]} onChange={setSalary(field.key)} />
        </div>
      ))}
      {selected && <ContributionDialog field={selected} initialYear={year} onClose={() => setSelected(null)} />}
    </div>
  );
}
