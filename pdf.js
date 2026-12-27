// A4 PDF: സ്ക്രീനിലെ ഫലം (HTML) വായിച്ച് പേജുകളായി canvas-ൽ വരച്ച് PDF ആക്കുന്നു.
// ബ്രൗസർ തന്നെ മലയാളം വരയ്ക്കുന്നതിനാൽ കൂട്ടക്ഷരങ്ങൾ ശരിയായി വരും. പുറത്തുനിന്ന് ലൈബ്രറി വേണ്ട.
window.makePDF = async function (html, head) {
  const W = 794, H = 1123, M = 46, BOT = H - 58, CW = W - 2 * M, SC = 2.1, FF = "'ML Manjari','Noto Sans Malayalam',sans-serif";
  const RED = '#a8102e', INK = '#35070f', MUTE = '#74444c', LINE = '#e6c9a0', GOLD = '#f2b01e', TINT = '#fff1c4';
  const TONE = { g: '#1b7a43', m: '#a35a00', b: '#c0182f' };
  const PC = { Su: ['#e2570b', '#fff'], Mo: ['#d5dff0', '#22304f'], Ma: ['#c4202f', '#fff'], Me: ['#23803b', '#fff'], Ju: ['#f4bd16', '#3d2200'], Ve: ['#c8477f', '#fff'], Sa: ['#3c4a94', '#fff'], Ra: ['#5b4038', '#fff'], Ke: ['#8b6350', '#fff'], Gu: ['#24212b', '#fff'], La: ['#fff', RED] };
  await Promise.all(['400', '700'].flatMap(w => ['അ', 'A1'].map(t => document.fonts.load(`${w} 20px 'ML Manjari'`, t))));
  const cv = document.createElement('canvas'); cv.width = W * SC; cv.height = H * SC;
  const x = cv.getContext('2d'), doc = new DOMParser().parseFromString(html, 'text/html'), q = (s, e = doc) => e.querySelector(s), qa = (s, e = doc) => [...e.querySelectorAll(s)];
  let y, page, total = 0, real = false; const pages = [];
  const font = (s, b) => { x.font = `${b ? 700 : 400} ${s}px ${FF}`; };
  const box = (c, a, b, w, h, r = 0) => { x.fillStyle = c; x.beginPath(); r ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); x.fill(); };
  const put = (t, a, b, s, { c = INK, bold, al = 'left' } = {}) => { font(s, bold); x.fillStyle = c; x.textAlign = al; x.fillText(t, a, b); x.textAlign = 'left'; };

  const fit = (t, w, s, b) => { font(s, b); while (s > 8 && x.measureText(t).width > w) font(s -= .5, b); return s; };

  // ---- പേജ് ----
  const frieze = b => { box(RED, 0, b, W, 16); for (let i = 0; i < W; i += 26.5) { for (const [c, s] of [['#ffc52e', 1], ['#1b7a43', .5]]) { x.fillStyle = c; x.beginPath(); const m = i + 13.2, r = 12.5 * s, h = 15 * s; x.moveTo(m - r, b + 16); x.bezierCurveTo(m - r, b + 16 - h * .6, m - r * .4, b + 16 - h * .7, m, b + 16 - h); x.bezierCurveTo(m + r * .4, b + 16 - h * .7, m + r, b + 16 - h * .6, m + r, b + 16); x.fill(); } } };
  const flush = async () => {
    put(head.foot, M, H - 30, 11.5, { c: MUTE }); put(`പേജ് ${page} / ${total || ''}`, W - M, H - 30, 11.5, { c: MUTE, al: 'right' });
    if (real) { const bl = await new Promise(r => cv.toBlob(r, 'image/jpeg', .9)); pages.push(new Uint8Array(await bl.arrayBuffer())); }
  };
  const open = () => { page++; x.setTransform(SC, 0, 0, SC, 0, 0); x.textBaseline = 'alphabetic'; box('#fff', 0, 0, W, H); if (page > 1) { frieze(0); y = 44; } frieze(H - 16); };
  const need = async h => { if (y + h > BOT) { await flush(); open(); } };

  // ---- എഴുത്ത് ----
  const runs = (el, base = {}) => { const out = []; (function go(n, st) { for (const k of n.childNodes) { if (k.nodeType === 3) { if (k.data) out.push({ ...st, t: k.data }); } else if (k.tagName === 'BR') out.push({ ...st, br: 1, t: '' }); else if (!k.classList.contains('gr')) { const s = { ...st }; if (k.tagName === 'STRONG') s.bold = 1; for (const c in TONE) if (k.classList.contains(c)) { s.c = TONE[c]; s.bold = 1; } if (k.classList.contains('small')) s.c = MUTE; go(k, s); } } })(el, base); return out; };
  function wrap(rs, w, s) {
    const lines = [[]]; let cx = 0, gap = false;
    for (const r of rs) {
      if (r.br) { lines.push([]); cx = 0; gap = false; continue; }
      font(s, r.bold); const sp = x.measureText(' ').width;
      for (const tk of r.t.split(/(\s+)/)) { if (!tk) continue; if (/^\s+$/.test(tk)) { gap = true; continue; } const tw = x.measureText(tk).width; if (cx && gap && cx + sp + tw > w) { lines.push([]); cx = 0; } else if (cx && gap) cx += sp; lines.at(-1).push({ ...r, t: tk, x: cx }); cx += tw; gap = false; }
    }
    return lines;
  }
  const drawL = (ls, a, b, s, lh) => ls.forEach((l, i) => l.forEach(r => put(r.t, a + r.x, b + s + i * lh, s, { c: r.c, bold: r.bold })));
  async function para(el, { s = 14, a = M, w = CW, after = 7, base } = {}) { const lh = s * 1.6, ls = wrap(typeof el === 'string' ? [{ ...base, t: el }] : runs(el, base), w, s); for (const l of ls) { await need(lh); drawL([l], a, y, s, lh); y += lh; } y += after; }
  async function h2(t, keep = 90) { await need(46 + keep); y += 14; put(t, M, y + 20, 21, { c: RED, bold: 1 }); box(GOLD, M, y + 29, 46, 3); box(LINE, M + 46, y + 30, CW - 46, 1); y += 44; }
  const rule = () => { box(LINE, M, y, CW, .8); y += 8; };
  async function list(sel) { for (const li of qa(sel)) { const h = wrap(runs(li), CW, 14).length * 22.4; await need(h + 8); await para(li, { after: 3 }); rule(); } }

  // ---- ചിത്രങ്ങൾ ----
  const glyph = (d, a, b, w, c, al) => { x.save(); x.translate(a, b); x.scale(w / 24, w / 24); x.globalAlpha = al; x.strokeStyle = c; x.lineWidth = 1.7; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(d)); x.restore(); };
  const disc = (p, t, a, b, r) => { x.fillStyle = PC[p][0]; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); if (p === 'La') { x.strokeStyle = RED; x.lineWidth = 1.6; x.stroke(); } put(t, a, b + r * .36, r * .95, { c: PC[p][1], bold: 1, al: 'center' }); };
  const grp = e => ['La', 'Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke', 'Gu'].find(p => e.classList.contains(p));
  const POS = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]];
  function chart(el, a, b, w) {
    box(GOLD, a - 4, b - 4, w + 8, w + 8, 4); box('#fff', a - 2.5, b - 2.5, w + 5, w + 5, 3); box(RED, a, b, w, w, 2); const g = 2, c = (w - 10 + g) / 4;
    [...el.children].slice(0, 12).forEach((d, i) => {
      const cx = a + 5 + POS[i][0] * c, cy = b + 5 + POS[i][1] * c, s = c - g; box(d.classList.contains('lg') ? '#ffe08a' : '#fff', cx, cy, s, s);
      glyph(q('path', d).getAttribute('d'), cx + s * .66, cy + s * .66, s * .3, RED, .2); put(q('small', d).textContent, cx + 4, cy + 12, 10, { c: MUTE });
      const G = qa('.gr', d), per = G.length > 4 ? 4 : G.length > 2 ? Math.ceil(G.length / 2) : 2, rad = Math.min(11, s / per / 2 - 1.2), rows = Math.ceil(G.length / per);
      G.forEach((e, k) => { const r = Math.floor(k / per), n = Math.min(per, G.length - r * per); disc(grp(e), e.textContent, cx + s / 2 + (k % per - (n - 1) / 2) * (rad * 2 + 2), cy + 8 + s / 2 + (r - (rows - 1) / 2) * (rad * 2 + 2), rad); });
    });
    const ls = [...q('.mid', el).children]; ls.forEach((e, i) => put(e.textContent, a + w / 2, b + w / 2 + 6 + (i - (ls.length - 1) / 2) * 21, i ? 13 : 20, { c: '#fff', bold: !i, al: 'center' }));
  }
  function svg(el, a, b, w) { // താമര
    const vb = el.getAttribute('viewBox').split(' ').map(Number), k = w / vb[2], col = v => ({ 'var(--bad)': TONE.b, 'var(--mid)': TONE.m, 'var(--good)': TONE.g, 'var(--bg)': '#fff' })[v] || v;
    for (const e of el.children) {
      const A = n => e.getAttribute(n); x.save(); x.translate(a, b); x.scale(k, k); x.translate(-vb[0], -vb[1]);
      if (e.tagName === 'text') { font(+A('font-size'), 1); x.fillStyle = col(A('fill')); x.textAlign = { middle: 'center', start: 'left', end: 'right' }[A('text-anchor')]; x.fillText(e.textContent, +A('x') || 0, +A('y')); }
      else { let p; if (e.tagName === 'circle') { p = new Path2D(); p.arc(0, 0, +A('r'), 0, 7); } else { p = new Path2D(A('d')); x.rotate(parseFloat(A('transform').slice(7)) * Math.PI / 180); } x.globalAlpha = +(A('fill-opacity') || 1); x.fillStyle = col(A('fill')); x.fill(p); x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke(p); }
      x.restore();
    }
    return vb[3] * k;
  }
  function cover() {
    const g = x.createLinearGradient(0, 0, 0, 132); g.addColorStop(0, '#ffd347'); g.addColorStop(1, '#f5a912'); box(g, 0, 0, W, 132); frieze(132);
    x.save(); x.beginPath(); x.rect(0, 0, W, 132); x.clip(); x.translate(W - 150, 66); x.strokeStyle = '#d98200'; x.globalAlpha = .5; x.scale(.95, .95); const m = document.querySelector('.mandala'); for (const e of m.querySelectorAll('path')) { x.save(); x.rotate(parseFloat(e.getAttribute('transform').slice(7)) * Math.PI / 180); x.stroke(new Path2D(e.getAttribute('d'))); x.restore(); } x.restore();
    x.save(); x.translate(W - 182, 14); for (const e of document.querySelectorAll('.brand svg path')) { x.fillStyle = e.getAttribute('fill'); x.fill(new Path2D(e.getAttribute('d'))); } x.restore();
    put(head.kind, M, 42, 17, { c: RED, bold: 1 }); let s = 31; font(s, 1); while (s > 15 && x.measureText(head.title).width > W - 280) font(--s, 1); put(head.title, M, 80, s, { bold: 1 }); let t = 14.5; font(t); while (t > 9 && x.measureText(head.sub).width > W - 280) font(--t); put(head.sub, M, 108, t); y = 166;
  }
  async function table(t) {
    const R = [...t.rows], n = R[0].cells.length, cw = n === 7 ? [.17, .1, .085, .15, .07, .165, .26] : [.18, .41, .41], S = 12.5;
    for (const r of R) { const cs = [...r.cells].map((c, i) => wrap(runs(c, r.parentNode.tagName === 'THEAD' ? { c: MUTE, bold: 1 } : {}), cw[i] * CW - 6 - (q('.gr', c) ? 24 : 0), S)), h = Math.max(...cs.map(l => l.length)) * 18 + 8; await need(h + 4); let a = M; cs.forEach((l, i) => { const g = q('.gr', r.cells[i]); if (g) disc(grp(g), g.textContent, a + 9, y + 10, 9); drawL(l, a + (g ? 24 : 0), y + 1, S, 18); a += cw[i] * CW; }); y += h; box(LINE, M, y - 3, CW, .8); y += 2; }
  }
  const bar = (a, b, w, f, c) => { box(LINE, a, b, w, 6, 3); if (f > 0) box(c, a, b, w * f / 100, 6, 3); };
  const pct = e => parseFloat(e.style.width);
  async function two(els, fn) { for (let i = 0; i < els.length; i += 2) { const p = els.slice(i, i + 2), w = (CW - 26) / 2, hs = p.map(e => fn(e, 0, 0, w, true)); await need(Math.max(...hs) + 10); p.forEach((e, k) => fn(e, M + k * (w + 26), y, w)); y += Math.max(...hs) + 14; } }
  const block = (e, a, b, w, dry) => { // തലക്കെട്ട്, വാചകം, ബാർ
    let h = 0; for (const k of e.children) { if (k.classList.contains('bar')) { if (!dry) bar(a, b + h + 3, w, pct(k.firstChild), RED); h += 13; continue; } const hd = k.tagName === 'H3', s = hd ? 15 : k.className === 'small' ? 12 : 13, lh = s * 1.55, l = wrap(runs(k, hd ? { bold: 1 } : k.className === 'small' ? { c: MUTE } : {}), w, s); if (!dry) drawL(l, a, b + h, s, lh); h += l.length * lh + 3; } return h;
  };

  // ---- ജാതകം ----
  async function jathakam() {
    const ks = qa('.facts.key>div'), w = (CW - 20) / 3;
    ks.forEach((e, i) => { const a = M + i * (w + 10); box(e.style.getPropertyValue('--k'), a, y, w, 84, 9); glyph(q('path', e).getAttribute('d'), a + w - 62, y + 15, 54, '#fff', .32); put(q('dt', e).textContent, a + 13, y + 23, 13, { c: '#fff' }); wrap(runs(q('dd', e)), 300, 20).forEach((l, j) => put(l.map(r => r.t).join(' '), a + 13, y + 47 + j * 23, j ? 15 : 21, { c: '#fff', bold: 1 })); });
    y += 98; const wn = q('.warn'); if (wn) await para(wn, { s: 13 });
    const cw = (CW - 34) / 2, cs = qa('.chart'); ['രാശിചക്രം', 'നവാംശം'].forEach((t, i) => { put(t, M + i * (cw + 34), y + 18, 19, { c: RED, bold: 1 }); chart(cs[i], M + 4 + i * (cw + 34), y + 34, cw - 8); }); y += cw + 40;
    const F = qa('#r-panch .facts>div'), rows = Math.ceil(F.length / 4), ph = rows * 42 + 16; await h2('ജനനദിവസത്തെ പഞ്ചാംഗം', ph); box(TINT, M, y, CW, ph, 9);
    F.forEach((e, i) => { const a = M + 14 + i % 4 * (CW - 14) / 4, b = y + 22 + Math.floor(i / 4) * 42; put(q('dt', e).textContent, a, b, 11.5, { c: MUTE }); const t = q('dd', e).textContent; let s = 14; font(s, 1); while (s > 9 && x.measureText(t).width > CW / 4 - 14) font(--s, 1); put(t, a, b + 18, s, { bold: 1 }); }); y += ph + 6;
    await h2('ഗ്രഹനില വിശദമായി', 400); await table(q('#r-grahas table'));
    await h2('സ്വഭാവവും വ്യക്തിത്വവും', 130); await two(qa('#r-swabhavam .two>div'), block);
    await h2(`ഇപ്പോഴത്തെ കാലം (${head.date})`); await list('#r-ippol li');
    await h2('ദശാകാലം', 170);
    for (const d of qa('#r-dasha .ds')) {
      const now = d.classList.contains('now'), i = q('.track i', d), li = qa('li', d), body = q('div>p', d), hh = 52 + wrap(runs(body), CW, 13).length * 20.8 + Math.ceil(li.length / 3) * 18 + 16; await need(hh);
      put(q('strong', d).textContent, M, y + 14, 15, { bold: 1, c: now ? RED : INK }); const a = M + 112, tw = CW - 112; box('#f3e3cf', a, y + 2, tw, 15, 4); x.globalAlpha = now ? 1 : .6; box(PC[i.className][0], a + tw * parseFloat(i.style.left) / 100, y + 2, Math.max(3, tw * pct(i) / 100), 15, 4); x.globalAlpha = 1; put(q('.yrs', d).textContent, a, y + 33, 12, { c: MUTE }); y += 42;
      await para(body, { s: 13, after: 2 }); li.forEach((e, k) => put(e.textContent, M + k % 3 * CW / 3, y + 12 + Math.floor(k / 3) * 18, fit(e.textContent, CW / 3 - 10, 11.5, e.className === 'on'), { bold: e.className === 'on', c: e.className === 'on' ? RED : INK })); y += Math.ceil(li.length / 3) * 18 + 6; rule();
    }
    await h2('12 ഭാവഫലം', 190); await two(qa('.houses>div'), block);
    const c = qa('#r-yogam .two>div'); await h2('യോഗങ്ങൾ'); c[0].id = 'yy'; c[1].id = 'dd'; await list('#yy li'); await h2('ദോഷങ്ങൾ'); await list('#dd li');
    await h2('നാൾപ്പൊരുത്തം', 160); await para(q('.nlead'));
    for (const [s, t] of [['.ok', 'ചേരുന്ന നാളുകൾ'], ['.no', 'ചേരാത്ത നാളുകൾ']]) {
      const E = qa(s + ' .nl'); await need(84); put(q(s + ' h2').textContent, M, y + 18, 17, { c: TONE[s === '.ok' ? 'g' : 'b'], bold: 1 }); y += 30;
      const w = (CW - 26) / 2; for (let i = 0; i < E.length; i++) { const c = i % 2, a = M + c * (w + 26), p = q('.pc', E[i]), tn = TONE[p.classList[0]]; if (!c) await need(46); put(q('strong', E[i]).textContent, a, y + 14, 14.5, { bold: 1 }); put(p.textContent, a + w, y + 14, 15, { c: tn, bold: 1, al: 'right' }); const k = q('.nk', E[i]).textContent; put(k, a, y + 30, fit(k, w - 130, 11.5), { c: MUTE }); bar(a + w - 120, y + 23, 120, pct(q('.bar i', E[i])), tn); if (c || i === E.length - 1) y += 42; } y += 8;
    }
  }
  // ---- പൊരുത്തം ----
  async function porutham() {
    const lh = svg(q('.lotus'), M - 14, y - 6, 296), v = q('.verd'), a = M + 300, w = CW - 300, y0 = y; let b = y + 30;
    for (const e of [v, ...qa('.score>div p:not(.verd)')]) { const s = e === v ? 20 : 13.5, l = wrap(runs(e, e === v ? { bold: 1, c: TONE[v.classList[1]] } : {}), w, s); drawL(l, a, b, s, s * 1.55); b += l.length * s * 1.55 + 7; } y = Math.max(y0 + lh - 6, b);
    await h2('പത്തു പൊരുത്തം'); for (const e of qa('.pr')) { const [l, r] = e.children, t = wrap(runs(q('p', l)), CW - 130, 13), h = 24 + t.length * 20; await need(h + 10); put(q('h3', l).textContent, M, y + 15, 15.5, { bold: 1 }); drawL(t, M, y + 21, 13, 20); const c = TONE[q('span', r).className]; put(q('span', r).textContent, W - M, y + 15, 14, { c, bold: 1, al: 'right' }); bar(W - M - 96, y + 23, 96, pct(q('.bar i', r)), c); y += h; rule(); }
    await h2('പാപസാമ്യം'); const T = q('table'), pp = T.previousElementSibling; await para(pp, { base: { bold: 1, c: TONE[pp.className] } }); await table(T);
    const c = qa('.tint .two>div'); await h2('ചൊവ്വാദോഷം'); c[0].id = 'ch'; c[1].id = 'ds'; await para(q('p', c[0]), { base: { bold: 1, c: TONE[q('p', c[0]).className] } }); await list('#ch li'); await h2('ദശാസന്ധി'); for (const p of qa('p', c[1])) await para(p, { base: TONE[p.className] ? { bold: 1, c: TONE[p.className] } : {} }); await list('#ds li');
    const cs = qa('.chart'), cw = (CW - 34) / 2; await need(cw + 50); y += 10; head.names.forEach((t, i) => { put(wrap([{ t }], cw, 18)[0].map(r => r.t).join(' '), M + i * (cw + 34), y + 18, 18, { c: RED, bold: 1 }); chart(cs[i], M + 4 + i * (cw + 34), y + 34, cw - 8); }); y += cw + 40;
  }
  for (const pass of [0, 1]) { // ആദ്യം പേജ് എണ്ണാൻ, പിന്നെ വരയ്ക്കാൻ
    real = !!pass; page = 0; open(); cover(); await (head.names ? porutham() : jathakam()); y += 6; await para(head.note, { s: 11.5, base: { c: MUTE } }); await flush(); total = page;
  }
  cv.width = cv.height = 0;

  // ---- PDF ഫയൽ ----
  const enc = new TextEncoder(), parts = [], off = []; let len = 0; const add = d => { const u = typeof d === 'string' ? enc.encode(d) : d; parts.push(u); len += u.length; }, obj = (n, f) => { off[n] = len; add(`${n} 0 obj\n`); f(); add('\nendobj\n'); };
  const hex = '<FEFF' + [...Array(head.title.length)].map((_, i) => head.title.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>', N = pages.length, wpx = Math.floor(W * SC), hpx = Math.floor(H * SC);
  add('%PDF-1.4\n'); add(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, () => add('<</Type/Catalog/Pages 2 0 R/Lang(ml)/ViewerPreferences<</DisplayDocTitle true>>>>')); obj(2, () => add(`<</Type/Pages/Count ${N}/Kids[${pages.map((_, i) => `${4 + i * 3} 0 R`).join(' ')}]>>`)); obj(3, () => add(`<</Title${hex}>>`));
  pages.forEach((p, i) => { const n = 4 + i * 3, s = 'q 595.28 0 0 841.89 0 0 cm /I Do Q'; obj(n, () => add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`)); obj(n + 1, () => add(`<</Length ${s.length}>>\nstream\n${s}\nendstream`)); obj(n + 2, () => { add(`<</Type/XObject/Subtype/Image/Width ${wpx}/Height ${hpx}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.length}>>\nstream\n`); add(p); add('\nendstream'); }); });
  const xr = len, cnt = 4 + N * 3; add(`xref\n0 ${cnt}\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${cnt}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
};
