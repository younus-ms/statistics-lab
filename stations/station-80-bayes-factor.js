// ==========================================================================
// المحطة 80 — معامل بايز: نسبة الدليل بين فرضيتين
// الفكرة: معامل بايز بيقارن احتمال البيانات تحت فرضيتين مباشرة، بدون
// «رفض/قبول»، وبيقدر يشهد لصالح الفرض الصفري.
// الأرقام: BF₁₀ = [B(a+k، b+n−k)/B(a، b)] ÷ 0.5^n مع مسبق Beta(2,2) ضد 0.5.
// المرجع: Bayes factor؛ مقياس Jeffreys للتفسير.
// ==========================================================================
LAB.define({
  id: 'bayes-factor', num: 80,
  category: 'bayes',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 4v16"/><path d="M4 12h5M15 12h5"/><circle cx="12" cy="12" r="2.2"/></svg>',
  title: { ar: 'الدليل ممكن يشهد للصفر', en: 'Evidence can favour the null' },
  subtitle: { ar: 'معامل بايز', en: 'The Bayes factor' },
  card: {
    ar: 'خلّي النتائج قريبة من 50%: معامل بايز بيكبر لصالح الفرض الصفري. الفرق عن القيمة الاحتمالية إنه بيقدر يقول «البيانات دي بتدعم التساوي».',
    en: 'Keep the results near 50% and the Bayes factor grows in favour of the null. Unlike a p-value, it can say the data support equality.'
  },
  fact: {
    ar: 'معامل بايز BF₁₀ = P(البيانات|H₁) ÷ P(البيانات|H₀). هنا H₀: المعدل = 0.5 بالظبط، وH₁: المعدل ~ Beta(2,2). الاحتمال الهامشي تحت H₁ = C(n,k)·B(a+k، b+n−k)/B(a,b)، وتحت H₀ = C(n,k)·0.5^n، فالحد المشترك بيتشيل. مقياس Jeffreys: 1–3 ضعيف، 3–10 معتبر، 10–30 قوي، >100 حاسم — والاتجاه العكسي (BF₀₁) بيدعم الصفر. تحذير مهم: BF بيتأثر باختيار المسبق على H₁، وبيرتبط بأساليب «التوقف» في التجارب؛ عشان كده بيتقال إنه أنسب لتجارب محددة سلفًا.',
    en: 'The Bayes factor is BF₁₀ = P(data | H₁) ÷ P(data | H₀). Here H₀ is rate = 0.5 exactly and H₁ puts a Beta(2,2) prior on the rate. The marginal likelihood under H₁ is C(n,k)·B(a+k, b+n−k)/B(a,b) and under H₀ it is C(n,k)·0.5^n, so the shared term cancels. Jeffreys grades: 1–3 weak, 3–10 moderate, 10–30 strong, above 100 decisive, with the inverse (BF₀₁) supporting the null. Caveat: the BF depends on the prior chosen for H₁ and interacts with stopping rules, which is why it is best used in pre-specified experiments.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي k = 20 من 40: BF لصالح الصفر. خلّي k = 30: BF حوالين 9 لصالح البديل.',
    en: '<b>Try this:</b> set k = 20 of 40: the factor supports the null. At k = 30 it is around 9 in favour of the alternative.'
  },
  schematic: false,
  source: { label: 'Bayes factor; Jeffreys scale', url: 'https://en.wikipedia.org/wiki/Bayes_factor' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var n = 40, k = 26, a0 = 2, b0 = 2;
    var mBF = api.metric({ label: { ar: 'BF₁₀', en: 'BF₁₀' } });
    var mL10 = api.metric({ label: { ar: 'log₁₀ BF', en: 'log₁₀ BF' } });
    var mVerdict = api.metric({ label: { ar: 'التفسير', en: 'reading' } });
    var mRate = api.metric({ label: { ar: 'نسبة البيانات', en: 'data rate' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد المشاهدات n', en: 'Observations n' }, min: 10, max: 200, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; if (k > n) k = n; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد النجاح k', en: 'Successes k' }, min: 0, max: 200, step: 1, value: k,
      format: function (v) { return String(v); }, oninput: function (v) { k = Math.min(v, n); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'قوة مسبق H₁', en: 'H₁ prior strength' }, min: 0.5, max: 10, step: 0.5, value: a0,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { a0 = v; b0 = v; draw(); }
    });

    function lbeta(a, b) { return S.lgamma(a) + S.lgamma(b) - S.lgamma(a + b); }

    function draw() {
      var a = a0 + k, b = b0 + (n - k);
      var logBF = (lbeta(a, b) - lbeta(a0, b0)) + n * Math.LN2;
      var bf = Math.exp(logBF);
      var l10 = logBF / Math.LN10;
      var verdict, vc;
      if (l10 > 2) { verdict = api.t('حاسم لصالح البديل', 'decisive for H1'); vc = D.C.green; }
      else if (l10 > 1) { verdict = api.t('قوي للبديل', 'strong for H1'); vc = D.C.teal; }
      else if (l10 > 0.5) { verdict = api.t('معتبر للبديل', 'moderate for H1'); vc = D.C.blue; }
      else if (l10 > -0.5) { verdict = api.t('لا دليل', 'no evidence'); vc = D.C.grey; }
      else if (l10 > -1) { verdict = api.t('معتبر للصفر', 'moderate for H0'); vc = D.C.amber; }
      else if (l10 > -2) { verdict = api.t('قوي للصفر', 'strong for H0'); vc = D.C.amber; }
      else { verdict = api.t('حاسم للصفر', 'decisive for H0'); vc = D.C.red; }
      mBF.set(bf >= 1000 ? bf.toExponential(1) : bf.toFixed(2));
      mL10.set(l10.toFixed(2));
      mVerdict.set(verdict);
      mRate.set((k / n * 100).toFixed(1) + '%');

      // سلّم الدليل من −3 لـ +3 في log10
      var x0 = 60, x1 = st.w - 60, yMid = st.h / 2;
      var zones = [
        { a: -3, b: -2, c: 'rgba(239,100,114,0.35)', l: api.t('صفر حاسم', 'H0 decisive') },
        { a: -2, b: -1, c: 'rgba(247,178,63,0.28)', l: api.t('صفر قوي', 'H0 strong') },
        { a: -1, b: -0.5, c: 'rgba(247,178,63,0.16)', l: api.t('صفر معتبر', 'H0 moderate') },
        { a: -0.5, b: 0.5, c: 'rgba(147,166,192,0.16)', l: api.t('لا دليل', 'no evidence') },
        { a: 0.5, b: 1, c: 'rgba(74,168,224,0.20)', l: api.t('بديل معتبر', 'H1 moderate') },
        { a: 1, b: 2, c: 'rgba(55,214,194,0.25)', l: api.t('بديل قوي', 'H1 strong') },
        { a: 2, b: 3, c: 'rgba(91,217,122,0.30)', l: api.t('بديل حاسم', 'H1 decisive') }
      ];
      var pg = { ctx: st.ctx };
      function px(v) { return x0 + (v + 3) / 6 * (x1 - x0); }
      zones.forEach(function (z) {
        D.box(pg, px(z.a), yMid - 34, px(z.b) - px(z.a), 68, { fill: z.c });
        D.note(pg, (px(z.a) + px(z.b)) / 2, yMid + 56, z.l, { size: 9, align: 'center' });
      });
      D.note(pg, (x0 + x1) / 2, yMid - 56, api.t('الدليل بيزيد ناحية اليمين ←', 'evidence grows to the right →'), { size: 10, align: 'center' });
      D.seg(pg, x0, yMid + 40, x1, yMid + 40, { color: D.C.line });
      [-3, -2, -1, 0, 1, 2, 3].forEach(function (v) {
        D.seg(pg, px(v), yMid + 40, px(v), yMid + 45, { color: D.C.line });
        D.note(pg, px(v), yMid + 76, String(v), { size: 9, align: 'center' });
      });
      var cx = px(Math.max(-3, Math.min(3, l10)));
      D.seg(pg, cx, yMid - 44, cx, yMid + 40, { color: vc, width: 3 });
      D.note(pg, cx, yMid - 52, 'BF₁₀ = ' + (bf >= 1000 ? bf.toExponential(1) : bf.toFixed(2)), { size: 10, align: 'center', color: vc });
      if (l10 < -3 || l10 > 3) D.note(pg, l10 > 3 ? x1 : x0, yMid - 52, api.t('خارج السلّم', 'off the scale'), { size: 9, align: l10 > 3 ? 'right' : 'left', color: vc });
      D.note(pg, x0, st.h - 10, api.t('log₁₀ معامل بايز', 'log₁₀ Bayes factor'), { size: 9 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> معامل بايز بيرد على «كام البيانات دي بتدعم كل فرضية؟» — وبيقول كمان لما البيانات تدعم الصفر. اقرأه مع مسبق H₁ صريح.',
      '<b>Takeaway:</b> the Bayes factor answers "how much do these data support each hypothesis", and it can support the null. Read it with the H1 prior stated.'));

    api.onRedraw(draw);
    draw();
  }
});
