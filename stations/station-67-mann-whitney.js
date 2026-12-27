// ==========================================================================
// المحطة 67 — مان-ويتني: المقارنة بالرتب
// الفكرة: لو البيانات مش طبيعية أو فيها شواذ، مقارنة الرتب أأمن من مقارنة
// المتوسطات. الاختبار بيسأل: احتمال إن قيمة من A تسبق قيمة من B = ½؟
// الأرقام: U = R₁ − n₁(n₁+1)/2، وتقريب طبيعي مع تصحيح التعادلات.
// المرجع: Mann–Whitney U؛ تفسير AUC.
// ==========================================================================
LAB.define({
  id: 'mann-whitney', num: 67,
  category: 'nonparam',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h9M4 12h13M4 17h6"/><path d="M17 5v14" opacity=".5"/></svg>',
  title: { ar: 'الرتب بدل الأرقام', en: 'Ranks instead of values' },
  subtitle: { ar: 'مان-ويتني U', en: 'Mann–Whitney U' },
  card: {
    ar: 'زوّد الشذوذ: اختبار t بيتلخبط، ومان-ويتني بيفضل ثابت. الرتب مش بتتأثر بحجم القيمة البعيدة، بس بترتيبها.',
    en: 'Add an outlier and the t-test wobbles while Mann–Whitney holds. Ranks ignore how far the extreme value is, only where it sorts.'
  },
  fact: {
    ar: 'مان-ويتني بيرتب كل القيم مع بعض (مع متوسط الرتبة للتعادلات) ويحسب U = R₁ − n₁(n₁+1)/2. القيمة الاحتمالية بتيجي من تقريب طبيعي (أو جدول دقيق للعينات الصغيرة). الاختبار بيفترض استقلال المشاهدات وتوزيعين بنفس الشكل تقريبًا مختلفين في الإزاحة. وU/n₁n₂ بيساوي بالظبط احتمال إن قيمة عشوائية من A أكبر من قيمة من B — وده نفس معنى AUC. يعني الاختبار بيقول «مين بيسبق مين» مش «الفرق في المتوسط كام».',
    en: 'Mann–Whitney ranks all values together (averaging tied ranks) and computes U = R₁ − n₁(n₁+1)/2. The p-value comes from a normal approximation, or an exact table for small samples. It assumes independent observations and two distributions of roughly the same shape differing in location. U/(n₁n₂) is exactly the probability that a random value from A exceeds one from B — the same quantity as AUC. So the test answers "who tends to come out ahead", not "how big is the mean difference".'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الشذوذ كبير جدًا: p لاختبار t بيطلع غلط في الاتجاهين، وp لمان-ويتني بيتغيّر بالكاد.',
    en: '<b>Try this:</b> push the outlier far out: the t-test p swings either way while the Mann–Whitney p barely moves.'
  },
  schematic: false,
  source: { label: 'Mann–Whitney U test', url: 'https://en.wikipedia.org/wiki/Mann%E2%80%93Whitney_U_test' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var gap = 3, skew = 1, outlier = 0, n = 15;
    var mT = api.metric({ label: { ar: 'p (اختبار t)', en: 'p (t-test)' } });
    var mU = api.metric({ label: { ar: 'p (مان-ويتني)', en: 'p (Mann–Whitney)' } });
    var mA = api.metric({ label: { ar: 'U/(n₁n₂) = AUC', en: 'U/(n₁n₂) = AUC' } });
    var mMed = api.metric({ label: { ar: 'الوسيطان', en: 'medians' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الفرق الحقيقي', en: 'True gap' }, min: 0, max: 8, step: 0.5, value: gap,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { gap = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التواء التوزيع', en: 'Skew' }, min: 0, max: 3, step: 0.25, value: skew,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { skew = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'شذوذ في المجموعة B', en: 'Outlier in group B' }, min: 0, max: 80, step: 5, value: outlier,
      format: function (v) { return String(v); }, oninput: function (v) { outlier = v; draw(); }
    });

    function draw() {
      var r = S.rng(6700), A = [], B = [];
      for (var i = 0; i < n; i++) {
        A.push(50 + 6 * r.normal() + skew * 6 * r.exp(1));
        B.push(50 + gap + 6 * r.normal() + skew * 6 * r.exp(1));
      }
      if (outlier > 0) B[n - 1] = B[n - 1] + outlier;
      var tt = S.tTest2(A, B), mw = S.mannWhitney(A, B);
      var auc = mw.U / (n * n);
      mT.set(tt.p < 0.001 ? '<0.001' : tt.p.toFixed(3));
      mU.set(mw.p < 0.001 ? '<0.001' : mw.p.toFixed(3));
      mA.set(auc.toFixed(3));
      mMed.set(S.median(A).toFixed(1) + ' / ' + S.median(B).toFixed(1));

      var all = A.concat(B);
      var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
      var pad2 = (hi - lo) * 0.08 + 1; lo -= pad2; hi += pad2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0.3, xmax: 2.7, ymin: lo, ymax: hi, pad: { l: 48, r: 18, t: 24, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      var cols = [D.C.teal, D.C.amber];
      [A, B].forEach(function (arr, gi) {
        for (var j = 0; j < arr.length; j++) {
          var jx = gi + 1 + (r() - 0.5) * 0.4;
          st.ctx.beginPath(); st.ctx.arc(p.X(jx), p.Y(arr[j]), 2.6, 0, Math.PI * 2);
          st.ctx.fillStyle = cols[gi]; st.ctx.globalAlpha = 0.6; st.ctx.fill(); st.ctx.globalAlpha = 1;
        }
        var m = S.median(arr);
        D.seg(p, p.X(gi + 0.6), p.Y(m), p.X(gi + 1.4), p.Y(m), { color: cols[gi], width: 2.6 });
        D.note(p, p.X(gi + 1), p.y0 + 15, gi === 0 ? 'A' : 'B', { size: 11, align: 'center' });
        D.note(p, p.X(gi + 1), p.y1 + 12, api.t('وسيط ' + m.toFixed(1), 'median ' + m.toFixed(1)), { size: 9, align: 'center', color: cols[gi] });
      });
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('الخط = الوسيط', 'bar = median'), { size: 9 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('t: ' + (tt.p < 0.001 ? '<0.001' : tt.p.toFixed(3)) + '   ·   MW: ' + (mw.p < 0.001 ? '<0.001' : mw.p.toFixed(3)),
        't: ' + (tt.p < 0.001 ? '<0.001' : tt.p.toFixed(3)) + '   ·   MW: ' + (mw.p < 0.001 ? '<0.001' : mw.p.toFixed(3))), { size: 9, align: 'right', color: D.C.red });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> لو الشكل مش طبيعي أو فيه شذوذ، اسأل «مين بيسبق مين» بالرتب. مان-ويتني بيرد على السؤال ده، وt بيرد على سؤال في المتوسط.',
      '<b>Takeaway:</b> with a skewed shape or an outlier, ask who tends to come out ahead. Mann–Whitney answers that; the t-test answers a question about means.'));

    api.onRedraw(draw);
    draw();
  }
});
