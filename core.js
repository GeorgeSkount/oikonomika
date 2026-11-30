/* Οικονομικά — λογική (χωρίς UI). Τρέχει στον browser και σε node για τεστ. */
(function (root) {
  'use strict';

  var MONTHS_NOM = ['Ιανουάριος', 'Φεβρουάριος', 'Μάρτιος', 'Απρίλιος', 'Μάιος', 'Ιούνιος', 'Ιούλιος', 'Αύγουστος', 'Σεπτέμβριος', 'Οκτώβριος', 'Νοέμβριος', 'Δεκέμβριος'];
  var MONTHS_GEN = ['Ιανουαρίου', 'Φεβρουαρίου', 'Μαρτίου', 'Απριλίου', 'Μαΐου', 'Ιουνίου', 'Ιουλίου', 'Αυγούστου', 'Σεπτεμβρίου', 'Οκτωβρίου', 'Νοεμβρίου', 'Δεκεμβρίου'];
  var MONTHS_SHORT = ['Ιαν', 'Φεβ', 'Μαρ', 'Απρ', 'Μάι', 'Ιουν', 'Ιουλ', 'Αυγ', 'Σεπ', 'Οκτ', 'Νοε', 'Δεκ'];
  var DAYS = ['Κυριακή', 'Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο'];
  var DAYS2 = ['Κυ', 'Δε', 'Τρ', 'Τε', 'Πε', 'Πα', 'Σα'];
  var DAYS3 = ['Κυρ', 'Δευ', 'Τρί', 'Τετ', 'Πέμ', 'Παρ', 'Σάβ'];

  var DEFAULT_CATEGORIES = {
    expense: ['Σούπερ μάρκετ', 'Φαγητό', 'Καφές', 'Βενζίνη', 'Μεταφορές', 'Λογαριασμοί', 'Ψώνια', 'Ρούχα', 'Ηλεκτρονικά', 'Υγεία', 'Διασκέδαση', 'Σπίτι', 'Συνδρομές', 'Δώρα', 'Άλλο'],
    income: ['Μισθός', 'Πληρωμές εργασίας', 'Δώρα', 'Επιστροφές', 'Άλλο']
  };
  var DEFAULT_WALLETS = [{ name: 'Πορτοφόλι', initial: 0 }, { name: 'Στην άκρη', initial: 0 }, { name: 'Εθνική', initial: 0 }, { name: 'Eurobank', initial: 0 }];
  var STATE_VERSION = 2;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function defaultState() {
    return {
      v: STATE_VERSION,
      tx: [],
      pending: [],
      categories: clone(DEFAULT_CATEGORIES),
      wallets: clone(DEFAULT_WALLETS),
      rules: {},
      imported: {},
      settings: { lock: null, lastBackup: null, lastImport: null, guideSeen: false }
    };
  }

  function migrate(s) {
    var d = defaultState();
    if (!s || typeof s !== 'object') return d;
    Object.keys(d).forEach(function (k) { if (s[k] === undefined || s[k] === null) s[k] = d[k]; });
    Object.keys(d.settings).forEach(function (k) { if (!(k in s.settings)) s.settings[k] = d.settings[k]; });
    if (!s.categories.expense) s.categories.expense = d.categories.expense;
    if (!s.categories.income) s.categories.income = d.categories.income;
    if (!Array.isArray(s.wallets) || !s.wallets.length) s.wallets = d.wallets;
    // v2: πρόσθεσε τους τραπεζικούς λογαριασμούς μία φορά (αν τους σβήσεις αργότερα, δεν ξαναμπαίνουν)
    if (!(s.v >= 2)) {
      ['Εθνική', 'Eurobank'].forEach(function (n) {
        var has = s.wallets.some(function (w) { return norm(w.name) === norm(n); });
        if (!has) s.wallets.push({ name: n, initial: 0 });
      });
      s.v = 2;
    }
    return s;
  }

  // ---------- κείμενο ----------
  function norm(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/ς/g, 'σ').replace(/\s+/g, ' ').trim();
  }
  function cleanName(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }
  function hash(str) {
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(16);
  }
  var _uidN = 0;
  function uid() { _uidN = (_uidN + 1) % 1e6; return Date.now().toString(36) + _uidN.toString(36) + Math.random().toString(36).slice(2, 6); }

  // ---------- ημερομηνίες ----------
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (isNaN(d) || d.getMonth() !== +m[2] - 1) return null;
    return d;
  }
  function parseAt(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(String(s || '').trim());
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
    return isNaN(d) ? null : d;
  }
  function ym(s) { return String(s).slice(0, 7); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function addMonths(ymStr, n) {
    var p = ymStr.split('-').map(Number);
    var d = new Date(p[0], p[1] - 1 + n, 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }
  function weekStart(d) { var wd = (d.getDay() + 6) % 7; return addDays(d, -wd); }
  function daysInMonth(ymStr) { var p = ymStr.split('-').map(Number); return new Date(p[0], p[1], 0).getDate(); }

  // ---------- ποσά ----------
  function round2(n) { return Math.round(n * 100) / 100; }
  function toAmount(v) {
    if (typeof v === 'number') return isFinite(v) ? round2(v) : NaN;
    if (typeof v !== 'string') return NaN;
    var s = v.replace(/[€\s]/g, '').replace(/ευρω|ευρώ/gi, '');
    if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
    var n = parseFloat(s);
    return isFinite(n) ? round2(n) : NaN;
  }
  var NF = null;
  function fmtMoney(n, sign) {
    if (!NF) NF = new Intl.NumberFormat('el-GR', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' });
    var s;
    try { s = NF.format(Math.abs(n)); } catch (e) { s = Math.abs(n).toFixed(2).replace('.', ','); }
    s += '\u00a0€'; // αδιάσπαστο κενό: το € δεν πέφτει ποτέ μόνο του σε νέα γραμμή
    if (Math.abs(n) < 0.005) return s;
    if (sign === '+') return '+' + s;
    if (sign === '-') return '−' + s;
    return (n < 0 ? '−' : '') + s;
  }

  // ---------- κατηγορίες / πορτοφόλια ----------
  function findCat(state, kind, name) {
    var n = norm(name);
    if (!n) return null;
    var list = state.categories[kind] || [];
    for (var i = 0; i < list.length; i++) if (norm(list[i]) === n) return list[i];
    return null;
  }
  function ensureCat(state, kind, name) {
    var f = findCat(state, kind, name);
    if (f) return f;
    var c = cleanName(name);
    if (!c) return null;
    var list = state.categories[kind];
    var other = list.indexOf('Άλλο');
    if (other >= 0) list.splice(other, 0, c); else list.push(c);
    return c;
  }
  var WALLET_ALIASES = { 'γιουρομπανκ': 'eurobank', 'γιουρο μπανκ': 'eurobank', 'euro bank': 'eurobank', 'εθνικη τραπεζα': 'εθνικη', 'nbg': 'εθνικη', 'ετε': 'εθνικη' };
  function findWallet(state, name) {
    var n = norm(name);
    if (!n) return null;
    n = n.replace(/^(η |τη |την |στη |στην |απο τη |απο την )/, '');
    if (WALLET_ALIASES[n]) n = WALLET_ALIASES[n];
    for (var i = 0; i < state.wallets.length; i++) if (norm(state.wallets[i].name) === n) return state.wallets[i].name;
    // «άκρη» → «Στην άκρη», «πορτοφολι μου» → «Πορτοφόλι»
    for (var j = 0; j < state.wallets.length; j++) {
      var w = norm(state.wallets[j].name);
      if (n.indexOf(w) >= 0 || w.indexOf(n) >= 0) return state.wallets[j].name;
    }
    return null;
  }
  function ensureWallet(state, name) {
    var f = findWallet(state, name);
    if (f) return f;
    var c = cleanName(name);
    if (!c) return null;
    state.wallets.push({ name: c, initial: 0 });
    return c;
  }
  function ruleKey(kind, note) { return kind + '|' + norm(note); }

  // ---------- ανάγνωση ουράς ----------
  function extractObjects(text) {
    var out = [], depth = 0, start = -1, inStr = false, esc = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      // Κάθε καταγραφή είναι σε δική της γραμμή: μια σπασμένη γραμμή δεν επηρεάζει τις επόμενες.
      if (c === '\n') { depth = 0; start = -1; inStr = false; esc = false; continue; }
      if (inStr) {
        if (esc) esc = false;
        else if (c === '\\') esc = true;
        else if (c === '"') inStr = false;
        continue;
      }
      if (c === '"') { if (depth > 0) inStr = true; continue; }
      if (c === '{') { if (depth === 0) start = i; depth++; }
      else if (c === '}' && depth > 0) {
        depth--;
        if (depth === 0 && start >= 0) { out.push(text.slice(start, i + 1)); start = -1; }
      }
    }
    var objs = [];
    out.forEach(function (s) {
      try { var o = JSON.parse(s); if (o && typeof o === 'object' && !Array.isArray(o)) objs.push(o); } catch (e) { /* σπασμένη γραμμή: αγνοείται */ }
    });
    return objs;
  }
  function parseQueue(text) {
    text = String(text || '').replace(/[“”]/g, '"');
    return extractObjects(text).filter(function (o) {
      return Array.isArray(o.items) || Array.isArray(o.commands) || typeof o.said === 'string';
    });
  }
  function recordId(r) {
    if (r.id) return String(r.id);
    return 'r' + hash(String(r.at || '') + '|' + String(r.said || '') + '|' + JSON.stringify(r.items || []) + JSON.stringify(r.commands || []));
  }
  function normType(t) {
    var n = norm(t);
    if (['expense', 'εξοδο', 'εξοδα', 'spend', 'spending'].indexOf(n) >= 0) return 'expense';
    if (['income', 'εσοδο', 'εσοδα', 'earn'].indexOf(n) >= 0) return 'income';
    if (['transfer', 'μεταφορα', 'move'].indexOf(n) >= 0) return 'transfer';
    return null;
  }

  var _seq = 0;
  function nextCreated() { _seq = (_seq + 1) % 1000; return Date.now() * 1000 + _seq; }

  function addItem(state, it, at, said, srcId) {
    if (!it || typeof it !== 'object') return 'skip';
    var type = normType(it.type) || (it.to ? 'transfer' : 'expense');
    var amount = toAmount(it.amount);
    if (!(amount > 0)) return 'skip';
    var date = parseYmd(it.date) ? String(it.date).slice(0, 10) : ymd(at);
    var time = date === ymd(at) ? pad(at.getHours()) + ':' + pad(at.getMinutes()) : null;
    var note = String(it.note || '').trim().slice(0, 80) || null;
    var tx = { id: uid(), src: srcId, type: type, amount: amount, note: note, category: null, date: date, time: time, wallet: null, to: null, said: said || null, createdAt: nextCreated() };

    if (type === 'transfer') {
      tx.wallet = findWallet(state, it.wallet || it.from) || state.wallets[0].name;
      tx.to = it.to ? ensureWallet(state, it.to) : null;
      if (!tx.to) tx.to = state.wallets[1] ? state.wallets[1].name : null;
      if (!tx.to || tx.to === tx.wallet) return 'skip';
      state.tx.push(tx);
      return 'added';
    }

    tx.wallet = findWallet(state, it.wallet) || state.wallets[0].name;
    var kind = type;
    var confident = it.confident !== false;
    var cat = null;
    var rule = note ? state.rules[ruleKey(kind, note)] : null;
    if (rule) { cat = findCat(state, kind, rule) || ensureCat(state, kind, rule); confident = true; }
    else {
      cat = findCat(state, kind, it.category);
      if (!cat) confident = false;
    }
    if (!confident) {
      var sugg = [], seen = {};
      [it.category].concat(Array.isArray(it.suggest) ? it.suggest : []).forEach(function (s) {
        var c = cleanName(s); var k = norm(c);
        if (c && !seen[k]) { seen[k] = 1; sugg.push(findCat(state, kind, c) || c); }
      });
      if (!seen[norm('Άλλο')]) sugg.push('Άλλο');
      state.pending.push({ pid: uid(), tx: tx, suggest: sugg.slice(0, 4) });
      return 'pending';
    }
    tx.category = cat;
    state.tx.push(tx);
    return 'added';
  }

  function lastTx(state) {
    var best = null;
    state.tx.forEach(function (t) { if (!best || t.createdAt > best.createdAt) best = t; });
    return best;
  }

  function applyCommand(state, c) {
    if (!c || typeof c !== 'object') return false;
    var op = norm(c.op);
    if (op === 'new_category') {
      var kind = normType(c.kind) || 'expense';
      if (kind === 'transfer') kind = 'expense';
      return !!ensureCat(state, kind, c.name);
    }
    if (op === 'new_wallet') return !!ensureWallet(state, c.name);
    var last = lastTx(state);
    if (!last) return false;
    if (op === 'delete_last') { state.tx.splice(state.tx.indexOf(last), 1); return true; }
    if (op === 'edit_last') {
      var a = toAmount(c.amount);
      if (a > 0) last.amount = a;
      if (c.category && last.type !== 'transfer') last.category = findCat(state, last.type, c.category) || ensureCat(state, last.type, c.category);
      if (c.note) last.note = String(c.note).slice(0, 80);
      if (parseYmd(c.date)) last.date = String(c.date).slice(0, 10);
      if (c.wallet) last.wallet = findWallet(state, c.wallet) || last.wallet;
      return true;
    }
    return false;
  }

  function importRecords(state, text, now) {
    now = now || new Date();
    var recs = parseQueue(text);
    var res = { found: recs.length, newRecords: 0, added: 0, pending: 0, commands: 0, duplicates: 0, empty: 0 };
    recs.sort(function (a, b) { return String(a.at || '').localeCompare(String(b.at || '')); });
    recs.forEach(function (r) {
      var id = recordId(r);
      if (state.imported[id]) { res.duplicates++; return; }
      state.imported[id] = 1;
      res.newRecords++;
      var at = parseAt(r.at) || now;
      var items = Array.isArray(r.items) ? r.items : [];
      var cmds = Array.isArray(r.commands) ? r.commands : [];
      if (r.ok === false || (!items.length && !cmds.length)) { res.empty++; return; }
      items.forEach(function (it, i) {
        var o = addItem(state, it, at, r.said, id + ':' + i);
        if (o === 'added') res.added++; else if (o === 'pending') res.pending++;
      });
      cmds.forEach(function (c) { if (applyCommand(state, c)) res.commands++; });
    });
    if (recs.length) state.settings.lastImport = now.toISOString();
    return res;
  }

  // ---------- επεξεργασία ----------
  function resolvePending(state, pid, category, remember) {
    var idx = -1;
    for (var i = 0; i < state.pending.length; i++) if (state.pending[i].pid === pid) idx = i;
    if (idx < 0) return null;
    var p = state.pending[idx];
    var kind = p.tx.type;
    var cat = findCat(state, kind, category) || ensureCat(state, kind, category);
    var tx = Object.assign({}, p.tx, { category: cat });
    state.tx.push(tx);
    state.pending.splice(idx, 1);
    if (remember !== false && tx.note) state.rules[ruleKey(kind, tx.note)] = cat;
    return tx;
  }
  function dismissPending(state, pid) {
    state.pending = state.pending.filter(function (p) { return p.pid !== pid; });
  }
  function upsertTx(state, data, remember) {
    var amount = toAmount(data.amount);
    if (!(amount > 0)) return { error: 'Βάλε ποσό μεγαλύτερο από 0' };
    if (!parseYmd(data.date)) return { error: 'Λάθος ημερομηνία' };
    var type = normType(data.type) || 'expense';
    var tx = data.id ? state.tx.filter(function (t) { return t.id === data.id; })[0] : null;
    var isNew = !tx;
    if (isNew) tx = { id: uid(), src: 'manual', said: null, time: null, createdAt: nextCreated() };
    tx.type = type;
    tx.amount = amount;
    tx.note = String(data.note || '').trim().slice(0, 80) || null;
    tx.date = String(data.date).slice(0, 10);
    tx.wallet = findWallet(state, data.wallet) || state.wallets[0].name;
    if (type === 'transfer') {
      tx.category = null;
      tx.to = findWallet(state, data.to) || null;
      if (!tx.to || tx.to === tx.wallet) return { error: 'Διάλεξε διαφορετικό πορτοφόλι προορισμού' };
    } else {
      tx.to = null;
      tx.category = findCat(state, type, data.category) || ensureCat(state, type, data.category || 'Άλλο');
      if (remember && tx.note) state.rules[ruleKey(type, tx.note)] = tx.category;
    }
    if (isNew) state.tx.push(tx);
    return { tx: tx };
  }
  function deleteTx(state, id) { state.tx = state.tx.filter(function (t) { return t.id !== id; }); }

  // ---------- υπολογισμοί ----------
  function sum(list) { return round2(list.reduce(function (a, t) { return a + t.amount; }, 0)); }
  function txOf(state, type, from, to) {
    return state.tx.filter(function (t) { return t.type === type && t.date >= from && t.date <= to; });
  }
  function monthRange(ymStr) { return [ymStr + '-01', ymStr + '-' + pad(daysInMonth(ymStr))]; }
  function txOfMonth(state, ymStr, type) { var r = monthRange(ymStr); return txOf(state, type, r[0], r[1]); }
  function monthSummary(state, ymStr) {
    var inc = sum(txOfMonth(state, ymStr, 'income'));
    var exp = sum(txOfMonth(state, ymStr, 'expense'));
    return { income: inc, expense: exp, balance: round2(inc - exp), savingsPct: inc > 0 ? Math.round((inc - exp) / inc * 100) : null };
  }
  function byCategory(list) {
    var m = {};
    list.forEach(function (t) { var k = t.category || 'Άλλο'; if (!m[k]) m[k] = { name: k, total: 0, count: 0 }; m[k].total += t.amount; m[k].count++; });
    return Object.keys(m).map(function (k) { m[k].total = round2(m[k].total); return m[k]; })
      .sort(function (a, b) { return b.total - a.total; });
  }
  function dayTotals(state, fromDate, n, type) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var d = ymd(addDays(fromDate, i));
      out.push({ date: d, total: sum(txOf(state, type || 'expense', d, d)) });
    }
    return out;
  }
  function monthSeries(state, endYm, n) {
    var out = [];
    for (var i = n - 1; i >= 0; i--) {
      var m = addMonths(endYm, -i);
      var s = monthSummary(state, m);
      out.push({ ym: m, income: s.income, expense: s.expense });
    }
    return out;
  }
  function walletBalances(state) {
    return state.wallets.map(function (w) {
      var b = +w.initial || 0;
      state.tx.forEach(function (t) {
        if (t.type === 'income' && t.wallet === w.name) b += t.amount;
        else if (t.type === 'expense' && t.wallet === w.name) b -= t.amount;
        else if (t.type === 'transfer') { if (t.wallet === w.name) b -= t.amount; if (t.to === w.name) b += t.amount; }
      });
      return { name: w.name, initial: +w.initial || 0, balance: round2(b) };
    });
  }
  // Έξοδα / έσοδα / μεταφορές ανά λογαριασμό σε ένα διάστημα
  function walletFlows(state, from, to) {
    return state.wallets.map(function (w) {
      var f = { name: w.name, expense: 0, income: 0, transferIn: 0, transferOut: 0 };
      state.tx.forEach(function (t) {
        if (t.date < from || t.date > to) return;
        if (t.type === 'expense' && t.wallet === w.name) f.expense += t.amount;
        else if (t.type === 'income' && t.wallet === w.name) f.income += t.amount;
        else if (t.type === 'transfer') { if (t.wallet === w.name) f.transferOut += t.amount; if (t.to === w.name) f.transferIn += t.amount; }
      });
      ['expense', 'income', 'transferIn', 'transferOut'].forEach(function (k) { f[k] = round2(f[k]); });
      return f;
    });
  }
  // «Πόσα έχω τώρα»: ρυθμίζει το αρχικό ποσό ώστε το υπόλοιπο να βγαίνει όσο λες
  function setWalletBalance(state, idx, value) {
    var w = state.wallets[idx];
    if (!w || !isFinite(value)) return;
    var cur = walletBalances(state)[idx].balance;
    w.initial = round2((+w.initial || 0) + (value - cur));
  }
  function pctChange(cur, prev) { return prev > 0 ? Math.round((cur - prev) / prev * 100) : null; }
  function periodRange(period, today, ymSel) {
    if (period === 'day') { var d = ymd(today); return [d, d]; }
    if (period === 'week') { var s = weekStart(today); return [ymd(s), ymd(addDays(s, 6))]; }
    if (period === 'year') { var y = ymSel.slice(0, 4); return [y + '-01-01', y + '-12-31']; }
    return monthRange(ymSel);
  }
  function sortTx(list) {
    return list.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  // ---------- οδηγίες για το Claude ----------
  function buildPrompt(state) {
    var wallets = state.wallets.map(function (w) { return w.name; });
    return [
      'Είσαι ο βοηθός καταγραφής εξόδων και εσόδων μου. Θα σου δώσω μια φράση που είπα με φωνή (ελληνικά, μπορεί να έχει λάθη αναγνώρισης) και την τρέχουσα ημερομηνία και ώρα (ΤΩΡΑ).',
      'Απάντησε ΜΟΝΟ με ένα αντικείμενο JSON σε ΜΙΑ γραμμή. Χωρίς ```, χωρίς άλλο κείμενο πριν ή μετά.',
      '',
      'Σχήμα:',
      '{"v":1,"at":"<το ΤΩΡΑ σε μορφή YYYY-MM-DDTHH:mm:ss>","said":"<η φράση αυτούσια>","ok":true,"items":[...],"commands":[...],"summary":"..."}',
      '',
      'Κάθε στοιχείο του items:',
      '{"type":"expense|income|transfer","amount":8.8,"note":"σύντομη περιγραφή, π.χ. Πίτες","category":"...","date":"YYYY-MM-DD","wallet":"' + wallets[0] + '","to":"<μόνο για transfer>","confident":true,"suggest":[]}',
      '',
      'Κανόνες:',
      '- Ποσά: «2,60», «2.60», «δύο και εξήντα», «3 και 60», «2 ευρώ και 60 λεπτά» → αριθμός με δεκαδικά (2.6, 3.6).',
      '- «Χ και Υ» με Υ από 1 έως 99 σημαίνει ΠΑΝΤΑ ευρώ και λεπτά: «80 και 50» → 80.5, «120 και 75» → 120.75. ΔΕΝ είναι δύο ποσά. Δύο ξεχωριστά ποσά μόνο όταν λέω δύο πράγματα («καφέ 3 και τυρόπιτα 2») ή «ευρώ» μετά από κάθε ποσό («80 ευρώ και 50 ευρώ»).',
      '- «πήρα, αγόρασα, ξόδεψα, πλήρωσα, έδωσα» για πράγματα → expense. «πληρώθηκα, έλαβα, μου έδωσαν, μπήκαν, πήρα Χ ευρώ από κάποιον» → income.',
      '- Πολλά πράγματα σε μία φράση → ένα στοιχείο για το καθένα, με το δικό του ποσό.',
      '',
      'Λογαριασμοί (wallet): ' + wallets.join(', ') + '. Γράφε το όνομα ΑΚΡΙΒΩΣ έτσι.',
      '- Αν δεν λέω από πού πλήρωσα → wallet «' + wallets[0] + '». Αυτό ισχύει πάντα για το σκέτο «ξόδεψα/πήρα/πλήρωσα».',
      '- Αν λέω από πού, το wallet είναι αυτός ο λογαριασμός: ' + wallets.slice(1).map(function (n) { return '«από ' + n + '»'; }).join(', ') + ', «με την κάρτα της …», «με τα λεφτά της άκρης» κ.λπ. Π.χ. «πήρα ακουστικά 70 από την Εθνική» → expense, wallet «Εθνική».',
      '- Το ίδιο για έσοδα: «πληρώθηκα 1000 στην Εθνική» → income, wallet «Εθνική». Χωρίς λογαριασμό → «' + wallets[0] + '».',
      '- Αγορά με λεφτά από συγκεκριμένο λογαριασμό είναι expense με αυτό το wallet, ΟΧΙ μεταφορά.',
      '- Μεταφορές μεταξύ λογαριασμών (type «transfer», wallet = από πού, to = προς πού):',
      '  «έβαλα 50 στην άκρη» → από «' + wallets[0] + '» προς «Στην άκρη».',
      '  «πήρα 50 από την άκρη» (χωρίς να αγοράσω κάτι) → από «Στην άκρη» προς «' + wallets[0] + '».',
      '  «σήκωσα/έβγαλα 100 από την Εθνική» (ΑΤΜ) → από «Εθνική» προς «' + wallets[0] + '».',
      '  «κατέθεσα 200 στη Eurobank» → από «' + wallets[0] + '» προς «Eurobank».',
      '  «μετέφερα 300 από την Εθνική στη Eurobank» → από «Εθνική» προς «Eurobank».',
      '',
      '- Ημερομηνία: αν δεν λέω, η σημερινή. «χθες», «προχθές», «την Παρασκευή» (η πιο πρόσφατη που πέρασε), «στις 15» (αυτού του μήνα· αν είναι μελλοντική, του προηγούμενου), «15 Ιουλίου» (φέτος· αν είναι μελλοντική, πέρσι).',
      '- Κατηγορίες εξόδων: ' + state.categories.expense.join(', ') + '.',
      '- Κατηγορίες εσόδων: ' + state.categories.income.join(', ') + '.',
      '- Δεν σου λέω κατηγορία· τη διαλέγεις εσύ από τις παραπάνω. Αν είσαι σίγουρος: confident:true. Αν δεν είσαι σίγουρος ή δεν ταιριάζει καμία: confident:false, στο category βάλε την καλύτερη πρόταση και στο suggest 1–2 εναλλακτικές (μπορεί και νέα σύντομη ονομασία, π.χ. «Οδοντίατρος»).',
      '- Εντολές (μπαίνουν στο commands, όχι στο items):',
      '  «φτιάξε κατηγορία Χ στα έσοδα/έξοδα» → {"op":"new_category","kind":"income|expense","name":"Χ"}',
      '  «διόρθωσε το τελευταίο σε 3 ευρώ» → {"op":"edit_last","amount":3} · «…βάλ\' το στο Φαγητό» → {"op":"edit_last","category":"Φαγητό"}',
      '  «σβήσε το τελευταίο» → {"op":"delete_last"}',
      '- Αν δεν καταλαβαίνεις ποσό ή τι εννοώ: ok:false, items:[], και summary «Δεν κατάλαβα: <φράση>. Ξαναπές το.»',
      '- summary: σύντομη επιβεβαίωση στα ελληνικά, μία γραμμή ανά στοιχείο, π.χ. «Πίτες · 8,80 € · Φαγητό · σήμερα». Για έσοδο βάλε + μπροστά στο ποσό. Αν ο λογαριασμός ΔΕΝ είναι «' + wallets[0] + '», πρόσθεσε «· από <λογαριασμό>» (για έσοδο «· στην <λογαριασμό>»). Για μεταφορά γράψε «Α → Β · ποσό». Αν η κατηγορία είναι αβέβαιη γράψε «(;)» δίπλα της. Για εντολή γράψε τι θα γίνει.',
      ''
    ].join('\n');
  }

  var Core = {
    MONTHS_NOM: MONTHS_NOM, MONTHS_GEN: MONTHS_GEN, MONTHS_SHORT: MONTHS_SHORT, DAYS: DAYS, DAYS2: DAYS2, DAYS3: DAYS3,
    defaultState: defaultState, migrate: migrate, norm: norm, cleanName: cleanName, hash: hash, uid: uid,
    pad: pad, ymd: ymd, parseYmd: parseYmd, parseAt: parseAt, ym: ym, addDays: addDays, addMonths: addMonths,
    weekStart: weekStart, daysInMonth: daysInMonth, round2: round2, toAmount: toAmount, fmtMoney: fmtMoney,
    findCat: findCat, ensureCat: ensureCat, findWallet: findWallet, ensureWallet: ensureWallet,
    extractObjects: extractObjects, parseQueue: parseQueue, recordId: recordId, normType: normType,
    importRecords: importRecords, applyCommand: applyCommand, lastTx: lastTx,
    resolvePending: resolvePending, dismissPending: dismissPending, upsertTx: upsertTx, deleteTx: deleteTx,
    sum: sum, txOf: txOf, monthRange: monthRange, txOfMonth: txOfMonth, monthSummary: monthSummary,
    byCategory: byCategory, dayTotals: dayTotals, monthSeries: monthSeries, walletBalances: walletBalances,
    walletFlows: walletFlows, setWalletBalance: setWalletBalance,
    pctChange: pctChange, periodRange: periodRange, sortTx: sortTx, buildPrompt: buildPrompt
  };
  root.Core = Core;
  if (typeof module !== 'undefined' && module.exports) module.exports = Core;
})(typeof window !== 'undefined' ? window : globalThis);
