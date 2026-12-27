// ==========================================================================
// المحطة 13 — التوزيع المنتظم
// الفكرة: كل القيم في [a,b] ليها نفس الكثافة، فالمتوسط في النص والتباين
// (b−a)²/12. المحطة بتحرّك a وb وx.
// الأرقام: U(0,1): المتوسط 0.5، التباين 1/12 = 0.0833، الانحراف 0.2887.
// U(1,6) (زهرة نرد مثالية): متوسط 3.5، تباين 2.917.
// المرجع: NIST/SEMATECH 1.3.6.6.2 — Uniform distribution.
// ==========================================================================
LAB.define({
  id: 'uniform', num: 13,
  category: 'distributions',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="7" width="14" height="7" rx="1"/><path d="M3 20h18"/></svg>',
  title: { ar: 'المنتظم: كل قيمة بنفس الفرصة', en: 'Uniform: every value equally likely' },
  subtitle: { ar: 'التوزيع المستطيل', en: 'The rectangular distribution' },
  card: {
    ar: 'وسّع المدى وشوف التباين بيكبر مع مربع العرض، والاحتمال بيتوزّع بالتساوي على الطول.',
    en: 'Widen the range and watch the variance grow with the square of the width, while probability spreads evenly along the length.'
  },
  fact: {
    ar: 'التوزيع المنتظم على [a,b] كثافته ثابتة 1/(b−a)، فالمتوسط (a+b)/2 والتباين (b−a)²/12. ده أساس «زهرة النرد»: نرد سليم من 1 لـ 6 متوسطه 3.5 وتباينه 35/12 = 2.917. الاحتمال = طول الفترة ÷ العرض الكلي، فاحتمال أي قيمة مفردة = صفر، وفيه فرق بين المنتظم المتصل والمنتظم المتقطع (النرد): الأول مستطيل والثاني أعمدة متساوية.',
    en: 'A uniform distribution on [a,b] has constant density 1/(b−a), so the mean is (a+b)/2 and the variance (b−a)²/12. That is the fair die: values 1 to 6 give a mean of 3.5 and a variance of 35/12 = 2.917. Probability equals interval length over total width, so any single point has probability zero — and the continuous uniform (a rectangle) differs from the discrete uniform of a die (equal bars).'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي a = 0 وb = 1 (المتوسط 0.5 والتباين 0.083)، بعدين خليهم 0 و10 — العرض ×10، والتباين ×100.',
    en: '<b>Try this:</b> set 0 to 1 (mean 0.5, variance 0.083), then 0 to 10: ten times the width, a hundred times the variance.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.6.6.2 — Uniform distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3662.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var a = 0, b = 10, x = 4;
    var mMean = api.metric({ label: { ar: 'المتوسط', en: 'Mean' } });
    var mVar = api.metric({ label: { ar: 'التباين', en: 'Variance' } });
    var mSD = api.metric({ label: { ar: 'الانحراف', en: 'SD' } });
    var mP = api.metric({ label: { ar: 'P(X < x)', en: 'P(X < x)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الحد الأدنى a', en: 'Lower bound a' }, min: -20, max: 40, step: 1, value: a,
      format: function (v) { return String(v); }, oninput: function (v) { a = v; if (b <= a) b = a + 1; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الحد الأعلى b', en: 'Upper bound b' }, min: -10, max: 60, step: 1, value: b,
      format: function (v) { return String(v); }, oninput: function (v) { b = Math.max(v, a + 1); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'القيمة x', en: 'Value x' }, min: -20, max: 60, step: 1, value: x,
      format: function (v) { return String(v); }, oninput: function (v) { x = v; draw(); }
    });

    function draw() {
      var mean = (a + b) / 2, varr = Math.pow(b - a, 2) / 12;
      var cdf = x <= a ? 0 : (x >= b ? 1 : (x - a) / (b - a));
      mMean.set(mean.toFixed(2)); mVar.set(varr.toFixed(2)); mSD.set(Math.sqrt(varr).toFixed(3));
      mP.set((cdf * 100).toFixed(1));

      var lo = Math.min(a, x) - (b - a) * 0.15, hi = Math.max(b, x) + (b - a) * 0.15;
      var h = 1 / (b - a);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: h * 1.5, pad: { l: 48, r: 16, t: 24, b: 40 } });
      D.bg(p);
      D.gridY(p, [0, h / 2, h], function (v) { return v.toFixed(3); });
      D.axes(p);

      // المساحة من a لـ x: هي احتمال X < x بالظبط.
      var cut = Math.min(Math.max(x, a), b);
      D.box(p, p.X(a), p.Y(h), Math.max(0, p.X(cut) - p.X(a)), p.Y(0) - p.Y(h), { fill: 'rgba(55,214,194,0.35)' });
      D.box(p, p.X(a), p.Y(h), Math.max(0, p.X(b) - p.X(a)), p.Y(0) - p.Y(h), { fill: 'rgba(0,0,0,0)', stroke: 'rgba(154,140,248,0.9)' });
      D.vline(p, mean, { color: D.C.amber, label: api.t('المتوسط', 'mean') });
      D.vline(p, x, { color: D.C.teal, width: 2 });
      D.note(p, p.X(x) + 6, p.Y(h) - 8, 'x = ' + x, { color: D.C.teal, size: 11 });
      D.note(p, p.X(a) + 4, p.Y(h) - 8, 'a = ' + a, { size: 10, color: 'rgba(190,208,228,0.9)' });
      D.note(p, p.X(b) - 4, p.Y(h) - 8, 'b = ' + b, { align: 'right', size: 10, color: 'rgba(190,208,228,0.9)' });
      D.gridX(p, D.niceTicks(lo, hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x0, p.y0 + 34, api.t('الاحتمال = طول الفترة ÷ (b−a)', 'probability = interval length ÷ (b−a)'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المنتظم أبسط توزيع وأخطر واحد في الفهم: الاحتمال فيه طول مش قيمة، وأي نقطة مفردة احتمالها صفر.',
      '<b>Takeaway:</b> the uniform is the simplest distribution and the easiest to misread: probability is length, not a value, and any single point has probability zero.'));

    api.onRedraw(draw);
    draw();
  }
});
