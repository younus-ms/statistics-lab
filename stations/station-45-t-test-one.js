// ==========================================================================
// المحطة 45 — اختبار t لعينة واحدة
// الفكرة: هل متوسط عيّنة بيختلف عن قيمة مفترضة؟ t = (x̄ − μ0)/(s/√n).
// المحطة بتولّد عيّنة من توزيع معروف، وتحرّك μ0 وn، وبتقارن t بالحد الحرج.
// الأرقام: عيّنة من μ=100 وσ=15 بحجم 25: الخطأ المعياري 3، وt لـ μ0=103 هو −1.
// المرجع: اختبار t لعينة واحدة؛ القيم الحرجة NIST 1.3.6.7.2.
// ==========================================================================
LAB.define({
  id: 't-test-one', num: 45,
  category: 'tests',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 12h16"/><path d="M12 6v12"/><circle cx="7" cy="12" r="1.5"/><circle cx="17" cy="12" r="1.5"/></svg>',
  title: { ar: 'اختبار t: هل المتوسط بيختلف عن قيمة؟', en: 'The one-sample t test: does the mean differ?' },
  subtitle: { ar: 'اختبار فرض عن المتوسط', en: 'A hypothesis about a mean' },
  card: {
    ar: 'حرّك القيمة المفترضة: t بتكبر والقيمة الاحتمالية بتصغر. شوف الحد الحرج وحدد القرار.',
    en: 'Move the hypothesised value: t grows and p shrinks. Compare with the critical value and read the decision.'
  },
  fact: {
    ar: 't = (x̄ − μ₀)/(s/√n) بدرجات حرية n−1. لو |t| أكبر من الحد الحرج (2.064 عند df=24 لـ 5%) بنرفض H0. الفرق بين الاختبار وفاصل الثقة إنهم نفس المعلومة: لو μ₀ بره فاصل الثقة 95%، فالاختبار بيرفض عند 5% — بالظبط. والقيمة الاحتمالية مش بتقول حجم الفرق: عيّنة كبيرة جدًا بتخلي فرقًا تافهًا (0.1 وحدة) «معنويًا»، فالفاصل أو حجم الأثر لازم يتقالوا مع p.',
    en: 't = (x̄ − μ₀)/(s/√n) with n−1 degrees of freedom. If |t| exceeds the critical value (2.064 at df=24 for 5%) the null is rejected. The test and the interval carry the same information: when μ₀ lies outside the 95% interval the test rejects at 5%, exactly. And p does not state the size of the difference: a very large sample makes a trivial gap of 0.1 units "significant", so the interval or the effect size must be quoted with p.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك μ₀ لحد ما t يقرب من 2.064 — عندها p بتقرب من 5% والقرار على الحد بالظبط.',
    en: '<b>Try this:</b> slide μ₀ until t approaches 2.064: p approaches 5% and the decision sits exactly on the boundary.'
  },
  schematic: false,
  source: { label: 'One-sample t test; critical values — NIST/SEMATECH 1.3.6.7.2', url: 'https://en.wikipedia.org/wiki/Student%27s_t-test' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var n = 25, mu0 = 103;
    // عيّنة ثابتة من N(100,15) ببذرة، عشان الأرقام ما تتغيّرش مع تحريك μ0.
    var sample = [], r = S.rng(4500);
    for (var i = 0; i < 200; i++) sample.push(100 + 15 * r.normal());

    var mT = api.metric({ label: { ar: 'الإحصاء t', en: 't statistic' } });
    var mP = api.metric({ label: { ar: 'القيمة الاحتمالية', en: 'p-value' } });
    var mCrit = api.metric({ label: { ar: 'الحد الحرج 5%', en: 'Critical (5%)' } });
    var mDec = api.metric({ label: { ar: 'القرار', en: 'Decision' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 3, max: 200, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'القيمة المفترضة μ₀', en: 'Hypothesised μ₀' }, min: 92, max: 108, step: 0.5, value: mu0,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { mu0 = v; draw(); }
    });

    function draw() {
      var data = sample.slice(0, n);
      var res = S.tTest1(data, mu0);
      var crit = S.tInv(0.975, n - 1);
      mT.set(res.t.toFixed(2)); mP.set(res.p.toFixed(4)); mCrit.set(crit.toFixed(3));
      var reject = Math.abs(res.t) > crit;
      mDec.set(reject ? api.t('نرفض H0', 'reject H0') : api.t('ما نرفضش', 'do not reject'));
      mDec.tone(reject ? D.C.amber : D.C.grey);

      var hi = Math.max(4, Math.abs(res.t) * 1.3, crit * 1.3);
      var yMax = S.tPdf(0, n - 1) * 1.1;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: -hi, xmax: hi, ymin: 0, ymax: yMax, pad: { l: 18, r: 18, t: 24, b: 40 } });
      D.bg(p);
      // منطقتا الرفض
      var ax = [], ay = [];
      for (var v = crit; v <= hi; v += hi / 200) { ax.push(v); ay.push(S.tPdf(v, n - 1)); }
      D.area(p, ax, ay, 0, 'rgba(247,178,63,0.3)');
      var bx = [], by = [];
      for (var w = -hi; w <= -crit; w += hi / 200) { bx.push(w); by.push(S.tPdf(w, n - 1)); }
      D.area(p, bx, by, 0, 'rgba(247,178,63,0.3)');
      var cx = [], cy = [];
      for (var u = -hi; u <= hi; u += hi / 300) { cx.push(u); cy.push(S.tPdf(u, n - 1)); }
      D.line(p, cx, cy, { color: D.C.teal, width: 2.2 });
      D.vline(p, res.t, { color: D.C.red, label: 't = ' + res.t.toFixed(2) });
      D.vline(p, crit, { color: 'rgba(247,178,63,0.9)', dash: [3, 3] });
      D.vline(p, -crit, { color: 'rgba(247,178,63,0.9)', dash: [3, 3] });
      D.gridX(p, D.niceTicks(-hi, hi, 6), function (v) { return v.toFixed(1); });
      D.note(p, p.x0, p.y1 + 4, api.t('x̄ = ', 'x̄ = ') + S.mean(data).toFixed(2) + api.t(' · s = ', ' · s = ') + S.sd(data).toFixed(2), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الاختبار بيقيس «كام خطأ معياري بين المتوسط والقيمة المفترضة». نفس المعلومة موجودة في الفاصل: لو μ₀ بره الفاصل، الاختبار بيرفض.',
      '<b>Takeaway:</b> the test measures how many standard errors separate the mean from the hypothesised value. The interval holds the same information: μ₀ outside it means rejection.'));

    api.onRedraw(draw);
    draw();
  }
});
