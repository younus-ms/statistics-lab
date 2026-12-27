// ==========================================================================
// المحطة 72 — البوتستراب: فاصل ثقة من غير معادلة
// الفكرة: بنعيد السحب من العينة نفسها (بإرجاع) آلاف المرات، وبنشوف تشتت
// الإحصاء. لما التوزيع ملتوي، الفاصل ده بيبقى غير متماثل — وده الصح.
// الأرقام: 1000 إعادة سحب؛ فاصل 2.5%–97.5% مقابل فاصل المتوسط ± 1.96·s/√n.
// المرجع: bootstrap percentile interval؛ Efron.
// ==========================================================================
LAB.define({
  id: 'bootstrap', num: 72,
  category: 'nonparam',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18c3-8 5 2 8-4s4 2 8-6"/><circle cx="8" cy="8" r="1.4"/><circle cx="16" cy="16" r="1.4"/></svg>',
  title: { ar: 'فاصل الثقة من بياناتك، مش من معادلة', en: 'A confidence interval from your data, not a formula' },
  subtitle: { ar: 'البوتستراب', en: 'The bootstrap' },
  card: {
    ar: 'زوّد الالتواء: فاصل البوتستراب بيميل مع البيانات، وفاصل المعادلة بيفضل متماثل حوالين المتوسط — وده بيبقى غلط.',
    en: 'Add skew: the bootstrap interval tilts with the data while the formula interval stays symmetric around the mean, which is then wrong.'
  },
  fact: {
    ar: 'البوتستراب بيعامل العينة كأنها المجتمع: بيسحب منها n قيمة بإرجاع، يحسب الإحصاء، ويكرر 1000 مرة. توزيع الإحصاءات دي بيقارب توزيع المعاينة، وفاصل 2.5%–97.5% بيبقى فاصل ثقة 95%. ميزته إنه شغال لأي إحصاء (وسيط، معامل ارتباط، نسبة) ولأي شكل تقريبًا؛ وعيبه إنه بيعتمد على العينة نفسها — لو العينة صغيرة أو مش ممثلة، البوتستراب بيكرر نفس الغلط بثقة. مع الوسيط والعينات الصغيرة، الفاصل ممكن يبقى ضيق أكتر من الحقيقة.',
    en: 'The bootstrap treats the sample as if it were the population: draw n values with replacement, compute the statistic, repeat 1000 times. The spread of those statistics approximates the sampling distribution, and the 2.5%-97.5% range is a 95% interval. It works for any statistic (median, correlation, a proportion) and almost any shape. Its weakness is dependence on the sample itself: a small or unrepresentative sample gets its own error repeated with confidence, and for medians in small samples the interval can come out too narrow.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد الالتواء لـ 3: الفاصلين هيختلفوا في الطول والاتجاه — البوتستراب بيبص على البيانات فعلاً.',
    en: '<b>Try this:</b> push the skew to 3: the two intervals differ in length and direction, because the bootstrap actually looks at the data.'
  },
  schematic: false,
  source: { label: 'Bootstrapping; percentile interval', url: 'https://en.wikipedia.org/wiki/Bootstrapping_(statistics)' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.52 });

    var n = 40, skew = 1.5, scale = 6, B = 1000;
    var mMean = api.metric({ label: { ar: 'المتوسط', en: 'mean' } });
    var mMed = api.metric({ label: { ar: 'الوسيط', en: 'median' } });
    var mNorm = api.metric({ label: { ar: 'فاصل المعادلة', en: 'formula interval' } });
    var mBoot = api.metric({ label: { ar: 'فاصل البوتستراب', en: 'bootstrap interval' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العينة n', en: 'Sample size n' }, min: 10, max: 200, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الالتواء', en: 'Skew' }, min: 0, max: 3, step: 0.25, value: skew,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { skew = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التشتت', en: 'Spread' }, min: 1, max: 15, step: 0.5, value: scale,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { scale = v; draw(); }
    });

    function draw() {
      var r = S.rng(7200), xs = [];
      for (var i = 0; i < n; i++) xs.push(50 + scale * r.normal() + skew * scale * (r.exp(1) - 1));
      var m = S.mean(xs), sd = S.sd(xs), se = sd / Math.sqrt(n);
      var normCI = [m - 1.96 * se, m + 1.96 * se];
      var rr = S.rng(7272), bm = [];
      for (var b = 0; b < B; b++) {
        var s2 = 0;
        for (var j = 0; j < n; j++) s2 += xs[rr.int(n)];
        bm.push(s2 / n);
      }
      var bCI = [S.quantile(bm, 0.025), S.quantile(bm, 0.975)];
      mMean.set(m.toFixed(2)); mMed.set(S.median(xs).toFixed(2));
      mNorm.set(normCI[0].toFixed(1) + ' - ' + normCI[1].toFixed(1));
      mBoot.set(bCI[0].toFixed(1) + ' - ' + bCI[1].toFixed(1));

      var lo = Math.min(bCI[0], normCI[0], m), hi = Math.max(bCI[1], normCI[1], m);
      var pad2 = (hi - lo) * 0.25 + 1; lo -= pad2; hi += pad2;
      var peak = 0, nb = 36, bins = new Array(nb).fill(0);
      bm.forEach(function (v) { var bi = Math.floor((v - lo) / (hi - lo) * nb); if (bi < 0) bi = 0; if (bi >= nb) bi = nb - 1; bins[bi]++; });
      bins.forEach(function (v) { if (v > peak) peak = v; });
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: peak * 1.35, pad: { l: 42, r: 18, t: 26, b: 40 } });
      D.bg(p);
      D.gridX(p, D.niceTicks(lo, hi, 5), function (v) { return v.toFixed(0); });
      D.axes(p);
      var bw = (hi - lo) / nb;
      for (var q = 0; q < nb; q++) {
        var xc = lo + bw * (q + 0.5);
        var inside = xc >= bCI[0] && xc <= bCI[1];
        D.bars(p, [xc], [bins[q]], { wPx: Math.max(3, (p.x1 - p.x0) / nb * 0.85), color: inside ? 'rgba(55,214,194,0.55)' : 'rgba(147,166,192,0.22)' });
      }
      D.vline(p, bCI[0], { color: D.C.teal }); D.vline(p, bCI[1], { color: D.C.teal });
      D.vline(p, m, { color: D.C.ink, dash: false });
      var yBar = p.y1 + 12;
      D.seg(p, p.X(normCI[0]), yBar, p.X(normCI[1]), yBar, { color: D.C.amber, width: 3 });
      D.seg(p, p.X(normCI[0]), yBar - 4, p.X(normCI[0]), yBar + 4, { color: D.C.amber });
      D.seg(p, p.X(normCI[1]), yBar - 4, p.X(normCI[1]), yBar + 4, { color: D.C.amber });
      D.legend(p, [
        { label: api.t('فاصل البوتستراب 95%', 'bootstrap 95%'), color: D.C.teal },
        { label: api.t('فاصل المعادلة', 'formula interval'), color: D.C.amber }
      ], { x: p.x0 + 8, y: p.y0 + 12 });
      D.note(p, p.x1 - 4, p.y0 + 12, api.t('الوسيط ' + S.median(xs).toFixed(1) + '  ·  المتوسط ' + m.toFixed(1),
        'median ' + S.median(xs).toFixed(1) + '  ·  mean ' + m.toFixed(1)), { size: 9, align: 'right' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> البوتستراب بيعطيك فاصل ثقة لأي إحصاء، وبيمشي مع الالتواء. بس افتكر إنه بيعيد إنتاج عيوب عينتك بنفس الحماس.',
      '<b>Takeaway:</b> the bootstrap gives a confidence interval for any statistic and follows skew honestly. Just remember it reproduces the flaws of your sample with equal enthusiasm.'));

    api.onRedraw(draw);
    draw();
  }
});
