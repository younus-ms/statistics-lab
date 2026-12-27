// ==========================================================================
// المحطة 34 — فاصل الثقة للمتوسط
// الفكرة: x̄ ± z·σ/√n. المحطة بتوريك الفاصل بيتحرك مع n ومستوى الثقة،
// وإن عرضه بيتناسب عكسيًا مع √n.
// الأرقام: σ=10 وn=25: 95% ← 100 ± 3.92؛ 99% ← ±5.15.
// المرجع: فاصل الثقة للمتوسط بمعلومية σ.
// ==========================================================================
LAB.define({
  id: 'ci-mean', num: 34,
  category: 'estimation',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 12h4M17 12h4"/><rect x="7" y="8" width="10" height="8" rx="2"/><path d="M12 6v12"/></svg>',
  title: { ar: 'فاصل الثقة: تقدير بمدة، مش رقم واحد', en: 'A confidence interval: an estimate with a width' },
  subtitle: { ar: 'الوسط والهامش', en: 'Centre and margin' },
  card: {
    ar: 'حرّك n ومستوى الثقة: الفاصل بيضيق مع العيّنة الكبيرة، وبيتسع مع الثقة العالية.',
    en: 'Move n and the confidence level: the interval narrows with a bigger sample and widens with higher confidence.'
  },
  fact: {
    ar: 'فاصل الثقة 95% للمتوسط (بمعلومية σ) = x̄ ± 1.96·σ/√n. المعنى الدقيق: لو كررت السحب والحساب مرات كثيرة، 95% من الفواصل هتحتوي μ الحقيقي — مش إن μ عنده احتمال 95% إنه جوه الفاصل ده (μ ثابت، والفاصل هو المتغيّر). العرض = 2z·σ/√n، فبيقل بنسبة 1/√n: مضاعفة n بتقلل العرض 29% بس، وربع n بتقلله للنص. مستوى الثقة بيغلي: من 95% لـ 99% بيوسّع الفاصل 31%.',
    en: 'The 95% confidence interval for a mean with known σ is x̄ ± 1.96·σ/√n. The precise meaning: repeat the sampling and the calculation many times and 95% of the intervals will contain the true μ — not that μ has a 95% chance of lying inside this particular one (μ is fixed, the interval is the random part). The width is 2z·σ/√n, so it falls as 1/√n: doubling n narrows it by only 29% and quadrupling n halves it. Confidence costs: going from 95% to 99% widens the interval by 31%.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> n = 25 و95% ← ±3.92. ربّع n لـ 100 ← ±1.96 بالظبط النص.',
    en: '<b>Try this:</b> n = 25 at 95% gives ±3.92; quadruple n to 100 and the margin halves to exactly ±1.96.'
  },
  schematic: false,
  source: { label: 'Confidence interval for a mean (known σ); z = 1.96 at 95%', url: 'https://en.wikipedia.org/wiki/Confidence_interval' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var n = 25, sigma = 10, xbar = 100, conf = 0.95;
    var mLow = api.metric({ label: { ar: 'الحد الأدنى', en: 'Lower bound' } });
    var mHigh = api.metric({ label: { ar: 'الحد الأعلى', en: 'Upper bound' } });
    var mWidth = api.metric({ label: { ar: 'عرض الفاصل', en: 'Width' } });
    var mZ = api.metric({ label: { ar: 'z', en: 'z' } });

    api.ui.slider(api.panel, {
      label: { ar: 'المتوسط المرصود x̄', en: 'Observed mean x̄' }, min: 90, max: 110, step: 1, value: xbar,
      format: function (v) { return String(v); }, oninput: function (v) { xbar = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 4, max: 400, step: 4, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'مستوى الثقة', en: 'Confidence level' },
      options: [
        { value: '0.9', label: { ar: '90%', en: '90%' } },
        { value: '0.95', label: { ar: '95%', en: '95%' } },
        { value: '0.99', label: { ar: '99%', en: '99%' } }
      ],
      value: '0.95', onchange: function (v) { conf = Number(v); draw(); }
    });

    function draw() {
      var z = S.normalInv(1 - (1 - conf) / 2);
      var moe = z * sigma / Math.sqrt(n);
      mLow.set((xbar - moe).toFixed(2)); mHigh.set((xbar + moe).toFixed(2));
      mWidth.set((2 * moe).toFixed(2)); mZ.set(z.toFixed(3));

      var lo = 80, hi = 120;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: 1, pad: { l: 18, r: 18, t: 34, b: 46 } });
      D.bg(p);
      var y = st.h * 0.42;
      D.seg(p, p.x0, y, p.x1, y, { color: 'rgba(120,160,200,0.35)' });
      // الفاصل كشريط، والمتوسط كنقطة
      D.box(p, p.X(xbar - moe), y - 16, Math.max(2, p.X(xbar + moe) - p.X(xbar - moe)), 32, { fill: 'rgba(55,214,194,0.35)', radius: 6 });
      D.vline(p, xbar, { color: D.C.teal, width: 2 });
      D.note(p, p.X(xbar), y - 26, 'x̄ = ' + xbar, { align: 'center', color: D.C.teal, size: 11 });
      D.note(p, p.X(xbar - moe), y + 34, (xbar - moe).toFixed(2), { align: 'center', size: 10, color: 'rgba(220,232,246,0.9)' });
      D.note(p, p.X(xbar + moe), y + 34, (xbar + moe).toFixed(2), { align: 'center', size: 10, color: 'rgba(220,232,246,0.9)' });
      D.gridX(p, D.niceTicks(lo, hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x0, p.y1 + 4, api.t('الفاصل 95% بيحتوي μ الحقيقي في 95% من المرات اللي بتكرر فيها التجربة', 'the 95% interval captures the true μ in 95% of repeated experiments'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الفاصل = مركز + هامش. الهامش = z·σ/√n، فالدقة بتتحسن ببطء، والثقة بتوسّع الفاصل. الرقم الواحد من غير فاصل بيوحي بدقة مش موجودة.',
      '<b>Takeaway:</b> an interval is a centre plus a margin, the margin is z·σ/√n, so precision improves slowly and confidence widens the interval. A bare number implies precision that is not there.'));

    api.onRedraw(draw);
    draw();
  }
});
