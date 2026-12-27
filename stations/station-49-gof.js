// ==========================================================================
// المحطة 49 — اختبار جودة التوفيق (كاي مربع)
// الفكرة: هل التوزيع المرصود بيطابق المتوقع؟ χ² = Σ (O−E)²/E.
// المحطة بتخلط النرد بعيدًا عن العدالة وتشوف الإحصاء بيكبر.
// الأرقام: نرد سليم و60 رمية: المتوقع 10 لكل وجه، والإحصاء عند df=5
// بيقارن بـ 11.07 (95%)؛ وحيود بسيط مش بيوصلها.
// المرجع: Pearson chi-square goodness of fit؛ NIST 1.3.5.15.
// ==========================================================================
LAB.define({
  id: 'gof', num: 49,
  category: 'tests',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 9h.01M15 9h.01M9 15h.01M15 15h.01M12 12h.01"/></svg>',
  title: { ar: 'هل النرد عادل؟ اختبار جودة التوفيق', en: 'Is the die fair? A goodness-of-fit test' },
  subtitle: { ar: 'المرصود ضد المتوقع', en: 'Observed against expected' },
  card: {
    ar: 'زوّد الانحياز في النرد: الإحصاء بيطلع، والقيمة الاحتمالية بتنزل. شوف من إمتى الحكم بيتغيّر.',
    en: 'Add bias to the die: the statistic climbs and p falls. Watch where the verdict changes.'
  },
  fact: {
    ar: 'χ² = Σ (O−E)²/E بدرجات حرية = عدد الفئات − 1 (ناقص عدد المعاملات المقدّرة). عند نرد سليم و60 رمية: E=10 لكل وجه، والإحصاء المتوقع حوالي 5 (df=5). الحد الحرج 95% عند df=5 هو 11.07. الاختبار حساس لحجم العيّنة: انحياز صغير جدًا هيبان «معنوي» لو رميت 6000 مرة، وانحياز كبير ممكن ما يبانش في 30 رمية. القاعدة: قارن الإحصاء بحجم التأثير (فرق النسب) مش بـ p بس، وتأكد إن كل E ≥ 5.',
    en: 'χ² = Σ (O−E)²/E with degrees of freedom = categories − 1 (minus estimated parameters). A fair die rolled 60 times has E=10 per face and an expected statistic near 5 (df=5), with the 95% critical value at 11.07. The test is sample-size sensitive: a tiny bias shows as significant over 6,000 rolls while a large bias can hide in 30. Compare the statistic with the actual deviation in shares, not p alone, and keep every expected count at 5 or more.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الانحياز 0 وn = 60: الإحصاء حوالي 5. ارفع الانحياز لـ 0.5: الإحصاء بيعدّي 11.07.',
    en: '<b>Try this:</b> at zero bias with n = 60 the statistic sits near 5; raise the bias to 0.5 and it passes 11.07.'
  },
  schematic: false,
  source: { label: 'Pearson chi-square goodness-of-fit test — NIST/SEMATECH 1.3.5.15', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda35f.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 60, bias = 0, seed = 1;
    var mChi = api.metric({ label: { ar: 'الإحصاء χ²', en: 'χ² statistic' } });
    var mDf = api.metric({ label: { ar: 'درجات الحرية', en: 'df' } });
    var mCrit = api.metric({ label: { ar: 'الحد الحرج 95%', en: '95% critical' } });
    var mP = api.metric({ label: { ar: 'القيمة الاحتمالية', en: 'p-value' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد الرميات n', en: 'Rolls n' }, min: 12, max: 600, step: 6, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'انحياز النرد', en: 'Die bias' }, min: 0, max: 0.6, step: 0.05, value: bias,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { bias = v; draw(); }
    });
    api.ui.button(api.panel, {
      label: { ar: 'ارمِ تاني (بذرة جديدة)', en: 'Roll again (new seed)' },
      onclick: function () { seed++; draw(); }
    });

    function draw() {
      // احتمالات الوجوه: الوجه 6 بياخد زيادة bias، والباقي بينزل بالتساوي.
      var probs = [];
      var rest = (1 - (1 / 6 + bias)) / 5;
      for (var i = 0; i < 6; i++) probs.push(i === 5 ? 1 / 6 + bias : rest);
      // رمية فعلية ببذرة تتغيّر بالزر
      var r = S.rng(4900 + seed * 17), obs = [0, 0, 0, 0, 0, 0];
      for (var j = 0; j < n; j++) {
        var u = r(), acc = 0, face = 5;
        for (var k = 0; k < 6; k++) { acc += probs[k]; if (u <= acc) { face = k; break; } }
        obs[face]++;
      }
      var E = n / 6, chi = 0;
      obs.forEach(function (o) { chi += Math.pow(o - E, 2) / E; });
      var crit = S.chi2Inv(0.95, 5), p = 1 - S.chi2Cdf(chi, 5);
      mChi.set(chi.toFixed(2)); mDf.set('5'); mCrit.set(crit.toFixed(2)); mP.set(p.toFixed(4));
      mChi.tone(chi > crit ? D.C.red : D.C.green);

      var maxV = Math.max.apply(null, obs) * 1.2;
      var p1 = D.plot(st.ctx, st.w, st.h, { xmin: 0.5, xmax: 6.5, ymin: 0, ymax: maxV, pad: { l: 42, r: 16, t: 22, b: 38 } });
      D.bg(p1);
      D.gridY(p1, D.niceTicks(0, maxV, 4), function (v) { return String(Math.round(v)); });
      D.axes(p1);
      var xs = [1, 2, 3, 4, 5, 6];
      D.bars(p1, xs, obs, { wPx: (p1.x1 - p1.x0) / 7, color: 'rgba(154,140,248,0.7)', base: 0 });
      D.hline(p1, E, { color: D.C.amber, label: api.t('المتوقع = n/6', 'expected = n/6') });
      D.gridX(p1, xs, function (v) { return String(v); });
      D.note(p1, p1.x0, p1.y1 + 4, api.t('الوجه', 'face'), { size: 10 });
      D.note(p1, p1.x1, p1.y1 + 4, api.t('n = ', 'n = ') + n + api.t(' · الانحياز = ', ' · bias = ') + bias.toFixed(2), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> كاي مربع بيقارن المرصود بالمتوقع، وهو حساس لحجم العيّنة في الاتجاهين: بيبان انحياز تافه مع n كبيرة، وبيخفي انحياز حقيقي مع n صغيرة.',
      '<b>Takeaway:</b> chi-square compares observed with expected and is sample-size sensitive both ways: trivial bias looks significant at large n, real bias hides at small n.'));

    api.onRedraw(draw);
    draw();
  }
});
