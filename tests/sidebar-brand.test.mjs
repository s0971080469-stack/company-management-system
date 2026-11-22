import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const bundle = await build({ entryPoints:[fileURLToPath(new URL('../src/SidebarBrand.jsx', import.meta.url))], bundle:true, platform:'node', format:'cjs', write:false, packages:'external', loader:{'.css':'empty'}, logLevel:'silent' });
const mod = { exports:{} };
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(createRequire(import.meta.url), mod, mod.exports);
const Brand = mod.exports.default;

test('03 保留樹冠、雙向光軌及全息底座，並支援暫停', () => {
  const html = renderToStaticMarkup(React.createElement(Brand, {paused:true}));
  for (const name of ['bio-canopy', 'bio-orbit-back', 'bio-orbit-front', 'bio-platform']) assert.ok(html.includes(name));
  assert.match(html, /data-paused="true"/);
  assert.match(html, /aria-hidden="true"/);
  assert.doesNotMatch(html, /<button|<image|https?:/);
});

test('同頁多個圖示不重複漸層 ID，每個填色指向自己的漸層', () => {
  const html = renderToStaticMarkup(React.createElement('div', null, React.createElement(Brand), React.createElement(Brand)));
  const ids = [...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, 4);
  assert.equal(new Set(ids).size, ids.length);
  for (const ref of html.matchAll(/url\(#([^\)]+)\)/g)) assert.ok(ids.includes(ref[1]));
});

test('動畫樣式不影響其他頁面，使用 42px 尺寸並尊重減少動態設定', async () => {
  const css = await readFile(new URL('../src/SidebarBrand.css', import.meta.url), 'utf8');
  assert.match(css, /width:42px; height:42px; flex:0 0 42px/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /animation:none !important/);
  for (const name of css.matchAll(/@keyframes ([\w-]+)/g)) assert.ok(name[1].startsWith('bio-'));
  assert.match(css, /data-paused="true".*animation-play-state:paused/);
});

test('獨立測試頁不掛載正式系統、讀取資料或執行正式登出', async () => {
  const preview = await readFile(new URL('./previews/sidebar-brand-applied.jsx', import.meta.url), 'utf8');
  assert.match(preview, /brandIcon=\{<SidebarBrand/);
  assert.match(preview, /onSignOut=\{\(\) => setNotice/);
  assert.match(preview, /if \(import.meta.env.DEV\)/);
  assert.doesNotMatch(preview, /<CompanyManagementSystem|loadKey\(|saveKey\(|fetch\(/);
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /brandIcon \?\? <div/);
});

test('正式側欄啟用核准配色與圖示，保留權限導覽及原有操作', async () => {
  const preview = await readFile(new URL('./previews/sidebar-brand-applied.jsx', import.meta.url), 'utf8');
  const theme = await readFile(new URL('../src/SidebarForest.css', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(preview, /Sidebar className=\{`sidebar-forest/);
  assert.match(theme, /\.sidebar-forest \{/);
  assert.match(theme, /--sidebar-background:radial-gradient/);
  assert.match(app, /var\(--sidebar-background, \$\{THEME.ink\}\)/);
  assert.match(app, /import SidebarBrand from "\.\/SidebarBrand\.jsx"/);
  assert.match(app, /import "\.\/SidebarForest\.css"/);
  assert.match(app, /import "\.\/SidebarMidnight\.css"/);
  assert.match(app, /<Sidebar className="sidebar-forest sidebar-midnight" brandIcon=\{<SidebarBrand \/>\} tab=\{tab\}/);
  assert.match(app, /nav=\{allowedNav\}/);
  assert.match(app, /setTab=\{\(k\) => \{ setTab\(k\); setMobileNavOpen\(false\); \}\}/);
  assert.match(app, /onSignOut = \(\) => supabase\.auth\.signOut\(\)/);
  assert.match(app, /aria-current=\{isActive \? "page" : undefined\}/);
  assert.match(app, /onClick=\{\(\) => setTab\(n.key\)\}/);
});

test('四款配色比較使用同一個圖示，選擇限預覽狀態且不儲存資料', async () => {
  const preview = await readFile(new URL('./previews/sidebar-color-comparison.jsx', import.meta.url), 'utf8');
  const css = await readFile(new URL('./previews/sidebar-color-comparison.css', import.meta.url), 'utf8');
  for (const [id, key] of [['A','silver'], ['B','violet'], ['C','sand'], ['D','midnight']]) {
    assert.ok(preview.includes(`id:"${id}", key:"${key}"`));
    assert.ok(css.includes(`.palette-${key} {`));
  }
  assert.match(preview, /palettes\.map\(p =>/);
  assert.match(preview, /brandIcon=\{<SidebarBrand paused=\{paused\}/);
  assert.match(preview, /onSignOut=\{\(\) => setNotice/);
  assert.doesNotMatch(preview, /localStorage|saveKey\(|loadKey\(|fetch\(|<CompanyManagementSystem/);
  assert.match(css, /grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
  assert.match(css, /\.sidebar-color-sample \.sidebar-brand-orbit \{ background:transparent; border:0; border-radius:0; box-shadow:none; \}/);
});

test('D 完整測試頁延伸儀錶板藍色為縱向漸層，保留無框樹圖示與其他提案', async () => {
  const html = await readFile(new URL('./previews/sidebar-midnight.html', import.meta.url), 'utf8');
  const warmHtml = await readFile(new URL('./previews/sidebar-brand-applied.html', import.meta.url), 'utf8');
  const preview = await readFile(new URL('./previews/sidebar-brand-applied.jsx', import.meta.url), 'utf8');
  const theme = await readFile(new URL('../src/SidebarMidnight.css', import.meta.url), 'utf8');
  const comparison = await readFile(new URL('./previews/sidebar-color-comparison.css', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(html, /data-palette="midnight"/);
  assert.doesNotMatch(warmHtml, /data-palette="midnight"/);
  assert.match(preview, /midnight \? " sidebar-midnight" : ""/);
  assert.match(preview, /nav=\{NAV\}/);
  assert.match(theme, /\.sidebar-midnight \.sidebar-brand-orbit \{ background:transparent; border:0; border-radius:0; box-shadow:none; \}/);
  const background = theme.match(/--sidebar-background:([^;]+);/)[1];
  const sampleBackground = comparison.split('.palette-midnight {')[1].match(/--sample-background:([^;]+);/)[1];
  assert.equal(background, sampleBackground);
  const sampleTheme = comparison.split('.palette-midnight {')[1].split('}')[0];
  assert.equal(theme.match(/--sidebar-active-background:([^;]+);/)[1], sampleTheme.match(/--sample-active:([^;]+);/)[1]);
  assert.equal(theme.match(/--sidebar-active-text:([^;]+);/)[1], sampleTheme.match(/--sample-active-text:([^;]+);/)[1]);
  const dashboard = await readFile(new URL('../src/DashboardOverview.css', import.meta.url), 'utf8');
  const dashboardBackground = dashboard.split('.overview-header {')[1].match(/background:([^;]+);/)[1];
  assert.match(background, /^linear-gradient\(180deg,/);
  assert.equal(background.match(/#[\da-f]{6}/i)[0], dashboardBackground.match(/#[\da-f]{6}/i)[0]);
  assert.match(background, /#192c43 0%/);
  assert.match(background, /#192c43 40%/);
  assert.match(background, /#20384d 100%/);
  // No gradient stop may be darker than the dashboard's darkest blue.
  const colors = background.match(/#[\da-f]{6}/gi);
  const channels = hex => [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));
  const darkest = channels('#192c43');
  for (const color of colors) assert.ok(channels(color).every((value, index) => value >= darkest[index]));
  assert.match(app, /import "\.\/SidebarMidnight\.css"/);
});
