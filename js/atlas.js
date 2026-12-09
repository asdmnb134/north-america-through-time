/* North America Through Time — application (rendering, timeline, interaction).
   Datasets live in /data and are registered on window.ATLAS; nothing geographic is hard-coded here. */
'use strict';
(function () {
  const A = window.ATLAS, LY = A.layers;
  const Y_MIN = 1200, Y_MAX = 2026.99;
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  // ───────────────────────── helpers ─────────────────────────
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function decYear(str) {
    const m = String(str).match(/^(\d{4})(?:-(\d\d))?(?:-(\d\d))?/);
    const y = +m[1];
    if (!m[2]) return y;
    const mo = +m[2], d = m[3] ? +m[3] : 15;
    const s = Date.UTC(y, 0, 1), e = Date.UTC(y + 1, 0, 1);
    return y + (Date.UTC(y, mo - 1, d) - s) / (e - s);
  }
  function monthOf(y) { const fr = y - Math.floor(y); return MONTHS[clamp(Math.floor(fr * 12 + 1e-6), 0, 11)]; }
  function fmtYear(y, withMonth) { const yy = Math.floor(y + 1e-9); return withMonth ? `${monthOf(y)} ${yy}` : String(yy); }
  function fmtDate(str) {
    if (!str) return '';
    const m = String(str).match(/^(\d{4})(?:-(\d\d))?(?:-(\d\d))?/);
    if (!m) return str;
    if (!m[2]) return m[1];
    return (m[3] ? +m[3] + ' ' : '') + MONTHS[+m[2] - 1] + ' ' + m[1];
  }
  function fmtSpan(s, e) {
    const a = s <= Y_MIN + 0.001 ? 'before 1200' : fmtYear(s, (s % 1) > 0.001);
    const b = e >= Y_MAX - 0.01 ? 'present' : fmtYear(e, (e % 1) > 0.001);
    return `${a} – ${b}`;
  }
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); }

  // ───────────────────────── palette ─────────────────────────
  const POWER = {
    Spain: '#d3a24a', France: '#5f84bd', Britain: '#bf5b4a', Netherlands: '#e2873a', Sweden: '#4f97a8', Russia: '#8b76ad',
    Portugal: '#4f9a63', Norse: '#7f909e', Denmark: '#9c93c2', Mexico: '#6ea05a', Texas: '#b47b4c', Canada: '#d0857a',
    Hawaii: '#be6f98', US: '#4f6d8f', Vermont: '#8f9a6a', Independent: '#8f9a6a', Indigenous: '#a8703f', Disputed: '#b03a2e', Other: '#9b9585',
  };
  const POWER_LABEL = { US: 'United States', Indigenous: 'Indigenous nations', Disputed: 'Disputed', Other: 'Other', Independent: 'Independent republic', Norse: 'Norse (Norway)', Hawaii: 'Kingdom / Republic of Hawaiʻi' };
  const US_STYLE = {
    state: { fill: '#4f6d8f', a: 0.62, label: 'US state' },
    district: { fill: '#3d5878', a: 0.7, label: 'Federal district' },
    territory: { fill: '#86a2c2', a: 0.55, label: 'Organized US territory' },
    unorganized: { fill: '#b9c9db', a: 0.5, label: 'US land: acquired / unorganized' },
    'indian-territory': { fill: '#b58a52', a: 0.55, label: 'Indian Territory (US jurisdiction)' },
    'us-claim': { fill: '#86a2c2', a: 0.0, label: 'US claim (uncertain)' },
    joint: { fill: '#86a2c2', a: 0.0, label: 'Joint US–British occupation' },
    independent: { fill: '#8f9a6a', a: 0.45, label: 'Independent republic' },
    proposed: { fill: '#000000', a: 0, label: 'Proposed state (never recognized)' },
  };
  const FAMILY_COLORS = [
    ['Algonquian', '#b9875a'], ['Iroquoian', '#a5673d'], ['Siouan', '#c49a57'], ['Muskogean', '#b0684a'], ['Athapaskan', '#97794d'],
    ['Uto-Aztecan', '#c79b6b'], ['Caddoan', '#a88b52'], ['Salishan', '#8d8a58'], ['Eskimo-Aleut', '#93a08c'], ['Yuman', '#c08a5c'],
    ['Kiowa', '#b08f62'], ['Polynesian', '#b97a6e'], ['Mississippian', '#9b8466'], ['Puebloan', '#9b8466'],
  ];
  const famColor = (fam = '') => (FAMILY_COLORS.find(([k]) => fam.includes(k)) || [0, '#ad8a62'])[1];
  const EVENT_CAT = { indigenous: ['#a0522d', 'Indigenous history'], exploration: ['#7a8a5a', 'Exploration'], colonial: ['#b07a2a', 'Colonial'], war: ['#9c2f2f', 'War & conflict'], treaty: ['#3f6f7a', 'Treaty / cession'], us: ['#3f5f86', 'United States'], modern: ['#6a5a8a', 'Modern'] };

  // ───────────────────────── projection & geometry ─────────────────────────
  // North America Albers Equal-Area Conic (standard parallels 20°N & 60°N, central meridian 96°W).
  const proj = d3.geoConicEqualArea().parallels([20, 60]).rotate([96, 0]).center([0, 40]).scale(1000).translate([0, 0]);
  function projRing(r) { const o = new Array(r.length); for (let i = 0; i < r.length; i++) o[i] = proj(r[i]); return o; }
  function buildShape(geom) {
    const path = new Path2D(); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, area = 0, cx = 0, cy = 0;
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : [];
    const lines = geom.type === 'LineString' ? [geom.coordinates] : geom.type === 'MultiLineString' ? geom.coordinates : [];
    let biggest = null, bigA = 0;
    for (const poly of polys) {
      let pa = 0;
      poly.forEach((ring, ri) => {
        const pr = projRing(ring);
        let ra = 0;
        for (let i = 0; i < pr.length; i++) {
          const [x, y] = pr[i];
          if (i === 0) path.moveTo(x, y); else path.lineTo(x, y);
          if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
          const [nx, ny] = pr[(i + 1) % pr.length]; const c = x * ny - nx * y; ra += c; if (ri === 0) { cx += (x + nx) * c; cy += (y + ny) * c; }
        }
        path.closePath();
        if (ri === 0) pa += Math.abs(ra / 2); else pa -= Math.abs(ra / 2);
      });
      area += pa;
      if (pa > bigA) { bigA = pa; biggest = poly; }
    }
    for (const ln of lines) { const pr = projRing(ln); pr.forEach(([x, y], i) => { if (i === 0) path.moveTo(x, y); else path.lineTo(x, y); if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }); }
    return { path, bbox: [x0, y0, x1, y1], area, biggest };
  }
  // Pick label candidates inside the largest polygon (grid sampling) — used where no precomputed label point exists
  const probe = document.createElement('canvas').getContext('2d');
  function labelCandidates(shape, center) {
    const [x0, y0, x1, y1] = shape.bbox; const out = [];
    if (center && probe.isPointInPath(shape.path, center[0], center[1], 'evenodd')) out.push(center);
    const N = 6;
    for (let i = 1; i < N; i++) for (let j = 1; j < N; j++) {
      const x = x0 + (x1 - x0) * i / N, y = y0 + (y1 - y0) * j / N;
      if (probe.isPointInPath(shape.path, x, y, 'evenodd')) out.push([x, y]);
    }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    out.sort((a, b) => (a === center ? -1 : b === center ? 1 : Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my)));
    return out;
  }
  function chaikin(r, it) {
    let p = r.slice(); if (p.length > 1 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p.pop();
    for (let k = 0; k < it; k++) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } p = o; }
    p.push(p[0]); return p;
  }

  // ───────────────────────── feature registry ─────────────────────────
  const feats = { homeland: [], colonial: [], us: [], tribal: [], cession: [], mask: [] };
  const byId = new Map();
  function rec(layer, id, props, geom, start, end, lpLonLat) {
    const s = buildShape(geom);
    const r = { layer, id, p: props, path: s.path, bbox: s.bbox, area: s.area, start, end, a: 0, t: 0 };
    if (lpLonLat) r.lp = proj(lpLonLat);
    feats[layer].push(r); byId.set(id, (byId.get(id) || []).concat(r));
    return r;
  }
  const t0 = performance.now();
  // Land / water
  const base = {
    land: buildShape(LY.base.land[0].geometry).path,
    lakes: (() => { const p = new Path2D(); for (const f of LY.base.lakes) p.addPath(buildShape(f.geometry).path); return p; })(),
    riversMajor: new Path2D(), riversMinor: new Path2D(),
  };
  for (const f of LY.base.rivers) (f.properties.rank <= 4 ? base.riversMajor : base.riversMinor).addPath(buildShape(f.geometry).path);
  const grat = (() => { const p = new Path2D(); const gen = d3.geoGraticule().extent([[-180, 10], [-20, 85]]).step([10, 10]); for (const ln of gen.lines()) { const pr = projRing(ln.coordinates.filter((c, i) => i % 1 === 0)); pr.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); } return p; })();

  // US (Newberry)
  for (const f of LY.us.features) { const p = f.properties; rec('us', p.id, p, f.geometry, p.start, p.end, p.lp); }
  // Colonial / national
  for (const f of LY.colonial.features) { const p = f.properties; const r = rec('colonial', p.id, p, f.geometry, p.start, p.end, p.lp); if (p.group) byId.set(p.group, (byId.get(p.group) || []).concat(r)); }
  // Royce cessions
  for (const f of LY.cessions.features) { const p = f.properties; rec('cession', p.id, p, f.geometry, p.start, 9999); }
  feats.cession.sort((a, b) => a.start - b.start);
  // Masks
  for (const f of LY.masks.features) { const p = f.properties; rec('mask', p.id, p, f.geometry, p.start, p.end); }
  // Modern tribal lands
  const TRIBAL_FROM = { reservation: 1934.46, trust: 1934.46, otsa: 1934.46, statistical: 1934.46, anvsa: 1971.96, hhl: 1921.52 };
  for (const f of LY.tribal.features) { const p = f.properties; rec('tribal', p.id, p, f.geometry, TRIBAL_FROM[p.type] || 1934.46, Y_MAX); }
  // Indigenous homelands (hand-authored approximations, smoothed)
  for (const n of A.indigenous) {
    n.phases.forEach((ph, i) => {
      const ring = chaikin(ph.poly, 3);
      const r = rec('homeland', `ind:${n.id}#${i}`, Object.assign({}, n, { phase: ph }), { type: 'Polygon', coordinates: [ring] }, ph.from, ph.to >= 2026 ? Y_MAX : ph.to);
      r.color = famColor(n.family);
      if (n.kind === 'archaeological') r.arch = true;
      const sh = { path: r.path, bbox: r.bbox };
      r.cands = labelCandidates(sh, null);
      byId.set('ind:' + n.id, (byId.get('ind:' + n.id) || []).concat(r));
    });
  }
  // Places
  const places = A.places.map((p) => ({ ...p, xy: proj(p.ll), to: p.to || Y_MAX }));

  // Events: manual + generated statehood
  const statehoodByPrefix = new Map();
  const events = A.events.map((e) => ({ ...e, y: decYear(e.d) }));
  for (const [ord, name, date, pre] of A.statehood) {
    const y = decYear(date);
    const stateFeat = feats.us.filter((f) => f.p.nbid && f.p.nbid.startsWith(pre + '_') && Math.abs(f.start - y) < 0.12).sort((a, b) => Math.abs(a.start - y) - Math.abs(b.start - y))[0]
      || feats.us.filter((f) => f.p.nbid && f.p.nbid.startsWith(pre + '_') && f.start <= y + 0.01 && f.end > y).sort((a, b) => b.start - a.start)[0];
    statehoodByPrefix.set(pre, { ord, name, date });
    const near = events.find((e) => Math.abs(e.y - y) < 0.01 && e.cat === 'us');
    const ordS = ord + (ord % 10 === 1 && ord !== 11 ? 'st' : ord % 10 === 2 && ord !== 12 ? 'nd' : ord % 10 === 3 && ord !== 13 ? 'rd' : 'th');
    if (near) { near.hl = (near.hl || []).concat(stateFeat ? [stateFeat.id] : []); continue; }
    events.push({ d: date, y, cat: 'us', t: ord <= 13 ? `${name} ratifies the Constitution (${ordS} state)` : `${name} becomes the ${ordS} state`, to: name, desc: stateFeat && stateFeat.start > 1784 ? stateFeat.p.change : `${name} ratifies the US Constitution, becoming the ${ordS} state of the Union.`, hl: stateFeat ? [stateFeat.id] : [], gen: true });
  }
  events.sort((a, b) => a.y - b.y);
  console.log(`[atlas] ${feats.us.length} US, ${feats.colonial.length} colonial, ${feats.homeland.length} homeland phases, ${feats.cession.length} cessions, ${feats.tribal.length} tribal areas, ${events.length} events — prepared in ${(performance.now() - t0).toFixed(0)} ms`);

  // ───────────────────────── state ─────────────────────────
  const S = {
    year: 1200, playing: false, speed: 1, step: 1, pinned: null, hoverPt: null,
    layers: { homeland: true, arch: true, colonialClaim: true, colonialCtrl: true, us: true, unceded: true, cessFlash: true, cessions: false, tribal: true, places: true, water: true, labels: true, graticule: true },
    evIdx: -1, evManual: false,
  };
  const hashY = location.hash.match(/y=([\d.]+)/);
  if (hashY) S.year = clamp(+hashY[1], Y_MIN, Y_MAX);

  // ───────────────────────── canvas setup ─────────────────────────
  const canvas = $('#map'), ctx = canvas.getContext('2d');
  const offH = document.createElement('canvas'), offHc = offH.getContext('2d');
  const offU = document.createElement('canvas'), offUc = offU.getContext('2d');
  let W = 0, H = 0, DPR = 1, view = d3.zoomIdentity, kFit = 1;
  function resize() {
    const r = canvas.getBoundingClientRect(); DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    for (const c of [canvas, offH, offU]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); }
    invalidate();
  }
  function makePattern(draw, size = 8) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return ctx.createPattern(c, 'repeat'); }
  const PAT = {
    stipple: makePattern((g, s) => { g.fillStyle = 'rgba(120,60,20,0.55)'; g.beginPath(); g.arc(2, 2, 0.9, 0, 7); g.arc(6, 6, 0.9, 0, 7); g.fill(); }, 8),
    dispute: makePattern((g, s) => { g.strokeStyle = 'rgba(176,58,46,0.75)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, s); g.lineTo(s, 0); g.moveTo(-1, 1); g.lineTo(1, -1); g.moveTo(s - 1, s + 1); g.lineTo(s + 1, s - 1); g.stroke(); }, 7),
    usclaim: makePattern((g, s) => { g.strokeStyle = 'rgba(79,109,143,0.65)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(s, s); g.moveTo(-1, s - 1); g.lineTo(1, s + 1); g.moveTo(s - 1, -1); g.lineTo(s + 1, 1); g.stroke(); }, 7),
    joint: makePattern((g, s) => { g.lineWidth = 1.3; g.strokeStyle = 'rgba(79,109,143,0.7)'; g.beginPath(); g.moveTo(0, s / 2); g.lineTo(s, s / 2); g.stroke(); g.strokeStyle = 'rgba(191,91,74,0.7)'; g.beginPath(); g.moveTo(s / 2, 0); g.lineTo(s / 2, s); g.stroke(); }, 8),
    arch: makePattern((g, s) => { g.fillStyle = 'rgba(90,70,45,0.35)'; g.fillRect(0, 0, 1.2, 1.2); g.fillRect(s / 2, s / 2, 1.2, 1.2); }, 6),
    statistical: makePattern((g, s) => { g.strokeStyle = 'rgba(150,70,30,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, s); g.lineTo(s, 0); g.stroke(); }, 6),
  };
  function fixPatterns(k) { const m = new DOMMatrix().scaleSelf(1 / k, 1 / k); for (const p of Object.values(PAT)) p.setTransform(m); }

  // ───────────────────────── zoom / pan ─────────────────────────
  const zoom = d3.zoom().scaleExtent([0.08, 60]).clickDistance(4)
    .on('start', () => canvas.classList.add('dragging'))
    .on('zoom', (e) => { view = e.transform; invalidate(); })
    .on('end', () => canvas.classList.remove('dragging'));
  const sel = d3.select(canvas).call(zoom).on('dblclick.zoom', null);
  const VIEWS = { conus: [[-126, 23], [-65, 50]], na: [[-170, 15], [-52, 72]], east: [[-85, 33], [-66, 46]], south: [[-95, 24.5], [-75, 37]], lakes: [[-93, 36.5], [-73, 49]], plains: [[-112, 33], [-90, 50]], sw: [[-122, 25], [-93, 40]], west: [[-128, 31], [-110, 50]], alaska: [[-172, 51], [-128, 72]], hawaii: [[-161, 18.5], [-154, 22.5]] };
  function fitTransform(bb) {
    const pts = []; const [[w, s], [e, n]] = bb;
    for (let i = 0; i <= 8; i++) { const lo = w + (e - w) * i / 8; pts.push(proj([lo, s]), proj([lo, n])); }
    for (let i = 0; i <= 8; i++) { const la = s + (n - s) * i / 8; pts.push(proj([w, la]), proj([e, la])); }
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = Math.min(W / (x1 - x0), H / (y1 - y0)) * 0.94;
    return d3.zoomIdentity.translate(W / 2 - k * (x0 + x1) / 2, H / 2 - k * (y0 + y1) / 2).scale(k);
  }
  function goView(name, dur = 900) { const t = fitTransform(VIEWS[name]); sel.transition().duration(dur).call(zoom.transform, t); }

  // ───────────────────────── visibility ─────────────────────────
  function layerOn(r) {
    const L = S.layers;
    switch (r.layer) {
      case 'homeland': return r.arch ? L.arch : L.homeland;
      case 'colonial': return (r.p.status === 'control' || r.p.status === 'us-state-1776' || r.p.status === 'us-territory') ? L.colonialCtrl : L.colonialClaim;
      case 'us': return L.us;
      case 'tribal': return L.tribal;
      default: return true;
    }
  }
  const live = (r, y) => y >= r.start && y < r.end;
  function updateTargets() {
    const y = S.year;
    for (const k of ['homeland', 'colonial', 'us', 'tribal', 'mask']) for (const r of feats[k]) r.t = live(r, y) && layerOn(r) ? 1 : 0;
    for (const r of feats.cession) r.t = y >= r.start ? 1 : 0;
  }
  let lastFrame = performance.now(), needs = true, animating = false;
  function invalidate() { needs = true; }
  function stepAlphas(dt) {
    let moving = false; const f = Math.min(1, dt * 7);
    for (const k of ['homeland', 'colonial', 'us', 'tribal', 'mask', 'cession']) for (const r of feats[k]) {
      if (r.a !== r.t) { const d = r.t - r.a; r.a = Math.abs(d) < 0.015 ? r.t : r.a + d * f; moving = true; }
    }
    return moving;
  }

  // ───────────────────────── rendering ─────────────────────────
  function inView(r, vb) { const b = r.bbox; return !(b[2] < vb[0] || b[0] > vb[2] || b[3] < vb[1] || b[1] > vb[3]); }
  function applyView(c) { c.setTransform(DPR * view.k, 0, 0, DPR * view.k, DPR * view.x, DPR * view.y); }
  function drawMasks(c, vb) {
    c.fillStyle = '#000';
    for (const m of feats.mask) if (m.a > 0.01 && inView(m, vb)) { c.globalAlpha = m.a; c.fill(m.path, 'evenodd'); }
    for (const m of feats.cession) { if (m.start > S.year + 0.5 && m.a <= 0.01) break; if (m.a > 0.01 && inView(m, vb)) { c.globalAlpha = m.a; c.fill(m.path, 'evenodd'); } }
    c.globalAlpha = 1;
  }
  let hlSet = new Set(), hlPulse = 0;
  function render(now) {
    const k = view.k, px = 1 / k, y = S.year;
    const vb = [(-view.x) / k, (-view.y) / k, (W - view.x) / k, (H - view.y) / k];
    fixPatterns(k);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#c9d9de'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    applyView(ctx);
    // graticule
    if (S.layers.graticule) { ctx.strokeStyle = 'rgba(80,100,110,0.16)'; ctx.lineWidth = 0.7 * px; ctx.stroke(grat); }
    // land
    ctx.fillStyle = '#f3ecdb'; ctx.fill(base.land, 'evenodd');
    ctx.strokeStyle = 'rgba(70,90,100,0.55)'; ctx.lineWidth = 0.8 * px; ctx.stroke(base.land);

    // ── Indigenous homelands (offscreen, clipped to land, masked by cessions/settlement) ──
    if (S.layers.homeland || S.layers.arch) {
      offHc.setTransform(1, 0, 0, 1, 0, 0); offHc.clearRect(0, 0, offH.width, offH.height); applyView(offHc);
      for (const r of feats.homeland) {
        if (r.a < 0.01 || !inView(r, vb)) continue;
        const dim = (r.p.region === 'alaska' && y > 1971.96) ? 0.5 : 1;
        if (r.arch) { offHc.fillStyle = hexA(r.color, 0.30 * r.a); offHc.fill(r.path); offHc.fillStyle = PAT.arch; offHc.globalAlpha = r.a; offHc.fill(r.path); offHc.globalAlpha = 1; }
        else { offHc.fillStyle = hexA(r.color, 0.42 * r.a * dim); offHc.fill(r.path); }
        offHc.strokeStyle = hexA(r.color, 0.35 * r.a * dim); offHc.lineWidth = 5 * px; offHc.stroke(r.path);
        offHc.strokeStyle = hexA(shade(r.color, -0.35), 0.75 * r.a * dim); offHc.lineWidth = 0.9 * px; offHc.setLineDash([4 * px, 3 * px]); offHc.stroke(r.path); offHc.setLineDash([]);
      }
      offHc.globalCompositeOperation = 'destination-in'; offHc.fillStyle = '#000'; offHc.fill(base.land, 'evenodd');
      offHc.globalCompositeOperation = 'destination-out'; drawMasks(offHc, vb);
      offHc.globalCompositeOperation = 'source-over';
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(offH, 0, 0); applyView(ctx);
    }
    // ── colonial & national ──
    const colOrder = { claim: 0, national: 1, dispute: 3, control: 2, 'us-state-1776': 2, 'us-territory': 2 };
    const cols = feats.colonial.filter((r) => r.a > 0.01 && inView(r, vb)).sort((a, b) => (colOrder[a.p.status] || 0) - (colOrder[b.p.status] || 0));
    for (const r of cols) {
      const st = r.p.status, col = POWER[r.p.power] || '#999';
      if (st === 'dispute') { ctx.fillStyle = PAT.dispute; ctx.globalAlpha = r.a; ctx.fill(r.path, 'evenodd'); ctx.globalAlpha = 1; ctx.strokeStyle = hexA('#b03a2e', 0.8 * r.a); ctx.lineWidth = 1.1 * px; ctx.setLineDash([5 * px, 3 * px]); ctx.stroke(r.path); ctx.setLineDash([]); continue; }
      const fa = st === 'claim' ? 0.17 : st === 'national' ? 0.32 : st === 'us-state-1776' ? 0.6 : st === 'us-territory' ? 0.5 : 0.58;
      ctx.fillStyle = hexA(col, fa * r.a); ctx.fill(r.path, 'evenodd');
      ctx.strokeStyle = hexA(shade(col, -0.3), (st === 'claim' ? 0.85 : 0.7) * r.a);
      ctx.lineWidth = (st === 'claim' ? 1.5 : 0.8) * px;
      if (st === 'claim' && r.p.certainty === 'uncertain') ctx.setLineDash([2 * px, 3 * px]); else if (st === 'claim' || r.p.certainty === 'approximate') ctx.setLineDash([6 * px, 3 * px]);
      ctx.stroke(r.path); ctx.setLineDash([]);
    }
    // ── United States units ──
    for (const r of feats.us) {
      if (r.a < 0.01 || !inView(r, vb)) continue;
      const st = US_STYLE[r.p.kind] || US_STYLE.unorganized;
      if (r.p.kind === 'us-claim') { ctx.fillStyle = PAT.usclaim; ctx.globalAlpha = r.a; ctx.fill(r.path, 'evenodd'); ctx.globalAlpha = 1; }
      else if (r.p.kind === 'joint') { ctx.fillStyle = PAT.joint; ctx.globalAlpha = r.a * 0.9; ctx.fill(r.path, 'evenodd'); ctx.globalAlpha = 1; }
      else if (r.p.kind !== 'proposed') { ctx.fillStyle = hexA(r.p.kind === 'independent' ? (POWER[r.p.power] || st.fill) : st.fill, st.a * r.a); ctx.fill(r.path, 'evenodd'); }
    }
    // unceded overlay (US claims minus land ceded by treaty / colonial settlement)
    if (S.layers.unceded && S.layers.us && y >= 1776.5) {
      offUc.setTransform(1, 0, 0, 1, 0, 0); offUc.clearRect(0, 0, offU.width, offU.height); applyView(offUc);
      offUc.fillStyle = PAT.stipple;
      for (const r of feats.us) { if (r.a < 0.01 || !inView(r, vb) || r.p.kind === 'independent' || r.p.kind === 'proposed' || r.p.kind === 'joint' || r.p.kind === 'us-claim') continue; offUc.globalAlpha = r.a; offUc.fill(r.path, 'evenodd'); }
      for (const r of feats.colonial) { if (r.a < 0.01 || r.p.id !== 'rev-western-claims') continue; offUc.globalAlpha = r.a; offUc.fill(r.path, 'evenodd'); }
      offUc.globalAlpha = 1;
      offUc.globalCompositeOperation = 'destination-out'; drawMasks(offUc, vb); offUc.globalCompositeOperation = 'source-over';
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(offU, 0, 0); applyView(ctx);
    }
    // cession boundaries (optional) and newly ceded flash
    if (S.layers.cessions) {
      ctx.lineWidth = 0.6 * px; ctx.strokeStyle = 'rgba(160,82,45,0.55)';
      for (const r of feats.cession) { if (r.start > y) break; if (inView(r, vb)) ctx.stroke(r.path); }
    }
    if (S.layers.cessFlash) {
      for (const r of feats.cession) {
        if (r.start > y) break; const age = y - r.start; if (age > 2 || !inView(r, vb)) continue;
        const f = 1 - age / 2; ctx.fillStyle = `rgba(214,110,40,${0.45 * f})`; ctx.fill(r.path, 'evenodd');
        ctx.strokeStyle = `rgba(150,60,10,${0.9 * f})`; ctx.lineWidth = 1.1 * px; ctx.stroke(r.path);
      }
    }
    // modern tribal lands
    if (S.layers.tribal) for (const r of feats.tribal) {
      if (r.a < 0.01 || !inView(r, vb)) continue;
      const stat = r.p.type === 'otsa' || r.p.type === 'statistical' || r.p.type === 'anvsa';
      if (stat) { ctx.fillStyle = PAT.statistical; ctx.globalAlpha = r.a * 0.8; ctx.fill(r.path, 'evenodd'); ctx.globalAlpha = 1; }
      else { ctx.fillStyle = `rgba(160,70,30,${0.62 * r.a})`; ctx.fill(r.path, 'evenodd'); }
      ctx.strokeStyle = `rgba(110,45,15,${0.8 * r.a})`; ctx.lineWidth = 0.5 * px; ctx.stroke(r.path);
    }
    // water on top
    if (S.layers.water) {
      ctx.fillStyle = '#c9d9de'; ctx.fill(base.lakes, 'evenodd'); ctx.strokeStyle = 'rgba(70,100,115,0.5)'; ctx.lineWidth = 0.5 * px; ctx.stroke(base.lakes);
      ctx.strokeStyle = 'rgba(80,120,145,0.75)'; ctx.lineWidth = 1.0 * px; ctx.stroke(base.riversMajor);
      if (k / kFit > 1.3) { ctx.lineWidth = 0.6 * px; ctx.strokeStyle = 'rgba(80,120,145,0.55)'; ctx.stroke(base.riversMinor); }
    }
    // US borders on top of water for crisp boundaries
    for (const r of feats.us) {
      if (r.a < 0.01 || !inView(r, vb)) continue;
      const kd = r.p.kind;
      ctx.strokeStyle = kd === 'proposed' ? `rgba(120,60,120,${0.85 * r.a})` : kd === 'us-claim' || kd === 'joint' ? `rgba(50,75,105,${0.9 * r.a})` : `rgba(32,44,62,${0.75 * r.a})`;
      ctx.lineWidth = (kd === 'state' || kd === 'district' ? 0.8 : 0.9) * px;
      if (kd === 'proposed' || kd === 'us-claim' || kd === 'joint' || kd === 'unorganized') ctx.setLineDash([5 * px, 3 * px]);
      ctx.stroke(r.path); ctx.setLineDash([]);
    }
    // event highlight + hover outline
    if (hlSet.size) {
      const pulse = 0.55 + 0.45 * Math.sin(now / 260);
      for (const r of hlSet) { if (r.layer !== 'cession' && r.a < 0.05) continue; ctx.strokeStyle = `rgba(255,248,225,${0.9})`; ctx.lineWidth = 5 * px; ctx.stroke(r.path); ctx.strokeStyle = `rgba(150,40,20,${0.55 + 0.45 * pulse})`; ctx.lineWidth = 2.4 * px; ctx.stroke(r.path); }
    }
    if (S.hoverFeat && S.hoverFeat.path) { ctx.strokeStyle = 'rgba(20,20,20,0.85)'; ctx.lineWidth = 1.8 * px; ctx.stroke(S.hoverFeat.path); }
    // places & labels (screen space)
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawLabels(vb, k);
    drawPlaces(k);
  }

  // ───────────────────────── labels ─────────────────────────
  const boxes = [];
  const collide = (b) => boxes.some((o) => !(b[2] < o[0] || b[0] > o[2] || b[3] < o[1] || b[1] > o[3]));
  function placeText(text, x, y, font, color, halo, opts = {}) {
    ctx.font = font; const w = ctx.measureText(text).width + (opts.spacing || 0) * text.length; const h = opts.size || 12;
    const b = [x - w / 2 - 2, y - h / 2 - 1, x + w / 2 + 2, y + h / 2 + 1];
    if (b[2] < 0 || b[0] > W || b[3] < 0 || b[1] > H) return false;
    if (!opts.force && collide(b)) return false;
    boxes.push(b);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = (opts.spacing || 0) + 'px';
    ctx.lineJoin = 'round'; ctx.strokeStyle = halo; ctx.lineWidth = 3; ctx.globalAlpha = opts.alpha == null ? 1 : opts.alpha; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.globalAlpha = 1;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    return true;
  }
  const scr = (p) => [p[0] * view.k + view.x, p[1] * view.k + view.y];
  const SHORT = { 'Unorganized Federal Territory': 'Unorganized Territory' };
  function maskedAt(x, y) {
    for (const m of feats.mask) if (m.t > 0 && probe.isPointInPath(m.path, x, y, 'evenodd')) return m;
    for (const m of feats.cession) { if (m.start > S.year) break; const b = m.bbox; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue; if (probe.isPointInPath(m.path, x, y, 'evenodd')) return m; }
    return null;
  }
  const labelCache = new Map(); let labelKey = '';
  function drawLabels(vb, k) {
    boxes.length = 0;
    if (!S.layers.labels) return;
    const serif = '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif';
    const seen = new Set();
    // 1) highlighted event features first
    const list = [];
    for (const r of feats.us) if (r.a > 0.4 && r.lp && inView(r, vb)) list.push(r);
    for (const r of feats.colonial) if (r.a > 0.4 && r.lp && inView(r, vb)) list.push(r);
    const pri = (r) => (hlSet.has(r) ? 0 : r.layer === 'us' ? 1 : r.p.status === 'national' ? 2 : r.p.status === 'control' || r.p.status === 'us-state-1776' ? 3 : 4);
    list.sort((a, b) => pri(a) - pri(b) || b.area - a.area);
    for (const r of list) {
      const ap = r.area * k * k; if (ap < 900) continue;
      const nm = SHORT[r.p.name] || r.p.name; if (seen.has(nm)) continue;
      const [x, y] = scr(r.lp);
      const size = clamp(Math.sqrt(ap) / 11, 9, r.layer === 'us' ? 14 : 15);
      let text = nm.replace(/ \(.*\)$/, '');
      const isUS = r.layer === 'us';
      if (isUS && r.p.kind === 'state' && (text.length * size * 0.62 > Math.sqrt(ap) * 1.25)) text = r.p.abbr || text;
      const col = isUS ? (r.p.kind === 'state' || r.p.kind === 'district' ? '#1c2c40' : '#2f4a68') : shade(POWER[r.p.power] || '#666', -0.55);
      const font = `${isUS && r.p.kind !== 'state' ? 'italic ' : ''}${r.p.status === 'claim' ? 'italic ' : ''}600 ${size.toFixed(1)}px ${serif}`;
      if (placeText(isUS && r.p.kind === 'state' ? text.toUpperCase() : text, x, y, font, col, 'rgba(250,246,236,0.85)', { size, spacing: isUS && r.p.kind === 'state' ? 0.8 : 0.2 })) seen.add(nm);
    }
    // 2) homelands
    if (S.layers.homeland || S.layers.arch) {
      const key = `${Math.floor(S.year * 4)}|${feats.mask.filter((m) => m.t).length}`;
      if (key !== labelKey) { labelCache.clear(); labelKey = key; }
      for (const r of feats.homeland) {
        if (r.a < 0.5 || !inView(r, vb)) continue;
        const ap = r.area * k * k; if (ap < 1400) continue;
        let pt = labelCache.get(r.id);
        if (pt === undefined) { pt = r.cands.find((c) => !maskedAt(c[0], c[1])) || null; labelCache.set(r.id, pt); }
        if (!pt) continue;
        const [x, y] = scr(pt);
        const size = clamp(Math.sqrt(ap) / 12, 9, 13.5);
        const nm = r.p.name.replace(/ \(.*?\)/, '').replace(/ — .*/, '');
        placeText(nm, x, y, `italic ${size.toFixed(1)}px ${serif}`, r.arch ? '#5a4a34' : shade(r.color, -0.6), 'rgba(250,244,230,0.8)', { size });
      }
    }
  }
  function drawPlaces(k) {
    if (!S.layers.places) return;
    const z = k / kFit, y = S.year;
    for (const p of places) {
      if (y < p.from || y >= p.to) continue;
      const major = p.k === 'capital' || p.k === 'site';
      if (!major && z < 1.6) continue;
      if (major && z < 0.9 && p.k !== 'capital') continue;
      const [x, yy] = scr(p.xy); if (x < -10 || x > W + 10 || yy < -10 || yy > H + 10) continue;
      const col = p.p === 'Indigenous' ? '#7a3a14' : shade(POWER[p.p] || '#555', -0.4);
      ctx.beginPath();
      if (p.k === 'capital') { ctx.arc(x, yy, 3.6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke(); ctx.beginPath(); ctx.arc(x, yy, 1.4, 0, 7); ctx.fillStyle = col; ctx.fill(); }
      else if (p.k === 'site') { ctx.moveTo(x, yy - 4); ctx.lineTo(x + 3.6, yy + 2.6); ctx.lineTo(x - 3.6, yy + 2.6); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8; ctx.stroke(); }
      else { ctx.rect(x - 2.4, yy - 2.4, 4.8, 4.8); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8; ctx.stroke(); }
      if (z > 1.1 || p.k === 'capital') { ctx.font = '11px system-ui,sans-serif'; const w = ctx.measureText(p.n).width; const b = [x + 5, yy - 7, x + 9 + w, yy + 7]; if (!collide(b)) { boxes.push(b); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(250,246,236,0.9)'; ctx.strokeText(p.n, x + 6, yy); ctx.fillStyle = '#2d2a24'; ctx.fillText(p.n, x + 6, yy); } }
    }
  }

  // ───────────────────────── main loop ─────────────────────────
  function frame(now) {
    const dt = Math.min(0.1, (now - lastFrame) / 1000); lastFrame = now;
    if (S.playing) advancePlay(dt);
    const moving = stepAlphas(dt);
    if (needs || moving || hlSet.size) { render(now); needs = false; }
    requestAnimationFrame(frame);
  }

  // ───────────────────────── hit testing & info panel ─────────────────────────
  function hitAt(mx, my) {
    const x = (mx - view.x) / view.k, y = (my - view.y) / view.k;
    const out = [];
    const inP = (r) => { const b = r.bbox; return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && probe.isPointInPath(r.path, x, y, 'evenodd'); };
    // place markers
    for (const p of places) { if (S.year < p.from || S.year >= p.to || !S.layers.places) continue; const [sx, sy] = scr(p.xy); if (Math.hypot(sx - mx, sy - my) < 7) out.push({ type: 'place', p }); }
    // land check
    const onLand = probe.isPointInPath(base.land, x, y, 'evenodd') && !(S.layers.water && probe.isPointInPath(base.lakes, x, y, 'evenodd'));
    if (!onLand) return out;
    for (const r of feats.tribal) if (r.t && r.a > 0.3 && inP(r)) out.push({ type: 'tribal', r });
    for (const r of feats.us) if (r.t && inP(r)) out.push({ type: 'us', r });
    const cols = feats.colonial.filter((r) => r.t && inP(r));
    cols.sort((a, b) => (a.p.status === 'claim') - (b.p.status === 'claim'));
    for (const r of cols) out.push({ type: 'colonial', r });
    const masked = maskedAt(x, y);
    let homeHit = false;
    for (const r of feats.homeland) if (r.t && inP(r)) { out.push({ type: 'homeland', r, masked }); homeHit = true; }
    let cess = null; for (const m of feats.cession) { if (m.start > S.year) break; if (inP(m)) { cess = m; break; } }
    const frontier = feats.mask.find((m) => m.t && inP(m));
    if (cess) out.push({ type: 'cession', r: cess });
    if (frontier && (homeHit || S.year < 1830) && !(cess && S.year >= 1830)) out.push({ type: 'mask', r: frontier });
    if (!masked && S.year >= 1784 && out.some((o) => o.type === 'us') && S.layers.unceded) out.push({ type: 'unceded' });
    // later cessions here (context): show the one that will cede this land, if any
    if (!masked && S.year >= 1700) { const next = feats.cession.find((m) => m.start > S.year && inP(m)); if (next) out.push({ type: 'future-cession', r: next }); }
    return out;
  }
  const STATUS_BADGE = {
    claim: ['b-claim', 'Claim'], control: ['b-control', 'Effective control / settlement'], national: ['b-control', 'Sovereign state'], dispute: ['b-dispute', 'Disputed'],
    'us-state-1776': ['b-state', 'State (independence declared)'], 'us-territory': ['b-terr', 'US territory'],
  };
  const CERT = { documented: ['b-doc', 'Documented boundary'], approximate: ['b-approx', 'Approximate boundary'], uncertain: ['b-uncertain', 'Uncertain / nominal extent'] };
  const badge = ([c, t]) => `<span class="badge ${c}">${esc(t)}</span>`;
  function chipColor(o) {
    if (o.type === 'us') { const st = US_STYLE[o.r.p.kind]; return o.r.p.kind === 'independent' ? POWER[o.r.p.power] : st ? st.fill : '#999'; }
    if (o.type === 'colonial') return o.r.p.status === 'dispute' ? '#b03a2e' : POWER[o.r.p.power] || '#999';
    if (o.type === 'homeland') return o.r.color;
    if (o.type === 'cession' || o.type === 'future-cession') return '#d66e28';
    if (o.type === 'tribal') return '#a0461e';
    return '#999';
  }
  function entryHTML(o) {
    const chip = `<span class="chip" style="background:${chipColor(o)}"></span>`;
    if (o.type === 'us') {
      const p = o.r.p, st = US_STYLE[p.kind] || {};
      const kindBadge = { state: ['b-state', 'US state'], district: ['b-state', 'Federal district'], territory: ['b-terr', 'Organized territory'], unorganized: ['b-unorg', 'US-held, unorganized'], 'indian-territory': ['b-unorg', 'Unorganized: Indian Territory'], 'us-claim': ['b-claim', 'US claim'], joint: ['b-dispute', 'Joint occupation (US–UK)'], independent: ['b-control', 'Independent republic'], proposed: ['b-approx', 'Proposed, never recognized'] }[p.kind] || ['b-unorg', st.label || p.kind];
      const pre = p.nbid ? p.nbid.replace(/_\d+$/, '') : '';
      const sh = statehoodByPrefix.get(pre);
      const adm = sh && p.kind === 'state' ? `<dt>Statehood</dt><dd>${fmtDate(sh.date)} (${sh.ord}${[, 'st', 'nd', 'rd'][sh.ord % 10 > 3 || [11, 12, 13].includes(sh.ord) ? 0 : sh.ord % 10] || 'th'} state)</dd>` : '';
      const power = p.kind === 'independent' ? (p.power === 'Texas' ? 'Republic of Texas' : 'Vermont Republic') : 'United States';
      return `<div class="ient"><h3>${chip}${esc(p.name)}</h3>${badge(kindBadge)}${badge(CERT.documented)}
        <dl class="meta"><dt>Power</dt><dd>${esc(power)}</dd><dt>This configuration</dt><dd>${fmtDate(p.startDate)} – ${p.endDate ? fmtDate(p.endDate) : 'present'}</dd>${adm}${p.sqmi ? `<dt>Area</dt><dd>${Number(p.sqmi).toLocaleString()} sq mi</dd>` : ''}</dl>
        <p>${esc(p.change)}</p>
        <div class="src">Boundary &amp; dates: Newberry Library, Atlas of Historical County Boundaries ${esc(p.citation || '')}.${p.kind === 'independent' && p.power === 'Texas' ? ' Polygon shows the Republic\'s <i>claimed</i> extent; see "area of effective control".' : ''}</div></div>`;
    }
    if (o.type === 'colonial') {
      const p = o.r.p;
      return `<div class="ient"><h3>${chip}${esc(p.name)}</h3>${badge(STATUS_BADGE[p.status] || ['b-claim', p.status])}${badge(CERT[p.certainty] || CERT.approximate)}
        <dl class="meta"><dt>Power</dt><dd>${esc(POWER_LABEL[p.power] || p.power)}</dd><dt>Shown</dt><dd>${fmtSpan(o.r.start, o.r.end)}</dd></dl>
        <p>${esc(p.desc)}</p>${p.frontierNote ? `<p class="muted"><i>Settled-area snapshot:</i> ${esc(p.frontierNote)}</p>` : ''}
        <div class="src">Sources: ${esc((p.sources || []).join('; ') || '—')}</div></div>`;
    }
    if (o.type === 'homeland') {
      const p = o.r.p, ph = p.phase;
      const masked = o.masked;
      const srcs = (p.src || []).map((k) => A.indigenousSources[k] || k);
      const isArch = p.kind === 'archaeological';
      return `<div class="ient"><h3>${chip}${esc(p.name)}</h3>${badge(isArch ? ['b-approx', 'Archaeological culture'] : ['b-homeland', 'Approximate homeland'])}${badge(['b-uncertain', 'Approximate, not a surveyed border'])}
        <dl class="meta">${p.also ? `<dt>Includes</dt><dd>${esc(p.also)}</dd>` : ''}<dt>Language</dt><dd>${esc(p.family || '—')}</dd><dt>This extent</dt><dd>${fmtSpan(o.r.start, o.r.end)}</dd></dl>
        ${masked ? `<p class="muted"><b>At this exact spot</b> the land had already been ceded or colonized by ${fmtYear(S.year)} (see below). The homeland is shown only where it had not yet been ceded.</p>` : ''}
        <p>${esc(p.desc)}</p>${ph.note ? `<p class="muted">${esc(ph.note)}</p>` : ''}
        ${p.today ? `<p><b>Today:</b> ${esc(p.today)}</p>` : ''}
        <div class="src">Generalized from: ${esc(srcs.join('; '))}.</div></div>`;
    }
    if (o.type === 'cession' || o.type === 'future-cession') {
      const p = o.r.p; const fut = o.type === 'future-cession';
      return `<div class="ient"><h3>${chip}${fut ? 'Will be ceded' : 'Ceded to the United States'}: Royce area ${esc(p.num)}</h3>${badge(['b-ceded', fut ? 'Future cession' : 'Treaty / agreement cession'])}${badge(CERT.documented)}
        <dl class="meta"><dt>Date</dt><dd>${fmtDate(p.date)}${p.date2 ? ` (also ${fmtDate(p.date2)})` : ''}</dd><dt>By</dt><dd>${esc(p.tribes)}</dd>${p.states ? `<dt>States</dt><dd>${esc(p.states)}</dd>` : ''}</dl>
        ${p.present ? `<p class="muted"><b>Present-day successor tribes:</b> ${esc(p.present.length > 420 ? p.present.slice(0, 420) + '…' : p.present)}</p>` : ''}
        <p class="muted">A cession records when the US obtained a treaty or agreement. Many were coerced or fraudulent, and people often remained on the land.</p>
        <div class="src">Royce, <i>Indian Land Cessions in the United States</i> (1899), digitized by the USDA Forest Service. ${p.royce ? `<a href="${esc(p.royce)}" target="_blank" rel="noopener">Royce schedule entry</a>` : ''}${p.kappler ? ` · <a href="${esc(p.kappler)}" target="_blank" rel="noopener">Treaty text (Kappler)</a>` : ''}</div></div>`;
    }
    if (o.type === 'mask') {
      const p = o.r.p;
      return `<div class="ient"><h3><span class="chip" style="background:#e8dcc4"></span>Colonial settlement / acquisition (approximate)</h3>${badge(CERT.approximate)}<p>${esc(p.note)}</p><div class="src">Generalized frontier (see Sources &amp; method). Shown ${fmtSpan(o.r.start, o.r.end)}.</div></div>`;
    }
    if (o.type === 'unceded') {
      return `<div class="ient"><h3><span class="chip" style="background:#c9a27a"></span>Not yet ceded by treaty</h3>${badge(['b-claim', 'US claim ≠ US control'])}<p>The United States claimed this land, but as of ${fmtYear(S.year)} no federal treaty or agreement had transferred it from its Indigenous owners (per Royce\'s schedule). In practice it remained under Indigenous control or contested.</p></div>`;
    }
    if (o.type === 'tribal') {
      const p = o.r.p;
      const tl = { reservation: 'Reservation / tribal land', trust: 'Off-reservation trust land', otsa: 'Oklahoma Tribal Statistical Area', anvsa: 'Alaska Native Village Statistical Area', hhl: 'Hawaiian Home Land', statistical: 'Tribal statistical area' }[p.type];
      return `<div class="ient"><h3>${chip}${esc(p.name)}</h3>${badge(['b-homeland', tl])}${badge(CERT.documented)}
        <p class="muted">Boundary as of 2023, shown from ${p.type === 'hhl' ? '1921' : p.type === 'anvsa' ? '1971' : '1934 (Indian Reorganization Act)'} as an approximation of modern geography. Individual reservations were created between the 1600s and the present, and many were larger before allotment.${p.type === 'otsa' ? ' Note: OTSAs are Census statistical areas. The US Supreme Court held in McGirt v. Oklahoma (2020) that the Muscogee reservation was never disestablished, and courts have applied the same reasoning to other Oklahoma nations.' : ''}</p>
        <div class="src">US Census Bureau, 2023 AIANNH cartographic boundary file.</div></div>`;
    }
    if (o.type === 'place') {
      const p = o.p;
      return `<div class="ient"><h3><span class="chip" style="background:${p.p === 'Indigenous' ? '#7a3a14' : POWER[p.p] || '#777'}"></span>${esc(p.n)}</h3>${badge(['b-approx', { site: 'Indigenous town / site', capital: 'Capital', fort: 'Fort / post', mission: 'Mission', settlement: 'Settlement' }[p.k]])}
        <dl class="meta"><dt>Founded</dt><dd>${p.from < 1200 ? 'c. ' + Math.floor(p.from) : fmtYear(p.from)}</dd>${p.to < Y_MAX ? `<dt>Until</dt><dd>${fmtYear(p.to)}</dd>` : ''}<dt>By</dt><dd>${esc(POWER_LABEL[p.p] || p.p)}</dd></dl>${p.note ? `<p>${esc(p.note)}</p>` : ''}</div>`;
    }
    return '';
  }
  function showInfo(list, mx, my) {
    const body = $('#info-body');
    if (!list.length) { body.innerHTML = `<p class="muted">Ocean or no data at this point in ${fmtYear(S.year)}.</p>`; return; }
    body.innerHTML = `<p class="muted" style="margin:0 0 4px">${fmtYear(S.year, true)} · ${list.length} layer${list.length > 1 ? 's' : ''} at this point</p>` + list.map(entryHTML).join('');
  }
  const tip = $('#hover-tip');
  let hoverRAF = 0, lastHover = null;
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons) { tip.classList.add('hidden'); return; }
    lastHover = [e.offsetX, e.offsetY];
    if (!hoverRAF) hoverRAF = requestAnimationFrame(() => { hoverRAF = 0; doHover(); });
  });
  canvas.addEventListener('pointerleave', () => { tip.classList.add('hidden'); S.hoverFeat = null; invalidate(); });
  function doHover() {
    if (!lastHover) return;
    const [mx, my] = lastHover; const hits = hitAt(mx, my);
    const top = hits.find((h) => h.type !== 'unceded' && h.type !== 'future-cession' && h.type !== 'mask');
    S.hoverFeat = top && top.r ? top.r : null;
    if (top) {
      const label = top.type === 'place' ? top.p.n : top.type === 'cession' ? `Ceded ${fmtDate(top.r.p.date)}: ${top.r.p.tribes}` : top.r.p.name;
      const sub = hits.filter((h) => h !== top && (h.type === 'homeland' && !h.masked || h.type === 'colonial')).slice(0, 2).map((h) => h.r.p.name.replace(/ \(.*\)/, ''));
      tip.innerHTML = `<b>${esc(label)}</b>${sub.length ? '<br>' + sub.map(esc).join('<br>') : ''}`;
      tip.style.left = Math.min(mx + 14, W - 290) + 'px'; tip.style.top = (my + 14) + 'px'; tip.classList.remove('hidden');
    } else tip.classList.add('hidden');
    if (!S.pinned) showInfo(hits, mx, my);
    invalidate();
  }
  canvas.addEventListener('click', (e) => {
    const hits = hitAt(e.offsetX, e.offsetY); S.pinned = [e.offsetX, e.offsetY]; $('#info').classList.add('pinned'); showInfo(hits);
  });
  $('#info-close').onclick = () => { S.pinned = null; $('#info').classList.remove('pinned'); };

  // ───────────────────────── timeline ─────────────────────────
  // Piecewise-linear scale: dense periods get more room. Constant playback speed along the track ⇒ adaptive years/second.
  const ANCH = [[1200, 0], [1490, 0.09], [1600, 0.17], [1750, 0.37], [1900, 0.80], [Y_MAX, 1]];
  function y2u(y) { for (let i = 1; i < ANCH.length; i++) if (y <= ANCH[i][0]) { const [a, ua] = ANCH[i - 1], [b, ub] = ANCH[i]; return ua + (y - a) / (b - a) * (ub - ua); } return 1; }
  function u2y(u) { for (let i = 1; i < ANCH.length; i++) if (u <= ANCH[i][1]) { const [a, ua] = ANCH[i - 1], [b, ub] = ANCH[i]; return a + (u - ua) / (ub - ua) * (b - a); } return Y_MAX; }
  const ERAS = [[1200, 1492, 'Before European contact'], [1492, 1607, 'Contact & entradas'], [1607, 1763, 'Colonial empires'], [1763, 1783, 'Revolution'], [1783, 1848, 'Early republic & removal'], [1848, 1890, 'Western conquest'], [1890, 1945, 'Allotment & empire'], [1945, Y_MAX, 'Self-determination era']];
  const svg = d3.select('#tl-svg');
  let TW = 0, TH = 0, PADL = 18, PADR = 22;
  const ux = (u) => PADL + u * (TW - PADL - PADR);
  const xu = (x) => clamp((x - PADL) / (TW - PADL - PADR), 0, 1);
  function drawTimeline() {
    const r = $('#tl-track-wrap').getBoundingClientRect(); TW = r.width; TH = r.height;
    svg.attr('viewBox', `0 0 ${TW} ${TH}`); svg.selectAll('*').remove();
    const eraY = 8, eraH = 18, evY0 = 34, evY1 = TH - 44, axisY = TH - 34;
    const g = svg.append('g');
    ERAS.forEach(([a, b, nm], i) => {
      const x0 = ux(y2u(a)), x1 = ux(y2u(b));
      g.append('rect').attr('x', x0).attr('y', eraY).attr('width', Math.max(0, x1 - x0 - 1)).attr('height', eraH).attr('fill', i % 2 ? '#e7dec9' : '#ded3ba').attr('rx', 2);
      const t = g.append('text').attr('class', 'era-label').attr('x', (x0 + x1) / 2).attr('y', eraY + 13).attr('text-anchor', 'middle').text(nm);
      if (t.node().getComputedTextLength() > x1 - x0 - 6) t.text(x1 - x0 > 40 ? nm.split(' ')[0] : '');
    });
    // axis
    g.append('line').attr('x1', ux(0)).attr('x2', ux(1)).attr('y1', axisY).attr('y2', axisY).attr('stroke', '#8a8070');
    const ticks = [1200, 1300, 1400, 1500, 1550, 1600, 1650, 1700, 1750, 1775, 1800, 1825, 1850, 1875, 1900, 1925, 1950, 1975, 2000, 2026];
    let lastX = -99;
    for (const yv of ticks) { const x = ux(y2u(yv)); g.append('line').attr('x1', x).attr('x2', x).attr('y1', axisY).attr('y2', axisY + 5).attr('stroke', '#8a8070'); if (x - lastX > 34) { g.append('text').attr('class', 'tick-label').attr('x', x).attr('y', axisY + 17).attr('text-anchor', 'middle').text(yv); lastX = x; } }
    // event ticks, stacked in rows by category
    const rows = ['indigenous', 'war', 'treaty', 'colonial', 'exploration', 'us', 'modern'];
    const rh = (evY1 - evY0) / rows.length;
    const evg = g.append('g');
    events.forEach((e, i) => {
      const x = ux(y2u(e.y)), row = rows.indexOf(e.cat); const yy = evY0 + Math.max(0, row) * rh;
      evg.append('line').attr('class', 'ev-tick').attr('x1', x).attr('x2', x).attr('y1', yy + 1).attr('y2', yy + rh - 1)
        .attr('stroke', (EVENT_CAT[e.cat] || ['#777'])[0]).attr('stroke-width', 1.6).attr('stroke-opacity', 0.85)
        .on('click', (ev) => { ev.stopPropagation(); jumpToEvent(i); })
        .append('title').text(`${fmtDate(e.d)} — ${e.t}`);
    });
    // thumb
    const th = g.append('g').attr('id', 'tl-thumb');
    th.append('rect').attr('x', -1).attr('y', 4).attr('width', 2).attr('height', TH - 26).attr('fill', '#8c3b2a').attr('class', 'thumb-line');
    th.append('path').attr('d', `M-7,${axisY - 2} L7,${axisY - 2} L0,${axisY + 7} Z`).attr('fill', '#8c3b2a');
    th.append('circle').attr('cx', 0).attr('cy', 4).attr('r', 4).attr('fill', '#8c3b2a');
    updateThumb();
  }
  function updateThumb() { d3.select('#tl-thumb').attr('transform', `translate(${ux(y2u(S.year))},0)`); svg.attr('aria-valuenow', Math.floor(S.year)).attr('aria-valuetext', fmtYear(S.year, true)); }
  let dragTL = false;
  svg.on('pointerdown', (e) => { if (e.target.classList && e.target.classList.contains('ev-tick')) return; dragTL = true; svg.node().setPointerCapture(e.pointerId); stopPlay(); setYear(u2y(xu(d3.pointer(e)[0]))); })
    .on('pointermove', (e) => { if (dragTL) setYear(u2y(xu(d3.pointer(e)[0]))); })
    .on('pointerup pointercancel', () => { dragTL = false; writeHash(); });
  svg.on('keydown', (e) => { if (e.key === 'Home') { setYear(Y_MIN); e.preventDefault(); } if (e.key === 'End') { setYear(Y_MAX); e.preventDefault(); } });

  // ───────────────────────── year changes ─────────────────────────
  function setYear(y, opts = {}) {
    S.year = clamp(y, Y_MIN, Y_MAX);
    if (!opts.keepEvent) S.evManual = false;
    updateTargets(); updateThumb(); updateYearUI(); updateEventCard();
    if (S.pinned) showInfo(hitAt(S.pinned[0], S.pinned[1]));
    invalidate();
  }
  function updateYearUI() {
    $('#tl-year-num').textContent = Math.floor(S.year);
    $('#tl-year-sub').textContent = S.year >= 1490 ? monthOf(S.year) : (S.year < 1500 ? 'approx.' : '');
    $('#year-watermark').textContent = Math.floor(S.year);
  }
  let hashTimer = 0;
  function writeHash() { clearTimeout(hashTimer); hashTimer = setTimeout(() => history.replaceState(null, '', `#y=${S.year.toFixed(2)}`), 300); }

  // ───────────────────────── events card ─────────────────────────
  function holdFor(y) { return y < 1490 ? 45 : y < 1600 ? 8 : y < 1750 ? 4 : y < 1900 ? 1.6 : 4; }
  function currentEventIndex() {
    let idx = -1;
    for (let i = 0; i < events.length; i++) { if (events[i].y <= S.year + 1e-6) idx = i; else break; }
    if (idx < 0) return -1;
    return S.year - events[idx].y <= holdFor(events[idx].y) ? idx : -1;
  }
  function updateEventCard() {
    const idx = S.evManual ? S.evIdx : currentEventIndex();
    S.evIdx = idx;
    const card = $('#event-card');
    hlSet = new Set();
    if (idx < 0) { card.classList.add('hidden'); return; }
    const e = events[idx];
    for (const id of e.hl || []) for (const r of byId.get(id) || []) if (r.layer === 'homeland' ? live(r, S.year) : true) hlSet.add(r);
    if (e.cess) for (const r of feats.cession) if (Math.abs(r.start - e.y) < 0.03) hlSet.add(r);
    const cat = EVENT_CAT[e.cat] || ['#777', ''];
    card.style.borderLeftColor = cat[0];
    card.innerHTML = `<div class="ev-year"><span><span class="ev-cat" style="color:${cat[0]}">${esc(cat[1])}</span> · ${esc(fmtDate(e.d))}</span><span class="ev-nav"><button data-ev="-1" title="Previous event">◀</button><button data-ev="1" title="Next event">▶</button><button data-ev="0" title="Dismiss">×</button></span></div>
      <h2>${esc(e.t)}</h2>${e.from || e.to ? `<div class="ev-fromto">${e.from ? `From <b>${esc(e.from)}</b>` : ''}${e.from && e.to ? ' → ' : ''}${e.to ? `${e.from ? '' : 'To '}<b>${esc(e.to)}</b>` : ''}</div>` : ''}
      <p>${esc(e.desc || '')}</p>${hlSet.size ? `<p class="muted" style="margin-top:6px;font-size:11.5px">Affected areas are outlined on the map.</p>` : ''}`;
    card.classList.remove('hidden');
    card.querySelectorAll('button').forEach((b) => (b.onclick = () => { const d = +b.dataset.ev; if (!d) { card.classList.add('hidden'); hlSet = new Set(); S.evManual = true; S.evIdx = -1; invalidate(); return; } jumpToEvent(clamp(idx + d, 0, events.length - 1)); }));
  }
  function jumpToEvent(i) { stopPlay(); S.evManual = true; S.evIdx = i; setYear(events[i].y + 1e-5, { keepEvent: true }); writeHash(); }
  function nextEvent(dir) {
    const y = S.year; let i;
    if (dir > 0) i = events.findIndex((e) => e.y > y + 0.002); else { i = -1; for (let j = events.length - 1; j >= 0; j--) if (events[j].y < y - 0.002) { i = j; break; } }
    if (i >= 0) jumpToEvent(i);
  }

  // ───────────────────────── playback ─────────────────────────
  const TRACK_SECONDS = 150;
  function advancePlay(dt) {
    const u = y2u(S.year) + dt * S.speed / TRACK_SECONDS;
    if (u >= 1) { setYear(Y_MAX); stopPlay(); return; }
    setYear(u2y(u));
  }
  function startPlay() { if (S.year >= Y_MAX - 0.01) setYear(Y_MIN); S.playing = true; $('#tl-play').textContent = '❚❚'; }
  function stopPlay() { if (!S.playing) return; S.playing = false; $('#tl-play').textContent = '▶'; writeHash(); }
  $('#tl-play').onclick = () => (S.playing ? stopPlay() : startPlay());
  $('#tl-back').onclick = () => { stopPlay(); setYear(S.year - S.step); writeHash(); };
  $('#tl-fwd').onclick = () => { stopPlay(); setYear(S.year + S.step); writeHash(); };
  $('#tl-prev-ev').onclick = () => nextEvent(-1);
  $('#tl-next-ev').onclick = () => nextEvent(1);
  $('#tl-step').onchange = (e) => (S.step = +e.target.value);
  $('#tl-speed').onchange = (e) => (S.speed = +e.target.value);
  const JUMPS = [['1200', 'Mississippian world'], ['1492-10-12', 'Columbus'], ['1565-09-08', 'St. Augustine'], ['1607-05-14', 'Jamestown'], ['1680-08-10', 'Pueblo Revolt'], ['1700', 'c. 1700'], ['1754-05-28', 'French & Indian War'], ['1763-10-07', 'Proclamation of 1763'], ['1776-07-04', 'Independence'], ['1783-09-03', 'Treaty of Paris 1783'], ['1787-07-13', 'Northwest Ordinance'], ['1803-04-30', 'Louisiana Purchase'], ['1819-02-22', 'Adams–Onís Treaty'], ['1830-05-28', 'Indian Removal Act'], ['1838-05-26', 'Trail of Tears'], ['1845-12-29', 'Texas annexation'], ['1846-06-15', 'Oregon Treaty'], ['1848-07-04', 'Mexican Cession'], ['1850-09-09', 'Compromise of 1850'], ['1853-12-30', 'Gadsden Purchase'], ['1861-04-12', 'Civil War'], ['1867-03-30', 'Alaska Purchase'], ['1868-04-29', 'Fort Laramie 1868'], ['1877-02-28', 'Black Hills seized'], ['1890-12-29', 'Wounded Knee'], ['1898-07-07', 'Hawaiʻi annexed'], ['1912-02-14', 'Contiguous 48 complete'], ['1959-08-21', 'Alaska & Hawaiʻi states'], ['2026-06', 'Present day']];
  $('#tl-jump').innerHTML = '<option value="">Key dates…</option>' + JUMPS.map(([d, n]) => `<option value="${d}">${d.slice(0, 4)} · ${esc(n)}</option>`).join('');
  $('#tl-jump').onchange = (e) => { if (!e.target.value) return; const y = decYear(e.target.value); const i = events.findIndex((ev) => Math.abs(ev.y - y) < 0.003); if (i >= 0) jumpToEvent(i); else { stopPlay(); setYear(y); writeHash(); } e.target.value = ''; };
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
    if (e.key === ' ') { e.preventDefault(); S.playing ? stopPlay() : startPlay(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); e.shiftKey ? nextEvent(1) : (stopPlay(), setYear(S.year + S.step), writeHash()); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); e.shiftKey ? nextEvent(-1) : (stopPlay(), setYear(S.year - S.step), writeHash()); }
    else if (e.key === '+' || e.key === '=') sel.transition().duration(250).call(zoom.scaleBy, 1.5);
    else if (e.key === '-') sel.transition().duration(250).call(zoom.scaleBy, 1 / 1.5);
    else if (e.key === 'Escape') { $('#about').classList.add('hidden'); }
  });

  // ───────────────────────── map controls, legend, layers, about ─────────────────────────
  $('#zoom-in').onclick = () => sel.transition().duration(300).call(zoom.scaleBy, 1.6);
  $('#zoom-out').onclick = () => sel.transition().duration(300).call(zoom.scaleBy, 1 / 1.6);
  $('#zoom-reset').onclick = () => goView('conus');
  $('#view-jump').onchange = (e) => { if (e.target.value) goView(e.target.value); e.target.value = ''; };

  function swatch(draw) { const c = document.createElement('canvas'); c.width = 44; c.height = 24; c.style.width = '22px'; c.style.height = '12px'; const g = c.getContext('2d'); g.scale(2, 2); draw(g); return c; }
  const sw = {
    fill: (col, a, stroke, dash) => (g) => { g.fillStyle = '#f3ecdb'; g.fillRect(0, 0, 22, 12); g.fillStyle = hexA(col, a); g.fillRect(0, 0, 22, 12); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; if (dash) g.setLineDash(dash); g.strokeRect(0.6, 0.6, 20.8, 10.8); } },
    pat: (pat, bg) => (g) => { g.fillStyle = bg || '#f3ecdb'; g.fillRect(0, 0, 22, 12); const m = new DOMMatrix(); pat.setTransform(m.scale(0.5)); g.fillStyle = pat; g.fillRect(0, 0, 22, 12); },
  };
  function buildLegend() {
    const el = $('#legend'); el.innerHTML = '';
    const sec = (t) => { const h = document.createElement('h4'); h.textContent = t; el.appendChild(h); };
    const row = (draw, label) => { const d = document.createElement('div'); d.className = 'lg'; d.appendChild(swatch(draw)); const s = document.createElement('span'); s.innerHTML = label; d.appendChild(s); el.appendChild(d); };
    sec('United States');
    row(sw.fill('#4f6d8f', 0.62, '#202c3e'), 'State');
    row(sw.fill('#86a2c2', 0.55, '#202c3e'), 'Organized territory');
    row(sw.fill('#b9c9db', 0.5, '#202c3e', [3, 2]), 'Acquired / unorganized');
    row(sw.pat(PAT.usclaim), 'US claim (uncertain)');
    row(sw.pat(PAT.joint), 'Joint US–British occupation');
    row(sw.pat(PAT.stipple, '#dfe6ee'), 'Claimed, not yet ceded by treaty');
    row((g) => { g.fillStyle = '#f3ecdb'; g.fillRect(0, 0, 22, 12); g.fillStyle = 'rgba(214,110,40,0.5)'; g.fillRect(0, 0, 22, 12); g.strokeStyle = '#963c0a'; g.strokeRect(0.5, 0.5, 21, 11); }, 'Land ceded in the past ~2 years');
    sec('Colonial & national powers');
    for (const p of ['Spain', 'France', 'Britain', 'Netherlands', 'Sweden', 'Russia', 'Mexico', 'Texas', 'Canada', 'Hawaii']) row(sw.fill(POWER[p], 0.5, shade(POWER[p], -0.3)), POWER_LABEL[p] || p);
    row(sw.fill('#9c9c9c', 0.15, '#555', [5, 3]), 'Pale fill + dashed edge = <i>claim</i>; solid = <i>control</i>');
    row(sw.pat(PAT.dispute), 'Disputed between powers');
    sec('Indigenous');
    row(sw.fill('#b9875a', 0.45, '#6b4520', [3, 2]), 'Homeland (approximate, soft edge)');
    row(sw.pat(PAT.arch, hexA('#9b8466', 0.35)), 'Archaeological culture');
    row(sw.fill('#a0461e', 0.62, '#6e2d0f'), 'Reservation / trust land (2023 bounds)');
    row(sw.pat(PAT.statistical), 'Tribal statistical area');
    sec('Symbols');
    row((g) => { g.fillStyle = '#f3ecdb'; g.fillRect(0, 0, 22, 12); g.beginPath(); g.arc(11, 6, 3.5, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#333'; g.lineWidth = 1.5; g.stroke(); }, 'Capital');
    row((g) => { g.fillStyle = '#f3ecdb'; g.fillRect(0, 0, 22, 12); g.beginPath(); g.moveTo(11, 2); g.lineTo(15, 10); g.lineTo(7, 10); g.closePath(); g.fillStyle = '#7a3a14'; g.fill(); }, 'Indigenous town / site');
    row((g) => { g.fillStyle = '#f3ecdb'; g.fillRect(0, 0, 22, 12); g.fillStyle = '#555'; g.fillRect(8.5, 3.5, 5, 5); }, 'Settlement, fort, mission');
  }
  const LAYER_DEFS = [
    ['homeland', 'Indigenous homelands', 'Approximate; hidden where land was ceded'],
    ['arch', 'Archaeological cultures', 'c. 1200–1650'],
    ['colonialClaim', 'Colonial & national claims', 'Including nominal / paper claims'],
    ['colonialCtrl', 'Colonial control & settlement', 'Where a power actually governed'],
    ['us', 'US states, territories & claims', 'Newberry Library boundaries'],
    ['unceded', '"Claimed but not ceded" stipple', 'US claim minus treaty cessions'],
    ['cessFlash', 'Flash newly ceded land', 'Royce cessions, 1784–1894'],
    ['cessions', 'All treaty-cession outlines', 'Royce areas ceded by the current year'],
    ['tribal', 'Present-day tribal lands', 'Census 2023; shown from 1934'],
    ['places', 'Towns, forts & sites', ''],
    ['water', 'Rivers & lakes', ''],
    ['labels', 'Labels', ''],
    ['graticule', 'Graticule', ''],
  ];
  function buildLayers() {
    const el = $('#layers'); el.innerHTML = '<h4>Layers</h4>' + LAYER_DEFS.map(([k, t, s]) => `<label><input type="checkbox" data-k="${k}" ${S.layers[k] ? 'checked' : ''}><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ''}</span></label>`).join('');
    el.querySelectorAll('input').forEach((i) => (i.onchange = () => { S.layers[i.dataset.k] = i.checked; updateTargets(); labelKey = ''; invalidate(); }));
  }
  const toggle = (btn, panel) => { const b = $(btn), p = $(panel); b.onclick = () => { const h = p.classList.toggle('hidden'); b.setAttribute('aria-expanded', String(!h)); }; };
  toggle('#btn-layers', '#layers'); toggle('#btn-legend', '#legend');
  $('#btn-about').onclick = () => $('#about').classList.remove('hidden');
  $('#about-close').onclick = () => $('#about').classList.add('hidden');
  $('#about').onclick = (e) => { if (e.target.id === 'about') $('#about').classList.add('hidden'); };
  function buildAbout() {
    const nInd = A.indigenous.length;
    $('#about-content').innerHTML = `
      <h2>Sources, method &amp; caveats</h2>
      <p>The map is driven entirely by time-coded geographic data. Every polygon carries a start and end date and the timeline filters them, so nothing is a static picture. Accuracy beats completeness here: where a boundary is uncertain, the map says so, both in the info panel badges and in the line styles (dashed = claim or approximation, dotted = nominal claim, soft-edged = approximate homeland).</p>
      <h3>Datasets</h3>
      <table><tr><th>Layer</th><th>Source</th><th>Quality</th></tr>
      <tr><td>US states, territories, unorganized areas, claims (1783–2000; extended to the present)</td><td>Newberry Library, <i>Atlas of Historical County Boundaries</i>, US_HistStateTerr (generalized 0.001°). It includes the Louisiana Purchase, Oregon Country, the Red River "uncertain boundary area", the Republic of Texas, both versions of the Mexican Cession, the Gadsden Purchase, Indian Territory and every territorial reorganization, with legal citations.</td><td>Documented, day-level dates</td></tr>
      <tr><td>Indian land cessions, 1784–1894</td><td>C. C. Royce, <i>Indian Land Cessions in the United States</i> (1899). The 67 maps were digitized by the USDA Forest Service (S_USA.TribalCededLands, ${feats.cession.length} dated areas) with links to the schedule and to Kappler's treaty texts.</td><td>Documented (as mapped in 1899)</td></tr>
      <tr><td>Present-day tribal lands</td><td>US Census Bureau 2023 AIANNH cartographic boundaries</td><td>Documented (2023)</td></tr>
      <tr><td>Coastlines, lakes, rivers, Canada / Mexico outlines</td><td>Natural Earth (public domain)</td><td>Reference</td></tr>
      <tr><td>Colonial claims &amp; control (Spain, France, Britain, Netherlands, Sweden, Russia, Portugal, Mexico, Texas, Canada, Hawaiʻi)</td><td>Built from the datasets above (e.g. Spanish Louisiana = Newberry Louisiana Purchase polygon; Mexico 1821 = modern Mexico + Texas claim + Mexican Cession + Gadsden; British West Florida north to 32°28′) plus hand-digitized lines after Paullin &amp; Wright (1932), Cappon (1976), the <i>Historical Atlas of Canada</i> and Weber (1992).</td><td>Mixed; flagged per feature</td></tr>
      <tr><td>Indigenous homelands (${nInd} nations, confederacies and cultures)</td><td>Generalized by hand after Sturtevant's <i>Early Indian Tribes, Culture Areas, and Linguistic Stocks</i> (National Atlas, 1967), the Smithsonian <i>Handbook of North American Indians</i>, Tanner's <i>Atlas of Great Lakes Indian History</i> and others. Native Land Digital was used only as a cross-reference.</td><td><b>Approximate</b></td></tr>
      <tr><td>Colonial settlement frontier, 1607–1800</td><td>Generalized from Paullin &amp; Wright's settled-area plates and the Proclamation, Fort Stanwix, Hard Labor, Lochaber, Augusta and Sycamore Shoals lines</td><td><b>Approximate</b></td></tr>
      </table>
      <h3>How Indigenous land is shown</h3>
      <ul>
        <li>Homelands are drawn with soft, dashed edges because they overlapped, were shared and shifted. They are <b>not</b> surveyed borders and must not be read as legal or political boundaries.</li>
        <li>Where a nation moved (e.g. Lakota, Cheyenne, Comanche, Shawnee, Ojibwe, Navajo), its homeland has several dated phases.</li>
        <li>From 1607 the homelands are hidden progressively where land passed out of Indigenous hands: first under the approximate colonial settlement frontier (to 1800), then wherever a dated Royce cession had occurred, plus Texas-specific snapshots, because Texas kept its public lands and so has few federal cessions. What remains visible approximates land <b>not yet ceded</b>. It does not measure continuing Indigenous presence, which never ended.</li>
        <li>The stipple over US territory marks land the US <i>claimed</i> but had not obtained by treaty. This is the clearest picture of the gap between claim and control.</li>
        <li>Not modeled: the loss of about 90 million acres through allotment (1887–1934), the Upper Canada and Numbered Treaties in Canada, and Mexican and Spanish land grants. These are described in the events and info panel text.</li>
        <li>Present-day reservation boundaries (Census 2023) appear from 1934 (Indian Reorganization Act) as an approximation; individual reservations have their own histories.</li>
      </ul>
      <h3>Claim, control, territory, state</h3>
      <p>US land is styled by legal status: <b>state</b> (dark), <b>organized territory</b> (medium), <b>acquired/unorganized</b> (pale, dashed), <b>claim</b> (hatched). For the colonial powers, a pale fill with a dashed edge is a <b>claim</b> and a solid fill is <b>effective control</b> or settlement. Where claim and control diverge (e.g. Spanish Louisiana after its 1800 retrocession to France, Mexico vs. Texas 1836–48, the 1846–48 US occupation, Florida 1819 vs. 1821, Russian America), both are drawn.</p>
      <h3>Known limitations</h3>
      <ul>
        <li>Canadian provincial boundaries are not reconstructed. Canada is shown as one polity with approximate Hudson Bay drainage for Rupert's Land.</li>
        <li>Mexico before 1821 uses modern Mexico as a reference outline only.</li>
        <li>Royce's maps are an 1899 compilation and contain known errors; boundary precision is about 1–5 km after generalization.</li>
        <li>Pre-1500 Indigenous geography is mostly known archaeologically; names of many polities are unknown.</li>
      </ul>
      <h3>Extending the atlas</h3>
      <p>All data lives in <code>/data</code>. Add events in <code>data/events.js</code>, nations in <code>data/indigenous.js</code> and places in <code>data/places.js</code> without a build step. Colonial claims and frontier lines are defined in <code>tools/defs/*.js</code> and compiled by <code>node tools/build.js</code>, which also regenerates the <code>gen-*.js</code> files from the raw downloads. See README.md.</p>`;
  }
  // scale bar
  function updateScale() {
    const mx = W / 2, my = H / 2; const a = proj.invert([(mx - view.x) / view.k, (my - view.y) / view.k]), b = proj.invert([(mx + 100 - view.x) / view.k, (my - view.y) / view.k]);
    if (!a || !b) return; const km100 = d3.geoDistance(a, b) * 6371;
    const nice = [10, 20, 50, 100, 200, 250, 500, 1000, 2000].find((v) => v / km100 * 100 > 60) || 2000; const w = nice / km100 * 100;
    $('#scalebar').innerHTML = `<div>${nice} km · ${Math.round(nice * 0.621)} mi</div><div class="bar" style="width:${w.toFixed(0)}px"></div>`;
  }
  zoom.on('zoom.scale', () => updateScale());

  // ───────────────────────── boot ─────────────────────────
  resize();
  window.addEventListener('resize', () => { resize(); drawTimeline(); updateScale(); });
  kFit = fitTransform(VIEWS.conus).k;
  sel.call(zoom.transform, fitTransform(VIEWS.conus));
  buildLegend(); buildLayers(); buildAbout(); drawTimeline(); updateScale();
  if (W < 1150 || H < 700) { $('#legend').classList.add('hidden'); $('#btn-legend').setAttribute('aria-expanded', 'false'); }
  setYear(S.year);
  requestAnimationFrame(frame);
  window.__atlas = { S, feats, events, setYear, view: () => view, hitAt };
})();
