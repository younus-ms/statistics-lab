// ==========================================================================
// المحطة 11 — توزيع بواسون
// الفكرة: عدّ الأحداث النادرة في فترة (مكالمات في ساعة، عيوب في لوح، حوادث).
// خاصية بواسون: المتوسط = التباين = λ. المحطة بتحرّك λ وk وبتقارن
// التوزيع بالتقريب الطبيعي.
// الأرقام: P(X=k) = e^(−λ)λ^k/k!، وعند λ=3: P(0) = 0.0498، P(3) = 0.224.
// المرجع: NIST/SEMATECH 1.3.6.6.4 — Poisson distribution.
// ==========================================================================
LAB.define({
  id: 'poisson', num: 11,
  category: 'distributions',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="16" r="1.4"/><circle cx="11" cy="9" r="1.4"/><circle cx="17" cy="14" r="1.4"/><circle cx="19" cy="6" r="1.4"/><circle cx="9" cy="19" r="1.4"/></svg>',
  title: { ar: 'بواسون: عدّ الأحداث النادرة', en: 'Poisson: counting rare events' },
  subtitle: { ar: 'توزيعات العدّ', en: 'Count distributions' },
  card: {
    ar: 'حرّك المعدل λ: الشكل بيتزح وبيتّسع، والمتوسط بيفضل مساوي للتباين — دي بصمة بواسون.',
    en: 'Move the rate λ: the shape shifts and widens, and the mean stays equal to the variance — the Poisson signature.'
  },
  fact: {
    ar: 'بواسون بيحسب احتمال k حدث في فترة ثابتة، لما الأحداث مستقلة ومعدلها ثابت: P(X=k) = e^(−λ)·λ^k/k!. المتوسط والتباين الاتنين = λ، فالانحراف المعياري = √λ. عند λ=3: P(0)=0.0498 (حوالي 5% إن مفيش ولا حدث)، وP(3)=0.224، و95% من الفترات هتقع بين 0 و7 أحداث تقريبًا. لما λ تكبر (فوق 10) التوزيع بيقرب من الطبيعي بمتوسط λ وانحراف √λ.',
    en: 'Poisson gives the probability of k events in a fixed interval when events are independent and arrive at a constant rate: P(X=k) = e^(−λ)·λ^k/k!. Mean and variance both equal λ, so the standard deviation is √λ. At λ=3: P(0)=0.0498 (about 5% chance of nothing happening), P(3)=0.224, and 95% of intervals hold roughly 0 to 7 events. Once λ passes about 10 the shape is close to normal with mean λ and sd √λ.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي λ = 1 وشوف P(0) = 0.368 — نفس رقم الدالة الأسية عند متوسط 1. بعدين كبّر λ لـ 12 وشوف الشكل بقى جرسي.',
    en: '<b>Try this:</b> set λ = 1 and read P(0) = 0.368, the same figure the exponential gives at mean 1. Then raise λ to 12 and watch the bars turn bell-shaped.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.6.6.19 — Poisson distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var lam = 3, k = 3;
    var mMean = api.metric({ label: { ar: 'المتوسط λ', en: 'Mean λ' } });
    var mVar = api.metric({ label: { ar: 'التباين λ', en: 'Variance λ' } });
    var mPk = api.metric({ label: { ar: 'P(X = k)', en: 'P(X = k)' } });
    var mZero = api.metric({ label: { ar: 'P(X = 0)', en: 'P(X = 0)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'المعدل λ (حدث/فترة)', en: 'Rate λ (events/period)' }, min: 0.2, max: 15, step: 0.2, value: lam,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { lam = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد الأحداث k', en: 'Events k' }, min: 0, max: 30, step: 1, value: k,
      format: function (v) { return String(v); }, oninput: function (v) { k = v; draw(); }
    });

    function draw() {
      mMean.set(lam.toFixed(1)); mVar.set(lam.toFixed(1));
      mPk.set(S.poissonPmf(k, lam).toFixed(4));
      mZero.set(S.poissonPmf(0, lam).toFixed(4));

      var top = Math.max(12, Math.ceil(lam + 4 * Math.sqrt(lam)));
      var ks = [], ps = [];
      for (var i = 0; i <= top; i++) { ks.push(i); ps.push(S.poissonPmf(i, lam)); }
      var yMax = Math.max.apply(null, ps) * 1.25;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: -0.5, xmax: top + 0.5, ymin: 0, ymax: yMax, pad: { l: 46, r: 16, t: 20, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, yMax, 4), function (v) { return v.toFixed(2); });
      D.axes(p);
      var wpx = Math.max(2, (p.x1 - p.x0) / (top + 1) - 1.5);
      D.bars(p, ks, ps, { wPx: wpx, color: function (i2) { return i2 === k ? 'rgba(247,178,63,0.92)' : 'rgba(154,140,248,0.6)'; } });
      // خط المتوسط: في بواسون هو نفسه λ، فبيقع دايماً عند مركز "الثقل".
      D.vline(p, lam, { color: D.C.teal, label: api.t('المتوسط = λ', 'mean = λ') });
      D.gridX(p, D.niceTicks(0, top, Math.min(8, top + 1)), function (v) { return String(Math.round(v)); });
      D.note(p, p.x0, p.y1 + 4, api.t('عدد الأحداث في الفترة', 'events in the interval'), { size: 10 });
      D.note(p, p.x1, p.y1 + 4, api.t('الانحراف √λ = ', 'sd √λ = ') + Math.sqrt(lam).toFixed(2), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> في بواسون رقم واحد بيوصف التوزيع كله: λ. المتوسط = التباين = λ، فأي انحراف عن ده معناه إن الأحداث مش مستقلة أو المعدل بيتغيّر.',
      '<b>Takeaway:</b> one number describes the whole Poisson: λ. Mean equals variance, so any departure means the events are not independent or the rate is drifting.'));

    api.onRedraw(draw);
    draw();
  }
});
