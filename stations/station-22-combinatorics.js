// ==========================================================================
// المحطة 22 — التباديل والتوافيق
// الفكرة: الترتيب بيفرق في التباديل وما بيفرقش في التوافيق.
// nPr = n!/(n−r)!، وnCr = n!/(r!(n−r)!).
// الأرقام: C(49,6) = 13,983,816 (لوتو 6 من 49)، وP(49,6) = 10,068,347,520.
// المرجع: قوانين العدّ الأساسية؛ أرقام اللوتو من قواعد اللعبة نفسها.
// ==========================================================================
LAB.define({
  id: 'combinatorics', num: 22,
  category: 'probability',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="7" r="2"/><circle cx="17" cy="7" r="2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M9 7h6M7 9v6M17 9v6M9 17h6"/></svg>',
  title: { ar: 'الترتيب بيفرق ولا لأ؟', en: 'Does order matter?' },
  subtitle: { ar: 'التباديل والتوافيق', en: 'Permutations and combinations' },
  card: {
    ar: 'حرّك n وr: لو الترتيب بيفرق الأرقام بتتضخم بسرعة، ولو ما بيفرقش بتقل بعدد التباديل الممكنة للاختيار نفسه.',
    en: 'Move n and r: when order counts the numbers explode, and when it does not they shrink by the number of ways to order the same pick.'
  },
  fact: {
    ar: 'لو عندك n عنصر وبتختار r: التباديل (الترتيب بيفرق) = n!/(n−r)!، والتوافيق (الترتيب ما بيفرقش) = n!/(r!(n−r)!) = nPr/r!. الفرق بينهم هو r! بالظبط: نفس الاختيار بيتعدّ مرة لكل ترتيب ممكن. لوتو 6 من 49: التوافيق 13,983,816، والتباديل 10,068,347,520 (أكبر 720 مرة = 6!). احتمال الفوز ببطاقة واحدة = 1/13,983,816 ≈ 0.0000072%، ولو لعبت بطاقة كل أسبوع لمدة 50 سنة (2600 بطاقة) لسه احتمال الفوز أقل من 0.02%.',
    en: 'With n items and r chosen, permutations (order counts) are n!/(n−r)! and combinations (order does not) are n!/(r!(n−r)!) = nPr/r!. They differ by exactly r!, the number of ways to order the same pick. A 6-of-49 lottery has 13,983,816 combinations and 10,068,347,520 permutations, 720 times more (6!). One ticket wins with probability 1/13,983,816 ≈ 0.0000072%; playing one ticket a week for 50 years (2,600 tickets) still leaves the chance of a win under 0.02%.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي n = 49 وr = 6 — الفرق بين الرقمين 720 مرة بالظبط (6!). بعدين غيّر r لـ 5 وشوف الفرق بقى 120.',
    en: '<b>Try this:</b> set n = 49, r = 6 and the two numbers differ by exactly 720 (6!). Change r to 5 and the gap becomes 120.'
  },
  schematic: false,
  source: { label: 'Counting rules: permutations nPr, combinations nCr', url: 'https://en.wikipedia.org/wiki/Combination' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.42 });

    var n = 49, r = 6;
    var mC = api.metric({ label: { ar: 'التوافيق nCr', en: 'Combinations nCr' } });
    var mP = api.metric({ label: { ar: 'التباديل nPr', en: 'Permutations nPr' } });
    var mRatio = api.metric({ label: { ar: 'الفرق r!', en: 'Ratio r!' } });
    var mProb = api.metric({ label: { ar: 'احتمال بطاقة واحدة', en: 'One ticket' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد العناصر n', en: 'Items n' }, min: 4, max: 60, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; if (r > n) r = n; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'المختار r', en: 'Chosen r' }, min: 1, max: 20, step: 1, value: r,
      format: function (v) { return String(Math.min(v, n)); }, oninput: function (v) { r = Math.min(v, n); draw(); }
    });

    function fmtBig(v) {
      if (v >= 1e12) return (v / 1e12).toFixed(2) + '×10¹²';
      if (v >= 1e9) return (v / 1e9).toFixed(2) + '×10⁹';
      if (v >= 1e6) return (v / 1e6).toFixed(2) + '×10⁶';
      return api.fmt(v);
    }

    function draw() {
      var C = S.comb(n, r), P = S.perm(n, r);
      mC.set(fmtBig(C)); mP.set(fmtBig(P));
      mRatio.set(api.fmt(S.comb(r, r) && Math.round(P / C)) + '×');
      mProb.set((100 / C).toFixed(6));
      mC.tone(D.C.teal);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 30, r: 30, t: 34, b: 44 } });
      D.bg(p);
      var logC = Math.log10(Math.max(1, C)), logP = Math.log10(Math.max(1, P));
      var top = Math.max(logP, 1) * 1.15;
      var rows = [
        { lab: api.t('توافيق (الترتيب ما بيفرقش)', 'combinations (order ignored)'), v: logC, val: fmtBig(C), c: 'rgba(55,214,194,0.85)' },
        { lab: api.t('تباديل (الترتيب بيفرق)', 'permutations (order counts)'), v: logP, val: fmtBig(P), c: 'rgba(247,178,63,0.85)' }
      ];
      var barX = st.w * 0.22, barW = st.w * 0.58;
      rows.forEach(function (row, i) {
        var y = st.h * (0.36 + i * 0.26);
        D.box(p, barX, y, barW, 30, { fill: 'rgba(255,255,255,0.05)', radius: 6 });
        D.box(p, barX, y, Math.max(2, barW * row.v / top), 30, { fill: row.c, radius: 6 });
        D.note(p, barX - 10, y + 20, row.lab, { align: 'right', size: 11, color: 'rgba(220,232,246,0.95)' });
        D.note(p, barX + barW + 8, y + 20, row.val, { size: 12 });
      });
      D.note(p, barX, 18, api.t('المقياس لوغاريتمي (10 أس)', 'log scale (powers of 10)'), { size: 10 });
      D.note(p, barX, st.h - 12, api.t('الفرق بين الرقمين = عدد ترتيبات نفس الاختيار = r!', 'the gap between them = ways to order the same pick = r!'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> السؤال الأول قبل أي حساب احتمالات: الترتيب بيفرق ولا لأ؟ لو بيفرق، اضرب في r! — وده اللي بيحوّل التباديل لتوافيق.',
      '<b>Takeaway:</b> the first question in any counting problem is whether order matters. If it does, multiply by r!, which is exactly what turns combinations into permutations.'));

    api.onRedraw(draw);
    draw();
  }
});
