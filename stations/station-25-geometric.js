// ==========================================================================
// المحطة 25 — التوزيع الهندسي
// الفكرة: عدد المحاولات لحد أول نجاح. P(X=k) = (1−p)^(k−1)·p.
// المتوسط 1/p، والوسيط ⌈−1/log2(1−p)⌉، والاحتمال إنك تحتاج أكتر من k = (1−p)^k.
// الأرقام: p = 0.2: المتوسط 5، وP(X>5) = 0.328، وP(X=1) = 0.2.
// المرجع: التوزيع الهندسي (عدد المحاولات لحد أول نجاح).
// ==========================================================================
LAB.define({
  id: 'geometric', num: 25,
  category: 'probability',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 19V6M4 19h16"/><path d="M7 8h3M10 11h3M13 14h3M16 16h2"/></svg>',
  title: { ar: 'الانتظار لحد أول نجاح', en: 'Waiting for the first success' },
  subtitle: { ar: 'التوزيع الهندسي', en: 'The geometric distribution' },
  card: {
    ar: 'قلّل احتمال النجاح وشوف الذيل بيطول: المتوسط 1/p، لكن في نص الحالات بتخلص قبل المتوسط.',
    en: 'Lower the success chance and the tail stretches: the mean is 1/p, yet in half the cases you finish before the mean.'
  },
  fact: {
    ar: 'التوزيع الهندسي بيوصف عدد المحاولات لحد أول نجاح، لما كل محاولة مستقلة واحتمالها p: P(X=k) = (1−p)^(k−1)·p. المتوسط 1/p، والتباين (1−p)/p². خاصيته إنه «بلا ذاكرة» زي الأسي: لو فشلت 10 مرات، احتمال إنك تحتاج 5 محاولات كمان هو نفسه اللي كان عند البداية. ملاحظة عملية: الوسيط أصغر من المتوسط (عند p=0.2 الوسيط 4 والمتوسط 5)، لأن الذيل الطويل بيسحب المتوسط. يعني «المتوسط 5 محاولات» ما معناهاش إن أغلب الناس هتحتاج 5.',
    en: 'The geometric distribution gives the number of trials until the first success when each trial is independent with probability p: P(X=k) = (1−p)^(k−1)·p, with mean 1/p and variance (1−p)/p². Like the exponential it is memoryless: after ten failures the chance you need five more is what it was at the start. A practical note: the median is below the mean (at p=0.2 the median is 4 and the mean 5) because the long tail pulls the mean up — so "five trials on average" does not mean most people need five.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> p = 0.5: المتوسط محاولتين والذيل قصير. p = 0.05: المتوسط 20، وP(X>20) لسه 36% — أكتر من التلت.',
    en: '<b>Try this:</b> at p = 0.5 the mean is two trials and the tail is short; at p = 0.05 the mean is 20 and P(X>20) is still 36%, more than a third.'
  },
  schematic: false,
  source: { label: 'Geometric distribution — trials until first success', url: 'https://en.wikipedia.org/wiki/Geometric_distribution' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var p0 = 0.2, k = 5;
    var mMean = api.metric({ label: { ar: 'المتوسط 1/p', en: 'Mean 1/p' } });
    var mMed = api.metric({ label: { ar: 'الوسيط', en: 'Median' } });
    var mPk = api.metric({ label: { ar: 'P(X = k)', en: 'P(X = k)' } });
    var mTail = api.metric({ label: { ar: 'P(X > k)', en: 'P(X > k)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'احتمال النجاح p', en: 'Success chance p' }, min: 0.02, max: 0.9, step: 0.01, value: p0,
      format: function (v) { return (v * 100).toFixed(0) + '%'; }, oninput: function (v) { p0 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد المحاولات k', en: 'Trials k' }, min: 1, max: 60, step: 1, value: k,
      format: function (v) { return String(v); }, oninput: function (v) { k = v; draw(); }
    });

    function draw() {
      var mean = 1 / p0;
      var median = Math.ceil(-1 / Math.log2(1 - p0));
      var pk = Math.pow(1 - p0, k - 1) * p0;
      var tail = Math.pow(1 - p0, k);
      mMean.set(mean.toFixed(2)); mMed.set(String(median));
      mPk.set(pk.toFixed(4)); mTail.set((tail * 100).toFixed(1) + '%');

      var top = Math.min(80, Math.max(10, Math.ceil(mean * 3)));
      var ks = [], ps = [];
      for (var i = 1; i <= top; i++) { ks.push(i); ps.push(Math.pow(1 - p0, i - 1) * p0); }
      var yMax = Math.max.apply(null, ps) * 1.2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0.5, xmax: top + 0.5, ymin: 0, ymax: yMax, pad: { l: 46, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, yMax, 4), function (v) { return v.toFixed(2); });
      D.axes(p);
      var wpx = Math.max(2, (p.x1 - p.x0) / (top + 1) - 1.5);
      D.bars(p, ks, ps, { wPx: wpx, color: function (i2) { return i2 + 1 === k ? 'rgba(247,178,63,0.92)' : 'rgba(154,140,248,0.55)'; } });
      D.vline(p, mean, { color: D.C.teal, label: api.t('المتوسط', 'mean') });
      D.vline(p, median, { color: 'rgba(190,208,228,0.8)', dash: [2, 3] });
      D.gridX(p, D.niceTicks(1, top, 6), function (v) { return String(Math.round(v)); });
      D.note(p, p.x0, p.y0 + 16, api.t('عدد المحاولات لحد أول نجاح', 'trials until the first success'), { size: 10 });
      D.note(p, p.x1, p.y1 + 4, api.t('الوسيط (منقط) أصغر من المتوسط', 'the median (dotted) sits below the mean'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> «متوسط 1/p محاولة» ما معناهاش إن أغلب المحاولات بتخلص عند الرقم ده — الوسيط أصغر، والذيل طويل، والذاكرة مفقودة.',
      '<b>Takeaway:</b> "1/p trials on average" does not mean most attempts finish there: the median is lower, the tail is long, and memory is gone.'));

    api.onRedraw(draw);
    draw();
  }
});
