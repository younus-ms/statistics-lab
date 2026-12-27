// ==========================================================================
// المحطة 54 — سبيرمان: الارتباط على الرتب
// الفكرة: لو العلاقة رتيبة لكن مش خطية (زي y = x³)، بيرسون بيقلّل من قوتها
// وسبيرمان بيمسكها، لأنه بيشتغل على الرتب.
// الأرقام: y = x³ بلا ضوضاء: بيرسون ≈ 0.91، وسبيرمان = 1.00.
// المرجع: معامل ارتباط الرتب لسبيرمان.
// ==========================================================================
LAB.define({
  id: 'spearman', num: 54,
  category: 'regression',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 19h16"/><path d="M4 19c3 0 3-2 5-6s4-9 11-11"/><path d="M5 5v6M9 5v4M13 5v3" opacity=".5"/></svg>',
  title: { ar: 'سبيرمان: لما العلاقة تبقى منحنية', en: 'Spearman: when the relationship curves' },
  subtitle: { ar: 'الارتباط على الرتب', en: 'Correlation on ranks' },
  card: {
    ar: 'زوّد الانحناء: بيرسون بينزل، وسبيرمان بيفضل قريب من 1. الاتنين بيقيسوا حاجات مختلفة.',
    en: 'Add curvature: Pearson falls away while Spearman stays near 1. They measure different things.'
  },
  fact: {
    ar: 'سبيرمان بيحوّل كل متغير لرتبه (1، 2، 3…) ويحسب بيرسون على الرتب. فبقيس «هل لما x يزيد، y بيزيد» بغض النظر عن شكل الزيادة. بيرسون بقيس الخط المستقيم تحديدًا. مثال: y = x³ على 30 نقطة بلا ضوضاء: بيرسون حوالي 0.91 (لأن النقاط مش على خط)، وسبيرمان 1.00 (العلاقة رتيبة تمامًا). سبيرمان كمان مقاوم للشواذ ومفيد للبيانات الترتيبية (استبيانات 1–5). لكنه ما بيقولش حاجة عن حجم الأثر: رتبة عالية مش معناها زيادة كبيرة.',
    en: 'Spearman converts each variable to ranks (1, 2, 3…) and computes Pearson on the ranks, so it answers "as x rises, does y rise?" whatever the shape of the rise. Pearson measures a straight line specifically. With y = x³ over 30 noise-free points, Pearson is about 0.91 because the points are not on a line, while Spearman is exactly 1.00 because the relationship is perfectly monotone. Spearman is also resistant to outliers and suits ordinal data such as 1–5 survey scales, but it says nothing about effect size: a high rank does not mean a large increase.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الانحناء 0: الاتنين متساويين تقريبًا. ارفعه لـ 3: بيرسون بينزل تحت 0.95 وسبيرمان بيفضل 1.00.',
    en: '<b>Try this:</b> at zero curvature the two agree; raise it to 3 and Pearson drops below 0.95 while Spearman holds at 1.00.'
  },
  schematic: false,
  source: { label: 'Spearman’s rank correlation coefficient', url: 'https://en.wikipedia.org/wiki/Spearman%27s_rank_correlation_coefficient' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var curve = 1, noise = 2, n = 40;
    var mP = api.metric({ label: { ar: 'بيرسون', en: 'Pearson' } });
    var mS = api.metric({ label: { ar: 'سبيرمان', en: 'Spearman' } });
    var mGap = api.metric({ label: { ar: 'الفرق', en: 'Gap' } });
    var mVerdict = api.metric({ label: { ar: 'القراءة', en: 'Reading' } });

    api.ui.slider(api.panel, {
      label: { ar: 'قوة الانحناء (أس)', en: 'Curvature (power)' }, min: 1, max: 3, step: 0.1, value: curve,
      format: function (v) { return 'x^' + v.toFixed(1); }, oninput: function (v) { curve = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الضوضاء', en: 'Noise' }, min: 0, max: 10, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد النقاط', en: 'Points' }, min: 10, max: 100, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      var r = S.rng(5400), xs = [], ys = [];
      for (var i = 0; i < n; i++) {
        var x = 1 + 9 * r();
        xs.push(x); ys.push(Math.pow(x, curve) / 10 + noise * r.normal());
      }
      var pe = S.pearson(xs, ys), sp = S.spearman(xs, ys);
      mP.set(pe.toFixed(3)); mS.set(sp.toFixed(3)); mGap.set((sp - pe).toFixed(3));
      mVerdict.set(sp - pe > 0.05 ? api.t('علاقة رتيبة مش خطية', 'monotone, not linear') : api.t('قريبة من الخطية', 'near linear'));
      mVerdict.tone(sp - pe > 0.05 ? D.C.amber : D.C.green);

      var ymin = Math.min.apply(null, ys) - 2, ymax = Math.max.apply(null, ys) + 2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 10, ymin: ymin, ymax: ymax, pad: { l: 46, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(ymin, ymax, 4), function (v) { return v.toFixed(0); });
      D.gridX(p, D.niceTicks(0, 10, 5), function (v) { return v.toFixed(0); });
      D.axes(p);
      D.scatter(p, xs, ys, { r: 3, color: 'rgba(154,140,248,0.75)' });
      // منحنى الرتب: خط يربط أدنى نقطة بأعلى نقطة عبر الوسيط (تمثيل بصري للاتجاه)
      var order = xs.map(function (v, i2) { return [v, ys[i2]]; }).sort(function (a, b) { return a[0] - b[0]; });
      D.line(p, order.map(function (d) { return d[0]; }), order.map(function (d) { return d[1]; }), { color: 'rgba(55,214,194,0.85)', width: 2 });
      D.note(p, p.x0, p.y1 + 4, 'Pearson ' + pe.toFixed(3) + ' · Spearman ' + sp.toFixed(3), { size: 11, color: 'rgba(220,232,246,0.95)' });
      D.note(p, p.x1, p.y0 + 16, api.t('x', 'x'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> بيرسون للخط المستقيم، سبيرمان للاتجاه الرتيب. لو العلاقة منحنية، سبيرمان بيقول الحقيقة عن «الترتيب» وبيرسون بيقلل من القوة.',
      '<b>Takeaway:</b> Pearson is for straight lines, Spearman for monotone direction. On a curve, Spearman tells the truth about ordering while Pearson understates the strength.'));

    api.onRedraw(draw);
    draw();
  }
});
