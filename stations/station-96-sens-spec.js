// ==========================================================================
// المحطة 96 — الحساسية والنوعية: مقايضة عند حد القرار
// الفكرة: عند أي عتبة للاختبار، تحرّك العتبة بيزوّد الحساسية وينقص النوعية.
// مفيش عتبة بتدي الاتنين 100% — الاختيار بيعتمد على تكلفة كل نوع خطأ.
// الأرقام: الحساسية = P(فوق العتبة | مريض)، النوعية = P(تحت العتبة | سليم).
// المرجع: sensitivity and specificity؛ ROC.
// ==========================================================================
LAB.define({
  id: 'sens-spec', num: 96,
  category: 'medical',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18c3 0 4-12 9-12s6 12 9 12"/><path d="M14 6v12" opacity=".6"/></svg>',
  title: { ar: 'حرّك العتبة: حساسية أعلى، نوعية أقل', en: 'Move the cut-off: more sensitivity, less specificity' },
  subtitle: { ar: 'مقايضة حد القرار', en: 'The threshold trade-off' },
  card: {
    ar: 'حرّك العتبة لليسار: الحساسية بتقرب 100% والموجبين الكاذبين بيكتروا. العتبة قرار، مش خاصية في الاختبار.',
    en: 'Move the cut-off left and sensitivity approaches 100% while false positives pile up. The threshold is a decision, not a property of the test.'
  },
  fact: {
    ar: 'الاختبار الطبي بيطلع رقمًا، والقرار بيعتمد على عتبة. الحساسية = نسبة المرضى اللي الاختبار بيلقطهم، والنوعية = نسبة السليمين اللي بيطلعوا سالبين. تحريك العتبة بيبادل بينهم: عتبة أقل = حساسية أعلى ونوعية أقل. مؤشر يودن (الحساسية + النوعية − 1) بيدي أقصى مجموع، لكنه مش دايمًا الاختيار الصح: في مرض معدٍ خطير تفضّل حساسية عالية حتى لو النوعية نزلت، وفي حالة قلق بسيط تفضّل نوعية عالية. لاحظ إن الحساسية والنوعية خصائص الاختبار، لكن PPV وNPV بيتغيّروا مع انتشار المرض.',
    en: 'A medical test produces a number, and the decision rests on a threshold. Sensitivity is the share of cases the test catches; specificity is the share of healthy people it clears. Moving the threshold trades one for the other: a lower cut-off means more sensitivity and less specificity. Youden\'s index (sensitivity + specificity − 1) marks the best combined point, though it is not always the right choice: for a dangerous infectious disease you prefer high sensitivity even at the cost of specificity, while for a low-stakes worry you prefer specificity. Note that sensitivity and specificity belong to the test, while PPV and NPV move with prevalence.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك العتبة ناحية المرضى: الحساسية 98% والنوعية 70% — النوعية دفعت الثمن.',
    en: '<b>Try this:</b> move the threshold toward the sick group: sensitivity 98% with specificity 70%, and specificity paid for it.'
  },
  schematic: false,
  source: { label: 'Sensitivity and specificity; threshold trade-off', url: 'https://en.wikipedia.org/wiki/Sensitivity_and_specificity' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var sep = 2.2, sd = 1, cut = 1.1;
    var mSens = api.metric({ label: { ar: 'الحساسية', en: 'sensitivity' } });
    var mSpec = api.metric({ label: { ar: 'النوعية', en: 'specificity' } });
    var mYou = api.metric({ label: { ar: 'مؤشر يودن', en: "Youden's J" } });
    var mErr = api.metric({ label: { ar: 'أخطاء / 100', en: 'errors / 100' } });

    api.ui.slider(api.panel, {
      label: { ar: 'قوة الفصل بين المجموعتين', en: 'Separation between groups' }, min: 0.2, max: 4.5, step: 0.1, value: sep,
      format: function (v) { return v.toFixed(1) + 'σ'; }, oninput: function (v) { sep = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'العتبة', en: 'Threshold' }, min: -1, max: 4, step: 0.05, value: cut,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { cut = v; draw(); }
    });

    function draw() {
      var muWell = 0, muSick = sep;
      var sens = 1 - S.normalCdf((cut - muSick) / sd);
      var spec = S.normalCdf((cut - muWell) / sd);
      var you = sens + spec - 1;
      mSens.set((sens * 100).toFixed(1) + '%');
      mSpec.set((spec * 100).toFixed(1) + '%');
      mYou.set(you.toFixed(3));
      mErr.set(((1 - sens) * 50 + (1 - spec) * 50).toFixed(1));

      var lo = Math.min(muWell, muSick) - 4, hi = Math.max(muWell, muSick) + 4;
      var peak = S.normalPdf(muWell, muWell, sd);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: peak * 1.2, pad: { l: 44, r: 20, t: 26, b: 42 } });
      D.bg(p);
      D.axes(p);
      var xw = [], yw = [], xs = [], ys = [], xfn = [], yfn = [], xfp = [], yfp = [], i, x;
      for (i = 0; i <= 240; i++) {
        x = lo + (hi - lo) * i / 240;
        var vw = S.normalPdf(x, muWell, sd), vs = S.normalPdf(x, muSick, sd);
        xw.push(x); yw.push(vw); xs.push(x); ys.push(vs);
        if (x >= cut) { xfp.push(x); yfp.push(vw); }
        if (x <= cut) { xfn.push(x); yfn.push(vs); }
      }
      D.area(p, xw, yw, 0, 'rgba(147,166,192,0.18)');
      D.area(p, xs, ys, 0, 'rgba(239,100,114,0.14)');
      if (yfp.length > 1) D.area(p, xfp, yfp, 0, 'rgba(247,178,63,0.45)');
      if (yfn.length > 1) D.area(p, xfn, yfn, 0, 'rgba(239,100,114,0.45)');
      D.line(p, xw, yw, { color: D.C.grey, width: 2 });
      D.line(p, xs, ys, { color: D.C.red, width: 2 });
      D.vline(p, cut, { color: D.C.ink, dash: false });
      D.note(p, p.X(cut) + 4, p.y1 + 12, api.t('العتبة', 'threshold'), { size: 9 });
      D.legend(p, [
        { label: api.t('سليم', 'healthy'), color: D.C.grey },
        { label: api.t('مريض', 'sick'), color: D.C.red },
        { label: api.t('موجب كاذب', 'false positive'), color: D.C.amber },
        { label: api.t('سالب كاذب', 'false negative'), color: 'rgba(239,100,114,0.9)' }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('حساسية ' + (sens * 100).toFixed(0) + '%  ·  نوعية ' + (spec * 100).toFixed(0) + '%',
        'sens ' + (sens * 100).toFixed(0) + '%  ·  spec ' + (spec * 100).toFixed(0) + '%'), { size: 9, align: 'right', color: D.C.amber });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الحساسية والنوعية متبادلتان. العتبة بتختار مين يتحمل الخطأ: المريض اللي فات، ولا السليم اللي اتخض.',
      '<b>Takeaway:</b> sensitivity and specificity trade against each other. The threshold decides who carries the error: the missed patient or the frightened healthy person.'));

    api.onRedraw(draw);
    draw();
  }
});
