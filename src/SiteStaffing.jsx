import React, { useState, useRef, useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { Plus, Search, ChevronDown, Check, X, Users, Download, Pencil, Copy, Trash2, CalendarDays, ClipboardList, ArrowRight, AlertCircle, Loader2, Building2 } from "lucide-react";
import { personnelDefaultYear, personnelFilterYear } from "./personnelFilters.js";
import { formatEmployeePhone } from "./employeePhone.js";
import { employeeSiteForYear } from "./employeeSites.js";
import { companyFilterColor } from "./CompanyFilterButton.jsx";
import { staffingYears, staffingContracts, filterStaffing, staffingStats, staffingContact, selectStaffingPerson, staffingSiteColors, cleanStaffingDraft, changeStaffingRow, planStaffingCopy, applyStaffingCopy } from "./siteStaffing.js";
import "./SiteStaffing.css";

const money = value => Number(value).toLocaleString("zh-TW", { maximumFractionDigits: 2 });
const roc = year => `${Number(year) - 1911} 年度`;

function SearchSelect({ label, value, options, onChange, onSelect, placeholder, customLabel, autoFocus }) {
  const id = useId(), [open, setOpen] = useState(false), [active, setActive] = useState(-1);
  const input = useRef(null);
  const query = value.trim().toLocaleLowerCase();
  const matching = options.filter(o => `${o.label} ${o.detail || ""}`.toLocaleLowerCase().includes(query));
  const visible = (options.some(o => o.label === value) ? options : matching).slice(0, 30);
  const custom = value.trim() && !options.some(o => o.label === value.trim());
  const choose = option => { onSelect(option); setOpen(false); setActive(-1); input.current?.focus(); };
  return <div className="ss-field ss-combobox" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
    <label htmlFor={id}>{label}<span className="ss-required"> *</span></label>
    <div className="ss-combo-input"><input ref={input} id={id} role="combobox" autoFocus={autoFocus} autoComplete="off" maxLength={180}
      aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list" aria-activedescendant={active >= 0 ? `${id}-option-${active}` : undefined}
      value={value} placeholder={placeholder} onFocus={() => setOpen(true)} onChange={e => { onChange(e.target.value); setOpen(true); setActive(-1); }}
      onKeyDown={e => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); setActive(i => Math.max(-1, Math.min(visible.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))); }
        if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); }
        if (e.key === "Enter" && open) { e.preventDefault(); if (active >= 0 && visible[active]) choose(visible[active]); else setOpen(false); }
      }} />
      <button type="button" aria-label={`展開${label}選項`} tabIndex={-1} onClick={() => { const nextOpen = !open; input.current?.focus(); setOpen(nextOpen); setActive(-1); }}><ChevronDown size={16}/></button>
    </div>
    {open && <div className="ss-options" id={`${id}-list`} role="listbox" aria-label={`${label}建議`}>
      <div className="ss-options-caption">{label === "案名" ? "本年度契約" : "人員管理"}<span>{visible.length} 個建議</span></div>
      {visible.map((o, i) => <button type="button" role="option" aria-selected={active === i} id={`${id}-option-${i}`} key={o.id}
        tabIndex={-1} onMouseDown={e => e.preventDefault()} onClick={() => choose(o)} onMouseEnter={() => setActive(i)}>
        <span><strong>{o.label}</strong>{o.detail && <small>{o.detail}</small>}</span>{o.label === value && <Check size={15}/>}</button>)}
      {!visible.length && <p>沒有符合的資料，可以直接使用自行輸入的文字。</p>}
      {custom && <button type="button" role="option" aria-selected={false} className="ss-custom-option" tabIndex={-1} onMouseDown={e => e.preventDefault()}
        onClick={() => choose({ id: "", label: value.trim(), custom: true })}><Plus size={15}/>{customLabel}「{value.trim()}」</button>}
    </div>}
    <small>{label === "案名" ? "輸入一個字搜尋當年度契約，也可自行填寫案名。" : "輸入一個字搜尋人員，也可自行填寫姓名。"}</small>
  </div>;
}

function StaffingEditor({ modal, contracts, employees, rows, onSave, onClose, busy, error }) {
  const [draft, setDraft] = useState(modal.draft);
  const form = useRef(null), titleId = useId();
  useEffect(() => {
    const previous = document.activeElement;
    return () => previous?.focus?.();
  }, []);
  const set = key => event => setDraft(d => ({ ...d, [key]: event.target.value }));
  const selectPerson = option => setDraft(d => selectStaffingPerson(d, option, employees));
  const contractOptions = staffingContracts(contracts, draft.year).map(c => ({ id: c.id, label: c.title, detail: [c.no, c.contractorCompany].filter(Boolean).join(" · "), company: c.contractorCompany || "" }));
  const employeeOptions = employees.filter(e => e.name?.trim()).map(e => ({ id: e.id, label: e.name, detail: [e.no, employeeSiteForYear(e, draft.year), e.status].filter(Boolean).join(" · ") }));
  const otherCount = rows.filter(r => String(r.year) === String(draft.year) && r.siteName === draft.siteName && r.id !== draft.id).length;
  return createPortal(<div className="ss-modal-backdrop" onKeyDown={e => {
    if (e.key === "Escape" && !busy) onClose();
    if (e.key === "Tab") {
      const focusable = [...form.current.querySelectorAll('input,textarea,button,select,[tabindex="0"]')].filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
      const first = focusable[0], last = focusable.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    }
  }}><section className="site-staffing ss-modal" role="dialog" aria-modal="true" aria-labelledby={titleId}>
    <form ref={form} onSubmit={e => { e.preventDefault(); onSave(draft); }}>
      <header className="ss-modal-heading"><div><span className="ss-eyebrow">STAFF ASSIGNMENT · {roc(draft.year)}</span><h2 id={titleId}>{modal.original ? "編輯人員編排" : "新增人員編排"}</h2></div><button className="ss-icon-button" type="button" aria-label="關閉編排視窗" disabled={busy} onClick={onClose}><X size={20}/></button></header>
      <div className="ss-form-body"><div className="ss-year-note"><CalendarDays size={17}/><span>這筆編排儲存在 <strong>{roc(draft.year)}</strong>，其他年度資料保持獨立。</span></div>
        <SearchSelect autoFocus label="案名" value={draft.siteName} options={contractOptions} placeholder="選擇契約或自行輸入案名" customLabel="使用自訂案名"
          onChange={siteName => setDraft(d => ({ ...d, siteName, contractId: "", company: "" }))}
          onSelect={o => setDraft(d => ({ ...d, siteName: o.label, contractId: o.id, company: o.company || "" }))}/>
        <div className="ss-form-grid"><SearchSelect label="負責人員" value={draft.personName} options={employeeOptions} placeholder="搜尋姓名或自行輸入" customLabel="使用自訂姓名"
          onChange={label => selectPerson({ id: "", label })} onSelect={selectPerson}/>
          <label className="ss-field">負責區域<input value={draft.area} onChange={set("area")} maxLength={180} placeholder="例如：A 棟 1–3 樓／戶外植栽"/><small>依實際分工自由填寫。</small></label>
          <label className="ss-field">薪資 <span className="ss-unit">NT$</span><input type="number" min="0" max="99999999" step="0.01" inputMode="decimal" value={draft.salary} onChange={set("salary")} placeholder="選取人員後帶入或自行填寫"/><small>選取人員時帶入薪資總額，修改僅限本筆編排。</small></label>
          <label className="ss-field">備註<input value={draft.note} onChange={set("note")} maxLength={300} placeholder="例如：早班／每週一、三、五"/><small>補充班別、工作內容或特殊安排。</small></label>
        </div>
        {otherCount > 0 && <p className="ss-form-hint"><Users size={15}/>同案場目前另有 {otherCount} 筆編排，可依不同區域分工。</p>}
        {error && <div role="alert" className="ss-error"><AlertCircle size={17}/>{error}</div>}
      </div>
      <footer className="ss-modal-footer"><button type="button" className="ss-button" disabled={busy} onClick={onClose}>取消</button><button className="ss-button ss-primary" disabled={busy}>{busy ? <Loader2 className="ss-spin" size={16}/> : <Check size={16}/>}儲存編排</button></footer>
    </form>
  </section></div>, document.body);
}

function YearCopyDialog({ plan, onClose, onConfirm, busy, error }) {
  const dialog = useRef(null);
  const { year, sourceYear, sourceCount, targetCount, drafts } = plan;
  const count = drafts.length, skipped = sourceCount - count;
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  return createPortal(
    <dialog ref={dialog} className="site-staffing ss-year-copy" aria-labelledby="ss-copy-title"
      onCancel={e => { e.preventDefault(); if (!busy) onClose(); }}>
      <header className="ss-modal-heading">
        <h2 id="ss-copy-title"><Copy size={19}/>複製上年度編排</h2>
        <button className="ss-icon-button" aria-label="關閉複製視窗" disabled={busy} onClick={onClose}><X size={19}/></button>
      </header>
      <div className="ss-copy-body">
        <div className="ss-copy-years">
          <div><span>來源年度</span><strong>{roc(sourceYear)}</strong><small>共 {sourceCount} 筆</small></div>
          <ArrowRight size={20} aria-hidden="true"/>
          <div><span>複製到</span><strong>{roc(year)}</strong><small>已有 {targetCount} 筆</small></div>
        </div>
        {!sourceCount ? <p>{roc(sourceYear)}尚無編排可複製。請先切換到要新增編排的年度。</p>
          : !count ? <p>{roc(sourceYear)}的 {sourceCount} 筆編排都已複製或有相同內容，不會重複新增。</p>
          : <>
            <p>將新增 <strong>{count} 筆</strong>，{skipped > 0 && <>略過 {skipped} 筆已複製或內容相同的編排，</>}不會覆蓋原有資料。</p>
            <p className="ss-copy-detail">整年度的案名、人員、負責區域、薪資及備註會一併複製。你可以在 {roc(year)} 修改案名或改選契約，不影響 {roc(sourceYear)}。</p>
          </>}
        {error && <div role="alert" className="ss-error"><AlertCircle size={16}/>{error}</div>}
      </div>
      <footer className="ss-modal-footer">
        <button className="ss-button" disabled={busy} onClick={onClose}>{count ? "取消" : "關閉"}</button>
        {count > 0 && <button className="ss-button ss-primary" disabled={busy} onClick={onConfirm}>
          {busy ? <><Loader2 className="ss-spin" size={16}/>複製中</> : <>確認複製 {count} 筆</>}
        </button>}
      </footer>
    </dialog>, document.body
  );
}

export default function SiteStaffing({ ctx }) {
  const { siteStaffing: rows = [], contracts = [], employees = [], persist, now = new Date(), currentUser } = ctx;
  const [selectedYear, setYear] = useState(null);
  const [site, setSite] = useState(""), [query, setQuery] = useState("");
  const [modal, setModal] = useState(null), [deleting, setDeleting] = useState(null);
  const [copyPlan, setCopyPlan] = useState(null);
  const year = String(modal?.draft.year ?? copyPlan?.year ?? deleting?.year ?? selectedYear ?? personnelDefaultYear(now));
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [notice, setNotice] = useState("");
  const busyRef = useRef(false);
  const exportingRef = useRef(false);
  const [exporting, setExporting] = useState(false), [exportError, setExportError] = useState("");
  const years = staffingYears(contracts, rows, now);
  const yearRows = filterStaffing(rows, { year });
  const sites = [...new Set(yearRows.map(r => r.siteName))];
  const effectiveSite = sites.includes(site) ? site : "";
  const visible = filterStaffing(yearRows, { year, site: effectiveSite, query });
  const visibleStats = staffingStats(visible);
  const siteColors = staffingSiteColors(rows);
  const open = (record = null, duplicate = false) => {
    setError(""); setNotice("");
    setModal({ original: duplicate ? null : record, draft: record ? { ...record, ...(duplicate ? { id: "", copiedFromId: undefined, createdAt: undefined, createdBy: undefined } : {}) } : { year, siteName: "", contractId: "", company: "", personName: "", employeeId: "", area: "", salary: "", note: "" } });
  };
  const openYearCopy = () => {
    setError(""); setNotice("");
    setCopyPlan(planStaffingCopy(rows, contracts, year));
  };
  const copyPreviousYear = async () => {
    if (busyRef.current || !copyPlan?.drafts.length) return;
    busyRef.current = true; setBusy(true); setError("");
    try {
      const next = applyStaffingCopy(rows, contracts, copyPlan, currentUser?.name || "管理員");
      if (!await persist.siteStaffing(next)) throw new Error("複製未完成，請確認連線或重新載入最新編排後再試。");
      setCopyPlan(null); setSite(""); setQuery("");
      setNotice(`已從 ${roc(copyPlan.sourceYear)} 複製 ${copyPlan.drafts.length} 筆至 ${roc(copyPlan.year)}，可直接編輯。`);
    } catch (e) { setError(e.message || "複製失敗，請稍後再試。"); }
    finally { busyRef.current = false; setBusy(false); }
  };
  const save = async raw => {
    if (busyRef.current) return;
    try {
      const cleaned = cleanStaffingDraft(raw), stamp = new Date().toISOString(), actor = currentUser?.name || "管理員";
      const record = { ...cleaned, id: modal.original?.id || crypto.randomUUID(), createdAt: modal.original?.createdAt || stamp, createdBy: modal.original?.createdBy || actor, updatedAt: stamp, updatedBy: actor };
      const next = changeStaffingRow(rows, record, modal.original);
      busyRef.current = true; setBusy(true); setError("");
      if (!await persist.siteStaffing(next)) throw new Error("儲存未完成，可能有其他人同時更新或網路中斷，請確認後再試。");
      setModal(null); setNotice(`${roc(year)}的人員編排已儲存。`);
    } catch (e) { setError(e.message || "儲存失敗，請稍後再試。"); }
    finally { busyRef.current = false; setBusy(false); }
  };
  const remove = async () => {
    if (busyRef.current) return;
    try {
      const next = changeStaffingRow(rows, null, deleting);
      busyRef.current = true; setBusy(true); setError("");
      if (!await persist.siteStaffing(next)) throw new Error("刪除未完成，請確認網路或重新讀取最新資料。");
      setDeleting(null); setNotice("已刪除這筆編排，其他年度資料保持不變。");
    } catch (e) { setError(e.message || "刪除失敗。"); }
    finally { busyRef.current = false; setBusy(false); }
  };
  const exportExcel = async () => {
    if (exportingRef.current) return;
    exportingRef.current = true; setExporting(true); setExportError("");
    try {
      const { staffingXlsx } = await import("./siteStaffingExcel.js");
      const bytes = await staffingXlsx(visible, employees, { year, allRows: rows });
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
      const a = document.createElement("a"); a.href = url; a.download = `場域人員編排_${roc(year).replace(" ", "")}.xlsx`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      setNotice(`已匯出 ${roc(year)}篩選後的 ${visible.length} 筆 Excel 編排表。`);
    } catch { setExportError("Excel 匯出失敗，請重新整理後再試；編排資料仍保留。"); }
    finally { exportingRef.current = false; setExporting(false); }
  };
  return <div className="site-staffing">
    <header className="ss-hero"><div><div className="ss-eyebrow"><span/>SITE STAFFING · 案場調度</div><h2>場域人員編排</h2><p>把人員、區域與薪資，安排在對的案場。</p></div><button className="ss-button ss-hero-action" onClick={() => open()}><Plus size={18}/>新增編排<ArrowRight size={17}/></button></header>
    <section className="ss-filters" aria-label="編排清單篩選"><div className="ss-year-tabs" aria-label="編排年度"><span><CalendarDays size={16}/>年度</span>{years.map(y => <button type="button" key={y} aria-pressed={year === y} onClick={() => { setYear(y); setSite(""); setQuery(""); setNotice(""); }}>{Number(y) - 1911} 年{y === personnelFilterYear(now) && <i>當年</i>}{year === y && <Check size={13}/>}</button>)}</div>
      <label className="ss-site-filter">案場<select value={effectiveSite} onChange={e => setSite(e.target.value)}><option value="">全部案場</option>{sites.map(name => <option key={name}>{name}</option>)}</select></label>
      <div className="ss-search"><Search size={16}/><input type="search" aria-label="搜尋編排" value={query} onChange={e => setQuery(e.target.value)} placeholder="搜尋案名、人員或區域"/></div>
    </section>
    {notice && <div role="status" className="ss-notice"><Check size={16}/>{notice}<button aria-label="關閉提示" onClick={() => setNotice("")}><X size={14}/></button></div>}
    {exportError && <div role="alert" className="ss-error">{exportError}</div>}
    <section className="ss-table-card"><div className="ss-table-heading">
      <div><span className="ss-table-symbol"><ClipboardList size={20}/></span><h3>{roc(year)}人員編排表</h3><span className="ss-count">{visible.length} 筆</span></div>
      <div className="ss-table-actions">
        <button className="ss-button ss-copy-year" disabled={busy} onClick={openYearCopy}><Copy size={15}/>複製上年度編排</button>
        <button className="ss-button ss-export" disabled={!visible.length || exporting} onClick={exportExcel}>{exporting ? <Loader2 className="ss-spin" size={16}/> : <Download size={16}/>}匯出 Excel</button>
      </div>
    </div>
      {visible.length ? <div className="ss-table-scroll" tabIndex={0} role="region" aria-label="人員編排表，可左右捲動"><table><colgroup><col style={{ width: 48 }}/><col style={{ width: "22%" }}/><col style={{ width: "10%" }}/><col style={{ width: "15%" }}/><col style={{ width: "17%" }}/><col style={{ width: 110 }}/><col style={{ width: "13%" }}/><col style={{ width: 104 }}/></colgroup><thead><tr>{["序號", "案名", "負責人員", "負責區域", "聯絡方式", "薪資（NT$）", "備註", "操作"].map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{visible.map((r, index) => {
        const color = companyFilterColor(r.company || "其他");
        const tint = siteColors.get(r.siteName.trim()), contact = staffingContact(r, employees);
        return <tr key={r.id} style={{ "--ss-row-bg": tint.background, "--ss-row-hover": tint.hover, "--ss-row-accent": tint.accent }}><td className="ss-row-number">{String(index + 1).padStart(2, "0")}</td><td><strong className="ss-site-name">{r.siteName}</strong>{r.company ? <span className="ss-company" style={{ color: color.fg, background: color.bg }}><i style={{ background: color.fg }}/>{r.company}</span> : <small className="ss-manual">自行填寫案名</small>}</td>
          <td><strong className="ss-person-name">{r.personName}</strong></td><td>{r.area || <span className="ss-muted">未填寫</span>}</td><td className="ss-contact">{contact.phone && <div>{formatEmployeePhone(contact.phone)}</div>}{contact.email && <small>{contact.email}</small>}{!contact.phone && !contact.email && <span className="ss-muted">{contact.linked ? "未填寫" : "未連結人員"}</span>}</td><td className="ss-salary">{r.salary === "" || r.salary == null ? <span className="ss-unfilled">待填寫</span> : money(r.salary)}</td><td className="ss-note">{r.note || "—"}</td><td><div className="ss-row-actions"><button className="ss-icon-button" aria-label={`編輯第 ${index + 1} 筆編排`} title="編輯" onClick={() => open(r)}><Pencil size={15}/></button><button className="ss-icon-button" aria-label={`複製第 ${index + 1} 筆編排`} title="複製新增" onClick={() => open(r, true)}><Copy size={15}/></button><button className="ss-icon-button ss-delete" aria-label={`刪除第 ${index + 1} 筆編排`} title="刪除" onClick={() => { setDeleting(r); setError(""); }}><Trash2 size={15}/></button></div></td></tr>;
      })}</tbody><tfoot><tr><td colSpan={5}>目前清單薪資小計 <span>{visibleStats.assignments} 筆編排{visibleStats.missingSalary ? ` · ${visibleStats.missingSalary} 筆待填金額` : ""}</span></td><td className="ss-salary">{money(visibleStats.salary)}</td><td colSpan={2}/></tr></tfoot></table></div>
        : <div className="ss-empty"><span><Building2 size={30}/></span><h3>{yearRows.length ? "沒有符合條件的編排" : `${roc(year)}尚未建立編排`}</h3><p>{yearRows.length ? "試著更換案場或清除搜尋關鍵字。" : "從第一個案場開始，安排人員、負責區域與薪資。"}</p><button className="ss-button ss-primary" onClick={() => yearRows.length ? (setQuery(""), setSite("")) : open()}>{yearRows.length ? "清除篩選" : "新增第一筆編排"}</button></div>}
      <div className="ss-table-foot"><span><CalendarDays size={14}/>{roc(year)}專屬表格</span><span>同一人員可編排多個案場 · 薪資不連動薪資表</span></div>
    </section>
    {copyPlan && <YearCopyDialog plan={copyPlan} onClose={() => setCopyPlan(null)} onConfirm={copyPreviousYear} busy={busy} error={error}/>}
    {modal && <StaffingEditor key={modal.original?.id || "new"} modal={modal} contracts={contracts} employees={employees} rows={rows} onSave={save} onClose={() => { if (!busy) setModal(null); }} busy={busy} error={error}/>}
    {deleting && createPortal(<div className="ss-modal-backdrop"><section role="alertdialog" aria-modal="true" aria-labelledby="ss-delete-title" className="site-staffing ss-delete-dialog"><h3 id="ss-delete-title">刪除這筆編排？</h3><p>{roc(deleting.year)} · {deleting.siteName}<br/>{deleting.personName} ／ {deleting.area || "未填區域"}</p><p className="ss-muted">只刪除此筆編排，不會刪除員工或其他年度資料。</p>{error && <p role="alert" className="ss-error">{error}</p>}<div><button autoFocus className="ss-button" disabled={busy} onClick={() => setDeleting(null)}>取消</button><button className="ss-button ss-danger" disabled={busy} onClick={remove}>確認刪除</button></div></section></div>, document.body)}
  </div>;
}
