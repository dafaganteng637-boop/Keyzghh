'use strict';
/* Liga Garuda Manager — vanilla JS, tanpa build step */

const $ = (s) => document.querySelector(s);
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (a) => a[rnd(0, a.length - 1)];
const SAVE_KEY = 'fm-pro-save-v2';

const FIRST = ['Adi', 'Bagas', 'Candra', 'Dimas', 'Eko', 'Fajar', 'Gilang', 'Hendra', 'Irfan', 'Joko', 'Kevin', 'Lutfi', 'Marc', 'Nico', 'Oka', 'Putu', 'Rizky', 'Satria', 'Taufik', 'Wahyu', 'Yoga', 'Zaki'];
const LAST = ['Pratama', 'Saputra', 'Wijaya', 'Kurniawan', 'Hidayat', 'Nugroho', 'Santoso', 'Ramadhan', 'Siregar', 'Lubis', 'Hutapea', 'Mahendra', 'Setiawan', 'Firmansyah', 'Anggara', 'Permana'];
let CLUBS = [];
const S = { league: null };
const POS = ['GK', 'DEF', 'MID', 'FWD'];
const FORM = { '4-4-2': [1, 4, 4, 2], '4-3-3': [1, 4, 3, 3], '3-5-2': [1, 3, 5, 2] };
const TAC = {
  attack: { label: 'Menyerang', a: 1.15, d: 0.9 },
  balance: { label: 'Seimbang', a: 1, d: 1 },
  defend: { label: 'Bertahan', a: 0.88, d: 1.12 },
};
const MIN_POS = { GK: 2, DEF: 5, MID: 5, FWD: 3 };
let ROUNDS = 14;

let G = null;
let busy = false;

/* ---------- Data ---------- */
const mkPlayer = (pos, base) => ({
  id: Math.random().toString(36).slice(2, 9),
  name: pick(FIRST) + ' ' + pick(LAST),
  pos,
  r: Math.max(45, Math.min(90, base + rnd(-6, 6))),
  age: rnd(18, 34),
  trained: -1,
});

function mkSquad(base, stars = [], signs = []) {
  const need = { GK: 3, DEF: 7, MID: 7, FWD: 5 };
  const sq = POS.flatMap((p) => Array.from({ length: need[p] }, () => mkPlayer(p, base)));
  const free = (pos) => sq.map((p, i) => i).filter((i) => !sq[i].star && !sq[i].fresh && (!pos || sq[i].pos === pos));
  stars.forEach((st) => {
    const [name, pos, r] = st.split(':');
    const i = free(pos).sort((a, b) => sq[a].r - sq[b].r)[0];
    sq[i] = { ...sq[i], name, r: +r, age: rnd(23, 32), star: true };
  });
  signs.forEach((sg) => {
    const [name, pos] = sg.split(':');
    const f = free(pos);
    if (f.length) { const i = pos ? f[0] : pick(f); sq[i] = { ...sq[i], name, fresh: true }; }
  });
  return sq;
}

function mkFixtures(n) {
  const ids = [...Array(n).keys()];
  const rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const m = [];
    for (let i = 0; i < n / 2; i++) {
      const a = ids[i], b = ids[n - 1 - i];
      m.push(r % 2 ? [b, a] : [a, b]);
    }
    rounds.push(m);
    ids.splice(1, 0, ids.pop());
  }
  return [...rounds, ...rounds.map((r) => r.map(([a, b]) => [b, a]))];
}

const blankStats = () => ({ P: 0, W: 0, D: 0, L: 0, GF: 0, GA: 0, Pts: 0 });

function newGame(league, me) {
  CLUBS = LEAGUES[league].clubs;
  ROUNDS = (CLUBS.length - 1) * 2;
  G = {
    league, me,
    season: 1,
    week: 0,
    tab: 'match',
    form: '4-4-2',
    tac: 'balance',
    teams: CLUBS.map(([name, short, rt, color, stars, signs], id) => ({
      id, name, short, color, budget: 100 + (rt - 70) * 3,
      players: mkSquad(rt - 6, stars, signs),
      ...blankStats(),
    })),
    fixtures: mkFixtures(CLUBS.length),
    results: [],
    market: [],
    live: null,
  };
  applyTransfers();
  G.xi = autoXI(G.teams[me], G.form);
  refreshMarket();
  save();
}

const price = (p) => Math.max(3, Math.round((p.r - 50) ** 2 / 6));
const trainCost = (p) => Math.ceil(p.r / 20);

function refreshMarket() {
  G.market = Array.from({ length: 6 }, () => mkPlayer(pick(POS), rnd(60, 78)));
}

/* ---------- Simulasi ---------- */
const me = () => G.teams[G.me];
const teamForm = (t) => (t.id === G.me ? G.form : '4-4-2');
const teamTac = (t) => (t.id === G.me ? G.tac : 'balance');

const slotPos = (f) => POS.flatMap((p, i) => Array(FORM[f][i]).fill(p));

function autoXI(t, f) {
  return POS.flatMap((p, i) => t.players.filter((x) => x.pos === p && !x.inj).sort((a, b) => b.r - a.r).slice(0, FORM[f][i])).map((p) => p.id);
}

function lineup(t, f) {
  const manual = t.id === G.me && G.xi && G.xi.length === 11 && G.xi.every((id) => t.players.some((p) => p.id === id && !p.inj));
  const sp = slotPos(f);
  return (manual ? G.xi : autoXI(t, f)).map((id, i) => {
    const p = t.players.find((x) => x.id === id);
    return { ...p, pos: sp[i], r: p.r - (p.pos !== sp[i] ? 8 : 0) };
  });
}

function applyTransfers() {
  (typeof TRANSFERS === 'undefined' ? [] : TRANSFERS).forEach(([name, club]) => {
    const to = G.teams.find((t) => t.name === club);
    G.teams.forEach((t) => {
      const p = t.players.find((x) => x.name === name);
      if (p && to && to !== t) { t.players = t.players.filter((x) => x !== p); to.players.push(p); }
    });
  });
}

function strength(t) {
  const L = lineup(t, teamForm(t));
  const avg = (pos) => {
    const x = L.filter((y) => y.pos === pos);
    return x.length ? x.reduce((s, y) => s + y.r, 0) / x.length : 40;
  };
  const tc = TAC[teamTac(t)];
  return {
    L,
    att: (avg('FWD') * 0.5 + avg('MID') * 0.5) * tc.a,
    def: (avg('DEF') * 0.6 + avg('GK') * 0.4) * tc.d,
  };
}

function scorer(L) {
  const w = { FWD: 6, MID: 2.5, DEF: 0.7, GK: 0 };
  const pool = L.map((p) => [p, w[p.pos] * p.r]);
  let t = Math.random() * pool.reduce((s, x) => s + x[1], 0);
  for (const [p, v] of pool) if ((t -= v) <= 0) return p;
  return L[L.length - 1];
}

function simulate(h, a) {
  const H = strength(h), A = strength(a);
  H.att *= 1.04; // keunggulan kandang
  const ev = [];
  let gh = 0, ga = 0;
  for (let m = 1; m <= 90; m++) {
    [[H, A, 0], [A, H, 1]].forEach(([x, y, s]) => {
      if (Math.random() < 0.045 * Math.pow(x.att / y.def, 2.2)) {
        if (Math.random() < 0.32) {
          ev.push({ m, s, k: 'goal', who: scorer(x.L).name });
          s ? ga++ : gh++;
        } else if (Math.random() < 0.5) ev.push({ m, s, k: 'shot' });
      }
    });
  }
  return { gh, ga, ev, pa: H.att / (H.att + A.att) };
}

function apply(h, a, gh, ga) {
  const H = G.teams[h], A = G.teams[a];
  H.P++; A.P++;
  H.GF += gh; H.GA += ga; A.GF += ga; A.GA += gh;
  if (gh > ga) { H.W++; A.L++; H.Pts += 3; }
  else if (gh < ga) { A.W++; H.L++; A.Pts += 3; }
  else { H.D++; A.D++; H.Pts++; A.Pts++; }
}

function playWeek() {
  if (busy || G.week >= ROUNDS) return;
  busy = true;
  const round = G.fixtures[G.week];
  const out = round.map(([h, a]) => ({ h, a, ...simulate(G.teams[h], G.teams[a]) }));
  const mine = out.find((r) => r.h === G.me || r.a === G.me);
  out.forEach((r) => apply(r.h, r.a, r.gh, r.ga));

  const my = mine.h === G.me ? [mine.gh, mine.ga] : [mine.ga, mine.gh];
  me().budget += my[0] > my[1] ? 8 : my[0] === my[1] ? 4 : 2;
  G.teams.forEach((t) => t.players.forEach((p) => { if (p.inj) p.inj--; }));
  G.news = '';
  if (Math.random() < 0.2) {
    const real = me().players.find((x) => x.id === pick(lineup(me(), G.form)).id);
    real.inj = rnd(1, 4);
    G.news = `🩹 ${real.name} cedera (${real.inj} pekan)`;
    G.xi = autoXI(me(), G.form);
  }
  G.results.push({ week: G.week + 1, list: out.map(({ h, a, gh, ga }) => ({ h, a, gh, ga })) });
  G.week++;
  refreshMarket();
  save();
  replay(mine);
}

function replay(r) {
  G.tab = 'match';
  render();
  const T = [G.teams[r.h], G.teams[r.a]];
  const cr = (t, c = '') => `<i class="crest sm ${c}" style="--c:${t.color}">${t.short}</i>`;
  $('#live').innerHTML = `
    <div class="sb"><span>${cr(T[0])}${T[0].name}</span><b id="sc">0 – 0</b><span>${T[1].name}${cr(T[1])}</span></div>
    <div class="clock" id="clk">0'</div>
    <div class="stats" id="st"></div>
    <canvas id="pitch" width="720" height="440"></canvas>
    <ul class="feed" id="feed"></ul>`;
  const pitch = Pitch.start($('#pitch'), T.map((t) => t.color), T.map(teamForm));
  let m = 0, gh = 0, ga = 0, poss = 0;
  const pc = [0, 0], sh = [0, 0];
  const feed = [];
  const timer = setInterval(() => {
    m++;
    if (m % 3 === 1) poss = Math.random() < r.pa ? 0 : 1;
    pc[poss]++;
    pitch.move(poss);
    r.ev.filter((e) => e.m === m).forEach((e) => {
      pitch.shoot(e.s, e.k === 'goal');
      sh[e.s]++;
      if (e.k === 'goal') {
        e.s ? ga++ : gh++;
        feed.push({ k: 'goal', t: `${m}' GOL! ${e.who} (${T[e.s].name})` });
      } else feed.push({ k: 'shot', t: `${m}' Tembakan ${T[e.s].name} melebar` });
    });
    const pp = Math.round((pc[0] / m) * 100);
    $('#st').textContent = `Penguasaan bola ${pp}% – ${100 - pp}%  ·  Tembakan ${sh[0]} – ${sh[1]}`;
    $('#sc').textContent = `${gh} – ${ga}`;
    $('#clk').textContent = m >= 90 ? 'Peluit akhir' : m + "'";
    $('#feed').innerHTML = feed.slice(-4).reverse().map((f) => `<li class="${f.k}">${f.t}</li>`).join('');
    if (m >= 90) {
      clearInterval(timer);
      pitch.stop();
      busy = false;
      setTimeout(render, 2200);
    }
  }, 110);
}

/* ---------- Aksi ---------- */
function newSeason() {
  const champ = standings()[0].id === G.me;
  G.season++;
  G.week = 0;
  G.results = [];
  G.fixtures = mkFixtures(CLUBS.length);
  G.teams.forEach((t) => {
    Object.assign(t, blankStats());
    t.players.forEach((p) => {
      p.age++;
      p.r = Math.max(45, Math.min(92, p.r + (p.age > 30 ? -rnd(0, 2) : p.age < 24 ? rnd(0, 2) : rnd(-1, 1))));
      p.trained = -1;
    });
  });
  me().budget += champ ? 60 : 30;
  refreshMarket();
  save();
  render();
}

function pickSlot(kind, id) {
  const a = S.sel, b = { kind, id };
  if (!a || (a.kind === b.kind && a.kind === 'bench') || (a.kind === b.kind && a.id === b.id)) {
    S.sel = a && a.kind === kind && a.id === id ? null : b;
    return render();
  }
  const xi = G.xi;
  if (a.kind === 'slot' && b.kind === 'slot') [xi[+a.id], xi[+b.id]] = [xi[+b.id], xi[+a.id]];
  else if (a.kind === 'slot') xi[+a.id] = b.id;
  else xi[+b.id] = a.id;
  S.sel = null;
  save(); render();
}

function train(id) {
  const p = me().players.find((x) => x.id === id);
  const c = trainCost(p);
  if (!p || p.trained === G.week || me().budget < c || p.r >= 92) return;
  me().budget -= c;
  p.r++;
  p.trained = G.week;
  save(); render();
}

function sell(id) {
  const t = me();
  const p = t.players.find((x) => x.id === id);
  if (!p || t.players.filter((x) => x.pos === p.pos).length <= MIN_POS[p.pos]) return;
  t.budget += Math.round(price(p) * 0.7);
  t.players = t.players.filter((x) => x.id !== id);
  if (G.xi.includes(id)) G.xi = autoXI(t, G.form);
  save(); render();
}

function buy(id) {
  const t = me();
  const p = G.market.find((x) => x.id === id);
  if (!p || t.budget < price(p) || t.players.length >= 24) return;
  t.budget -= price(p);
  t.players.push(p);
  G.market = G.market.filter((x) => x.id !== id);
  save(); render();
}

/* ---------- Simpan ---------- */
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) { /* mode privat */ }
}
function load() {
  try { G = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { G = null; }
}

/* ---------- Tampilan ---------- */
const standings = () =>
  [...G.teams].sort((a, b) => b.Pts - a.Pts || (b.GF - b.GA) - (a.GF - a.GA) || b.GF - a.GF);

const ovr = (t) => { const s = strength(t); return Math.round((s.att + s.def) / 2); };

function viewMatch() {
  if (G.week >= ROUNDS) {
    const top = standings()[0];
    return `<section class="panel">
      <h2>Musim ${G.season} selesai</h2>
      <p class="big">${top.id === G.me ? 'Kamu juara liga! Bonus 60 jt masuk musim depan.' : 'Juara musim ini: ' + top.name + '. Bonus 30 jt masuk musim depan.'}</p>
      <button class="primary" data-act="season">Mulai musim ${G.season + 1}</button></section>`;
  }
  const [h, a] = G.fixtures[G.week].find((f) => f.includes(G.me));
  const last = G.results[G.results.length - 1];
  return `
    <section class="panel">
      <h2>Pekan ${G.week + 1} dari ${ROUNDS}</h2>
      <p class="fixture"><b>${G.teams[h].name}</b> vs <b>${G.teams[a].name}</b></p>
      ${G.news ? `<p class="news">${G.news}</p>` : ''}
      <div class="row">
        <label>Formasi
          <select data-sel="form">${Object.keys(FORM).map((f) => `<option ${f === G.form ? 'selected' : ''}>${f}</option>`).join('')}</select></label>
        <label>Taktik
          <select data-sel="tac">${Object.entries(TAC).map(([k, v]) => `<option value="${k}" ${k === G.tac ? 'selected' : ''}>${v.label}</option>`).join('')}</select></label>
      </div>
      <button class="primary" data-act="play" ${busy ? 'disabled' : ''}>Mainkan pekan ${G.week + 1}</button>
    </section>
    <section class="panel"><div id="live" class="live">${last ? '' : '<p class="muted">Pertandingan akan tampil langsung di sini.</p>'}</div></section>
    ${last ? `<section class="panel"><h2>Hasil pekan ${last.week}</h2>
      <ul class="results">${last.list.map((r) => `<li class="${r.h === G.me || r.a === G.me ? 'mine' : ''}"><span>${G.teams[r.h].name}</span><b>${r.gh} – ${r.ga}</b><span>${G.teams[r.a].name}</span></li>`).join('')}</ul></section>` : ''}`;
}

function viewLineup() {
  const t = me(), L = lineup(t, G.form), ids = new Set(L.map((p) => p.id));
  const sel = S.sel, short = (p) => p.name.split(' ').slice(-1)[0];
  let k = 0;
  const slots = FORM[G.form].flatMap((cnt, li) => Array.from({ length: cnt }, (_, j) => [k++, li, j, cnt]));
  const bench = t.players.filter((p) => !ids.has(p.id)).sort((a, b) => POS.indexOf(a.pos) - POS.indexOf(b.pos) || b.r - a.r);
  return `<section class="panel"><h2>Susunan pemain</h2>
    <div class="row"><label>Formasi<select data-sel="form">${Object.keys(FORM).map((f) => `<option ${f === G.form ? 'selected' : ''}>${f}</option>`).join('')}</select></label>
      <button class="ghost" data-act="auto">Susun otomatis</button></div>
    <p class="muted">Ketuk satu pemain, lalu ketuk pemain lain atau cadangan untuk menukar. Salah posisi: rating -8.</p>
    <div class="lineup">${slots.map(([i, li, j, cnt]) => {
      const p = L[i], o = t.players.find((x) => x.id === p.id);
      return `<button class="slot ${sel && sel.kind === 'slot' && +sel.id === i ? 'sel' : ''} ${o.pos !== p.pos ? 'bad' : ''}" style="left:${((j + 1) / (cnt + 1)) * 100}%;top:${88 - li * 26}%" data-act="pick" data-kind="slot" data-id="${i}"><b>${p.r}</b><span>${short(p)}</span><em>${p.pos}</em></button>`;
    }).join('')}</div>
    <h2>Cadangan</h2>
    <div class="bench">${bench.map((p) => `<button class="chip ${sel && sel.kind === 'bench' && sel.id === p.id ? 'sel' : ''}" data-act="pick" data-kind="bench" data-id="${p.id}">${p.pos} ${p.r} ${short(p)}</button>`).join('')}</div></section>`;
}

function viewSquad() {
  const t = me();
  const xi = new Set(lineup(t, G.form).map((p) => p.id));
  return viewLineup() + `<section class="panel"><h2>Skuad · kas ${t.budget} jt</h2>
    <p class="muted">Latih: +1 rating, sekali per pemain tiap pekan. Jual: 70% harga pasar.</p>
    <div class="scroll"><table><thead><tr><th>Pemain</th><th>Pos</th><th>Rtg</th><th>Usia</th><th></th></tr></thead><tbody>
    ${POS.flatMap((pos) => t.players.filter((p) => p.pos === pos).sort((a, b) => b.r - a.r)).map((p) => `
      <tr class="${xi.has(p.id) ? 'xi' : ''}"><td>${p.star ? "★ " : p.fresh ? "🆕 " : ""}${p.name}${p.inj ? " 🩹" + p.inj : ""}</td><td>${p.pos}</td><td>${p.r}</td><td>${p.age}</td>
      <td class="acts"><button data-act="train" data-id="${p.id}" ${p.trained === G.week || t.budget < trainCost(p) ? 'disabled' : ''}>Latih ${trainCost(p)}jt</button>
      <button data-act="sell" data-id="${p.id}" ${t.players.filter((x) => x.pos === p.pos).length <= MIN_POS[p.pos] ? 'disabled' : ''}>Jual</button></td></tr>`).join('')}
    </tbody></table></div><p class="muted">Baris bertanda hijau = starter di formasi ${G.form}.</p></section>`;
}

function viewTable() {
  return `<section class="panel"><h2>Klasemen musim ${G.season}</h2>
    <div class="scroll"><table><thead><tr><th>#</th><th>Klub</th><th>Rtg</th><th>M</th><th>M/S/K</th><th>SG</th><th>Poin</th></tr></thead><tbody>
    ${standings().map((t, i) => `<tr class="${t.id === G.me ? 'xi' : ''}"><td>${i + 1}</td><td>${t.name}</td><td>${ovr(t)}</td><td>${t.P}</td><td>${t.W}/${t.D}/${t.L}</td><td>${t.GF - t.GA}</td><td><b>${t.Pts}</b></td></tr>`).join('')}
    </tbody></table></div></section>`;
}

function viewMarket() {
  const t = me();
  return `<section class="panel"><h2>Bursa transfer · kas ${t.budget} jt</h2>
    <p class="muted">Pilihan pemain berganti setiap pekan. Skuad maksimal 24 pemain (sekarang ${t.players.length}).</p>
    <div class="scroll"><table><thead><tr><th>Pemain</th><th>Pos</th><th>Rtg</th><th>Usia</th><th></th></tr></thead><tbody>
    ${G.market.map((p) => `<tr><td>${p.name}</td><td>${p.pos}</td><td>${p.r}</td><td>${p.age}</td>
      <td class="acts"><button data-act="buy" data-id="${p.id}" ${t.budget < price(p) || t.players.length >= 24 ? 'disabled' : ''}>Beli ${price(p)}jt</button></td></tr>`).join('')}
    </tbody></table></div></section>`;
}

function viewStart() {
  if (!S.league) {
    return `<main class="start"><h1>Football<br>Manager Pro</h1><p>Pilih liga yang ingin kamu kelola.</p>
      <div class="clubs">${Object.entries(LEAGUES).map(([k, l]) => `<button data-act="league" data-id="${k}"><span class="flag">${l.flag}</span>${l.name}<small>${l.clubs.length} klub</small></button>`).join('')}</div>
      <p class="muted note">Data klub dan bintang adalah perkiraan dan bisa diubah di data.js.</p></main>`;
  }
  const L = LEAGUES[S.league];
  return `<main class="start"><button class="ghost" data-act="league" data-id="">← Pilih liga</button>
    <h1>${L.name}</h1><p>Pilih klub yang akan kamu asuh selama ${(L.clubs.length - 1) * 2} pekan.</p>
    <div class="clubs">${L.clubs.map(([n, sh, rt, c], i) => `<button data-act="start" data-id="${i}"><i class="crest" style="--c:${c}">${sh}</i>${n}<small>Rating ${rt}</small></button>`).join('')}</div></main>`;
}

function render() {
  const app = $('#app');
  if (!G) { app.innerHTML = viewStart(); return; }
  const tabs = [['match', 'Laga'], ['squad', 'Skuad'], ['table', 'Klasemen'], ['market', 'Transfer']];
  const view = { match: viewMatch, squad: viewSquad, table: viewTable, market: viewMarket }[G.tab]();
  app.innerHTML = `
    <header><div class="hd"><i class="crest" style="--c:${me().color}">${me().short}</i><div><h1>${me().name}</h1><span class="muted">${LEAGUES[G.league].name} · Musim ${G.season} · Rtg ${ovr(me())} · Kas ${me().budget} jt</span></div></div>
      <button class="ghost" data-act="reset">Ganti liga</button></header>
    <nav>${tabs.map(([k, l]) => `<button class="${G.tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</nav>
    <main>${view}</main>`;
}

/* ---------- Event ---------- */
document.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-tab]');
  if (tab && !busy) { G.tab = tab.dataset.tab; render(); return; }
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const id = b.dataset.id;
  ({
    start: () => { newGame(S.league, +id); render(); },
    league: () => { S.league = id || null; render(); },
    play: playWeek,
    pick: () => pickSlot(b.dataset.kind, id),
    auto: () => { G.xi = autoXI(me(), G.form); S.sel = null; save(); render(); },
    season: newSeason,
    train: () => train(id),
    sell: () => sell(id),
    buy: () => buy(id),
    reset: () => { if (!busy && confirm('Hapus progres dan pilih klub baru?')) { G = null; S.league = null; localStorage.removeItem(SAVE_KEY); render(); } },
  })[b.dataset.act]?.();
});

document.addEventListener('change', (e) => {
  const s = e.target.dataset.sel;
  if (s) {
    G[s] = e.target.value;
    if (s === 'form') { G.xi = autoXI(me(), G.form); S.sel = null; }
    save(); render();
  }
});

load();
if (G) { CLUBS = LEAGUES[G.league].clubs; ROUNDS = (CLUBS.length - 1) * 2; }
render();
