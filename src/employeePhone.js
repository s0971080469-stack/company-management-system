// 僅供清單顯示，保留編輯欄位及匯出的原始電話。
export function formatEmployeePhone(value) {
  const original = String(value ?? "").trim();
  const normalized = original.normalize("NFKC");
  const compact = normalized.replace(/[\s‐‑–—-]/g, "");
  const mobile = compact.match(/^(0|\+886)(9\d{2})(\d{3})(\d{3})$/);
  if (mobile) {
    const [, prefix, first, middle, last] = mobile;
    return `${prefix === "0" ? "0" : "+886 "}${first}-${middle}-${last}`;
  }

  // 市話只處理可辨識區碼的純數字，保留既有分段、分機及其他註記。
  const local = normalized.match(/^(0[67]|03(?!7))(\d{3})(\d{4})$/)
    || normalized.match(/^(0[24])(\d{4})(\d{4})$/);
  if (local) return local.slice(1).join("-");
  return original;
}
