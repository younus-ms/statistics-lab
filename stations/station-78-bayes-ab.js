// ==========================================================================
// المحطة 78 — اختبار A/B بايزي: احتمال إن B أحسن
// الفكرة: بدل «قيمة احتمالية»، البايزي بيرد بسؤال القرار: احتمال إن معدل B
// أعلى من A كام؟ ومتوسط الرفع كام؟
// الأرقام: بعدي Beta(1+k، 1+n−k) لكل نسخة؛ P(B>A) بالتكامل العددي.
// المرجع: Bayesian A/B testing؛ Beta-binomial.
// ==========================================================================
LAB.define({
  id: 'bayes-ab', num: 78,
  category: 'bayes',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 19V11M12 19V6M19 19V14"/></svg>',
  title: { ar: 'احتمال إن B أحسن من A', en: 'The probability that B beats A' },
  subtitle: { ar: 'اختبار A/B بايزي', en: 'Bayesian A/B test' },
  card: {
    ar: 'قوّي الفرق بين النسختين: احتمال إن B أحسن بيقرب من 1، وقرارك بيبقى أسهل — والرقم اللي بتقرره احتمال مش قيمة احتمالية.',
    en: 'Widen the gap between the variants and the probability B wins approaches 1, so the decision gets easier. The number you decide on is a probability, not a p-value.'
  },
  fact: {
    ar: 'كل نسخة بعديها Beta(1+k، 1+n−k) بمسبق منتظم. احتمال إن B أحسن = ∫ P(B=x)·P(A<x) dx، وبيتحسب عدديًا. ومتوسط الرفع = E[B]/E[A] − 1. ميزة العرض ده إنه بيطابق سؤال القرار مباشرة، وبيسمح بالتحديث المستمر بدون مشكلة الاختبارات المتعددة (لكن لو وقفت في اللحظة اللي تعجبك، لازم تعرف إن القرار ده اختياري). وعيبه إنه محتاج مسبق (حتى لو منتظم) وإنه مش مألوف في الأدبيات التنظيمية؛ عشان كده التقارير بتعرض الاتنين.',
    en: 'Each variant has posterior Beta(1+k, 1+n−k) under a flat prior. The probability B is better is ∫ P(B=x)·P(A<x) dx, computed numerically, and the expected lift is E[B]/E[A] − 1. Presenting it this way matches the decision question directly and allows continuous updating without a multiple-testing penalty (though peeking and stopping on a favourable moment still makes the decision optional). The costs: it needs a prior, even a flat one, and it is unfamiliar in regulatory settings, which is why reports often show both.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي kA = kB بنفس n: الاحتمال هيقرب من 50% — وده بيعني «لسه مش عارف»، مش «مفيش فرق».',
    en: '<b>Try this:</b> set kA = kB at the same n: the probability sits near 50%, which means "not yet known", not "no difference".'
  },
  schematic: false,
  source: { label: 'Bayesian A/B testing with Beta posteriors', url: 'https://en.wikipedia.org/wiki/A/B_testing' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var n = 400, kA = 44, kB = 58;
    var mP = api.metric({ label: { ar: 'P(B > A)', en: 'P(B > A)' } });
    var mLA = api.metric({ label: { ar: 'معدل A', en: 'rate A' } });
    var mLB = api.metric({ label: { ar: 'معدل B', en: 'rate B' } });
    var mLift = api.metric({ label: { ar: 'الرفع المتوقع', en: 'expected lift' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد الزوار لكل نسخة', en: 'Visitors per variant' }, min: 50, max: 3000, step: 50, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'تحويلات A', en: 'Conversions A' }, min: 0, max: 300, step: 1, value: kA,
      format: function (v) { return String(v); }, oninput: function (v) { kA = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'تحويلات B', en: 'Conversions B' }, min: 0, max: 300, step: 1, value: kB,
      format: function (v) { return String(v); }, oninput: function (v) { kB = v; draw(); }
    });

    function draw() {
      var aA = 1 + kA, bA = 1 + (n - kA), aB = 1 + kB, bB = 1 + (n - kB);
      // P(B > A) بالتكامل العددي على شبكة
      var G = 240, dx = 1 / G, pWin = 0;
      for (var i = 1; i <= G; i++) {
        var x = i * dx;
        pWin += S.betaPdf(x, aB, bB) * S.betaCdf(x, aA, bA) * dx;
      }
      var rateA = kA / n, rateB = kB / n;
      mP.set((pWin * 100).toFixed(1) + '%');
      mLA.set((rateA * 100).toFixed(2) + '%');
      mLB.set((rateB * 100).toFixed(2) + '%');
      mLift.set(rateA > 0 ? ((rateB / rateA - 1) * 100).toFixed(1) + '%' : '—');

      var xs = [], yA = [], yB = [], peak = 0, k;
      var hiX = Math.min(1, Math.max(rateA, rateB) * 3 + 0.02);
      for (k = 0; k <= 240; k++) {
        var x2 = hiX * k / 240;
        xs.push(x2);
        var vA = S.betaPdf(x2, aA, bA), vB = S.betaPdf(x2, aB, bB);
        yA.push(vA); yB.push(vB);
        if (vA > peak) peak = vA; if (vB > peak) peak = vB;
      }
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: hiX, ymin: 0, ymax: peak * 1.3, pad: { l: 44, r: 20, t: 26, b: 42 } });
      D.bg(p);
      D.gridX(p, D.niceTicks(0, hiX, 4), function (v) { return (v * 100).toFixed(1) + '%'; });
      D.axes(p);
      D.area(p, xs, yA, 0, 'rgba(147,166,192,0.18)');
      D.line(p, xs, yA, { color: D.C.grey, width: 2.2 });
      D.line(p, xs, yB, { color: D.C.teal, width: 2.6 });
      D.vline(p, rateA, { color: D.C.grey });
      D.vline(p, rateB, { color: D.C.teal });
      D.legend(p, [
        { label: api.t('A (رمادي)', 'A (grey)'), color: D.C.grey },
        { label: api.t('B (فيروزي)', 'B (teal)'), color: D.C.teal }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      // شريط الاحتمال
      var bw = st.w - 120, bx = 60, by = st.h - 34;
      D.box(p, bx, by, bw, 14, { fill: 'rgba(20,32,50,0.9)', stroke: 'rgba(120,160,200,0.25)' });
      D.box(p, bx, by, bw * pWin, 14, { fill: 'rgba(55,214,194,0.75)' });
      D.note(p, bx, by - 6, api.t('P(B > A) = ' + (pWin * 100).toFixed(1) + '%', 'P(B > A) = ' + (pWin * 100).toFixed(1) + '%'), { size: 10, color: D.C.teal });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('الرفع ' + (rateA > 0 ? ((rateB / rateA - 1) * 100).toFixed(1) : '—') + '%', 'lift ' + (rateA > 0 ? ((rateB / rateA - 1) * 100).toFixed(1) : '—') + '%'), { size: 9, align: 'right', color: D.C.amber });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> القرار في A/B مش «معنوي ولا لأ»، هو «احتمال إن B أحسن كام، والرفع يستاهل المخاطرة؟» — والبايزي بيرد على السؤال ده مباشرة.',
      '<b>Takeaway:</b> the A/B decision is not "significant or not" but "what is the chance B is better, and is the lift worth it" — and the Bayesian answer speaks to exactly that.'));

    api.onRedraw(draw);
    draw();
  }
});
