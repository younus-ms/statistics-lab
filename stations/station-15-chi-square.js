// ==========================================================================
// المحطة 15 — توزيع كاي مربع
// الفكرة: مجموع مربعات k قيمة طبيعية قياسية. أساس اختبارات جودة التوفيق
// والاستقلالية وتباين العيّنة.
// الأرقام: المتوسط = k، التباين = 2k، وχ²(0.95, df=10) = 18.307.
// المرجع: NIST/SEMATECH 1.3.6.6.6 — Chi-Square Distribution.
// ==========================================================================
LAB.define({
  id: 'chi-square', num: 15,
  category: 'distributions',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19c3 0 3-14 8-14s7 14 10 14"/><path d="M3 19h18"/></svg>',
  title: { ar: 'كاي مربع: مجموع مربعات الأخطاء', en: 'Chi-square: a sum of squared errors' },
  subtitle: { ar: 'توزيع التباين وجودة التوفيق', en: 'Variance and goodness of fit' },
  card: {
    ar: 'زوّد درجات الحرية: التوزيع بيتزح يمين وبيتقارب للطبيعي، والقيمة الحرجة 95% بتكبر معاه.',
    en: 'Raise the degrees of freedom: the curve slides right and approaches normal, and the 95% critical value grows with it.'
  },
  fact: {
    ar: 'لو Z₁…Z_k متغيرات طبيعية قياسية مستقلة، فمجموع مربعاتها χ² بدرجات حرية k. متوسطه k وتباينه 2k، فانحرافه √(2k). أهم استخداماته: اختبار جودة التوفيق (هل التوزيع اللي فرضته ماشي مع البيانات؟) واختبار الاستقلالية في جداول 2×2، وفترات الثقة للتباين. عند df = 10: المتوسط 10، والقيمة اللي تحتها 95% هي 18.307، يعني قيمة 18.307 أو أكبر احتمالها 5% بس لو الفرض صحيح.',
    en: 'If Z₁…Z_k are independent standard normal variables, the sum of their squares is χ² with k degrees of freedom: mean k, variance 2k, sd √(2k). Its main uses are goodness-of-fit (does the assumed distribution match the data?), independence in 2×2 tables, and confidence intervals for a variance. At df = 10 the mean is 10 and the value with 95% below it is 18.307, so a value of 18.307 or more has only a 5% chance when the null holds.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي df = 10 وحرّك x لحد 18.3 — شوف الاحتمال بيوصل 5%. نفس الرقم اللي في أي جدول كاي مربع.',
    en: '<b>Try this:</b> set df = 10 and slide x to 18.3; the tail probability reaches 5%, the same figure any chi-square table prints.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.6.6.6 — Chi-Square Distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3666.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var k = 10, x = 10;
    var mMean = api.metric({ label: { ar: 'المتوسط', en: 'Mean' } });
    var mVar = api.metric({ label: { ar: 'التباين', en: 'Variance' } });
    var mCrit = api.metric({ label: { ar: 'الحد 95%', en: '95th percentile' } });
    var mTail = api.metric({ label: { ar: 'P(X > x)', en: 'P(X > x)' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'درجات الحرية k', en: 'Degrees of freedom k' }, min: 1, max: 40, step: 1, value: k,
      format: function (v) { return String(v); }, oninput: function (v) { k = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'القيمة x', en: 'Value x' }, min: 0, max: 80, step: 0.5, value: x,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { x = v; draw(); }
    });

    function draw() {
      var crit = S.chi2Inv(0.95, k);
      var tail = 1 - S.chi2Cdf(x, k);
      mMean.set(String(k)); mVar.set(String(2 * k));
      mCrit.set(crit.toFixed(2)); mTail.set((tail * 100).toFixed(1));

      var hi = Math.max(k + 5 * Math.sqrt(2 * k), crit * 1.4, x * 1.2);
      var yMax = S.chi2Pdf(Math.max(0.1, k - 2), k) * 1.15 || 0.2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: hi, ymin: 0, ymax: yMax, pad: { l: 44, r: 16, t: 22, b: 38 } });
      D.bg(p);

      var xs = [], ys = [];
      for (var v = x; v <= hi; v += hi / 300) { xs.push(v); ys.push(S.chi2Pdf(v, k)); }
      if (xs.length) D.area(p, xs, ys, 0, 'rgba(239,100,114,0.26)');

      var cx = [], cy = [];
      for (var u = 0.05; u <= hi; u += hi / 400) { cx.push(u); cy.push(S.chi2Pdf(u, k)); }
      D.line(p, cx, cy, { color: D.C.violet, width: 2.4 });

      D.vline(p, k, { color: D.C.teal, label: api.t('المتوسط = k', 'mean = k') });
      D.vline(p, crit, { color: D.C.amber, label: '95% = ' + crit.toFixed(1) });
      D.vline(p, x, { color: D.C.red, width: 1.2 });
      D.gridX(p, D.niceTicks(0, hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x1, p.y1 + 4, api.t('الانحراف √(2k) = ', 'sd √(2k) = ') + Math.sqrt(2 * k).toFixed(1), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> كاي مربع بيقيس «مقدار الخطأ المربّع» في كل الاختبارات اللي بتقارن متوقّع بمُلاحَظ — ودرجات الحرية هي عدد الأخطاء المستقلة اللي بتتجمّع.',
      '<b>Takeaway:</b> chi-square measures squared error wherever an expected value meets an observed one, and the degrees of freedom are how many independent errors are being added.'));

    api.onRedraw(draw);
    draw();
  }
});
