// ==========================================================================
// المحطة 09 — التوزيع الطبيعي وقاعدة 68-95-99.7
// الفكرة: شكل المنحنى الجرسي وقاعدة الانحرافات. المحطة بتحرّك μ وσ والقيمة x،
// وبتظلل المساحات داخل ±1σ و±2σ و±3σ، وبتدّي z والنسبة تحته.
// الأرقام المحسوبة من Φ(z): 68.27% و95.45% و99.73% (NIST/SEMATECH 1.3.6.6.1).
// ==========================================================================
LAB.define({
  id: 'normal-rule', num: 9,
  category: 'distributions',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19c5 0 4-13 9-13s4 13 9 13"/><path d="M8 19v-4M12 19V9M16 19v-4"/></svg>',
  title: { ar: 'الجرس وقاعدة 68-95-99.7', en: 'The bell and the 68-95-99.7 rule' },
  subtitle: { ar: 'التوزيع الطبيعي', en: 'The normal distribution' },
  card: {
    ar: 'حرّك المتوسط والانحراف والقيمة: المساحة تحت المنحنى هي الاحتمال، والقاعدة الثلاثية تتحقق مع أي μ وσ.',
    en: 'Move the mean, the spread and the value: area under the curve is probability, and the 68-95-99.7 rule holds for any μ and σ.'
  },
  fact: {
    ar: 'التوزيع الطبيعي كثافته (1/(σ√2π))·e^(−(x−μ)²/2σ²). داخل ±1σ نسبة 68.27% من القيم، وداخل ±2σ نسبة 95.45%، وداخل ±3σ نسبة 99.73%. يعني واحد من كل 3 قيم بعيد عن المتوسط بأكثر من انحراف، وواحد من كل 22 بأكثر من 2σ، وواحد من كل 370 بأكثر من 3σ. الحد z = 1.96 بيقطع 2.5% في كل ذيل، وهو أساس فاصل الثقة 95%. طول الرجال في مصر حوالي 170 سم بانحراف 7 سم، فطول 184 سم هو z = 2 (أعلى من 97.7%).',
    en: 'The normal density is (1/(σ√2π))·e^(−(x−μ)²/2σ²). Within ±1σ sit 68.27% of values, within ±2σ 95.45%, within ±3σ 99.73%: one value in three is more than one sd from the mean, one in 22 beyond two, one in 370 beyond three. z = 1.96 cuts 2.5% in each tail, which is the basis of the 95% interval. Egyptian adult men average about 170 cm with sd 7 cm, so 184 cm is z = 2, above 97.7%.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي σ صغير — المنحنى يبقى حاد والقيم البعيدة تبقى نادرة جدًا؛ كبّره يبقى عريض ومسطح.',
    en: '<b>Try this:</b> shrink σ and the curve sharpens, making distant values rare; widen it and the curve flattens out.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.6.6.1 — Normal distribution (68-95-99.7 rule)', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3661.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var mu = 170, sd = 7, x = 184;
    var mZ = api.metric({ label: { ar: 'z للقيمة', en: 'z of the value' } });
    var mBelow = api.metric({ label: { ar: 'تحت القيمة', en: 'Below' }, unit: '%' });
    var m1 = api.metric({ label: { ar: 'داخل ±1σ', en: 'Within ±1σ' }, unit: '%' });
    var m3 = api.metric({ label: { ar: 'داخل ±3σ', en: 'Within ±3σ' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'المتوسط μ', en: 'Mean μ' }, min: 140, max: 200, step: 1, value: mu,
      format: function (v) { return String(v) + ' cm'; }, oninput: function (v) { mu = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الانحراف σ', en: 'Standard deviation σ' }, min: 2, max: 20, step: 1, value: sd,
      format: function (v) { return String(v) + ' cm'; }, oninput: function (v) { sd = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'القيمة x', en: 'Value x' }, min: 140, max: 200, step: 1, value: x,
      format: function (v) { return String(v) + ' cm'; }, oninput: function (v) { x = v; draw(); }
    });

    function draw() {
      var z = (x - mu) / sd;
      mZ.set(z.toFixed(2));
      mBelow.set((S.normalCdf(z) * 100).toFixed(1));
      m1.set(((2 * S.normalCdf(1) - 1) * 100).toFixed(2));
      m3.set(((2 * S.normalCdf(3) - 1) * 100).toFixed(2));

      var lo = mu - 4 * sd, hi = mu + 4 * sd;
      var yMax = S.normalPdf(mu, mu, sd) * 1.12;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: yMax, pad: { l: 18, r: 18, t: 24, b: 40 } });
      D.bg(p);

      // أشرطة المناطق: ±1σ و±2σ و±3σ بتدرّج لوني.
      function band(k, color) {
        var xs = [], ys = [];
        for (var v = mu - k * sd; v <= mu + k * sd; v += (2 * k * sd) / 200) { xs.push(v); ys.push(S.normalPdf(v, mu, sd)); }
        D.area(p, xs, ys, 0, color);
      }
      band(3, 'rgba(74,168,224,0.10)');
      band(2, 'rgba(74,168,224,0.16)');
      band(1, 'rgba(55,214,194,0.22)');

      var cx = [], cy = [];
      for (var w = lo; w <= hi; w += (hi - lo) / 400) { cx.push(w); cy.push(S.normalPdf(w, mu, sd)); }
      D.line(p, cx, cy, { color: D.C.teal, width: 2.2 });

      // علامات الانحرافات
      [-3, -2, -1, 0, 1, 2, 3].forEach(function (k) {
        var sx = mu + k * sd;
        D.seg(p, p.X(sx), p.y0, p.X(sx), p.y0 - 6, { color: 'rgba(147,166,192,0.55)' });
        D.note(p, p.X(sx), p.y0 + 16, k === 0 ? 'μ' : (k > 0 ? '+' + k + 'σ' : k + 'σ'), { align: 'center', size: 9, color: 'rgba(147,166,192,0.85)' });
      });
      // النسب داخل كل نطاق
      D.note(p, p.X(mu), p.y0 - 26, '68.27%', { align: 'center', color: 'rgba(234,241,250,0.9)', size: 10 });
      D.note(p, p.X(mu + 2.5 * sd), p.y0 - 26, '95.45%', { align: 'center', color: 'rgba(120,190,230,0.95)', size: 10 });
      D.note(p, p.X(mu + 3.6 * sd), p.y0 - 26, '99.73%', { align: 'right', color: 'rgba(120,190,230,0.8)', size: 10 });

      D.vline(p, x, { color: D.C.amber, width: 2 });
      D.note(p, p.X(x), p.y1 + 12, api.t('x', 'x') + ' = ' + x, { align: 'center', color: D.C.amber, size: 11 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المساحة = احتمال. الانحراف المعياري بيحوّل أي قيمة لعدد σ، والقاعدة الثلاثية بتديك الاحتمال من غير جدول.',
      '<b>Takeaway:</b> area is probability. σ turns any value into a count of sigmas, and the three-band rule gives the probability without a table.'));

    api.onRedraw(draw);
    draw();
  }
});
