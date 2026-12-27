// ==========================================================================
// المحطة 12 — التوزيع الأسي والذاكرة المفقودة
// الفكرة: زمن الانتظار لحد الحدث التالي في عملية بواسون. الخاصية الغريبة:
// P(X > s+t | X > s) = P(X > t) — الانتظار اللي فات مش بيغيّر الباقي.
// الأرقام: f(x)=λe^(−λx)، المتوسط = 1/λ، الانحراف = 1/λ.
// عند متوسط 10 دقايق: P(X>10) = e^−1 = 0.368، وP(X>20 | X>10) = 0.368 برضه.
// المرجع: NIST/SEMATECH 1.3.6.6.6 — Exponential distribution.
// ==========================================================================
LAB.define({
  id: 'exponential', num: 12,
  category: 'distributions',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 5c6 0 5 15 18 15"/><path d="M3 20h18"/></svg>',
  title: { ar: 'الانتظار الأسي: اللي فات مش بيفيد', en: 'Exponential waiting: the past tells you nothing' },
  subtitle: { ar: 'أزمنة الانتظار والذاكرة المفقودة', en: 'Waiting times and memorylessness' },
  card: {
    ar: 'استنيت s دقيقة ومفيش حدث؟ احتمال إنك تستنى t كمان زي ما كان بالظبط قبل ما تستنى. جرّب وشوف الرقمين متساويين.',
    en: 'Waited s minutes with nothing? The chance you wait another t is exactly what it was before. Move the sliders and watch the two numbers stay equal.'
  },
  fact: {
    ar: 'التوزيع الأسي بيوصف الزمن لحد الحدث التالي في عملية بواسون: f(x) = λe^(−λx)، ومتوسطه وانحرافه الاتنين = 1/λ. الخاصية المميزة إنه «بلا ذاكرة»: P(X > s+t | X > s) = P(X > t)، يعني لو متوسط الانتظار 10 دقايق واستنيت 10 ومفيش حاجة، متوسط الباقي لسه 10 مش صفر. ده اللي بيفرّقه عن أي توزيع انتظار «بيقدم» زي الطبيعي. عند متوسط 10: P(X>10) = e^−1 = 0.368، وP(X>30) = e^−3 = 0.0498.',
    en: 'The exponential describes the time to the next event in a Poisson process: f(x) = λe^(−λx), with mean and sd both equal to 1/λ. Its defining property is memorylessness: P(X > s+t | X > s) = P(X > t), so if the mean wait is 10 minutes and you have already waited 10 with nothing, the expected remaining wait is still 10, not zero. That separates it from waiting-time distributions that wear out, like the normal. At mean 10: P(X>10) = e^−1 = 0.368 and P(X>30) = e^−3 = 0.0498.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك s بين 0 و30 — الرقم الرابع (الاحتمال الشرطي) ثابت دايمًا. ده معنى «بلا ذاكرة».',
    en: '<b>Try this:</b> sweep s from 0 to 30 and the fourth number never moves. That is what memoryless means.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.6.6.7 — Exponential distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3667.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var mean = 10, t = 10, s = 10;
    var mP = api.metric({ label: { ar: 'P(X > t)', en: 'P(X > t)' } });
    var mBoth = api.metric({ label: { ar: 'P(X > s+t)', en: 'P(X > s+t)' } });
    var mCond = api.metric({ label: { ar: 'P(X > s+t | X > s)', en: 'P(X > s+t | X > s)' } });
    var mExp = api.metric({ label: { ar: 'المتوسط الباقي', en: 'Mean remaining' }, unit: { ar: 'دقيقة', en: 'min' } });

    api.ui.slider(api.panel, {
      label: { ar: 'متوسط الانتظار (دقايق)', en: 'Mean wait (minutes)' }, min: 2, max: 30, step: 1, value: mean,
      format: function (v) { return String(v); }, oninput: function (v) { mean = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 't (الانتظار الإضافي)', en: 't (extra wait)' }, min: 0, max: 40, step: 1, value: t,
      format: function (v) { return String(v); }, oninput: function (v) { t = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 's (اللي استنيته خلاص)', en: 's (already waited)' }, min: 0, max: 40, step: 1, value: s,
      format: function (v) { return String(v); }, oninput: function (v) { s = v; draw(); }
    });

    function draw() {
      var lam = 1 / mean;
      var pT = Math.exp(-lam * t);
      var pBoth = Math.exp(-lam * (s + t));
      var pS = Math.exp(-lam * s);
      var cond = pS > 0 ? pBoth / pS : 0;
      mP.set(pT.toFixed(3)); mBoth.set(pBoth.toFixed(4));
      mCond.set(cond.toFixed(3)); mExp.set(mean.toFixed(0));
      mCond.tone(D.C.green);

      var hi = Math.max(mean * 4, s + t + mean);
      var yMax = S.expPdf(0, lam) * 1.1;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: hi, ymin: 0, ymax: yMax, pad: { l: 44, r: 16, t: 22, b: 38 } });
      D.bg(p);

      // المساحة بعد t (احتمال الانتظار أكتر من t)
      var xs = [], ys = [];
      for (var v = t; v <= hi; v += hi / 300) { xs.push(v); ys.push(S.expPdf(v, lam)); }
      if (xs.length) D.area(p, xs, ys, 0, 'rgba(55,214,194,0.22)');
      // المساحة بعد s+t
      var xs2 = [], ys2 = [];
      for (var w = s + t; w <= hi; w += hi / 300) { xs2.push(w); ys2.push(S.expPdf(w, lam)); }
      if (xs2.length) D.area(p, xs2, ys2, 0, 'rgba(247,178,63,0.28)');

      var cx = [], cy = [];
      for (var u = 0; u <= hi; u += hi / 300) { cx.push(u); cy.push(S.expPdf(u, lam)); }
      D.line(p, cx, cy, { color: D.C.teal, width: 2.2 });

      D.vline(p, t, { color: 'rgba(55,214,194,0.8)', label: 't' });
      D.vline(p, s + t, { color: D.C.amber, label: 's+t' });
      D.hline(p, yMax * 0.32, { color: 'rgba(147,166,192,0.4)', dash: [3, 4] });
      D.note(p, p.x0 + 6, p.y1 + 12, api.t('e^−1 = 0.368 عند x = المتوسط', 'e^−1 = 0.368 at x = the mean'), { size: 10, color: 'rgba(147,166,192,0.9)' });
      D.gridX(p, D.niceTicks(0, hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x1, p.y0 + 16, api.t('دقايق', 'minutes'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الأسي بلا ذاكرة: الانتظار اللي فات ما بيزوّدش احتمال الحدث ولا بيقلّله. لو انتظارك «بيقدم»، فده توزيع تاني مش أسي.',
      '<b>Takeaway:</b> the exponential is memoryless: time already spent neither raises nor lowers the chance of the event. If your waiting time wears out, it is not exponential.'));

    api.onRedraw(draw);
    draw();
  }
});
