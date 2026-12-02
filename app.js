/* Οικονομικά — οθόνες και χειρισμός */
(function () {
  'use strict';
  var C = window.Core;
  var KEY = 'oikonomika.v1';
  var SHORTCUT_NAME = 'Καταγραφή';
  var LOCK_AFTER_MS = 60 * 1000;

  // ---------- κατάσταση ----------
  function load() {
    try { return C.migrate(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return C.defaultState(); }
  }
  var state = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { toast('Προσοχή: δεν αποθηκεύτηκε. Κάνε backup.'); return false; }
  }
  var today0 = new Date();
  var ui = {
    tab: 'home', month: C.ym(C.ymd(today0)), period: 'month', weekDay: null, catFilter: null,
    importMsg: null, form: null, confirm: null, locked: false, hiddenAt: 0
  };

  // ---------- εικονίδια ----------
  var P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    out: '<circle cx="12" cy="12" r="9"/><path d="M9 15l6-6M10 9h5v5"/>',
    in: '<circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M14 15H9v-5"/>',
    stats: '<path d="M5 20V11M11 20V5M17 20v-7M3 20h18"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    settings: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    chevL: '<path d="M15 5l-7 7 7 7"/>', chevR: '<path d="M9 5l7 7-7 7"/>',
    arrowUR: '<path d="M7 17 17 7M8 7h9v9"/>', arrowDL: '<path d="M17 7 7 17M15 17H7V9"/>',
    download: '<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h.01"/>',
    safe: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="12" cy="12" r="3.5"/><path d="M12 8.5V10"/>',
    faceid: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9v1.5M15 9v1.5M12 9v4h-1M9.5 16a3.5 3.5 0 0 0 5 0"/>',
    cart: '<path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 21V3c-2 1.5-3 4-3 7h3"/>',
    coffee: '<path d="M4 8h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M12 3v2"/>',
    fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8l3 3v6a1.5 1.5 0 0 0 3 0V9l-3-3"/>',
    bus: '<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16M7 21v-4M17 21v-4M8 14h.01M16 14h.01"/>',
    bolt: '<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    shirt: '<path d="M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3c0 1.5-1.8 3-4 3S8 4.5 8 3z"/>',
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/>',
    health: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5"/>',
    house: '<path d="M3 10.5 12 3l9 7.5M5 9v12h14V9M10 21v-6h4v6"/>',
    repeat: '<path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4"/>',
    gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S10 3 7.5 4.5 9 8 12 8zM12 8s2-5 4.5-3.5S15 8 12 8z"/>',
    dots: '<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    refund: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>',
    transfer: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
    backup: '<path d="M7 18a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 9a4 4 0 0 1 0 8M12 12v9M9 15l3-3 3 3"/>',
    restore: '<path d="M12 3v12M6 9l6-6 6 6M5 21h14"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    book: '<path d="M4 4h6a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3M20 4v15h-7"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
    bank: '<path d="M3 10 12 4l9 6M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20h18"/>'
  };
  // Εικονίδιο λογαριασμού: δική σου φωτογραφία, αλλιώς μονόγραμμα για τράπεζες, αλλιώς γραμμικό εικονίδιο
  var MONO_COLORS = ['#5B8CFF', '#7FE0C8', '#F5B14C', '#E87BAA', '#A497FF', '#FF8A65'];
  function monogram(name) {
    var n = C.norm(name);
    if (n.indexOf('εθνικ') >= 0) return 'Ε';
    if (n.indexOf('eurobank') >= 0) return 'EB';
    if (n.indexOf('πειραι') >= 0) return 'Π';
    if (n.indexOf('alpha') >= 0) return 'A';
    var p = String(name).trim().split(/\s+/);
    return (p.length > 1 ? p[0].charAt(0) + p[1].charAt(0) : p[0].slice(0, 2)).toUpperCase();
  }
  function walletBadge(name, size) {
    size = size || 38;
    var idx = -1;
    state.wallets.forEach(function (x, i) { if (x.name === name) idx = i; });
    var w = state.wallets[idx], box = 'width:' + size + 'px;height:' + size + 'px';
    if (w && w.img) return '<img class="wbadge" src="' + esc(w.img) + '" alt="" style="' + box + '">';
    var kind = walletIcon(name);
    if (kind === 'bank') {
      var txt = monogram(name), col = (w && w.color) || MONO_COLORS[Math.max(idx, 0) % MONO_COLORS.length];
      return '<span class="wbadge mono" aria-hidden="true" style="' + box + ';background:' + col + ';font-size:' + Math.round(size * (txt.length > 1 ? 0.36 : 0.46)) + 'px">' + esc(txt) + '</span>';
    }
    return '<span class="wbadge" aria-hidden="true" style="' + box + '">' + ic(kind, Math.round(size * 0.47)) + '</span>';
  }
  function walletIcon(name) {
    var n = C.norm(name);
    if (n.indexOf('ακρη') >= 0 || n.indexOf('κουμπαρ') >= 0) return 'safe';
    if (n.indexOf('πορτοφ') >= 0) return 'wallet';
    return 'bank';
  }
  function ic(name, size, color) {
    size = size || 18;
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') +
      '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.dots) + '</svg>';
  }
  var CAT_ICONS = [
    ['σουπερ', 'cart'], ['φαγητ', 'food'], ['εστιατ', 'food'], ['delivery', 'food'], ['καφε', 'coffee'], ['βενζιν', 'fuel'], ['καυσιμ', 'fuel'],
    ['μεταφορ', 'bus'], ['ταξι', 'bus'], ['λογαριασμ', 'bolt'], ['ρευμα', 'bolt'], ['ψωνι', 'bag'], ['ρουχ', 'shirt'], ['ηλεκτρον', 'headphones'],
    ['υγει', 'health'], ['γιατρ', 'health'], ['οδοντ', 'health'], ['φαρμακ', 'health'], ['διασκεδ', 'film'], ['σπιτ', 'house'], ['ενοικ', 'house'],
    ['συνδρομ', 'repeat'], ['δωρ', 'gift'], ['μισθ', 'wallet'], ['εργασ', 'briefcase'], ['πληρωμ', 'briefcase'], ['επιστροφ', 'refund']
  ];
  function catIcon(cat) {
    var n = C.norm(cat);
    for (var i = 0; i < CAT_ICONS.length; i++) if (n.indexOf(C.norm(CAT_ICONS[i][0])) >= 0) return CAT_ICONS[i][1];
    return 'dots';
  }

  // ---------- βοηθητικά ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  var money = C.fmtMoney;
  function moneyParts(n) {
    var s = C.fmtMoney(Math.abs(n));
    var i = s.lastIndexOf(',');
    return [(n < 0 ? '−' : '') + s.slice(0, i), s.slice(i)];
  }
  function bigMoney(n) { var p = moneyParts(n); return '<div class="big" data-count="' + n + '"><b>' + p[0] + '</b><span>' + p[1] + '</span></div>'; }
  function now() { return new Date(); }
  function todayYmd() { return C.ymd(now()); }
  function curYm() { return C.ym(todayYmd()); }
  function monthAcc(i) { return C.MONTHS_NOM[i].replace(/ς$/, ''); } // «τον Νοέμβριο»
  function monthLabel(ymStr) { var p = ymStr.split('-'); return C.MONTHS_NOM[+p[1] - 1] + ' ' + p[0]; }
  function dayLabel(d) {
    var t = todayYmd();
    if (d === t) return 'Σήμερα';
    if (d === C.ymd(C.addDays(now(), -1))) return 'Χθες';
    var x = C.parseYmd(d);
    return C.DAYS3[x.getDay()] + ' ' + x.getDate() + ' ' + C.MONTHS_SHORT[x.getMonth()];
  }
  function relTime(iso) {
    if (!iso) return '';
    var ms = Date.now() - new Date(iso).getTime();
    var m = Math.round(ms / 60000);
    if (m < 2) return 'μόλις τώρα';
    if (m < 60) return 'πριν από ' + m + ' λεπτά';
    var h = Math.round(m / 60);
    if (h < 24) return 'πριν από ' + h + (h === 1 ? ' ώρα' : ' ώρες');
    var d = Math.round(h / 24);
    return d === 1 ? 'χθες' : 'πριν από ' + d + ' μέρες';
  }
  var toastT = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('on'); }, 2800);
  }

  // ---------- κομμάτια ----------
  function monthHeader(title) {
    var next = ui.month < curYm();
    return '<div class="h-row"><div><div class="sub">' + esc(monthLabel(ui.month)) + '</div><h1 class="title">' + title + '</h1></div>' +
      '<div style="display:flex;gap:8px"><button class="icon-btn sm" data-act="month" data-d="-1" aria-label="Προηγούμενος μήνας">' + ic('chevL') + '</button>' +
      '<button class="icon-btn sm" data-act="month" data-d="1" aria-label="Επόμενος μήνας"' + (next ? '' : ' disabled style="opacity:.35"') + '>' + ic('chevR') + '</button></div></div>';
  }

  function pendingCards(type) {
    var list = state.pending.filter(function (p) { return !type || p.tx.type === type; });
    return list.map(function (p) {
      var t = p.tx, sign = t.type === 'income' ? '+' : '-';
      var chips = p.suggest.map(function (s, i) {
        var exists = !!C.findCat(state, t.type, s);
        return '<button class="chip' + (i === 0 ? ' primary' : '') + '" data-act="resolve" data-pid="' + p.pid + '" data-name="' + esc(s) + '">' + (exists ? '' : '+ ') + esc(s) + '</button>';
      }).join('');
      return '<div class="card glass" style="border-radius:24px;padding:14px">' +
        '<div class="h-row"><div style="min-width:0"><div class="small muted">Δεν είμαι σίγουρος για την κατηγορία</div>' +
        '<div style="font-size:15px;font-weight:600">' + esc(t.note || 'Χωρίς περιγραφή') + ' <span class="small muted">· ' + esc(dayLabel(t.date)) + '</span></div></div>' +
        '<div style="font-size:17px;font-weight:300' + (t.type === 'income' ? ';color:var(--inc)' : '') + '">' + money(t.amount, sign) + '</div></div>' +
        '<div class="chips">' + chips + '<button class="chip" data-act="pendingOther" data-pid="' + p.pid + '">Άλλη…</button>' +
        '<button class="chip" data-act="pendingDrop" data-pid="' + p.pid + '" aria-label="Απόρριψη">' + ic('x', 14) + '</button></div></div>';
    }).join('');
  }

  function txRow(t) {
    var isInc = t.type === 'income', isTr = t.type === 'transfer';
    var title = isTr ? ('Μεταφορά → ' + t.to) : (t.note || t.category);
    var parts = isTr ? [t.wallet + ' → ' + t.to] : [t.category, t.wallet];
    if (t.time) parts.push(t.time);
    var amt = isTr ? money(t.amount) : money(t.amount, isInc ? '+' : '-');
    return '<button class="row" data-act="edit" data-id="' + t.id + '">' +
      '<span class="ic' + (isInc ? ' inc' : '') + '"' + (isInc ? ' style="color:var(--inc)"' : '') + '>' + ic(isTr ? 'transfer' : catIcon(t.category), 18) + '</span>' +
      '<span class="t"><b>' + esc(title) + '</b><span>' + esc(parts.filter(Boolean).join(' · ')) + '</span></span>' +
      '<span class="a"' + (isInc ? ' style="color:var(--inc)"' : (isTr ? ' class="muted"' : '')) + '>' + amt + '</span></button>';
  }

  function groupedList(list, type) {
    if (!list.length) return '';
    var groups = [], cur = null;
    C.sortTx(list).forEach(function (t) {
      if (!cur || cur.date !== t.date) { cur = { date: t.date, items: [] }; groups.push(cur); }
      cur.items.push(t);
    });
    return groups.map(function (g) {
      var tot = C.sum(g.items);
      return '<div class="list-label"><span>' + esc(dayLabel(g.date)) + '</span><span>' + (type === 'income' ? money(tot, '+') : (type === 'expense' ? money(tot, '-') : '')) + '</span></div>' +
        '<div class="list glass">' + g.items.map(txRow).join('') + '</div>';
    }).join('');
  }

  function smoothPath(pts) {
    var d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    for (var i = 1; i < pts.length; i++) {
      var p0 = pts[i - 1], p1 = pts[i], mx = ((p0[0] + p1[0]) / 2).toFixed(1);
      d += ' C' + mx + ',' + p0[1].toFixed(1) + ' ' + mx + ',' + p1[1].toFixed(1) + ' ' + p1[0].toFixed(1) + ',' + p1[1].toFixed(1);
    }
    return d;
  }

  function weekChart() {
    var t = now(), ws = C.addDays(t, -6), totals = C.dayTotals(state, ws, 7, 'expense');
    var todayIdx = 6;
    var max = 0, maxI = todayIdx;
    totals.forEach(function (d, i) { if (d.total > max) { max = d.total; maxI = i; } });
    var sel = ui.weekDay == null ? (max > 0 ? maxI : todayIdx) : ui.weekDay;
    var W = 314, H = 96, top = 18, bottom = 88;
    var pts = totals.map(function (d, i) {
      var x = 18 + i * (W - 36) / 6;
      var y = max > 0 ? bottom - (d.total / max) * (bottom - top) : bottom;
      return [x, y];
    });
    var line = smoothPath(pts);
    var area = line + ' L' + pts[6][0] + ',' + H + ' L' + pts[0][0] + ',' + H + ' Z';
    var sp = pts[sel];
    var we = C.addDays(ws, 6);
    var range = ws.getDate() + (ws.getMonth() !== we.getMonth() ? ' ' + C.MONTHS_SHORT[ws.getMonth()] : '') + ' – ' + we.getDate() + ' ' + C.MONTHS_SHORT[we.getMonth()];
    var days = totals.map(function (d, i) {
      var wd = C.parseYmd(d.date).getDay();
      var cls = 'day' + (i === sel ? ' on' : '') + (i === todayIdx ? ' today' : '');
      return '<button class="' + cls + '" data-act="day" data-i="' + i + '" aria-label="' + C.DAYS[wd] + ': ' + money(d.total) + '">' + C.DAYS2[wd] + '</button>';
    }).join('');
    var tipLeft = Math.min(84, Math.max(16, sp[0] / W * 100));
    return '<div class="card glass">' +
      '<div class="h-row" style="align-items:flex-start"><div><h2 class="h2">Τελευταίες 7 μέρες</h2><div class="small muted">' + range + ' · σύνολο ' + money(C.sum(totals.map(function (d) { return { amount: d.total }; }))) + '</div></div>' +
      '<button class="icon-btn sm" data-act="tab" data-tab="stats" aria-label="Στατιστικά">' + ic('arrowUR') + '</button></div>' +
      '<div class="chart" style="margin-top:26px"><svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' +
      '<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7B6CFF" stop-opacity=".42"/><stop offset="1" stop-color="#7B6CFF" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="M0 22H' + W + 'M0 55H' + W + 'M0 88H' + W + '" stroke="rgba(255,255,255,.08)" stroke-dasharray="3 5"/>' +
      '<path class="ch-area" d="' + area + '" fill="url(#ga)"/><path class="ch-line" pathLength="1" stroke-dasharray="1" d="' + line + '" stroke="#7B6CFF" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M' + sp[0] + ' ' + sp[1] + 'V' + H + '" stroke="rgba(255,255,255,.35)" stroke-dasharray="2 4"/>' +
      '<circle class="ch-dot" style="transform-origin:' + sp[0] + 'px ' + sp[1] + 'px" cx="' + sp[0] + '" cy="' + sp[1] + '" r="11" fill="#7B6CFF" opacity=".35"/><circle class="ch-dot" style="transform-origin:' + sp[0] + 'px ' + sp[1] + 'px" cx="' + sp[0] + '" cy="' + sp[1] + '" r="4.5" fill="#fff"/></svg>' +
      '<span class="tip" style="left:' + tipLeft.toFixed(1) + '%;top:' + Math.max(-26, sp[1] - 40) + 'px">' + esc(dayLabel(totals[sel].date)) + ' · ' + money(totals[sel].total) + '</span></div>' +
      '<div class="days">' + days + '</div></div>';
  }

  // «Τα χρήματά μου»: σύνολο σε όλους τους λογαριασμούς + ο καθένας χωριστά
  function moneyCard() {
    var bal = C.walletBalances(state), r = C.monthRange(curYm());
    var flows = C.walletFlows(state, r[0], r[1]);
    var total = C.round2(bal.reduce(function (a, w) { return a + w.balance; }, 0));
    var spent = C.round2(flows.reduce(function (a, f) { return a + f.expense; }, 0));
    var monthShort = C.MONTHS_SHORT[now().getMonth()];
    var rows = bal.map(function (w, i) {
      var f = flows[i];
      return '<button class="row" data-act="wallet" data-name="' + esc(w.name) + '">' +
        walletBadge(w.name, 38) +
        '<span class="t"><b>' + esc(w.name) + '</b><span>' + (f.expense ? 'έξοδα ' + monthShort + ': ' + money(f.expense, '-') : 'χωρίς έξοδα τον ' + monthAcc(now().getMonth())) + '</span></span>' +
        '<span class="a" style="font-weight:600' + (w.balance < 0 ? ';color:#ff9d9d' : '') + '">' + money(w.balance) + '</span></button>';
    }).join('');
    return '<div class="card glass">' +
      '<div class="h-row"><h2 class="h2">Τα χρήματά μου</h2><span class="pill">' + bal.length + ' λογαριασμοί</span></div>' +
      '<div><div class="small muted">Σύνολο σε όλους</div>' + bigMoney(total) + '</div>' +
      '<div class="stats-row"><span>Ξόδεψες τον ' + monthAcc(now().getMonth()) + ' <b>' + money(spent, '-') + '</b> από όλους</span></div>' +
      '<div style="display:flex;flex-direction:column;margin-top:2px">' + rows + '</div></div>';
  }

  // ---------- οθόνες ----------
  function viewHome() {
    var t = now(), m = curYm(), s = C.monthSummary(state, m);
    var h = '';
    h += '<div class="h-row"><div><div class="sub">' + C.DAYS[t.getDay()] + ', ' + t.getDate() + ' ' + C.MONTHS_GEN[t.getMonth()] + '</div><h1 class="title">' + C.MONTHS_NOM[t.getMonth()] + '</h1></div>' +
      '<button class="icon-btn" data-act="settings" aria-label="Ρυθμίσεις">' + ic('settings', 19) + '</button></div>';
    var subTxt = importSub();
    h += '<button class="import g-accent" data-act="import"><span class="ic">' + ic('mic') + '</span><span class="t"><b>Φέρε τα νέα από τη φωνή</b><span>' + esc(subTxt) + '</span></span>' + ic('download') + '</button>';
    if (ui.importMsg) {
      h += '<div class="note ' + ui.importMsg.kind + '"><span>' + esc(ui.importMsg.text) + '</span>' +
        (ui.importMsg.fallback ? '<button class="act" data-act="importFile">' + (ui.importMsg.src === 'clip' ? 'Από αρχείο' : 'Δοκίμασε ξανά') + '</button>' : '') + '</div>';
    }
    if (!state.tx.length && !state.pending.length && !state.settings.guideSeen) {
      h += '<div class="card glass"><h2 class="h2">Ξεκίνα από εδώ</h2><div class="small muted" style="line-height:1.45">Γράψε πόσα έχεις σε κάθε λογαριασμό (⚙︎ πάνω δεξιά) και στήσε τη Συντόμευση «Καταγραφή» με το κουμπί στην κλειδωμένη οθόνη. Θέλει περίπου 10 λεπτά.</div>' +
        '<button class="btn primary" data-act="guide">' + ic('book') + 'Οδηγός στησίματος</button></div>';
    }
    var lb = state.settings.lastBackup;
    if (state.tx.length >= 3 && (!lb || Date.now() - new Date(lb).getTime() > 7 * 864e5)) {
      h += '<div class="note warn"><span>' + (lb ? 'Πέρασε μια εβδομάδα από το τελευταίο backup.' : 'Δεν έχεις κάνει ακόμα backup.') + '</span><button class="act" data-act="backup">Backup</button></div>';
    }
    h += pendingCards(null);
    h += '<div class="card glass" style="padding:20px;gap:6px"><div class="h-row"><span class="sub">Υπόλοιπο μήνα</span>' +
      (s.savingsPct != null ? '<span class="pill">' + s.savingsPct + '% αποταμίευση</span>' : '') + '</div>' + bigMoney(s.balance) +
      '<div class="grid2" style="gap:8px;margin-top:8px">' +
      '<button class="mini" data-act="tab" data-tab="income"><span class="l">Έσοδα' + ic('arrowDL', 14, '#7FE0C8') + '</span><span class="v inc">' + money(s.income, '+') + '</span></button>' +
      '<button class="mini" data-act="tab" data-tab="expenses"><span class="l">Έξοδα' + ic('arrowUR', 14, '#c4bcff') + '</span><span class="v">' + money(s.expense, '-') + '</span></button>' +
      '</div></div>';
    h += moneyCard();
    h += weekChart();
    return h;
  }

  function viewType(type) {
    var isExp = type === 'expense';
    var m = ui.month, list = C.txOfMonth(state, m, type), total = C.sum(list);
    var prevM = C.addMonths(m, -1), prev = C.sum(C.txOfMonth(state, prevM, type)), pct = C.pctChange(total, prev);
    var prevShort = C.MONTHS_SHORT[+prevM.split('-')[1] - 1];
    var h = monthHeader(isExp ? 'Έξοδα' : 'Έσοδα');
    var pill = pct == null ? '' : '<span class="pill' + (isExp ? '' : ' inc') + '">' + (pct <= 0 ? '↓ ' : '↑ ') + Math.abs(pct) + '% από ' + prevShort + '</span>';
    h += '<div class="card glass" style="padding:20px;gap:6px"><div class="h-row"><span class="sub">Σύνολο μήνα</span>' + pill + '</div>' + bigMoney(total);
    if (isExp) {
      var isCur = m === curYm(), t = now();
      var days = isCur ? t.getDate() : C.daysInMonth(m);
      var row = [];
      if (isCur) {
        var td = todayYmd();
        row.push('Σήμερα <b>' + money(C.sum(C.txOf(state, 'expense', td, td))) + '</b>');
        row.push('7 μέρες <b>' + money(C.sum(C.txOf(state, 'expense', C.ymd(C.addDays(t, -6)), td))) + '</b>');
      }
      row.push('Μ.Ο. <b>' + money(C.round2(total / days)) + '</b>/ημέρα');
      h += '<div class="stats-row" style="margin-top:6px">' + row.map(function (r) { return '<span>' + r + '</span>'; }).join('') + '</div></div>';
    } else {
      var s = C.monthSummary(state, m);
      h += '<div class="stats-row" style="margin-top:6px"><span>Έμειναν <b>' + money(s.balance) + '</b></span>' +
        (s.savingsPct != null ? '<span>Αποταμίευση <b class="inc">' + s.savingsPct + '%</b></span>' : '') + '</div></div>';
    }
    var cats = C.byCategory(list);
    if (isExp && cats.length) {
      h += '<div class="grid3">' + cats.slice(0, 3).map(function (c, i) {
        var on = ui.catFilter === c.name;
        return '<button class="cat-tile ' + (i === 0 ? 'g-accent' : 'glass') + (on ? ' on' : '') + '" data-act="cat" data-name="' + esc(c.name) + '">' + ic(catIcon(c.name)) +
          '<span class="n">' + esc(c.name) + '</span><span class="v">' + money(c.total) + '</span></button>';
      }).join('') + '</div>';
    }
    if (!isExp && cats.length) {
      h += '<div class="card glass"><h2 class="h2">Από πού ήρθαν</h2>' + cats.map(function (c, i) {
        var pc = total > 0 ? Math.round(c.total / total * 100) : 0;
        return '<button style="display:flex;flex-direction:column;gap:8px;text-align:left" data-act="cat" data-name="' + esc(c.name) + '"><span class="h-row" style="font-size:13px;width:100%"><span>' + esc(c.name) +
          (ui.catFilter === c.name ? ' ✓' : '') + '</span><span>' + money(c.total) + '</span></span>' +
          '<span class="bar" style="width:100%"><i style="width:' + Math.max(pc, 2) + '%;background:' + (i === 0 ? 'var(--inc)' : 'var(--accent)') + '"></i></span></button>';
      }).join('') + '</div>';
    }
    h += pendingCards(type);
    var shown = list;
    if (ui.catFilter) {
      shown = list.filter(function (t) { return t.category === ui.catFilter; });
      h += '<div class="chips"><button class="chip primary" data-act="cat" data-name="' + esc(ui.catFilter) + '">Μόνο: ' + esc(ui.catFilter) + ' ' + ic('x', 14) + '</button></div>';
    }
    if (shown.length) h += groupedList(shown, type);
    else h += '<div class="empty">' + (isExp ? 'Κανένα έξοδο ' : 'Κανένα έσοδο ') + 'αυτόν τον μήνα.<br>Πάτα το μικρόφωνο κάτω δεξιά ή πες το στη Συντόμευση.</div>';
    if (!isExp) {
      h += '<div class="note" style="border:1px dashed rgba(255,255,255,.18)">' + ic('mic', 18, '#c4bcff') + '<span class="muted">Πες «πληρώθηκα 120» ή «έλαβα 50 δώρο» και μπαίνει εδώ μόνο του.</span></div>';
    }
    return h;
  }

  var DONUT = ['#7B6CFF', '#A497FF', '#D2CCFF', '#4659D9', '#8A8799', '#4A4858'];
  function viewStats() {
    var t = now(), r = C.periodRange(ui.period, t, ui.month);
    var exp = C.txOf(state, 'expense', r[0], r[1]), inc = C.txOf(state, 'income', r[0], r[1]);
    var total = C.sum(exp), cats = C.byCategory(exp);
    var h = monthHeader('Στατιστικά');
    var periods = [['day', 'Ημέρα'], ['week', 'Εβδομάδα'], ['month', 'Μήνας'], ['year', 'Έτος']];
    h += '<div class="seg" role="group" aria-label="Περίοδος">' + periods.map(function (p) {
      return '<button class="' + (ui.period === p[0] ? 'on' : '') + '" data-act="period" data-v="' + p[0] + '" aria-pressed="' + (ui.period === p[0]) + '">' + p[1] + '</button>';
    }).join('') + '</div>';
    var rangeLbl = ui.period === 'day' ? 'Σήμερα' : ui.period === 'week' ? 'Αυτή η εβδομάδα' : ui.period === 'year' ? 'Έτος ' + ui.month.slice(0, 4) : monthLabel(ui.month);

    // πίτα
    h += '<div class="card glass"><div class="h-row"><h2 class="h2">Έξοδα ανά κατηγορία</h2><span class="small muted">' + esc(rangeLbl) + '</span></div>';
    if (!cats.length) h += '<div class="small muted">Δεν υπάρχουν έξοδα σε αυτή την περίοδο.</div>';
    else {
      var segs = cats.slice(0, 5);
      if (cats.length > 5) segs.push({ name: 'Λοιπά', total: C.round2(cats.slice(5).reduce(function (a, c) { return a + c.total; }, 0)) });
      var R = 54, CIRC = 2 * Math.PI * R, cum = 0;
      var circles = segs.map(function (s, i) {
        var len = s.total / total * CIRC, dash = Math.max(len - (segs.length > 1 ? 2 : 0), 0.6);
        var c = '<circle cx="70" cy="70" r="' + R + '" stroke="' + DONUT[i] + '" stroke-width="14" fill="none" stroke-dasharray="' + dash.toFixed(2) + ' ' + CIRC.toFixed(2) + '" stroke-dashoffset="' + (-cum).toFixed(2) + '"/>';
        cum += len; return c;
      }).join('');
      h += '<div style="display:flex;align-items:center;gap:16px"><div style="position:relative;width:140px;height:140px;flex-shrink:0">' +
        '<svg class="donut" width="140" height="140" viewBox="0 0 140 140" role="img" aria-label="Έξοδα ανά κατηγορία"><g transform="rotate(-90 70 70)">' + circles + '</g></svg>' +
        '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><span style="font-size:19px;font-weight:300">' + money(total) + '</span><span class="small muted">έξοδα</span></div></div>' +
        '<div class="legend">' + segs.map(function (s, i) {
          return '<div><i style="background:' + DONUT[i] + '"></i><span>' + esc(s.name) + '</span><b style="font-weight:400;color:rgba(255,255,255,.72)">' + Math.round(s.total / total * 100) + '%</b></div>';
        }).join('') + '</div></div>';
    }
    h += '</div>';

    // έσοδα vs έξοδα
    var series = C.monthSeries(state, ui.month, 6);
    var mx = Math.max.apply(null, series.map(function (s) { return Math.max(s.income, s.expense); }).concat([1]));
    h += '<div class="card glass"><div class="h-row"><h2 class="h2">Έσοδα vs Έξοδα</h2><span style="display:flex;gap:12px;font-size:11px;color:rgba(255,255,255,.72)">' +
      '<span style="display:flex;align-items:center;gap:5px"><i style="width:8px;height:8px;border-radius:50%;background:var(--inc)"></i>Έσοδα</span>' +
      '<span style="display:flex;align-items:center;gap:5px"><i style="width:8px;height:8px;border-radius:50%;background:var(--accent)"></i>Έξοδα</span></span></div>' +
      '<div class="bars">' + series.map(function (s, i) {
        var last = i === series.length - 1;
        var hi = Math.round(s.income / mx * 100), he = Math.round(s.expense / mx * 100);
        return '<div class="m' + (last ? ' on' : '') + '"><span class="p"><i style="height:' + hi + 'px;background:' + (last ? 'var(--inc)' : 'rgba(127,224,200,.45)') + '"></i>' +
          '<i style="height:' + he + 'px;background:' + (last ? 'var(--accent)' : 'rgba(123,108,255,.5)') + '"></i></span>' + C.MONTHS_SHORT[+s.ym.split('-')[1] - 1] + '</div>';
      }).join('') + '</div>';
    var cur = series[series.length - 1], prv = series[series.length - 2];
    var pe = C.pctChange(cur.expense, prv.expense);
    h += '<div class="small muted">' + monthLabel(ui.month) + ': έσοδα ' + money(cur.income) + ', έξοδα ' + money(cur.expense) +
      (pe != null ? ' (' + (pe <= 0 ? '↓ ' : '↑ ') + Math.abs(pe) + '% από τον προηγούμενο)' : '') + '</div></div>';

    // μέσος όρος / ακριβότερη μέρα
    var from = C.parseYmd(r[0]), toD = C.parseYmd(r[1]);
    if (toD > t) toD = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    var nDays = Math.max(1, Math.round((toD - from) / 864e5) + 1);
    var dt = toD >= from ? C.dayTotals(state, from, nDays, 'expense') : [];
    var best = null;
    dt.forEach(function (d) { if (d.total > 0 && (!best || d.total > best.total)) best = d; });
    h += '<div class="grid2"><div class="tile g-accent"><span class="l">Μέσος όρος / ημέρα</span><span class="v">' + money(C.round2(total / nDays)) + '</span></div>' +
      '<div class="tile glass"><span class="l">Ακριβότερη μέρα</span><span class="v">' + (best ? money(best.total) : '—') + '</span>' +
      (best ? '<span class="small muted">' + esc(dayLabel(best.date)) + '</span>' : '') + '</div></div>';

    // ανά λογαριασμό
    var fl = C.walletFlows(state, r[0], r[1]);
    var fmax = Math.max.apply(null, fl.map(function (x) { return x.expense; }).concat([0.01]));
    var incTotal = C.sum(inc);
    h += '<div class="card glass"><div class="h-row"><h2 class="h2">Ανά λογαριασμό</h2><span class="small muted">' + esc(rangeLbl) + '</span></div>' +
      '<div class="stats-row"><span>Έξοδα από όλους <b>' + money(total, '-') + '</b></span><span>Έσοδα σε όλους <b class="inc">' + money(incTotal, '+') + '</b></span></div>' +
      fl.map(function (x) {
        return '<button style="display:flex;flex-direction:column;gap:6px;text-align:left;width:100%" data-act="wallet" data-name="' + esc(x.name) + '">' +
          '<span class="h-row" style="font-size:13px;width:100%"><span style="display:flex;gap:8px;align-items:center">' + walletBadge(x.name, 22) + esc(x.name) + '</span>' +
          '<span>' + money(x.expense, '-') + (x.income ? ' <span class="inc small">' + money(x.income, '+') + '</span>' : '') + '</span></span>' +
          '<span class="bar" style="width:100%"><i style="width:' + (x.expense ? Math.max(2, Math.round(x.expense / fmax * 100)) : 0) + '%;background:var(--accent)"></i></span></button>';
      }).join('') + '</div>';

    // όλες οι κατηγορίες
    if (cats.length) {
      var top = cats[0].total;
      h += '<div class="card glass"><h2 class="h2">Όλες οι κατηγορίες</h2>' + cats.map(function (c) {
        return '<div style="display:flex;flex-direction:column;gap:6px"><div class="h-row" style="font-size:13px"><span>' + esc(c.name) + ' <span class="muted small">· ' + c.count + '×</span></span><span>' + money(c.total) + '</span></div>' +
          '<div class="bar"><i style="width:' + Math.max(2, Math.round(c.total / top * 100)) + '%;background:var(--accent)"></i></div></div>';
      }).join('') + '</div>';
    }
    if (inc.length) {
      h += '<div class="card glass"><h2 class="h2">Έσοδα ανά πηγή</h2>' + C.byCategory(inc).map(function (c) {
        return '<div class="h-row" style="font-size:13px"><span>' + esc(c.name) + '</span><span class="inc">' + money(c.total, '+') + '</span></div>';
      }).join('') + '</div>';
    }
    return h;
  }

  var VIEWS = { home: viewHome, expenses: function () { return viewType('expense'); }, income: function () { return viewType('income'); }, stats: viewStats };

  // ---------- κινήσεις (animations) ----------
  var TABS = ['home', 'expenses', 'income', 'stats'];
  var REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var CAN_ANIM = !REDUCE && typeof Element !== 'undefined' && !!Element.prototype.animate;
  var EASE = 'cubic-bezier(.22,1,.36,1)';      // απαλό φρενάρισμα, όπως στο iOS
  var SPRING = 'cubic-bezier(.34,1.32,.64,1)'; // ελαφρύ «ελατήριο»
  function anim(el, frames, opts) {
    if (!CAN_ANIM || !el) return null;
    try { return el.animate(frames, opts); } catch (e) { return null; }
  }

  function render(opts) {
    opts = opts || {};
    var view = document.getElementById('view');
    view.innerHTML = VIEWS[ui.tab]();
    updateTabbar();
    if (opts.enter) enterAnim(view, opts.dir || 0);
    else if (opts.redraw) drawCharts(view, true);
  }
  function updateTabbar(dragFrac) {
    var i = TABS.indexOf(ui.tab);
    document.querySelectorAll('#tabbar nav button').forEach(function (b) {
      if (b.dataset.tab === ui.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    var ind = document.querySelector('#tabbar .ind');
    if (!ind) return;
    var pos = i + (dragFrac || 0);
    ind.style.transition = dragFrac ? 'none' : '';
    ind.style.transform = 'translateX(' + (pos * 100) + '%)';
  }
  function enterAnim(view, dir) {
    if (!CAN_ANIM) return;
    if (dir) anim(view, [{ transform: 'translateX(' + (dir * 22) + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: EASE });
    Array.prototype.forEach.call(view.children, function (el, i) {
      if (i > 7) return;
      anim(el, [{ opacity: 0, transform: 'translateY(16px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 30 + i * 45, easing: EASE, fill: 'backwards' });
    });
    var cur = document.querySelector('#tabbar nav button[aria-current] svg');
    anim(cur, [{ transform: 'scale(.7)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 420, easing: EASE });
    countUps(view);
    drawCharts(view);
  }
  function countUps(root) {
    if (!CAN_ANIM) return;
    root.querySelectorAll('[data-count]').forEach(function (el) {
      var target = +el.dataset.count, b = el.querySelector('b'), sp = el.querySelector('span');
      if (!isFinite(target) || Math.abs(target) < 1) return;
      var t0 = performance.now(), dur = 800;
      (function step(t) {
        var k = Math.min(1, Math.max(0, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 4);
        var p = moneyParts(C.round2(target * e));
        b.textContent = p[0]; sp.textContent = p[1];
        if (k < 1 && document.body.contains(el)) requestAnimationFrame(step);
      })(t0);
    });
  }
  function drawCharts(root, quick) {
    if (!CAN_ANIM) return;
    var d = quick ? 0 : 180;
    var ln = root.querySelector('.ch-line');
    if (ln) {
      anim(ln, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1000, delay: d, easing: EASE, fill: 'backwards' });
      anim(root.querySelector('.ch-area'), [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: d + 400, fill: 'backwards' });
      root.querySelectorAll('.ch-dot').forEach(function (c) { anim(c, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 520, delay: d + 750, easing: SPRING, fill: 'backwards' }); });
      anim(root.querySelector('.tip'), [{ opacity: 0, transform: 'translateX(-50%) translateY(6px)' }, { opacity: 1, transform: 'translateX(-50%)' }], { duration: 400, delay: d + 850, easing: EASE, fill: 'backwards' });
    }
    root.querySelectorAll('.donut circle').forEach(function (c, i) {
      var fin = c.getAttribute('stroke-dasharray'), circ = fin.split(' ')[1];
      anim(c, [{ strokeDasharray: '0 ' + circ }, { strokeDasharray: fin }], { duration: 750, delay: d + i * 70, easing: EASE, fill: 'backwards' });
    });
    root.querySelectorAll('.bars .p i').forEach(function (b, i) {
      anim(b, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 650, delay: d + i * 35, easing: SPRING, fill: 'backwards' });
    });
    root.querySelectorAll('.bar i').forEach(function (b, i) {
      anim(b, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 700, delay: d + Math.min(i, 10) * 40, easing: EASE, fill: 'backwards' });
    });
  }
  // βγάζει ένα στοιχείο με «σβήσιμο» και μετά τρέχει το fn
  function animateOut(el, fn) {
    var a = el && anim(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
    if (a) a.onfinish = fn; else fn();
  }
  function goTab(tab, dirOverride) {
    var from = TABS.indexOf(ui.tab), to = TABS.indexOf(tab);
    closeSheet();
    if (from === to) { window.scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' }); return; }
    ui.tab = tab; ui.catFilter = null;
    window.scrollTo(0, 0);
    render({ enter: true, dir: dirOverride || (to > from ? 1 : -1) });
  }

  // ---------- φύλλα (sheets) ----------
  var sheetClosing = null;
  function openSheet(html) {
    var wrap = document.getElementById('sheetWrap'), sheet = document.getElementById('sheet');
    var wasHidden = wrap.hidden || !!sheetClosing;
    if (sheetClosing) { sheetClosing = null; wrap.getAnimations && wrap.getAnimations().forEach(function (a) { a.cancel(); }); sheet.getAnimations && sheet.getAnimations().forEach(function (a) { a.cancel(); }); }
    sheet.innerHTML = '<div class="grab"></div>' + html;
    sheet.style.transform = '';
    wrap.hidden = false;
    if (wasHidden) {
      sheet.scrollTop = 0;
      anim(wrap, [{ backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: 'rgba(0,0,0,.5)' }], { duration: 300, easing: 'ease-out' });
      anim(sheet, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 520, easing: EASE });
    }
  }
  function closeSheet(fromY) {
    var wrap = document.getElementById('sheetWrap'), sheet = document.getElementById('sheet');
    ui.form = null; ui.confirm = null;
    if (wrap.hidden || sheetClosing) return;
    var finish = function () { wrap.hidden = true; sheet.innerHTML = ''; sheet.style.transform = ''; };
    if (!CAN_ANIM) return finish();
    var a = anim(sheet, [{ transform: 'translateY(' + (fromY || 0) + 'px)' }, { transform: 'translateY(100%)' }], { duration: 280, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    var b = anim(wrap, [{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'forwards' });
    sheetClosing = a;
    a.onfinish = function () {
      if (sheetClosing !== a) return;
      sheetClosing = null; finish(); a.cancel(); if (b) b.cancel();
    };
  }
  // τράβηγμα του φύλλου προς τα κάτω για να κλείσει
  (function () {
    var sheet = document.getElementById('sheet'), y0 = 0, t0 = 0, dy = 0, drag = false, ok = false;
    sheet.addEventListener('touchstart', function (e) {
      var tag = e.target.tagName;
      ok = e.touches.length === 1 && sheet.scrollTop <= 0 && !/INPUT|SELECT|TEXTAREA/.test(tag);
      drag = false; dy = 0;
      if (ok) { y0 = e.touches[0].clientY; t0 = Date.now(); }
    }, { passive: true });
    sheet.addEventListener('touchmove', function (e) {
      if (!ok) return;
      var d = e.touches[0].clientY - y0;
      if (!drag && d > 6 && sheet.scrollTop <= 0) drag = true;
      if (!drag) { if (d < -6) ok = false; return; }
      e.preventDefault();
      dy = Math.max(0, d);
      sheet.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: false });
    function end() {
      if (!drag) return;
      drag = false;
      var v = dy / Math.max(1, Date.now() - t0);
      if (dy > 120 || v > 0.6) closeSheet(dy);
      else { anim(sheet, [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'translateY(0)' }], { duration: 420, easing: SPRING }); sheet.style.transform = ''; }
    }
    sheet.addEventListener('touchend', end, { passive: true });
    sheet.addEventListener('touchcancel', end, { passive: true });
  })();

  // swipe αριστερά/δεξιά για αλλαγή καρτέλας: το περιεχόμενο ακολουθεί το δάχτυλο
  (function () {
    var view = document.getElementById('view'), sx = 0, sy = 0, st = 0, lock = null, dx = 0, on = false;
    function reset() { view.style.transform = ''; view.style.opacity = ''; updateTabbar(); }
    view.addEventListener('touchstart', function (e) {
      on = e.touches.length === 1 && document.getElementById('sheetWrap').hidden && !ui.locked;
      if (!on) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); lock = null; dx = 0;
    }, { passive: true });
    view.addEventListener('touchmove', function (e) {
      if (!on) return;
      var mx = e.touches[0].clientX - sx, my = e.touches[0].clientY - sy;
      if (lock === null) {
        if (Math.abs(mx) < 10 && Math.abs(my) < 10) return;
        lock = Math.abs(mx) > Math.abs(my) * 1.3 ? 'x' : 'y';
      }
      if (lock !== 'x') return;
      var i = TABS.indexOf(ui.tab), edge = (mx > 0 && i === 0) || (mx < 0 && i === TABS.length - 1);
      dx = edge ? mx / 4 : mx; // «λάστιχο» στις άκρες
      var w = window.innerWidth;
      view.style.transform = 'translateX(' + dx + 'px)';
      view.style.opacity = String(1 - Math.min(Math.abs(dx) / w, 1) * 0.4);
      if (!edge) updateTabbar(-dx / w);
    }, { passive: true });
    function end() {
      if (!on) return;
      on = false;
      if (lock !== 'x') return;
      var i = TABS.indexOf(ui.tab), w = window.innerWidth, v = Math.abs(dx) / Math.max(1, Date.now() - st);
      var ni = dx < 0 ? i + 1 : i - 1;
      var go = (Math.abs(dx) > w * 0.22 || (v > 0.45 && Math.abs(dx) > 30)) && ni >= 0 && ni < TABS.length;
      if (!CAN_ANIM) { reset(); if (go) goTab(TABS[ni]); return; }
      if (go) {
        var dir = dx < 0 ? 1 : -1, op = view.style.opacity;
        view.style.transform = 'translateX(' + (-dir * w * 0.45) + 'px)'; view.style.opacity = '0';
        var a = anim(view, [{ transform: 'translateX(' + dx + 'px)', opacity: op }, { transform: 'translateX(' + (-dir * w * 0.45) + 'px)', opacity: 0 }], { duration: 150, easing: 'ease-in' });
        var done = function () { view.style.transform = ''; view.style.opacity = ''; goTab(TABS[ni], dir); };
        if (a) a.onfinish = done; else done();
      } else {
        anim(view, [{ transform: 'translateX(' + dx + 'px)', opacity: view.style.opacity || 1 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 420, easing: SPRING });
        reset();
      }
    }
    view.addEventListener('touchend', end, { passive: true });
    view.addEventListener('touchcancel', end, { passive: true });
  })();

  function options(list, sel) {
    return list.map(function (x) { return '<option' + (x === sel ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('');
  }
  function renderTxSheet() {
    var f = ui.form, type = f.type;
    var wallets = state.wallets.map(function (w) { return w.name; });
    var cats = type === 'transfer' ? [] : state.categories[type].slice();
    if (f.category && cats.indexOf(f.category) < 0 && type !== 'transfer') cats.unshift(f.category);
    var title = f.pid ? 'Διάλεξε κατηγορία' : (f.id ? 'Επεξεργασία' : 'Νέα καταγραφή');
    var h = '<div class="h-row"><h2 class="h2" style="font-size:20px">' + title + '</h2><button class="x" data-act="close" aria-label="Κλείσιμο">' + ic('x', 16) + '</button></div>';
    if (f.said) h += '<div class="small muted">Είπες: «' + esc(f.said) + '»</div>';
    h += '<form data-form="tx" style="display:flex;flex-direction:column;gap:12px" novalidate>';
    if (!f.pid) {
      h += '<div class="seg s3" role="group" aria-label="Τύπος">' + [['expense', 'Έξοδο'], ['income', 'Έσοδο'], ['transfer', 'Μεταφορά']].map(function (o) {
        return '<button type="button" class="' + (type === o[0] ? 'on' : '') + '" data-act="ftype" data-v="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>';
    }
    h += '<label class="field">Ποσό (€)<input id="fAmount" inputmode="decimal" autocomplete="off" value="' + esc(typeof f.amount === 'number' ? f.amount.toFixed(2).replace('.', ',') : (f.amount || '')) + '" placeholder="0,00"></label>';
    h += '<label class="field">Περιγραφή<input id="fNote" autocomplete="off" value="' + esc(f.note || '') + '" placeholder="π.χ. Καφές"></label>';
    if (type !== 'transfer') {
      h += '<label class="field">Κατηγορία<select id="fCat">' + options(cats, f.category || cats[0]) + '<option value="__new">+ Νέα κατηγορία…</option></select></label>';
      h += '<label class="field" id="fNewWrap" hidden>Όνομα νέας κατηγορίας<input id="fNew" autocomplete="off"></label>';
    }
    h += '<div class="grid2"><label class="field">Ημερομηνία<input id="fDate" type="date" value="' + esc(f.date) + '"></label>' +
      '<label class="field">' + (type === 'transfer' ? 'Από' : 'Λογαριασμός') + '<select id="fWallet">' + options(wallets, f.wallet || wallets[0]) + '</select></label></div>';
    if (type === 'transfer') {
      var toDef = f.to || wallets.filter(function (w) { return w !== (f.wallet || wallets[0]); })[0];
      h += '<label class="field">Προς<select id="fTo">' + options(wallets, toDef) + '</select></label>';
    } else {
      h += '<label class="check"><input type="checkbox" id="fRemember"' + (f.remember ? ' checked' : '') + '> Θυμήσου την κατηγορία για αυτή την περιγραφή</label>';
    }
    h += '<button class="btn primary" type="submit">' + ic('check') + 'Αποθήκευση</button>';
    if (f.id) h += '<button class="btn danger" type="button" data-act="delTx">' + ic('trash') + (ui.confirm === 'del' ? 'Σίγουρα; Πάτα ξανά' : 'Διαγραφή') + '</button>';
    h += '</form>';
    openSheet(h);
  }
  function readForm() {
    var f = ui.form; if (!f) return;
    var g = function (id) { var el = document.getElementById(id); return el ? el.value : undefined; };
    if (g('fAmount') !== undefined) f.amount = g('fAmount');
    if (g('fNote') !== undefined) f.note = g('fNote');
    if (g('fDate') !== undefined) f.date = g('fDate');
    if (g('fWallet') !== undefined) f.wallet = g('fWallet');
    if (g('fTo') !== undefined) f.to = g('fTo');
    var cat = g('fCat');
    if (cat !== undefined) f.category = cat === '__new' ? (g('fNew') || '').trim() : cat;
    var rem = document.getElementById('fRemember');
    if (rem) f.remember = rem.checked;
  }
  function openTx(id) {
    var t = state.tx.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    ui.form = { id: t.id, type: t.type, amount: t.amount, note: t.note, category: t.category, date: t.date, wallet: t.wallet, to: t.to, said: t.said, remember: true };
    renderTxSheet();
  }
  function openNewTx() {
    ui.form = { type: 'expense', amount: null, note: '', category: null, date: todayYmd(), wallet: state.wallets[0].name, remember: false };
    renderTxSheet();
  }
  function openPendingTx(pid) {
    var p = state.pending.filter(function (x) { return x.pid === pid; })[0];
    if (!p) return;
    var t = p.tx;
    ui.form = { pid: pid, type: t.type, amount: t.amount, note: t.note, category: p.suggest[0], date: t.date, wallet: t.wallet, said: t.said, remember: true };
    renderTxSheet();
  }

  function openMic() {
    openSheet('<div class="h-row"><h2 class="h2" style="font-size:20px">Νέα καταγραφή</h2><button class="x" data-act="close" aria-label="Κλείσιμο">' + ic('x', 16) + '</button></div>' +
      '<button class="btn primary" data-act="runShortcut">' + ic('mic') + 'Πες το με φωνή</button>' +
      '<div class="small muted" style="line-height:1.45">Ανοίγει τη Συντόμευση «' + SHORTCUT_NAME + '». Όταν τελειώσεις, γύρνα εδώ και πάτα «Φέρε τα νέα».</div>' +
      '<button class="btn ghost" data-act="manual">' + ic('edit') + 'Γράψ\' το χειροκίνητα</button>');
  }

  function openWallet(name) {
    var idx = -1;
    state.wallets.forEach(function (x, i) { if (x.name === name) idx = i; });
    if (idx < 0) return;
    var w = C.walletBalances(state)[idx];
    var r = C.monthRange(curYm()), f = C.walletFlows(state, r[0], r[1])[idx];
    var mine = C.sortTx(state.tx.filter(function (t) { return t.wallet === name || t.to === name; })).slice(0, 40);
    var h = '<div class="h-row"><h2 class="h2" style="font-size:20px;display:flex;gap:8px;align-items:center">' + walletBadge(name, 32) + esc(name) + '</h2><button class="x" data-act="close" aria-label="Κλείσιμο">' + ic('x', 16) + '</button></div>' +
      '<div><div class="small muted">Υπόλοιπο τώρα</div>' + bigMoney(w.balance) + '</div>' +
      '<div class="grid2" style="gap:8px">' +
      '<div class="mini"><span class="l">Έξοδα ' + C.MONTHS_GEN[now().getMonth()] + '</span><span class="v">' + money(f.expense, '-') + '</span></div>' +
      '<div class="mini"><span class="l">Έσοδα ' + C.MONTHS_GEN[now().getMonth()] + '</span><span class="v inc">' + money(f.income, '+') + '</span></div></div>' +
      ((f.transferIn || f.transferOut) ? '<div class="small muted">Μεταφορές αυτόν τον μήνα: μπήκαν ' + money(f.transferIn) + ', βγήκαν ' + money(f.transferOut) + '</div>' : '') +
      '<form data-form="walletNow" data-i="' + idx + '" style="display:flex;gap:8px;align-items:flex-end"><label class="field" style="flex:1">Δεν συμφωνεί με την τράπεζα; Γράψε πόσα έχεις τώρα<input class="inp" inputmode="decimal" autocomplete="off" placeholder="' + esc(w.balance.toFixed(2).replace('.', ',')) + '"></label><button class="btn sm primary" type="submit" style="height:48px">OK</button></form>' +
      '<button class="btn ghost" data-act="newTransfer" data-name="' + esc(name) + '">' + ic('transfer') + 'Νέα μεταφορά</button>' +
      '<div class="chips"><button class="chip" data-act="walletImg" data-i="' + idx + '">' + ic('edit', 14) + (state.wallets[idx].img ? 'Άλλη φωτογραφία' : 'Βάλε δική σου φωτογραφία ως εικονίδιο') + '</button>' +
      (state.wallets[idx].img ? '<button class="chip" data-act="walletImgDel" data-i="' + idx + '">Αφαίρεση φωτογραφίας</button>' : '') + '</div>';
    h += mine.length ? '<div class="list-label"><span>Τελευταίες κινήσεις</span></div><div class="list glass">' + mine.map(txRow).join('') + '</div>'
      : '<div class="small muted">Καμία κίνηση ακόμα. Πες π.χ. «πλήρωσα 20 από ' + esc(name) + '».</div>';
    openSheet(h);
  }

  function openSettings() {
    var lock = state.settings.lock;
    var h = '<div class="h-row"><h2 class="h2" style="font-size:20px">Ρυθμίσεις</h2><button class="x" data-act="close" aria-label="Κλείσιμο">' + ic('x', 16) + '</button></div>';
    // Συντόμευση
    h += '<div class="card glass"><h2 class="h2">Συντόμευση & Claude</h2>' +
      '<button class="btn ghost" data-act="guide">' + ic('book') + 'Οδηγός στησίματος</button>' +
      '<button class="btn ghost" data-act="copyPrompt">' + ic('copy') + 'Αντιγραφή οδηγιών για το Claude</button>' +
      '<div class="small muted" style="line-height:1.45">Αν προσθέσεις κατηγορίες ή πορτοφόλια, ξαναντίγραψε τις οδηγίες και άλλαξε το «Κείμενο» στη Συντόμευση, για να τις ξέρει και το Claude.</div></div>';
    // Ασφάλεια
    h += '<div class="card glass"><h2 class="h2">Κλείδωμα</h2>';
    if (lock) {
      h += '<div class="small muted">Το app κλειδώνει με Face ID (και κωδικό για ώρα ανάγκης).</div><button class="btn danger" data-act="lockOff">' + (ui.confirm === 'lockOff' ? 'Σίγουρα; Πάτα ξανά' : 'Απενεργοποίηση κλειδώματος') + '</button>';
    } else if (ui.confirm === 'lockSetup') {
      h += '<form data-form="lockSetup" style="display:flex;flex-direction:column;gap:10px"><label class="field">Κωδικός ανάγκης (4–8 ψηφία, για όταν δεν δουλεύει το Face ID)<input id="pinNew" class="inp" inputmode="numeric" type="password" autocomplete="off" minlength="4" maxlength="8"></label>' +
        '<button class="btn primary" type="submit">' + ic('faceid') + 'Συνέχεια με Face ID</button></form>';
    } else {
      h += '<div class="small muted">Ζητάει Face ID κάθε φορά που ανοίγεις το app.</div><button class="btn primary" data-act="lockSetup">' + ic('faceid') + 'Ενεργοποίηση Face ID</button>';
    }
    h += '</div>';
    // Πορτοφόλια
    var balNow = C.walletBalances(state);
    h += '<div class="card glass"><h2 class="h2">Λογαριασμοί · πόσα έχεις τώρα</h2><div class="small muted" style="line-height:1.45">Γράψε το πραγματικό υπόλοιπο κάθε λογαριασμού. Από εδώ και πέρα το app το ενημερώνει μόνο του με κάθε καταγραφή.</div>' + state.wallets.map(function (w, i) {
      return '<div class="set-row">' + walletBadge(w.name, 28) + '<span class="grow">' + esc(w.name) + '</span><input class="inp" inputmode="decimal" data-ch="walletNow" data-i="' + i + '" value="' + esc(balNow[i].balance.toFixed(2).replace('.', ',')) + '" aria-label="Υπόλοιπο ' + esc(w.name) + '">' +
        (i > 1 ? '<button class="x" data-act="delWallet" data-i="' + i + '" aria-label="Διαγραφή">' + ic('x', 14) + '</button>' : '') + '</div>';
    }).join('') +
      '<form data-form="addWallet" style="display:flex;gap:8px"><input class="inp" id="newWallet" placeholder="Νέος κουμπαράς, π.χ. Ταξίδι" autocomplete="off"><button class="btn sm primary" type="submit" aria-label="Προσθήκη">' + ic('plus') + '</button></form></div>';
    // Κατηγορίες
    ['expense', 'income'].forEach(function (k) {
      h += '<div class="card glass"><h2 class="h2">Κατηγορίες ' + (k === 'expense' ? 'εξόδων' : 'εσόδων') + '</h2><div class="chips">' + state.categories[k].map(function (c, i) {
        return '<span class="chip">' + esc(c) + (c === 'Άλλο' ? '' : '<button data-act="delCat" data-k="' + k + '" data-i="' + i + '" aria-label="Διαγραφή ' + esc(c) + '" style="display:flex">' + ic('x', 13) + '</button>') + '</span>';
      }).join('') + '</div><form data-form="addCat" data-k="' + k + '" style="display:flex;gap:8px"><input class="inp" placeholder="Νέα κατηγορία" autocomplete="off"><button class="btn sm primary" type="submit" aria-label="Προσθήκη">' + ic('plus') + '</button></form></div>';
    });
    // Κανόνες
    var rules = Object.keys(state.rules);
    h += '<div class="card glass"><h2 class="h2">Διορθώσεις που έμαθα</h2>' + (rules.length ? rules.map(function (k) {
      var p = k.split('|');
      return '<div class="set-row"><span class="grow">«' + esc(p.slice(1).join('|')) + '» → ' + esc(state.rules[k]) + '</span><button class="x" data-act="delRule" data-k="' + esc(k) + '" aria-label="Ξέχνα το">' + ic('x', 14) + '</button></div>';
    }).join('') : '<div class="small muted">Όταν διορθώνεις μια κατηγορία, το app τη θυμάται εδώ.</div>') + '</div>';
    // Αυτόματη λήψη από GitHub
    var ib = state.settings.inbox || {};
    h += '<div class="card glass"><h2 class="h2">Αυτόματη λήψη (GitHub)</h2>' +
      '<div class="small ' + (state.settings.inboxErr ? '' : 'muted') + '" style="line-height:1.45' + (state.settings.inboxErr ? ';color:#ffbe5a' : '') + '">' +
      (inboxCfg() ? (state.settings.inboxErr ? esc(state.settings.inboxErr) : '✓ Ενεργή' + (state.settings.inboxLast ? ' · τελευταίος έλεγχος ' + esc(relTime(state.settings.inboxLast)) : ''))
        : 'Οι καταγραφές έρχονται μόνες τους μόλις ανοίγεις το app. Δες τον Οδηγό στησίματος, βήμα 5.') + '</div>' +
      '<form data-form="inbox" style="display:flex;flex-direction:column;gap:10px">' +
      '<label class="field">Repo (χρήστης/όνομα)<input id="ibRepo" autocapitalize="off" autocorrect="off" spellcheck="false" value="' + esc(ib.repo || 'georgeskount/oikonomika-inbox') + '"></label>' +
      '<label class="field">Αριθμός issue<input id="ibIssue" inputmode="numeric" value="' + esc(String(ib.issue || 1)) + '"></label>' +
      '<label class="field">Κλειδί (token)<input id="ibToken" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + (ib.token ? 'αποθηκευμένο · άφησέ το κενό για να μείνει' : 'github_pat_…') + '"></label>' +
      '<button class="btn primary" type="submit">' + ic('check') + 'Αποθήκευση & δοκιμή</button></form>' +
      (inboxCfg() ? '<button class="btn danger" data-act="inboxOff">' + (ui.confirm === 'inboxOff' ? 'Σίγουρα; Πάτα ξανά' : 'Απενεργοποίηση') + '</button>' : '') + '</div>';
    // Δεδομένα
    h += '<div class="card glass"><h2 class="h2">Δεδομένα</h2>' +
      '<div class="small muted">Τελευταίο backup: ' + (state.settings.lastBackup ? esc(relTime(state.settings.lastBackup)) : 'ποτέ') + '</div>' +
      '<button class="btn primary" data-act="backup">' + ic('backup') + 'Backup τώρα</button>' +
      '<button class="btn ghost" data-act="restore">' + ic('restore') + 'Επαναφορά από backup</button>' +
      '<button class="btn ghost" data-act="importFile">' + ic('file') + 'Εισαγωγή από το αρχείο (oikonomika.txt)</button>' +
      '<button class="btn ghost" data-act="importClip">' + ic('copy') + 'Εισαγωγή από το πρόχειρο</button>' +
      '<button class="btn danger" data-act="wipe">' + (ui.confirm === 'wipe' ? 'Σβήνονται ΟΛΑ. Πάτα ξανά για επιβεβαίωση' : 'Διαγραφή όλων των δεδομένων') + '</button></div>';
    h += '<div class="small muted" style="text-align:center">Οικονομικά · ' + state.tx.length + ' καταγραφές · όλα μένουν σε αυτό το κινητό</div>';
    var y = document.getElementById('sheet').scrollTop;
    var wasOpen = !document.getElementById('sheetWrap').hidden;
    openSheet(h);
    if (wasOpen) document.getElementById('sheet').scrollTop = y;
  }

  function openGuide() {
    state.settings.guideSeen = true; save();
    var code = function (s) { return '<span class="code">' + esc(s) + '</span>'; };
    var h = '<div class="h-row"><h2 class="h2" style="font-size:20px">Οδηγός στησίματος</h2><button class="x" data-act="close" aria-label="Κλείσιμο">' + ic('x', 16) + '</button></div>' +
      '<div class="small muted" style="line-height:1.5">Χρειάζεσαι το app <b>Claude</b> εγκατεστημένο και συνδεδεμένο. Οι ονομασίες των ενεργειών μπορεί να διαφέρουν λίγο· ψάξε με τη λέξη σε παρένθεση αν δεν βρίσκεις την ελληνική.</div>' +
      '<div class="card glass"><h2 class="h2">1 · Οι οδηγίες για το Claude</h2><div class="small muted">Θα τις χρειαστείς στο βήμα 3 της Συντόμευσης.</div>' +
      '<button class="btn primary" data-act="copyPrompt">' + ic('copy') + 'Αντιγραφή οδηγιών</button><pre class="prompt">' + esc(C.buildPrompt(state)) + '</pre></div>' +
      '<div class="card glass"><h2 class="h2">2 · Η Συντόμευση «' + SHORTCUT_NAME + '»</h2><div class="small muted">Συντομεύσεις → + → όνομα ' + code(SHORTCUT_NAME) + '. Πρόσθεσε με τη σειρά:</div><ol class="steps">' +
      '<li><b>Υπαγόρευση κειμένου</b> (Dictate Text). Γλώσσα: Ελληνικά. Διακοπή ακρόασης: Μετά από παύση.</li>' +
      '<li><b>Μορφοποίηση ημερομηνίας</b> (Format Date). Ημερομηνία: Τρέχουσα ημερομηνία. Μορφή: Προσαρμογή → ' + code("EEEE yyyy-MM-dd'T'HH:mm:ss") + '</li>' +
      '<li><b>Κείμενο</b> (Text). Επικόλλησε τις οδηγίες. Στο τέλος γράψε ' + code('ΤΩΡΑ: ') + ' και διάλεξε τη μεταβλητή «Μορφοποιημένη ημερομηνία». Άλλαξε γραμμή, γράψε ' + code('ΦΡΑΣΗ: ') + ' και διάλεξε «Υπαγορευμένο κείμενο».</li>' +
      '<li><b>Ask Claude</b>. Μήνυμα: η μεταβλητή «Κείμενο».</li>' +
      '<li><b>Αντικατάσταση κειμένου</b> (Replace Text) στην απάντηση του Claude. Ενεργοποίησε «Κανονική έκφραση». Εύρεση: ' + code('\\x60{3}(json)?|\\r?\\n') + ' Αντικατάσταση με: ένα κενό διάστημα.</li>' +
      '<li><b>Λήψη λεξικού από είσοδο</b> (Get Dictionary from Input) από το «Ενημερωμένο κείμενο».</li>' +
      '<li><b>Λήψη τιμής λεξικού</b> (Get Dictionary Value). Κλειδί: ' + code('summary') + '</li>' +
      '<li><b>Εμφάνιση ειδοποίησης</b> (Show Alert). Τίτλος: ' + code('Σωστό;') + ' Μήνυμα: «Τιμή λεξικού». Άφησε ενεργό το κουμπί «Ακύρωση».</li>' +
      '<li><b>Προσάρτηση σε αρχείο κειμένου</b> (Append to Text File). Κείμενο: «Ενημερωμένο κείμενο». Αρχείο: φάκελος Shortcuts, διαδρομή ' + code('oikonomika.txt') + '. Νέα γραμμή: ναι.</li>' +
      '</ol><div class="small muted" style="line-height:1.45">Τέλος. Αν είχες προσθέσει και «Λήψη αρχείου», «Λήψη κειμένου» και «Αντιγραφή στο πρόχειρο», μπορείς να τις σβήσεις: δεν χρειάζονται πια.</div></div>' +
      guideInbox(code) +
      '<div class="card glass"><h2 class="h2">3 · Κουμπί στην κλειδωμένη οθόνη</h2><ol class="steps">' +
      '<li>Κλείδωσε το κινητό, άναψε την οθόνη και πάτα παρατεταμένα πάνω της.</li>' +
      '<li><b>Προσαρμογή</b> → <b>Οθόνη κλειδώματος</b>.</li>' +
      '<li>Πάτα το − στον φακό (ή στην κάμερα) και μετά το +.</li>' +
      '<li>Ψάξε <b>Συντομεύσεις</b> → <b>Εκτέλεση συντόμευσης</b> → «' + SHORTCUT_NAME + '». Πάτα Τέλος.</li></ol></div>' +
      '<div class="card glass"><h2 class="h2">4 · Δοκιμή</h2><ol class="steps">' +
      '<li>Πάτα το κουμπί και πες «πήρα έναν καφέ 2,60».</li>' +
      '<li>Στο «Σωστό;» πάτα OK.</li>' +
      '<li>Άνοιξε αυτό το app → «Φέρε τα νέα από τη φωνή» → διάλεξε το ' + code('oikonomika.txt') + ' (iCloud Drive → Shortcuts).</li></ol>' +
      '<div class="small muted" style="line-height:1.45">Από τη δεύτερη φορά το iPhone ανοίγει κατευθείαν στον σωστό φάκελο. Το αρχείο κρατάει όλες τις καταγραφές· το app περνάει μόνο όσες λείπουν.</div></div>';
    openSheet(h);
  }

  // ---------- εισαγωγή ----------
  function handleImportText(text, src) {
    var res = C.importRecords(state, text || '', now());
    if (!res.found) {
      var peek = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 50);
      ui.importMsg = src === 'clip'
        ? { kind: 'warn', text: 'Δεν βρήκα καταγραφές στο πρόχειρο' + (peek ? ' (έχει: «' + peek + '…»)' : ' (είναι άδειο)') + '. Πάρ\' τες από το αρχείο.', fallback: true, src: 'clip' }
        : { kind: 'warn', text: 'Αυτό το αρχείο δεν έχει καταγραφές. Διάλεξε το oikonomika.txt από iCloud Drive → Shortcuts.', fallback: true };
      render(); popNote(); return;
    }
    save();
    if (!res.newRecords) ui.importMsg = { kind: 'ok', text: '✓ Όλα ενημερωμένα, καμία νέα καταγραφή.' };
    else {
      var n = res.added + res.pending, msg = n === 1 ? '✓ Πέρασε 1 καταγραφή' : '✓ Πέρασαν ' + n + ' καταγραφές';
      if (res.pending) msg += ' · ' + res.pending + ' θέλ' + (res.pending === 1 ? 'ει' : 'ουν') + ' κατηγορία';
      if (res.commands) msg += ' · ' + res.commands + (res.commands === 1 ? ' εντολή' : ' εντολές');
      if (res.empty) msg += ' · ' + res.empty + ' που δεν κατάλαβε';
      ui.importMsg = { kind: 'ok', text: msg };
    }
    var wasHome = ui.tab === 'home';
    ui.tab = 'home';
    render(wasHome ? {} : { enter: true, dir: -1 });
    popNote();
    setTimeout(function () {
      if (!(ui.importMsg && ui.importMsg.kind === 'ok')) return;
      var n = document.querySelector('#view .note.ok');
      var go = function () { ui.importMsg = null; if (ui.tab === 'home') render(); };
      if (n && ui.tab === 'home') animateOut(n, go); else go();
    }, 8000);
  }
  function popNote() {
    anim(document.querySelector('#view .note'), [{ opacity: 0, transform: 'translateY(-8px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: SPRING });
  }
  function doImport() {
    var ic0 = document.querySelector('#view .import .ic');
    anim(ic0, [{ transform: 'scale(1)' }, { transform: 'scale(.82)' }, { transform: 'scale(1)' }], { duration: 380, easing: SPRING });
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      ui.importMsg = { kind: 'warn', text: 'Δεν μπορώ να διαβάσω το πρόχειρο εδώ.', fallback: true, src: 'clip' }; render(); return;
    }
    navigator.clipboard.readText().then(function (t) { handleImportText(t, 'clip'); }, function () {
      ui.importMsg = { kind: 'warn', text: 'Δεν δόθηκε άδεια για το πρόχειρο. Πάτα ξανά και μετά «Επικόλληση».', fallback: true, src: 'clip' }; render();
    });
  }
  function readFile(input, cb) {
    var f = input.files && input.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () { cb(String(r.result || '')); input.value = ''; };
    r.readAsText(f);
  }

  // ---------- αυτόματη λήψη από ιδιωτικό GitHub («γραμματοκιβώτιο») ----------
  // Η Συντόμευση αφήνει κάθε καταγραφή ως σχόλιο σε ένα issue ιδιωτικού repo.
  // Το app τα τραβάει μόλις ανοίγει, τα περνάει, και μετά τα σβήνει από το GitHub.
  var inboxBusy = false;
  function inboxCfg() { var c = state.settings.inbox; return c && c.repo && c.token && c.issue ? c : null; }
  function gh(path, method) {
    var c = inboxCfg();
    return fetch('https://api.github.com/repos/' + c.repo + path, {
      method: method || 'GET', cache: 'no-store',
      headers: { 'Authorization': 'Bearer ' + c.token, 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
    });
  }
  function importSub() {
    if (inboxCfg()) {
      if (inboxBusy) return 'Φέρνω τα νέα από το GitHub…';
      if (state.settings.inboxErr) return '⚠︎ ' + state.settings.inboxErr;
      return 'Έρχονται αυτόματα' + (state.settings.inboxLast ? ' · έλεγχος ' + relTime(state.settings.inboxLast) : '') + ' · πάτα για ανανέωση';
    }
    return state.settings.lastImport ? 'Τελευταία φορά: ' + relTime(state.settings.lastImport) + ' · διάλεξε το oikonomika.txt' : 'Πάτα και διάλεξε το oikonomika.txt';
  }
  function refreshImportSub() {
    var el = document.querySelector('#view .import .t span');
    if (el) el.textContent = importSub();
    var icn = document.querySelector('#view .import .ic');
    if (icn) icn.style.animation = inboxBusy ? 'breathe 1.2s ease-in-out infinite' : '';
  }
  function inboxErrText(code) {
    if (code === 401 || code === 403) return 'Το κλειδί του GitHub δεν δουλεύει (ίσως έληξε). Φτιάξε καινούριο και βάλ\' το στις Ρυθμίσεις.';
    if (code === 404) return 'Δεν βρέθηκε το repo ή το issue στο GitHub. Έλεγξε τις Ρυθμίσεις.';
    return 'Δεν μπόρεσα να συνδεθώ στο GitHub. Θα ξαναδοκιμάσω μόλις ανοίξεις το app.';
  }
  function fetchInbox(manual) {
    var c = inboxCfg();
    if (!c || inboxBusy) return Promise.resolve(null);
    if (navigator.onLine === false) {
      if (manual) { ui.importMsg = { kind: 'warn', text: 'Δεν υπάρχει internet. Οι καταγραφές σε περιμένουν στο GitHub και θα έρθουν μόλις συνδεθείς.' }; render(); popNote(); }
      return Promise.resolve(null);
    }
    inboxBusy = true; refreshImportSub();
    var all = [];
    function page(n) {
      return gh('/issues/' + c.issue + '/comments?per_page=100&page=' + n).then(function (r) {
        if (!r.ok) throw r.status;
        return r.json();
      }).then(function (arr) {
        all = all.concat(arr || []);
        if (arr && arr.length === 100 && n < 10) return page(n + 1);
      });
    }
    var result = null;
    return page(1).then(function () {
      var mine = all.filter(function (cm) { return C.parseQueue(cm.body || '').length; });
      if (!mine.length) { if (manual) ui.importMsg = { kind: 'ok', text: '✓ Όλα ενημερωμένα, καμία νέα καταγραφή.' }; return; }
      var text = mine.map(function (cm) { return String(cm.body || '').replace(/\r?\n/g, ' '); }).join('\n');
      var res = C.importRecords(state, text, now());
      result = res;
      if (!save()) throw 'save';                     // αν δεν σώθηκε, ΔΕΝ σβήνουμε τίποτα από το GitHub
      if (res.newRecords) ui.importMsg = { kind: 'ok', text: importMsgText(res) };
      else if (manual) ui.importMsg = { kind: 'ok', text: '✓ Όλα ενημερωμένα, καμία νέα καταγραφή.' };
      // σβήσιμο από το GitHub (όσα δεν σβηστούν, θα αγνοηθούν την επόμενη φορά ως ήδη περασμένα)
      return Promise.all(mine.map(function (cm) { return gh('/issues/comments/' + cm.id, 'DELETE').catch(function () {}); }));
    }).then(function () {
      state.settings.inboxLast = new Date().toISOString(); state.settings.inboxErr = null; save();
    }, function (err) {
      if (err === 'save') return;
      state.settings.inboxErr = inboxErrText(typeof err === 'number' ? err : 0); save();
      if (manual || err === 401 || err === 403 || err === 404) ui.importMsg = { kind: 'warn', text: state.settings.inboxErr };
    }).then(function () {
      inboxBusy = false;
      if (ui.tab === 'home' && document.getElementById('sheetWrap').hidden) {
        if (result && result.newRecords) { render(); popNote(); scheduleNoteHide(); }
        else if (ui.importMsg) { render(); popNote(); scheduleNoteHide(); }
        else refreshImportSub();
      } else if (result && result.newRecords) {
        toast(importMsgText(result));
      }
      return result;
    });
  }
  function testInbox() {
    var c = inboxCfg();
    if (!c) return;
    toast('Δοκιμή σύνδεσης…');
    gh('/issues/' + c.issue).then(function (r) {
      if (!r.ok) throw r.status;
      state.settings.inboxErr = null; save();
      toast('✓ Συνδέθηκε με το GitHub');
      openSettings();
      fetchInbox(false);
    }).catch(function (code) {
      state.settings.inboxErr = inboxErrText(typeof code === 'number' ? code : 0); save();
      openSettings(); toast('Δεν συνδέθηκε');
    });
  }
  function guideInbox(code) {
    var ib = state.settings.inbox || {}, repo = ib.repo || 'georgeskount/oikonomika-inbox', issue = ib.issue || 1;
    return '<div class="card glass"><h2 class="h2">5 · Αυτόματη λήψη (GitHub)</h2><div class="small muted" style="line-height:1.45">Μία φορά. Μετά οι καταγραφές μπαίνουν μόνες τους όποτε ανοίγεις το app.</div><ol class="steps">' +
      '<li>Φτιάξε <b>ιδιωτικό</b> repo με όνομα ' + code('oikonomika-inbox') + ' (github.com/new → Private → Create).</li>' +
      '<li>Μέσα στο repo: <b>Issues → New issue</b>, τίτλος ' + code('Inbox') + ' → Create. Θα γίνει το #1.</li>' +
      '<li>Κλειδί: GitHub → Settings → Developer settings → Personal access tokens → <b>Fine-grained tokens</b> → Generate new token. Repository access: <b>Only select repositories</b> → oikonomika-inbox. Permissions → <b>Issues: Read and write</b>. Generate → αντέγραψέ το.</li>' +
      '<li>Εδώ στο app: ⚙︎ → Αυτόματη λήψη → επικόλλησε το κλειδί → <b>Αποθήκευση & δοκιμή</b>.</li>' +
      '<li>Στη Συντόμευση, <b>μετά</b> την «Προσάρτηση», πρόσθεσε <b>Λήψη περιεχομένων URL</b> (Get Contents of URL):<br>URL: ' + code('https://api.github.com/repos/' + repo + '/issues/' + issue + '/comments') +
      '<br>Μέθοδος: <b>POST</b><br>Κεφαλίδες: ' + code('Authorization') + ' = ' + code('Bearer ΤΟ_ΚΛΕΙΔΙ') + ' και ' + code('Accept') + ' = ' + code('application/vnd.github+json') +
      '<br>Σώμα αιτήματος: <b>JSON</b> → πεδίο ' + code('body') + ' (Κείμενο) = «Ενημερωμένο κείμενο».</li></ol>' +
      '<div class="small muted" style="line-height:1.45">Το κλειδί δεν μπαίνει ποτέ στο backup. Μην μοιραστείς τη Συντόμευση με κανέναν, γιατί το περιέχει.</div></div>';
  }
  function importMsgText(res) {
    var n = res.added + res.pending, msg = n === 1 ? '✓ Ήρθε 1 καταγραφή' : '✓ Ήρθαν ' + n + ' καταγραφές';
    if (res.pending) msg += ' · ' + res.pending + ' θέλ' + (res.pending === 1 ? 'ει' : 'ουν') + ' κατηγορία';
    if (res.commands) msg += ' · ' + res.commands + (res.commands === 1 ? ' εντολή' : ' εντολές');
    if (res.empty) msg += ' · ' + res.empty + ' που δεν κατάλαβε';
    return msg;
  }
  var noteT = null;
  function scheduleNoteHide() {
    clearTimeout(noteT);
    noteT = setTimeout(function () {
      if (!(ui.importMsg && ui.importMsg.kind === 'ok')) return;
      var n = document.querySelector('#view .note.ok');
      var go = function () { ui.importMsg = null; if (ui.tab === 'home') render(); };
      if (n && ui.tab === 'home') animateOut(n, go); else go();
    }, 8000);
  }

  // ---------- backup ----------
  function markBackup() { state.settings.lastBackup = new Date().toISOString(); save(); render(); }
  function doBackup() {
    var copy = JSON.parse(JSON.stringify(state));
    if (copy.settings.inbox) delete copy.settings.inbox.token; // το κλειδί δεν μπαίνει ποτέ σε backup
    var data = JSON.stringify({ app: 'oikonomika', v: 1, exportedAt: new Date().toISOString(), state: copy });
    var name = 'oikonomika-backup-' + todayYmd() + '.json';
    var file;
    try { file = new File([data], name, { type: 'application/json' }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'Backup Οικονομικά' }).then(function () { markBackup(); toast('✓ Backup έτοιμο'); }, function (e) {
        if (e && e.name !== 'AbortError') downloadBlob(data, name);
      });
      return;
    }
    downloadBlob(data, name);
  }
  function downloadBlob(data, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    markBackup(); toast('✓ Backup κατέβηκε');
  }
  function doRestore(text) {
    try {
      var o = JSON.parse(text);
      var s = o && o.state ? o.state : o;
      if (!s || !Array.isArray(s.tx)) throw new Error('bad');
      var lock = state.settings.lock, inbox = state.settings.inbox;
      state = C.migrate(s);
      state.settings.lock = lock; // το κλείδωμα και το κλειδί ανήκουν σε αυτή τη συσκευή
      state.settings.inbox = inbox;
      save(); closeSheet(); ui.tab = 'home'; render();
      toast('✓ Επαναφέρθηκαν ' + state.tx.length + ' καταγραφές');
    } catch (e) { toast('Αυτό δεν είναι αρχείο backup του app'); }
  }

  // ---------- κλείδωμα (Face ID) ----------
  function rand(n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return a; }
  function b64(buf) { var s = '', a = new Uint8Array(buf); for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function sha(s) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('oik:' + s)).then(b64); }

  function setupLock(pin) {
    if (!window.PublicKeyCredential || !navigator.credentials) { toast('Το Face ID δεν υποστηρίζεται εδώ'); return; }
    navigator.credentials.create({ publicKey: {
      challenge: rand(32), rp: { name: 'Οικονομικά', id: location.hostname },
      user: { id: rand(16), name: 'oikonomika', displayName: 'Οικονομικά' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
      timeout: 60000, attestation: 'none'
    } }).then(function (cred) {
      return sha(pin).then(function (ph) {
        state.settings.lock = { credId: b64(cred.rawId), pin: ph };
        save(); ui.confirm = null; toast('✓ Το Face ID ενεργοποιήθηκε'); openSettings();
      });
    }).catch(function () { toast('Το Face ID δεν ενεργοποιήθηκε'); });
  }
  function showLock() {
    var el = document.getElementById('lock');
    el.innerHTML = '<div class="face g-accent">' + ic('faceid', 40) + '</div><h1 class="title" style="font-size:24px">Οικονομικά</h1>' +
      '<button class="btn primary" style="max-width:300px" data-act="unlock">' + ic('faceid') + 'Ξεκλείδωμα με Face ID</button>' +
      '<form data-form="pin"><input id="pinIn" class="inp" inputmode="numeric" type="password" placeholder="ή κωδικός ανάγκης" autocomplete="off" aria-label="Κωδικός ανάγκης"><button class="btn sm ghost" type="submit">OK</button></form>';
    el.hidden = false; ui.locked = true;
  }
  function unlocked() {
    var el = document.getElementById('lock');
    ui.locked = false;
    var a = anim(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.06)' }], { duration: 320, easing: EASE, fill: 'forwards' });
    var done = function () { el.hidden = true; if (a) a.cancel(); };
    if (a) a.onfinish = done; else done();
    render({ enter: true });
    fetchInbox(false);
  }
  function doUnlock() {
    var l = state.settings.lock;
    if (!l) return unlocked();
    navigator.credentials.get({ publicKey: {
      challenge: rand(32), rpId: location.hostname, userVerification: 'required', timeout: 60000,
      allowCredentials: [{ type: 'public-key', id: unb64(l.credId), transports: ['internal', 'hybrid'] }]
    } }).then(unlocked, function () { toast('Δεν έγινε ξεκλείδωμα. Δοκίμασε ξανά ή βάλε τον κωδικό.'); });
  }

  // ---------- χειριστές ----------
  var ACT = {
    tab: function (el) { goTab(el.dataset.tab); },
    month: function (el) {
      var m = C.addMonths(ui.month, +el.dataset.d);
      if (m > curYm()) return;
      ui.month = m; ui.catFilter = null; window.scrollTo(0, 0); render({ enter: true, dir: +el.dataset.d });
    },
    period: function (el) { ui.period = el.dataset.v; render({ redraw: true }); },
    day: function (el) { ui.weekDay = +el.dataset.i; render(); },
    cat: function (el) { ui.catFilter = ui.catFilter === el.dataset.name ? null : el.dataset.name; render(); },
    import: function () {
      anim(document.querySelector('#view .import .ic'), [{ transform: 'scale(1)' }, { transform: 'scale(.82)' }, { transform: 'scale(1)' }], { duration: 380, easing: SPRING });
      if (inboxCfg()) fetchInbox(true); else document.getElementById('fileImport').click();
    },
    inboxOff: function () {
      if (ui.confirm !== 'inboxOff') { ui.confirm = 'inboxOff'; openSettings(); return; }
      state.settings.inbox = null; state.settings.inboxErr = null; ui.confirm = null; save(); openSettings(); render(); toast('Η αυτόματη λήψη απενεργοποιήθηκε');
    },
    importFile: function () { document.getElementById('fileImport').click(); },
    importClip: function () { closeSheet(); doImport(); },
    walletImg: function (el) { ui.iconIdx = +el.dataset.i; document.getElementById('fileIcon').click(); },
    walletImgDel: function (el) {
      var w = state.wallets[+el.dataset.i]; if (!w) return;
      delete w.img; save(); render(); openWallet(w.name); toast('Το εικονίδιο επανήλθε');
    },
    resolve: function (el) {
      var pid = el.dataset.pid, name = el.dataset.name;
      animateOut(el.closest('.card'), function () {
        var tx = C.resolvePending(state, pid, name, true);
        if (tx) { save(); toast('✓ ' + (tx.note || tx.category) + ' → ' + tx.category); render(); }
      });
    },
    pendingOther: function (el) { openPendingTx(el.dataset.pid); },
    pendingDrop: function (el) { var pid = el.dataset.pid; animateOut(el.closest('.card'), function () { C.dismissPending(state, pid); save(); render(); toast('Απορρίφθηκε'); }); },
    edit: function (el) { openTx(el.dataset.id); },
    mic: openMic,
    runShortcut: function () { closeSheet(); location.href = 'shortcuts://run-shortcut?name=' + encodeURIComponent(SHORTCUT_NAME); },
    manual: openNewTx,
    newTransfer: function (el) {
      var other = state.wallets.map(function (w) { return w.name; }).filter(function (n) { return n !== el.dataset.name; })[0];
      ui.form = { type: 'transfer', amount: null, note: '', date: todayYmd(), wallet: el.dataset.name, to: other };
      renderTxSheet();
    },
    ftype: function (el) {
      readForm(); var f = ui.form; f.type = el.dataset.v;
      if (f.type !== 'transfer' && !C.findCat(state, f.type, f.category)) f.category = null;
      renderTxSheet();
    },
    delTx: function () {
      if (ui.confirm !== 'del') { ui.confirm = 'del'; readForm(); renderTxSheet(); return; }
      C.deleteTx(state, ui.form.id); save(); closeSheet(); render(); toast('Διαγράφηκε');
    },
    wallet: function (el) { openWallet(el.dataset.name); },
    settings: openSettings,
    guide: function () { openGuide(); },
    copyPrompt: function () {
      var txt = C.buildPrompt(state);
      (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt) : Promise.reject()).then(
        function () { toast('✓ Αντιγράφηκαν οι οδηγίες'); },
        function () { toast('Δεν αντιγράφηκε· κράτα πατημένο το κείμενο για αντιγραφή'); });
    },
    backup: doBackup,
    restore: function () { document.getElementById('fileRestore').click(); },
    wipe: function () {
      if (ui.confirm !== 'wipe') { ui.confirm = 'wipe'; openSettings(); return; }
      var lock = state.settings.lock, inbox = state.settings.inbox;
      state = C.defaultState(); state.settings.lock = lock; state.settings.inbox = inbox; save(); closeSheet(); render(); toast('Όλα διαγράφηκαν');
    },
    lockSetup: function () { ui.confirm = 'lockSetup'; openSettings(); },
    lockOff: function () {
      if (ui.confirm !== 'lockOff') { ui.confirm = 'lockOff'; openSettings(); return; }
      state.settings.lock = null; ui.confirm = null; save(); openSettings(); toast('Το κλείδωμα απενεργοποιήθηκε');
    },
    delWallet: function (el) {
      var i = +el.dataset.i, w = state.wallets[i];
      var used = state.tx.some(function (t) { return t.wallet === w.name || t.to === w.name; });
      if (used) { toast('Έχει κινήσεις· δεν διαγράφεται'); return; }
      state.wallets.splice(i, 1); save(); openSettings(); render();
    },
    delCat: function (el) { state.categories[el.dataset.k].splice(+el.dataset.i, 1); save(); openSettings(); },
    delRule: function (el) { delete state.rules[el.dataset.k]; save(); openSettings(); },
    unlock: doUnlock,
    close: closeSheet,
    sheetBg: function (el, e) { if (e.target === el) closeSheet(); }
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    var f = ACT[el.dataset.act];
    if (f) { if (el.tagName === 'A') e.preventDefault(); f(el, e); }
  });

  var FORMS = {
    tx: function () {
      readForm(); var f = ui.form;
      if (f.type !== 'transfer' && !String(f.category || '').trim()) { toast('Γράψε όνομα κατηγορίας'); return; }
      if (f.pid) {
        var p = state.pending.filter(function (x) { return x.pid === f.pid; })[0];
        if (!p) { closeSheet(); return; }
        var amount = C.toAmount(f.amount);
        if (!(amount > 0)) { toast('Βάλε ποσό μεγαλύτερο από 0'); return; }
        Object.assign(p.tx, { amount: amount, note: String(f.note || '').trim() || null, date: f.date, wallet: f.wallet });
        C.resolvePending(state, f.pid, f.category, f.remember);
      } else {
        var r = C.upsertTx(state, { id: f.id, type: f.type, amount: f.amount, note: f.note, category: f.category, date: f.date, wallet: f.wallet, to: f.to }, f.remember);
        if (r.error) { toast(r.error); return; }
      }
      save(); closeSheet(); render(); toast('✓ Αποθηκεύτηκε');
    },
    inbox: function () {
      var repo = (document.getElementById('ibRepo').value || '').trim().replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '');
      var issue = parseInt(document.getElementById('ibIssue').value, 10);
      var token = (document.getElementById('ibToken').value || '').trim();
      var old = state.settings.inbox || {};
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { toast('Γράψε το repo ως χρήστης/όνομα'); return; }
      if (!(issue > 0)) { toast('Λάθος αριθμός issue'); return; }
      if (!token && !old.token) { toast('Επικόλλησε το κλειδί (token)'); return; }
      state.settings.inbox = { repo: repo, issue: issue, token: token || old.token };
      state.settings.inboxErr = null; save(); testInbox();
    },
    walletNow: function (form) {
      var raw = String(form.querySelector('input').value).trim(), neg = /^[-−]/.test(raw);
      var n = C.toAmount(raw.replace(/^[-−]/, ''));
      if (!isFinite(n)) { toast('Γράψε ένα ποσό'); return; }
      var i = +form.dataset.i;
      C.setWalletBalance(state, i, neg ? -n : n); save(); render();
      openWallet(state.wallets[i].name); toast('✓ Ενημερώθηκε');
    },
    addWallet: function (form) {
      var v = form.querySelector('input').value.trim();
      if (!v) return;
      if (C.findWallet(state, v) && C.norm(C.findWallet(state, v)) === C.norm(v)) { toast('Υπάρχει ήδη'); return; }
      state.wallets.push({ name: C.cleanName(v), initial: 0 }); save(); openSettings(); render();
    },
    addCat: function (form) {
      var v = form.querySelector('input').value.trim(), k = form.dataset.k;
      if (!v) return;
      if (C.findCat(state, k, v)) { toast('Υπάρχει ήδη'); return; }
      C.ensureCat(state, k, v); save(); openSettings();
    },
    lockSetup: function () {
      var pin = (document.getElementById('pinNew').value || '').trim();
      if (!/^\d{4,8}$/.test(pin)) { toast('Ο κωδικός θέλει 4–8 ψηφία'); return; }
      setupLock(pin);
    },
    pin: function () {
      var v = (document.getElementById('pinIn').value || '').trim();
      var l = state.settings.lock;
      if (!l) return unlocked();
      sha(v).then(function (h) { if (h === l.pin) unlocked(); else toast('Λάθος κωδικός'); });
    }
  };
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    var h = FORMS[f.dataset.form];
    if (h) h(f);
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.dataset && el.dataset.ch === 'walletNow') {
      var raw = String(el.value).trim(), neg = /^[-−]/.test(raw);
      var n = C.toAmount(raw.replace(/^[-−]/, ''));
      if (isFinite(n)) { C.setWalletBalance(state, +el.dataset.i, neg ? -n : n); save(); render(); toast('✓ ' + state.wallets[+el.dataset.i].name + ': ' + money(neg ? -n : n)); }
    }
    if (el.id === 'fCat') {
      var w = document.getElementById('fNewWrap');
      if (w) w.hidden = el.value !== '__new';
    }
  });
  document.getElementById('fileImport').addEventListener('change', function (e) { readFile(e.target, function (t) { closeSheet(); handleImportText(t, 'file'); }); });
  document.getElementById('fileRestore').addEventListener('change', function (e) { readFile(e.target, doRestore); });
  // φωτογραφία εικονιδίου: κόβεται τετράγωνη 128×128 και μένει μόνο στο κινητό
  document.getElementById('fileIcon').addEventListener('change', function (e) {
    var input = e.target, f = input.files && input.files[0], w = state.wallets[ui.iconIdx];
    if (!f || !w) return;
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        var S = 128, cv = document.createElement('canvas'); cv.width = S; cv.height = S;
        var k = Math.max(S / img.width, S / img.height), dw = img.width * k, dh = img.height * k;
        cv.getContext('2d').drawImage(img, (S - dw) / 2, (S - dh) / 2, dw, dh);
        try { w.img = cv.toDataURL('image/png'); save(); render(); openWallet(w.name); toast('✓ Νέο εικονίδιο'); }
        catch (err) { toast('Δεν μπόρεσα να χρησιμοποιήσω αυτή την εικόνα'); }
        input.value = '';
      };
      img.onerror = function () { toast('Δεν μπόρεσα να ανοίξω αυτή την εικόνα'); input.value = ''; };
      img.src = String(r.result);
    };
    r.readAsDataURL(f);
  });

  // κλείδωμα όταν γυρνάς στο app μετά από λίγο
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) ui.hiddenAt = Date.now();
    else {
      if (state.settings.lock && !ui.locked && ui.hiddenAt && Date.now() - ui.hiddenAt > LOCK_AFTER_MS) showLock();
      render();
      if (!ui.locked) fetchInbox(false);
    }
  });

  // ---------- εκκίνηση ----------
  document.querySelectorAll('[data-icon]').forEach(function (el) {
    el.outerHTML = ic(el.dataset.icon, +(el.dataset.size || 19));
  });
  document.addEventListener('touchstart', function () {}, { passive: true }); // ενεργοποιεί το :active στο iOS
  if (state.settings.lock) { showLock(); render(); } else { render({ enter: true }); fetchInbox(false); }
  window.addEventListener('online', function () { if (!ui.locked) fetchInbox(false); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
})();
