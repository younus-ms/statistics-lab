// ==========================================================================
// المحطة 08 — المتوسط الهندسي ضد الحسابي
// الفكرة: متوسط العوائد السنوية الحسابي بيوعد بأكثر من اللي بيحصلك فعلاً،
// لأن الخسارة بتاكل من رأس المال اللي بتكسب عليه بعد كده.
// المحاكاة: 30 سنة عوائد، والمحطة بتحسب الثروة الحقيقية بضرب (1+r) كل سنة،
// وتقارنها بخط "لو كنت كسبت المتوسط الحسابي كل سنة".
// الأرقام: المتوسط الهندسي ≈ الحسابي − σ²/2 (تقريب)، والفرق بيزيد مع التقلب.
// المرجع: تقريب Jensen/التقلب في العوائد، ومثال NIST في المتوسط الهندسي.
// ==========================================================================
LAB.define({
  id: 'geo-mean', num: 8,
  category: 'descriptive',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20c3 0 4-6 7-6s3 3 5 3 4-9 6-9"/><path d="M3 20h18"/></svg>',
  title: { ar: 'متوسط العائد بيكذب: الهندسي ضد الحسابي', en: 'The average return lies: geometric vs arithmetic mean' },
  subtitle: { ar: 'النمو المركّب والتقلب', en: 'Compounding and volatility' },
  card: {
    ar: 'زوّد تقلب العوائد وشوف المتوسط الحسابي ثابت والثروة النهائية بتقل. الفرق بين الاتنين هو «تكلفة التقلب».',
    en: 'Raise return volatility and watch the arithmetic average hold while final wealth falls. The gap between them is the cost of volatility.'
  },
  fact: {
    ar: 'المتوسط الحسابي بيجمع العوائد ويقسم على عددها؛ المتوسط الهندسي بيضرب (1+r) وياخد الجذر النوني، فهو اللي بيوصف النمو الفعلي لرأس المال. لو عوائدك +50% و−50%، المتوسط الحسابي صفر، لكن الثروة بقت 0.75 من الأصل (خسارة 25%)، والمتوسط الهندسي = √(1.5×0.5) − 1 = −13.4%. التقريب المعروف: الهندسي ≈ الحسابي − σ²/2، فبتقلب 20% بيكلفك حوالي 2% سنويًا، وبتقلب 40% بيكلفك حوالي 8%.',
    en: 'The arithmetic mean adds returns and divides by the count; the geometric mean multiplies (1+r) and takes the nth root, so it describes what actually happened to your capital. With returns of +50% and −50% the arithmetic mean is zero, yet the money is 0.75 of the start (a 25% loss) and the geometric mean is √(1.5×0.5) − 1 = −13.4%. The standard approximation is geometric ≈ arithmetic − σ²/2, so 20% volatility costs about 2% a year and 40% costs about 8%.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي التقلب 0% — المتوسطين متساويين. زوّده لـ 40% وشوف الفرق بين الخطين في نهاية الثلاثين سنة.',
    en: '<b>Try this:</b> set volatility to 0% and the two means agree. Push it to 40% and watch the two lines separate over thirty years.'
  },
  schematic: false,
  source: { label: 'Geometric mean and compounding; volatility drag ≈ σ²/2', url: 'https://en.wikipedia.org/wiki/Geometric_mean' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.48 });

    var vol = 0.2, YEARS = 30, arithTarget = 0.08;
    var mArith = api.metric({ label: { ar: 'المتوسط الحسابي', en: 'Arithmetic mean' }, unit: '%' });
    var mGeo = api.metric({ label: { ar: 'المتوسط الهندسي', en: 'Geometric mean' }, unit: '%' });
    var mFinal = api.metric({ label: { ar: 'ثروة بعد 30 سنة (من 100)', en: 'Wealth after 30y (from 100)' } });
    var mDrag = api.metric({ label: { ar: 'تكلفة التقلب', en: 'Volatility drag' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'تقلب العائد السنوي σ', en: 'Yearly volatility σ' }, min: 0, max: 0.6, step: 0.02, value: vol,
      format: function (v) { return Math.round(v * 100) + '%'; }, oninput: function (v) { vol = v; draw(); }
    });

    function draw() {
      // 30 عائدًا من توزيع طبيعي متوسطه 8% وانحرافه σ، ببذرة ثابتة.
      var r = S.rng(8080), rets = [], wealth = 100, path = [100];
      for (var i = 0; i < YEARS; i++) {
        var y = arithTarget + vol * r.normal();
        y = Math.max(-0.95, y);
        rets.push(y); wealth *= (1 + y); path.push(wealth);
      }
      var arith = S.mean(rets);
      var geo = Math.pow(wealth / 100, 1 / YEARS) - 1;
      mArith.set((arith * 100).toFixed(1));
      mGeo.set((geo * 100).toFixed(1));
      mFinal.set(api.fmt(wealth, 0));
      mDrag.set((arith - geo >= 0 ? '-' : '+') + Math.abs((arith - geo) * 100).toFixed(1));
      mGeo.tone(D.C.amber); mArith.tone(D.C.teal);

      // المسار الفعلي ضد مسار "المتوسط الحسابي كل سنة"
      var smooth = [100];
      for (var j = 1; j <= YEARS; j++) smooth.push(100 * Math.pow(1 + arith, j));
      var yMax = Math.max(wealth, smooth[YEARS]) * 1.1;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: YEARS, ymin: 0, ymax: yMax, pad: { l: 50, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, yMax, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      D.gridX(p, [0, 5, 10, 15, 20, 25, 30], function (v) { return String(v); });
      var xs = []; for (var k = 0; k <= YEARS; k++) xs.push(k);
      D.line(p, xs, path, { color: D.C.teal, width: 2.4 });
      D.line(p, xs, smooth, { color: D.C.amber, width: 2, dash: [5, 4] });
      D.legend(p, [
        { label: api.t('المسار الحقيقي (بالتقلب)', 'actual path (with volatility)'), color: D.C.teal },
        { label: api.t('لو كسبت المتوسط كل سنة', 'the mean earned every year'), color: D.C.amber }
      ], { x: p.x0 + 6, y: p.y1 + 10 });
      D.note(p, p.x1, p.y0 + 16, api.t('سنة', 'year'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المتوسط الهندسي هو اللي بيوصف ثروتك فعلاً. كل ما التقلب يزيد، الفرق بينه وبين الحسابي يزيد، ومهما كان المتوسط الحسابي حلو، الخسارة بتاكل من الأصل اللي بتكسب عليه.',
      '<b>Takeaway:</b> the geometric mean is what your money actually did. The more volatility, the wider the gap, and however good the arithmetic average looks, a loss shrinks the base you compound on.'));

    api.onRedraw(draw);
    draw();
  }
});
