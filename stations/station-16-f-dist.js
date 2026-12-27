// ==========================================================================
// المحطة 16 — توزيع F
// الفكرة: نسبة تباينين. أساس تحليل التباين (ANOVA) ومقارنة نماذج الانحدار.
// الأرقام: F(0.95; 2, 12) = 3.885، F(0.95; 3, 10) = 3.708،
// F(0.95; 1, 10) = 4.965، F(0.99; 1, 10) = 10.044.
// المرجع: NIST/SEMATECH 1.3.6.7.3 — Upper critical values of the F distribution.
// ==========================================================================
LAB.define({
  id: 'f-dist', num: 16,
  category: 'distributions',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19c2 0 2-13 6-13s4 9 12 9"/><path d="M3 19h18"/></svg>',
  title: { ar: 'توزيع F: نسبة تباينين', en: 'The F distribution: a ratio of two variances' },
  subtitle: { ar: 'مقارنة التشتت', en: 'Comparing spread' },
  card: {
    ar: 'حرّك درجتي الحرية: الشكل بيتغيّر والقيمة الحرجة بتتغيّر معاه. دي الأرقام اللي ANOVA بتستخدمها.',
    en: 'Move both degrees of freedom: the shape changes and the critical value moves with it. These are the numbers ANOVA uses.'
  },
  fact: {
    ar: 'لو عندك تباينين مستقلين من مجتمعين طبيعيين، نسبة (s₁²/s₂²) بعد تصحيح درجات الحرية بتتبع توزيع F بـ d1 وd2. التوزيع ملتوي لليمين دايمًا وبيبدأ من الصفر، ومتوسطه d2/(d2−2) لما d2 > 2. أهم استخدام: ANOVA بتقارن تباين «بين المجموعات» بتباين «داخل المجموعات»، ولو النسبة F أكبر من القيمة الحرجة بنرفض إن كل المتوسطات متساوية. عند d1=2 وd2=12 القيمة الحرجة 5% هي 3.885؛ وعند d1=3 وd2=10 هي 3.708.',
    en: 'With two independent variances from normal populations, the ratio s₁²/s₂² after the degrees-of-freedom correction follows an F distribution with d1 and d2. It is always right-skewed and starts at zero, with mean d2/(d2−2) when d2 > 2. Its main use: ANOVA compares the between-group variance with the within-group variance, and an F above the critical value rejects equal means. At d1=2, d2=12 the 5% critical value is 3.885; at d1=3, d2=10 it is 3.708.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي d1 = 2 وd2 = 12 — القيمة الحرجة 3.885 بالظبط زي جدول F. بعدين كبّر d2 لـ 60 وشوفها بتنزل ناحية 3.15.',
    en: '<b>Try this:</b> set d1 = 2, d2 = 12 and the critical value reads 3.885, exactly the F table. Raise d2 to 60 and watch it fall towards 3.15.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.6.7.3 — Upper critical values of the F distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3673.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var d1 = 2, d2 = 12, x = 2;
    var mCrit = api.metric({ label: { ar: 'F الحرجة 95%', en: 'F critical 95%' } });
    var mMode = api.metric({ label: { ar: 'المنوال', en: 'Mode' } });
    var mMean = api.metric({ label: { ar: 'المتوسط', en: 'Mean' } });
    var mTail = api.metric({ label: { ar: 'P(F > x)', en: 'P(F > x)' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'd1 (بسط)', en: 'd1 (numerator)' }, min: 1, max: 20, step: 1, value: d1,
      format: function (v) { return String(v); }, oninput: function (v) { d1 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'd2 (مقام)', en: 'd2 (denominator)' }, min: 1, max: 80, step: 1, value: d2,
      format: function (v) { return String(v); }, oninput: function (v) { d2 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'القيمة x', en: 'Value x' }, min: 0.1, max: 8, step: 0.1, value: x,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { x = v; draw(); }
    });

    function draw() {
      var crit = S.fInv(0.95, d1, d2);
      var tail = 1 - S.fCdf(x, d1, d2);
      var mode = d2 > 2 ? ((d1 - 2) / d1) * (d2 / (d2 + 2)) : 0;
      var mean = d2 > 2 ? d2 / (d2 - 2) : NaN;
      mCrit.set(crit.toFixed(3));
      // عند d1 = 2 المنوال بيقع على الصفر نفسه (أقصى كثافة عند الحد)، فبنكتب 0 مش شرطة.
      mMode.set(mode > 0 ? mode.toFixed(3) : '0.000');
      mMean.set(isNaN(mean) ? '∞' : mean.toFixed(2));
      mTail.set((tail * 100).toFixed(1));

      var hi = Math.max(crit * 1.8, 4);
      var yMax = Math.max(S.fPdf(Math.max(0.2, mode || 0.5), d1, d2), S.fPdf(0.5, d1, d2)) * 1.2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: hi, ymin: 0, ymax: yMax, pad: { l: 44, r: 16, t: 22, b: 38 } });
      D.bg(p);

      var xs = [], ys = [];
      for (var v = x; v <= hi; v += hi / 300) { xs.push(v); ys.push(S.fPdf(v, d1, d2)); }
      if (xs.length) D.area(p, xs, ys, 0, 'rgba(239,100,114,0.26)');

      var cx = [], cy = [];
      for (var u = 0.02; u <= hi; u += hi / 400) { cx.push(u); cy.push(S.fPdf(u, d1, d2)); }
      D.line(p, cx, cy, { color: D.C.pink, width: 2.4 });

      D.vline(p, crit, { color: D.C.amber, label: '95% = ' + crit.toFixed(2) });
      D.vline(p, x, { color: D.C.red, width: 1.2 });
      D.gridX(p, D.niceTicks(0, hi, 6), function (v) { return v.toFixed(1); });
      D.note(p, p.x1, p.y1 + 4, api.t('نسبة التباين F', 'variance ratio F'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> F بتقارن تباينين، فبتقولك هل الفرق بين المجموعات أكبر من التشتت الطبيعي جواها. القيمة الحرجة محسوبة مش محفوظة.',
      '<b>Takeaway:</b> F compares two variances, so it answers whether the gap between groups is larger than the noise inside them. The critical value is computed, not memorised.'));

    api.onRedraw(draw);
    draw();
  }
});
