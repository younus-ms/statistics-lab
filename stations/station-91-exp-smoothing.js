// ==========================================================================
// المحطة 91 — التمهيد الأسي: وزن بيتناقص مع القدم
// الفكرة: بدل نافذة صلبة، α بتدي كل نقطة وزنًا بيتناقص أسيًا مع عمرها.
// α قريبة من 1 = متابعة سريعة، قريبة من 0 = تنعيم ثقيل.
// الأرقام: s_t = α·y_t + (1−α)·s_{t−1}؛ الوزن على نقطة عمرها j = α(1−α)^j.
// المرجع: exponential smoothing؛ Holt-Winters كامتداد.
// ==========================================================================
LAB.define({
  id: 'exp-smoothing', num: 91,
  category: 'timeseries',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 17c3 0 4-9 8-9 3 0 4 6 10 6"/><path d="M3 7h4" opacity=".4"/></svg>',
  title: { ar: 'وزن بيتناقص مع العمر', en: 'Weight that decays with age' },
  subtitle: { ar: 'التمهيد الأسي', en: 'Exponential smoothing' },
  card: {
    ar: 'حرّك α: عند 0.9 الخط بيلحق كل حركة، وعند 0.1 بيبقى خط مستقيم تقريبًا. الرقم الوحيد اللي بيحكم هو α.',
    en: 'Move alpha: at 0.9 the line chases every move, at 0.1 it is almost a straight line. One number, alpha, decides.'
  },
  fact: {
    ar: 'التمهيد الأسي بيحسب s_t = α·y_t + (1−α)·s_{t−1}، وده يعني إن الوزن على نقطة عمرها j هو α(1−α)^j — بيتناقص أسيًا ومجموعه 1. «عمر» التأثير الفعّال حوالين (1−α)/α فترة. ميزته على المتوسط المتحرك: مفيش نافذة صلبة ترمي نقطة فجأة، والحساب تراكمي (مفيد للبث المباشر). وعيوبه: زي المتوسط المتحرك، بيتأخر خلف الاتجاه، ومش بيلتقط الموسم — للده بتستخدم Holt (اتجاه) وWinters (موسم). اختيار α عادة بالتصغير على بيانات تاريخية مع تحقق خارج العينة.',
    en: 'Exponential smoothing computes s_t = α·y_t + (1−α)·s_{t−1}, which means a point of age j carries weight α(1−α)^j — decaying geometrically and summing to one. The effective memory is about (1−α)/α periods. Its advantage over a moving average: no hard window that drops a point abruptly, and the recursion is incremental, which suits live streaming. Its costs are the same: it lags a trend and ignores seasonality, which is why Holt (trend) and Winters (season) exist. Alpha is normally chosen by minimising error on history with an out-of-sample check.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> α=0.2: الخط ناعم وبيتأخر. α=0.8: بيلحق لكنه بيترعش مع كل نقطة.',
    en: '<b>Try this:</b> at α=0.2 the line is smooth and late; at α=0.8 it keeps up but shakes on every point.'
  },
  schematic: false,
  source: { label: 'Exponential smoothing', url: 'https://en.wikipedia.org/wiki/Exponential_smoothing' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.52 });

    var alpha = 0.3, noise = 5, T = 50;
    var mAlpha = api.metric({ label: { ar: 'α', en: 'α' } });
    var mMem = api.metric({ label: { ar: 'الذاكرة الفعّالة', en: 'effective memory' } });
    var mRmse = api.metric({ label: { ar: 'خطأ التمهيد (RMSE)', en: 'smoothing RMSE' } });
    var mFc = api.metric({ label: { ar: 'التوقع القادم', en: 'next forecast' } });

    api.ui.slider(api.panel, {
      label: { ar: 'ثابت التنعيم α', en: 'Smoothing constant α' }, min: 0.02, max: 0.98, step: 0.02, value: alpha,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { alpha = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الضوضاء', en: 'Noise' }, min: 0, max: 15, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });

    function draw() {
      var r = S.rng(9100), y = [], i;
      for (i = 0; i < T; i++) y.push(100 + 0.4 * i + 6 * Math.sin(i / 5) + noise * r.normal());
      var s = S.expSmooth(y, alpha);
      var se = 0;
      for (i = 1; i < T; i++) se += Math.pow(y[i] - s[i - 1], 2);
      mAlpha.set(alpha.toFixed(2));
      mMem.set(((1 - alpha) / alpha).toFixed(1) + api.t(' فترة', ' periods'));
      mRmse.set(Math.sqrt(se / (T - 1)).toFixed(2));
      mFc.set(s[T - 1].toFixed(2));

      var lo = Math.min.apply(null, y) - 2, hi = Math.max.apply(null, y) + 4;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: T + 1, ymin: lo, ymax: hi, pad: { l: 46, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      var xs = [], ys = [], xs2 = [], ys2 = [];
      for (i = 0; i < T; i++) { xs.push(i); ys.push(y[i]); xs2.push(i); ys2.push(s[i]); }
      D.line(p, xs, ys, { color: 'rgba(154,140,248,0.6)', width: 1.4 });
      D.line(p, xs2, ys2, { color: D.C.teal, width: 2.8 });
      D.seg(p, p.X(T - 1), p.Y(s[T - 1]), p.X(T), p.Y(s[T - 1]), { color: D.C.amber, width: 2.4, dash: [4, 3] });
      D.note(p, p.X(T) + 2, p.Y(s[T - 1]) - 6, api.t('التوقع', 'forecast'), { size: 9, color: D.C.amber });
      var bx = p.x0 + 12, by = p.y1 + 14, bw = 4, maxJ = 12;
      D.note(p, bx, by - 4, api.t('وزن كل نقطة قديمة', 'weight by age'), { size: 8 });
      for (var j = 0; j < maxJ; j++) {
        var wgt = alpha * Math.pow(1 - alpha, j);
        D.box(p, bx + j * (bw + 1), by + 26 - wgt * 46, bw, wgt * 46, { fill: 'rgba(55,214,194,0.65)' });
      }
      D.legend(p, [
        { label: api.t('البيانات', 'data'), color: D.C.violet },
        { label: api.t('التمهيد α=' + alpha.toFixed(2), 'smoothed α=' + alpha.toFixed(2)), color: D.C.teal }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('الذاكرة ' + ((1 - alpha) / alpha).toFixed(1) + ' فترة', 'memory ' + ((1 - alpha) / alpha).toFixed(1) + ' periods'), { size: 9, align: 'right' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> α واحدة بتحكم كل حاجة: السرعة في المتابعة مقابل الثبات. اختارها بخطأ خارج العينة، مش بالذوق.',
      '<b>Takeaway:</b> one alpha decides everything: how fast it follows against how steady it stays. Choose it by out-of-sample error, not taste.'));

    api.onRedraw(draw);
    draw();
  }
});
