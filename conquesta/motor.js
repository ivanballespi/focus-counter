// Motor del joc: estat, economia, capitans, guerres i pas de les estacions. No toca la pantalla.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./dades.js'));
const N = MUN.length;
const EST = ['Primavera', 'Estiu', 'Tardor', 'Hivern'];
const ERES = [[1227, 'Edat feudal'], [1350, 'Baixa edat mitjana'], [1492, 'Edat moderna'], [1714, 'Segle de les Llums'], [1833, 'Era industrial'], [1950, 'Era contemporània'], [2060, 'Era incerta']];
const TOPNIV = [6, 8, 10, 12, 15, 18, 20];
const MONEDA = ['sous', 'florins', 'lliures', 'lliures', 'duros', 'milers', 'crèdits'];
const eraDe = y => { let e = 0; ERES.forEach((r, i) => { if (y >= r[0]) e = i; }); return e; };
const EDIF = [
  { n: ['Camps i regs', 'Séquies i masos', 'Adobs i regadiu', 'Agroindústria'], d: 'Hi cap i creix més gent' },
  { n: ['Mercat', 'Fira i llotja', 'Botigues i banca', 'Centre comercial'], d: '+10% d\'ingressos' },
  { n: ['Molins i tallers', 'Gremis', 'Vapor i fàbrica', 'Polígon industrial'], d: '+7% d\'ingressos' },
  { n: ['Muralla', 'Baluards', 'Fortí', 'Defensa civil'], d: '+11% de defensa' },
  { n: ['Caserna', 'Sala d\'armes', 'Quarter', 'Base'], d: '+8% d\'homes' },
  { n: ['Ferreria', 'Foneria', 'Fàbrica d\'armes', 'Laboratori'], d: '+3% de força a tot l\'exèrcit' },
  { n: ['Escola d\'armes', 'Acadèmia', 'Escola militar', 'Centre d\'alt rendiment'], d: 'Entrena capitans i en treu de joves' },
  { n: ['Església i hospital', 'Hospital', 'Casa de caritat', 'CAP i centre cívic'], d: 'Menys malestar i menys pestes' },
  { n: ['Camins i ponts', 'Camí ral', 'Carretera i tren', 'Autovia'], d: 'Governes millor un domini gran' },
  { n: ['Port', 'Drassanes', 'Port de vapor', 'Port i passeig'], d: '+8% d\'ingressos', alt: ['Ramats', 'Llana i draps', 'Lleteria', 'Turisme rural'] }
];
const era4 = y => y < 1450 ? 0 : y < 1800 ? 1 : y < 1960 ? 2 : 3;
const edNom = (k, i, y) => { const e = EDIF[k]; return (e.alt && !MUN[i][7] ? e.alt : e.n)[era4(y)]; };
const TROPA = [['Llancers', 'Escut i llança', 'Cavallers', 'Ballesters', 'Enginyers'], ['Almogàvers', 'Pavesos', 'Homes d\'armes', 'Ballesters', 'Bombardes'], ['Rodellers', 'Piquers', 'Cavalls lleugers', 'Arcabussers', 'Artillers'], ['Miquelets', 'Fusellers', 'Dragons', 'Granaders', 'Artillers'], ['Sometent', 'Infanteria', 'Cavalleria', 'Tiradors', 'Artilleria'], ['Assalt', 'Infanteria', 'Blindats', 'Franctiradors', 'Enginyers'], ['Exoesquelets', 'Robots', 'Drons', 'Làsers', 'Informàtics']];
const SLOTS = ['Avantguarda', 'Centre', 'Ala esquerra', 'Ala dreta', 'Tiradors', 'Setge'];
const tropaDe = (s, y) => TROPA[eraDe(y)][[0, 1, 2, 2, 3, 4][s]];
const ATR = ['Atac', 'Defensa', 'Tàctica', 'Comandament', 'Setge', 'Punteria', 'Muntar', 'Vigor'];
const PES = [[.4, .2, 0, .2, 0, 0, 0, .2], [0, .4, .2, .25, 0, 0, 0, .15], [.3, 0, .1, 0, 0, 0, .45, .15], [.3, 0, .1, 0, 0, 0, .45, .15], [0, .1, .2, 0, 0, .55, 0, .15], [0, 0, .3, .2, .5, 0, 0, 0]];
const MENT = ['Aguantar', 'Prudent', 'Equilibrada', 'Ofensiva', 'A mort'];
const MENTF = [[.7, .66], [.86, .84], [1, 1], [1.17, 1.18], [1.36, 1.42]]; // dany que fas, dany que reps
const PLA = [
  { n: 'Falca de cavalleria', d: 'Trenca línies al pla. Pateix a la muntanya i contra el quadre.' },
  { n: 'Quadre de llances', d: 'Atura la cavalleria. Lent: li costa contra l\'emboscada.' },
  { n: 'Emboscada', d: 'Mortal a la muntanya i contra el quadre. Fluixa al pla.' },
  { n: 'Setge i foc', d: 'Fa caure muralles. Fluixa davant d\'una falca.' }
];
// avantatge del pla a contra el pla b
const PLAV = [[1, .84, 1.08, 1.18], [1.18, 1, .85, 1], [.95, 1.18, 1, 1], [.86, 1.04, 1.02, 1]];
// apostrofa i contrau: «de el» → «del», «de Arnau» → «d'Arnau»
const polit = x => x.replace(/\bde el /g, 'del ').replace(/\ba el /g, 'al ').replace(/\bde (un |[AEIOUHÀÈÉÍÒÓÚ])/g, "d'$1").replace(/([.!] )([a-zà-ú])/g, (_, a, b) => a + b.toUpperCase());
const terreny = i => MUN[i][6] > 95 ? 2 : MUN[i][6] > 42 ? 1 : 0;
const TERR = ['plana', 'turons', 'muntanya'];
const PLT = [[1.15, 1, .82], [1.04, 1, .96], [.85, 1.03, 1.2], [1.02, 1, .97]];
const TRETS = { guerrer: ['Guerrer', '+8% de força'], mercader: ['Mercader', '+12% d\'ingressos'], constructor: ['Constructor', 'Obres un 15% més barates'], diplomatic: ['Diplomàtic', 'Pactes més fàcils'], pietos: ['Estimat pel poble', 'Menys malestar'] };

const POP0 = { 'Barcelona': 10000, 'Lleida': 6000, 'Tortosa': 5000, 'Girona': 4000, 'Cervera': 2800, 'Tarragona': 2500, 'Vic': 2500, 'Balaguer': 2500, 'Manresa': 2200, "Castelló d'Empúries": 2200, 'Puigcerdà': 2000, 'Vilafranca del Penedès': 1900, 'Montblanc': 1800, 'Tàrrega': 1700, 'Valls': 1700, "la Seu d'Urgell": 1500, 'Berga': 1200, 'Cardona': 1200, 'Agramunt': 1200, 'Solsona': 1100, 'Igualada': 1000, 'Besalú': 900, 'Peralada': 900, 'Granollers': 900, 'Ripoll': 900, 'Torroella de Montgrí': 900, 'Olot': 800, 'Camprodon': 800, 'Sant Joan de les Abadesses': 800, 'Banyoles': 800, 'Sant Feliu de Guíxols': 800, 'Reus': 700, 'Santpedor': 700, 'Santa Coloma de Queralt': 700, "l'Espluga de Francolí": 700, 'Alcover': 700, "Móra d'Ebre": 700, 'Ascó': 700, "la Bisbal d'Empordà": 700, 'Terrassa': 600, 'Falset': 600, 'Cambrils': 600, 'Tremp': 600, 'Caldes de Montbui': 600, 'Arbeca': 600, 'Sabadell': 500, 'Mataró': 500, 'Figueres': 500, 'Moià': 500, 'Martorell': 500, 'Ponts': 500, 'Flix': 500, 'Gandesa': 500, 'Prades': 500, 'Verdú': 500, 'Bagà': 500, 'les Borges Blanques': 500, 'Almenar': 500, 'Sant Cugat del Vallès': 500, 'Cadaqués': 400, 'Roses': 400, 'Hostalric': 400, 'Bellpuig': 400, 'Guimerà': 400, 'Sitges': 400, 'Amposta': 400, 'Vielha e Mijaran': 400, 'Sort': 350 };
const HOMES = ['Guillem', 'Ramon', 'Pere', 'Berenguer', 'Arnau', 'Bernat', 'Guerau', 'Hug', 'Ponç', 'Galceran', 'Jaume', 'Dalmau', 'Roger', 'Bertran', 'Jofre', 'Ferrer', 'Francesc', 'Joan', 'Gispert', 'Miró'];
const DONES = ['Elisenda', 'Sança', 'Guillema', 'Saurina', 'Blanca', 'Constança', 'Ermessenda', 'Agnès', 'Beatriu', 'Alamanda', 'Elionor'];
const HOMES2 = ['Josep', 'Jordi', 'Marc', 'Pau', 'Martí', 'Oriol', 'Biel', 'Jaume', 'Antoni', 'Miquel', 'Narcís', 'Isidre', 'Eudald', 'Roc', 'Quim', 'Ferran', 'Lluís', 'Pol', 'Aleix', 'Arnau'];
const DONES2 = ['Montserrat', 'Núria', 'Laia', 'Carla', 'Mireia', 'Roser', 'Teresa', 'Mercè', 'Júlia', 'Marina', 'Gemma', 'Rosa', 'Anna'];
const COGN = ['Puig', 'Soler', 'Vila', 'Serra', 'Ferrer', 'Roca', 'Vidal', 'Font', 'Mas', 'Pujol', 'Riera', 'Bosch', 'Sala', 'Casals', 'Torrent', 'Camps', 'Rovira', 'Costa', 'Ribas', 'Coll', 'Prat', 'Llobet', 'Fàbregas', 'Oliveras', 'Bofill', 'Carbonell', 'Miralles', 'Sabater', 'Teixidor', 'Guasch', 'Barceló', 'Segarra', 'Farré', 'Gassol', 'Capdevila'];

let S = null, R = {}; // estat i índex de termes per senyor
const rnd = () => { let t = S.r = (S.r + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)], cl = (v, a, b) => v < a ? a : v > b ? b : v;
const POPF = [[1227, 1], [1340, 1.35], [1500, 1], [1700, 1.4], [1800, 2.2], [1900, 4], [2000, 8], [2200, 10]];
function popF(y) { for (let i = 1; i < POPF.length; i++) if (y <= POPF[i][0]) { const [a, b] = POPF[i - 1], [c, d] = POPF[i]; return b + (d - b) * Math.max(0, y - a) / (c - a); } return 10; }
const infl = () => Math.pow(popF(S.y), .9);
const ara = () => S.y * 4 + S.q;
const nom = i => MUN[i][0];
function de(i) { const n = typeof i === 'number' ? nom(i) : i; if (/^el /.test(n)) return 'del ' + n.slice(3); if (/^els /.test(n)) return 'dels ' + n.slice(4); if (/^(la |les |l'|sa |es )/.test(n)) return 'de ' + n; return /^[AEIOUÀÈÉÍÒÓÚH]/.test(n) && !/^(Io|Iu|Hu[ae])/.test(n) ? "d'" + n : 'de ' + n; }
function a_(i) { const n = nom(i); return /^el /.test(n) ? 'al ' + n.slice(3) : /^els /.test(n) ? 'als ' + n.slice(4) : 'a ' + n; }
const Maj = s => s[0].toUpperCase() + s.slice(1);
const dist = (a, b) => Math.hypot(MUN[a][2] - MUN[b][2], MUN[a][3] - MUN[b][3]); // en hectòmetres
const fmt = v => Math.round(v).toLocaleString('ca-ES').replace(/ |\s/g, '.');
const mon = () => MONEDA[eraDe(S.y)];

function persona() { const f = rnd() < .28, antic = S.y < 1450; const n = antic ? pick(f ? DONES : HOMES) : S.y < 1650 && rnd() < .5 ? pick(f ? DONES : HOMES) : pick(f ? DONES2 : HOMES2); return { n, f }; }
function cognom() { return S.y < 1420 || (S.y < 1600 && rnd() < .3) ? de(ri(0, N - 1)).replace(/ i .*|, .*/, '') : pick(COGN); }

/* ---------- capitans ---------- */
function nouCap(l, q, age) {
  const p = persona(), pos = ri(0, 5), a = ATR.map((_, k) => cl(Math.round(q + (rnd() + rnd() - 1) * 5 + (PES[pos][k] >= .2 ? 3 : -1.5)), 1, 20));
  age = age || ri(19, 46); const id = S.nc++;
  const c = S.C[id] = { id, n: p.n + ' ' + cognom(), f: p.f ? 1 : 0, e: age, a, pot: cl(Math.round(q + 2 + rnd() * (age < 25 ? 8 : 3)), 3, 20), l, c: ara() + ri(6, 20), fit: 100, mo: 70, w: 0, h: 0, g: 0, v: 0 };
  c.w = sou(c); if (l != null && S.L[l]) S.L[l].c.push(id); return c;
}
const val = (c, s) => { let t = 0; for (let k = 0; k < 8; k++) t += c.a[k] * PES[s][k]; return t; };
const millor = c => { let b = 0, v = 0; for (let s = 0; s < 6; s++) { const x = val(c, s); if (x > v) { v = x; b = s; } } return b; };
const nota = c => val(c, millor(c));
const sou = c => Math.max(1, Math.round(Math.pow(nota(c) / 8, 2.4) * 2.2 * infl()));
const valor = c => Math.round(Math.pow(nota(c) / 8, 3) * 55 * infl() * (c.e < 25 ? 1.2 + (c.pot - nota(c)) * .06 : c.e > 45 ? .4 : c.e > 38 ? .7 : 1));
const efect = (c, s) => !c || c.h ? 3.4 : val(c, s) * (.42 + .58 * c.fit / 100) * (.9 + c.mo / 700);
function treuCap(c) { const L = S.L[c.l]; if (L) L.c = L.c.filter(x => x !== c.id); if (c.l === S.me && S.tac) S.tac.s = S.tac.s.map(x => x === c.id ? null : x); c.l = -1; }
function posaCap(c, l) { treuCap(c); c.l = l; S.L[l].c.push(c.id); c.c = ara() + ri(8, 20); c.v = 0; }
function autoSlots(l) {
  const cs = S.L[l].c.map(i => S.C[i]).filter(c => c && !c.h), out = [null, null, null, null, null, null], P = [];
  cs.forEach(c => { for (let s = 0; s < 6; s++) P.push([efect(c, s), s, c.id]); }); P.sort((a, b) => b[0] - a[0]);
  const used = new Set(); for (const [, s, id] of P) if (out[s] == null && !used.has(id)) { out[s] = id; used.add(id); } return out;
}
const slotsDe = l => l === S.me ? S.tac.s : autoSlots(l);
function qual(l) { const L = S.L[l]; if (l !== S.me && L.qt === ara()) return L.qv; const s = slotsDe(l); let t = 0; s.forEach((id, k) => t += efect(S.C[id], k)); let q = t / 60; let lv = 0; (R[l] || []).forEach(i => lv = Math.max(lv, S.t[i].b[5])); q *= 1 + .03 * lv; if (L.tr === 'guerrer') q *= 1.08; L.qt = ara(); L.qv = q; return q; }

/* ---------- dominis ---------- */
const casa = l => S.L[l] ? nom(S.L[l].s) : 'Ningú';
const termes = l => R[l] || [];
function indexa() { R = {}; S.t.forEach((t, i) => (R[t.o] = R[t.o] || []).push(i)); }
function nouSenyor(i, g) { const id = S.nl++, p = persona(); S.L[id] = { id, s: i, n: p.n + ' ' + (S.y < 1500 ? de(i) : pick(COGN)), a: ri(20, 45), g: g || 60 * infl(), m: 0, ag: .4 + rnd() * 1.2, c: [], tr: pick(Object.keys(TRETS)), im: 1 }; return S.L[id]; }
// S.lg: registre de canvis de mans, cinc nombres per canvi: estació, terme, seu d'abans, seu nova, 1 si és separació i no conquesta
let separa = 0; const LGMAX = 60000;
function anota(i, a, b) { const g = S.lg; g.push(ara(), i, a, b, separa); if (g.length > LGMAX * 5) g.splice(0, 5000); }
// partides d'abans del registre: es dedueix del que cadascú té ara
function refesRegistre() { S.lg = []; S.t.map((t, i) => [t.d, i, S.L[t.o].s]).filter(x => x[2] !== x[1] && x[0]).sort((a, b) => a[0] - b[0]).forEach(([d, i, s]) => S.lg.push(d, i, i, s, 0)); }
function engullits() { const m = new Map(), g = S.lg; for (let k = 0; k < g.length; k += 5) if (!g[k + 4]) { let x = m.get(g[k + 3]); if (!x) m.set(g[k + 3], x = new Set()); x.add(g[k + 1]); } return m; }
function canvis(f) { const o = [], g = S.lg; for (let k = g.length - 5; k >= 0; k -= 5) if (f(g[k + 1], g[k + 2], g[k + 3], g[k + 4])) o.push(g.slice(k, k + 5)); return o; }
function passa(i, l) {
  const old = S.t[i].o; if (old === l) return; anota(i, S.L[old].s, S.L[l].s); R[old] = R[old].filter(x => x !== i); (R[l] = R[l] || []).push(i); const t = S.t[i]; t.o = l; t.d = ara(); t.q = null;
  if (!R[old].length) { const L = S.L[old]; if (L) { L.c.slice().forEach(c => treuCap(S.C[c])); delete S.L[old]; } delete R[old]; if (S.rel) delete S.rel[old]; }
  else if (S.L[old].s === i) { R[old].sort((a, b) => S.t[b].p - S.t[a].p); S.L[old].s = R[old][0]; }
}
// un terme acabat de conquerir triga tres anys a rendir del tot
const integ = i => S.t[i].d ? Math.min(1, .15 + (S.y * 4 + S.q - S.t[i].d) / 14) : 1;
const capHomes = l => { let s = 0; for (const i of termes(l)) s += S.t[i].p * .12 * (1 + .08 * S.t[i].b[4]) * (1 - S.t[i].u / 250) * integ(i); return Math.round(s); };
const govern = l => { const T = termes(l); let c = 0; for (const i of T) c += S.t[i].b[8]; return 1 / (1 + Math.max(0, T.length - 3) / (70 + 14 * c / Math.max(1, T.length) * 5)); };
const FEST = [.85, 1.4, 1.2, .55];
function renda(i, q) { const t = S.t[i], L = S.L[t.o], b = t.b; return t.p * .2 * Math.pow(250 * popF(S.y) / Math.max(120, t.p), .2) * L.im * integ(i) * (1 + .1 * b[1] + .07 * b[2] + .08 * b[9]) * (1 - t.u / 180) * (q == null ? 1 : FEST[q]) * (L.tr === 'mercader' ? 1.12 : 1); }
function compte(l, q) { let r = 0; const T = termes(l); for (const i of T) r += renda(i, q); r *= govern(l); if (l === S.me) for (const c in S.tit) if (S.tit[c]) r *= 1.01; const L = S.L[l]; const tr = L.m * .4 * infl(); let w = 0, ed = 0; L.c.forEach(c => w += S.C[c].w); for (const i of T) for (const v of S.t[i].b) ed += v; ed *= .42 * infl() * (1 + T.length / 320); return { r, tr, w, ed, net: r - tr - w - ed }; }
const cost = (i, k) => Math.round(45 * Math.pow(1.5, S.t[i].b[k]) * (.6 + Math.sqrt(S.t[i].p / popF(S.y)) / 45) * infl() * (S.L[S.t[i].o].tr === 'constructor' ? .85 : 1));
const maxNiv = () => TOPNIV[eraDe(S.y)];
function forca(l) { const L = S.L[l]; return L ? L.m * qual(l) : 0; }
const milicia = i => S.t[i].p * .07 * (1 + .05 * S.t[i].b[4]);
const ajut = i => { const l = S.t[i].o, s = S.L[l].s; return s === i ? 1 : cl(1 - dist(i, s) / 800, .25, .9); };
const murs = i => (1 + .11 * S.t[i].b[3]) * (1 + Math.min(.25, MUN[i][6] / 600));
const defensa = (i, qui) => { const l = S.t[i].o; return (milicia(i) * .6 + S.L[l].m * ajut(i) * qual(l) + (qui === S.me && S.me != null ? auxili(i) * .85 : 0)) * murs(i) + 4; };
// com més infàmia tens, més homes envien els veïns del terme que ataques
const infamia = () => S.inf || 0;
function auxili(i) { const inf = infamia(); if (S.me == null || inf < 12) return 0; const d = S.t[i].o, s = new Set(); MUN[i][9].forEach(j => { const o = S.t[j].o; if (o !== S.me && o !== d && relacio(o) < 40 && !enPau(o)) s.add(o); }); let m = 0; s.forEach(o => m += S.L[o].m); return Math.round(m * Math.min(1, inf / 70)); }
const ratio = (l, i) => S.L[l].m * .9 * qual(l) / defensa(i, l);
const probab = r => { const x = Math.pow(r / 1.09, 5.5); return x / (1 + x); };
function fronteres(l) { const s = new Set(); for (const i of termes(l)) for (const j of MUN[i][9]) if (S.t[j].o !== l) s.add(j); return [...s]; }
const relacio = l => S.rel[l] ? S.rel[l].v : 0;
const setRel = (l, d) => { const r = S.rel[l] = S.rel[l] || { v: 0, p: 0 }; r.v = cl(r.v + d, -100, 100); return r; };
const enPau = l => S.rel[l] && S.rel[l].p > ara();
const posicio = l => { const f = termes(l).length; let n = 1; for (const k in R) if (R[k].length > f || (R[k].length === f && +k !== l && forca(+k) > forca(l))) n++; return n; };

/* ---------- notícies i crònica ---------- */
function carta(t, x, o) { S.in.unshift(Object.assign({ id: S.ni++, y: S.y, q: S.q, t, x, r: 0 }, o || {})); if (S.in.length > 90) S.in = S.in.filter((m, k) => k < 70 || (m.ev && !m.done)); }
const cronica = (x, w) => { S.cr.unshift([S.y, S.q, x, w ? 1 : 0]); if (S.cr.length > 400) S.cr = S.cr.filter((c, k) => k < 200 || c[3]).slice(0, 400); };
const conf = d => { S.conf = cl(S.conf + d, 0, 100); };

/* ---------- començar ---------- */
function nouMon(seed) {
  S = { ver: 1, r: seed | 0, y: 1227, q: 0, t: [], L: {}, C: {}, nc: 1, nl: 1, ni: 1, in: [], cr: [], hist: [], tit: {}, rel: {}, conf: 60, me: null, rep: 10, tro: [], pend: [], stat: { g: 0, p: 0, c: 0 }, lg: [] };
  for (let i = 0; i < N; i++) { const m = MUN[i], p = POP0[m[0]] || Math.round((110 + Math.sqrt(m[4]) * 34 + (m[8] ? 260 : 0)) * (.65 + rnd() * .75)); const big = cl(Math.log2(p / 250), 0, 5.4); S.t.push({ p, k: Math.round(p * 1.2), b: EDIF.map((_, k) => Math.floor(rnd() * 1.6 + big * (k === 3 ? .55 : .4))), u: ri(5, 25), q: null, o: 0, d: 0 }); }
  for (let i = 0; i < N; i++) { const L = nouSenyor(i); S.t[i].o = L.id; }
  indexa();
  for (const l in S.L) { const L = S.L[l], p = S.t[L.s].p; L.m = capHomes(+l); const n = p > 3000 ? 7 : p > 900 ? 5 : p > 400 ? 3 : 2; for (let k = 0; k < n; k++) nouCap(+l, 5 + cl(Math.log2(p / 200), 0, 5) * 1.25 + rnd() * 2); }
  for (let k = 0; k < 60; k++) nouCap(-1, 5 + rnd() * 5);
  return S;
}
function agafa(i, nomS) {
  let l = S.t[i].o; if (S.L[l].s !== i) { const L = nouSenyor(i, 200 * infl()); R[L.id] = []; separa = 1; passa(i, L.id); separa = 0; l = L.id; }
  S.me = l; const L = S.L[l]; if (nomS) L.n = nomS; S.nomS = L.n; L.a = ri(20, 27); L.g = Math.max(L.g, 0) + 260 * infl(); L.im = 1; S.conf = 60; S.rel = {}; S.tac = { s: [null, null, null, null, null, null], m: 2, p: 1, e: 0 }; S.auto = { on: 0, f: 0 }; S.inf = 0; S.front = 0; S.pend = [];
  while (L.c.length < 6) nouCap(l, 6 + rnd() * 2.5); S.tac.s = autoSlots(l); L.m = Math.max(L.m, capHomes(l)); S.gr = ara() + 16;
  S.dins = ara(); S.obj = null; nouObjectiu();
  if (S.y === 1227) carta('La Concòrdia d\'Alcalà', 'El rei Jaume, que té dinou anys, ha fet les paus amb els nobles revoltats. El país respira, però cada terme mira de reüll el del costat.\n\nEl consell ' + de(i) + ' t\'ha triat per manar. Tens ' + fmt(L.g) + ' ' + mon() + ', ' + L.m + ' homes i sis capitans. Durant quatre anys la Pau i Treva et protegeix: ningú t\'atacarà si tu no ataques primer.');
  else carta('Nou senyor ' + de(i), 'El consell ' + de(i) + ' et dona les claus. Tens quatre anys de treva per posar-ho tot en ordre.');
  cronica(L.n + ' agafa el govern ' + de(i) + '.', 1);
}
const dificultat = i => { const p = S.t[i].p, v = MUN[i][9].reduce((a, j) => a + S.t[j].p, 0) / MUN[i][9].length; const x = Math.log2(v / p) * 1.1 + 2.7 - Math.min(2, S.t[i].b[3] * .3); return cl(Math.round(x), 1, 5); };

/* ---------- objectius del consell ---------- */
function nouObjectiu() {
  const l = S.me, T = termes(l), s = S.L[l].s, c = MUN[s][1], tc = MUN.reduce((a, m, i) => a + (m[1] === c), 0), mc = T.filter(i => MUN[i][1] === c).length, o = [];
  const add = Math.max(1, Math.round(T.length * .2)); o.push({ k: 'termes', v: Math.min(N, T.length + add), x: `Domina ${Math.min(N, T.length + add)} municipis` });
  const kb = pick([0, 1, 3, 4, 6]); if (S.t[s].b[kb] < maxNiv() - 1) o.push({ k: 'edifici', e: kb, v: S.t[s].b[kb] + 2, x: `Porta ${edNom(kb, s, S.y).toLowerCase()} ${de(s)} al nivell ${S.t[s].b[kb] + 2}` });
  if (mc < tc) o.push({ k: 'comarca', c, v: Math.min(tc, mc + Math.max(1, Math.round(tc * .15))), x: `Controla ${Math.min(tc, mc + Math.max(1, Math.round(tc * .15)))} dels ${tc} termes de la comarca (${COMARQUES[c]})` });
  const ob = pick(o); ob.f = ara() + 20; S.obj = ob;
}
function objVal() { const o = S.obj, l = S.me, T = termes(l); return o.k === 'termes' ? T.length : o.k === 'edifici' ? S.t[S.L[l].s].b[o.e] : T.filter(i => MUN[i][1] === o.c).length; }

/* ---------- accions del jugador ---------- */
const maxFronts = () => Math.min(6, 1 + Math.floor(termes(S.me).length / 18));
const costCamp = () => Math.round(S.L[S.me].m * .55 * infl());
function construeix(i, k) { const t = S.t[i], L = S.L[t.o], c = cost(i, k); if (t.q || t.b[k] >= maxNiv() || L.g < c) return false; L.g -= c; t.q = [k, 1 + (t.b[k] > 4) + (t.b[k] > 10)]; return true; }
const preuHome = extra => (extra ? 5 : 2) * infl();
function recluta(n) { const L = S.L[S.me], lliure = Math.max(0, capHomes(S.me) - L.m), nor = Math.min(n, lliure), mer = n - nor, c = nor * preuHome(0) + mer * preuHome(1); if (L.g < c || n < 1) return false; L.g -= c; L.m += n; return true; }
const costRecluta = n => { const L = S.L[S.me], nor = Math.min(n, Math.max(0, capHomes(S.me) - L.m)); return Math.round(nor * preuHome(0) + (n - nor) * preuHome(1)); };
function festa(i) { const c = Math.round((20 + S.t[i].p * .12) * infl() / Math.sqrt(popF(S.y))); return c; }
function fesFesta(i) { const c = festa(i), L = S.L[S.me]; if (L.g < c || S.t[i].f === ara()) return false; L.g -= c; S.t[i].f = ara(); S.t[i].u = Math.max(0, S.t[i].u - 14); if (i === L.s) conf(1); return true; }
function regal(l) { const c = Math.round(40 * infl() * Math.sqrt(termes(l).length)); return c; }
function dipl(l, que) { // torna text
  const L = S.L[S.me], O = S.L[l], bo = L.tr === 'diplomatic' ? 15 : 0, r = relacio(l), rr = forca(S.me) / Math.max(1, forca(l));
  const u = S.rel[l] && S.rel[l].u === ara(); if (u) return [0, 'Aquesta estació ja hi has enviat un missatger.'];
  if (que === 'regal') { const c = regal(l); if (L.g < c) return [0, 'No tens prou diners.']; L.g -= c; const R_ = setRel(l, 18 + bo / 2); R_.u = ara(); return [1, `${O.n} accepta el present. La relació millora.`]; }
  const R_ = setRel(l, 0); R_.u = ara();
  if (que === 'pau') { if (rnd() * 100 < 38 + r + bo + (rr > 1 ? 20 : -5)) { R_.p = ara() + 20; setRel(l, 10); return [1, `Pacte signat: cinc anys de pau amb ${casa(l)}.`]; } setRel(l, -4); return [0, `${O.n} no vol lligar-se les mans.`]; }
  if (que === 'vassall') { const T = termes(l), p = Math.min(.9, (rr - 3) * .11 + r / 170 + bo / 100 - T.length * .06); if (rnd() < p) { T.slice().forEach(i => { passa(i, S.me); S.t[i].u = 28; }); cronica(`${casaN(l, T)} s'uneix al teu domini sense guerra.`, 1); conf(4); S.inf = Math.min(100, (S.inf || 0) + 2); comprovaTitols(); return [2, 'Han acceptat! El seu terme ja és teu, i sense vessar sang.']; } setRel(l, -14); return [0, `${O.n} ho pren com una ofensa.`]; }
}
const casaN = (l, T) => nom(T[0]);
function comprovaTitols() {
  const n = {}, m = {}; MUN.forEach((x, i) => { n[x[1]] = (n[x[1]] || 0) + 1; if (S.t[i].o === S.me) m[x[1]] = (m[x[1]] || 0) + 1; });
  COMARQUES.forEach((c, k) => { if (m[k] === n[k]) { if (!S.tit[k]) { S.tit[k] = 1; if (!S.tro.some(t => t[1] === k)) { S.tro.push([S.y, k]); S.rep += 4; } conf(10); carta('Comarca sencera: ' + c, `Tots els termes (${n[k]}) de la comarca «${c}» són teus. El títol queda a la vitrina i els ingressos del domini pugen un 1%.`, { b: 1 }); cronica(`Domini complet de la comarca: ${c}.`, 1); } } else S.tit[k] = 0; });
  if (termes(S.me).length === N && !S.tot) { S.tot = S.y; S.tro.push([S.y, -1]); carta('Tot Catalunya és teva', `Els 947 municipis, l'any ${S.y}. Ningú ho havia fet mai. Ara ve el més difícil: aguantar-ho. El joc no s'acaba.`, { b: 1 }); cronica('Els 947 municipis sota una sola mà.', 1); }
}

/* ---------- batalla en directe ---------- */
function banda(l, men, i, def) { const s = slotsDe(l).slice(); return { l, m: men, m0: men, s, me: l === S.me ? S.tac.m : def ? ri(0, 2) : ri(2, 4), p: l === S.me ? S.tac.p : plaIA(l, i, def), mo: 100, k: {}, sub: 3 }; }
function plaIA(l, i, def) { const t = terreny(i); if (!def && S.t[i].b[3] > 4 && rnd() < .5) return 3; return rnd() < .55 ? [0, 1, 2][t] : ri(0, 3); }
function batalla(att, i, aux) {
  const d = S.t[i].o, A = banda(att, Math.round(S.L[att].m * (att === S.me ? .9 : .95)) + (aux || 0), i, 0), dm = Math.round(S.L[d].m * ajut(i)), D = banda(d, dm, i, 1); D.mil = Math.round(milicia(i)); D.aux = att === S.me ? auxili(i) : 0; D.m += D.mil + D.aux; D.m0 = D.m; D.ex = dm + D.aux; A.aux = aux || 0; A.f = .87 + rnd() * .26; D.f = .87 + rnd() * .26; if (att === S.me) { S.front++; S.L[att].g -= costCamp(); }
  return { i, A, D, w: 40 + S.t[i].b[3] * 12, w0: 40 + S.t[i].b[3] * 12, min: 0, fi: 0, mom: 0, tx: [], te: terreny(i), hiv: S.q === 3 };
}
function qB(b, sd) { let t = 0; const c = []; sd.s.forEach((id, k) => { const e = efect(S.C[id], k); c.push(e); t += e; }); const L = S.L[sd.l]; let lv = 0; termes(sd.l).forEach(i => lv = Math.max(lv, S.t[i].b[5])); let q = t / 60 * (1 + .03 * lv) * (L.tr === 'guerrer' ? 1.08 : 1); if (sd.mil) q = (q * sd.ex + .6 * sd.mil) / Math.max(1, sd.ex + sd.mil); return q; }
const capN = id => S.C[id] ? S.C[id].n.split(' ')[0] + ' ' + S.C[id].n.split(' ').slice(1).join(' ') : 'un sergent';
function pasB(b) { // un minut de batalla
  if (b.fi) return; b.min++; const { A, D } = b, ma = MENTF[A.me], md = MENTF[D.me], w = Math.max(0, b.w / b.w0), say = (x, k) => b.tx.push([b.min, polit(x), k || 0]);
  if (b.min === 1) say(`Comença la batalla ${de(b.i)}: ${A.m} homes contra ${D.m}. Terreny: ${TERR[b.te]}${b.hiv ? ', amb neu i fang' : ''}.`, 1);
  const mu = 1 + (murs(b.i) - 1) * (.35 + .65 * w), n = .75 + rnd() * .5, n2 = .75 + rnd() * .5;
  const fa = A.f * A.m * qB(b, A) * PLAV[A.p][D.p] * PLT[A.p][b.te] * (b.hiv ? .88 : 1) * (.6 + A.mo / 250) * (1 + b.mom / 500), fd = D.f * D.m * qB(b, D) * PLAV[D.p][A.p] * PLT[D.p][b.te] * mu * (.6 + D.mo / 250) * (1 - b.mom / 500);
  const c = .0056, dD = Math.min(D.m, c * fa * ma[0] * md[1] * n), dA = Math.min(A.m, c * fd * md[0] * ma[1] * n2); D.m -= dD; A.m -= dA;
  const pa = dA / A.m0, pd = dD / D.m0; b.mom = cl(b.mom * .94 + (pd - pa) * 900, -100, 100);
  A.mo = cl(A.mo - pa * 165 + (b.mom > 25 ? .35 : 0), 0, 100); D.mo = cl(D.mo - pd * 165 + (b.mom < -25 ? .35 : 0), 0, 100);
  const cs = S.C[A.s[5]]; if (b.w > 0) b.w = Math.max(0, b.w - (.35 + (cs && !cs.h ? cs.a[4] : 3) * .085) * (A.p === 3 ? 1.9 : 1) * (A.me > 2 ? 1.15 : 1));
  if (b.w === 0 && !b.br) { b.br = 1; b.mom = Math.min(100, b.mom + 22); D.mo -= 6; say(S.t[b.i].b[3] ? `Bretxa! ${capN(A.s[5])} obre un forat a la muralla.` : 'Cauen les barricades i els atacants entren al carrer Major.', 2); }
  if (rnd() < .2) lance(b, say);
  const fi = (g, x) => { b.fi = g; say(x, 3); };
  if (D.mo <= 22 || D.m < D.m0 * .3) fi(1, `Els defensors es trenquen. ${Maj(nom(b.i))} cau!`);
  else if (A.mo <= 22 || A.m < A.m0 * .3) fi(2, 'Els atacants fugen en desbandada. El poble resisteix.');
  else if (b.min >= 90) fi(2, 'Es fa fosc i els atacants no han pogut entrar. Es retiren.');
}
function lance(b, say) {
  const s = ri(0, 5), k = s === 2 ? 3 : s === 3 ? 2 : s, a = S.C[b.A.s[s]], d = S.C[b.D.s[k]]; const x = efect(a, s) * (.6 + rnd() * .8), y = efect(d, k) * (.6 + rnd() * .8), g = x > y, W = g ? b.A : b.D, Lo = g ? b.D : b.A, wc = g ? a : d, lc = g ? d : a, wn = wc ? wc.n : 'un sergent', ln = lc ? lc.n : 'el sergent enemic', df = Math.abs(x - y);
  if (df < 1.2) { if (rnd() < .4) say(pick([`${a ? a.n : 'Un sergent'} i ${d ? d.n : 'un sergent'} es busquen, però cap dels dos cedeix.`, 'Ningú guanya ni un pam. Se senten els crits des de la vila.', 'Una pausa per beure aigua i recollir ferits.'])); return; }
  const V = [[`${wn} trenca la primera línia de ${ln}.`, `Càrrega de ${wn}! ${ln} recula.`], [`${wn} aguanta el centre i fa retrocedir ${ln}.`, `El centre de ${ln} cedeix davant de ${wn}.`], [`${wn} desborda l'ala i agafa ${ln} pel flanc.`, `La cavalleria de ${wn} escombra l'ala.`], [`${wn} guanya l'altra ala.`, `${ln} perd l'ala. ${wn} hi entra a galop.`], [`Els tiradors de ${wn} fan estralls.`, `Pluja de projectils: ${wn} castiga ${ln}.`], [`${wn} encerta de ple amb les màquines.`, `Els homes de ${wn} calen foc a les defenses de ${ln}.`]];
  const m = cl(df * 1.6, 3, 16); b.mom = cl(b.mom + (g ? m : -m), -100, 100); Lo.m *= 1 - df * .0022; Lo.mo -= df * .35; if (wc) W.k[wc.id] = (W.k[wc.id] || 0) + 1; say(pick(V[s]), g ? 4 : 5);
  if (lc && rnd() < .05 + df * .006) { lc.h = ri(1, 4); lc.fit = 40; Lo.mo -= 5; say(`${ln} cau ferit!`, 6); const q = Lo.s.indexOf(lc.id); Lo.s[q] = null; if (Lo.l !== S.me) { const sub = S.L[Lo.l].c.find(id => !S.C[id].h && !Lo.s.includes(id)); if (sub) Lo.s[q] = sub; } if (rnd() < .07) { lc.mort = 1; say(`Han mort ${ln}.`, 6); } }
}
function acabaB(b) { // aplica el resultat
  const { A, D } = b, g = b.fi === 1, i = b.i, LA = S.L[A.l], LD = S.L[D.l], me = S.me, sa = A.l === me, sd = D.l === me; const pA = Math.round((A.m0 - A.m) * (1 - A.aux / Math.max(1, A.m0))), pD = Math.round((D.m0 - D.m) * (D.ex / Math.max(1, D.m0)) * (D.aux ? (D.ex - D.aux) / D.ex : 1));
  LA.m = Math.max(0, LA.m - pA); LD.m = Math.max(0, LD.m - pD); S.t[i].p = Math.max(40, Math.round(S.t[i].p * (g ? .95 : .98))); if (b.br) S.t[i].b[3] = Math.max(0, S.t[i].b[3] - 1);
  [A, D].forEach(sd_ => { const w = (sd_ === A) === g; new Set([...sd_.s.filter(Boolean), ...Object.keys(sd_.k).map(Number)]).forEach(id => { const c = S.C[id]; if (!c) return; c.fit = cl(c.fit - ri(24, 42), 10, 100); c.mo = cl(c.mo + (w ? 9 : -8), 5, 100); c.g += w ? 1 : 0; if (rnd() < .3 + (sd_.k[id] || 0) * .15) puja(c); }); });
  Object.values(S.C).filter(c => c.mort).forEach(c => { if (c.l === me) carta('Ha caigut ' + c.n, `${c.n} ha mort a la batalla ${de(i)} als ${c.e} anys, després de ${c.g} victòries.`); treuCap(c); delete S.C[c.id]; });
  const out = { g, pA, pD, bot: 0, i, extra: [] };
  if (g) { out.bot = Math.round(S.t[i].p * .28 * infl() / Math.sqrt(popF(S.y))); LA.g += out.bot; out.extra = conquesta(A.l, i); }
  if (sa || sd) { const w = sa === g; S.stat[w ? 'g' : 'p']++; if (sa && g) { S.stat.c++; S.inf = Math.min(100, (S.inf || 0) + 7 + out.extra.length * 1.5); } conf(w ? (sa ? 5 : 6) : sa ? -5 : g ? -9 : 0); S.rep = Math.max(0, S.rep + (w ? 1 : -.5)); if (S.L[me]) comprovaTitols(); cronica(sa ? (g ? `Conquesta ${de(i)}.` : `Derrota a les portes ${de(i)}.`) : g ? `Es perd ${nom(i)}.` : `${Maj(nom(i))} resisteix un setge.`, sa ? g : g); if (sa && S.L[D.l]) setRel(D.l, -45); if (sd && S.L[A.l]) setRel(A.l, -20); }
  return out;
}
function conquesta(l, i) { // si cau la seu, el domini s'esquerda
  const d = S.t[i].o, seu = S.L[d].s === i, T = termes(d).filter(x => x !== i), ex = []; passa(i, l); S.t[i].u = Math.max(S.t[i].u, 55);
  if (seu && T.length && S.L[d]) for (const j of T) { const x = rnd(); if (S.L[d] && S.L[d].s !== j && x < .3) { passa(j, l); S.t[j].u = 45; ex.push(j); } else if (S.L[d] && S.L[d].s !== j && x < .55) allibera(j); }
  return ex;
}
function allibera(i) { const L = nouSenyor(i); R[L.id] = []; separa = 1; passa(i, L.id); separa = 0; L.m = Math.round(capHomes(L.id) * .7); for (let k = 0; k < 2; k++) nouCap(L.id, 5 + cl(Math.log2(S.t[i].p / popF(S.y) / 200), 0, 5) * 1.2 + rnd() * 2); S.t[i].u = 10; return L; }
function puja(c) { const k = c.l === S.me && S.tac.e && rnd() < .6 ? S.tac.e - 1 : ri(0, 7); if (c.a[k] < 20 && nota(c) < c.pot + 1) c.a[k]++; }

/* ---------- l'estació següent ---------- */
function seguent() {
  S.q++; if (S.q > 3) { S.q = 0; S.y++; anyNou(); } S.front = 0; if (S.inf) S.inf = Math.max(0, S.inf * .945 - .15); const pf = popF(S.y), me = S.me;
  for (let i = 0; i < N; i++) {
    const t = S.t[i], K = t.k * pf * (1 + .1 * t.b[0]) * (1 + .03 * t.b[1]); t.p = Math.max(35, t.p + t.p * .011 * (1 - t.p / K) + (rnd() - .5));
    const l = t.o, L = S.L[l], n = R[l].length; let ob = 20 + (L.im - 1) * 70 + Math.min(34, dist(i, L.s) / 28) + Math.min(26, n * .2) - t.b[7] * 2.6 - (L.tr === 'pietos' ? 8 : 0) - (MUN[i][1] === MUN[L.s][1] ? 7 : 0) - t.b[8]; if (i === L.s) ob -= 14; if (L.g < 0) ob += 25;
    t.u = cl(t.u + (cl(ob, 0, 95) - t.u) * .07 + (rnd() - .5) * 3, 0, 100);
    if (t.q && --t.q[1] <= 0) { t.b[t.q[0]]++; if (l === me) { S.fet = S.fet || []; S.fet.push([i, t.q[0]]); } t.q = null; }
  }
  for (const k in S.L) { const l = +k, L = S.L[k], c = compte(l, S.q); L.g += c.net; const cap = capHomes(l); if (l === me) { if (L.m > cap) L.m = Math.max(cap, Math.round(L.m * .9)); else L.m = Math.min(cap, L.m + Math.ceil(cap * .02)); if (L.g < 0) { conf(-3); L.m = Math.round(L.m * .9); } if (c.net < 0 && L.g < -c.net * 6 && (S.av || 0) <= ara()) { S.av = ara() + 4; carta(L.g < 0 ? 'No queda ni un cèntim' : 'Els diners s\'acaben', `Cada estació perds ${fmt(-c.net)} ${mon()} i en tens ${fmt(L.g)}. Quan et quedes en números vermells els homes deserten, la gent s'enfada i el consell et perd la confiança. Puja els impostos, acomiada capitans, porta menys homes o atura les obres: cada nivell d'edifici també costa de mantenir.`, { b: 2 }); } } else { L.m += Math.round((cap - L.m) * .1); iaInverteix(l, L, c); if (L.g < 0) L.g *= .5; else if (L.g > c.r * 14) L.g *= .93; } }
  for (const id in S.C) { const c = S.C[id]; const es = c.l > 0 && S.L[c.l] ? S.t[S.L[c.l].s].b[6] : 0; c.fit = cl(c.fit + 15 + es, 0, 100); if (c.h) c.h--; c.mo += (65 - c.mo) * .08; if (c.l > 0 && c.e < 34 && rnd() < .035 + es * .009 + (c.e < 24 ? .04 : 0)) puja(c); }
  guerres(); revoltes(); if (me != null && S.L[me] && S.gr <= ara() && !S.pend.length && rnd() < (infamia() - 32) / 330) lliga();
  if (me != null && S.L[me]) { if (S.auto.on) inverteixAuto(); jugador(); }
}
function iaInverteix(l, L, c) { if (c.net < c.r * .1 || rnd() > .35) return; const T = R[l]; for (let k = 0; k < Math.min(6, T.length); k++) { const i = pick(T), t = S.t[i]; if (t.q) continue; const b = ri(0, 9); if (t.b[b] < maxNiv() && L.g > cost(i, b) * 1.15) { L.g -= cost(i, b); t.q = [b, 2]; } } }
const veiMeu = l => S.me != null && S.gr <= ara() && termes(l).slice(0, 30).some(i => MUN[i][9].some(j => S.t[j].o === S.me));
function guerres() {
  for (const k of Object.keys(S.L)) { const l = +k, L = S.L[l]; if (!L || l === S.me) continue; if (rnd() > .055 * L.ag * (S.inf > 25 && veiMeu(l) ? 1 + S.inf / 45 : 1) / (1 + R[l].length / 45) * (S.q === 3 ? .5 : 1)) continue;
    const F = fronteres(l); if (!F.length) continue; let b = null, bv = 0; for (let z = 0; z < Math.min(9, F.length); z++) { const i = pick(F), o = S.t[i].o; if (o === S.me && (S.gr > ara() || enPau(o === S.me ? l : o))) continue; let v = ratio(l, i) * (.8 + rnd() * .4); if (o === S.me) v *= (1 - relacio(l) / 220) * (1.08 + infamia() / 240); if (S.t[i].p > S.t[L.s].p) v *= .8; if (v > bv) { bv = v; b = i; } }
    if (b == null || bv < 1.25) continue; if (S.t[b].o === S.me) { if (!S.pend.some(p => p[1] === b) && S.pend.length < 2) S.pend.push([l, b]); continue; }
    const d = S.t[b].o, D = S.L[d], w = rnd() < probab(ratio(l, b)); L.m = Math.round(L.m * (w ? .88 : .72)); D.m = Math.round(D.m * (w ? .7 : .88)); if (w) { const nn = R[d].length; if (S.me != null && MUN[S.L[S.me] ? S.L[S.me].s : b][1] === MUN[b][1]) S.not = (S.not || []).concat([[l, b]]); conquesta(l, b); if (nn > 25) cronica(`${casa(l)} pren ${nom(b)}.`); }
  }
}
function lliga() { // els veïns s'uneixen; si ja ets molt gran, el rei hi posa la host
  const x = new Map(); fronteres(S.me).forEach(i => { const o = S.t[i].o; if (!enPau(o) && relacio(o) < 30) x.set(o, 1); }); const c = [...x.keys()].sort((a, b) => forca(b) - forca(a)).slice(0, 7); if (c.length < 2) return;
  const l = c[0], T = termes(S.me).filter(i => MUN[i][9].some(j => S.t[j].o === l)); if (!T.length) return; const b = pick(T), rei = termes(S.me).length > 25;
  let aux = c.slice(1).reduce((a, o) => a + S.L[o].m * .5, 0); if (rei) aux = Math.max(aux, S.L[S.me].m * (.16 + rnd() * .36)); S.pend.push([l, b, Math.round(aux)]);
  carta(rei ? 'La host del rei s\'afegeix a la lliga' : 'Una lliga contra tu', c.slice(0, 4).map(o => Maj(casa(o))).join(', ') + ` s'han unit i marxen cap ${a_(b)}. Diuen que creixes massa de pressa. La infàmia baixa amb els anys de pau.`, { b: 2, m: b }); cronica(`Una lliga ataca ${nom(b)}.`, 1);
}
function revoltes() {
  for (let i = 0; i < N; i++) { const t = S.t[i], l = t.o, L = S.L[l]; if (t.u < 62 || L.s === i || R[l].length < 2) continue; if (rnd() < (t.u - 58) / 420) { if (l === S.me) { S.pr = (S.pr || []).concat([i]); conf(-3 / (1 + R[l].length / 25)); cronica(`${Maj(nom(i))} es revolta i se'n va.`); } allibera(i); } }
}
function anyNou() {
  for (const id of Object.keys(S.C)) { const c = S.C[id]; c.e++; if (c.e > 40 && rnd() < .55) { const k = pick([0, 5, 6, 7, 7]); c.a[k] = Math.max(1, c.a[k] - 1); } if (c.e < 40 && rnd() < .1) puja(c);
    if (c.e > 48 && rnd() < (c.e - 47) * .06 || (c.l === -1 && rnd() < .16)) { if (c.l === S.me) carta(c.n + ' ho deixa', `Als ${c.e} anys, ${c.n} penja l'espasa. Marxa amb ${c.g} victòries.`); treuCap(c); delete S.C[id]; } }
  let ll = 0; for (const id in S.C) if (S.C[id].l === -1) ll++; for (; ll < 55; ll++) nouCap(-1, 5 + rnd() * 6 + (rnd() < .06 ? 5 : 0), ri(18, 40));
  for (const k of Object.keys(S.L)) { const l = +k, L = S.L[k], n = R[l].length, e = S.t[L.s].b[6]; L.a++;
    if (l !== S.me) { const want = Math.min(8, 2 + Math.floor(Math.log2(S.t[L.s].p / popF(S.y) / 200 + 1)) + Math.floor(Math.sqrt(n) / 1.5)); if (L.c.length < want) nouCap(l, 5 + cl(Math.log2(S.t[L.s].p / popF(S.y) / 200), 0, 5) * 1.2 + e * .25 + Math.min(3, n / 40) + rnd() * 2, ri(18, 30)); L.c.forEach(id => { const c = S.C[id]; if (c.c < ara()) c.c = ara() + 16; c.w = sou(c); });
      if (L.a > 50 && rnd() < (L.a - 48) * .025) mortIA(l); } }
  if (S.me != null && S.L[S.me]) { const T = termes(S.me); S.hist.push([S.y, T.length, Math.round(T.reduce((a, i) => a + S.t[i].p, 0)), Math.round(forca(S.me)), Object.keys(S.L).length]); if (S.hist.length > 500) S.hist = S.hist.filter((h, k) => k % 2 || k > 300); }
}
function mortIA(l) { const L = S.L[l], p = persona(); L.n = p.n + ' ' + L.n.split(' ').slice(1).join(' '); L.a = ri(19, 38); L.ag = .4 + rnd() * 1.2; L.tr = pick(Object.keys(TRETS)); const T = R[l]; T.forEach(i => S.t[i].u = Math.min(100, S.t[i].u + 6));
  if (T.length > 6 && rnd() < .12 + T.length / 160) { const s = [...T].sort((a, b) => dist(b, L.s) - dist(a, L.s)), c = s[ri(0, Math.floor(s.length / 4))], g = T.filter(i => i !== L.s && dist(i, c) < dist(i, L.s)); if (g.length) { const x = g.sort((a, b) => S.t[b].p - S.t[a].p)[0], nn = casa(l), M = nouSenyor(x, L.g / 3); R[M.id] = []; const h = Math.round(L.m * g.length / T.length); L.m -= h; L.g *= .66; separa = 1; g.forEach(i => passa(i, M.id)); separa = 0; M.m = h; for (let k = 0; k < 4; k++) nouCap(M.id, 8 + rnd() * 3); if (g.length > 8) cronica(`El domini de ${nn} es parteix: ${g.length} termes segueixen ${nom(x)}.`, g.length > 30); } } }
function inverteixAuto() { const L = S.L[S.me], cc = compte(S.me); if (cc.net < cc.r * .08) return; const pr = [[0, 1, 2, 9, 8, 7], [3, 4, 5, 6, 0, 1], [0, 1, 3, 7, 2, 4, 8, 9]][S.auto.f]; const T = termes(S.me).filter(i => !S.t[i].q), res = Math.max(0, compte(S.me).tr * 2); let n = 0; const O = []; T.forEach(i => { const ks = S.t[i].u > 45 ? [7, 8] : pr; ks.forEach((k, r) => { if (S.t[i].b[k] < maxNiv()) O.push([cost(i, k) * (1 + r * .12), i, k]); }); }); O.sort((a, b) => a[0] - b[0]); for (const [, i, k] of O) { if (S.t[i].q) continue; if (L.g - cost(i, k) < res) break; construeix(i, k); if (++n > 60) break; } }

/* ---------- el que li passa al jugador cada estació ---------- */
function jugador() {
  const l = S.me, L = S.L[l], T = termes(l), s = L.s; const st = ara();
  if (S.pr && S.pr.length) { carta(S.pr.length > 1 ? `${S.pr.length} termes s'han revoltat` : `${Maj(nom(S.pr[0]))} s'ha revoltat`, S.pr.map(i => Maj(nom(i))).join(', ') + '. El malestar era massa alt. Una festa major, un hospital o menys impostos ho haurien frenat.', { b: 2, m: S.pr[0] }); S.pr = null; }
  if (S.not && S.not.length) { const x = S.not.filter(([a]) => S.L[a]).slice(0, 5); if (x.length) carta('Moviments a la teva comarca', x.map(([a, b]) => `${Maj(casa(a))} ha pres ${nom(b)}.`).join('\n'), { m: x[0][1] }); S.not = null; }
  if (S.fet && S.fet.length) { if (T.length < 6) S.fet.forEach(([i, k]) => carta(`Obra acabada ${a_(i)}`, `${edNom(k, i, S.y)}: nivell ${S.t[i].b[k]}.`, { m: i })); S.fet = null; }
  L.c.forEach(id => { const c = S.C[id]; const r = c.c - st; if (r === 3) carta(`Se li acaba el contracte: ${c.n}`, `Li queden tres estacions. Si no el renoves, marxarà.`, { c: id }); }); L.c.filter(id => S.C[id].c <= st).forEach(id => { const c = S.C[id]; carta(`${c.n} ha marxat`, 'El contracte s\'ha acabat i ningú l\'ha renovat.'); treuCap(c); });
  if (S.q === 0) { const e = S.t[s].b[6], n = rnd() < .35 + e * .07 ? 1 + (rnd() < e * .06) : 0; for (let k = 0; k < n && L.c.length < 24; k++) { const c = nouCap(l, 4 + e * .42 + rnd() * 2, ri(16, 18)); c.pot = cl(Math.round(9 + e * .4 + rnd() * 7), 6, 20); c.c = st + 24; c.w = Math.max(1, Math.round(sou(c) * .6)); carta(`Del planter: ${c.n}`, `Té ${c.e} anys i surt de ${edNom(6, s, S.y).toLowerCase()} ${de(s)}. Els mestres en parlen ${c.pot > 15 ? 'com d\'un prodigi' : c.pot > 12 ? 'molt bé' : 'prou bé'}.`, { c: c.id }); } }
  if (rnd() < .09) { const bo = L.c.map(i => S.C[i]).filter(c => c.e < 40 && nota(c) > 7); if (bo.length) { const c = pick(bo), F = [...new Set(fronteres(l).map(i => S.t[i].o))].filter(x => S.L[x]); if (F.length) { const x = pick(F), pr = Math.round(valor(c) * (.9 + rnd() * .6)); carta(`Oferta per ${c.n}`, `${Maj(casa(x))} et paga ${fmt(pr)} ${mon()} per endur-se'l.`, { ev: 'oferta', a: [c.id, x, pr], o: ['Vendre\'l', 'Dir que no'] }); } } }
  historia(); if (rnd() < .2) atzar();
  if (S.obj && objVal() >= S.obj.v) { const g = Math.round((90 + T.length * 12) * infl()); L.g += g; conf(14); S.rep += 2; carta('Objectiu complert', `${S.obj.x}. El consell n'està content i t'entrega ${fmt(g)} ${mon()}.`, { b: 1 }); nouObjectiu(); carta('Nou encàrrec del consell', `${S.obj.x}. Tens cinc anys.`); }
  else if (S.obj && st >= S.obj.f) { conf(-14); carta('Objectiu fallit', `${S.obj.x}. S'ha acabat el termini i el consell murmura.`, { b: 2 }); nouObjectiu(); carta('Nou encàrrec del consell', `${S.obj.x}. Tens cinc anys.`); }
  conf((T.reduce((a, i) => a + S.t[i].u, 0) / T.length > 45 ? -.8 : .25) + (S.conf < 50 ? .3 : -.1));
  if (S.q === 0 && L.a > 45 && rnd() < (L.a - 43) * .011) successio();
}
function successio() { const L = S.L[S.me], ks = Object.keys(TRETS), a = pick(ks); let b = pick(ks); if (b === a) b = ks[(ks.indexOf(a) + 1) % 5]; const p = persona(), q = persona(), cg = L.n.split(' ').slice(1).join(' '), ea = ri(18, 30), eb = ri(18, 30); cronica(`Mor ${L.n} als ${L.a} anys.`, 1); carta(`Ha mort ${L.n}`, `Tenia ${L.a} anys. Tries qui mana ara?\n\n${p.n}, ${ea} anys: ${TRETS[a][0].toLowerCase()} (${TRETS[a][1]}).\n${q.n}, ${eb} anys: ${TRETS[b][0].toLowerCase()} (${TRETS[b][1]}).`, { ev: 'hereu', a: [p.n + ' ' + cg, ea, a, q.n + ' ' + cg, eb, b], o: [p.n, q.n], cal: 1 }); }

/* ---------- successos: [condició, títol, text, opcions[[etiqueta, efecte]]] ---------- */
const di = v => { S.L[S.me].g += v * infl() * (1 + termes(S.me).length * .15); }, mal = d => termes(S.me).forEach(i => S.t[i].u = cl(S.t[i].u + d, 0, 100)), gent = f => termes(S.me).forEach(i => S.t[i].p = Math.max(35, S.t[i].p * f)), hom = f => S.L[S.me].m = Math.round(S.L[S.me].m * f), anim = d => S.L[S.me].c.forEach(i => S.C[i].mo = cl(S.C[i].mo + d, 0, 100));
const mP = (v) => fmt(v * infl() * (1 + termes(S.me).length * .15)) + ' ' + mon();
const ATZ = {
  bandolers: [y => y < 1850, 'Bandolers als camins', () => 'Una colla assalta els traginers i el mercat es queda buit.', [[() => `Pagar una partida (${mP(40)})`, () => { di(-40); mal(-3); conf(2); }], [() => 'Enviar-hi els capitans', () => { S.L[S.me].c.slice(0, 3).forEach(i => { S.C[i].fit -= 25; puja(S.C[i]); }); hom(.97); }], [() => 'Que s\'espavilin', () => { mal(6); conf(-3); }]]],
  sequera: [() => 1, 'No plou', () => 'Fa mesos que no cau ni una gota. Els pous baixen i el blat es corseca.', [[() => `Comprar gra (${mP(60)})`, () => { di(-60); conf(4); }], [() => 'Racionar', () => { mal(6); gent(.985); }], [() => 'Treure la Mare de Déu en processó', () => { if (rnd() < .4) { mal(-6); conf(4); carta('Ha plogut!', 'L\'endemà de la processó va caure un bon ruixat. Tothom hi vol veure un miracle.'); } else { mal(5); gent(.98); } }]]],
  fira: [() => 1, 'Una gran fira', () => 'Uns mercaders volen muntar una fira a la teva vila. Demanen que els avancis les parades.', [[() => `Avançar els diners (${mP(35)})`, () => { if (rnd() < .75) { di(85); mal(-3); carta('La fira ha anat rodona', 'Has recuperat els diners i n\'han sobrat.'); } else { di(-35); carta('La fira s\'ha aigualit', 'Tres dies de pluja. S\'han perdut els diners.'); } }], [() => 'No, gràcies', () => { }]]],
  pesta: [y => y > 1230, 'Febres a la vila', () => 'Hi ha malalts a cada carrer. El metge demana tancar les portes.', [[() => 'Tancar les portes', () => { di(-35); gent(.985); mal(3); }], [() => 'Deixar-ho córrer', () => { gent(.95 + .003 * S.t[S.L[S.me].s].b[7]); mal(5); }], [() => `Pagar metges (${mP(70)})`, () => { di(-70); gent(.993); conf(4); }]]],
  duel: [() => S.L[S.me].c.length > 1, 'Baralla entre capitans', () => `${S.C[S.L[S.me].c[0]].n} i ${S.C[S.L[S.me].c[1]].n} han arribat a les mans al sopar.`, [[() => 'Castigar-los tots dos', () => { S.L[S.me].c.slice(0, 2).forEach(i => S.C[i].mo -= 15); conf(2); }], [() => 'Que ho arreglin amb espases de fusta', () => { S.L[S.me].c.slice(0, 2).forEach(i => { puja(S.C[i]); S.C[i].fit -= 20; }); }], [() => `Convidar tothom a vi (${mP(12)})`, () => { di(-12); anim(8); }]]],
  prestec: [() => 1, 'Un banquer et ve a veure', () => 'T\'ofereix diners avui a canvi de contentar els seus amics demà.', [[() => `Acceptar (+${mP(110)})`, () => { di(110); conf(-6); mal(4); }], [() => 'No deure res a ningú', () => { conf(2); }]]],
  joglar: [y => y < 1700, 'Un joglar canta les teves gestes', () => 'La cançó és bona. El joglar, en canvi, vol cobrar.', [[() => `Pagar-lo bé (${mP(15)})`, () => { di(-15); S.rep += 2; anim(5); conf(3); }], [() => 'Fer-lo fora', () => { S.rep = Math.max(0, S.rep - 1); }]]],
  desertors: [() => 1, 'Gent d\'armes sense feina', () => 'Un grup de soldats d\'una altra guerra busca paga.', [[() => `Llogar-los (${mP(45)})`, () => { di(-45); S.L[S.me].m += Math.max(8, Math.round(capHomes(S.me) * .18)); }], [() => 'Que passin de llarg', () => { if (rnd() < .3) { mal(4); carta('Corrals buits', 'Els soldats han passat de llarg, però s\'han endut les gallines.'); } }]]],
  impost: [() => 1, 'El consell demana menys impostos', () => 'Diuen que la gent ja no pot més.', [[() => `Perdonar un trimestre (${mP(50)})`, () => { di(-50); mal(-10); conf(6); }], [() => 'Ni parlar-ne', () => { mal(4); conf(-5); }]]],
  relliquia: [y => y < 1750, 'Una relíquia dubtosa', () => 'Un frare ven un dit de sant Jordi. N\'hi ha qui n\'ha comptat dotze, aquest any.', [[() => `Comprar-lo (${mP(30)})`, () => { di(-30); mal(-7); if (rnd() < .25) { conf(-5); carta('Era un os de pollastre', 'El vicari ho ha dit a missa. Quin ridícul.'); } else conf(3); }], [() => 'Acomiadar el frare', () => { }]]],
  incendi: [() => 1, 'Foc al barri baix', () => 'Una espurna, vent de ponent i mig carrer cremat.', [[() => `Refer les cases (${mP(55)})`, () => { di(-55); mal(-5); conf(5); }], [() => 'Cadascú que es refaci la seva', () => { gent(.975); mal(7); }]]],
  castell: [y => y > 1800, 'Colla castellera', () => 'Els joves volen carregar un quatre de vuit per la festa major i no tenen ni camises.', [[() => `Pagar camises i faixes (${mP(20)})`, () => { di(-20); mal(-8); conf(4); anim(4); }], [() => 'Massa perillós', () => { mal(3); }]]],
  rotonda: [y => y > 1985, 'Una rotonda més', () => 'L\'enginyer en proposa una altra. Seria la setena.', [[() => `Fer-la, amb escultura (${mP(40)})`, () => { di(-40); const t = S.t[S.L[S.me].s]; if (t.b[8] < maxNiv()) t.b[8]++; conf(-2); }], [() => 'Prou rotondes', () => { conf(3); }]]],
  crescuda: [() => 1, 'Riuada', () => 'El riu ha sortit de mare i s\'ha endut el pont i dos molins.', [[() => `Reconstruir (${mP(65)})`, () => { di(-65); conf(4); }], [() => 'Fer-hi una passera i avall', () => { const t = S.t[S.L[S.me].s]; if (t.b[2]) t.b[2]--; mal(3); }]]],
  heretat: [() => rnd() < .5, 'Una herència inesperada', () => 'Una vídua sense fills deixa les terres a la vila.', [[() => 'Vendre-les', () => { di(75); }], [() => 'Repartir-les', () => { mal(-9); conf(6); gent(1.02); }]]]
};
const HIST = {
  1229: ['La conquesta de Mallorca', 'El rei Jaume arma una flota a Salou. Demana homes i promet botí i terres.', [['Enviar-hi una quarta part dels homes', () => { hom(.75); S.rep += 4; if (rnd() < .75) { di(190); anim(12); conf(8); carta('Tornen de Mallorca', 'La ciutat va caure l\'últim dia de l\'any. Els teus han tornat carregats.'); } else carta('Males noves de Mallorca', 'El port és teu, però pocs han tornat.'); }], ['Quedar-se a casa', () => conf(-2)]]],
  1238: ['València es rendeix', 'La host del rei ha entrat a València. Molts joves volen anar-hi a poblar.', [['Deixar-los marxar', () => { gent(.97); di(70); }], ['Barrar-los el pas', () => mal(8)]]],
  1283: ['«Una vegada l\'any»', 'Les Corts de Barcelona aconsegueixen que el rei les hagi de convocar cada any i que no faci lleis sense elles.', [['Enviar-hi síndics', () => { di(-20); conf(8); S.rep += 2; }], ['No cal', () => { }]]],
  1333: ['«Lo mal any primer»', 'La collita ha fallat a tot arreu. És l\'any de la fam.', [['Buidar els graners', () => { di(-90); gent(.98); conf(7); }], ['Vendre el gra car', () => { di(110); gent(.93); mal(18); conf(-10); }]]],
  1348: ['La Pesta Negra', 'Ha entrat pel port i en poques setmanes és arreu. Ningú sap com aturar-la.', [['Tancar-se i resar', () => { gent(.72 + .01 * S.t[S.L[S.me].s].b[7]); mal(6); }], ['Pagar enterradors i metges', () => { di(-120); gent(.78 + .012 * S.t[S.L[S.me].s].b[7]); conf(5); }]], () => S.t.forEach(t => { if (t.o !== S.me) t.p *= .74; })],
  1359: ['Neix la Generalitat', 'Les Corts de Cervera nomenen diputats fixos. Berenguer de Cruïlles, bisbe de Girona, en serà el primer president.', [['Pagar la part que et toca', () => { di(-45); S.rep += 3; conf(4); }], ['Fer el distret', () => S.rep = Math.max(0, S.rep - 2)]]],
  1412: ['El Compromís de Casp', 'Nou homes savis han triat Ferran d\'Antequera com a nou rei.', [['Jurar-li fidelitat', () => { di(50); }], ['Murmurar en veu baixa', () => { mal(-4); conf(2); }]]],
  1428: ['La terra tremola', 'El dia de la Candelera un gran terratrèmol sacseja el Pirineu. Camprodon i Puigcerdà queden malmesos.', [['Enviar-hi ajuda', () => { di(-60); S.rep += 4; conf(5); }], ['Apuntalar casa teva', () => di(-25)]], () => S.t.forEach((t, i) => { if (MUN[i][5] > 600 && MUN[i][3] < 1100) { t.p *= .9; t.b[3] = Math.max(0, t.b[3] - 2); } })],
  1462: ['Guerra civil', 'La Generalitat i el rei Joan II han pres les armes. Els remences també.', [['Fer costat als remences', () => { mal(-15); conf(-4); }], ['Fer costat als senyors', () => { mal(14); di(110); }], ['Tancar portes', () => { di(-40); }]], () => S.t.forEach(t => t.u = cl(t.u + 20, 0, 100))],
  1486: ['Sentència de Guadalupe', 'S\'han acabat els mals usos. Els remences es poden redimir pagant.', [['Aplicar-la de seguida', () => { mal(-18); di(-40); conf(4); }], ['Fer-se el sord', () => { di(60); mal(12); }]]],
  1640: ['El Corpus de Sang', 'Els segadors han entrat a Barcelona i el virrei és mort. El país s\'aixeca.', [['Afegir-s\'hi', () => { S.L[S.me].m = Math.round(S.L[S.me].m * 1.35); di(-70); mal(-10); }], ['Mirar-s\'ho de lluny', () => { mal(9); }]], () => S.t.forEach(t => t.u = cl(t.u + 15, 0, 100))],
  1714: ['L\'Onze de Setembre', 'Barcelona ha caigut després de catorze mesos de setge. Les institucions seran abolides.', [['Amagar els papers de l\'arxiu', () => { conf(9); mal(4); S.rep += 2; }], ['Acatar i sobreviure', () => { di(70); conf(-6); }]], () => S.t.forEach(t => { t.b[3] = Math.max(0, t.b[3] - 1); t.u = cl(t.u + 12, 0, 100); })],
  1808: ['El timbal del Bruc', 'Els francesos han reculat al Bruc. Diuen que un timbaler els va espantar amb l\'eco de Montserrat.', [['Cridar el sometent', () => { S.L[S.me].m = Math.round(S.L[S.me].m * 1.3); anim(12); di(-50); }], ['Esperar', () => mal(4)]]],
  1833: ['El Vapor Bonaplata', 'A Barcelona, una fàbrica ja mou els telers amb vapor. Els obrers s\'ho miren amb por.', [['Portar una màquina de vapor', () => { di(-90); const t = S.t[S.L[S.me].s]; t.b[2] = Math.min(maxNiv(), t.b[2] + 2); mal(5); }], ['Seguir amb la mà', () => mal(-4)]]],
  1848: ['El primer tren', 'De Barcelona a Mataró en poc més de mitja hora. Tothom en vol una estació.', [['Pagar l\'estació', () => { di(-90); const t = S.t[S.L[S.me].s]; t.b[8] = Math.min(maxNiv(), t.b[8] + 2); conf(6); }], ['El burro ja fa el fet', () => conf(-3)]]],
  1879: ['La fil·loxera', 'Un insecte ha passat els Pirineus i mata les vinyes de soca-rel.', [['Replantar amb peu americà', () => { di(-90); conf(6); }], ['Arrencar i emigrar', () => { gent(.94); mal(8); }]]],
  1888: ['Exposició Universal', 'Barcelona s\'ensenya al món.', [['Muntar-hi un estand', () => { di(-50); S.rep += 4; conf(4); }], ['Anar-hi a mirar', () => mal(-3)]]],
  1914: ['La Mancomunitat', 'Les quatre diputacions s\'uneixen. Enric Prat de la Riba la presideix. Volen un telèfon i una biblioteca a cada poble.', [['Demanar-ho tot', () => { const t = S.t[S.L[S.me].s];[6, 7, 8].forEach(k => t.b[k] = Math.min(maxNiv(), t.b[k] + 1)); conf(5); }]]],
  1936: ['Comença la guerra', 'Un cop d\'estat ha encès una guerra civil. Hi haurà fam, exili i silenci durant molts anys.', [['Obrir refugis i acollir gent', () => { di(-110); conf(8); gent(.96); }], ['Protegir el rebost', () => { gent(.94); mal(10); }]], () => S.t.forEach(t => { if (t.o !== S.me) t.p *= .94; t.u = cl(t.u + 22, 0, 100); })],
  1977: ['«Ja soc aquí»', 'Josep Tarradellas torna de l\'exili i surt al balcó de la Generalitat.', [['Anar-hi amb autocar', () => { di(-25); mal(-14); conf(8); }], ['Mirar-ho per la tele', () => mal(-6)]]],
  1992: ['Barcelona 92', 'Jocs Olímpics. El món mira cap aquí i la teva vila pot ser subseu.', [['Fer-hi un pavelló', () => { di(-120); S.rep += 6; conf(9); mal(-8); }], ['Llogar pisos', () => di(120)]]],
  2020: ['Confinats', 'Un virus nou atura el món. Tothom a casa, i aplaudiments a les vuit.', [['Reforçar els CAP', () => { di(-120); gent(.996); conf(8); }], ['Obrir els bars', () => { gent(.985); mal(-3); conf(-4); }]]]
};
function historia() { if (S.q !== 1) return; const h = HIST[S.y]; if (!h) return; if (h[3]) h[3](); carta(h[0], h[1], { ev: 'h' + S.y, o: h[2].map(o => o[0]), b: 3, cal: 1 }); cronica(h[0] + '.', 1); }
function atzar() { const k = Object.keys(ATZ).filter(k => k !== S.ult && ATZ[k][0](S.y)); const id = pick(k), e = ATZ[id]; S.ult = id; carta(e[1], e[2](), { ev: 'a' + id, o: e[3].map(o => o[0]()) }); }
function respon(m, k) {
  if (m.done != null || !m.ev) return; m.done = k; const n = S.in[0] && S.in[0].id;
  if (m.ev === 'oferta') { const [c, l, p] = m.a; if (k === 0 && S.C[c] && S.C[c].l === S.me && S.L[l]) { S.L[S.me].g += p; posaCap(S.C[c], l); } else if (k === 1 && S.C[c]) S.C[c].mo = cl(S.C[c].mo + (rnd() < .5 ? 6 : -6), 0, 100); }
  else if (m.ev === 'hereu') { const L = S.L[S.me], a = m.a; L.n = a[k * 3]; L.a = a[k * 3 + 1]; L.tr = a[k * 3 + 2]; mal(5); conf(-4); cronica(`${L.n} hereta el domini.`, 1); }
  else if (m.ev[0] === 'h') HIST[+m.ev.slice(1)][2][k][1](); else if (m.ev[0] === 'a') ATZ[m.ev.slice(1)][3][k][1]();
  return S.in[0].id !== n;
}
const pendents = () => S.in.filter(m => m.cal && m.done == null);

/* ---------- mercat ---------- */
function preuFitxa(c) { return c.l === -1 ? Math.round(c.w * 2) : Math.round(valor(c) * (S.C[c.id].v ? .85 : 1.45)); }
function fitxa(id) { const c = S.C[id], L = S.L[S.me], p = preuFitxa(c); if (L.c.length >= 24) return [0, 'Ja tens 24 capitans, no n\'hi cap cap més.']; if (L.g < p) return [0, 'No tens prou diners.']; if (nota(c) > 9 + S.rep / 12 + S.t[L.s].b[6] * .5 && nota(c) > 10 + termes(S.me).length / 12) return [0, `${c.n} no vol venir a una casa tan petita. Guanya fama primer.`]; if (c.l !== -1) { if (S.L[c.l].c.length <= 2) return [0, 'El seu senyor no se\'l vol vendre: es quedaria sense ningú.']; S.L[c.l].g += p; } L.g -= p; c.w = Math.round(sou(c) * 1.1); posaCap(c, S.me); const s = S.tac.s.indexOf(null); if (s >= 0) S.tac.s[s] = id; return [1, `${c.n} ja és dels teus.`]; }
function renova(id) { const c = S.C[id], L = S.L[S.me], w = Math.round(sou(c) * 1.12), p = w * 2; if (L.g < p) return false; L.g -= p; c.w = w; c.c = ara() + 20; c.mo = cl(c.mo + 10, 0, 100); return true; }
function acomiada(id) { treuCap(S.C[id]); }

/* ---------- fora del càrrec ---------- */
const destituit = () => S.me != null && (!S.L[S.me] || !termes(S.me).length ? 'perdut' : S.conf <= 4 ? 'fora' : null);
function deixa() { const l = S.me; if (S.L[l]) { const L = S.L[l]; const p = persona(); L.n = p.n + ' ' + L.n.split(' ').slice(1).join(' '); L.a = 30; } S.me = null; S.pend = []; S.obj = null; S.in = S.in.filter(m => !m.ev || m.done != null); }
function ofertes() { const a = Object.values(S.L).map(L => [L.s, R[L.id].length]).sort((x, y) => y[1] - x[1]); const k = cl(Math.floor(30 - S.rep / 2), 0, a.length - 8), o = []; for (let z = 0; z < 3; z++) o.push(a[cl(k + z * Math.floor(a.length / 5) + ri(0, 6), 0, a.length - 1)][0]); return [...new Set(o)]; }

function desa() { return JSON.stringify(S, (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : k === 'qt' || k === 'qv' ? undefined : v); }
function carrega(s) { S = typeof s === 'string' ? JSON.parse(s) : s; indexa(); if (!S.lg) refesRegistre(); return S; }
if (typeof module !== 'undefined') module.exports = { get S() { return S; }, get R() { return R; }, nouMon, agafa, seguent, batalla, pasB, acabaB, probab, ratio, fronteres, termes, desa, carrega, compte, construeix, cost, capHomes, forca, nom, respon, recluta, costRecluta, posicio, de, a_, POP0, destituit, dificultat, maxNiv, nota, qual, defensa, dipl, fitxa, renova, ATZ, HIST, inverteixAuto, maxFronts, ajut, milicia, objVal, infl, deixa, ofertes, autoSlots, valor, preuFitxa, fesFesta, casa, costCamp, infamia, auxili, engullits, canvis };
