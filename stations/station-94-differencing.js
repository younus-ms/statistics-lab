// ==========================================================================
// المحطة 94 — الاستقرار والفرق: إزالة الاتجاه بالطرح
// الفكرة: سلسلة مستواها بيتغيّر مالهاش متوسط ثابت، فالاختبارات عليها بتضلل.
// الفرق الأول (y_t − y_{t−1}) بيرجّع الاستقرار غالبًا.
// الأرقام: خطوة عشوائية مقابل ضوضاء بيضاء؛ انحراف الفروق مقابل انحراف السلسلة.
// المرجع: stationarity؛ differencing؛ unit root.
// ==========================================================================
LAB.define({
  id: 'differencing', num: 94,
  category: 'timeseries',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 17c3 0 4-9 8-9 3 0 4 5 10 5"/><path d="M3 8l4 3-3 4" opacity=".4"/></svg>',
  title: { ar: 'الفرق بيرجّع الاستقرار', en: 'Differencing restores stationarity' },
  subtitle: { ar: 'الاستقرار والفرق الأول', en: 'Stationarity and first differences' },
  card: {
    ar: 'زوّد الانحراف (drift): المستوى بيتحرك والسلسلة مش مستقرة. الفرق بيسيب الضوضاء بس — ومتوسطه ثابت.',
    en: 'Add drift and the level wanders, so the series is not stationary. Differencing leaves only the noise, with a stable mean.'
  },
  fact: {
    ar: 'الاستقرار (stationarity) معناه إن المتوسط والتباين والارتباط الذاتي ما بيتغيّروش مع الزمن. خطوة عشوائية y_t = y_{t−1} + ε مش مستقرة: تباينها بيكبر مع t، وارتباطها الذاتي بيفضل قريب من 1. الفرق Δy_t = y_t − y_{t−1} بيحوّلها لضوضاء بيضاء مستقرة. الاختبارات (t، انحدار، خرائط الضبط) بتفترض الاستقرار، وعشان كده بنفرّق قبلها. لكن الفرق الزيادة بيضيّع معلومة: فرق تاني على سلسلة مستقرة بيخلق ارتباطًا ذاتيًا سالبًا صناعيًا (MA(1) بمعامل −0.5)، فالفرق يكون لما يلزم بس.',
    en: 'Stationarity means the mean, variance and autocorrelation do not change with time. A random walk y_t = y_{t−1} + ε is not stationary: its variance grows with t and its autocorrelation stays near 1. Differencing, Δy_t = y_t − y_{t−1}, turns it into stationary white noise. Tests (t-tests, regression, control charts) assume stationarity, which is why differencing comes first. But over-differencing costs information: a second difference of a stationary series manufactures a negative autocorrelation of about −0.5 (an MA(1)), so difference only when needed.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الانحراف 0: السلسلة نفسها مستقرة، والفرق بيزوّد ضوضاء بدل ما يفيد.',
    en: '<b>Try this:</b> set the drift to zero: the series is already stationary and differencing adds noise instead of removing it.'
  },
  schematic: false,
  source: { label: 'Stationary process; differencing; unit root', url: 'https://en.wikipedia.org/wiki/Stationary_process' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.55 });

    var drift = 0.6, noise = 2, T = 80;
    var mSd = api.metric({ label: { ar: 'انحراف السلسلة', en: 'sd of series' } });
    var mSdD = api.metric({ label: { ar: 'انحراف الفروق', en: 'sd of differences' } });
    var mAc1 = api.metric({ label: { ar: 'ارتباط ذاتي 1 للسلسلة', en: 'acf(1) of series' } });
    var mAcD = api.metric({ label: { ar: 'ارتباط ذاتي 1 للفروق', en: 'acf(1) of differences' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الانحراف لكل فترة', en: 'Drift per period' }, min: 0, max: 2, step: 0.05, value: drift,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { drift = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الضوضاء', en: 'Noise' }, min: 0.2, max: 8, step: 0.2, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });

    function draw() {
      var r = S.rng(9400), y = [], i, lvl = 0;
      for (i = 0; i < T; i++) { lvl += drift + noise * r.normal(); y.push(lvl); }
      var d = [];
      for (i = 1; i < T; i++) d.push(y[i] - y[i - 1]);
      mSd.set(S.sd(y).toFixed(2));
      mSdD.set(S.sd(d).toFixed(2));
      mAc1.set(S.acf(y, 1).toFixed(3));
      mAcD.set(S.acf(d, 1).toFixed(3));

      var h1 = Math.round(st.h * 0.56), h2 = st.h - h1 - 8;
      var ylo = Math.min.apply(null, y), yhi = Math.max.apply(null, y);
      var p1 = D.plot(st.ctx, st.w, h1, { xmin: 0, xmax: T - 1, ymin: ylo - 1, ymax: yhi + 1, pad: { l: 46, r: 20, t: 22, b: 26 } });
      D.bg(p1);
      D.gridY(p1, D.niceTicks(ylo - 1, yhi + 1, 3), function (v) { return v.toFixed(0); });
      D.axes(p1);
      var xs = [], ys = [];
      for (i = 0; i < T; i++) { xs.push(i); ys.push(y[i]); }
      D.line(p1, xs, ys, { color: D.C.violet, width: 1.8 });
      D.note(p1, p1.x0 + 4, p1.y1 + 12, api.t('السلسلة (غير مستقرة لو الانحراف > 0)', 'the series (non-stationary with drift)'), { size: 9 });

      st.ctx.save(); st.ctx.translate(0, h1 + 8);
      var lo = Math.min.apply(null, d) - 0.5, hi = Math.max.apply(null, d) + 0.5;
      var p2 = D.plot(st.ctx, st.w, h2, { xmin: 0, xmax: T - 1, ymin: lo, ymax: hi, pad: { l: 46, r: 20, t: 12, b: 30 } });
      D.bg(p2);
      D.gridY(p2, D.niceTicks(lo, hi, 3), function (v) { return v.toFixed(1); });
      D.axes(p2);
      D.hline(p2, S.mean(d), { color: D.C.teal, label: api.t('متوسط الفروق', 'mean difference') });
      var xs2 = [], ys2 = [];
      for (i = 0; i < d.length; i++) { xs2.push(i + 1); ys2.push(d[i]); }
      D.line(p2, xs2, ys2, { color: D.C.teal, width: 1.6 });
      D.note(p2, p2.x0 + 4, p2.y1 + 12, api.t('الفرق الأول', 'first difference'), { size: 9, color: D.C.teal });
      st.ctx.restore();
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> لو المستوى بيتحرك، الاختبارات على المستوى مش موثوقة. فرّق الأول — بس فرّق مرة واحدة، الفرق الزيادة بيخلق ارتباطًا وهميًا.',
      '<b>Takeaway:</b> when the level wanders, tests on the level cannot be trusted. Difference first, but only once: over-differencing manufactures fake autocorrelation.'));

    api.onRedraw(draw);
    draw();
  }
});
