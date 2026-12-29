// Engullits: simulador de conquesta a cop de dau. Tot surt del registre de batalles S.log,
// i per això es pot tornar enrere a qualsevol moment.
{
const $ = s => document.querySelector(s), N = MUN.length, CLAU = 'engullits-1';
const e = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), cl = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)], cara = () => 1 + Math.floor(Math.random() * 6);
const nom = i => MUN[i][0], Maj = s => s[0].toUpperCase() + s.slice(1), fmt = v => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, '.'), dec = v => v.toFixed(1).replace('.', ','), neta = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const de = i => { const n = nom(i); return /^el /.test(n) ? 'del ' + n.slice(3) : /^els /.test(n) ? 'dels ' + n.slice(4) : /^(la |les |l')/.test(n) ? 'de ' + n : /^h?[aeiouàèéíòóú]/i.test(n) ? "d'" + n : 'de ' + n; };
const muns = n => n === 1 ? '1 municipi' : fmt(n) + ' municipis';
const hash = n => { n = Math.imul(n ^ 0x9E3779B9, 0x85EBCA6B); n ^= n >>> 13; n = Math.imul(n, 0xC2B2AE35); return (n ^ n >>> 16) >>> 0; };
const avis = t => { const a = $('#avis'); a.textContent = t; a.classList.add('on'); clearTimeout(avis.t); avis.t = setTimeout(() => a.classList.remove('on'), 2600); };
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- regles ---------- */
// S = { v, sc, fav, log }. Batalla: [a, b, dausA, dausB, guanyaA, [[caigut, com]], moneda, puntsA, puntsB]. com: 0 batalla, 1 massacre, 2 moneda
let S = null, E = null, juguen = [], dins = [];
const ambit = sc => MUN.map((m, i) => i).filter(i => sc < 0 || (sc >= 100 ? COM_VEG[MUN[i][1]] === sc - 100 : MUN[i][1] === sc));
function buit() { const o = new Int16Array(N).fill(-1), T = {}, P = {}; juguen.forEach(i => { o[i] = i; T[i] = [i]; P[i] = POB[i]; }); return { o, T, P, mort: {}, menja: {}, g: {}, k: 0, viu: juguen.length }; }
function aplica(E, b) {
  const w = b[4] ? b[0] : b[1]; E.g[w] = (E.g[w] || 0) + 1;
  for (const [l, com] of b[5]) { const n = E.T[l].length, p = E.P[l]; E.mort[l] = { k: E.k, per: w, com, n, p, pos: E.viu }; (E.menja[w] = E.menja[w] || []).push(l); E.T[l].forEach(i => { E.o[i] = w; E.T[w].push(i); }); E.P[w] += p; delete E.T[l]; delete E.P[l]; E.viu--; }
  E.k++; return E;
}
const estat = k => { const E = buit(); for (let i = 0; i < k; i++) aplica(E, S.log[i]); return E; };
// de ×1 (mil habitants o menys) fins a ×1,8 (tota la població en joc)
const TOP = Math.log(8e6 / 1000), mult = p => 1 + .8 * cl(Math.log(p / 1000) / TOP, 0, 1);
function veins(E, x) {
  const s = new Set(); for (const i of E.T[x]) for (const j of MUN[i][9]) if (E.o[j] >= 0 && E.o[j] !== x) s.add(E.o[j]);
  if (!s.size && E.viu > 1) { let m = 1e9, q = -1; for (const j of juguen) if (E.o[j] !== x) { const d = (MUN[j][2] - MUN[x][2]) ** 2 + (MUN[j][3] - MUN[x][3]) ** 2; if (d < m) { m = d; q = E.o[j]; } } s.add(q); } // sense frontera: el més proper
  return [...s];
}
const suma = d => [...d].sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0);
function combat(E) {
  const a = +pick(Object.keys(E.T)), d = pick(veins(E, a)), ma = mult(E.P[a]), md = mult(E.P[d]); let x, y, pa, pd;
  do { x = [cara(), cara(), cara()]; y = [cara(), cara(), cara()]; if (E.P[a] > 30 * E.P[d]) x.push(cara()); if (E.P[d] > 30 * E.P[a]) y.push(cara()); pa = Math.round(suma(x) * ma * 10) / 10; pd = Math.round(suma(y) * md * 10) / 10; } while (pa === pd);
  const g = pa > pd, w = g ? a : d, l = g ? d : a, cau = [[l, 0]]; let mon = -1; const V = new Set([...veins(E, w), ...veins(E, l)]); V.delete(w); V.delete(l);
  if (Math.max(pa, pd) > 2 * Math.min(pa, pd) && V.size) { const q = [...V].sort((m, n) => E.P[m] - E.P[n])[0]; cau.push([q, 1]); veins(E, q).forEach(z => z !== w && z !== l && V.add(z)); V.delete(q); }
  if (E.k % 3 === 2) { mon = Math.random() < .5 ? 1 : 0; if (mon && V.size) cau.push([pick([...V]), 2]); }
  return [a, d, x, y, g ? 1 : 0, cau, mon, pa, pd];
}
const desa = () => { try { localStorage.setItem(CLAU, JSON.stringify(S)); } catch (x) { } };

/* ---------- escuts i mapa ---------- */
const TIN = ['#c4321f', '#1f4b8c', '#2f7d4c', '#1b1b22', '#6b2c6e'], MET = ['#e9b23c', '#f3f1e6'];
const CAR = {
  torre: 'M13 33V17h-1v-5h3v2h2v-2h3v2h2v-2h3v5h-1v16h-4v-6a2 2 0 0 0-4 0v6z', creu: 'M17 11h6v7h7v6h-7v10h-6V24h-7v-6h7z', estel: 'M20 10l3 8h8l-6 5 2 9-7-5-7 5 2-9-6-5h8z', arbre: 'M18 34v-7c-9 1-10-8-5-10-1-7 13-9 14-1 7 2 5 12-5 11v7z',
  peix: 'M8 22c7-9 16-8 20-1l5-5v13l-5-5c-5 7-14 6-20-2z', munt: 'M8 32l8-14 4 6 4-9 8 17z', campana: 'M20 10c6 1 7 7 7 13l3 5H10l3-5c0-6 1-12 7-13zm-3 19h6a3 3 0 0 1-6 0z', clau: 'M20 9a6 6 0 0 1 2 11.6V25h5v3h-5v3h5v3h-8V20.600A6 6 0 0 1 20 9zm0 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', espiga: 'M19 35V25c-5 0-6-4-6-6 4 0 6 1 6 4v-4c-5 0-6-4-6-6 4 0 6 1 6 4 0-4 0-5 1-8 1 3 1 4 1 8 0-3 2-4 6-4 0 2-1 6-6 6v4c0-3 2-4 6-4 0 2-1 6-6 6v10z', copa: 'M11 11h18c0 8-3 12-7 13v5l5 4H13l5-4v-5c-4-1-7-5-7-13z', lluna: 'M25 11a12 12 0 1 0 5 19A10 10 0 0 1 25 11z'
};
const memE = {};
function escut(i, h) {
  if (!memE[i]) { const s = hash(i + 7), m = MUN[i], a = TIN[s % 5], b = MET[(s >>> 3) % 2], d = (s >>> 5) % 8, inv = (s >>> 9) & 1, F = inv ? b : a, G = inv ? a : b; const div = ['', `<path d="M20 0h20v48H20z" fill="${G}"/>`, `<path d="M0 22h40v26H0z" fill="${G}"/>`, `<path d="M5 0h5v48H5zM15 0h5v48h-5zM25 0h5v48h-5zM35 0h5v48h-5z" fill="${G}"/>`, `<path d="M0 0h40L0 44z" fill="${G}"/>`, `<path d="M20 0h20v22H20zM0 22h20v26H0z" fill="${G}"/>`, `<path d="M0 34L20 14l20 20v11L20 25 0 45z" fill="${G}"/>`, `<path d="M0 0h40v11H0z" fill="${G}"/>`][d];
    const k = Object.keys(CAR), c = m[7] && s & 1024 ? 'peix' : m[5] > 700 && s & 2048 ? 'munt' : m[8] ? 'torre' : k[(s >>> 12) % k.length]; const plain = d === 0 || d === 7; const ch = plain ? `<path d="${CAR[c]}" fill="${G}"/>` : `<circle cx="20" cy="22" r="13.500" fill="${inv ? '#f3f1e6' : F}" stroke="#16202e" stroke-width="1"/><path d="${CAR[c]}" transform="translate(20 22) scale(.72) translate(-20 -22)" fill="${inv ? a : b}"/>`; memE[i] = [F, div, ch]; }
  const [F, d, c] = memE[i]; return `<svg class="es" width="${h * .84}" height="${h}" viewBox="-1 -1 42 50" aria-hidden="true"><clipPath id="k${i}"><path d="M0 0h40v24c0 12-9 19-20 24C9 43 0 36 0 24z"/></clipPath><g clip-path="url(#k${i})"><path d="M0 0h40v48H0z" fill="${F}"/>${d}${c}<path d="M0 0h9v48H0z" fill="#fff" opacity=".13"/></g><path d="M0 0h40v24c0 12-9 19-20 24C9 43 0 36 0 24z" fill="none" stroke="#16202e" stroke-width="1.800"/></svg>`;
}
const geo = MUN.map(m => { const p = new Path2D(), pts = []; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; m[10].split(';').forEach(r => { let x = 0, y = 0; const q = r.split(' ').map((t, k) => { const [a, b] = t.split(',').map(Number); x = k ? x + a : a; y = k ? y + b : b; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); return [x, y]; }); q.forEach(([a, b], k) => k ? p.lineTo(a, b) : p.moveTo(a, b)); p.closePath(); pts.push(q); }); return { p, pts, b: [x0, y0, x1, y1] }; });
const vores = (() => { const E = new Map(); geo.forEach((g, i) => g.pts.forEach(q => q.forEach((a, k) => { const b = q[(k + 1) % q.length], u = a[0] * 4096 + a[1], v = b[0] * 4096 + b[1], key = u < v ? u + '_' + v : v + '_' + u; const o = E.get(key); if (o) o[2] = i; else E.set(key, [[a, b], i, -1]); }))); const P = new Map(); E.forEach(([s, a, b]) => { const k = a + ',' + b; let o = P.get(k); if (!o) P.set(k, o = [a, b, new Path2D()]); o[2].moveTo(...s[0]); o[2].lineTo(...s[1]); }); return [...P.values()]; })();
const terra = new Path2D(); geo.forEach(g => terra.addPath(g.p));

const TONS = ['#ef6f51', '#f2b632', '#5aa96a', '#3b8fc4', '#a86bb8', '#e58ab0', '#7fc4b4', '#b9c84a', '#d98a3d', '#6f7fcf', '#c95561', '#4fb0cf', '#93765c', '#e9d25f'];
const color = (() => { const c = []; for (let i = 0; i < N; i++) { const u = new Set(MUN[i][9].map(j => c[j])); let k = hash(i + 5) % TONS.length, z = 0; while (u.has(k) && z++ < TONS.length) k = (k + 5) % TONS.length; c.push(k); } return c.map(k => TONS[k]); })();
const cv = $('#mapa'), cx = cv.getContext('2d'), cam = { x: 1400, y: 1400, k: .28, d: 1 };
let vist = null, foc = [], fons = null, brut = false, dest = null; // vist: estat del passat que es mira amb la barra; foc: municipis ressaltats
const im = new Image(); im.onload = () => { fons = document.createElement('canvas'); fons.width = fons.height = 1425; const g = fons.getContext('2d'); g.scale(.5, .5); g.clip(terra); g.drawImage(im, 0, 0, 2850, 2850); pinta(); }; im.src = 'relleu.jpg';
const pinta = () => { if (!brut) { brut = true; requestAnimationFrame(dibuixa); } };
new ResizeObserver(() => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; const nou = !cv.dataset.ok; cv.dataset.ok = 1; cv.width = r.width * d; cv.height = r.height * d; cam.d = d; if (nou || cam.tot) enquadra(); pinta(); }).observe(cv);
const imE = {}; function imEscut(i) { if (!imE[i]) { const m = imE[i] = new Image(); m.onload = pinta; m.src = 'data:image/svg+xml,' + encodeURIComponent(escut(i, 50).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); } return imE[i].complete && imE[i].naturalWidth ? imE[i] : null; }
function caixa(T) { let a = 1e9, b = 1e9, c = 0, d = 0; T.forEach(i => { const q = geo[i].b; a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[2]); d = Math.max(d, q[3]); }); return [a, b, c, d]; }
function enquadra(T, suau) { const r = cv.getBoundingClientRect(), l = !$('#inici').hidden && innerWidth > 900 ? 470 : 0, W = r.width - l; if (!r.width || !juguen.length) return; const [a, b, c, d] = caixa(T || juguen), k = Math.min((W - 24) / (c - a), (r.height - 24) / (d - b), T ? .85 : 9), o = { x: (a + c) / 2 - l / 2 / k, y: (b + d) / 2, k }; cam.tot = !T; if (suau && !quiet) { dest = o; pinta(); } else { dest = null; Object.assign(cam, o); pinta(); } }
function dibuixa() {
  brut = false; const w = cv.width, h = cv.height, d = cam.d; if (!w || !S) return;
  if (dest) { let q = 0; for (const z of ['x', 'y', 'k']) { const u = dest[z] - cam[z]; cam[z] += u * .16; q = Math.max(q, Math.abs(u) / (z === 'k' ? dest.k : 400)); } if (q < .004) dest = null; else pinta(); }
  const k = cam.k * d, ox = w / 2 - cam.x * k, oy = h / 2 - cam.y * k, M = vist || E; cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#c9dcdc'; cx.fillRect(0, 0, w, h); cx.setTransform(k, 0, 0, k, ox, oy);
  if (fons) cx.drawImage(fons, 0, 0, 2850, 2850); else { cx.fillStyle = '#eef2ea'; cx.fill(terra); }
  const x0 = -ox / k, y0 = -oy / k, x1 = (w - ox) / k, y1 = (h - oy) / k, vis = i => { const b = geo[i].b; return b[2] > x0 && b[0] < x1 && b[3] > y0 && b[1] < y1; }; const F = new Set(foc.filter(i => M.T[i]));
  cx.globalCompositeOperation = 'multiply'; for (let i = 0; i < N; i++) { const o = M.o[i]; if (o < 0 || !vis(i)) continue; cx.globalAlpha = F.size && !F.has(o) ? .5 : 1; cx.fillStyle = color[o]; cx.fill(geo[i].p); } cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.lineJoin = cx.lineCap = 'round';
  for (const [a, b, p] of vores) { if (!vis(a)) continue; const A = M.o[a], B = b < 0 ? -1 : M.o[b]; if (A < 0 && B < 0) continue; if (A === B) { if (cam.k < .35) continue; cx.strokeStyle = 'rgba(18,36,30,.2)'; cx.lineWidth = .7 / cam.k; } else { const f = F.has(A) || F.has(B); cx.strokeStyle = f ? '#12241e' : 'rgba(18,36,30,.72)'; cx.lineWidth = (f ? 3.4 : 1) / cam.k; } cx.stroke(p); }
  cx.setTransform(d, 0, 0, d, 0, 0); cx.textAlign = 'center'; cx.textBaseline = 'middle'; const W = w / d, H = h / d, P = []; const cab = (x, y, a, b) => { for (const q of P) if (Math.abs(q[0] - x) < (q[2] + a) / 2 && Math.abs(q[1] - y) < (q[3] + b) / 2) return false; P.push([x, y, a, b]); return true; };
  const L = Object.keys(M.T).map(Number).filter(i => F.has(i) || i === S.fav || M.T[i].length > 2 || cam.k > .5).sort((a, b) => F.has(b) - F.has(a) || (b === S.fav) - (a === S.fav) || M.T[b].length - M.T[a].length); let n = 0;
  for (const i of L) { const x = (MUN[i][2] * k + ox) / d, y = (MUN[i][3] * k + oy) / d; if (x < -20 || y < -20 || x > W + 20 || y > H + 20 || n > 80) continue; const f = F.has(i), z = f ? 38 : cl(15 + M.T[i].length * .35, 17, 34); if (!cab(x, y, z * .9, z)) continue; n++; const m = imEscut(i); if (m) cx.drawImage(m, x - z * .42, y - z / 2, z * .84, z); if (f || i === S.fav || M.T[i].length > 9 || cam.k > .75) { cx.font = `800 ${f ? 18 : 14}px "Bricolage Grotesque",sans-serif`; const t = nom(i), q = cx.measureText(t).width, tx = cl(x, q / 2 + 4, W - q / 2 - 4); if (cab(tx, y + z / 2 + 10, q, 16)) { cx.lineWidth = 4; cx.strokeStyle = 'rgba(244,247,243,.92)'; cx.strokeText(t, tx, y + z / 2 + 10); cx.fillStyle = '#12241e'; cx.fillText(t, tx, y + z / 2 + 10); } } }
  if (fx) pintaFx(k, ox, oy, d, W, H);
}
const aMon = (px, py) => { const r = cv.getBoundingClientRect(); return [cam.x + (px - r.left - r.width / 2) / cam.k, cam.y + (py - r.top - r.height / 2) / cam.k]; };
const zoom = (f, px, py) => { dest = null; cam.tot = 0; const r = cv.getBoundingClientRect(); px = px == null ? r.left + r.width / 2 : px; py = py == null ? r.top + r.height / 2 : py; const [x, y] = aMon(px, py), k = cl(cam.k * f, .08, 5); cam.x = x - (x - cam.x) * cam.k / k; cam.y = y - (y - cam.y) * cam.k / k; cam.k = k; pinta(); };
const dits = new Map(); let mogut = 0, pinc = 0;
cv.addEventListener('pointerdown', v => { cv.setPointerCapture(v.pointerId); dits.set(v.pointerId, [v.clientX, v.clientY]); if (dits.size === 1) mogut = 0; pinc = 0; });
cv.addEventListener('pointermove', v => { const a = dits.get(v.pointerId); if (!a) return; const dx = v.clientX - a[0], dy = v.clientY - a[1]; dits.set(v.pointerId, [v.clientX, v.clientY]); if (dits.size === 1) { mogut += Math.abs(dx) + Math.abs(dy); if (mogut > 6) { dest = null; cam.tot = 0; cam.x = cl(cam.x - dx / cam.k, 0, 2850); cam.y = cl(cam.y - dy / cam.k, 0, 2850); pinta(); } } else { const [p, q] = [...dits.values()], D = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinc) zoom(D / pinc, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); pinc = D; mogut = 99; } });
const amunt = v => { if (dits.delete(v.pointerId) && v.type === 'pointerup' && mogut <= 6 && !dits.size) { const [x, y] = aMon(v.clientX, v.clientY); cx.setTransform(1, 0, 0, 1, 0, 0); for (const i of juguen) { const b = geo[i].b; if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && cx.isPointInPath(geo[i].p, x, y)) { if (!$('#inici').hidden) { $('#fav').value = nom(i); break; } obre((vist || E).o[i]); break; } } } pinc = 0; };
cv.addEventListener('pointerup', amunt); cv.addEventListener('pointercancel', amunt); cv.addEventListener('wheel', v => { v.preventDefault(); zoom(Math.exp(-v.deltaY * .0014), v.clientX, v.clientY); }, { passive: false });
$('#zIn').onclick = () => zoom(1.4); $('#zOut').onclick = () => zoom(1 / 1.4); $('#zTot').onclick = () => enquadra(null, 1);

/* ---------- duel ---------- */
const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const dau = (n, f) => `<svg class="dau ${f ? 'fora' : ''}" viewBox="0 0 44 44" aria-hidden="true"><rect x="1.500" y="1.500" width="41" height="41" rx="10" fill="#fff" stroke="#c3d2ca" stroke-width="2"/>${PIPS[n].map(p => `<circle cx="${11 + p % 3 * 11}" cy="${11 + Math.floor(p / 3) * 11}" r="${n === 1 ? 6 : 4}" fill="${n === 1 ? '#d8321f' : '#12241e'}"/>`).join('')}</svg>`;
const daus = d => { let m = -1; if (d.length > 3) m = d.indexOf(Math.min(...d)); return d.map((n, k) => dau(n, k === m)).join(''); };
function rival(i, M, d, p, cls) { const s = suma(d); return `<button class="rival ${cls}" style="background-color:${cls === 'guanya' ? '' : 'transparent'};color:inherit" data-o="${i}">${escut(i, 56)}<b>${e(Maj(nom(i)))}</b><small>${muns(M.T[i].length)}, ${fmt(M.P[i])} hab.</small><div class="daus">${p == null ? d.map(() => '<span class="dau forat"></span>').join('') : daus(d)}</div><span class="punts" aria-label="punts">${p == null ? '&nbsp;' : `${s} × ${mult(M.P[i]).toFixed(2).replace('.', ',')} = <strong>${dec(p)}</strong>`}</span></button>`; }
const cauen = (b, com) => b[5].filter(x => x[1] === com).map(x => nom(x[0])).join(', ');
const frase = b => { const w = b[4] ? b[0] : b[1], l = b[4] ? b[1] : b[0]; return `<span>${e(Maj(nom(w)))} engulleix ${e(nom(l))}.</span>${cauen(b, 1) ? `<span><em>Massacre!</em> També cau ${e(cauen(b, 1))}.</span>` : ''}${b[6] >= 0 ? `<span><em>Moneda:</em> ${b[6] ? (cauen(b, 2) ? 'cara, i de propina ' + e(cauen(b, 2)) : 'cara, però ja no queda ningú') : 'creu, no passa res'}.</span>` : ''}`; };
function duel(b, M, fet) { $('#duel').innerHTML = `<div class="dos">${rival(b[0], M, b[2], fet ? b[7] : null, fet ? (b[4] ? 'guanya' : 'perd') : '')}${rival(b[1], M, b[3], fet ? b[8] : null, fet ? (b[4] ? 'perd' : 'guanya') : '')}</div><p id="res">${fet ? frase(b) : `<span>Batalla ${M.k + 1}${M.k % 3 === 2 ? ', amb moneda al final' : ''}</span>`}</p>`; }
function reposo() { const w = E.viu === 1 ? +Object.keys(E.T)[0] : -1; if (w >= 0) { $('#duel').innerHTML = `<button class="buit" style="width:100%;background:none;color:inherit;justify-items:center;gap:8px" data-o="${w}">${escut(w, 96)}<span style="font-size:30px;font-weight:800;line-height:1.1">${e(Maj(nom(w)))} s'ho ha menjat tot</span><span>${muns(juguen.length)} en ${fmt(E.k)} batalles</span></button>`; } else if (E.k) { const M = estat(E.k - 1); duel(S.log[E.k - 1], M, 1); } else $('#duel').innerHTML = `<div class="buit">${fmt(E.viu)} municipis, cadascun pel seu compte.<br>Tira els daus.</div>`; }

/* ---------- els daus, un a un ---------- */
// alterna bàndols: cada dau roda, cau i se suma; al final es descarta el pitjor de quatre i es multiplica
let salt = false; const espera = async (t, id) => { const f = performance.now() + t; while (performance.now() < f && !salt && id === torn) await dorm(Math.min(30, Math.max(1, f - performance.now()))); };
async function tirada(b, M, v, id) {
  salt = false; const C = [...document.querySelectorAll('#duel .rival')], K = v === 1 ? 1 : .27, ordre = []; for (let k = 0; k < 4; k++) for (const c of [0, 1]) if (k < b[2 + c].length) ordre.push([c, k]);
  const T = [[], []]; await espera(350 * K, id);
  for (const [c, k] of ordre) {
    if (salt || id !== torn) return; const n = b[2 + c][k], D = C[c].querySelector('.daus'), posa = (x, cls) => { D.children[k].outerHTML = dau(x); D.children[k].classList.add(cls); };
    if (!quiet) { const f = performance.now() + 430 * K; let u = 0, x = 0; posa(cara(), 'roda'); while (performance.now() < f && !salt && id === torn) { await dorm(30); if (++u % 2 === 0) { do x = cara(); while (x === n); const z = document.createElement('div'); z.innerHTML = dau(x); D.children[k].innerHTML = z.firstChild.innerHTML; } } if (salt || id !== torn) return; }
    posa(n, 'cau'); T[c].push(n); C[c].querySelector('.punts').innerHTML = `<strong>${T[c].join(' + ')}</strong>`; await espera((quiet ? 380 : 170) * K, id);
  }
  await espera(250 * K, id); if (salt || id !== torn) return;
  for (const c of [0, 1]) { const d = b[2 + c]; if (d.length > 3) C[c].querySelector('.daus').children[d.indexOf(Math.min(...d))].classList.add('fora'); C[c].querySelector('.punts').innerHTML = `${suma(d)} × ${mult(M.P[b[c]]).toFixed(2).replace('.', ',')} = <strong>${dec(b[7 + c])}</strong>`; }
  await espera(750 * K, id);
}

/* ---------- massacre: el guanyador es menja el veí al mapa ---------- */
// fx: { id, t0, K, T termes de la víctima, w guanyador, c color de la víctima, q trossos }. La queixalada és al temps MOS.
let fx = null; const MOS = 1050, FIFX = 2350, suau = t => t * t * (3 - 2 * t), rebot = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
function cartell(b) { const m = $('#mas'); m.className = ''; m.innerHTML = b ? `<b>Massacre!</b><span>${e(Maj(nom(b[4] ? b[0] : b[1])))} també es cruspeix ${e(cauen(b, 1))}</span>` : ''; if (b) { void m.offsetWidth; m.className = 'on'; } }
async function massacre(b, v, id) {
  const w = b[4] ? b[0] : b[1], l = b[4] ? b[1] : b[0], x = b[5].find(z => z[1] === 1)[0], K = v === 1 ? 1 : .42, veu = $('#cam').offsetParent !== null; if (!veu) return;
  salt = false; foc = [w, l, x]; if (v === 1) enquadra([...E.T[w], ...E.T[l], ...E.T[x]], 1); else pinta(); cartell(b); $('#duel').classList.add('mas'); await espera((v === 1 ? 750 : 150), id); if (id !== torn) return treuFx();
  if (!quiet && !salt) { fx = { id, t0: performance.now(), K, T: [...E.T[x]], w, c: color[x], q: null }; pinta(); await espera(MOS * K, id); if (salt || id !== torn) return treuFx(); $('#cam').classList.remove('tremola'); void $('#cam').offsetWidth; $('#cam').classList.add('tremola'); } else if (!salt) await espera(1100, id);
  if (salt) treuFx(); else setTimeout(() => { if (!fx || fx.id === id) treuFx(); }, (FIFX - MOS) * K + 60);
}
function treuFx() { fx = null; cartell(null); $('#duel').classList.remove('mas'); $('#cam').classList.remove('tremola'); pinta(); }
function pintaFx(k, ox, oy, d, W, H) {
  const t = (performance.now() - fx.t0) / fx.K; if (fx.id !== torn || t > FIFX) { fx = null; return; } pinta();
  const [a, b, c, z] = caixa(fx.T), X = ((a + c) / 2 * k + ox) / d, Y = ((b + z) / 2 * k + oy) / d, s = cl(Math.max(c - a, z - b) * k / d * 1.35, Math.max(120, Math.min(W, H) * .4), Math.min(W, H) * .72), g = cx;
  // la víctima tremola de por
  if (t < MOS) { const p = t / MOS, j = p * 5 * d; g.setTransform(k, 0, 0, k, ox + Math.sin(t * .09) * j, oy + Math.cos(t * .113) * j); for (const i of fx.T) { g.fillStyle = fx.c; g.fill(geo[i].p); g.fillStyle = `rgba(216,50,31,${.25 + .35 * Math.abs(Math.sin(t * .012))})`; g.fill(geo[i].p); g.strokeStyle = '#12241e'; g.lineWidth = 2.5 / cam.k; g.stroke(geo[i].p); } }
  g.setTransform(d, 0, 0, d, 0, 0);
  // boca: 1 oberta, 0 tancada
  let o, dy = 0, esc = 1; if (t < 380) { o = .75; esc = Math.max(.01, rebot(t / 380)); } else if (t < 850) { o = .75 + .3 * suau((t - 380) / 470); dy = -s * .1 * suau((t - 380) / 470); } else if (t < MOS) { const u = (t - 850) / (MOS - 850); o = 1.05 * (1 - u * u); dy = -s * .1 * (1 - u); } else if (t < 1850) o = .2 * Math.abs(Math.sin((t - MOS) / 800 * Math.PI * 2)); else { const u = (t - 1850) / (FIFX - 1850); o = 0; esc = Math.max(.01, 1 - u * u); dy = -s * .5 * u * u; }
  if (t >= MOS) { if (!fx.q) fx.q = Array.from({ length: 34 }, () => { const n = Math.random() * 6.28, v = .25 + Math.random() * .75; return [Math.cos(n) * v, Math.sin(n) * v - .35, 4 + Math.random() * s * .06, Math.random() * 6, Math.random() < .3 ? '#f4f7f3' : Math.random() < .4 ? '#d8321f' : fx.c]; });
    const u = (t - MOS) / 900; if (u < 1) { g.strokeStyle = `rgba(244,247,243,${1 - u})`; g.lineWidth = 14 * (1 - u) + 1; g.beginPath(); g.arc(X, Y, s * (.45 + u * .75), 0, 7); g.stroke(); for (const [vx, vy, m, r, q] of fx.q) { g.save(); g.translate(X + vx * s * 1.25 * u, Y + (vy * u + 1.1 * u * u) * s); g.rotate(r + u * 9 * vx); g.globalAlpha = Math.min(1, 2.5 * (1 - u)); g.fillStyle = q; g.strokeStyle = '#12241e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-m, -m * .6); g.lineTo(m * .8, -m); g.lineTo(m, m * .7); g.lineTo(-m * .5, m); g.closePath(); g.fill(); g.stroke(); g.restore(); } } }
  const R = s * .56, h = o * s * .42; g.save(); g.translate(X, Y + dy); g.scale(esc, esc); g.lineJoin = 'round'; g.strokeStyle = '#12241e'; g.lineWidth = Math.max(3, s * .022); const col = color[fx.w], ND = 7, dw = R * 1.84 / ND, dh = R * .3;
  if (h > 2) { g.fillStyle = 'rgba(70,10,8,.38)'; g.fillRect(-R * .94, -h, R * 1.88, h * 2); }
  const dents = q => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-R * .92, 0); for (let n = 0; n < ND; n++) { g.lineTo(-R * .92 + dw * (n + .5), q * dh); g.lineTo(-R * .92 + dw * (n + 1), 0); } g.closePath(); g.fill(); g.stroke(); };
  g.save(); g.translate(0, h); dents(-1); g.fillStyle = col; g.beginPath(); g.moveTo(-R, 0); g.bezierCurveTo(-R * .95, R * .72, R * .95, R * .72, R, 0); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.save(); g.translate(0, -h); dents(1); g.fillStyle = col; g.beginPath(); g.moveTo(-R, 0); g.bezierCurveTo(-R * 1.05, -R * 1.25, R * 1.05, -R * 1.25, R, 0); g.closePath(); g.fill(); g.stroke();
  for (const q of [-1, 1]) { const ex = q * R * .5, ey = -R * .72, er = R * .25; g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, er, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#12241e'; g.beginPath(); g.arc(ex - q * er * .22, ey + er * (t < MOS ? .42 : -.1), er * .42, 0, 7); g.fill(); g.lineWidth *= 1.7; g.beginPath(); g.moveTo(ex + q * er * 1.25, ey - er * 1.25); g.lineTo(ex - q * er * .95, ey - er * .55); g.stroke(); g.lineWidth /= 1.7; }
  const m = imEscut(fx.w); if (m) { const u = R * .42; g.drawImage(m, -u * .42, -R * .58, u * .84, u); } g.restore(); g.restore();
}

/* ---------- torn ---------- */
let vel = 1, auto = false, ocupat = false, tirant = false, torn = 0; const dorm = t => new Promise(r => setTimeout(r, t));
async function batalla() {
  if (ocupat || E.viu < 2) return; if (vist) ara(); ocupat = true; if (fx || $('#mas').className) treuFx(); const id = ++torn, b = combat(E), v = vel; foc = [b[0], b[1]]; botons(); const mira = $('#temps').offsetParent !== null; if (v === 1 && mira) enquadra([...E.T[b[0]], ...E.T[b[1]]], 1); pinta();
  if (v < 10) { duel(b, E, 0); tirant = true; botons(); await tirada(b, E, v, id); if (id !== torn) return; tirant = false; botons(); }
  duel(b, E, 1); if (v < 10) await dorm(v === 1 ? 650 : 200); if (id !== torn) return; const mas = b[5].some(z => z[1] === 1);
  if (mas && v < 10) { tirant = true; botons(); await massacre(b, v, id); if (id !== torn) return treuFx(); tirant = false; }
  S.log.push(b); aplica(E, b); foc = [b[4] ? b[0] : b[1]]; ocupat = false; despres(b); if (mas && fx) { await espera((FIFX - MOS) * fx.K, id); if (id !== torn) return treuFx(); } if (v === 1) await dorm(auto ? 1500 : 0); else await dorm(v === 3 ? 420 : 110);
  if (id !== torn) return; if (E.viu < 2) return fi(); if (auto) batalla(); else if (v === 1 && mira) { await dorm(1300); if (id === torn && !vist) enquadra(null, 1); }
}
let tDesa = 0; function despres(b) { compta(); const n = performance.now(); if (vel < 10 || n - tDesa > 1200 || E.viu < 2) { desa(); tDesa = n; cos(1); } botons(); pinta(); const c = b[5].find(x => x[0] === S.fav); if (c) { auto = false; botons(); avis(`Han engullit ${nom(S.fav)}! Ha quedat en el número ${E.mort[S.fav].pos}.`); desa(); cos(); } }
function fi() { auto = false; foc = []; desa(); enquadra(null, 1); reposo(); compta(); cos(); botons(); }
function salta(n) { if (E.viu < 2) return; torn++; ocupat = tirant = false; if (vist) ara(); auto = false; const f = S.fav; for (let k = 0; k < n && E.viu > 1; k++) { const b = combat(E); S.log.push(b); aplica(E, b); } foc = []; if (E.viu < 2) return fi(); desa(); reposo(); compta(); cos(); botons(); enquadra(null, 1); if (f != null && E.mort[f]) avis(`${Maj(nom(f))} ha quedat en el número ${E.mort[f].pos}.`); }
const compta = () => { const M = vist || E; $('#compt').innerHTML = `<b>${fmt(M.viu)}</b>${M.viu === 1 ? 'en queda' : 'en queden'}${vist ? `<br>Batalla ${M.k}` : ''}`; const r = $('#rng'); r.max = E.k; if (!vist) r.value = E.k; $('#rAra').hidden = !vist; };
const botons = () => { $('#bSeg').disabled = !tirant && (ocupat || E.viu < 2 || auto); $('#bSeg').textContent = tirant ? 'Saltar' : 'Següent batalla'; $('#bAuto').disabled = E.viu < 2; $('#bAuto').textContent = auto ? 'Parar' : 'Automàtic'; $('#bAuto').classList.toggle('on', auto); document.querySelectorAll('#vel button').forEach(b => b.classList.toggle('on', +b.dataset.v === vel)); };
$('#bSeg').onclick = () => { if (tirant) salt = true; else batalla(); }; $('#bAuto').onclick = () => { auto = !auto; botons(); if (auto) batalla(); else desa(); }; $('#vel').onclick = v => { const b = v.target.closest('button'); if (b) { vel = +b.dataset.v; botons(); if (vel > 1 && !cam.tot) enquadra(null, 1); } };
const ara = () => { vist = null; foc = []; reposo(); compta(); pinta(); cos(); }; $('#rAra').onclick = ara;
$('#rng').oninput = v => { const k = +v.target.value; if (auto) { auto = false; botons(); } vist = k >= E.k ? null : estat(k); foc = vist && k ? [S.log[k - 1][4] ? S.log[k - 1][0] : S.log[k - 1][1]] : []; if (vist && k) duel(S.log[k - 1], estat(k - 1), 1); else if (!vist) reposo(); else $('#duel').innerHTML = '<div class="buit">Abans de la primera batalla.</div>'; compta(); pinta(); cos(1); };

/* ---------- llistes ---------- */
let tab = 'taula', fitxa = null, tira = [], q = '', filtre = 'tots', quants = 100;
const M_ = () => vist || E;
// ordre: els vius per municipis; després els caiguts, de l'últim a caure al primer
function ordre(M) { const v = Object.keys(M.T).map(Number).sort((a, b) => M.T[b].length - M.T[a].length || M.P[b] - M.P[a]), m = juguen.filter(i => M.mort[i]).sort((a, b) => M.mort[a].pos - M.mort[b].pos); return v.concat(m); }
const directes = (M, i) => (M.menja[i] || []).length;
const lloc = (M, i) => M.mort[i] ? M.mort[i].pos : ordre(M).indexOf(i) + 1;
function linia(M, i, k) { const d = M.mort[i], n = directes(M, i), t = d ? `Engullit per ${e(nom(d.per))}, batalla ${d.k + 1}` : n ? `N'ha engullit ${n} amb les seves mans` : 'Encara no ha engullit ningú'; return `<li><button class="lin ${d ? 'mort' : ''} ${i === S.fav ? 'meu' : ''}" data-o="${i}"><span>${k}</span>${escut(i, 32)}<span><b>${e(nom(i))}</b><small>${t}</small></span><strong>${d ? (n ? `<small>en va menjar ${n}</small>` : '') : `${fmt(M.T[i].length)}<small>${M.T[i].length === 1 ? 'municipi' : 'municipis'}</small>`}</strong></button></li>`; }
function meu(M) { const f = S.fav; if (f == null || M.o[f] < 0) return ''; const d = M.mort[f]; return `<button class="fav" data-o="${f}">${escut(f, 40)}<span><b>${e(Maj(nom(f)))}, número ${lloc(M, f)}</b>${d ? `Engullit per ${e(nom(d.per))} a la batalla ${d.k + 1}` : `Viu, amb ${muns(M.T[f].length)}`}</span></button>`; }
function cos(suau) {
  const c = $('#cos'), y = c.scrollTop; document.body.dataset.tab = tab === 'mapa' ? 'mapa' : tab; document.querySelectorAll('#tabs button').forEach(b => b.toggleAttribute('aria-current', b.dataset.t === tab)); if (suau && innerWidth <= 900 && tab === 'mapa') return;
  if (suau && c.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return llista(); if (suau && fitxa != null && tab === 'taula' && c.querySelector('details[open]')) return;
  const M = M_(); if (tab === 'cronica') cronica(c, M); else if (tab === 'menu') menu(c); else if (fitxa != null) casa(c, M, fitxa); else { c.innerHTML = `${meu(M)}<div class="fila"><input id="q" placeholder="Cerca un municipi" aria-label="Cerca un municipi" value="${e(q)}"><div class="seg" id="fl">${[['tots', 'Tots'], ['vius', 'Vius'], ['morts', 'Engullits']].map(([v, t]) => `<button data-f="${v}" class="${filtre === v ? 'on' : ''}">${t}</button>`).join('')}</div></div><div id="lli"></div>`; $('#q').oninput = v => { q = v.target.value; quants = 100; llista(); }; $('#fl').onclick = v => { const b = v.target.closest('button'); if (b) { filtre = b.dataset.f; quants = 100; cos(); } }; llista(); }
  c.scrollTop = suau ? y : 0;
}
function llista() { const L = $('#lli'); if (!L) return; const M = M_(), z = neta(q.trim()), A = ordre(M).map((i, k) => [i, k + 1]).filter(([i]) => (filtre === 'tots' || (filtre === 'morts') === !!M.mort[i]) && (!z || neta(nom(i)).includes(z))); L.innerHTML = A.length ? `<ol class="ll">${A.slice(0, quants).map(([i, k]) => linia(M, i, k)).join('')}</ol>${A.length > quants ? `<div class="fila"><button data-mes>Mostrar-ne 100 més (en queden ${A.length - quants})</button><button data-tots>Tots</button></div>` : ''}` : '<p>Cap municipi amb aquest nom.</p>'; }
const COM = ['', ', per massacre', ', per moneda'];
function branca(M, i) { const d = M.mort[i], K = (M.menja[i] || []).slice().reverse(), t = `${escut(i, 24)}<button class="lnk" data-o="${i}">${e(nom(i))}</button><small>batalla ${d.k + 1}${COM[d.com]}${d.n > 1 ? `<br>va aportar ${muns(d.n)}` : ''}</small>`; return K.length ? `<details data-b="${i}"><summary>${t}</summary><div></div></details>` : `<div class="fulla">${t}</div>`; }
function casa(c, M, i) {
  const d = M.mort[i], K = (M.menja[i] || []).slice().reverse(), max = d ? d.n : M.T[i].length; const cad = []; for (let x = i; M.mort[x]; x = M.mort[x].per) cad.push(M.mort[x].per);
  c.innerHTML = `<div class="fila" style="margin-top:0"><button data-tor>${tira.length ? 'Enrere' : 'Tornar a la llista'}</button><button data-veu="${i}">Veure al mapa</button>${i === S.fav ? '' : `<button data-seg="${i}">Seguir-lo</button>`}</div><div class="cap">${escut(i, 64)}<h2>${e(Maj(nom(i)))}<small>${e(COMARQUES[MUN[i][1]])}, ${fmt(POB[i])} habitants. ${d ? `Va quedar en el número ${d.pos}` : `Número ${lloc(M, i)} ara mateix`}</small></h2></div>
  <div class="xif"><div><b>${fmt(d ? 0 : max)}</b>${max === 1 && !d ? 'municipi' : 'municipis'} té ara</div><div><b>${K.length}</b>n'ha engullit directament</div><div><b>${fmt(max - 1)}</b>${d ? 'en tenia quan va caure, a més del seu' : 'n\'ha sumat en total'}</div></div>
  ${cad.length ? `<h3>Qui se l'ha menjat</h3><div class="cam">${escut(i, 24)}<b>${e(nom(i))}</b>${cad.map(x => ` dins de ${escut(x, 24)}<button class="lnk" data-o="${x}">${e(nom(x))}</button>`).join('')}</div><p>${d.com ? '' : resum(S.log[d.k], i)}</p>` : ''}
  <h3>Tot el que ha engullit</h3>${K.length ? `<p>Obre cada un per veure què portava a la panxa.</p>${K.map(x => branca(M, x)).join('')}` : '<p>Encara res.</p>'}
  ${d || max < 2 ? '' : `<h3>Tots els seus municipis</h3><p>${M.T[i].map(nom).sort((a, b) => a.localeCompare(b, 'ca')).map(e).join(', ')}.</p>`}`;
  c.ontoggle = null; c.querySelectorAll('details').forEach(posaD);
}
function posaD(D) { D.addEventListener('toggle', () => { const z = D.lastElementChild; if (D.open && !z.innerHTML) { const M = M_(); z.innerHTML = (M.menja[+D.dataset.b] || []).slice().reverse().map(x => branca(M, x)).join(''); z.querySelectorAll('details').forEach(posaD); } }); }
const resum = (b, i) => { const a = b[0] === i; return `Va perdre ${dec(a ? b[7] : b[8])} a ${dec(a ? b[8] : b[7])}.`; };
function cronica(c, M) {
  const L = S.log.slice(0, M.k); if (!L.length) { c.innerHTML = '<p>Encara no hi ha hagut cap batalla.</p>'; return; } let mas = null, sor = null; const X = buit(); for (const b of L) { const w = b[4] ? b[0] : b[1], l = b[4] ? b[1] : b[0], r = Math.max(b[7], b[8]) / Math.min(b[7], b[8]), s = X.P[l] / X.P[w]; if (!mas || r > mas[0]) mas = [r, w, l, b]; if (!sor || s > sor[0]) sor = [s, w, l, X.P[w], X.P[l]]; aplica(X, b); }
  const top = juguen.slice().sort((a, b) => directes(M, b) - directes(M, a))[0]; c.innerHTML = `<h3 style="margin-top:0">Rècords</h3><p><b>Més gana:</b> <button class="lnk" data-o="${top}">${e(nom(top))}</button>, amb ${directes(M, top)} engullits directament.</p><p><b>La pallissa:</b> ${e(nom(mas[1]))} contra ${e(nom(mas[2]))}, ${dec(Math.max(mas[3][7], mas[3][8]))} a ${dec(Math.min(mas[3][7], mas[3][8]))}.</p>${sor[0] > 1 ? `<p><b>La sorpresa:</b> ${e(nom(sor[1]))}, amb ${fmt(sor[3])} habitants, va tombar ${e(nom(sor[2]))}, que en tenia ${fmt(sor[4])}.</p>` : ''}<h3>Totes les batalles</h3><ol class="ll">${L.map((b, k) => [b, k]).reverse().slice(0, quants).map(([b, k]) => { const w = b[4] ? b[0] : b[1], l = b[4] ? b[1] : b[0], x = b[5].slice(1).map(z => nom(z[0]) + COM[z[1]]).join('; '); return `<li><button class="lin" data-o="${w}"><span>${k + 1}</span>${escut(w, 32)}<span><b>${e(nom(w))} engulleix ${e(nom(l))}</b>${x ? `<small>També ${e(x)}</small>` : ''}</span><strong>${dec(Math.max(b[7], b[8]))}<small>${dec(Math.min(b[7], b[8]))}</small></strong></button></li>`; }).join('')}</ol>${L.length > quants ? `<div class="fila"><button data-mes>Mostrar-ne 100 més</button></div>` : ''}`;
}
function menu(c) {
  c.innerHTML = `<h3 style="margin-top:0">Anar de pressa</h3><div class="fila"><button id="s50" ${E.viu < 2 ? 'disabled' : ''}>50 batalles de cop</button><button id="sF" ${E.viu < 2 ? 'disabled' : ''}>Fins al final</button></div><h3>El teu municipi</h3><div class="fila"><input id="f2" list="noms" placeholder="Nom del municipi" aria-label="Nom del municipi" value="${S.fav == null ? '' : e(nom(S.fav))}"><button id="f2b">Seguir-lo</button></div><h3>Partida</h3><p>Es desa sola en aquest navegador.</p><div class="fila"><button id="mC">Copiar la classificació</button><button id="mS">Copiar la partida</button><button id="mE">Enganxar-ne una</button></div><div id="mX"></div><div class="fila"><button class="p" id="mN">Nova partida</button></div>
  <h3>Com va</h3><p>Surt un municipi a l'atzar i lluita amb un veí. Tiren 3 daus cadascun, se sumen i es multipliquen segons la població: de ×1 fins a ×1,8. Qui té 30 vegades més gent tira un quart dau i es queda els tres millors. Els empats es repeteixen.</p><p>Qui guanya engulleix l'altre sencer. Si fa més del doble de punts és massacre, i també cau el veí més petit. Cada tres batalles es llança una moneda: si surt cara, cau un altre veí a l'atzar.</p><h3>D'on surt</h3><p>Termes municipals: ICGC (CC BY 4.0). Població del 2025: © col·laboradors d'OpenStreetMap (ODbL). Relleu: Terrain Tiles. Els escuts són inventats. Les regles s'inspiren en Conquesta Catalunya (conquestcat.jocs.workers.dev).</p>`;
  const copia = (t, m) => navigator.clipboard.writeText(t).then(() => avis(m), () => avis('El navegador no ho ha deixat copiar.'));
  $('#s50').onclick = () => salta(50); $('#sF').onclick = () => salta(1e4); $('#f2b').onclick = () => { const i = troba($('#f2').value); if (i < 0) avis('No conec aquest municipi.'); else { S.fav = i; desa(); avis(`Segueixes ${nom(i)}.`); pinta(); } }; $('#mC').onclick = () => { const M = M_(); copia(ordre(M).map((i, k) => `${k + 1}. ${nom(i)}${M.mort[i] ? ` (engullit per ${nom(M.mort[i].per)}, batalla ${M.mort[i].k + 1})` : `, ${muns(M.T[i].length)}`}`).join('\n'), 'Classificació copiada.'); }; $('#mS').onclick = () => copia(JSON.stringify(S), 'Partida copiada.');
  $('#mE').onclick = () => { $('#mX').innerHTML = '<div class="fila"><input id="mT" aria-label="Partida copiada" placeholder="Enganxa-la aquí"><button id="mO">Obrir-la</button></div>'; $('#mO').onclick = () => { if (!obrir($('#mT').value)) avis('Això no és una partida.'); else { entra(); avis('Partida oberta.'); } }; }; $('#mN').onclick = () => { $('#mX').innerHTML = '<p><b>Es perdrà aquesta partida.</b></p><div class="fila"><button class="p" id="mY">Sí, nova partida</button></div>'; $('#mY').onclick = portada; };
}
function obre(i) { if (i < 0) return; if (fitxa != null && fitxa !== i && tab === 'taula') tira.push(fitxa); else if (tab !== 'taula') tira = []; fitxa = i; tab = 'taula'; cos(); }
document.addEventListener('click', v => { const g = s => v.target.closest(s); let b; if ((b = g('[data-o]'))) { v.preventDefault(); return obre(+b.dataset.o); }
  if ((b = g('#tabs button'))) { if (b.dataset.t !== tab || fitxa != null) { tab = b.dataset.t; fitxa = null; tira = []; quants = 100; cos(); if (tab === 'mapa') pinta(); } } else if (g('[data-tor]')) { fitxa = tira.length ? tira.pop() : null; cos(); } else if (g('[data-mes]')) { quants += 100; cos(1); } else if (g('[data-tots]')) { quants = 1e4; cos(1); }
  else if ((b = g('[data-veu]'))) { const i = +b.dataset.veu, M = M_(), o = M.o[i]; foc = [o]; if (innerWidth <= 900) { tab = 'mapa'; cos(); } requestAnimationFrame(() => enquadra(M.mort[i] ? [i] : M.T[o], 1)); } else if ((b = g('[data-seg]'))) { S.fav = +b.dataset.seg; desa(); cos(); pinta(); } });

/* ---------- inici ---------- */
const troba = t => { const z = neta(t.trim()); return z ? MUN.findIndex(m => neta(m[0]) === z) : -1; };
function obrir(t) { try { const s = typeof t === 'string' ? JSON.parse(t) : t; if (s.v !== 1 || !Array.isArray(s.log)) return false; const vS = S, vJ = juguen; S = s; juguen = ambit(s.sc); try { if (!juguen.length) throw 0; E = estat(s.log.length); if (!(E.viu >= 1)) throw 0; return true; } catch (x) { S = vS; juguen = vJ; if (S) E = estat(S.log.length); return false; } } catch (x) { return false; } }
function entra() { torn++; auto = ocupat = tirant = false; vist = null; foc = []; fitxa = null; tira = []; q = ''; $('#inici').hidden = true; tab = innerWidth <= 900 ? 'mapa' : 'taula'; desa(); compta(); reposo(); cos(); botons(); requestAnimationFrame(() => enquadra()); }
function portada() { torn++; auto = ocupat = tirant = false; vist = null; foc = []; let v = null; try { v = localStorage.getItem(CLAU); } catch (x) { } $('#bCont').hidden = !v; S = { v: 1, sc: +$('#sc').value, fav: null, log: [] }; juguen = ambit(S.sc); E = buit(); $('#inici').hidden = false; tab = innerWidth <= 900 ? 'mapa' : 'taula'; fitxa = null; compta(); reposo(); cos(); botons(); enquadra(); }
$('#sc').innerHTML = `<option value="-1">Tot Catalunya (947)</option><optgroup label="Vegueries">${VEGUERIES.map((v, k) => [v.replace(/ \(.*/, ''), k, ambit(100 + k).length]).filter(x => x[2] > 1).map(([v, k, n]) => `<option value="${100 + k}">${e(v)} (${n})</option>`).join('')}</optgroup><optgroup label="Comarques">${COMARQUES.map((v, k) => [v, k, ambit(k).length]).sort((a, b) => a[0].localeCompare(b[0], 'ca')).map(([v, k, n]) => `<option value="${k}">${e(v)} (${n})</option>`).join('')}</optgroup>`;
$('#noms').innerHTML = MUN.map(m => `<option value="${e(m[0])}">`).join(''); $('#sc').onchange = portada;
$('#bNova').onclick = () => { const f = troba($('#fav').value); if ($('#fav').value.trim() && f < 0) return avis('No conec aquest municipi.'); if (f >= 0 && !juguen.includes(f)) return avis(`${Maj(nom(f))} no juga en aquest mapa.`); S = { v: 1, sc: +$('#sc').value, fav: f < 0 ? null : f, log: [] }; E = buit(); entra(); };
$('#bCont').onclick = () => { let v = null; try { v = localStorage.getItem(CLAU); } catch (x) { } if (v && obrir(v)) entra(); else avis('No s\'ha pogut obrir la partida.'); };
addEventListener('resize', () => { if (innerWidth > 900 && tab === 'mapa') { tab = 'taula'; cos(); } });
addEventListener('keydown', v => { if (v.key === ' ' && !v.target.closest('input,select,button,summary') && $('#inici').hidden) { v.preventDefault(); if (tirant) salt = true; else if (!auto) batalla(); } });
const hot = window.claude && window.claude.hot, arrenca = d => { if (d && d.s && obrir(d.s)) entra(); else portada(); };
if (hot && hot.snapshot) hot.snapshot(() => $('#inici').hidden ? { s: JSON.stringify(S) } : {}); if (hot && hot.ready) hot.ready(arrenca); else arrenca(hot && hot.data);
if (document.fonts) document.fonts.ready.then(pinta);
}
