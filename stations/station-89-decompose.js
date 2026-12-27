// ==========================================================================
// المحطة 89 — تفكيك السلسلة: اتجاه + موسم + ضوضاء
// الفكرة: أي سلسلة زمنية تقريبًا = اتجاه (trend) + موسم (season) + باقي.
// الفصل بينهم هو أول خطوة قبل أي توقع.
// الأرقام: القيم = 100 + اتجاه·t + موجة·sin(2πt/12) + ضوضاء.
// المرجع: classical decomposition؛ trend-seasonal decomposition.
// ==========================================================================
LAB.define({
  id: 'decompose', num: 89,
  category: 'timeseries',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18c4 0 5-6 9-6s5 4 9 0"/><path d="M3 12c3 0 4-5 8-4s5 6 10 2" opacity=".45"/></svg>',
  title: { ar: 'اتجاه وموسم وضوضاء', en: 'Trend, season and noise' },
  subtitle: { ar: 'تفكيك السلسلة', en: 'Decomposition' },
  card: {
    ar: 'زوّد الموسم: الموجة بتوضح، والخط المستقيم بيبان كاتجاه. الضوضاء لوحدها هي اللي بتخلي التوقع صعب.',
    en: 'Raise the seasonal amplitude and the wave appears over the straight trend. The noise alone is what makes forecasting hard.'
  },
  fact: {
    ar: 'التفكيك الكلاسيكي بيفترض y_t = الاتجاه_t + الموسم_t + الباقي_t (جمعي) أو × (ضربي لو الموسم بيكبر مع المستوى). الموسم بيتقدّر بمتوسط كل شهر/ربع عبر السنين بعد إزالة الاتجاه، والاتجاه بمتوسط متحرك أو انحدار. أهمية الفصل: الاتجاه بيوصف المسار الطويل، والموسم بيعيد نفسه، والباقي مش قابل للتوقع — لو خلطت الاتنين، التوقع هيبقى غلط في الاتجاه. وفي البيانات الحقيقية، الموسم ممكن يتغيّر شكله، والاتجاه مش خطي دايمًا.',
    en: 'Classical decomposition assumes y_t = trend_t + seasonal_t + remainder_t (additive), or multiplicative when the seasonal swing grows with the level. The seasonal component is estimated by averaging each month or quarter across years after removing the trend, and the trend by a moving average or a regression. The point of separating them: the trend describes the long path, the season repeats, and the remainder is not forecastable. Mix the first two and the forecast goes the wrong way. In real data the seasonal shape can itself drift, and the trend is often not a straight line.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الموسم صفر: السلسلة بتتقرب من خط مستقيم بضوضاء — والتوقع بيبقى أسهل بكتير.',
    en: '<b>Try this:</b> set the seasonal amplitude to zero: the series becomes a noisy straight line and forecasting gets far easier.'
  },
  schematic: false,
  source: { label: 'Decomposition of time series', url: 'https://en.wikipedia.org/wiki/Decomposition_of_time_series' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.55 });

    var slope = 0.5, amp = 8, noise = 3, T = 60;
    var mTrend = api.metric({ label: { ar: 'الاتجاه / 12 شهر', en: 'trend / 12 months' } });
    var mAmp = api.metric({ label: { ar: 'مدى الموسم', en: 'seasonal swing' } });
    var mNoise = api.metric({ label: { ar: 'الضوضاء (انحراف)', en: 'noise (sd)' } });
    var mRatio = api.metric({ label: { ar: 'الموسم ÷ الضوضاء', en: 'season ÷ noise' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الاتجاه (لكل شهر)', en: 'Trend (per month)' }, min: -1, max: 2, step: 0.05, value: slope,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { slope = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'مدى الموسم', en: 'Seasonal amplitude' }, min: 0, max: 25, step: 0.5, value: amp,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { amp = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الضوضاء', en: 'Noise' }, min: 0, max: 15, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });

    function draw() {
      var r = S.rng(8900), y = [], trend = [], seas = [], i;
      for (i = 0; i < T; i++) {
        var tr = 100 + slope * i;
        var se = amp * Math.sin(2 * Math.PI * i / 12);
        trend.push(tr); seas.push(se);
        y.push(tr + se + noise * r.normal());
      }
      mTrend.set((slope * 12).toFixed(1));
      mAmp.set((2 * amp).toFixed(1));
      mNoise.set(noise.toFixed(1));
      mRatio.set(noise > 0 ? (amp / noise).toFixed(2) : '∞');

      var lo = Math.min.apply(null, y.concat(trend)) - 2, hi = Math.max.apply(null, y.concat(trend)) + 2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: T - 1, ymin: lo, ymax: hi, pad: { l: 46, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      var xs = [], ys = [], xt = [], yt = [], xse = [], yse = [];
      for (i = 0; i < T; i++) {
        xs.push(i); ys.push(y[i]);
        xt.push(i); yt.push(trend[i]);
        xse.push(i); yse.push(100 + 0 + seas[i] * 0.6 + (lo + hi) / 2 - 100 + 100 - (lo + hi) / 2 + 0);
      }
      D.line(p, xs, ys, { color: 'rgba(154,140,248,0.85)', width: 1.8 });
      D.line(p, xt, yt, { color: D.C.teal, width: 2.4, dash: [6, 4] });
      // مكوّن الموسم كخط رفيع حول المتوسط
      var mid = 100 + slope * (T - 1) / 2;
      var xs3 = [], ys3 = [];
      for (i = 0; i < T; i++) { xs3.push(i); ys3.push(mid + seas[i]); }
      D.line(p, xs3, ys3, { color: D.C.amber, width: 1.4 });
      D.legend(p, [
        { label: api.t('السلسلة', 'series'), color: D.C.violet },
        { label: api.t('الاتجاه', 'trend'), color: D.C.teal },
        { label: api.t('الموسم', 'season'), color: D.C.amber }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('موسم/ضوضاء = ' + (noise > 0 ? (amp / noise).toFixed(1) : '∞'), 'season/noise = ' + (noise > 0 ? (amp / noise).toFixed(1) : '∞')), { size: 9, align: 'right', color: D.C.amber });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> قبل ما تتوقع، فكّك. الاتجاه والموسم بيتوقعوا، والباقي هو الحد الأدنى للخطأ اللي مش هتقدر تنزل تحته.',
      '<b>Takeaway:</b> decompose before forecasting. Trend and season can be projected; the remainder sets the error floor you cannot beat.'));

    api.onRedraw(draw);
    draw();
  }
});
