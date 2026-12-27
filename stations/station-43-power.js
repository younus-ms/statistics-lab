// ==========================================================================
// المحطة 43 — خطأ النوع الأول والتاني والقوة
// الفكرة: أي اختبار بيقرر، فممكن يغلط بطريقتين: يرفض فرضًا صحيحًا (α)،
// أو يقبل فرضًا غلط (β). والقوة = 1 − β.
// المحاكاة: نرسم توزيعي H0 وH1، ونحسب المساحات، ونجري محاكاة تأكيدية.
// الأرقام: α=0.05 (ذيلان)، تأثير 0.5σ، n=30 ← القوة ≈ 0.78 لعينة واحدة
// (ولعينتين مستقلتين نفس الحجم لكل مجموعة تنزل لحوالي 0.56).
// المرجع: خطأ النوع الأول/التاني والقوة (Neyman–Pearson).
// ==========================================================================
LAB.define({
  id: 'power', num: 43,
  category: 'tests',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18c4 0 3-10 7-10s3 10 7 10 3-6 4-6"/><path d="M3 18h18"/></svg>',
  title: { ar: 'غلطتين مختلفتين: α وβ والقوة', en: 'Two different mistakes: α, β and power' },
  subtitle: { ar: 'النوع الأول والتاني', en: 'Type I and Type II error' },
  card: {
    ar: 'زوّد حجم العيّنة أو حجم التأثير: المنطقة الحمراء (خطأ النوع التاني) بتصغر والقوة بتكبر.',
    en: 'Raise the sample size or the effect: the red region (Type II error) shrinks and power grows.'
  },
  fact: {
    ar: 'خطأ النوع الأول (α) = إنك ترفض H0 وهي صحيحة — بتحكمه أنت عند 5% أو 1%. خطأ النوع التاني (β) = إنك ما ترفضش H0 وهي غلط — بيعتمد على حجم التأثير وn والتشتت. القوة = 1 − β، وهي اللي بتحدد فرصتك إنك تكتشف تأثيرًا موجودًا فعلاً. القاعدة الشائعة: قوة 80% حد أدنى. لاحظ إن تقليل α بيزوّد β لو n ثابتة (مقايضة)، وإن زيادة n بتقلل الاتنين مع بعض — عشان كده حجم العيّنة هو الأداة الحقيقية.',
    en: 'A Type I error (α) is rejecting a true null: you set it at 5% or 1%. A Type II error (β) is failing to reject a false null, and it depends on the effect size, n and the spread. Power is 1 − β and it decides your chance of detecting a real effect; 80% is the usual floor. Note that lowering α raises β at fixed n (a trade-off), while raising n lowers both — which is why sample size is the real lever.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي التأثير 0.2σ عند n = 30: القوة أقل من 20%، يعني الاختبار غالبًا مش هيلاقي فرقًا موجودًا.',
    en: '<b>Try this:</b> set the effect to 0.2σ at n = 30 and power falls below 20%: the test would usually miss a real difference.'
  },
  schematic: false,
  source: { label: 'Type I and Type II errors; statistical power', url: 'https://en.wikipedia.org/wiki/Statistical_power' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 30, effect = 0.5, alpha = 0.05;
    var mPower = api.metric({ label: { ar: 'القوة 1−β', en: 'Power 1−β' }, unit: '%' });
    var mBeta = api.metric({ label: { ar: 'خطأ النوع التاني β', en: 'Type II error β' }, unit: '%' });
    var mCrit = api.metric({ label: { ar: 'الحد الحرج', en: 'Critical value' } });
    var mSim = api.metric({ label: { ar: 'محاكاة: نسبة الكشف', en: 'Simulated detection' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 5, max: 200, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم التأثير (بوحدات σ)', en: 'Effect size (in σ)' }, min: 0.1, max: 1.5, step: 0.05, value: effect,
      format: function (v) { return v.toFixed(2) + 'σ'; }, oninput: function (v) { effect = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'مستوى الدلالة α', en: 'Significance α' },
      options: [{ value: '0.05', label: { ar: '5%', en: '5%' } }, { value: '0.01', label: { ar: '1%', en: '1%' } }],
      value: '0.05', onchange: function (v) { alpha = Number(v); draw(); }
    });

    function draw() {
      // التوزيعان على مقياس الإحصاء z: H0 عند 0، وH1 عند effect·√n.
      var shift = effect * Math.sqrt(n);
      // الحد الحرج لاختبار ذيليْن (زي ما هو شائع في حساب القوة).
      var crit = S.normalInv(1 - alpha / 2);
      var power = 1 - S.normalCdf(crit - shift);
      mPower.set((power * 100).toFixed(1));
      mBeta.set(((1 - power) * 100).toFixed(1));
      mCrit.set(crit.toFixed(2));

      // محاكاة تأكيدية: 2000 تجربة، كل واحدة تسحب متوسطًا من H1 وتقرر.
      var r = S.rng(4300 + n), hits = 0;
      for (var i = 0; i < 2000; i++) {
        var z = shift + r.normal();
        if (z > crit) hits++;
      }
      mSim.set((hits / 2000 * 100).toFixed(1));

      var hi = Math.max(shift + 3, crit + 2);
      var yMax = S.normalPdf(0) * 1.12;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: -3, xmax: hi, ymin: 0, ymax: yMax, pad: { l: 18, r: 18, t: 24, b: 40 } });
      D.bg(p);
      // H0
      var cx = [], cy = [];
      for (var v = -3; v <= hi; v += hi / 300) { cx.push(v); cy.push(S.normalPdf(v)); }
      D.line(p, cx, cy, { color: 'rgba(147,166,192,0.9)', width: 2 });
      // H1
      var c2 = [], d2 = [];
      for (var w = -3; w <= hi; w += hi / 300) { c2.push(w); d2.push(S.normalPdf(w - shift)); }
      D.line(p, c2, d2, { color: D.C.teal, width: 2 });
      // منطقة الرفض (يمين الحد) تحت H0 = α
      var ax = [], ay = [];
      for (var u = crit; u <= hi; u += hi / 300) { ax.push(u); ay.push(S.normalPdf(u)); }
      D.area(p, ax, ay, 0, 'rgba(247,178,63,0.35)');
      // β: المساحة تحت H1 شمال الحد
      var bx = [], by = [];
      for (var q = -3; q <= crit; q += hi / 300) { bx.push(q); by.push(S.normalPdf(q - shift)); }
      D.area(p, bx, by, 0, 'rgba(239,100,114,0.22)');
      D.vline(p, crit, { color: D.C.amber, label: api.t('الحد الحرج', 'critical') });
      D.legend(p, [
        { label: api.t('H0 (فرض صفري)', 'H0 (null)'), color: 'rgba(147,166,192,0.9)' },
        { label: api.t('H1 (فرض بديل)', 'H1 (alternative)'), color: D.C.teal }
      ], { x: p.x0 + 6, y: p.y1 + 10 });
      D.gridX(p, D.niceTicks(-3, hi, 6), function (v) { return v.toFixed(1); });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> اختبار بلا قوة هو اختبار ما بيلاقيش الحقيقة. α بتحكمها، β بتحسبها من التأثير وn، وزيادة n بتحسّن الاتنين.',
      '<b>Takeaway:</b> a test without power cannot find what is there. You set α, β follows from the effect and n, and a bigger sample improves both.'));

    api.onRedraw(draw);
    draw();
  }
});
