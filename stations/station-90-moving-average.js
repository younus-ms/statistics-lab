// ==========================================================================
// المحطة 90 — المتوسط المتحرك: تنعيم مقابل تأخر
// الفكرة: كل ما النافذة تكبر، الخط بيبقى أنعم — وبيتأخر أكتر عن الانعطافات.
// التنعيم مش بلاش، ثمنه زمن استجابة.
// الأرقام: MA(k) عند t = متوسط آخر k قيمة؛ التأخر ≈ (k−1)/2.
// المرجع: moving average؛ trade-off بين التنعيم والتأخر.
// ==========================================================================
LAB.define({
  id: 'moving-average', num: 90,
  category: 'timeseries',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 15l4-6 3 5 4-8 3 6 4-3" opacity=".5"/><path d="M3 12c4 0 6 3 9 1s5-3 9-1"/></svg>',
  title: { ar: 'كل تنعيم بيتأخر', en: 'Every smoother lags' },
  subtitle: { ar: 'المتوسط المتحرك', en: 'The moving average' },
  card: {
    ar: 'كبّر النافذة: الضوضاء بتختفي والخط بيتأخر عن القمة. النافذة الصغيرة بتلحق لكن بتفضل مهتزة.',
    en: 'Widen the window and the noise vanishes while the line lags behind the peak. A short window keeps up but stays jumpy.'
  },
  fact: {
    ar: 'المتوسط المتحرك البسيط بيحسب متوسط آخر k قيمة، فكل نقطة جديدة بتدخل وكل نقطة قديمة بتخرج. الوزن متساوي، والتأخر الفعّال حوالين (k−1)/2 فترة. تقليل الضوضاء بيتحسّن بـ √k (لو الضوضاء مستقلة)، فمضاعفة النافذة بتقلل الانحراف بحوالي 41% مش 100%. عيوبه: بيقطع الاتجاه (زيادة k بتخلي الخط أبطأ في الانعطاف)، وبيخلق ارتباطًا ذاتيًا صناعيًا في البواقي، ومش بيتعامل مع الموسم لو k مش متوافق معه.',
    en: 'A simple moving average takes the mean of the last k values, so each new point enters as an old one leaves. All weights are equal and the effective lag is about (k−1)/2 periods. Noise falls with √k for independent noise, so doubling the window cuts the standard deviation by about 41%, not 100%. Its costs: it flattens turning points (a bigger k reacts later), it introduces artificial autocorrelation in the residuals, and it cannot handle seasonality unless k matches the cycle.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي k=2: الخط بيلحق البيانات بسرعة. خلّي k=15: ناعم جدًا ومتأخر جدًا.',
    en: '<b>Try this:</b> at k=2 the line chases the data; at k=15 it is very smooth and very late.'
  },
  schematic: false,
  source: { label: 'Moving average smoothing; lag', url: 'https://en.wikipedia.org/wiki/Moving_average' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.55 });

    var k = 6, noise = 6, T = 60;
    var mLag = api.metric({ label: { ar: 'التأخر الفعّال', en: 'effective lag' } });
    var mSd = api.metric({ label: { ar: 'انحراف السلسلة / الناعمة', en: 'sd raw / smooth' } });
    var mLast = api.metric({ label: { ar: 'آخر قيمة ناعمة', en: 'last smoothed' } });
    var mLead = api.metric({ label: { ar: 'التأخر بالنقاط', en: 'lag in points' } });

    api.ui.slider(api.panel, {
      label: { ar: 'طول النافذة k', en: 'Window length k' }, min: 2, max: 20, step: 1, value: k,
      format: function (v) { return String(v); }, oninput: function (v) { k = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الضوضاء', en: 'Noise' }, min: 0, max: 20, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });

    function draw() {
      var r = S.rng(9000), y = [], i;
      for (i = 0; i < T; i++) {
        var base = 100 + 8 * Math.sin(2 * Math.PI * i / 24) + 0.3 * i;
        y.push(base + noise * r.normal());
      }
      var ma = S.movingAvg(y, k);
      var valid = ma.filter(function (v) { return v != null; });
      var lag = (k - 1) / 2;
      mLag.set(lag.toFixed(1) + api.t(' فترة', ' periods'));
      mSd.set(S.sd(y).toFixed(2) + ' / ' + S.sd(valid).toFixed(2));
      mLast.set(valid[valid.length - 1].toFixed(2));
      mLead.set(String(Math.round(lag)));

      var lo = Math.min.apply(null, y) - 2, hi = Math.max.apply(null, y) + 2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: T - 1, ymin: lo, ymax: hi, pad: { l: 46, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      var xs = [], ys = [], xs2 = [], ys2 = [];
      for (i = 0; i < T; i++) { xs.push(i); ys.push(y[i]); if (ma[i] != null) { xs2.push(i); ys2.push(ma[i]); } }
      D.line(p, xs, ys, { color: 'rgba(154,140,248,0.55)', width: 1.4 });
      D.line(p, xs2, ys2, { color: D.C.teal, width: 2.8 });
      D.vline(p, T - 1, { color: 'rgba(247,178,63,0.6)', dash: [4, 4] });
      D.vline(p, T - 1 - lag, { color: D.C.teal, dash: [4, 4] });
      D.seg(p, p.X(T - 1 - lag), p.y1 + 16, p.X(T - 1), p.y1 + 16, { color: D.C.amber, width: 1.4 });
      D.note(p, p.X(T - 1 - lag / 2), p.y1 + 12, api.t('التأخر ' + lag.toFixed(1), 'lag ' + lag.toFixed(1)), { size: 9, align: 'center', color: D.C.amber });
      D.legend(p, [
        { label: api.t('البيانات', 'data'), color: D.C.violet },
        { label: api.t('MA(' + k + ')', 'MA(' + k + ')'), color: D.C.teal }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> النافذة الأطول بتنعّم أكتر وبتتأخر أكتر. اختار طول النافذة على حسب سرعة التغيّر اللي محتاج تلحقه.',
      '<b>Takeaway:</b> a longer window smooths more and lags more. Choose the window by how fast the thing you need to follow actually changes.'));

    api.onRedraw(draw);
    draw();
  }
});
