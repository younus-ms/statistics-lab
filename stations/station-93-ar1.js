// ==========================================================================
// المحطة 93 — AR(1): صدمة بتتلاشى، ولا بتفضل للأبد
// الفكرة: عند φ<1 الصدمة بتتلاشى بنسبة φ كل فترة (نصف العمر = ln0.5/lnφ)،
// وعند φ=1 بتبقى خطوة عشوائية بتفضل للأبد — والفرق ده هو الفرق بين سلسلة
// قابلة للتوقع وأخرى لأ.
// الأرقام: y_t = φ·y_{t−1} + ε؛ الاستجابة بعد h = φ^h.
// المرجع: autoregressive model؛ mean reversion؛ half-life.
// ==========================================================================
LAB.define({
  id: 'ar1', num: 93,
  category: 'timeseries',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6c4 0 4 12 9 12s5-9 9-9"/><path d="M3 12h18" opacity=".25"/></svg>',
  title: { ar: 'صدمة واحدة: بتتلاشى ولا بتفضل؟', en: 'One shock: does it fade or stay?' },
  subtitle: { ar: 'AR(1) ونصف العمر', en: 'AR(1) and half-life' },
  card: {
    ar: 'حرّك φ ناحية 1: الصدمة بتفضل أطول، ونصف العمر بيكبر. عند 1 بالظبط، الصدمة ما بتتلاشاش أبدًا.',
    en: 'Push phi toward 1 and the shock lingers, with a longer half-life. At exactly 1 it never fades at all.'
  },
  fact: {
    ar: 'y_t = φ·y_{t−1} + ε_t. لو |φ|<1 السلسلة بتعود للمتوسط، والاستجابة لصدمة بعد h فترة = φ^h، ونصف العمر = ln(0.5)/ln(φ) (مثلًا φ=0.9 ← 6.6 فترة، φ=0.99 ← 69). لو φ=1 بتبقى خطوة عشوائية: التباين بيكبر مع الزمن، ومفيش مستوى بيرجع له، والتوقع الأفضل هو آخر قيمة. الفرق عملي جدًا: في حالة φ<1 التوقعات بتتقارب لمتوسط ثابت، وفي حالة φ=1 التوقعات بتفضل أفقية عند آخر قيمة، والفاصل بيوسع مع الجذر التربيعي للأفق.',
    en: 'y_t = φ·y_{t−1} + ε_t. With |φ| < 1 the series reverts to a mean, the response to a shock after h periods is φ^h, and the half-life is ln(0.5)/ln(φ) (0.9 gives 6.6 periods, 0.99 gives 69). At φ = 1 it is a random walk: variance grows with time, there is no level to return to, and the best forecast is the last value. The practical difference is large: with φ < 1 forecasts converge on a fixed mean, while at φ = 1 they stay flat at the last value and the interval widens with the square root of the horizon.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> φ=0.5: نصف العمر فترة واحدة. φ=0.99: نصف العمر 69 فترة — عمليًا للأبد.',
    en: '<b>Try this:</b> at φ=0.5 the half-life is one period; at φ=0.99 it is 69 periods, practically forever.'
  },
  schematic: false,
  source: { label: 'Autoregressive model; mean reversion', url: 'https://en.wikipedia.org/wiki/Autoregressive_model' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var phi = 0.8, shock = 10, T = 60, at = 12;
    var mHalf = api.metric({ label: { ar: 'نصف العمر', en: 'half-life' } });
    var mAfter = api.metric({ label: { ar: 'الصدمة بعد 10 فترات', en: 'shock after 10' } });
    var mMean = api.metric({ label: { ar: 'المتوسط المستقر', en: 'stationary mean' } });
    var mVar = api.metric({ label: { ar: 'تباين السلسلة', en: 'series variance' } });

    api.ui.slider(api.panel, {
      label: { ar: 'المعامل φ', en: 'Coefficient φ' }, min: 0, max: 1, step: 0.01, value: phi,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { phi = v; draw(); }
    });
    var shock0 = shock;
    api.ui.slider(api.panel, {
      label: { ar: 'حجم الصدمة', en: 'Shock size' }, min: 1, max: 20, step: 1, value: shock0,
      format: function (v) { return String(v); }, oninput: function (v) { shock = v; draw(); }
    });

    function draw() {
      var path = [], i;
      for (i = 0; i < T; i++) path.push(i < at ? 0 : shock * Math.pow(phi, i - at));
      var half = phi > 0 && phi < 1 ? Math.log(0.5) / Math.log(phi) : (phi >= 1 ? Infinity : 0);
      mHalf.set(!isFinite(half) ? api.t('∞ (لا يعود)', '∞ (never returns)') : half.toFixed(1) + api.t(' فترة', ' periods'));
      mAfter.set((shock * Math.pow(phi, 10)).toFixed(2));
      mMean.set(phi < 1 ? '0' : api.t('غير موجود', 'none'));
      mVar.set(phi < 1 ? (1 / (1 - phi * phi)).toFixed(2) : '∞');

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: T - 1, ymin: -1, ymax: shock * 1.15, pad: { l: 46, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, shock * 1.15, 4), function (v) { return v.toFixed(1); });
      D.axes(p);
      var xs = [], ys = [];
      for (i = 0; i < T; i++) { xs.push(i); ys.push(path[i]); }
      D.area(p, xs, ys, 0, 'rgba(55,214,194,0.14)');
      D.line(p, xs, ys, { color: D.C.teal, width: 2.6 });
      D.hline(p, 0, { color: 'rgba(147,166,192,0.5)' });
      if (isFinite(half) && half > 0 && at + half < T) {
        D.vline(p, at + half, { color: D.C.amber });
        D.note(p, p.X(at + half) + 4, p.Y(shock / 2) - 6, api.t('نصف العمر', 'half-life'), { size: 9, color: D.C.amber });
        st.ctx.beginPath(); st.ctx.arc(p.X(at + half), p.Y(shock / 2), 4, 0, Math.PI * 2); st.ctx.fillStyle = D.C.amber; st.ctx.fill();
      }
      D.note(p, p.X(at) + 4, p.y1 + 12, api.t('الصدمة', 'shock'), { size: 9 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('φ=' + phi.toFixed(2), 'φ=' + phi.toFixed(2)), { size: 10, align: 'right', color: D.C.teal });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> φ بتحدد إذا كانت الصدمة خبر عابر ولا تغيير دائم. السؤال ده هو أول سؤال في أي سلسلة: بترجع لمستوى، ولا بتتمشى؟',
      '<b>Takeaway:</b> phi decides whether a shock is passing news or a permanent shift. That is the first question for any series: does it revert, or does it wander?'));

    api.onRedraw(draw);
    draw();
  }
});
