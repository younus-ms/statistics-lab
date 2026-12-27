// ==========================================================================
// المحطة 48 — اختبار النسبة
// الفكرة: هل نسبة النجاح بتختلف عن قيمة مفترضة؟ z = (p̂ − p₀)/√(p₀(1−p₀)/n).
// المحطة بتوضّح كمان الفرق بين اختبار النسبة وفاصل النسبة (ويلسون).
// الأرقام: 60 نجاح من 100 مقابل p₀=0.5 ← z = 2.0، p = 0.046.
// المرجع: one-proportion z test؛ وشروط استخدامه (np₀ وn(1−p₀) ≥ 10).
// ==========================================================================
LAB.define({
  id: 'proportion-test', num: 48,
  category: 'tests',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 4v16"/><path d="M12 8a4 4 0 0 1 0 8" opacity=".6"/></svg>',
  title: { ar: 'اختبار النسبة: 60 من 100 كفاية؟', en: 'A proportion test: is 60 out of 100 enough?' },
  subtitle: { ar: 'الفرض عن نسبة', en: 'A hypothesis about a share' },
  card: {
    ar: 'حرّك عدد النجاحات: z بيطلع من الفرق مقسومًا على الخطأ المعياري تحت الفرض الصفري، مش على p̂.',
    en: 'Move the success count: z is the gap over the standard error under the null, not over p̂.'
  },
  fact: {
    ar: 'الاختبار: z = (p̂ − p₀)/√(p₀(1−p₀)/n)، والخطأ المعياري بيتحسب من p₀ (الفرض الصفري) مش من p̂ — فرق مهم بيغلط فيه كثيرون. مثال: 60 من 100 وp₀=0.5 ← z = 0.1/0.05 = 2.0 وp = 0.046، يعني رفض عند 5% بالكاد. نفس البيانات كفاصل: p̂=0.6 وفاصل ويلسون حوالي [0.50, 0.69]، الحد الأدنى لامس 0.5 — وده متسق مع النتيجة الحدّية. الشرط: np₀ وn(1−p₀) لازم يكونوا 10 أو أكتر ليكون التقريب الطبيعي مقبولًا.',
    en: 'The test is z = (p̂ − p₀)/√(p₀(1−p₀)/n), with the standard error built from p₀ (the null), not from p̂ — a distinction many get wrong. With 60 of 100 against p₀ = 0.5: z = 0.1/0.05 = 2.0 and p = 0.046, a bare rejection at 5%. The same data as an interval give p̂ = 0.6 with a Wilson interval of about [0.50, 0.69], its lower edge touching 0.5 — consistent with a borderline result. The normal approximation needs np₀ and n(1−p₀) of at least 10.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> 60 من 100 ← p = 0.046. زوّد نجاح واحد (61) وشوف p بتنزل للنص تقريبًا.',
    en: '<b>Try this:</b> 60 of 100 gives p = 0.046; add one success and p nearly halves.'
  },
  schematic: false,
  source: { label: 'One-proportion z test; normal approximation conditions', url: 'https://en.wikipedia.org/wiki/Statistical_hypothesis_test' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var n = 100, x = 60, p0 = 0.5;
    var mPhat = api.metric({ label: { ar: 'النسبة المرصودة', en: 'Observed share' }, unit: '%' });
    var mZ = api.metric({ label: { ar: 'الإحصاء z', en: 'z statistic' } });
    var mP = api.metric({ label: { ar: 'القيمة الاحتمالية', en: 'p-value' } });
    var mCond = api.metric({ label: { ar: 'شرط التقريب', en: 'Approximation ok?' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد النجاحات', en: 'Successes' }, min: 0, max: 200, step: 1, value: x,
      format: function (v) { return String(Math.min(v, n)); }, oninput: function (v) { x = Math.min(v, n); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 10, max: 200, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; if (x > n) x = n; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'النسبة المفترضة p₀', en: 'Hypothesised p₀' }, min: 0.1, max: 0.9, step: 0.05, value: p0,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { p0 = v; draw(); }
    });

    function draw() {
      var ph = x / n;
      var se = Math.sqrt(p0 * (1 - p0) / n);
      var z = (ph - p0) / se;
      var p = 2 * (1 - S.normalCdf(Math.abs(z)));
      mPhat.set((ph * 100).toFixed(1)); mZ.set(z.toFixed(2)); mP.set(p.toFixed(4));
      var ok = (n * p0 >= 10 && n * (1 - p0) >= 10);
      mCond.set(ok ? api.t('مقبول', 'ok') : api.t('ضعيف', 'weak'));
      mCond.tone(ok ? D.C.green : D.C.red);
      mP.tone(p < 0.05 ? D.C.amber : D.C.grey);

      var hi = 4.5, yMax = S.normalPdf(0) * 1.1;
      var p1 = D.plot(st.ctx, st.w, st.h, { xmin: -hi, xmax: hi, ymin: 0, ymax: yMax, pad: { l: 18, r: 18, t: 26, b: 40 } });
      D.bg(p1);
      var ax = [], ay = [];
      for (var v = Math.abs(z); v <= hi; v += hi / 200) { ax.push(v); ay.push(S.normalPdf(v)); }
      D.area(p1, ax, ay, 0, 'rgba(247,178,63,0.32)');
      var bx = [], by = [];
      for (var w = -hi; w <= -Math.abs(z); w += hi / 200) { bx.push(w); by.push(S.normalPdf(w)); }
      D.area(p1, bx, by, 0, 'rgba(247,178,63,0.32)');
      var cx = [], cy = [];
      for (var u = -hi; u <= hi; u += hi / 300) { cx.push(u); cy.push(S.normalPdf(u)); }
      D.line(p1, cx, cy, { color: D.C.teal, width: 2.2 });
      D.vline(p1, z, { color: D.C.red, label: 'z = ' + z.toFixed(2) });
      D.vline(p1, 1.96, { color: 'rgba(147,166,192,0.7)', dash: [3, 3] });
      D.gridX(p1, [-4, -3, -2, -1, 0, 1, 2, 3, 4], function (v) { return String(v); });
      D.note(p1, p1.x0, p1.y1 + 4, api.t('الخطأ المعياري محسوب من p₀ = ', 'standard error built from p₀ = ') + p0.toFixed(2), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> في اختبار النسبة الخطأ المعياري بيتحسب من فرضك الصفري مش من بياناتك. والنتيجة الحدّية (p ≈ 0.05) لازم تتقال معاها نسبة وفاصل.',
      '<b>Takeaway:</b> a proportion test builds its standard error from the null, not from the data. And a borderline p needs the observed share and its interval alongside.'));

    api.onRedraw(draw);
    draw();
  }
});
