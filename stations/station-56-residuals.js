// ==========================================================================
// المحطة 56 — البواقي و R²
// الفكرة: الخط بيفسّر جزءًا من التباين (SSR) والباقي يبقى في البواقي (SSE).
// R² = 1 − SSE/SST. والمحطة بترسم البواقي عشان يبان شكلها.
// الأرقام: R²=0.64 يعني 36% من التباين لسه مش مفسَّر.
// المرجع: تحليل التباين في الانحدار؛ البواقي (residuals).
// ==========================================================================
LAB.define({
  id: 'residuals', num: 56,
  category: 'regression',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18L20 6" opacity=".6"/><path d="M8 16v-4M12 13v-5M16 10v-4M20 8v-3" opacity=".8"/><path d="M3 20h18"/></svg>',
  title: { ar: 'البواقي: اللي الخط ما فسّرهوش', en: 'Residuals: what the line left out' },
  subtitle: { ar: 'R² وتحليل البواقي', en: 'R² and residual analysis' },
  card: {
    ar: 'شوف العصي بين النقاط والخط: دي البواقي. مجموع مربعاتها هو اللي بيحدد R².',
    en: 'The sticks between points and line are the residuals; their squared total is what sets R².'
  },
  fact: {
    ar: 'الانحدار بيقسّم تباين y لجزئين: مفسَّر بالخط (SSR) وغير مفسَّر (SSE = مجموع مربعات البواقي). R² = SSR/SST = 1 − SSE/SST. لكن R² لوحده ما بيكفيش: شكل البواقي بيكشف مشاكل — نمط منحني معناه إن العلاقة مش خطية، وتغير التشتت (funnel) معناه إن التباين مش ثابت، ونقطة واحدة بعيدة بتسيطر على الخط. عشان كده تحليل البواقي جزء أساسي من أي انحدار، وR² العالي مش دليل على إن الموديل مناسب.',
    en: 'Regression splits the variance of y into a part the line explains (SSR) and a part it does not (SSE, the sum of squared residuals), with R² = SSR/SST = 1 − SSE/SST. R² alone is not enough: the shape of the residuals reveals problems — a curved pattern means the relationship is not linear, a funnel means the variance is not constant, and one distant point can dominate the line. Residual analysis is therefore part of any regression, and a high R² is no proof the model fits.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد الضوضاء: R² بينزل، والعصي بتطول. غيّر العلاقة لمنحنية من محطة 54 وشوف النمط في البواقي.',
    en: '<b>Try this:</b> raise the noise and R² falls while the sticks lengthen; make the relationship curved and watch the pattern appear in the residuals.'
  },
  schematic: false,
  source: { label: 'Residual sum of squares; coefficient of determination', url: 'https://en.wikipedia.org/wiki/Residual_sum_of_squares' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.62 });

    var noise = 6, n = 40;
    var mR2 = api.metric({ label: { ar: 'R²', en: 'R²' } });
    var mRMSE = api.metric({ label: { ar: 'جذر متوسط مربع البواقي', en: 'Residual RMSE' } });
    var mExpl = api.metric({ label: { ar: 'تباين مفسَّر', en: 'Explained' }, unit: '%' });
    var mLeft = api.metric({ label: { ar: 'غير مفسَّر', en: 'Unexplained' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'الضوضاء', en: 'Noise' }, min: 0, max: 25, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد النقاط', en: 'Points' }, min: 10, max: 120, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      var r = S.rng(5600), xs = [], ys = [];
      for (var i = 0; i < n; i++) { var x = 10 + 80 * r(); xs.push(x); ys.push(40 + 0.5 * x + noise * r.normal()); }
      var reg = S.linreg(xs, ys);
      var r2 = reg.r2, rmse = Math.sqrt(reg.ssr / (n - 2));
      mR2.set(r2.toFixed(3)); mRMSE.set(rmse.toFixed(2));
      mExpl.set((r2 * 100).toFixed(1)); mLeft.set(((1 - r2) * 100).toFixed(1));

      // اللوحة العليا: النقاط والخط والعصي. اللوحة السفلى: البواقي حول الصفر.
      var topH = st.h * 0.62;
      var p = D.plot(st.ctx, st.w, topH, { xmin: 10, xmax: 90, ymin: 30, ymax: 100, pad: { l: 46, r: 16, t: 18, b: 26 } });
      D.bg({ ctx: st.ctx, w: st.w, h: st.h });
      D.gridY(p, D.niceTicks(30, 100, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      xs.forEach(function (x, i2) {
        var fit = reg.b0 + reg.b1 * x;
        D.seg(p, p.X(x), p.Y(ys[i2]), p.X(x), p.Y(fit), { color: 'rgba(247,178,63,0.55)', width: 1.4 });
      });
      D.line(p, [10, 90], [reg.b0 + reg.b1 * 10, reg.b0 + reg.b1 * 90], { color: D.C.teal, width: 2.2 });
      D.scatter(p, xs, ys, { r: 2.6, color: 'rgba(154,140,248,0.8)' });

      // لوحة البواقي
      var y0 = topH + 18, hh = st.h - y0 - 22;
      var maxRes = Math.max.apply(null, ys.map(function (y, i3) { return Math.abs(y - (reg.b0 + reg.b1 * xs[i3])); })) * 1.15 || 1;
      var pr = D.plot(st.ctx, st.w, hh, { xmin: 10, xmax: 90, ymin: -maxRes, ymax: maxRes, pad: { l: 46, r: 16, t: 8, b: 22 } });
      pr.y0 += y0; pr.y1 += y0;
      pr.Y = function (v) { return y0 + (hh - 8 - 22) * (1 - (v + maxRes) / (2 * maxRes)) + 8; };
      D.seg(pr, pr.x0, pr.Y(0), pr.x1, pr.Y(0), { color: 'rgba(147,166,192,0.6)' });
      xs.forEach(function (x, i4) {
        var e = ys[i4] - (reg.b0 + reg.b1 * x);
        D.seg(pr, pr.X(x), pr.Y(0), pr.X(x), pr.Y(e), { color: e > 0 ? 'rgba(91,217,122,0.8)' : 'rgba(239,100,114,0.8)', width: 1.6 });
        D.box(pr, pr.X(x) - 2, pr.Y(e) - 2, 4, 4, { fill: 'rgba(220,232,246,0.85)', radius: 2 });
      });
      D.note(pr, pr.x0, y0 + 10, api.t('البواقي حول الصفر', 'residuals around zero'), { size: 10 });
      D.note(pr, pr.x1, y0 + 10, 'R² = ' + r2.toFixed(3), { align: 'right', size: 11, color: D.C.teal });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> R² بيقول كام من التباين اتفسّر، والبواقي بتقول إزاي. النمط في البواقي أهم من الرقم نفسه.',
      '<b>Takeaway:</b> R² says how much variance the line explains; the residuals say how. A pattern in the residuals matters more than the number.'));

    api.onRedraw(draw);
    draw();
  }
});
