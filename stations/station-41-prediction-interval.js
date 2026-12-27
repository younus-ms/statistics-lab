// ==========================================================================
// المحطة 41 — فاصل التقدير ضد فاصل التنبؤ
// الفكرة: فاصل الثقة بيوصف متوسط المجتمع، وفاصل التنبؤ بيوصف قيمة فردية
// جاية. الاتنين مختلفين تمامًا، والتنبؤ أوسع دايمًا.
// الأرقام: فاصل التنبؤ = x̄ ± t·s·√(1 + 1/n)، فعند n كبير بيقرب ±1.96σ
// مقابل هامش يقرب من الصفر لفاصل المتوسط.
// المرجع: prediction interval (Hahn & Meeker)؛ الفرق عن فاصل الثقة.
// ==========================================================================
LAB.define({
  id: 'prediction-interval', num: 41,
  category: 'estimation',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18h18"/><circle cx="12" cy="12" r="2"/><path d="M6 12h-2M20 12h-2M12 6V4M12 20v-2" opacity=".6"/></svg>',
  title: { ar: 'فاصل الثقة مش فاصل تنبؤ', en: 'A confidence interval is not a prediction interval' },
  subtitle: { ar: 'تقدير المتوسط ضد قيمة فردية', en: 'Estimating a mean vs one new value' },
  card: {
    ar: 'زوّد n: فاصل المتوسط بيضيق ناحية الصفر، وفاصل التنبؤ بيفضل عريض لأنه بيحمل تشتت الأفراد نفسه.',
    en: 'Raise n: the mean interval narrows towards zero while the prediction interval stays wide, because it carries the individual scatter too.'
  },
  fact: {
    ar: 'فاصل الثقة للمتوسط = x̄ ± t·s/√n، وبيضيق مع n لحد ما يقرب من الصفر. فاصل التنبؤ لقيمة جديدة = x̄ ± t·s·√(1 + 1/n)، وفيه الحد «1» اللي بيمثّل تشتت القيم نفسها حول المتوسط — فمهما كبّرت العيّنة، الفاصل ما بينزلش تحت ±1.96σ تقريبًا. عمليًا: «متوسط ضغط الدم في الحمام 120 ± 2» حاجة، و«الضغط المتوقع لشخص جديد 120 ± 25» حاجة تانية خالص. الخلط بينهم بيخلّي الناس تفتكر إن عيّنة كبيرة بتخلي التنبؤ الفردي دقيق، وده غلط.',
    en: 'The confidence interval for a mean is x̄ ± t·s/√n and shrinks towards zero as n grows. The prediction interval for one new observation is x̄ ± t·s·√(1 + 1/n): the "1" carries the scatter of the values themselves, so however large the sample, the interval never falls below about ±1.96σ. In practice "the ward’s average blood pressure is 120 ± 2" and "the next patient’s pressure is 120 ± 25" are entirely different statements, and confusing them makes people think a large sample sharpens an individual prediction. It does not.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> عند n = 100 فاصل المتوسط ±3 تقريبًا وفاصل التنبؤ ±20 — نفس البيانات ونفس الثقة.',
    en: '<b>Try this:</b> at n = 100 the mean interval is about ±3 and the prediction interval about ±20: same data, same confidence.'
  },
  schematic: false,
  source: { label: 'Prediction interval vs confidence interval for a mean', url: 'https://en.wikipedia.org/wiki/Prediction_interval' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var n = 30, s = 15, xbar = 120;
    var mCI = api.metric({ label: { ar: 'فاصل الثقة للمتوسط', en: 'CI for the mean' } });
    var mPI = api.metric({ label: { ar: 'فاصل التنبؤ', en: 'Prediction interval' } });
    var mRatio = api.metric({ label: { ar: 'التنبؤ ÷ الثقة', en: 'PI ÷ CI' }, unit: '×' });
    var mFloor = api.metric({ label: { ar: 'أرضية التنبؤ (n كبير)', en: 'PI floor (large n)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 2, max: 400, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الانحراف المعياري s', en: 'sd s' }, min: 2, max: 40, step: 1, value: s,
      format: function (v) { return String(v); }, oninput: function (v) { s = v; draw(); }
    });

    function draw() {
      var tc = S.tInv(0.975, n - 1);
      var ci = tc * s / Math.sqrt(n);
      var pi = tc * s * Math.sqrt(1 + 1 / n);
      mCI.set('±' + ci.toFixed(2));
      mPI.set('±' + pi.toFixed(2));
      mRatio.set((pi / ci).toFixed(2));
      mFloor.set('±' + (1.96 * s).toFixed(1));

      var hi = Math.max(pi, 1.96 * s) * 1.25;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: xbar - hi, xmax: xbar + hi, ymin: 0, ymax: 1, pad: { l: 18, r: 18, t: 30, b: 46 } });
      D.bg(p);
      var y1 = st.h * 0.36, y2 = st.h * 0.58;
      D.box(p, p.X(xbar - pi), y1 - 12, Math.max(2, p.X(xbar + pi) - p.X(xbar - pi)), 24, { fill: 'rgba(247,178,63,0.32)', radius: 5 });
      D.box(p, p.X(xbar - ci), y2 - 12, Math.max(2, p.X(xbar + ci) - p.X(xbar - ci)), 24, { fill: 'rgba(55,214,194,0.4)', radius: 5 });
      D.vline(p, xbar, { color: 'rgba(234,241,250,0.5)' });
      D.note(p, p.x0, y1 - 20, api.t('قيمة فردية جاية', 'one future value') + ' ±' + pi.toFixed(1), { size: 11, color: D.C.amber });
      D.note(p, p.x0, y2 - 20, api.t('متوسط المجتمع', 'the population mean') + ' ±' + ci.toFixed(1), { size: 11, color: D.C.teal });
      D.gridX(p, D.niceTicks(xbar - hi, xbar + hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x0, p.y0 + 34, api.t('فاصل التنبؤ ما بينزلش تحت ±1.96·s مهما كبّرت n', 'the prediction interval never falls below ±1.96·s however large n gets'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> عيّنة كبيرة بتديك متوسطًا أدق، مش تنبؤًا أدق للفرد. الفرق بين السؤالين هو الحد «1» في صيغة التنبؤ.',
      '<b>Takeaway:</b> a large sample sharpens the mean, not an individual prediction. The difference between the two questions is the "1" inside the prediction formula.'));

    api.onRedraw(draw);
    draw();
  }
});
