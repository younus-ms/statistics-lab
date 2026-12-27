// ==========================================================================
// المحطة 36 — فاصل t ضد فاصل z
// الفكرة: لما σ غير معروف (الحالة الواقعية)، نستخدم s من العيّنة وt بدل z.
// الفرق كبير في العينات الصغيرة وبيختفي في الكبيرة.
// الأرقام: n=5: t(0.975,4) = 2.776 مقابل 1.96 ← الفاصل أعرض 42%.
// المرجع: فاصل الثقة باستخدام توزيع t؛ NIST 1.3.6.7.2.
// ==========================================================================
LAB.define({
  id: 't-interval', num: 36,
  category: 'estimation',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 9h16M4 15h16"/><path d="M8 5v4M16 15v4"/></svg>',
  title: { ar: 'فاصل t: الحقيقة لما σ مجهول', en: 'The t interval: reality when σ is unknown' },
  subtitle: { ar: 'العيّنة الصغيرة بتدفع ثمن', en: 'Small samples pay a price' },
  card: {
    ar: 'حرّك n: عند 5 أفراد الفاصل أعرض بـ 42% من فاصل z، وعند 100 الفرق أقل من 3%.',
    en: 'Move n: at five observations the interval is 42% wider than the z interval; at 100 the gap is under 3%.'
  },
  fact: {
    ar: 'في العمل الحقيقي σ مش معروف، فبنستخدم s من العيّنة ونستبدل z بـ t بدرجات حرية n−1: x̄ ± t·s/√n. عند n=5 (df=4) القيمة 2.776 بدل 1.96، فالفاصل أعرض 42% — تكلفة عدم معرفة σ. عند n=10 (df=9) 2.262 (+15%)، وعند n=30 (df=29) 2.045 (+4.3%)، وعند n=100 1.984 (+1.2%). كمان s نفسه بيتقلب من عيّنة لعيّنة، وده مصدر إضافي للتذبذب ما بيظهرش في فاصل z. عشان كده الجداول بتستخدم t دايمًا تقريبًا، والـ z بيتقال كتقريب للعينات الكبيرة.',
    en: 'In real work σ is unknown, so s from the sample replaces it and t with n−1 degrees of freedom replaces z: x̄ ± t·s/√n. At n=5 (df=4) the multiplier is 2.776 instead of 1.96, a 42% wider interval — the price of not knowing σ. At n=10 (df=9) it is 2.262 (+15%), at n=30 (df=29) 2.045 (+4.3%), and at n=100 1.984 (+1.2%). The sample s also wobbles from sample to sample, an extra source of variability a z interval does not have. That is why tables use t almost always and treat z as the large-sample approximation.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> عند n = 5 الفاصل أوسع بـ 42%؛ عند 30 الفرق 4% بس. أقل من 30 استخدم t، وفوق 100 الفرق مش مهم.',
    en: '<b>Try this:</b> at n = 5 the interval is 42% wider; at 30 it is 4%. Below 30 use t, and above 100 the difference stops mattering.'
  },
  schematic: false,
  source: { label: 't interval for a mean; critical values — NIST/SEMATECH 1.3.6.7.2', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3672.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 10, s = 10, xbar = 100;
    var mT = api.metric({ label: { ar: 't الحرجة', en: 't critical' } });
    var mZ = api.metric({ label: { ar: 'z الحرجة', en: 'z critical' } });
    var mWt = api.metric({ label: { ar: 'عرض فاصل t', en: 't interval width' } });
    var mExtra = api.metric({ label: { ar: 'زيادة عن z', en: 'Wider than z' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 2, max: 200, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الانحراف المعياري للعيّنة s', en: 'Sample sd s' }, min: 1, max: 30, step: 1, value: s,
      format: function (v) { return String(v); }, oninput: function (v) { s = v; draw(); }
    });

    function draw() {
      var df = n - 1;
      var tc = S.tInv(0.975, df), zc = 1.959964;
      var wt = 2 * tc * s / Math.sqrt(n), wz = 2 * zc * s / Math.sqrt(n);
      mT.set(tc.toFixed(3)); mZ.set(zc.toFixed(3));
      mWt.set(wt.toFixed(2)); mExtra.set(((wt / wz - 1) * 100).toFixed(1));
      mT.tone(D.C.amber);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 1, xmax: 100, ymin: 0, ymax: 6, pad: { l: 46, r: 16, t: 24, b: 38 } });
      D.bg(p);
      D.gridY(p, [0, 1.96, 3, 4, 5], function (v) { return v.toFixed(1); });
      D.axes(p);
      var xs = [], ys = [];
      for (var k = 2; k <= 100; k++) { xs.push(k); ys.push(S.tInv(0.975, k - 1)); }
      D.line(p, xs, ys, { color: D.C.amber, width: 2.4 });
      D.hline(p, 1.96, { color: 'rgba(147,166,192,0.8)', label: api.t('z = 1.96', 'z = 1.96') });
      D.vline(p, n, { color: D.C.teal, label: 'n = ' + n });
      D.gridX(p, [2, 5, 10, 20, 30, 50, 70, 100], function (v) { return String(v); });
      D.note(p, p.x0, p.y1 + 4, api.t('القيمة الحرجة t بدرجات حرية n−1', 't critical value at n−1 df'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> لو σ مجهول — وهو دايمًا — الفاصل الصح هو t. فرق z عن t هو ثمن عدم معرفتك، وبيختفي مع العيّنة الكبيرة بس.',
      '<b>Takeaway:</b> when σ is unknown, which is always, the honest interval uses t. Its gap from z is the price of that ignorance, and only a large sample pays it off.'));

    api.onRedraw(draw);
    draw();
  }
});
