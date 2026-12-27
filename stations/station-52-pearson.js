// ==========================================================================
// المحطة 52 — معامل ارتباط بيرسون
// الفكرة: r بيقيس قوة العلاقة الخطية واتجاهها، وr² هي نسبة التباين المفسَّر.
// المحطة بتحرّك الضوضاء حول خط مستقيم وبتشوف r بينزل.
// الأرقام: r = 0.8 ← r² = 0.64 (الخط بيفسّر 64% من التباين).
// المرجع: معامل ارتباط بيرسون؛ تفسير r² كمعامل تحديد.
// ==========================================================================
LAB.define({
  id: 'pearson', num: 52,
  category: 'regression',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="18" r="1.3"/><circle cx="10" cy="14" r="1.3"/><circle cx="14" cy="11" r="1.3"/><circle cx="18" cy="6" r="1.3"/><path d="M4 20L20 5" opacity=".5"/></svg>',
  title: { ar: 'الارتباط: قوة الخط المستقيم', en: 'Correlation: the strength of a straight line' },
  subtitle: { ar: 'معامل بيرسون', en: 'Pearson’s r' },
  card: {
    ar: 'زوّد الضوضاء: r بينزل ناحية الصفر، لكن العلاقة نفسها موجودة. r بيقيس الخطية مش الوجود.',
    en: 'Add noise and r falls towards zero while the relationship still exists. r measures linearity, not existence.'
  },
  fact: {
    ar: 'r = Σ(x−x̄)(y−ȳ) / √(Σ(x−x̄)²·Σ(y−ȳ)²)، ومحصورة بين −1 و+1. r² (معامل التحديد) هي نسبة تباين y المفسَّرة بالخط: r=0.8 ← 64%، وr=0.3 ← 9% فقط. تحذيرات: (1) r=0 ما معناهاش مفيش علاقة — ممكن تكون علاقة منحنية قوية؛ (2) r حساسة للقيم الشاذة (محطة 53)؛ (3) الارتباط مش سببية؛ (4) مجموعة سكانية واحدة ممكن يكون فيها ارتباط وفي كل مجموعة فرعية ارتباط عكسي (مفارقة سمبسون).',
    en: 'r = Σ(x−x̄)(y−ȳ) / √(Σ(x−x̄)²·Σ(y−ȳ)²) and lies between −1 and +1. Its square, r², is the share of y’s variance the line explains: r=0.8 gives 64% and r=0.3 only 9%. Cautions: r=0 does not mean no relationship, since a strong curved one can hide there; r is sensitive to outliers; correlation is not causation; and one population can show a positive correlation while every subgroup shows a negative one (Simpson’s paradox).'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الضوضاء صفر ← r = 1.00. زوّدها لحد ما r يبقى 0.5 ← r² = 0.25، يعني الخط بيفسّر ربع التباين بس.',
    en: '<b>Try this:</b> zero noise gives r = 1.00; raise it until r = 0.5 and r² = 0.25, so the line explains a quarter of the variance.'
  },
  schematic: false,
  source: { label: 'Pearson correlation coefficient; coefficient of determination r²', url: 'https://en.wikipedia.org/wiki/Pearson_correlation_coefficient' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var noise = 4, n = 60;
    var mR = api.metric({ label: { ar: 'r', en: 'r' } });
    var mR2 = api.metric({ label: { ar: 'r²', en: 'r²' } });
    var mSlope = api.metric({ label: { ar: 'ميل الخط', en: 'Slope' } });
    var mN = api.metric({ label: { ar: 'عدد النقاط', en: 'Points' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الضوضاء حول الخط', en: 'Noise around the line' }, min: 0, max: 20, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد النقاط', en: 'Points' }, min: 10, max: 200, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      var r = S.rng(5200), xs = [], ys = [];
      for (var i = 0; i < n; i++) {
        var x = 20 + 60 * r();
        xs.push(x);
        ys.push(50 + 0.7 * (x - 50) + noise * r.normal());
      }
      var rr = S.pearson(xs, ys), reg = S.linreg(xs, ys);
      mR.set(rr.toFixed(3)); mR2.set((rr * rr).toFixed(3));
      mSlope.set(reg.b1.toFixed(3)); mN.set(String(n));
      mR.tone(Math.abs(rr) > 0.7 ? D.C.green : Math.abs(rr) > 0.4 ? D.C.amber : D.C.red);

      var xmin = Math.min.apply(null, xs) - 3, xmax = Math.max.apply(null, xs) + 3;
      var ymin = Math.min.apply(null, ys) - 5, ymax = Math.max.apply(null, ys) + 5;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax, pad: { l: 46, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(ymin, ymax, 4), function (v) { return v.toFixed(0); });
      D.gridX(p, D.niceTicks(xmin, xmax, 5), function (v) { return v.toFixed(0); });
      D.axes(p);
      D.scatter(p, xs, ys, { r: 3, color: 'rgba(154,140,248,0.7)' });
      D.line(p, [xmin, xmax], [reg.b0 + reg.b1 * xmin, reg.b0 + reg.b1 * xmax], { color: D.C.teal, width: 2.2 });
      D.note(p, p.x0, p.y1 + 4, 'r = ' + rr.toFixed(3) + ' · r² = ' + (rr * rr).toFixed(3), { size: 11, color: 'rgba(220,232,246,0.95)' });
      D.note(p, p.x1, p.y0 + 16, api.t('x', 'x'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> r بتقيس قرب النقاط من خط مستقيم. r² بتحوّل الرقم لنسبة: «الخط بيفسّر كام من التباين». والاتنين مش بيقولوا سببية.',
      '<b>Takeaway:</b> r measures how close the points sit to a straight line, and r² turns it into a share: how much of the variance the line explains. Neither says anything about cause.'));

    api.onRedraw(draw);
    draw();
  }
});
