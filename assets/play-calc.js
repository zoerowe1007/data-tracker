/* The game rules for the Play page, kept free of any page code so they can be tested.
   Predictions use the headline number of each item (price, temperature or air quality index). */
(function (root) {
  'use strict';
  var DT = root.DT;

  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function val(r) { return r[DT.headline(r.source)]; }
  function latestDate(rows) { var m = ''; rows.forEach(function (r) { if (r.date > m) m = r.date; }); return m; }
  function byId(a, b) { return a.item_id < b.item_id ? -1 : a.item_id > b.item_id ? 1 : 0; }
  function seriesFor(rows, id) {
    var out = [];
    rows.forEach(function (r) { if (r.item_id === id && val(r) != null) out.push({ date: r.date, value: val(r) }); });
    out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    return out;
  }
  function pick(list, rnd) { return list[Math.floor(rnd() * list.length)]; }
  function shuffle(list, rnd) {
    var a = list.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  DT.play = {
    hash: hash, latestDate: latestDate, seriesFor: seriesFor,

    /* One question per source for the latest day. The same day always gives the same questions. */
    dailyQuestions: function (rows) {
      var d = latestDate(rows), by = {};
      rows.forEach(function (r) { if (r.date === d && val(r) != null) (by[r.source] || (by[r.source] = [])).push(r); });
      return Object.keys(by).sort().map(function (src) {
        var list = by[src].sort(byId), r = list[hash(d + src) % list.length];
        return { date: d, item_id: r.item_id, item: r.item, source: src, col: DT.headline(src), value: val(r) };
      });
    },

    /* A prediction is settled by the first later day that has the item. Returns the picks settled just now. */
    resolvePicks: function (picks, rows) {
      var done = [];
      picks.forEach(function (p) {
        if (p.res) return;
        var best = null;
        rows.forEach(function (r) { if (r.item_id === p.item_id && r.date > p.date && val(r) != null && (!best || r.date < best.date)) best = r; });
        if (!best) return;
        var v = val(best), flat = v === p.base;
        p.res = { date: best.date, value: v, flat: flat, ok: flat ? null : (p.dir === 'up' ? v > p.base : v < p.base) };
        done.push(p);
      });
      return done;
    },

    /* Practice: show an item's history up to one day and ask about the next day. rnd() gives numbers in [0, 1). */
    practiceRound: function (rows, rnd) {
      var ids = {}, list = [], tries, id, s, k;
      rows.forEach(function (r) { ids[r.item_id] = r; });
      Object.keys(ids).sort().forEach(function (i) { if (seriesFor(rows, i).length >= 4) list.push(i); });
      for (tries = 0; tries < 40 && list.length; tries++) {
        id = pick(list, rnd); s = seriesFor(rows, id); k = 2 + Math.floor(rnd() * (s.length - 3));
        if (s[k + 1].value !== s[k].value) {
          return { item_id: id, item: ids[id].item, source: ids[id].source, col: DT.headline(ids[id].source), shown: s.slice(0, k + 1), next: s[k + 1] };
        }
      }
      return null;
    },

    /* Spot the mover: four items, one of which moved the most (in percent) on the given day. */
    moverRound: function (rows, date, rnd) {
      var diff = DT.compare(rows.filter(function (r) { return r.date <= date; }));
      var ch = diff.changes.filter(function (c) { return c.pct != null && c.row.date === date; });
      if (ch.length < 4) return null;
      ch.sort(function (a, b) { return (Math.abs(b.pct) - Math.abs(a.pct)) || byId(a, b); });
      var truth = ch[0], others = shuffle(ch.slice(1).filter(function (c) { return Math.abs(c.pct) < Math.abs(truth.pct); }), rnd).slice(0, 3);
      if (others.length < 3) return null;
      var opts = shuffle([truth].concat(others), rnd).map(function (c) { return { item_id: c.item_id, item: c.item, source: c.source, pct: c.pct }; });
      return { date: date, options: opts, answer: truth.item_id };
    },

    /* Days that have a day before them (a mover round needs two days) */
    moverDates: function (rows) {
      var seen = {}; rows.forEach(function (r) { seen[r.date] = 1; });
      return Object.keys(seen).sort().slice(1);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
