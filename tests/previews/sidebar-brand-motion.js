// Isolated design study. No app imports, persistence, network calls, or production changes.
const concepts = [
  { id: '01', name: '軌道核心', english: 'ORBIT CORE', description: '雙軌光點環繞中央核心，像一座安靜運作的指揮中心。前衛，但不搶走畫面焦點。', tags: ['冰藍 × 薄荷', '緩速環繞'], glow: '#16485366', recommended: true },
  { id: '02', name: '翡翠晶樹', english: 'EMERALD TREE', description: '以翡翠切面構成幾何樹冠，光線沿著樹幹向上流動，結合環境意象與精密科技感。', tags: ['翡翠綠 × 薄荷綠', '向上流光'], glow: '#176E4666' },
  { id: '03', name: '森光之樹', english: 'BIO ORBIT', description: '綠色生命樹置於全息底座，雙層光軌反向環繞；運行光點、枝幹流光與呼吸光暈，交織成前衛的生態科技核心。', tags: ['雙軌環繞', '運行光點', '全息底座'], glow: '#17675166' },
  { id: '04', name: '流光連結', english: 'NEXUS FLOW', description: '兩道交錯的幾何環，沿著輪廓傳遞光線，呈現各部門與資訊持續連結的節奏。', tags: ['青綠 × 香檳金', '輪廓流光'], glow: '#17544866' },
];

function icon(id, instance) {
  const key = `icon-${id}-${instance}`;
  const artwork = {
    '01': `<circle cx="48" cy="48" r="34" fill="none" stroke="#56CCD2" stroke-opacity=".16" stroke-width="1.2"/>
      <g class="orbit-motion"><ellipse cx="48" cy="48" rx="36" ry="22" transform="rotate(-32 48 48)" fill="none" stroke="#60C5D7" stroke-opacity=".65" stroke-width="2"/><circle cx="78.5" cy="29" r="3" fill="#A4F6F0"/><circle cx="78.5" cy="29" r="6" fill="#A4F6F0" opacity=".12"/></g>
      <g class="reverse-orbit"><ellipse cx="48" cy="48" rx="33" ry="21" transform="rotate(38 48 48)" fill="none" stroke="#9BBDE5" stroke-opacity=".42" stroke-width="1.5"/><circle cx="74" cy="68" r="2.7" fill="#9CBDE8"/></g>
      <g class="core-breathe"><path d="M48 30 64 39v18L48 66 32 57V39Z" fill="#76E0D5" fill-opacity=".11" stroke="#9AEBDD" stroke-width="2"/><path d="m39 43 9-5 9 5v10l-9 5-9-5Z" fill="#B7F8E9"/><path d="m48 38 9 5-9 5-9-5" fill="#E2FFF7"/></g>`,
    '02': `<ellipse class="tree-ground" cx="48" cy="84" rx="24" ry="5" fill="none" stroke="#69DDA4" stroke-width="1.2"/>
      <path d="M48 66v17m0-7-9 6m9-6 9 6" fill="none" stroke="#B4F1CE" stroke-width="3" stroke-linecap="round"/>
      <path d="M48 10 65 33H58L74 52H65L82 70H14L31 52H22L38 33H31Z" fill="url(#${key}-emerald)" stroke="#7FE4AE" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M48 10v23H31Zm0 23v19H22Zm0 19v18H14Z" fill="#B4FAD2" opacity=".26"/>
      <path d="m48 33 17 0-17-23Zm0 19h26L58 33H48Zm0 18h34L65 52H48Z" fill="#0E7852" opacity=".38"/>
      <path d="M31 33h34M22 52h52M48 14v56" fill="none" stroke="#B9F5D6" stroke-opacity=".45" stroke-width="1.2"/>
      <path class="tree-energy" d="M48 81V14" fill="none" stroke="#DCFFE9" stroke-width="2.5" stroke-linecap="round"/>
      <circle class="tree-tip" cx="48" cy="12" r="2.2" fill="#E0FFEC"/>`,
    '03': `<circle class="forest-aura" cx="48" cy="43" r="41" fill="url(#${key}-aura)"/>
      <circle cx="48" cy="48" r="44" fill="none" stroke="#76DFBE" stroke-opacity=".13" stroke-width="1"/>
      <g class="forest-orbit-back"><ellipse cx="48" cy="48" rx="42" ry="29" transform="rotate(40 48 48)" fill="none" stroke="#78BFAB" stroke-opacity=".5" stroke-width="1.4"/><circle cx="80.2" cy="75" r="5" fill="#91E5B2" opacity=".13"/><circle cx="80.2" cy="75" r="2.4" fill="#C6F5D5"/></g>
      <ellipse cx="48" cy="84" rx="22" ry="3.5" fill="#77BD70" opacity=".15"/>
      <ellipse cx="48" cy="84" rx="27" ry="6" fill="#60DAA6" fill-opacity=".04" stroke="#6FCDA9" stroke-opacity=".4" stroke-width="1"/>
      <ellipse class="forest-platform" cx="48" cy="84" rx="27" ry="6" pathLength="100" fill="none" stroke="#BEFFE1" stroke-width="1.5" stroke-linecap="round"/>
      <ellipse class="forest-ripple" cx="48" cy="84" rx="18" ry="4" fill="none" stroke="#95DE9E" stroke-width="1"/>
      <g transform="translate(5 5) scale(.89)"><g class="canopy-sway"><path d="M29 61C16 61 11 52 16 43 11 32 19 23 29 24 29 12 43 9 50 16 60 9 73 18 71 29 83 30 86 43 78 49 79 61 65 67 57 61 48 68 38 66 29 61Z" fill="url(#${key}-canopy)" stroke="#95D697" stroke-width="1.3"/>
      <path d="M25 40c-2-13 10-20 20-14-1 11-9 18-20 14Z" fill="#ADE2A0" opacity=".48"/>
      <path d="M54 29c8-7 17-1 17 9-9 5-16 0-17-9Z" fill="#BAEA9A" opacity=".5"/>
      <path d="M48 80V37m0 20L32 44m16 9 15-12m-15 4 8-13" fill="none" stroke="#DBF3BD" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="forest-sap" pathLength="100" d="M48 80V57L32 44" fill="none" stroke="#F0FFD9" stroke-width="2.5" stroke-linecap="round"/>
      <path class="forest-sap branch-right" pathLength="100" d="M48 80V53L63 41" fill="none" stroke="#F0FFD9" stroke-width="2.5" stroke-linecap="round"/>
      <g class="forest-leaf left"><path d="M32 44c-10 0-12-7-11-12 9-1 14 3 11 12Z" fill="#86CE8D"/></g>
      <g class="forest-leaf right"><path class="leaf-glow" d="M63 41c-1-10 5-15 12-15 2 9-2 16-12 15Z" fill="#BBECA3"/></g>
      <g class="forest-leaf crown"><path class="leaf-glow second" d="M48 37c-8-5-8-14-2-20 8 5 10 13 2 20Z" fill="#9DE7AA"/></g>
      <path d="m48 77-11 6m11-6 11 6" fill="none" stroke="#DBF3BD" stroke-width="2.5" stroke-linecap="round"/></g></g>
      <g class="forest-orbit-front"><ellipse cx="48" cy="48" rx="43" ry="25" transform="rotate(-30 48 48)" fill="none" stroke="#7CEAC8" stroke-opacity=".66" stroke-width="1.6"/><circle cx="85.2" cy="26.5" r="6" fill="#84F3CF" opacity=".14"/><circle cx="85.2" cy="26.5" r="3" fill="#C7FFED"/><circle cx="85.2" cy="26.5" r="1.2" fill="#FFFFFF"/></g>`,
    '04': `<path d="m39 16 27 27a7 7 0 0 1 0 10L39 80 12 53a7 7 0 0 1 0-10Z" fill="#68CDB6" fill-opacity=".045" stroke="#549E97" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="m57 16 27 27a7 7 0 0 1 0 10L57 80 30 53a7 7 0 0 1 0-10Z" fill="#DAC28C" fill-opacity=".03" stroke="#9F956F" stroke-width="2.5" stroke-linejoin="round"/>
      <path class="light-trace" d="m39 16 27 27a7 7 0 0 1 0 10L39 80 12 53a7 7 0 0 1 0-10Z" fill="none" stroke="#A0F1DA" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="light-trace secondary" d="m57 16 27 27a7 7 0 0 1 0 10L57 80 30 53a7 7 0 0 1 0-10Z" fill="none" stroke="#F5DEA8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="m48 38 10 10-10 10-10-10Z" fill="#E3FFF4" fill-opacity=".8"/>`,
  };
  return `<svg class="logo" viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="${key}-emerald" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7CE4AB"/><stop offset=".5" stop-color="#31A877"/><stop offset="1" stop-color="#10684E"/></linearGradient><linearGradient id="${key}-canopy" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#79C986"/><stop offset="1" stop-color="#26764A"/></linearGradient><radialGradient id="${key}-aura"><stop stop-color="#8FEF9B" stop-opacity=".45"/><stop offset=".6" stop-color="#66CE7F" stop-opacity=".2"/><stop offset="1" stop-color="#66CE7F" stop-opacity="0"/></radialGradient></defs>${artwork[id]}</svg>`;
}

const region = document.getElementById('concepts');
region.innerHTML = concepts.map(c => `<article class="concept" data-id="${c.id}" aria-labelledby="title-${c.id}">
  <div class="stage" style="--stage-glow:${c.glow}"><span class="stage-label">MOTION STUDY</span><span class="stage-index">${c.id} / 04</span><div class="showcase-icon">${icon(c.id,'large')}</div></div>
  <div class="sidebar-sample"><div class="brand"><div class="small-icon">${icon(c.id,'small')}</div><div><div class="brand-name">公司管理系統</div><div class="brand-english">COMPANY OS</div></div></div><span class="sample-label">側邊欄實際比例<br>34 × 34 px</span></div>
  <div class="details"><div class="detail-title"><h2 id="title-${c.id}">${c.id}　${c.name}</h2>${c.recommended ? '<span class="recommendation">推薦</span>' : ''}</div><p class="english">${c.english}</p><p class="description">${c.description}</p><div class="detail-bottom"><div class="tags">${c.tags.map(t=>`<span>${t}</span>`).join('')}</div><button type="button" class="choose" data-id="${c.id}" aria-pressed="false" aria-label="選擇 ${c.id} ${c.name}">選擇 ${c.id} ↗</button></div></div>
</article>`).join('');

region.addEventListener('click', event => {
  const button = event.target.closest('button.choose');
  if (!button) return;
  const choice = concepts.find(c => c.id === button.dataset.id);
  document.querySelectorAll('.concept').forEach(card => card.classList.toggle('selected', card.dataset.id === choice.id));
  document.querySelectorAll('.choose').forEach(b => {
    const selected = b.dataset.id === choice.id;
    b.setAttribute('aria-pressed', String(selected));
    b.textContent = selected ? `已選 ${choice.id} ✓` : `選擇 ${b.dataset.id} ↗`;
  });
  document.getElementById('selection').textContent = `目前偏好：${choice.id} ${choice.name}。僅在這個展示頁標記選擇，尚未套用；請在對話告訴我你的選擇或想調整的地方。`;
});

const motionButton = document.getElementById('motion-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function setPaused(paused) {
  document.body.classList.toggle('paused', paused);
  document.body.classList.toggle('motion-opt-in', !paused);
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.textContent = paused ? '播放動態' : '暫停動態';
}
setPaused(reducedMotion.matches);
reducedMotion.addEventListener('change', e => setPaused(e.matches));
motionButton.addEventListener('click', () => setPaused(!document.body.classList.contains('paused')));
