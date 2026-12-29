{
const $ = i => document.getElementById(i), X = window.TX, P9 = J.PL, DAY = 864e5;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const TCR = { name: 'തൃശ്ശൂർ, കേരളം', lat: 10.525, lng: 76.214, tz: 'Asia/Kolkata' }, KTM = { name: 'കോട്ടയം, കേരളം', lat: 9.592, lng: 76.522, tz: 'Asia/Kolkata' };
const DEF = {
  A: { name: 'ഉദാഹരണം: അരുൺ', sex: 'm', d: 20, m: 5, y: 1995, h: 6, mi: 30, ap: 0, place: TCR },
  G: { name: 'ഉദാഹരണം: അരുൺ', sex: 'm', d: 20, m: 5, y: 1995, h: 6, mi: 30, ap: 0, place: TCR },
  B: { name: 'ഉദാഹരണം: മീര', sex: 'f', d: 3, m: 11, y: 1998, h: 10, mi: 15, ap: 1, place: KTM },
  N: { sex: 'm', i: 21, p: 2 }
};
let F = structuredClone({ ...DEF, ...ls.get('jathakam-forms', {}) }), saved = ls.get('jathakam-saved', []), places = [], dl = null, shown = {};
const keep = () => { ls.set('jathakam-forms', F); window.claude?.hot?.snapshot?.(() => ({ F })); };

// ---------- അലങ്കാരം ----------
const ZP = ['M12 21V9C12 4 5 3 5 8c0 2 1 3 2 3M12 9c0-5 7-6 7-1 0 2-1 3-2 3', 'M6.5 15a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M5 3c1 5 4 6.5 7 6.5S18 8 19 3', 'M5 4c4 2 10 2 14 0M5 20c4-2 10-2 14 0M9 5.3v13.4M15 5.3v13.4', 'M5 9a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M14 15a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M5 9c1-5 10-6 15-2M19 15c-1 5-10 6-15 2', 'M4.7 14.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0-5.6 0M10 13C8 9 8 4 13 4s5 5 3.5 9-1.5 7 2.5 6', 'M4 5c2 0 2 2 2 4v9M6 8c1-4 5-4 5 0v10M11 8c1-4 5-4 5 0v8c0 3 1 5 4 5M16 10c3-3 6 0 4 4-1 2-4 4-6 5', 'M4 20h16M4 16h5c-3-3-2-9 3-9s6 6 3 9h5', 'M4 5c2 0 2 2 2 4v9M6 8c1-4 5-4 5 0v10M11 8c1-4 5-4 5 0v9c0 3 2 3 4 2M18 16l2.5 3-3 2', 'M5 19 19 5M11 5h8v8M7 11l6 6', 'M4 5c3 0 3 3 3 6v5M7 9c1-5 6-5 6 0v7c0 3-2 5-4 5M13 15c0-4 7-4 7 0s-7 4-7 0', 'M3 10l3.5-3 3.5 3 3.5-3 3.5 3L20.5 7M3 17l3.5-3 3.5 3 3.5-3 3.5 3 3.5-3', 'M6 3c4 5 4 13 0 18M18 3c-4 5-4 13 0 18M4 12h16'];
const STAR = 'M12 2.5l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7-5.9-3.7-5.9 3.7 1.7-6.7L2.5 9.4l6.9-.5z';
const glyph = d => `<svg class="z" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const disc = p => `<span class="gr ${p}" title="${X.planet[p]}">${X.short[p]}</span>`;
document.querySelectorAll('.mandala').forEach(m => { m.innerHTML = [[12, 34, 78], [16, 70, 124], [24, 112, 164], [36, 152, 198]].map(([n, a, b]) => Array.from({ length: n }, (_, i) => { const w = Math.PI * a / n * 1.25, c = (a + b) / 2; return `<path transform="rotate(${i * 360 / n})" d="M0 ${-a}C${w} ${-c} ${w} ${-c} 0 ${-b}C${-w} ${-c} ${-w} ${-c} 0 ${-a}z"/>`; }).join('') + `<circle r="${a}"/>`).join(''); });
function lotus(m, num) { // പത്തിതൾ താമര: ഓരോ ഇതളും ഒരു പൊരുത്തം
  const col = ['var(--bad)', 'var(--mid)', 'var(--good)'];
  return `<svg class="lotus" viewBox="-232 -165 464 330" role="img" aria-label="ആകെ പൊരുത്തം ${num} / 10">${m.items.map((x, i) => { const a = i * 36, r = (a - 90) * Math.PI / 180; return `<path transform="rotate(${a})" d="M0 -46C40 -74 32 -108 0 -134C-32 -108 -40 -74 0 -46z" fill="${col[x.v]}" fill-opacity="${x.v ? 1 : .3}" stroke="var(--bg)" stroke-width="3"/><text x="${(Math.cos(r) * 140).toFixed(1)}" y="${(Math.sin(r) * 145 + 6).toFixed(1)}" font-size="16" text-anchor="${i % 5 === 0 ? 'middle' : i < 5 ? 'start' : 'end'}" fill="${col[x.v]}">${X.por[x.k][0].split(' ')[0]}</text>`; }).join('')}<circle r="56" fill="#f8bd1c" stroke="var(--bg)" stroke-width="4"/><text text-anchor="middle" y="12" font-size="44" fill="#a8102e" style="font-family:var(--head)">${num}</text><text text-anchor="middle" y="34" font-size="15" fill="#35070f">10-ൽ</text></svg>`;
}

// ---------- സമയം, തീയതി ----------
const fdate = ms => { const d = new Date(ms); return `${d.getDate()} ${X.gmon[d.getMonth()]} ${d.getFullYear()}`; };
const fmy = ms => { const d = new Date(ms); return `${X.gmon[d.getMonth()]} ${d.getFullYear()}`; };
const part = h => h < 4 ? 'രാത്രി' : h < 12 ? 'രാവിലെ' : h < 16 ? 'ഉച്ചയ്ക്ക്' : h < 19 ? 'വൈകിട്ട്' : 'രാത്രി';
const p2 = n => String(n).padStart(2, '0');
const ftime = (ms, tz) => { const d = new Date(ms + J.offsetAt(ms, tz)); return `${part(d.getUTCHours())} ${d.getUTCHours() % 12 || 12}:${p2(d.getUTCMinutes())}`; };
const dms = l => { let m = Math.floor((l % 30) * 60); return `${Math.floor(m / 60)}° ${p2(m % 60)}′`; };

// ---------- ഫോം ----------
const opt = (a, b, sel, f = x => x) => { let s = ''; for (let i = a; i <= b; i++) s += `<option value="${i}"${i === sel ? ' selected' : ''}>${f(i)}</option>`; return s; };
const TZ = () => { try { return Intl.supportedValuesOf('timeZone'); } catch { return ['Asia/Kolkata', 'Asia/Dubai', 'Asia/Riyadh', 'Asia/Qatar', 'Asia/Kuwait', 'Asia/Muscat', 'Asia/Bahrain', 'Europe/London', 'America/New_York', 'UTC']; } };
function form(k, title) {
  const f = F[k], id = s => k + '-' + s, yr = new Date().getFullYear();
  const lst = saved.length ? `<div class="f"><label for="${id('sv')}">നേരത്തെ നോക്കിയവർ</label><div class="saved"><select id="${id('sv')}"><option value="">തിരഞ്ഞെടുക്കുക</option>${saved.map((s, i) => `<option value="${i}">${esc(s.name || 'പേരില്ല')} (${s.d}/${s.m}/${s.y})</option>`).join('')}</select><button type="button" id="${id('rm')}" hidden>മായ്ക്കുക</button></div></div>` : '';
  const tzs = [...new Set(['Asia/Kolkata', f.place?.tz || 'Asia/Kolkata', ...TZ()])];
  return `${title ? `<legend>${title}</legend>` : ''}${lst}
  <div class="f"><label for="${id('name')}">പേര്</label><input id="${id('name')}" maxlength="60" value="${esc(f.name)}"></div>
  ${title ? '' : `<div class="f" role="radiogroup" aria-label="പുരുഷൻ അല്ലെങ്കിൽ സ്ത്രീ"><div class="row half"><label class="seg"><input type="radio" name="${id('sex')}" id="${id('sm')}" value="m"${f.sex === 'm' ? ' checked' : ''}>പുരുഷൻ</label><label class="seg"><input type="radio" name="${id('sex')}" id="${id('sf')}" value="f"${f.sex === 'f' ? ' checked' : ''}>സ്ത്രീ</label></div></div>`}
  <div class="f"><span class="lb">ജനനത്തീയതി</span><div class="row"><select id="${id('d')}" aria-label="ദിവസം">${opt(1, 31, f.d)}</select><select id="${id('m')}" aria-label="മാസം">${opt(1, 12, f.m, i => X.gmon[i - 1])}</select><input id="${id('y')}" aria-label="വർഷം" inputmode="numeric" maxlength="4" value="${esc(f.y)}"></div></div>
  <div class="f"><span class="lb">ജനനസമയം</span><div class="row t"><select id="${id('h')}" aria-label="മണിക്കൂർ">${opt(1, 12, f.h)}</select><select id="${id('mi')}" aria-label="മിനിറ്റ്">${opt(0, 59, f.mi, p2)}</select><select id="${id('ap')}" aria-label="എ എം അല്ലെങ്കിൽ പി എം"><option value="0"${f.ap ? '' : ' selected'}>AM രാവിലെ</option><option value="1"${f.ap ? ' selected' : ''}>PM വൈകിട്ട്</option></select></div><span class="small">രാത്രി 12 മുതൽ ഉച്ച വരെ AM, ഉച്ചയ്ക്ക് 12 മുതൽ രാത്രി വരെ PM</span></div>
  <div class="f"><label for="${id('pl')}">ജനിച്ച സ്ഥലം</label><input id="${id('pl')}" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${id('ls')}" value="${esc(f.place?.name)}" placeholder="ഉദാ: പാലക്കാട് / Palakkad"><ul class="sug" id="${id('ls')}" role="listbox" hidden></ul></div>
  <details class="f"><summary>സ്ഥലം പട്ടികയിൽ ഇല്ലേ? അക്ഷാംശം നേരിട്ട് നൽകാം</summary><div class="row half"><div><label for="${id('la')}">അക്ഷാംശം (വടക്ക് +)</label><input id="${id('la')}" inputmode="text" value="${esc(f.place?.lat)}"></div><div><label for="${id('lo')}">രേഖാംശം (കിഴക്ക് +)</label><input id="${id('lo')}" inputmode="text" value="${esc(f.place?.lng)}"></div></div><label for="${id('tz')}">സമയമേഖല</label><select id="${id('tz')}">${tzs.map(z => `<option${z === f.place?.tz ? ' selected' : ''}>${z}</option>`).join('')}</select></details>
  ${title ? '' : `<p class="err" id="errA" role="alert"></p><button class="go">ജാതകം കാണുക</button><p class="small" style="margin:10px 0 0">വിവരങ്ങൾ ഈ ഉപകരണത്തിലെ ബ്രൗസറിൽ മാത്രം സൂക്ഷിക്കുന്നു.</p>`}`;
}
const BOX = { A: 'fA', G: 'fG', B: 'fB' }, TI = { G: 'പുരുഷൻ', B: 'സ്ത്രീ' };
function draw(k) { $(BOX[k]).innerHTML = form(k, TI[k]); wire(k); }
function wire(k) {
  const e = s => $(k + '-' + s), f = F[k];
  for (const s of ['d', 'm', 'h', 'mi', 'ap']) e(s).onchange = v => { f[s] = +v.target.value; keep(); };
  e('name').oninput = v => { f.name = v.target.value; keep(); };
  e('y').oninput = v => { f.y = +v.target.value || ''; keep(); };
  if (k === 'A') for (const s of ['sm', 'sf']) e(s).onchange = v => { f.sex = v.target.value; keep(); };
  const man = () => { const la = parseFloat(e('la').value), lo = parseFloat(e('lo').value); f.place = { name: e('pl').value || 'നേരിട്ടു നൽകിയ സ്ഥലം', lat: la, lng: lo, tz: e('tz').value }; keep(); };
  for (const s of ['la', 'lo']) e(s).oninput = man; e('tz').onchange = man;
  if (e('sv')) {
    e('sv').onchange = v => { const s = saved[v.target.value]; if (!s) return; const i = v.target.value; F[k] = { ...structuredClone(s), sex: k === 'G' ? 'm' : k === 'B' ? 'f' : s.sex }; keep(); draw(k); $(k + '-sv').value = i; $(k + '-rm').hidden = false; if (k === 'A') runA(); };
    e('rm').onclick = () => { saved.splice(+e('sv').value, 1); ls.set('jathakam-saved', saved); Object.keys(BOX).forEach(draw); };
  }
  // സ്ഥലം തിരയൽ
  const inp = e('pl'), ul = e('ls'); let res = [], cur = 0;
  const close = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  const pick = i => { const r = res[i]; if (!r) return; f.place = { name: `${r[0] || r[1]}, ${r[2]}`, lat: r[3], lng: r[4], tz: r[5] }; inp.value = f.place.name; e('la').value = r[3]; e('lo').value = r[4]; const z = e('tz'); if (![...z.options].some(o => o.value === r[5])) z.add(new Option(r[5])); z.value = r[5]; close(); keep(); };
  const show = () => { ul.innerHTML = res.map((r, i) => `<li role="option" id="${k}-o${i}" data-i="${i}" aria-selected="${i === cur}">${esc(r[0] ? r[0] + ' ' : '')}${r[0] ? `<small>${esc(r[1].split(' ')[0])}</small>` : esc(r[1])} <small>${esc(r[2])}</small></li>`).join('') || '<li>കണ്ടെത്തിയില്ല. അടുത്തുള്ള പട്ടണം നോക്കുക.</li>'; ul.hidden = false; inp.setAttribute('aria-expanded', 'true'); if (res.length) inp.setAttribute('aria-activedescendant', `${k}-o${cur}`); };
  inp.oninput = () => {
    const q = inp.value.trim().toLowerCase(); f.place = null; keep(); if (!q) return close();
    const a = [], b = []; for (const r of places) { const n = r[1].toLowerCase(); if (r[0].startsWith(q) || n.split(' ').some(w => w.startsWith(q)) || n.startsWith(q)) a.push(r); else if (q.length > 2 && (n.includes(q) || r[0].includes(q))) b.push(r); if (a.length > 11) break; }
    res = [...a, ...b].slice(0, 12); cur = 0; show();
  };
  inp.onfocus = () => inp.select();
  inp.onkeydown = v => { if (ul.hidden) return; if (v.key === 'ArrowDown' || v.key === 'ArrowUp') { v.preventDefault(); cur = J.mod(cur + (v.key === 'ArrowDown' ? 1 : -1), res.length || 1); show(); $(`${k}-o${cur}`)?.scrollIntoView({ block: 'nearest' }); } else if (v.key === 'Enter') { v.preventDefault(); pick(cur); } else if (v.key === 'Escape') close(); };
  ul.onpointerdown = v => v.preventDefault();
  ul.onclick = v => { const l = v.target.closest('[data-i]'); if (l) pick(+l.dataset.i); };
  inp.onblur = () => { if (!ul.hidden && res.length && !f.place) pick(cur); close(); };
}
function read(k) {
  const f = F[k], who = TI[k] ? TI[k] + ': ' : '', p = f.place, n = new Date(Date.UTC(f.y, f.m - 1, f.d));
  if (!(f.y >= 1850 && f.y <= 2100)) throw who + 'വർഷം നാലക്കത്തിൽ നൽകുക (1850 മുതൽ 2100 വരെ).';
  if (n.getUTCDate() !== f.d) throw who + `${X.gmon[f.m - 1]} മാസത്തിൽ ${f.d}-ആം തീയതി ഇല്ല. തീയതി പരിശോധിക്കുക.`;
  if (!p) throw who + 'ജനിച്ച സ്ഥലം പട്ടികയിൽ നിന്ന് തിരഞ്ഞെടുക്കുക.';
  if (!(Math.abs(p.lat) <= 65 && Math.abs(p.lng) <= 180)) throw who + 'അക്ഷാംശം -65 മുതൽ 65 വരെയും രേഖാംശം -180 മുതൽ 180 വരെയും ആകണം.';
  const c = J.chart({ y: f.y, m: f.m, d: f.d, h: f.h % 12 + 12 * f.ap, mi: f.mi, lat: p.lat, lng: p.lng, tz: p.tz }); c.f = structuredClone(f); return c;
}
function store(f) {
  if (/^ഉദാഹരണം/.test(f.name)) return; const key = x => [x.name, x.d, x.m, x.y, x.h, x.mi, x.ap].join();
  saved = [structuredClone(f), ...saved.filter(x => key(x) !== key(f))].slice(0, 40); ls.set('jathakam-saved', saved);
}

// ---------- രാശിചക്രം ----------
const POS = ['1/2', '1/3', '1/4', '2/4', '3/4', '4/4', '4/3', '4/2', '4/1', '3/1', '2/1', '1/1'];
function wheel(c, nav, mid, sm) {
  const cell = Array.from({ length: 12 }, () => []); cell[nav ? c.lagna.nav : c.lagna.sign].push('La');
  c.planets.forEach(p => cell[nav ? p.nav : p.sign].push(p.p)); if (c.mandi) cell[nav ? c.mandi.nav : c.mandi.sign].push('Gu');
  return `<div class="chart${sm ? ' sm' : ''}">${cell.map((a, i) => `<div style="grid-area:${POS[i]}"${a.includes('La') ? ' class="lg"' : ''}>${glyph(ZP[i])}<small>${X.sign[i]}</small><b${a.length > 4 ? ' class="many"' : ''}>${a.map(disc).join('')}</b></div>`).join('')}<div class="mid">${mid}</div></div>`;
}
const cls = v => 'bmg'[v], G3 = ['അധമം', 'മദ്ധ്യമം', 'ഉത്തമം'];
const mid = c => `<span class="big">${X.star[c.star.i]}</span><span>${X.sign[c.rasi]} കൂറ്</span><span>${X.sign[c.lagna.sign]} ലഗ്നം</span>`;

// ---------- ജാതകഫലം ----------
function houseText(c, i) {
  const sg = (c.lagna.sign + i) % 12, l = J.LORD[sg], lp = c.P[l], occ = c.planets.filter(p => p.house === i + 1).map(p => p.p), sav = c.av.sav[sg];
  const wax = c.tithi >= 5 && c.tithi < 20, good = occ.filter(p => ['Ju', 'Ve', 'Me'].includes(p) || (p === 'Mo' && wax)), bad = occ.filter(p => !good.includes(p));
  let t = `${X.lordIn[lp.house - 1]}.`;
  if (lp.dig === 'ex' || lp.dig === 'own') t += ` ഭാവാധിപന് നല്ല ബലമുണ്ട് (${X.dig[lp.dig]}).`; if (lp.dig === 'de') t += ' ഭാവാധിപൻ നീചത്തിലായതിനാൽ കൂടുതൽ പരിശ്രമം വേണം.';
  if (good.length) t += ` ${good.map(p => X.planet[p]).join(', ')} ഇവിടെ നിൽക്കുന്നത് ശുഭകരം.`;
  if (bad.length) t += [3, 6, 11].includes(i + 1) ? ` ${bad.map(p => X.planet[p]).join(', ')} ഇവിടെ നിൽക്കുന്നത് പൊരുതി ജയിക്കാനുള്ള ശക്തി നൽകും.` : ` ${bad.map(p => X.planet[p]).join(', ')} ഇവിടെ നിൽക്കുന്നതിനാൽ ഈ മേഖലയിൽ ക്ഷമയും ശ്രദ്ധയും വേണം.`;
  const lev = sav >= 30 ? ['ശക്തം', 'g'] : sav >= 25 ? ['ശരാശരി', 'm'] : ['ദുർബലം', 'b'];
  return `<div><h3>${X.house[i][0]}: ${X.house[i][1]}</h3><p class="small">${X.sign[sg]} രാശി. അധിപൻ ${X.planet[l]}, ${lp.house}-ആം ഭാവത്തിൽ.</p><p>${t}</p><div class="bar"><i style="width:${Math.min(100, sav / 45 * 100)}%"></i></div><p class="small">അഷ്ടകവർഗ്ഗബലം ${sav}: <span class="${lev[1]}">${lev[0]}</span></p></div>`;
}
function dashaHTML(c) {
  const now = Date.now(), end = c.ms + 100 * 365.25 * DAY, sp = end - c.ms, age = t => Math.floor((t - c.ms) / (365.25 * DAY));
  return c.dasha.filter(d => d.s < end).map(d => {
    const on = d.s <= now && now < d.e, l = (d.s - c.ms) / sp * 100, w = Math.min(100 - l, (d.e - d.s) / sp * 100), p = c.P[d.p];
    return `<details class="ds${on ? ' now' : ''}"${on ? ' open' : ''}><summary><strong>${X.dasa[d.p]}</strong><span class="track"><i class="${d.p}" style="left:${l}%;width:${w}%"></i></span><span class="yrs">${fmy(d.s)} മുതൽ ${fmy(d.e)} വരെ, പ്രായം ${age(d.s)} മുതൽ ${age(d.e)}${on ? '. ഇപ്പോൾ നടക്കുന്നു' : ''}</span></summary><div><p>${X.dasaTxt[d.p]} ജാതകത്തിൽ ${X.planet[d.p]} ${p.house}-ആം ഭാവത്തിൽ നിൽക്കുന്നതിനാൽ ${X.house[p.house - 1][1]} എന്നീ കാര്യങ്ങൾ ഈ കാലത്ത് പ്രധാനമാകും.${['ex', 'own'].includes(p.dig) ? ' ഗ്രഹത്തിന് നല്ല ബലമുള്ളതിനാൽ ഗുണഫലം കൂടും.' : p.dig === 'de' ? ' ഗ്രഹം നീചത്തിലായതിനാൽ ക്ഷമ വേണം.' : ''}</p><ul>${d.sub.map(s => `<li${s.s <= now && now < s.e ? ' class="on"' : ''}>${X.planet[s.p]} അപഹാരം: ${fdate(s.e)} വരെ</li>`).join('')}</ul></div></details>`;
  }).join('');
}
function nowHTML(c) {
  const now = Date.now(), t = J.transit(now), sa = J.mod(t.Sa - c.rasi, 12) + 1, ju = J.mod(t.Ju - c.rasi, 12) + 1, ss = J.sadeSati(c.rasi, now), d = c.dasha.find(x => x.s <= now && now < x.e), s = d?.sub.find(x => x.s <= now && now < x.e), out = [];
  if (d && s) out.push(`<li><strong>${X.dasa[d.p]}, ${X.planet[s.p]} അപഹാരം.</strong> അപഹാരം ${fdate(s.e)} വരെ. ${X.dasaTxt[d.p]}</li>`);
  const st = [12, 1, 2].includes(sa) ? `<span class="m">ഏഴരശ്ശനി നടക്കുന്നു.</span> അധ്വാനവും ക്ഷമയും കൂടുതൽ വേണ്ട കാലം.` : sa === 8 ? `<span class="m">അഷ്ടമശനി.</span> ആരോഗ്യത്തിലും പണമിടപാടിലും ശ്രദ്ധ വേണം.` : [4, 7, 10].includes(sa) ? `<span class="m">കണ്ടകശനി.</span> വീട്, ബന്ധം, ജോലി എന്നിവയിൽ സമ്മർദ്ദം വരാം.` : [3, 6, 11].includes(sa) ? '<span class="g">ശനി അനുകൂലം.</span> പരിശ്രമത്തിന് ഫലം കിട്ടും.' : 'ശനി സമ്മിശ്രഫലം നൽകുന്ന സ്ഥാനത്ത്.';
  out.push(`<li><strong>ശനി ${X.signIn[t.Sa]}, കൂറിൽ നിന്ന് ${sa}-ആം രാശി.</strong> ${st}</li>`);
  out.push(`<li><strong>വ്യാഴം ${X.signIn[t.Ju]}, കൂറിൽ നിന്ന് ${ju}-ആം രാശി.</strong> ${[2, 5, 7, 9, 11].includes(ju) ? '<span class="g">വ്യാഴം അനുകൂലം.</span> ശുഭകാര്യങ്ങൾക്ക് നല്ല കാലം.' : 'വലിയ തീരുമാനങ്ങൾ ആലോചിച്ചു മാത്രം എടുക്കുക.'}</li>`);
  if (ss) out.push(`<li><strong>${ss.s > now ? 'അടുത്ത ഏഴരശ്ശനി' : 'ഇപ്പോഴത്തെ ഏഴരശ്ശനി'}:</strong> ഏകദേശം ${fmy(ss.s)} മുതൽ ${fmy(ss.e)} വരെ.</li>`);
  return out.join('');
}
function chText(c) {
  const v = J.chovva(c); if (!v.raw) return `ചൊവ്വ ലഗ്നാൽ ${v.h}-ആം ഭാവത്തിലാണ്. <span class="g">ചൊവ്വാദോഷമില്ല.</span>`;
  return `ചൊവ്വ ലഗ്നാൽ ${v.h}-ആം ഭാവത്തിലാണ്. ${v.eased ? `ചൊവ്വ ${X.dig[c.P.Ma.dig]}ത്തിൽ ആയതിനാൽ ദോഷം കുറയുന്നു. ` : ''}<span class="${v.lvl === 2 ? 'b' : v.lvl ? 'm' : 'g'}">${v.lvl === 2 ? 'ചൊവ്വാദോഷമുണ്ട്.' : v.lvl ? 'ചെറിയ തോതിൽ ചൊവ്വാദോഷം.' : 'ദോഷം കണക്കാക്കേണ്ടതില്ല.'}</span>`;
}
function report(c) {
  const f = c.f, b = c.b, k = c.kollam, st = c.star.i, lagL = J.LORD[c.lagna.sign], rl = J.LORD[c.rasi], tz = b.tz, ys = J.yogas(c), dig = p => [X.dig[p.dig], p.retro ? 'വക്രം' : '', p.comb ? 'മൗഢ്യം' : ''].filter(Boolean).join(', ');
  const bnd = [], e = c.lagna.lon % 30, sf = c.star.frac * 40 / 3; if (e < 1 || e > 29) bnd.push(`ലഗ്നം രാശി മാറുന്നതിന് തൊട്ടടുത്താണ് (${X.sign[c.lagna.sign]} ${dms(c.lagna.lon)}). ജനനസമയം 4 മിനിറ്റ് മാറിയാൽ ലഗ്നം മാറാം`); if (sf < .15 || sf > 13.183) bnd.push('ചന്ദ്രൻ നക്ഷത്രം മാറുന്ന സമയത്തിന് അടുത്താണ്. സമയം അല്പം മാറിയാൽ നാൾ മാറാം');
  const t = c.tithi, T = t === 14 ? 'പൗർണ്ണമി' : t === 29 ? 'അമാവാസി' : `${t < 15 ? 'ശുക്ലപക്ഷം' : 'കൃഷ്ണപക്ഷം'} ${X.tithi[t % 15]}`;
  const rows = [{ p: 'La', lon: c.lagna.lon, sign: c.lagna.sign, house: 1, nak: c.lagna.nak, n: '' }, ...c.planets.map(p => ({ ...p, n: dig(p) })), ...(c.mandi ? [{ p: 'Gu', ...c.mandi, n: '' }] : [])];
  const fx = o => Object.entries(o).map(([a, v]) => `<div><dt>${a}</dt><dd>${v}</dd></div>`).join('');
  return `<section class="band" id="r-main"><div class="wrap"><h2>${esc(f.name || 'ജാതകം')}</h2><p>${b.d} ${X.gmon[b.m - 1]} ${b.y}, ${part(b.h)} ${b.h % 12 || 12}:${p2(b.mi)}. ${esc(f.place.name)}.</p>
  <dl class="facts key">${[['നക്ഷത്രം', `${X.star[st]}<br>പാദം ${c.star.pada}`, STAR, '#a8102e'], ['കൂറ്', X.sign[c.rasi], ZP[c.rasi], '#1b6e3f'], ['ലഗ്നം', X.sign[c.lagna.sign], ZP[c.lagna.sign], '#b34700']].map(([a, v, g, k]) => `<div style="--k:${k}"><dt>${a}</dt><dd>${v}</dd>${glyph(g)}</div>`).join('')}</dl>
  ${bnd.length ? `<p class="warn"><strong>ജനനസമയം ഉറപ്പാക്കുക.</strong> ${bnd.join('. ')}.</p>` : ''}</div></section>
  <section class="band tint" id="r-panch"><div class="wrap"><h2>ജനനദിവസത്തെ പഞ്ചാംഗം</h2><dl class="facts">${fx({ ...(k ? { 'കൊല്ലവർഷം': `${k.year} ${X.sign[k.month]} ${k.day}` } : {}), 'ആഴ്ച': X.week[c.wd] + (c.before ? ' (ഉദയത്തിനു മുമ്പ്)' : ''), 'തിഥി': T, 'നിത്യയോഗം': X.yoga[c.yoga], 'കരണം': X.karana[c.karana], ...(c.sun ? { 'സൂര്യോദയം': ftime(c.sun.rise, tz), 'അസ്തമയം': ftime(c.sun.set, tz), 'ഉദയാൽപ്പരം': `${Math.floor(c.naz)} നാഴിക ${Math.floor(c.naz % 1 * 60)} വിനാഴിക` } : {}), 'ഗണം': X.gana[J.GANA[st]], 'യോനി (മൃഗം)': X.yoni[J.YONI[st]], 'വൃക്ഷം': X.tree[st], 'നക്ഷത്രദേവത': X.god[st], 'അയനാംശം (ലാഹിരി)': dms(c.ay), 'ലഗ്നാധിപന്റെ രത്നം': X.gem[lagL], 'അനുകൂല നിറം': X.color[lagL] })}</dl></div></section>
  <section class="band" id="r-grahas"><div class="wrap"><div class="two even"><div><h2>രാശിചക്രം</h2>${wheel(c, 0, `<span class="big">രാശി</span>`, 1)}</div><div><h2>നവാംശം</h2>${wheel(c, 1, `<span class="big">നവാംശം</span>`, 1)}</div></div>
  <h2 style="margin-top:36px">ഗ്രഹനില വിശദമായി</h2><table class="stack"><thead><tr><th>ഗ്രഹം</th><th>രാശി</th><th>സ്ഫുടം</th><th>നക്ഷത്രം, പാദം</th><th>ഭാവം</th><th>സ്ഥിതി</th><th>കാരകത്വം</th></tr></thead><tbody>${rows.map(r => `<tr><td>${disc(r.p)}<strong>${X.planet[r.p]}</strong></td><td>${X.sign[r.sign]}</td><td>${dms(r.lon)}</td><td>${X.star[r.nak.i]} ${r.nak.pada}</td><td>${r.house}</td><td>${r.n}</td><td>${X.about[r.p]}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="band tint" id="r-swabhavam"><div class="wrap"><h2>സ്വഭാവവും വ്യക്തിത്വവും</h2><div class="two even"><div><h3>${X.sign[c.lagna.sign]} ലഗ്നം</h3><p>${X.lagnaTxt[c.lagna.sign]}</p></div><div><h3>${X.star[st]} നക്ഷത്രം</h3><p>${X.starTxt[st]}</p></div></div></div></section>
  <section class="band" id="r-ippol"><div class="wrap"><h2>ഇപ്പോഴത്തെ കാലം</h2><ul class="plain">${nowHTML(c)}</ul></div></section>
  <section class="band tint" id="r-dasha"><div class="wrap"><h2>ദശാകാലം</h2><p>ജനനം മുതൽ 100 വയസ്സു വരെ. ഓരോ വരിയിലും തൊട്ടാൽ ഫലവും അപഹാരങ്ങളും കാണാം. ജനനസമയത്ത് ${X.dasa[c.dasha[0].p]} ബാക്കി ${((c.dasha[0].e - c.ms) / (365.25 * DAY)).toFixed(1)} വർഷം.</p>${dashaHTML(c)}</div></section>
  <section class="band" id="r-bhavam"><div class="wrap"><h2>12 ഭാവഫലം</h2><div class="houses">${X.house.map((_, i) => houseText(c, i)).join('')}</div></div></section>
  <section class="band tint" id="r-yogam"><div class="wrap two even"><div><h2>യോഗങ്ങൾ</h2><ul class="plain">${ys.map(y => `<li><strong class="${X.yogaTxt[y][2] ? 'g' : 'm'}">${X.yogaTxt[y][0]}.</strong> ${X.yogaTxt[y][1]}</li>`).join('')}</ul></div><div><h2>ദോഷങ്ങൾ</h2><ul class="plain"><li><strong>ചൊവ്വാദോഷം.</strong> ${chText(c)}</li><li><strong>പാപദോഷം.</strong> ആകെ ${J.papa(c).total}. വിവാഹപ്പൊരുത്തത്തിൽ പങ്കാളിയുടേതുമായി താരതമ്യം ചെയ്യാനുള്ള എണ്ണമാണിത്.</li></ul></div></div></section>
  <section class="band" id="r-nalukal"><div class="wrap">${starsHTML(c, f.sex)}</div></section>`;
}
// ---------- ചേരുന്ന, ചേരാത്ത നാളുകൾ ----------
function starsHTML(me, sex) {
  const L = J.allStars(me, sex), split = i => L.filter(x => x.i === i).length > 1, nm = m => v => m.items.filter(x => x.v === v).map(x => X.por[x.k][0].split(' ')[0]).join(', ');
  const row = x => {
    const m = x.m, f = nm(m), tone = !x.ok ? 'b' : m.verdict === 2 ? 'g' : 'm', bad = [m.items[8].v ? '' : 'മദ്ധ്യമരജ്ജു ദോഷം', m.items[9].v ? '' : 'വേധദോഷം'].filter(Boolean).join(', ');
    return `<details class="nl"><summary><strong>${X.star[x.i]}</strong><span class="${tone} pc">${m.pct}%</span><span class="small nk">${X.sign[x.rasi]} കൂറ്${split(x.i) ? `, പാദം ${x.padas.join(', ')}` : ''}${bad ? `. <span class="b">${bad}</span>` : x.ok ? `. <span class="${tone}">${G3[m.verdict]}</span>` : ''}</span><span class="bar"><i class="${tone}" style="width:${m.pct}%"></i></span></summary><p>${[['ഉത്തമം', 2], ['മദ്ധ്യമം', 1], ['ചേരാത്തത്', 0]].map(([t, v]) => f(v) ? `<strong>${t}:</strong> ${f(v)}.` : '').join(' ')}</p></details>`;
  };
  const ok = L.filter(x => x.ok), no = L.filter(x => !x.ok), other = sex === 'm' ? 'സ്ത്രീയുടെ' : 'പുരുഷന്റെ', n = a => new Set(a.map(x => x.i)).size;
  const best = ok.filter((x, k) => ok.findIndex(o => o.i === x.i) === k).slice(0, 3).map(x => `${X.star[x.i]} (${x.m.pct}%)`).join(', ');
  return `<p class="nlead">${sex === 'm' ? 'പുരുഷൻ' : 'സ്ത്രീ'}, ${X.star[me.star.i]} നാൾ, ${X.sign[me.rasi]} കൂറ്. ${other} ഏതു നാളാണ് ചേരുക എന്നാണ് താഴെ.${best ? ` <strong>ഏറ്റവും ചേരുന്നവ: ${best}.</strong>` : ''}</p>
  <div class="two even nls"><div class="ok"><h2>ചേരുന്ന നാളുകൾ (${n(ok)})</h2>${ok.map(row).join('')}</div><div class="no"><h2>ചേരാത്ത നാളുകൾ (${n(no)})</h2>${no.map(row).join('')}</div></div>
  <p class="small" style="margin-top:18px">ശതമാനം പത്തു പൊരുത്തത്തിൽ കിട്ടിയ എണ്ണമാണ്. രണ്ടു കൂറിൽ വരുന്ന നാളുകൾ പാദം അനുസരിച്ച് വേറെ കാണിക്കുന്നു, അതിനാൽ ചില നാളുകൾ രണ്ടു പട്ടികയിലും വരാം. പാപസാമ്യവും ചൊവ്വാദോഷവും നോക്കാൻ രണ്ടുപേരുടെയും ജാതകം വേണം.</p>`;
}
function drawN() {
  const f = F.N, me = { star: { i: f.i }, rasi: J.koor(f.i, f.p) };
  $('fN').innerHTML = `<div class="nf"><div class="f" role="radiogroup" aria-label="പുരുഷൻ അല്ലെങ്കിൽ സ്ത്രീ"><span class="lb">ആരുടെ നാൾ?</span><div class="row half"><label class="seg"><input type="radio" name="N-sex" id="N-sm" value="m"${f.sex === 'm' ? ' checked' : ''}>പുരുഷൻ</label><label class="seg"><input type="radio" name="N-sex" id="N-sf" value="f"${f.sex === 'f' ? ' checked' : ''}>സ്ത്രീ</label></div></div>
  <div class="f"><label for="N-i">നാൾ</label><select id="N-i">${opt(0, 26, f.i, i => X.star[i])}</select></div>
  <div class="f"><label for="N-p">പാദം</label><select id="N-p">${opt(1, 4, f.p, p => `${p} (${X.sign[J.koor(f.i, p)]} കൂറ്)`)}</select></div></div><p class="small" style="margin:0">നാളോ പാദമോ അറിയില്ലെങ്കിൽ <a href="#jathakam">ജാതകം തയ്യാറാക്കിയാൽ</a> അറിയാം.</p>`;
  const set = (k, v, id) => { f[k] = v; keep(); drawN(); $(id).focus(); };
  for (const s of ['sm', 'sf']) $('N-' + s).onchange = e => set('sex', e.target.value, 'N-' + s);
  $('N-i').onchange = e => set('i', +e.target.value, 'N-i'); $('N-p').onchange = e => set('p', +e.target.value, 'N-p');
  $('outN').innerHTML = starsHTML(me, f.sex);
}
const LINKS = [['main', 'ചുരുക്കം'], ['panch', 'പഞ്ചാംഗം'], ['grahas', 'ഗ്രഹനില'], ['swabhavam', 'സ്വഭാവം'], ['ippol', 'ഇപ്പോൾ'], ['dasha', 'ദശ'], ['bhavam', 'ഭാവഫലം'], ['yogam', 'യോഗം, ദോഷം'], ['nalukal', 'ചേരുന്ന നാളുകൾ']];
const acts = k => `<section class="band" data-x><div class="wrap acts" style="margin-top:0"><button type="button" class="pdf" data-dl="${k}" hidden>PDF ഡൗൺലോഡ് ചെയ്യുക</button><span class="dlmsg" role="status"></span>${k === 'A' ? '<button type="button" id="toM">ഈ ആളുടെ പൊരുത്തം നോക്കുക</button>' : ''}</div></section>`;
function runA(scroll) {
  let c; try { c = read('A'); } catch (x) { $('errA').textContent = typeof x === 'string' ? x : 'കണക്കാക്കാൻ കഴിഞ്ഞില്ല. വിവരങ്ങൾ പരിശോധിക്കുക.'; if (typeof x !== 'string') console.error(x); return; }
  $('errA').textContent = ''; shown.A = c;
  $('heroChart').innerHTML = wheel(c, 0, mid(c)) + `<div class="acts" data-x><button type="button" class="pdf" data-dl="A" hidden>PDF ഡൗൺലോഡ് ചെയ്യുക</button><span class="dlmsg" role="status"></span></div>`;
  $('outA').innerHTML = `<div class="band links" data-x>${LINKS.map(l => `<a href="#" data-to="r-${l[0]}">${l[1]}</a>`).join('')}</div>${report(c)}${acts('A')}`;
  $('toM').onclick = () => { const k = c.f.sex === 'm' ? 'G' : 'B'; F[k] = structuredClone(c.f); keep(); draw(k); location.hash = 'porutham'; };
  showDl(); if (scroll) $('heroChart').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

// ---------- പൊരുത്തഫലം ----------
function why(x, g, b) {
  const d = x.d, S = X.sign;
  switch (x.k) {
    case 'dinam': return `സ്ത്രീയുടെ നാളിൽ നിന്ന് പുരുഷന്റെ നാൾ ${d.n}-ആമത്. 9 കൊണ്ട് ഹരിച്ചാൽ ശിഷ്ടം ${d.m9}. ശിഷ്ടം 3, 5, 7 ആയാൽ ദോഷം.`;
    case 'ganam': return `പുരുഷൻ ${X.gana[d.gg]}, സ്ത്രീ ${X.gana[d.bg]}.`;
    case 'mahendram': return `എണ്ണം ${d.n}. 4, 7, 10, 13, 16, 19, 22, 25 വന്നാൽ ഉത്തമം.`;
    case 'deergham': return `എണ്ണം ${d.n}. 13-ൽ കൂടിയാൽ ഉത്തമം, 8 മുതൽ 13 വരെ മദ്ധ്യമം.`;
    case 'yoni': return `പുരുഷൻ ${X.yoni[d.gy]} (${d.gm ? 'പുരുഷയോനി' : 'സ്ത്രീയോനി'}), സ്ത്രീ ${X.yoni[d.by]} (${d.bm ? 'പുരുഷയോനി' : 'സ്ത്രീയോനി'}). ${d.foe ? 'ഈ മൃഗങ്ങൾ ശത്രുക്കളാണ്.' : 'മൃഗങ്ങൾ തമ്മിൽ ശത്രുതയില്ല.'}`;
    case 'rasi': return d.r === 1 ? 'രണ്ടുപേരും ഒരേ കൂറ്.' + (d.same ? ' നാളും ഒന്നായതിനാൽ മദ്ധ്യമം.' : '') : `സ്ത്രീയുടെ കൂറിൽ (${S[b.rasi]}) നിന്ന് പുരുഷന്റെ കൂറ് (${S[g.rasi]}) ${d.r}-ആമത്. 7 മുതൽ 12 വരെ ഉത്തമം.`;
    case 'adhipan': return d.gl === d.bl ? `രണ്ടു കൂറിന്റെയും അധിപൻ ${X.planet[d.gl]}.` : `അധിപന്മാർ ${X.planet[d.gl]}, ${X.planet[d.bl]}. ${['ഇവർ തമ്മിൽ ശത്രുത.', 'ഇവർ തമ്മിൽ സമഭാവം.', 'ഇവർ തമ്മിൽ സൗഹൃദം.'][x.v]}`;
    case 'vasyam': return x.v ? `${S[g.rasi]}, ${S[b.rasi]} കൂറുകൾ തമ്മിൽ വശ്യമുണ്ട്.` : `${S[g.rasi]}, ${S[b.rasi]} കൂറുകൾ തമ്മിൽ വശ്യമില്ല. ഇത് അധികഗുണം മാത്രമാണ്.`;
    case 'rajju': return d.mid ? 'രണ്ടു നാളും മദ്ധ്യമരജ്ജുവിൽ വരുന്നു. ഇത് പ്രധാന ദോഷമായി കരുതുന്നു.' : `മദ്ധ്യമരജ്ജു ദോഷമില്ല.${x.v === 1 ? ` എങ്കിലും രണ്ടും ${X.rajju[d.gr]} ആയതിനാൽ മദ്ധ്യമം.` : ''}`;
    case 'vedham': return x.v ? 'ഈ നാളുകൾ തമ്മിൽ വേധമില്ല.' : 'ഈ നാളുകൾ പരസ്പരം വേധനാളുകളാണ്. ഇത് പ്രധാന ദോഷമായി കരുതുന്നു.';
  }
}
function matchHTML(g, b) {
  const m = J.match(g, b), ng = esc(g.f.name || 'പുരുഷൻ'), nb = esc(b.f.name || 'സ്ത്രീ'), PT = { La: 'ലഗ്നാൽ', Mo: 'ചന്ദ്രാൽ', Ve: 'ശുക്രാൽ' };
  const warn = (m.papa.v < 2) + (m.chovva.v < 2) + (m.sandhi.length > 0), num = n => String(n).replace('.5', '½').replace(/^0½/, '½');
  const V = m.stop ? ['പ്രധാന ദോഷമുണ്ട്, വിദഗ്ദ്ധാഭിപ്രായം വേണം', 'b'] : m.verdict === 2 ? [warn ? 'നക്ഷത്രപ്പൊരുത്തം ഉത്തമം, മറ്റു ചിലത് ശ്രദ്ധിക്കണം' : 'ഉത്തമ പൊരുത്തം', 'g'] : m.verdict ? ['മദ്ധ്യമ പൊരുത്തം', 'm'] : ['പൊരുത്തം കുറവാണ്', 'b'];
  const good = m.items.filter(x => x.v === 2).map(x => X.por[x.k][0]), bad = m.items.filter(x => !x.v).map(x => X.por[x.k][0]);
  const pcell = r => r.hits.map(h => `${X.planet[h.p]} ${h.h}`).join(', ') || 'ഇല്ല';
  const pv = ['സ്ത്രീജാതകത്തിൽ പാപം കൂടുതലാണ്. പാപസാമ്യം കുറവ്.', m.papa.g.total > m.papa.b.total ? 'പുരുഷജാതകത്തിൽ പാപം കൂടുതലാണ്. പൊതുവെ സ്വീകാര്യം, എങ്കിലും ഒന്നു കൂടി നോക്കുന്നത് നല്ലത്.' : 'സ്ത്രീജാതകത്തിൽ പാപം അല്പം കൂടുതലാണ്. മദ്ധ്യമമായി കരുതാം.', 'പാപം ഏകദേശം തുല്യമാണ്. പാപസാമ്യമുണ്ട്.'][m.papa.v];
  const cv = ['ഒരാൾക്കു മാത്രം ചൊവ്വാദോഷമുള്ളതിനാൽ പൊരുത്തക്കേടായി കരുതുന്നു.', 'ഒരാൾക്കു മാത്രം ചെറിയ ദോഷം. മദ്ധ്യമം.', J.chovva(g).lvl ? 'രണ്ടുപേർക്കും ദോഷമുള്ളതിനാൽ പരസ്പരം പരിഹരിക്കപ്പെടുന്നു.' : 'രണ്ടുപേർക്കും കാര്യമായ ചൊവ്വാദോഷമില്ല.'][m.chovva.v];
  return `<section class="band" id="m-main"><div class="wrap score">${lotus(m, num(m.score))}<div><p class="verd ${V[1]}">${V[0]}</p><p class="pct"><strong>${m.pct}%</strong> നക്ഷത്രപ്പൊരുത്തം</p><p>${ng} (${X.star[g.star.i]}, ${X.sign[g.rasi]} കൂറ്), ${nb} (${X.star[b.star.i]}, ${X.sign[b.rasi]} കൂറ്).</p>${good.length ? `<p><strong>ചേരുന്നവ:</strong> ${good.join(', ')}.</p>` : ''}${bad.length ? `<p><strong>ചേരാത്തവ:</strong> ${bad.join(', ')}.</p>` : ''}<div class="acts" data-x><button type="button" class="pdf" data-dl="M" hidden>PDF ഡൗൺലോഡ് ചെയ്യുക</button><span class="dlmsg" role="status"></span></div></div></div></section>
  <section class="band tint"><div class="wrap"><h2>പത്തു പൊരുത്തം</h2>${m.items.map(x => `<div class="pr"><div><h3>${X.por[x.k][0]}</h3><p>${X.por[x.k][1]}. <span class="small">${why(x, g, b)}</span></p></div><div><span class="${cls(x.v)}">${x.k === 'vasyam' && !x.v ? 'ഇല്ല' : G3[x.v]}</span><div class="bar"><i class="${cls(x.v)}" style="width:${x.v * 50}%"></i></div></div></div>`).join('')}</div></section>
  <section class="band"><div class="wrap"><h2>പാപസാമ്യം</h2><p class="${cls(m.papa.v)}">${pv}</p><table><thead><tr><th>എവിടെനിന്ന്</th><th>പുരുഷൻ: ഗ്രഹം, ഭാവം</th><th>സ്ത്രീ: ഗ്രഹം, ഭാവം</th></tr></thead><tbody>${m.papa.g.rows.map((r, i) => `<tr><td>${PT[r.r]}</td><td>${pcell(r)}<br><strong>${r.pts}</strong></td><td>${pcell(m.papa.b.rows[i])}<br><strong>${m.papa.b.rows[i].pts}</strong></td></tr>`).join('')}<tr><td><strong>ആകെ</strong></td><td><strong>${m.papa.g.total}</strong></td><td><strong>${m.papa.b.total}</strong></td></tr></tbody></table></div></section>
  <section class="band tint"><div class="wrap two even"><div><h2>ചൊവ്വാദോഷം</h2><p class="${cls(m.chovva.v)}">${cv}</p><ul class="plain"><li><strong>പുരുഷൻ.</strong> ${chText(g)}</li><li><strong>സ്ത്രീ.</strong> ${chText(b)}</li></ul></div><div><h2>ദശാസന്ധി</h2><p>രണ്ടുപേരുടെയും ദശ ഒരേ സമയത്ത് (6 മാസത്തിനുള്ളിൽ) മാറുന്നത് ഒഴിവാക്കണമെന്നാണ് വിശ്വാസം.</p>${m.sandhi.length ? `<ul class="plain">${m.sandhi.map(s => `<li><strong class="m">${fmy(Math.min(s.g.e, s.b.e))}.</strong> പുരുഷന്റെ ${X.dasa[s.g.p]}യും സ്ത്രീയുടെ ${X.dasa[s.b.p]}യും ${s.gap} ദിവസത്തെ വ്യത്യാസത്തിൽ തീരുന്നു.${Math.max(s.g.e, s.b.e) < Date.now() ? ' ഇത് കഴിഞ്ഞുപോയതാണ്.' : ''}</li>`).join('')}</ul>` : '<p class="g">ദശാസന്ധി ദോഷമില്ല.</p>'}</div></div></section>
  <section class="band"><div class="wrap two even"><div><h2>${ng}</h2>${wheel(g, 0, mid(g), 1)}</div><div><h2>${nb}</h2>${wheel(b, 0, mid(b), 1)}</div></div></section>${acts('M')}`;
}
function runM(scroll) {
  try { const g = read('G'), b = read('B'); $('errM').textContent = ''; $('outM').innerHTML = matchHTML(g, b); shown.M = [g, b]; showDl(); if (scroll) $('outM').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); return true; }
  catch (x) { $('errM').textContent = typeof x === 'string' ? x : 'കണക്കാക്കാൻ കഴിഞ്ഞില്ല. വിവരങ്ങൾ പരിശോധിക്കുക.'; if (typeof x !== 'string') console.error(x); }
}

// ---------- ഡൗൺലോഡ് ----------
const showDl = () => document.querySelectorAll('[data-dl]').forEach(b => { b.hidden = !dl; const s = b.closest('section[data-x]'); if (s && b.dataset.dl === 'M') s.hidden = !dl; });
const ERR = { declined: '', rate_limited: 'അല്പം കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.', host_unavailable: 'ഈ ആപ്പിൽ ഫയൽ സൂക്ഷിക്കാൻ കഴിയില്ല. ബ്രൗസറിൽ claude.ai തുറന്ന് ശ്രമിക്കുക.' };
let busy = false;
async function save(k, btn) {
  if (busy) return; busy = true; const old = btn.textContent, msg = btn.parentNode.querySelector('.dlmsg'); btn.textContent = 'PDF തയ്യാറാക്കുന്നു…'; msg.textContent = '';
  await new Promise(r => setTimeout(r, 30));
  try {
    const when = f => `${f.d} ${X.gmon[f.m - 1]} ${f.y}, ${part(f.h % 12 + 12 * f.ap)} ${f.h}:${p2(f.mi)}`, date = fdate(Date.now()), safe = s => String(s || '').replace(/[^\p{L}\p{M}\p{N}\u200c\u200d]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    const head = { date, foot: `കേരള ജാതകം. തയ്യാറാക്കിയത് ${date}`, note: document.querySelector('footer p').textContent }; let html, name;
    if (k === 'A') { const c = shown.A; Object.assign(head, { kind: 'ജാതകം', title: c.f.name || 'ജാതകം', sub: `${when(c.f)}. ${c.f.place.name}` }); html = report(c); name = `Jathakam-${safe(c.f.name) || c.f.y}`; }
    else { const [g, b] = shown.M, n = [g.f.name || 'പുരുഷൻ', b.f.name || 'സ്ത്രീ']; Object.assign(head, { kind: 'വിവാഹപ്പൊരുത്തം', title: n.join(', '), names: n, sub: `${when(g.f)}  |  ${when(b.f)}` }); html = matchHTML(g, b); name = `Porutham-${n.map(safe).join('-')}`; }
    const data = await window.makePDF(html, head); await dl.save({ filename: name + '.pdf', data }); msg.textContent = 'PDF തയ്യാറായി.';
  } catch (e) { if (!e?.code) console.error(e); msg.textContent = ERR[e?.code] ?? 'PDF ഡൗൺലോഡ് നടന്നില്ല. വീണ്ടും ശ്രമിക്കുക.'; }
  btn.textContent = old; busy = false;
}
// claude.ai-ക്കു പുറത്ത് (GitHub Pages മുതലായവ) ബ്രൗസറിന്റെ സാധാരണ ഡൗൺലോഡ്
const webDl = { async save({ filename, data }) { const a = document.createElement('a'), u = URL.createObjectURL(data); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } };
if (window.claude?.use) window.claude.use('downloads').then(d => { dl = d; showDl(); }).catch(() => {}); else dl = webDl;

// ---------- തുടക്കം ----------
document.addEventListener('click', e => {
  const a = e.target.closest('[data-to]'); if (a) { e.preventDefault(); $(a.dataset.to).scrollIntoView(); }
  const d = e.target.closest('[data-dl]'); if (d) save(d.dataset.dl, d);
});
$('fA').onsubmit = e => { e.preventDefault(); document.activeElement?.blur?.(); runA(true); if (!$('errA').textContent) { store(F.A); const c = shown.A; F.N = { sex: c.f.sex, i: c.star.i, p: c.star.pada }; keep(); redraw(); drawN(); } };
$('fM').onsubmit = e => { e.preventDefault(); document.activeElement?.blur?.(); if (runM(true)) { store(F.G); store(F.B); redraw(); } };
const redraw = () => Object.keys(BOX).forEach(draw);
$('keyT').tBodies[0].innerHTML = ['La', ...P9, 'Gu'].map(p => `<tr><td>${disc(p)}</td><td>${X.planet[p]}</td><td>${X.about[p]}</td></tr>`).join('');
const VIEWS = ['jathakam', 'porutham', 'nalukal', 'sahayam'];
function route() { const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'jathakam'; VIEWS.forEach(x => { $('v-' + x).hidden = x !== v; }); document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); scrollTo(0, 0); }
addEventListener('hashchange', route);
function start(d) { if (d?.F) F = { ...structuredClone(DEF), ...d.F }; redraw(); drawN(); runA(); runM(); route(); }
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
fetch('places.json').then(r => r.json()).then(p => { places = p; }).catch(() => {});
}
