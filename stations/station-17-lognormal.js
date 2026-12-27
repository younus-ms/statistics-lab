// ==========================================================================
// المحطة 17 — التوزيع اللوغاريتمي الطبيعي
// الفكرة: لما اللوغاريتم يبقى طبيعي، التوزيع نفسه ملتوي بشدة: الدخل، أسعار
// العقارات، حجم المدن. المتوسط أبعد من الوسيط، والمنوال هو الأصغر.
// الأرقام: الوسيط = e^μ، المتوسط = e^(μ+σ²/2)، المنوال = e^(μ−σ²)،
// والالتواء = (e^σ²+2)·√(e^σ²−1). عند σ = 0.5: الالتواء = 1.75.
// المرجع: NIST/SEMATECH 1.3.6.6.9 — Lognormal Distribution.
// ==========================================================================
LAB.define({
  id: 'lognormal', num: 17,
  category: 'distributions',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19c2 0 2-2 4-6s3-8 7-8 4 8 7 14"/><path d="M3 19h18"/></svg>',
  title: { ar: 'اللوغاريتمي الطبيعي: ليه متوسط الدخل أعلى من وسيطه', en: 'Lognormal: why average income beats median income' },
  subtitle: { ar: 'التوزيعات الملتوية بشدة', en: 'Strongly skewed distributions' },
  card: {
    ar: 'زوّد التشتت في اللوغاريتم: المنوال يتحرك لتحت، والمتوسط لتحت أكتر، والوسيط ثابت. التلاتة ما بيتساووش أبدًا.',
    en: 'Raise the spread in log space: the mode slides down, the mean slides down further, and the median stays put. The three never coincide.'
  },
  fact: {
    ar: 'لو ln(X) توزيع طبيعي بمتوسط μ وانحراف σ، فـ X لوغاريتمي طبيعي: الوسيط e^μ، المتوسط e^(μ+σ²/2)، والمنوال e^(μ−σ²). يعني المتوسط دايمًا أكبر من الوسيط، والمنوال أصغرهم — والفرق بينهم بيكبر مع σ². الالتواء = (e^σ²+2)√(e^σ²−1): عند σ=0.5 يبقى 1.75، وعند σ=1 يبقى 6.18. ده تفسير إن متوسط الدخل في بلد أعلى من «الدخل النموذجي»: قلة الدخول العالية بتسحب المتوسط لفوق، والوسيط بيوصف الشخص في النص.',
    en: 'If ln(X) is normal with mean μ and sd σ, then X is lognormal: median e^μ, mean e^(μ+σ²/2), mode e^(μ−σ²). The mean always exceeds the median and the mode is smallest, with the gap growing in σ². Skewness is (e^σ²+2)√(e^σ²−1): 1.75 at σ=0.5 and 6.18 at σ=1. This is why a country’s average income sits above its typical income: a few large incomes pull the mean up while the median describes the person in the middle.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي σ = 0.1 (شبه متماثل) وشوف المتوسط والوسيط قريبين، بعدين σ = 1 وشوف المتوسط بقى أعلى من الوسيط بـ 65%.',
    en: '<b>Try this:</b> at σ = 0.1 the mean and median nearly meet; at σ = 1 the mean sits about 65% above the median.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.6.6.9 — Lognormal Distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3669.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var med = 6000, sig = 0.5;
    var mMed = api.metric({ label: { ar: 'الوسيط', en: 'Median' } });
    var mMean = api.metric({ label: { ar: 'المتوسط', en: 'Mean' } });
    var mMode = api.metric({ label: { ar: 'المنوال', en: 'Mode' } });
    var mSkew = api.metric({ label: { ar: 'الالتواء', en: 'Skewness' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الوسيط', en: 'Median' }, min: 2000, max: 20000, step: 500, value: med,
      format: function (v) { return api.fmt(v); }, oninput: function (v) { med = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التشتت في اللوغاريتم σ', en: 'Spread in log σ' }, min: 0.05, max: 1.2, step: 0.05, value: sig,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { sig = v; draw(); }
    });

    function draw() {
      var mu = Math.log(med);
      var mean = Math.exp(mu + sig * sig / 2);
      var mode = Math.exp(mu - sig * sig);
      mMed.set(api.fmt(med)); mMean.set(api.fmt(mean)); mMode.set(api.fmt(mode));
      mSkew.set(S.lognormalSkew(sig).toFixed(2));
      mMean.tone(D.C.amber); mMed.tone(D.C.teal);

      var hi = Math.exp(mu + 3.5 * sig);
      var yMax = S.lognormalPdf(mode, mu, sig) * 1.12;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: hi, ymin: 0, ymax: yMax, pad: { l: 18, r: 18, t: 24, b: 40 } });
      D.bg(p);
      var cx = [], cy = [];
      for (var u = Math.max(1, hi / 400); u <= hi; u += hi / 400) { cx.push(u); cy.push(S.lognormalPdf(u, mu, sig)); }
      D.line(p, cx, cy, { color: D.C.pink, width: 2.4 });

      D.vline(p, mode, { color: 'rgba(190,140,220,0.9)' });
      D.vline(p, med, { color: D.C.teal });
      D.vline(p, mean, { color: D.C.amber });
      // مفتاح لوني بدل تسميات فوق الخطوط: الثلاثة قريبين من بعضهم فالتسميات بتتراكب.
      D.legend(p, [
        { label: api.t('المنوال', 'mode'), color: 'rgba(190,140,220,0.9)' },
        { label: api.t('الوسيط', 'median'), color: D.C.teal },
        { label: api.t('المتوسط', 'mean'), color: D.C.amber }
      ], { x: p.x1 - 110, y: p.y1 + 10 });
      D.gridX(p, D.niceTicks(0, hi, 6), function (v) { return v >= 1000 ? Math.round(v / 1000) + 'k' : v.toFixed(0); });
      D.note(p, p.x0, p.y1 + 4, api.t('القيمة (جنيه)', 'value (EGP)'), { size: 10 });
      D.note(p, p.x1, p.y1 + 4, api.t('وسيط ثابت، والتشتت بيبعد المتوسط', 'median fixed, spread pushes the mean away'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> في اللوغاريتمي الطبيعي الترتيب ثابت: المنوال < الوسيط < المتوسط. أي وصف بـ«المتوسط» لدخل أو سعر بيتضخّم بالقيم العالية.',
      '<b>Takeaway:</b> in a lognormal the order is fixed: mode < median < mean. Any "average" of income or prices is inflated by the largest values.'));

    api.onRedraw(draw);
    draw();
  }
});
