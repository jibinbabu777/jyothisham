// ജാതക ഗണിതം: ഗ്രഹസ്ഥാനം (ലാഹിരി അയനാംശം), ലഗ്നം, മാന്ദി, പഞ്ചാംഗം, ദശ, പൊരുത്തം.
(function (root) {
  const A = root.Astronomy || require('./astronomy.js');
  const D = Math.PI / 180, DAY = 864e5;
  const mod = (x, n) => ((x % n) + n) % n;
  const PL = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'];
  const BODY = { Su: 'Sun', Mo: 'Moon', Ma: 'Mars', Me: 'Mercury', Ju: 'Jupiter', Ve: 'Venus', Sa: 'Saturn' };
  const LORD = ['Ma', 'Ve', 'Me', 'Mo', 'Su', 'Me', 'Ve', 'Ma', 'Ju', 'Sa', 'Sa', 'Ju'];

  // ---- സമയമേഖല ----
  const fmts = {};
  function offsetAt(ms, tz) {
    const f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }));
    const p = {}; for (const x of f.formatToParts(new Date(ms))) p[x.type] = +x.value;
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
  }
  function toUTC(y, m, d, h, mi, tz) {
    const w = Date.UTC(y, m - 1, d, h, mi);
    let u = w - offsetAt(w, tz); u = w - offsetAt(u, tz); return u;
  }

  // ---- രേഖാംശങ്ങൾ ----
  const T = ms => A.MakeTime(new Date(ms));
  function ayan(ms) { const t = T(ms).tt / 36525; return 23.857092 + (5028.796195 * t + 1.1054348 * t * t) / 3600; }
  function sidereal(body, ms) {
    const t = T(ms), v = A.RotateVector(A.Rotation_EQJ_ECT(t), A.GeoVector(body, t, true));
    return mod(Math.atan2(v.y, v.x) / D - A.e_tilt(t).dpsi / 3600 - ayan(ms), 360);
  }
  function rahu(ms) { const t = T(ms).tt / 36525; return mod(125.0445479 - 1934.1362891 * t + 0.0020754 * t * t - ayan(ms), 360); }
  function lon(p, ms) { return p === 'Ra' ? rahu(ms) : p === 'Ke' ? mod(rahu(ms) + 180, 360) : sidereal(BODY[p], ms); }
  function asc(ms, lat, lng) {
    const t = T(ms), e = A.e_tilt(t), th = (A.SiderealTime(t) * 15 + lng) * D, ob = e.tobl * D;
    const l = Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(ob) + Math.tan(lat * D) * Math.sin(ob))) / D;
    return mod(l - e.dpsi / 3600 - ayan(ms), 360);
  }

  // ---- ഉദയാസ്തമയം ----
  function rise(ms, lat, lng, dir) {
    const r = A.SearchRiseSet('Sun', new A.Observer(lat, lng, 0), dir, T(ms), 2); return r ? r.date.getTime() : null;
  }
  // ആ തീയതിയിലെ (പ്രാദേശികം) ഉദയം, അസ്തമയം
  function sunDay(y, m, d, tz, lat, lng) {
    const s = rise(toUTC(y, m, d, 0, 0, tz), lat, lng, 1); if (s == null) return null;
    const set = rise(s, lat, lng, -1), next = rise(s + 36e5, lat, lng, 1);
    return set == null || next == null || next - s > 1.2 * DAY ? null : { rise: s, set, next };
  }

  const nak = l => { const x = l / (40 / 3); return { i: Math.floor(x) % 27, pada: Math.floor((x % 1) * 4) + 1, frac: x % 1 }; };
  const nav = l => Math.floor(l / (10 / 3)) % 12;

  // ---- കൊല്ലവർഷം: സംക്രമം മദ്ധ്യാഹ്നം കഴിഞ്ഞുള്ള 3/5 പകലിനു മുമ്പെങ്കിൽ അന്നുതന്നെ ഒന്നാം തീയതി ----
  function kollam(y, m, d, tz, lat, lng) {
    const cut = k => {
      const n = new Date(Date.UTC(y, m - 1, d - k)), s = sunDay(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate(), tz, lat, lng);
      return s ? s.rise + 0.6 * (s.set - s.rise) : null;
    };
    const c0 = cut(0); if (c0 == null) return null;
    const mon = Math.floor(sidereal('Sun', c0) / 30); let k = Math.max(0, Math.floor(sidereal('Sun', c0) % 30) - 1);
    while (k < 34 && Math.floor(sidereal('Sun', cut(k + 1)) / 30) === mon) k++;
    // ചിങ്ങം (4) മുതൽ പുതുവർഷം
    const year = (mon >= 4 && m >= 8) ? y - 824 : (mon >= 4 && m < 8) ? y - 825 : y - 825;
    return { month: mon, day: k + 1, year };
  }

  // ---- വിംശോത്തരി ദശ ----
  const DS = ['Ke', 'Ve', 'Su', 'Mo', 'Ma', 'Ra', 'Ju', 'Sa', 'Me'], DY = [7, 20, 6, 10, 7, 18, 16, 19, 17], YR = 365.25 * DAY;
  function dasha(moon, ms) {
    const n = nak(moon); let i = n.i % 9, st = ms - n.frac * DY[i] * YR; const out = [];
    for (let k = 0; k < 9; k++, i = (i + 1) % 9) {
      const len = DY[i] * YR, sub = []; let s = st;
      for (let j = 0; j < 9; j++) { const q = (i + j) % 9, e = s + len * DY[q] / 120; if (e > ms) sub.push({ p: DS[q], s: Math.max(s, ms), e }); s = e; }
      out.push({ p: DS[i], s: Math.max(st, ms), e: st + len, sub }); st += len;
    }
    return out;
  }

  // ---- അഷ്ടകവർഗ്ഗം ----
  const H = s => s.split(' ').map(x => [...x].map(c => parseInt(c, 16)));
  const AV = { // വരികൾ: Su Mo Ma Me Ju Ve Sa ലഗ്നം; a=10 b=11 c=12
    Su: H('124789ab 36ab 124789ab 3569abc 569b 67c 124789ab 346abc'),
    Mo: H('3678ab 1367ab 23569ab 134578ab 1478abc 34579ab 356b 36ab'),
    Ma: H('356ab 36b 12478ab 356b 6abc 68bc 14789ab 136ab'),
    Me: H('569bc 2468ab 124789ab 13569abc 68bc 1234589b 124789ab 12468ab'),
    Ju: H('1234789ab 2579b 12478ab 124569ab 123478ab 2569ab 356c 1245679ab'),
    Ve: H('8bc 1234589bc 3569bc 3569b 589ab 1234589ab 34589ab 1234589b'),
    Sa: H('12478ab 36b 356abc 689abc 56bc 6bc 356b 1346ab')
  };
  function ashtaka(sg, lag) {
    const refs = [...PL.slice(0, 7).map(p => sg[p]), lag], bav = {}, sav = Array(12).fill(0);
    for (const p in AV) { bav[p] = Array(12).fill(0); AV[p].forEach((hs, r) => hs.forEach(h => { const s = (refs[r] + h - 1) % 12; bav[p][s]++; sav[s]++; })); }
    return { bav, sav };
  }

  // ---- ഗ്രഹബലം ----
  const EX = { Su: 0, Mo: 1, Ma: 9, Me: 5, Ju: 3, Ve: 11, Sa: 6 };
  const FR = { // സ്വാഭാവിക ബന്ധുത്വം: f ബന്ധു, e ശത്രു, ബാക്കി സമൻ
    Su: { f: ['Mo', 'Ma', 'Ju'], e: ['Ve', 'Sa'] }, Mo: { f: ['Su', 'Me'], e: [] }, Ma: { f: ['Su', 'Mo', 'Ju'], e: ['Me'] },
    Me: { f: ['Su', 'Ve'], e: ['Mo'] }, Ju: { f: ['Su', 'Mo', 'Ma'], e: ['Me', 'Ve'] }, Ve: { f: ['Me', 'Sa'], e: ['Su', 'Mo'] }, Sa: { f: ['Me', 'Ve'], e: ['Su', 'Mo', 'Ma'] }
  };
  const rel = (a, b) => a === b ? 2 : FR[a].f.includes(b) ? 1 : FR[a].e.includes(b) ? -1 : 0;
  function dignity(p, s) {
    if (p === 'Ra' || p === 'Ke') return '';
    if (EX[p] === s) return 'ex'; if (EX[p] === (s + 6) % 12) return 'de'; if (LORD[s] === p) return 'own';
    return ['en', 'ne', 'fr'][rel(p, LORD[s]) + 1];
  }
  const ORB = { Mo: 12, Ma: 17, Me: 14, Ju: 11, Ve: 10, Sa: 15 };

  const MG = [26, 22, 18, 14, 10, 6, 2];
  function chart(b) { // b: {y,m,d,h,mi,lat,lng,tz}
    const ms = toUTC(b.y, b.m, b.d, b.h, b.mi, b.tz), L = {}, sg = {}, planets = [];
    const lagna = asc(ms, b.lat, b.lng), ls = Math.floor(lagna / 30);
    for (const p of PL) { L[p] = lon(p, ms); sg[p] = Math.floor(L[p] / 30); }
    for (const p of PL) {
      const v = mod(lon(p, ms + DAY / 4) - lon(p, ms - DAY / 4) + 180, 360) - 180;
      const o = Math.abs(mod(L[p] - L.Su + 180, 360) - 180);
      planets.push({ p, lon: L[p], sign: sg[p], house: mod(sg[p] - ls, 12) + 1, nak: nak(L[p]), nav: nav(L[p]), retro: v < 0 && p !== 'Ra' && p !== 'Ke', comb: ORB[p] ? o < ORB[p] : false, dig: dignity(p, sg[p]) });
    }
    // ജ്യോതിഷദിനം ഉദയം മുതൽ ഉദയം വരെ
    let q = new Date(Date.UTC(b.y, b.m - 1, b.d)), sd = sunDay(b.y, b.m, b.d, b.tz, b.lat, b.lng), before = false;
    if (sd && ms < sd.rise) { before = true; q = new Date(+q - DAY); sd = sunDay(q.getUTCFullYear(), q.getUTCMonth() + 1, q.getUTCDate(), b.tz, b.lat, b.lng); }
    const wd = q.getUTCDay(); let mandi = null, night = false, naz = null;
    if (sd) {
      night = ms >= sd.set;
      const mt = night ? sd.set + (sd.next - sd.set) * MG[(wd + 4) % 7] / 30 : sd.rise + (sd.set - sd.rise) * MG[wd] / 30, ml = asc(mt, b.lat, b.lng);
      mandi = { t: mt, lon: ml, sign: Math.floor(ml / 30), house: mod(Math.floor(ml / 30) - ls, 12) + 1, nav: nav(ml), nak: nak(ml) };
      naz = (ms - sd.rise) / 1440e3;
    }
    const el = mod(L.Mo - L.Su, 360), kn = Math.floor(el / 6);
    // കരണം: 0 കിംസ്തുഘ്നം; 1-56 ചരം; 57-59 സ്ഥിരം
    const kar = kn === 0 ? 10 : kn >= 57 ? kn - 50 : (kn - 1) % 7;
    const k = sd ? kollam(q.getUTCFullYear(), q.getUTCMonth() + 1, q.getUTCDate(), b.tz, b.lat, b.lng) : null;
    return {
      b, ms, ay: ayan(ms), lagna: { lon: lagna, sign: ls, nak: nak(lagna), nav: nav(lagna) }, planets, P: Object.fromEntries(planets.map(x => [x.p, x])), mandi, sun: sd, night, naz, before, wd,
      tithi: Math.floor(el / 12), yoga: Math.floor(mod(L.Mo + L.Su, 360) / (40 / 3)), karana: kar, kollam: k,
      star: nak(L.Mo), rasi: sg.Mo, dasha: dasha(L.Mo, ms), av: ashtaka(sg, ls)
    };
  }
  function transit(ms) { return Object.fromEntries(PL.map(p => [p, Math.floor(lon(p, ms) / 30)])); }

  // ശനിയുടെ രാശിമാറ്റം (ഏഴരശ്ശനി കാലയളവിന്)
  function sadeSati(moonSign, now) {
    const seg = []; let cur = null; const st = 10 * DAY;
    for (let t = now - 11 * 365 * DAY; t < now + 31 * 365 * DAY; t += st) {
      const r = mod(Math.floor(lon('Sa', t) / 30) - moonSign + 1, 12), inn = r < 3;
      if (inn && (!cur || t - cur.e > 400 * DAY)) { cur = { s: t, e: t }; seg.push(cur); } else if (inn) cur.e = t;
    }
    return seg.filter(x => x.e > now && x.e - x.s > 700 * DAY)[0] || null;
  }

  // ---- യോഗങ്ങൾ ----
  function yogas(c) {
    const P = c.P, out = [], h = (a, b) => mod(P[a].sign - P[b].sign, 12) + 1, ken = x => [1, 4, 7, 10].includes(x), ls = c.lagna.sign;
    if (ken(h('Ju', 'Mo'))) out.push('gaja');
    if (P.Su.sign === P.Me.sign) out.push('budha');
    if (P.Mo.sign === P.Ma.sign || h('Ma', 'Mo') === 7) out.push('chandraM');
    for (const [p, k] of [['Ma', 'ruchaka'], ['Me', 'bhadra'], ['Ju', 'hamsa'], ['Ve', 'malavya'], ['Sa', 'sasa']]) if (ken(P[p].house) && ['ex', 'own'].includes(P[p].dig)) out.push(k);
    const near = ['Ma', 'Me', 'Ju', 'Ve', 'Sa'].map(p => h(p, 'Mo'));
    if (!near.includes(2) && !near.includes(12)) { if (!near.some(ken)) out.push('kema'); } // ചന്ദ്രനോടൊപ്പമോ കേന്ദ്രത്തിലോ ഗ്രഹമുണ്ടെങ്കിൽ ഭംഗം
    else out.push(near.includes(2) && near.includes(12) ? 'duru' : near.includes(2) ? 'suna' : 'ana');
    const lord = n => LORD[(ls + n - 1) % 12], link = (a, b) => a !== b && (P[a].sign === P[b].sign || h(a, b) === 7);
    if ([1, 4, 7, 10].some(k => [5, 9].some(t => link(lord(k), lord(t)) || (k !== 1 && lord(k) === lord(t))))) out.push('raja');
    if ([2, 11].some(a => [1, 5, 9].some(b => link(lord(a), lord(b))))) out.push('dhana');
    for (const p of PL.slice(0, 7)) if (P[p].dig === 'de') { const l = LORD[P[p].sign]; if (ken(P[l].house) || ken(h(l, 'Mo'))) { out.push('neecha'); break; } }
    return out;
  }

  // ---- ചൊവ്വാദോഷം, പാപസാമ്യം ----
  function chovva(c) {
    const h = c.P.Ma.house, d = c.P.Ma.dig;
    const lvl = [7, 8].includes(h) ? 2 : [2, 4, 12].includes(h) ? 1 : 0;
    return { h, lvl: lvl && (d === 'own' || d === 'ex') ? lvl - 1 : lvl, raw: lvl, eased: !!lvl && (d === 'own' || d === 'ex') };
  }
  const PH = [1, 2, 4, 7, 8, 12];
  function papa(c) {
    const rows = [['La', c.lagna.sign, 1], ['Mo', c.P.Mo.sign, 0.5], ['Ve', c.P.Ve.sign, 0.25]].map(([r, s, w]) => {
      const hits = ['Su', 'Ma', 'Sa', 'Ra'].map(p => ({ p, h: mod(c.P[p].sign - s, 12) + 1 })).filter(x => PH.includes(x.h));
      return { r, w, hits, pts: hits.length * w };
    });
    return { rows, total: rows.reduce((a, x) => a + x.pts, 0) };
  }

  // ---- പത്തു പൊരുത്തം ----
  const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0]; // ദേവ, മനുഷ്യ, അസുര
  // 0 കുതിര 1 ആന 2 ആട് 3 പാമ്പ് 4 നായ 5 പൂച്ച 6 എലി 7 പശു 8 എരുമ 9 പുലി 10 മാൻ 11 കുരങ്ങ് 12 കീരി 13 സിംഹം
  const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
  const MALE = [1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0];
  const FOE = [[7, 9], [1, 13], [0, 8], [4, 10], [3, 12], [11, 2], [5, 6]];
  const VASYA = [[4, 7], [3, 6], [5], [7, 8], [6], [2, 11], [5, 9], [3], [11], [0, 10], [0], [9]];
  const VEDHA = [[0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 13, 22]];
  const RJ = i => { const x = i % 9; return x < 5 ? x : 8 - x; }; // 0 പാദം 1 ഊരു 2 നാഭി 3 കണ്ഠം 4 ശിരസ്സ്
  const rajju = RJ;
  function stars(g, b) { // നക്ഷത്രപ്പൊരുത്തം മാത്രം. g ആൺ, b പെൺ: {star:{i}, rasi}
    const n = mod(g.star.i - b.star.i, 27) + 1, r = mod(g.rasi - b.rasi, 12) + 1, same = n === 1, m9 = n % 9, out = [];
    const add = (k, v, d) => out.push({ k, v, d }); // v: 2 ഉത്തമം 1 മദ്ധ്യമം 0 അധമം
    add('dinam', [3, 5, 7].includes(m9) ? 0 : m9 === 1 ? 1 : 2, { n, m9 });
    const gg = GANA[g.star.i], bg = GANA[b.star.i];
    add('ganam', gg === bg ? 2 : gg === 0 && bg === 1 ? 2 : gg === 1 && bg === 0 ? 1 : 0, { gg, bg });
    add('mahendram', n % 3 === 1 && n >= 4 ? 2 : 0, { n });
    add('deergham', n > 13 ? 2 : n > 7 ? 1 : 0, { n });
    const gy = YONI[g.star.i], by = YONI[b.star.i], foe = FOE.some(f => f.includes(gy) && f.includes(by) && gy !== by);
    const gm = MALE[g.star.i], bm = MALE[b.star.i];
    add('yoni', foe ? 0 : gm && !bm ? 2 : 1, { gy, by, gm, bm, foe });
    add('rasi', r === 1 ? (same ? 1 : 2) : r >= 7 ? 2 : 0, { r, same });
    const gl = LORD[g.rasi], bl = LORD[b.rasi], s = rel(gl, bl) + rel(bl, gl);
    add('adhipan', gl === bl || s >= 1 ? 2 : s === 0 ? 1 : 0, { gl, bl });
    add('vasyam', VASYA[b.rasi].includes(g.rasi) || VASYA[g.rasi].includes(b.rasi) ? 2 : 0, { });
    const gr = rajju(g.star.i), br = rajju(b.star.i), mid = i => [1, 4].includes(i % 6);
    add('rajju', mid(g.star.i) && mid(b.star.i) ? 0 : gr === br ? 1 : 2, { gr, br, mid: mid(g.star.i) && mid(b.star.i) });
    add('vedham', !same && VEDHA.some(v => v.includes(g.star.i) && v.includes(b.star.i)) ? 0 : 2, {});
    const score = out.reduce((a, x) => a + x.v / 2, 0), stop = out[8].v === 0 || out[9].v === 0;
    return { n, r, items: out, score, pct: Math.round(score * 10), stop, verdict: score >= 7 && !stop ? 2 : score >= 5 ? 1 : 0 };
  }
  // ഒരു നാളിന് 27 നാളുകളുമായും ഉള്ള പൊരുത്തം. രണ്ടു കൂറിൽ വരുന്ന നാൾ രണ്ടായി കാണിക്കും
  const koor = (i, p) => Math.floor((i * 4 + p - 1) / 9);
  function allStars(me, sex) {
    const out = [];
    for (let i = 0; i < 27; i++) for (const s of new Set([1, 2, 3, 4].map(p => koor(i, p)))) {
      const o = { star: { i }, rasi: s }, padas = [1, 2, 3, 4].filter(p => koor(i, p) === s), m = sex === 'm' ? stars(me, o) : stars(o, me);
      out.push({ i, rasi: s, padas, m, ok: !m.stop && m.score >= 5 });
    }
    return out.sort((a, b) => b.m.score - a.m.score || a.i - b.i);
  }
  function match(g, b) {
    const S = stars(g, b);
    const pg = papa(g), pb = papa(b), diff = pg.total - pb.total;
    const pv = diff >= 0 && diff <= 1.5 ? 2 : (diff < 0 && diff >= -0.5) || diff > 1.5 ? 1 : 0;
    const cg = chovva(g), cb = chovva(b), cv = !cg.lvl === !cb.lvl ? 2 : Math.max(cg.lvl, cb.lvl) === 1 ? 1 : 0;
    const lim = Math.min(g.ms, b.ms) + 80 * YR, sandhi = [];
    for (const x of g.dasha) for (const y of b.dasha) { const df = Math.abs(x.e - y.e); if (df <= 183 * DAY && Math.max(x.e, y.e) < lim && Math.min(x.e, y.e) > Math.max(g.ms, b.ms)) sandhi.push({ g: x, b: y, gap: Math.round(df / DAY) }); }
    return { ...S, papa: { g: pg, b: pb, v: pv }, chovva: { g: cg, b: cb, v: cv }, sandhi };
  }

  const J = { chart, match, stars, allStars, koor, transit, sadeSati, yogas, chovva, papa, dignity, toUTC, offsetAt, sidereal, rahu, asc, ayan, kollam, nak, LORD, PL, GANA, YONI, MALE, rajju, mod };
  if (typeof module !== 'undefined' && module.exports) module.exports = J; else root.J = J;
})(typeof window !== 'undefined' ? window : globalThis);
