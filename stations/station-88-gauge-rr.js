// ==========================================================================
// المحطة 88 — خطأ نظام القياس (Gauge R&R)
// الفكرة: قبل ما تحكم على العملية، لازم تعرف الخطأ اللي جاي من جهاز القياس
// نفسه (التكرارية) ومن اللي بيقيس (التكرارية بين الأشخاص).
// الأرقام: %GRR = 100·√(σ²_rep + σ²_oper)/السماحية؛ وndc = 1.41·PV/GRR.
// المرجع: measurement systems analysis؛ AIAG Gauge R&R.
// ==========================================================================
LAB.define({
  id: 'gauge-rr', num: 88,
  category: 'qc',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 4a8 8 0 108 8"/><path d="M12 12l5-3"/><circle cx="12" cy="12" r="1.4"/></svg>',
  title: { ar: 'القياس نفسه بيعمل ضوضاء', en: 'The measurement is itself noise' },
  subtitle: { ar: 'التكرارية وقابلية التكرار', en: 'Repeatability and reproducibility' },
  card: {
    ar: 'زوّد خطأ الجهاز أو خطأ المشغّل: نسبة GRR بتطلع فوق 30%، ووقتها أي خريطة ضبط هتبقى بتقيس الجهاز مش العملية.',
    en: 'Raise equipment or operator error and %GRR passes 30%, at which point any control chart is measuring the gauge rather than the process.'
  },
  fact: {
    ar: 'التكرارية (repeatability) = نفس الشخص يقيس نفس القطعة مرتين ← خطأ الجهاز. قابلية التكرار (reproducibility) = أشخاص مختلفين يقيسوا نفس القطعة ← خطأ المشغّل. الاتنين بيتجمعوا: σ²_GRR = σ²_rep + σ²_oper. النسبة للمواصفات: %GRR = 100·σ_GRR/السماحية، والحكم الشائع: أقل من 10% مقبول، 10–30% مقبول بشروط، أكبر من 30% مرفوض. و«عدد الفئات المميزة» ndc = 1.41·(σ_parts/σ_GRR) لازم يكون ≥5 عشان النظام يقدر يفرّق بين القطع. لو النظام مش قادر يفرّق، تحسين العملية بيبقى مش ملحوظ.',
    en: 'Repeatability is the same person measuring the same part twice, which is equipment error. Reproducibility is different people measuring the same part, which is operator error. They combine as σ²_GRR = σ²_rep + σ²_oper. Relative to the tolerance, %GRR = 100·σ_GRR/tolerance, with the usual reading: under 10% acceptable, 10–30% conditional, above 30% unacceptable. The number of distinct categories, ndc = 1.41·(σ_parts/σ_GRR), should be at least 5 for the system to tell parts apart. If it cannot, process improvement becomes invisible.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي خطأ المشغّل 0.6: %GRR بيقرب من 30%، وndc بينزل تحت 5 — النظام بقى أعمى.',
    en: '<b>Try this:</b> set operator error to 0.6: %GRR approaches 30% and ndc drops below 5, so the system has gone blind.'
  },
  schematic: false,
  source: { label: 'Measurement systems analysis; Gauge R&R', url: 'https://en.wikipedia.org/wiki/Measurement_systems_analysis' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var rep = 0.2, oper = 0.2, partSd = 1.0, tol = 4;
    var mGr = api.metric({ label: { ar: '%GRR', en: '%GRR' } });
    var mEv = api.metric({ label: { ar: '% تكرارية', en: '% repeatability' } });
    var mAv = api.metric({ label: { ar: '% مشغّل', en: '% operator' } });
    var mNdc = api.metric({ label: { ar: 'فئات مميزة ndc', en: 'distinct categories' } });

    api.ui.slider(api.panel, {
      label: { ar: 'خطأ الجهاز (تكرارية)', en: 'Equipment error (repeatability)' }, min: 0, max: 1.5, step: 0.05, value: rep,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { rep = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'خطأ المشغّل', en: 'Operator error' }, min: 0, max: 1.5, step: 0.05, value: oper,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { oper = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'تشتت القطع الحقيقي', en: 'True part spread' }, min: 0.2, max: 3, step: 0.05, value: partSd,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { partSd = v; draw(); }
    });

    function draw() {
      var grr = Math.sqrt(rep * rep + oper * oper);
      var pctGr = 100 * grr / tol;
      var ndc = 1.41 * partSd / Math.max(1e-9, grr);
      mGr.set(pctGr.toFixed(1) + '%');
      mEv.set((100 * rep / tol).toFixed(1) + '%');
      mAv.set((100 * oper / tol).toFixed(1) + '%');
      mNdc.set(ndc.toFixed(1));

      var lo = 40, hi = 60;
      var peak = 0.6;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: 1.0, pad: { l: 44, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.axes(p);
      var xs = [], ys = [], xs2 = [], ys2 = [], i, x;
      for (i = 0; i <= 200; i++) {
        x = lo + (hi - lo) * i / 200;
        xs.push(x); ys.push(S.normalPdf(x, 50, partSd));
        xs2.push(x); ys2.push(S.normalPdf(x, 50, Math.sqrt(partSd * partSd + grr * grr)));
      }
      var m1 = Math.max.apply(null, ys), m2 = Math.max.apply(null, ys2);
      var sc = Math.max(m1, m2);
      D.area(p, xs, ys, 0, 'rgba(55,214,194,0.16)');
      D.line(p, xs, ys, { color: D.C.teal, width: 2.4 });
      D.line(p, xs2, ys2, { color: D.C.red, width: 2, dash: [5, 4] });
      D.vline(p, 50 - tol / 2, { color: 'rgba(147,166,192,0.6)' });
      D.vline(p, 50 + tol / 2, { color: 'rgba(147,166,192,0.6)' });
      D.note(p, p.X(50), p.y0 + 15, api.t('السماحية', 'tolerance'), { size: 9, align: 'center' });
      D.legend(p, [
        { label: api.t('تشتت القطع', 'part spread'), color: D.C.teal },
        { label: api.t('المرصود + خطأ القياس', 'observed + gauge error'), color: D.C.red }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      var vc = pctGr < 10 ? D.C.green : (pctGr < 30 ? D.C.amber : D.C.red);
      D.note(p, p.x1 - 4, p.y1 + 12, '%GRR ' + pctGr.toFixed(1) + '%  ·  ndc ' + ndc.toFixed(1), { size: 10, align: 'right', color: vc });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> قبل ما تلوم العملية، اتأكد إن نظام القياس بيشوفها. %GRR فوق 30% معناه إنك بتقيس الجهاز، مش المنتج.',
      '<b>Takeaway:</b> before blaming the process, check that the gauge can see it. Above 30% GRR you are measuring the instrument, not the product.'));

    api.onRedraw(draw);
    draw();
  }
});
