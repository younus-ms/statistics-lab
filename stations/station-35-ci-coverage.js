// ==========================================================================
// المحطة 35 — هل الفاصل بيغطي فعلاً؟ (محاكاة التغطية)
// الفكرة: معنى «95%» بيتشاف عمليًا: نسحب 200 عيّنة، نحسب فاصلًا لكل واحدة،
// ونعدّ كام واحد احتوى μ الحقيقي. المفروض يكون حوالي 190.
// الأرقام: التغطية المتوقعة 95%؛ والتذبذب حولها ±1.5% تقريبًا عند 200 عيّنة.
// المرجع: خاصية التغطية لفترات الثقة.
// ==========================================================================
LAB.define({
  id: 'ci-coverage', num: 35,
  category: 'estimation',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 12h18"/><path d="M5 8v8M9 7v10M13 9v6M17 7v10M21 9v6"/></svg>',
  title: { ar: 'معنى 95%: 95 فاصل من 100 بيغطوا الحقيقة', en: 'What 95% means: 95 intervals in 100 cover the truth' },
  subtitle: { ar: 'محاكاة التغطية', en: 'Coverage simulation' },
  card: {
    ar: 'كل خط = فاصل ثقة من عيّنة مختلفة. الخطوط الحمراء هي اللي فاتت μ — والمفروض تكون 5%.',
    en: 'Each line is one interval from one sample. The red ones miss μ, and they should be about 5%.'
  },
  fact: {
    ar: 'لو حسبت فاصل 95% لمئتي عيّنة مختلفة، المتوقع إن 190 فاصل يحتوي μ الحقيقي و10 ما يحتويهوش. التغطية دي هي المعنى الحقيقي لمستوى الثقة، وهي اللي بتميّز الفاصل التكراري (frequentist) عن الاحتمال البايزي. ملاحظتان مهمتان: (1) التغطية ميزة للطريقة، مش للفاصل الواحد — الفاصل اللي عندك إما بيحتوي μ أو لأ، وما تعرفش أيهم؛ (2) لو غيّرت الطريقة أو افترضت σ غلط، التغطية الفعلية بتختلف عن الاسمية (مثلًا فاصل z بدل t لعيّنة صغيرة بيغطي أقل من 95%).',
    en: 'Compute 95% intervals for two hundred different samples and about 190 will contain the true μ, with 10 missing it. That coverage is the real meaning of the confidence level and the difference between a frequentist interval and a Bayesian probability statement. Two cautions: (1) coverage is a property of the method, not of one interval — yours either contains μ or it does not, and you cannot tell which; (2) change the method or assume the wrong σ and the actual coverage departs from the label, as when a z interval is used instead of t for a small sample.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> بدّل مستوى الثقة لـ 90%: التغطية بتنزل لحوالي 90% والخطوط الحمراء بتزيد لـ 10%.',
    en: '<b>Try this:</b> switch to 90% and coverage falls to about 90%, with roughly 10 red lines.'
  },
  schematic: false,
  source: { label: 'Coverage of confidence intervals (frequentist interpretation)', url: 'https://en.wikipedia.org/wiki/Coverage_probability' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var conf = 0.95, n = 25, SIGMA = 10, MU = 100, B = 200;
    var mCover = api.metric({ label: { ar: 'التغطية المرصودة', en: 'Observed coverage' }, unit: '%' });
    var mMiss = api.metric({ label: { ar: 'فواصل فاتت μ', en: 'Intervals missing μ' } });
    var mExpect = api.metric({ label: { ar: 'المتوقع', en: 'Expected' }, unit: '%' });
    var mWidth = api.metric({ label: { ar: 'عرض الفاصل', en: 'Interval width' } });

    api.ui.segmented(api.panel, {
      label: { ar: 'مستوى الثقة', en: 'Confidence level' },
      options: [
        { value: '0.8', label: { ar: '80%', en: '80%' } },
        { value: '0.9', label: { ar: '90%', en: '90%' } },
        { value: '0.95', label: { ar: '95%', en: '95%' } },
        { value: '0.99', label: { ar: '99%', en: '99%' } }
      ],
      value: '0.95', onchange: function (v) { conf = Number(v); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 4, max: 100, step: 4, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      var z = S.normalInv(1 - (1 - conf) / 2);
      var r = S.rng(3500), rows = [], cover = 0;
      for (var i = 0; i < B; i++) {
        var s = 0;
        for (var j = 0; j < n; j++) s += MU + SIGMA * r.normal();
        var xb = s / n, moe = z * SIGMA / Math.sqrt(n);
        var hit = (xb - moe) <= MU && MU <= (xb + moe);
        if (hit) cover++;
        rows.push({ lo: xb - moe, hi: xb + moe, hit: hit });
      }
      mCover.set((cover / B * 100).toFixed(1));
      mMiss.set(String(B - cover));
      mExpect.set((conf * 100).toFixed(0));
      mWidth.set((2 * z * SIGMA / Math.sqrt(n)).toFixed(2));

      var p = D.plot(st.ctx, st.w, st.h, { xmin: MU - 12, xmax: MU + 12, ymin: 0, ymax: B, pad: { l: 16, r: 16, t: 18, b: 34 } });
      D.bg(p);
      // 200 فاصل مرصوص رأسيًا، الأحمر = فات μ
      for (var k = 0; k < rows.length; k++) {
        var y = p.Y(k + 0.5);
        D.seg(p, p.X(rows[k].lo), y, p.X(rows[k].hi), y, { color: rows[k].hit ? 'rgba(55,214,194,0.55)' : 'rgba(239,100,114,0.95)', width: 2 });
      }
      D.vline(p, MU, { color: D.C.amber, label: 'μ' });
      D.gridX(p, D.niceTicks(MU - 12, MU + 12, 5), function (v) { return v.toFixed(0); });
      D.note(p, p.x0, p.y0 + 16, api.t('200 فاصل ثقة من 200 عيّنة', '200 intervals from 200 samples'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> مستوى الثقة وعد عن الطريقة مش عن الفاصل الواحد. لو الطريقة صحيحة، التغطية بتقرب من الرقم المكتوب مهما كانت العيّنة.',
      '<b>Takeaway:</b> the confidence level is a promise about the method, not about one interval. With a correct method the coverage approaches the printed number whatever the sample.'));

    api.onRedraw(draw);
    draw();
  }
});
