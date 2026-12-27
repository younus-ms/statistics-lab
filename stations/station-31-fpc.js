// ==========================================================================
// المحطة 31 — تصحيح المجتمع المحدود
// الفكرة: لو المجتمع صغير وسحبت بدون إرجاع، الخطأ المعياري بيصغر بمعامل
// √((N−n)/(N−1)) — «تصحيح المجتمع المحدود» (FPC).
// الأرقام: N=100 وn=50 ← المعامل 0.711 (الخطأ يقل 29%).
// ولو n = N (مسح شامل) الخطأ = صفر، لأنك عرفت كل المجتمع.
// المرجع: sampling without replacement وfinite population correction.
// ==========================================================================
LAB.define({
  id: 'fpc', num: 31,
  category: 'sampling',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg>',
  title: { ar: 'لما المجتمع نفسه صغير', en: 'When the population itself is small' },
  subtitle: { ar: 'تصحيح المجتمع المحدود', en: 'The finite population correction' },
  card: {
    ar: 'كل ما العيّنة تقرب من حجم المجتمع، الخطأ المعياري بيقل. لو سحبت الكل، الخطأ صفر.',
    en: 'The closer the sample gets to the whole population, the smaller the standard error. Sample everything and the error is zero.'
  },
  fact: {
    ar: 'السحب بدون إرجاع من مجتمع حجمه N بيعطي خطأً معياريًا = (σ/√n)·√((N−n)/(N−1)). المعامل √((N−n)/(N−1)) هو تصحيح المجتمع المحدود: بيساوي 1 تقريبًا لما n صغيرة بالنسبة لـ N (يعني بنتجاهله في المجتمعات الكبيرة)، وبيوصل صفر لما n = N. مثال: N=100 وn=50 ← √(50/99) = 0.711، فالخطأ أقل 29% من صيغة السحب بالإرجاع. وده مهم في المسوح المؤسسية (موظفين شركة، طلاب فصل) وأقل أهمية في استطلاعات الرأي العامة، لأن N هناك بالملايين.',
    en: 'Sampling without replacement from a population of size N gives a standard error of (σ/√n)·√((N−n)/(N−1)). The factor √((N−n)/(N−1)) is the finite population correction: about 1 when n is small next to N (so it is ignored for large populations) and exactly 0 when n = N. For N=100 and n=50 it is √(50/99) = 0.711, so the error is 29% below the with-replacement formula. It matters in organisational surveys (a company’s staff, a school’s students) and hardly at all in national polls, where N is in the millions.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي n = 100 من N = 100: الخطأ صفر والهامش صفر — مسح شامل مش عيّنة.',
    en: '<b>Try this:</b> set n = 100 out of N = 100 and the error collapses to zero: a census, not a sample.'
  },
  schematic: false,
  source: { label: 'Finite population correction for sampling without replacement', url: 'https://en.wikipedia.org/wiki/Finite_population_correction' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var N = 100, n = 50, sigma = 10;
    var mFactor = api.metric({ label: { ar: 'معامل التصحيح', en: 'Correction factor' } });
    var mSE = api.metric({ label: { ar: 'الخطأ المعياري المصحّح', en: 'Corrected SE' } });
    var mPlain = api.metric({ label: { ar: 'بدون تصحيح', en: 'Uncorrected SE' } });
    var mSave = api.metric({ label: { ar: 'التوفير', en: 'Reduction' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم المجتمع N', en: 'Population N' }, min: 20, max: 2000, step: 10, value: N,
      format: function (v) { return api.fmt(v); }, oninput: function (v) { N = v; if (n > N) n = N; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample n' }, min: 5, max: 2000, step: 5, value: n,
      format: function (v) { return api.fmt(Math.min(v, N)); }, oninput: function (v) { n = Math.min(v, N); draw(); }
    });

    function draw() {
      var f = Math.sqrt((N - n) / (N - 1));
      var se = sigma / Math.sqrt(n) * f;
      var plain = sigma / Math.sqrt(n);
      mFactor.set(f.toFixed(3)); mSE.set(se.toFixed(3)); mPlain.set(plain.toFixed(3));
      mSave.set(((1 - f) * 100).toFixed(1));
      mSE.tone(D.C.teal);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 24, r: 24, t: 28, b: 44 } });
      D.bg(p);
      // تمثيل المجتمع كمربع والنقطة اللي اختارتها
      var sq = Math.min(st.w, st.h) * 0.52;
      var x0 = (st.w - sq) / 2, y0 = st.h * 0.2;
      D.box(p, x0, y0, sq, sq, { fill: 'rgba(255,255,255,0.04)', stroke: 'rgba(147,166,192,0.5)' });
      var frac = n / N;
      D.box(p, x0, y0, sq * Math.min(1, frac), sq, { fill: 'rgba(55,214,194,0.35)' });
      D.note(p, x0, y0 - 8, api.t('المجتمع N = ', 'population N = ') + api.fmt(N), { size: 10 });
      D.note(p, x0 + sq * Math.min(1, frac) + 6, y0 + sq / 2, api.t('العيّنة ', 'sample ') + api.fmt(n), { size: 11, color: D.C.teal });
      D.note(p, x0, y0 + sq + 20, api.t('معامل التصحيح √((N−n)/(N−1)) = ', 'correction √((N−n)/(N−1)) = ') + f.toFixed(3), { size: 11 });
      D.note(p, x0, y0 + sq + 36, api.t('العيّنة = المجتمع ← الخطأ صفر', 'sample = population → zero error'), { size: 10, color: 'rgba(147,166,192,0.9)' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> صيغة الخطأ المعياري σ/√n تفترض مجتمعًا لا نهائيًا أو سحبًا بإرجاع. لو بتسحب نسبة كبيرة من مجتمع صغير، التصحيح بيقلل الخطأ فعلاً.',
      '<b>Takeaway:</b> σ/√n assumes an infinite population or sampling with replacement. When you sample a large fraction of a small population, the correction genuinely lowers the error.'));

    api.onRedraw(draw);
    draw();
  }
});
