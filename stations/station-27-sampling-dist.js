// ==========================================================================
// المحطة 27 — توزيع متوسط العيّنة
// الفكرة: متوسط العيّنة نفسه متغيّر عشوائي. لو أخذنا عيّنات كثيرة، متوسطاتها
// بتتوزع حول μ بانحراف σ/√n — وده الخطأ المعياري.
// المحاكاة: 2000 عيّنة حجمها n من مجتمع انحرافه σ، ومقارنة عرض التوزيعين.
// الأرقام: σ = 10 وn = 25 ← الخطأ المعياري 2 (خمس الانحراف الأصلي).
// المرجع: الخطأ المعياري للمتوسط وتوزيع متوسط العيّنة.
// ==========================================================================
LAB.define({
  id: 'sampling-dist', num: 27,
  category: 'sampling',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19c5 0 4-12 9-12s4 12 9 12"/><path d="M9 19c2 0 1.5-5 3-5s1 5 3 5" opacity=".6"/></svg>',
  title: { ar: 'متوسط العيّنة نفسه بيتغيّر', en: 'The sample mean is itself variable' },
  subtitle: { ar: 'الخطأ المعياري', en: 'The standard error' },
  card: {
    ar: 'زوّد حجم العيّنة: توزيع المتوسطات بيضيق. عرضه = σ/√n، مش σ.',
    en: 'Raise the sample size and the spread of means narrows: its width is σ/√n, not σ.'
  },
  fact: {
    ar: 'لو سحبت عيّنة حجمها n من مجتمع متوسطه μ وانحرافه σ، فمتوسط العيّنة x̄ متغيّر عشوائي: متوسطه μ وانحرافه المعياري σ/√n (الخطأ المعياري). يعني عيّنة من 25 بتدي متوسطًا أدق بمرتين من عيّنة من 6، وعيّنة من 100 أدق بعشر مرات من عيّنة من 1. المحاكاة بتوضّح إن عرض توزيع المتوسطات بيضيق بنسبة 1/√n، وده سبب إن الدقة بتحتاج عيّنات أكبر بشكل غير خطي.',
    en: 'Draw a sample of size n from a population with mean μ and sd σ: the sample mean x̄ is itself a random variable with mean μ and standard deviation σ/√n, the standard error. A sample of 25 therefore gives a mean twice as precise as one of 6, and 100 is ten times as precise as 1. The simulation shows the spread of means narrowing as 1/√n, which is why precision demands disproportionately larger samples.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> عند n = 4 الخطأ المعياري 5، وعند 25 بيبقى 2، وعند 100 بيبقى 1 — كل مضاعفة عيّنة بتقلل الخطأ بـ 1.41.',
    en: '<b>Try this:</b> the standard error is 5 at n=4, 2 at n=25 and 1 at n=100: each doubling of the sample cuts it by 1.41.'
  },
  schematic: false,
  source: { label: 'Standard error of the mean; sampling distribution', url: 'https://en.wikipedia.org/wiki/Standard_error' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 25, SIGMA = 10, MU = 100, B = 2000;
    var mSE = api.metric({ label: { ar: 'الخطأ المعياري σ/√n', en: 'Standard error σ/√n' } });
    var mObs = api.metric({ label: { ar: 'عرض المتوسطات المرصود', en: 'Observed sd of means' } });
    var mRatio = api.metric({ label: { ar: 'σ ÷ الخطأ المعياري', en: 'σ ÷ standard error' }, unit: '×' });
    var mRange = api.metric({ label: { ar: '95% من المتوسطات', en: '95% of means' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 1, max: 100, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    // نحسب المتوسطات لكل حجم عيّنة مرة واحدة (نفس البذرة) عشان المقارنة عادلة.
    var means = {};
    for (var nn = 1; nn <= 100; nn++) {
      var r = S.rng(900 + nn), arr = [];
      for (var b = 0; b < B; b++) {
        var s = 0;
        for (var i = 0; i < nn; i++) s += MU + SIGMA * r.normal();
        arr.push(s / nn);
      }
      means[nn] = arr;
    }

    function draw() {
      var arr = means[n];
      var se = SIGMA / Math.sqrt(n);
      var obs = S.sd(arr);
      mSE.set(se.toFixed(2)); mObs.set(obs.toFixed(2));
      mRatio.set((SIGMA / se).toFixed(2));
      mRange.set((MU - 1.96 * se).toFixed(1) + ' – ' + (MU + 1.96 * se).toFixed(1));

      var lo = MU - 4 * SIGMA, hi = MU + 4 * SIGMA;
      var bins = 60;
      var hg = S.histogram(arr, bins, lo, hi);
      var maxC = Math.max.apply(null, hg.counts);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: maxC * 1.15, pad: { l: 44, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, maxC * 1.15, 4), function (v) { return String(Math.round(v)); });
      D.axes(p);
      var wpx = Math.max(1.5, (p.x1 - p.x0) / bins - 1.2);
      var centers = hg.counts.map(function (c, i2) { return hg.lo + (i2 + 0.5) * hg.w; });
      D.bars(p, centers, hg.counts, { wPx: wpx, color: 'rgba(74,168,224,0.65)' });
      // منحنى نظري للمتوسطات بنفس σ/√n
      var cx = [], cy = [];
      for (var v = lo; v <= hi; v += (hi - lo) / 300) { cx.push(v); cy.push(S.normalPdf(v, MU, se) * B * hg.w); }
      D.line(p, cx, cy, { color: D.C.teal, width: 2 });
      D.vline(p, MU, { color: D.C.amber, label: 'μ' });
      D.gridX(p, D.niceTicks(lo, hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x0, p.y1 + 4, api.t('قيمة متوسط العيّنة', 'value of the sample mean'), { size: 10 });
      D.note(p, p.x1, p.y1 + 4, api.t('2,000 عيّنة', '2,000 samples'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> ما بتقيسش متوسطًا مرة واحدة وتسكت: المتوسط نفسه ليه توزيع عرضه σ/√n، والخطأ المعياري هو وحدة قياس «قد إيه الرقم ده ممكن يختلف».',
      '<b>Takeaway:</b> one sample mean is not the answer: the mean has its own distribution of width σ/√n, and the standard error measures how much that number can move.'));

    api.onRedraw(draw);
    draw();
  }
});
