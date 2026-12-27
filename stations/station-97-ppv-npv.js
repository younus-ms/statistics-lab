// ==========================================================================
// المحطة 97 — PPV وNPV: بيتغيّروا مع الانتشار
// الفكرة: الحساسية والنوعية خصائص الاختبار، لكن «لو نتيجتي موجبة، أنا مريض
// باحتمال كام؟» بيعتمد على انتشار المرض كمان.
// الأرقام: PPV = sens·p / (sens·p + (1−spec)(1−p))؛ NPV = spec(1−p) / (spec(1−p) + (1−sens)p).
// المرجع: positive and negative predictive values.
// ==========================================================================
LAB.define({
  id: 'ppv-npv', num: 97,
  category: 'medical',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18c5 0 4-12 9-12s4 12 9 12"/><path d="M3 12h18" opacity=".3"/></svg>',
  title: { ar: 'قيمة النتيجة الموجبة مش ثابتة', en: 'The value of a positive result is not fixed' },
  subtitle: { ar: 'PPV وNPV مع الانتشار', en: 'PPV and NPV against prevalence' },
  card: {
    ar: 'حرّك الانتشار: نفس الاختبار، ونفس الموجب معناها حاجة تانية خالص. PPV بيتحرك مع الانتشار، الحساسية لأ.',
    en: 'Move prevalence: same test, and a positive means something completely different. PPV moves with prevalence; sensitivity does not.'
  },
  fact: {
    ar: 'PPV = احتمال المرض لو النتيجة موجبة، وNPV = احتمال السلامة لو سالبة. الصيغة بتوضح إنهم بيتأثروا بالانتشار: PPV = الحساسية·الانتشار ÷ [الحساسية·الانتشار + (1−النوعية)(1−الانتشار)]. عند انتشار منخفض، PPV بيبقى صغير حتى مع اختبار ممتاز، وNPV بيقرب من 100%. فيه نقطة يتساوى فيها PPV مع الانتشار: فوقها الاختبار بيزوّد احتمال المرض، وتحتها بيقلله — يعني اختبار سيئ النوعية في مجتمع نادر ممكن يقلل الاحتمال لو نتيجته موجبة. عشان كده الاختبارات المسحية بتحتاج تأكيد باختبار تاني.',
    en: 'PPV is the chance of disease given a positive result and NPV the chance of health given a negative one. The formula shows their dependence on prevalence: PPV = sensitivity·prevalence ÷ [sensitivity·prevalence + (1−specificity)(1−prevalence)]. At low prevalence PPV stays small even for an excellent test, while NPV approaches 100%. There is a prevalence at which PPV equals prevalence: above it a positive result raises the chance of disease, below it a positive lowers it — a poor-specificity test in a rare condition can actually reduce your probability when positive. That is why screening programmes confirm with a second test.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> انتشار 1% مع حساسية 90% ونوعية 95%: PPV حوالين 15%. عند 20%: بيطلع لحوالين 82%.',
    en: '<b>Try this:</b> at 1% prevalence with 90% sensitivity and 95% specificity, PPV is about 15%. At 20% it climbs to roughly 82%.'
  },
  schematic: false,
  source: { label: 'Positive and negative predictive values', url: 'https://en.wikipedia.org/wiki/Positive_and_negative_predictive_values' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var prev = 0.05, sens = 0.90, spec = 0.95;
    var mPpv = api.metric({ label: { ar: 'PPV', en: 'PPV' } });
    var mNpv = api.metric({ label: { ar: 'NPV', en: 'NPV' } });
    var mCross = api.metric({ label: { ar: 'انتشار التعادل', en: 'break-even prevalence' } });
    var mRatio = api.metric({ label: { ar: 'PPV ÷ الانتشار', en: 'PPV ÷ prevalence' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الانتشار', en: 'Prevalence' }, min: 0.1, max: 50, step: 0.1, value: prev * 100,
      format: function (v) { return v.toFixed(1) + '%'; }, oninput: function (v) { prev = v / 100; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الحساسية', en: 'Sensitivity' }, min: 50, max: 100, step: 1, value: sens * 100,
      format: function (v) { return v.toFixed(0) + '%'; }, oninput: function (v) { sens = v / 100; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'النوعية', en: 'Specificity' }, min: 50, max: 100, step: 1, value: spec * 100,
      format: function (v) { return v.toFixed(0) + '%'; }, oninput: function (v) { spec = v / 100; draw(); }
    });

    function ppv(p, se, sp) { return se * p / (se * p + (1 - sp) * (1 - p)); }
    function npv(p, se, sp) { return sp * (1 - p) / (sp * (1 - p) + (1 - se) * p); }

    function draw() {
      var cur = ppv(prev, sens, spec), nv = npv(prev, sens, spec);
      // نقطة التعادل: PPV = p  ←  p = (1−spec)/(1−spec−sens) ... نحلها عدديًا
      var cross = 0;
      for (var q = 0.0005; q < 0.6; q += 0.0005) {
        if (ppv(q, sens, spec) > q) { cross = q; break; }
      }
      mPpv.set((cur * 100).toFixed(1) + '%');
      mNpv.set((nv * 100).toFixed(1) + '%');
      mCross.set((cross * 100).toFixed(2) + '%');
      mRatio.set((cur / Math.max(prev, 1e-9)).toFixed(2) + '×');

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 0.5, ymin: 0, ymax: 1, pad: { l: 48, r: 20, t: 26, b: 42 } });
      D.bg(p);
      D.gridX(p, [0, 0.1, 0.2, 0.3, 0.4, 0.5], function (v) { return (v * 100).toFixed(0) + '%'; });
      D.gridY(p, [0, 0.25, 0.5, 0.75, 1], function (v) { return (v * 100).toFixed(0) + '%'; });
      D.axes(p);
      var xs = [], y1 = [], y2 = [], y3 = [], i, x;
      for (i = 0; i <= 200; i++) {
        x = 0.5 * i / 200;
        xs.push(x); y1.push(ppv(x, sens, spec)); y2.push(npv(x, sens, spec)); y3.push(x);
      }
      D.line(p, xs, y3, { color: 'rgba(147,166,192,0.45)', width: 1.2, dash: [4, 4] });
      D.line(p, xs, y1, { color: D.C.teal, width: 2.6 });
      D.line(p, xs, y2, { color: D.C.amber, width: 2.2 });
      D.vline(p, prev, { color: D.C.ink, dash: false });
      st.ctx.beginPath(); st.ctx.arc(p.X(prev), p.Y(cur), 4.6, 0, Math.PI * 2); st.ctx.fillStyle = D.C.teal; st.ctx.fill();
      D.note(p, p.X(prev) + 6, p.Y(cur) - 6, 'PPV ' + (cur * 100).toFixed(0) + '%', { size: 9, color: D.C.teal });
      D.legend(p, [
        { label: 'PPV', color: D.C.teal },
        { label: 'NPV', color: D.C.amber },
        { label: api.t('الانتشار (مرجع)', 'prevalence (reference)'), color: D.C.grey }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('تعادل عند ' + (cross * 100).toFixed(2) + '%', 'break-even ' + (cross * 100).toFixed(2) + '%'), { size: 9, align: 'right' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> نتيجة موجبة معناها حاجة مختلفة في كل مجتمع. اسأل عن الانتشار قبل ما تفسّر PPV، ومتفترضش إنه رقم ثابت للاختبار.',
      '<b>Takeaway:</b> a positive result means something different in every population. Ask for prevalence before reading a PPV, and never treat it as a fixed property of the test.'));

    api.onRedraw(draw);
    draw();
  }
});
