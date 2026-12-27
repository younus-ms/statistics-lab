// ==========================================================================
// المحطة 95 — خطأ التوقع: الفاصل بيوسع مع الأفق
// الفكرة: التوقع مش رقم، هو توزيع. عدم اليقين بيكبر مع المسافة، ومع خطوة
// عشوائية بيكبر مع جذر الأفق.
// الأرقام: فاصل 95% عند أفق h = ±1.96·σ·√h؛ والخطأ المتوقع = σ·√h.
// المرجع: forecast error؛ prediction interval for a random walk.
// ==========================================================================
LAB.define({
  id: 'forecast-error', num: 95,
  category: 'timeseries',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 16c4 0 5-4 9-4"/><path d="M12 12l8-4M12 12l8 4M12 12h8" opacity=".45"/></svg>',
  title: { ar: 'التوقع توزيع، مش رقم', en: 'A forecast is a distribution, not a number' },
  subtitle: { ar: 'خطأ التوقع والفاصل', en: 'Forecast error and the interval' },
  card: {
    ar: 'زوّد الأفق: الفاصل بيفتح بشكل جذر تربيعي، مش خطي. توقع بعد 12 شهر مش 12 ضعف عدم اليقين بعد شهر — هو 3.5 ضعف.',
    en: 'Extend the horizon and the interval opens like a square root, not a straight line. Twelve months ahead is not twelve times as uncertain as one: it is about 3.5 times.'
  },
  fact: {
    ar: 'في خطوة عشوائية، التوقع الأفضل هو آخر قيمة، والخطأ المعياري بعد h فترة = σ√h، فالفاصل 95% = ±1.96σ√h. الزيادة بالجذر هي اللي بتخلي التوقعات البعيدة عديمة القيمة عمليًا: بعد 4 فترات الخطأ ضعف، بعد 100 فترة عشرة أضعاف. وللحكم على التوقع، استخدم خطأ خارج العينة: MAE (بنفس وحدات البيانات) وRMSE (بيعاقب الأخطاء الكبيرة) وMAPE (نسبة، لكنه بيتجنّن لما القيم تقرب من الصفر). والخطأ على التاريخ دايماً متفائل أكتر من الحقيقة.',
    en: 'For a random walk the best forecast is the last value and the standard error h periods ahead is σ√h, so the 95% interval is ±1.96σ√h. That square-root growth is why distant forecasts are practically worthless: four periods ahead the error doubles, a hundred periods ahead it is tenfold. Judge a forecast on out-of-sample error: MAE in the data units, RMSE which punishes large misses, and MAPE as a percentage though it explodes near zero values. Error measured on history is always more flattering than reality.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الأفق 36 شهر: الفاصل بيبقى أوسع من أي فرق تقدر تستفيد منه.',
    en: '<b>Try this:</b> set the horizon to 36 months and the interval becomes wider than any difference you could act on.'
  },
  schematic: false,
  source: { label: 'Forecast error; prediction intervals', url: 'https://en.wikipedia.org/wiki/Forecasting' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.52 });

    var h = 6, sigma = 2, T = 48;
    var mW = api.metric({ label: { ar: 'عرض الفاصل عند h', en: 'interval width at h' } });
    var mErr = api.metric({ label: { ar: 'الخطأ المتوقع', en: 'expected error' } });
    var mMae = api.metric({ label: { ar: 'MAE داخل العينة', en: 'in-sample MAE' } });
    var mRmse = api.metric({ label: { ar: 'RMSE داخل العينة', en: 'in-sample RMSE' } });

    api.ui.slider(api.panel, {
      label: { ar: 'أفق التوقع (فترات)', en: 'Forecast horizon' }, min: 1, max: 36, step: 1, value: h,
      format: function (v) { return String(v); }, oninput: function (v) { h = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'ضوضاء السلسلة σ', en: 'Series noise σ' }, min: 0.5, max: 8, step: 0.5, value: sigma,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { sigma = v; draw(); }
    });

    function draw() {
      var r = S.rng(9500), y = [], i, lvl = 100;
      for (i = 0; i < T; i++) { lvl += sigma * r.normal(); y.push(lvl); }
      var last = y[T - 1];
      var seH = sigma * Math.sqrt(h);
      mW.set((2 * 1.96 * seH).toFixed(2));
      mErr.set(seH.toFixed(2));
      var mae = 0, rmse = 0;
      for (i = 1; i < T; i++) { var e = Math.abs(y[i] - y[i - 1]); mae += e; rmse += e * e; }
      mMae.set((mae / (T - 1)).toFixed(2));
      mRmse.set(Math.sqrt(rmse / (T - 1)).toFixed(2));

      var lo = Math.min.apply(null, y) - 3 * sigma, hi = Math.max.apply(null, y) + 3 * sigma;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: T + h, ymin: lo, ymax: hi, pad: { l: 46, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      var xs = [], ys = [];
      for (i = 0; i < T; i++) { xs.push(i); ys.push(y[i]); }
      D.line(p, xs, ys, { color: 'rgba(154,140,248,0.8)', width: 1.6 });
      var upX = [], upY = [], dnX = [], dnY = [];
      for (i = 0; i <= h; i++) {
        var s2 = sigma * Math.sqrt(i);
        upX.push(T - 1 + i); upY.push(last + 1.96 * s2);
        dnX.push(T - 1 + i); dnY.push(last - 1.96 * s2);
      }
      var polyX = upX.concat(dnX.reverse()), polyY = upY.concat(dnY.reverse());
      var ctx = st.ctx;
      ctx.save(); ctx.beginPath();
      ctx.moveTo(p.X(polyX[0]), p.Y(polyY[0]));
      for (i = 1; i < polyX.length; i++) ctx.lineTo(p.X(polyX[i]), p.Y(polyY[i]));
      ctx.closePath(); ctx.fillStyle = 'rgba(247,178,63,0.20)'; ctx.fill(); ctx.restore();
      D.seg(p, p.X(T - 1), p.Y(last), p.X(T - 1 + h), p.Y(last), { color: D.C.amber, width: 2.2, dash: [5, 4] });
      D.note(p, p.X(T - 1 + h / 2), p.Y(last) - 8, api.t('توقع ثابت = آخر قيمة', 'flat forecast = last value'), { size: 9, align: 'center', color: D.C.amber });
      D.vline(p, T - 1, { color: 'rgba(147,166,192,0.5)' });
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('الماضي', 'history'), { size: 9 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('فاصل 95% عند h=' + h, '95% at h=' + h), { size: 9, align: 'right', color: D.C.amber });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> بلّغ عن التوقع بفاصل، والفاصل بيكبر مع الجذر. توقع بعيد بدون فاصل هو رقم بلا معنى.',
      '<b>Takeaway:</b> report a forecast with its interval, and the interval grows with the square root. A distant point forecast without one is a number without meaning.'));

    api.onRedraw(draw);
    draw();
  }
});
