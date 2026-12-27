// ==========================================================================
// المحطة 04 — المدى ضد الانحراف المعياري
// الفكرة: المدى (أكبر قيمة − أصغر قيمة) بيكبر مع حجم العيّنة حتى لو المجتمع
// نفسه ما اتغيّرش، بينما الانحراف المعياري بيفضل تقدير مستقر لـ σ.
// المحاكاة: 3000 عيّنة من توزيع طبيعي σ = 10 لكل حجم عيّنة من 2 لـ 30.
// الأرقام المنشورة: متوسط المدى = d2·σ، وقيم d2 في جداول ضبط الجودة:
// n=2 ← 1.128، n=5 ← 2.326، n=10 ← 3.078، n=20 ← 3.735.
// المرجع: NIST/SEMATECH 6.3.2 (Control Chart Constants).
// ==========================================================================
LAB.define({
  id: 'range-vs-sd', num: 4,
  category: 'descriptive',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 7h18M3 17h18"/><path d="M7 5v4M17 5v4M10 15v4M20 15v4"/></svg>',
  title: { ar: 'المدى بيكبر لوحده: ليه الانحراف المعياري أعدل؟', en: 'The range inflates itself: why sd is the fairer measure' },
  subtitle: { ar: 'مقاييس التشتت وحجم العيّنة', en: 'Spread measures and sample size' },
  card: {
    ar: 'زوّد حجم العيّنة وشوف متوسط المدى بيطلع لأعلى رغم إن التشتت ثابت، بينما متوسط الانحراف المعياري واقف عند 10.',
    en: 'Raise the sample size and the average range climbs even though the spread is fixed, while the average standard deviation stays at 10.'
  },
  fact: {
    ar: 'المدى بيستخدم قيمتين بس: أصغر قيمة وأكبر قيمة، فكل ما تزوّد عيّنة، زادت فرصتك إنك تلاقي طرف أبعد، فالمدى بيكبر بشكل منظم. متوسط المدى في عيّنة حجمها n من توزيع طبيعي = d2(n)·σ، وقيم d2 معروفة في جداول ضبط الجودة: 1.128 عند n=2، 2.326 عند n=5، 3.078 عند n=10. الانحراف المعياري بيستخدم كل القيم، فمتوسطه بيفضل حوالي σ مهما كان n (مع تصحيح n−1). عشان كده المدى بينفع للعينات الصغيرة السريعة (n=4 أو 5 في المصانع)، والانحراف المعياري هو المقياس العام.',
    en: 'The range uses only two values, the smallest and the largest, so a bigger sample has more chances to reach further out and the range grows systematically. For a normal population the average range of n observations is d2(n)·σ, and d2 is tabulated in control-chart tables: 1.128 at n=2, 2.326 at n=5, 3.078 at n=10. The standard deviation uses every value, so its average stays near σ at any n (with the n−1 correction). That is why the range suits quick small subgroups (n=4 or 5 on a shop floor) and the sd is the general measure.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> عند n = 2 متوسط المدى ≈ 11.3 (1.128×10)، وعند n = 10 بيقرب 30.8 — نفس التشتت، رقم مختلف.',
    en: '<b>Try this:</b> at n = 2 the average range is about 11.3 (1.128×10); at n = 10 it approaches 30.8. Same spread, different number.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 6.3.2.1 — Shewhart X-bar, R and S charts (d2 constants)', url: 'https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc321.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var n = 5, SIGMA = 10, B = 3000;
    var mRange = api.metric({ label: { ar: 'متوسط المدى عند n', en: 'Average range at n' } });
    var mSD = api.metric({ label: { ar: 'متوسط الانحراف المعياري', en: 'Average sd' } });
    var mD2 = api.metric({ label: { ar: 'المدى ÷ σ (d2)', en: 'Range ÷ σ (d2)' } });
    var mRatio = api.metric({ label: { ar: 'المدى ÷ الانحراف', en: 'Range ÷ sd' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 2, max: 30, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    // نحسب لكل حجم عيّنة من 2 لـ 30 متوسط المدى ومتوسط الانحراف المعياري
    // على نفس عدد العيّنات، مرة واحدة عند التحميل (النتيجة ثابتة ببذرة).
    var curve = {};
    for (var nn = 2; nn <= 30; nn++) {
      var r = S.rng(1000 + nn), sR = 0, sS = 0;
      for (var b = 0; b < B; b++) {
        var lo = Infinity, hi = -Infinity, sum = 0, sum2 = 0;
        for (var i = 0; i < nn; i++) {
          var v = 50 + SIGMA * r.normal();
          if (v < lo) lo = v; if (v > hi) hi = v;
          sum += v; sum2 += v * v;
        }
        var mean = sum / nn;
        sR += hi - lo;
        sS += Math.sqrt((sum2 - nn * mean * mean) / (nn - 1));
      }
      curve[nn] = { range: sR / B, sd: sS / B };
    }

    function draw() {
      var c = curve[n];
      mRange.set(c.range.toFixed(1)); mSD.set(c.sd.toFixed(2));
      mD2.set((c.range / SIGMA).toFixed(2));
      mRatio.set((c.range / c.sd).toFixed(2));
      mSD.tone(D.C.teal); mRange.tone(D.C.amber);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 2, xmax: 30, ymin: 0, ymax: 40, pad: { l: 44, r: 18, t: 20, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, 40, 5), function (v) { return v.toFixed(0); });
      D.axes(p);
      D.gridX(p, [2, 5, 10, 15, 20, 25, 30], function (v) { return String(v); });

      var xs = [], rng = [], sd = [];
      for (var k = 2; k <= 30; k++) { xs.push(k); rng.push(curve[k].range); sd.push(curve[k].sd); }
      D.line(p, xs, rng, { color: D.C.amber, width: 2.4 });
      D.line(p, xs, sd, { color: D.C.teal, width: 2.4 });
      D.hline(p, SIGMA, { color: 'rgba(91,217,122,0.7)', dash: [4, 4], label: api.t('σ = 10', 'σ = 10') });

      // علامة على الحجم الحالي
      D.vline(p, n, { color: 'rgba(234,241,250,0.45)', dash: [2, 3] });
      D.legend(p, [
        { label: api.t('متوسط المدى', 'average range'), color: D.C.amber },
        { label: api.t('متوسط الانحراف المعياري', 'average sd'), color: D.C.teal }
      ], { x: p.x0 + 6, y: p.y1 + 10 });
      D.note(p, p.x1, p.y0 + 16, api.t('حجم العيّنة n', 'sample size n'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المدى بيتأثر بحجم العيّنة فما ينفعش تقارن مدى عيّنة 5 بمدى عيّنة 50، أما الانحراف المعياري فمقارنته عادلة.',
      '<b>Takeaway:</b> the range depends on sample size, so never compare the range of 5 with the range of 50; the standard deviation compares fairly.'));

    api.onRedraw(draw);
    draw();
  }
});
