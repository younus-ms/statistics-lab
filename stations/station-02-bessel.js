// ==========================================================================
// المحطة 02 — ليه بنقسم على n−1؟
// الفكرة: لو قسمنا مجموع مربعات الانحرافات على n بدل n−1، بنقلّل التباين
// بشكل منظم (منحاز لتحت). المحاكاة تسحب 4,000 عيّنة من مجتمع انحرافه المعياري
// 10 (تباين = 100) وتقارن متوسط التقديرين بالحقيقة.
// الحساب: E[Σ(x−x̄)²] = (n−1)σ²، فالقسمة على n−1 تعطي تقديرًا غير منحاز.
// المرجع: NIST/SEMATECH 1.3.5.2 (Measures of Scale)، وBessel's correction.
// ==========================================================================
LAB.define({
  id: 'bessel', num: 2,
  category: 'descriptive',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18h16"/><path d="M8 18V8M12 18V5M16 18v-9"/><path d="M4 5h6"/></svg>',
  title: { ar: 'ليه بنقسم على n−1 مش على n؟', en: 'Why divide by n−1 instead of n?' },
  subtitle: { ar: 'تصحيح بيسل للتباين', en: 'Bessel’s correction' },
  card: {
    ar: 'القسمة على n بتقلّل التباين دايمًا. جرّب حجم عيّنة صغير وشوف متوسط التقدير بينزل تحت الحقيقة بكام %.',
    en: 'Dividing by n always shrinks the variance. Pick a small sample and watch the average estimate fall below the truth by a measurable percent.'
  },
  fact: {
    ar: 'التباين الحقيقي للمجتمع σ² = 100 (انحراف معياري 10). لو حسبنا لكل عيّنة Σ(x−x̄)² ونقسم على n، متوسط الناتج مش 100 بل 100×(n−1)/n: عند n = 2 يبقى 50 (نصف الحقيقة)، وعند n = 5 يبقى 80، وعند n = 20 يبقى 95. القسمة على n−1 بالظبط بتلغي النقصان ده، لأن مجموع المربعات المتوقع = (n−1)σ². كلما كبرت العيّنة قلّ الفرق بين التقديرين، ولذلك بنشوف فرق صغير جدًا عند n كبير.',
    en: 'The population variance is σ² = 100 (sd 10). Computing Σ(x−x̄)²/n in each sample and averaging gives 100×(n−1)/n, not 100: at n = 2 it averages 50, at n = 5 it averages 80, at n = 20 it averages 95. Dividing by n−1 cancels that deficit exactly, because the expected sum of squares is (n−1)σ². The two estimates converge as the sample grows, which is why the difference looks trivial at large n.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> ابدأ من n = 2 (انحياز −50%) وزوّد لحد 40 — شوف الانحياز بيروح فين.',
    en: '<b>Try this:</b> start at n = 2 (a −50% bias) and raise it to 40, watching the bias disappear.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.5.6 — Measures of Scale; Bessel’s correction', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var n = 5, TRUE = 100, B = 4000;

    var mV1 = api.metric({ label: { ar: 'متوسط التقدير ÷ (n−1)', en: 'Average estimate ÷ (n−1)' } });
    var mV0 = api.metric({ label: { ar: 'متوسط التقدير ÷ n', en: 'Average estimate ÷ n' } });
    var mBias = api.metric({ label: { ar: 'الانحياز في حالة ÷n', en: 'Bias of ÷n' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 2, max: 40, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    // نولّد مرة واحدة 4000 عيّنة بأكبر حجم (40) ونستخدم أول n قيمة من كل عيّنة،
    // فالمقارنة بين أحجام العيّنات تبقى على نفس البذرة وبنفس الأرقام العشوائية.
    var pool = [];
    (function () {
      var r = S.rng(4242);
      for (var b = 0; b < B; b++) {
        var row = [];
        for (var i = 0; i < 40; i++) row.push(50 + 10 * r.normal());
        pool.push(row);
      }
    })();

    function draw() {
      var s1 = 0, s0 = 0;
      for (var b = 0; b < pool.length; b++) {
        var row = pool[b].slice(0, n);
        var m = S.mean(row), ss = 0;
        for (var i = 0; i < n; i++) ss += Math.pow(row[i] - m, 2);
        s1 += ss / (n - 1);
        s0 += ss / n;
      }
      var v1 = s1 / B, v0 = s0 / B, bias = (v0 - TRUE) / TRUE * 100;
      mV1.set(v1.toFixed(1)); mV0.set(v0.toFixed(1)); mBias.set(bias.toFixed(1));
      mV1.tone(D.C.green); mV0.tone(D.C.red);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 3, ymin: 0, ymax: 1, pad: { l: 30, r: 20, t: 30, b: 44 } });
      D.bg(p);

      // ثلاثة أعمدة أفقية: الحقيقة (100)، تقدير ÷(n−1)، تقدير ÷n.
      var bars = [
        { lab: api.t('الحقيقة σ²', 'truth σ²'), v: TRUE, c: 'rgba(147,166,192,0.65)' },
        { lab: api.t('÷ (n−1)', '÷ (n−1)'), v: v1, c: 'rgba(91,217,122,0.85)' },
        { lab: api.t('÷ n', '÷ n'), v: v0, c: 'rgba(239,100,114,0.85)' }
      ];
      var top = Math.max(TRUE, v1) * 1.25;
      var yPix = [st.h * 0.28, st.h * 0.52, st.h * 0.76];
      bars.forEach(function (row, i) {
        var wpx = (row.v / top) * (st.w * 0.62);
        D.box(p, st.w * 0.30, yPix[i] - 14, Math.max(2, wpx), 28, { fill: row.c, radius: 6 });
        D.note(p, st.w * 0.30 - 8, yPix[i] + 4, row.lab, { align: 'right', color: 'rgba(200,215,235,0.95)', size: 11 });
        D.note(p, st.w * 0.30 + Math.max(2, wpx) + 8, yPix[i] + 4, row.v.toFixed(1), { color: '#eaf1fa', size: 12 });
      });
      // خط الحقيقة الرأسي للمقارنة
      var xT = st.w * 0.30 + (TRUE / top) * (st.w * 0.62);
      D.seg(p, xT, st.h * 0.14, xT, st.h * 0.86, { color: 'rgba(147,166,192,0.55)', dash: [4, 4] });
      D.note(p, xT + 4, st.h * 0.13, api.t('σ² = 100', 'σ² = 100'), { size: 10, color: 'rgba(147,166,192,0.9)' });
      D.note(p, st.w * 0.30, st.h - 12, api.t('متوسط التقدير على 4,000 عيّنة من مجتمع انحرافه 10', 'average over 4,000 samples from a population with sd 10'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> القسمة على n بتحسب تباين العيّنة حول متوسطها هي، فبتنسى إن المتوسط نفسه اتقدّر من نفس البيانات — والقسمة على n−1 هي اللي بتعوّض الفرق.',
      '<b>Takeaway:</b> dividing by n measures spread around the sample’s own mean and forgets that the mean was estimated from the same data; n−1 pays that back.'));

    api.anim(function () { });
    api.onRedraw(draw);
    draw();
  }
});
