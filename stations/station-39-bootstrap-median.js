// ==========================================================================
// المحطة 39 — فاصل ثقة للوسيط بالبوتستراب
// الفكرة: مفيش معادلة بسيطة لخطأ الوسيط المعياري، والبوتستراب بيديه.
// المحطة بتقارن فاصل البوتستراب المئيني بفاصل المتوسط، وبتوضّح إن الوسيط
// أكثر مقاومة للتلوث (contamination) لكن خطؤه المعياري أكبر في التوزيع الطبيعي.
// الأرقام: في الطبيعي الخطأ المعياري للوسيط ≈ 1.253·σ/√n (أكبر 25% من المتوسط).
// المرجع: الخطأ المعياري للوسيط (1.2533σ/√n)؛ bootstrap percentile interval.
// ==========================================================================
LAB.define({
  id: 'bootstrap-median', num: 39,
  category: 'estimation',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18h18"/><rect x="9" y="7" width="6" height="8" rx="1"/><path d="M12 4v3M12 15v3"/></svg>',
  title: { ar: 'فاصل للوسيط: البوتستراب بيعمل اللي المعادلة مش بتعمله', en: 'An interval for the median: the bootstrap does what the formula cannot' },
  subtitle: { ar: 'تقدير مقاوم', en: 'Robust estimation' },
  card: {
    ar: 'لوّث العيّنة بقيم شاذة: المتوسط بيتحرك، الوسيط بيثبت — لكن خطأه المعياري أكبر. شوف الاتنين على الشاشة.',
    en: 'Contaminate the sample: the mean moves, the median holds, but its standard error is larger. Watch both on screen.'
  },
  fact: {
    ar: 'الخطأ المعياري للوسيط في توزيع طبيعي = 1.2533·σ/√n، يعني أكبر 25% من خطأ المتوسط (σ/√n) — الوسيط بيدفع ثمن مقاومته بدقة أقل. لكن لما العيّنة تتلوث بقيم شاذة، خطأ المتوسط بينفجر والوسيط بيفضل معقول، فالمقايضة بتنقلب. فاصل البوتستراب المئيني (نأخذ المئين 2.5 و97.5 من توزيع الوسائط) بيدي فاصلًا بدون أي افتراض عن الشكل، وهو الأسلوب العملي للوسيط والأرباع وأي إحصاء معقّد.',
    en: 'In a normal population the standard error of the median is 1.2533·σ/√n, about 25% larger than the mean’s σ/√n: the median pays for its robustness with less precision. Contaminate the sample with outliers and the mean’s error explodes while the median’s stays sane, so the trade flips. The bootstrap percentile interval — take the 2.5th and 97.5th percentiles of the resampled medians — gives an interval with no shape assumption, and it is the practical route for medians, quartiles and any awkward statistic.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي نسبة التلوث صفر: المتوسط أدق (خطأه أصغر). ارفعها لـ 10%: الوسيط بقى أدق بكتير.',
    en: '<b>Try this:</b> at zero contamination the mean is more precise; push contamination to 10% and the median becomes the sharper estimator.'
  },
  schematic: false,
  source: { label: 'Standard error of the median (1.2533σ/√n); bootstrap percentile interval', url: 'https://en.wikipedia.org/wiki/Median#Sampling_distribution' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 40, contam = 0, B = 2000;
    var mMean = api.metric({ label: { ar: 'خطأ المتوسط', en: 'SE of mean' } });
    var mMed = api.metric({ label: { ar: 'خطأ الوسيط', en: 'SE of median' } });
    var mRatio = api.metric({ label: { ar: 'الوسيط ÷ المتوسط', en: 'median ÷ mean' }, unit: '×' });
    var mTheory = api.metric({ label: { ar: 'النظري للوسيط', en: 'Median theory' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 10, max: 150, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'نسبة التلوث (قيم شاذة)', en: 'Contamination share' }, min: 0, max: 0.3, step: 0.01, value: contam,
      format: function (v) { return Math.round(v * 100) + '%'; }, oninput: function (v) { contam = v; draw(); }
    });

    function draw() {
      // عيّنة من N(100,15) مع نسبة تلوث من قيم حول 400.
      var r0 = S.rng(3900 + n), sample = [];
      for (var i = 0; i < n; i++) {
        sample.push(r0() < contam ? 400 + 40 * r0.normal() : 100 + 15 * r0.normal());
      }
      var r = S.rng(3901), means = [], meds = [];
      for (var b = 0; b < B; b++) {
        var s = 0, arr = [];
        for (var j = 0; j < n; j++) { var v = sample[r.int(n)]; arr.push(v); s += v; }
        means.push(s / n); meds.push(S.median(arr));
      }
      var seM = S.sd(means), seD = S.sd(meds);
      mMean.set(seM.toFixed(2)); mMed.set(seD.toFixed(2));
      mRatio.set((seD / seM).toFixed(2));
      mTheory.set((1.2533 * S.sd(sample) / Math.sqrt(n)).toFixed(2));
      mMed.tone(seD < seM ? D.C.green : D.C.amber);

      var lo = Math.min(Math.min.apply(null, means), Math.min.apply(null, meds));
      var hi = Math.max(Math.max.apply(null, means), Math.max.apply(null, meds));
      var bins = 50, h1 = S.histogram(means, bins, lo, hi), h2 = S.histogram(meds, bins, lo, hi);
      var maxC = Math.max(Math.max.apply(null, h1.counts), Math.max.apply(null, h2.counts));
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: maxC * 1.18, pad: { l: 44, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, maxC * 1.18, 4), function (v) { return String(Math.round(v)); });
      D.axes(p);
      var wpx = Math.max(1.5, (p.x1 - p.x0) / bins - 1.2);
      var centers = h1.counts.map(function (c, i2) { return h1.lo + (i2 + 0.5) * h1.w; });
      D.bars(p, centers, h1.counts, { wPx: wpx, color: 'rgba(247,178,63,0.45)' });
      D.bars(p, centers, h2.counts, { wPx: wpx * 0.5, color: 'rgba(55,214,194,0.75)' });
      // فاصل البوتستراب المئيني للوسيط
      var loD = S.quantile(meds, 0.025), hiD = S.quantile(meds, 0.975);
      D.box(p, p.X(loD), p.y1 + 2, Math.max(2, p.X(hiD) - p.X(loD)), 6, { fill: 'rgba(55,214,194,0.9)', radius: 3 });
      D.legend(p, [
        { label: api.t('متوسطات', 'means'), color: 'rgba(247,178,63,0.85)' },
        { label: api.t('وسائط', 'medians'), color: 'rgba(55,214,194,0.9)' }
      ], { x: p.x0 + 6, y: p.y1 + 14 });
      D.gridX(p, D.niceTicks(lo, hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x1, p.y1 + 4, api.t('الشريط = فاصل 95% للوسيط', 'bar = 95% interval for the median'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الوسيط مش «أحسن» دايمًا: أدق في التلوث، أقل دقة في البيانات النظيفة. والبوتستراب بيعطيك فاصلًا لأي إحصاء بدون معادلة.',
      '<b>Takeaway:</b> the median is not simply better: sharper under contamination, less precise on clean data. And the bootstrap gives an interval for any statistic without a formula.'));

    api.onRedraw(draw);
    draw();
  }
});
