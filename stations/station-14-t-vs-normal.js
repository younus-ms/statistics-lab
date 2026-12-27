// ==========================================================================
// المحطة 14 — توزيع t ضد الطبيعي
// الفكرة: لما تقدّر الانحراف المعياري من العيّنة نفسها، عدم التأكد بيضخّم
// الذيول. توزيع t بيوصف ده، وكل ما df يكبر يقرب من الطبيعي.
// الأرقام: t(0.975, df=1) = 12.706، df=10 = 2.228، df=30 = 2.042،
// df=∞ = 1.960. الجدول: NIST/SEMATECH 1.3.6.7.2.
// ==========================================================================
LAB.define({
  id: 't-vs-normal', num: 14,
  category: 'distributions',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19c4 0 3-13 9-13s5 13 9 13"/><path d="M3 19c5 0 4-8 9-8s4 8 9 8" opacity=".55"/></svg>',
  title: { ar: 't ضد الطبيعي: ليه الذيول بتتقل؟', en: 't vs normal: why the tails get heavy' },
  subtitle: { ar: 'درجات الحرية وأثرها', en: 'Degrees of freedom' },
  card: {
    ar: 'قلّل درجات الحرية وشوف الذيول بتتقل والقيمة الحرجة بتطلع: من 1.96 للطبيعي لـ 12.7 عند df = 1.',
    en: 'Cut the degrees of freedom and watch the tails thicken and the critical value climb: 1.96 for the normal, 12.7 at df = 1.'
  },
  fact: {
    ar: 'لو عرفت σ الحقيقي، متوسط العيّنة بيتوزع طبيعي. لكن في الواقع بنقدّر σ من العيّنة نفسها، وده بيضيف عدم تأكد، فتوزيع (x̄−μ)/(s/√n) بيبقى t بدرجات حرية n−1، وذيوله أتقل من الطبيعي. عند df = 1 (عيّنة من قيمتين) القيمة الحرجة لـ 95% هي 12.706 بدل 1.96 — أكبر 6.5 مرة. عند df = 10 هي 2.228، وعند 30 هي 2.042، وعند 120 هي 1.980. عشان كده الجداول بتستخدم t للعينات الصغيرة والطبيعي للكبيرة.',
    en: 'If σ is known, the sample mean is normal. In practice σ is estimated from the same sample, which adds uncertainty, and (x̄−μ)/(s/√n) then follows a t distribution with n−1 degrees of freedom whose tails are heavier. At df = 1 (two observations) the 95% critical value is 12.706 instead of 1.96, six and a half times larger; at df = 10 it is 2.228, at 30 it is 2.042, at 120 it is 1.980. That is why tables use t for small samples and the normal for large ones.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> عند df = 1 حرّك x لحد 2.228 — الاحتمال في الذيل لسه كبير جدًا مقارنة بالطبيعي. عند df = 120 الفرق شبه معدوم.',
    en: '<b>Try this:</b> at df = 1 set x to 2.228 and the tail probability is still large next to the normal; at df = 120 the two curves are nearly one.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.6.7.2 — Critical values of the Student’s t distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3672.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var df = 5, x = 2;
    var mCrit = api.metric({ label: { ar: 't الحرجة (95%)', en: 't critical (95%)' } });
    var mTailT = api.metric({ label: { ar: 'ذيل t عند x', en: 't tail at x' }, unit: '%' });
    var mTailN = api.metric({ label: { ar: 'ذيل الطبيعي عند x', en: 'normal tail at x' }, unit: '%' });
    var mRatio = api.metric({ label: { ar: 'نسبة الذيول', en: 'Tail ratio' }, unit: '×' });

    api.ui.slider(api.panel, {
      label: { ar: 'درجات الحرية df', en: 'Degrees of freedom df' }, min: 1, max: 120, step: 1, value: df,
      format: function (v) { return String(v); }, oninput: function (v) { df = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'القيمة x', en: 'Value x' }, min: 0, max: 5, step: 0.1, value: x,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { x = v; draw(); }
    });

    function draw() {
      var crit = S.tInv(0.975, df);
      var tailT = 2 * (1 - S.tCdf(x, df));
      var tailN = 2 * (1 - S.normalCdf(x));
      mCrit.set(crit.toFixed(3));
      mTailT.set((tailT * 100).toFixed(2));
      mTailN.set((tailN * 100).toFixed(2));
      mRatio.set(tailN > 1e-9 ? (tailT / tailN).toFixed(1) : '—');

      var hi = 5;
      var yMax = Math.max(S.tPdf(0, df), S.normalPdf(0)) * 1.12;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: -hi, xmax: hi, ymin: 0, ymax: yMax, pad: { l: 18, r: 18, t: 22, b: 38 } });
      D.bg(p);

      // ذيلا t خارج ±x
      var xs = [], ys = [];
      for (var v = x; v <= hi; v += hi / 200) { xs.push(v); ys.push(S.tPdf(v, df)); }
      D.area(p, xs, ys, 0, 'rgba(247,178,63,0.30)');
      var xs2 = [], ys2 = [];
      for (var w = -hi; w <= -x; w += hi / 200) { xs2.push(w); ys2.push(S.tPdf(w, df)); }
      D.area(p, xs2, ys2, 0, 'rgba(247,178,63,0.30)');

      var cx = [], cy = [], nx = [], ny = [];
      for (var u = -hi; u <= hi; u += hi / 300) { cx.push(u); cy.push(S.tPdf(u, df)); nx.push(u); ny.push(S.normalPdf(u)); }
      D.line(p, nx, ny, { color: 'rgba(147,166,192,0.85)', width: 1.8, dash: [5, 4] });
      D.line(p, cx, cy, { color: D.C.teal, width: 2.4 });

      D.vline(p, crit, { color: D.C.amber, label: 't crit ' + crit.toFixed(2) });
      D.vline(p, 1.96, { color: 'rgba(147,166,192,0.7)', label: '1.96' });
      D.vline(p, x, { color: D.C.red, width: 1.2 });
      D.legend(p, [
        { label: api.t('t بدرجات حرية df', 't with df'), color: D.C.teal },
        { label: api.t('الطبيعي القياسي', 'standard normal'), color: 'rgba(147,166,192,0.9)' }
      ], { x: p.x0 + 6, y: p.y1 + 10 });
      D.gridX(p, [-4, -3, -2, -1, 0, 1, 2, 3, 4], function (v) { return String(v); });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> العيّنة الصغيرة ما بتعرفش σ، وعدم المعرفة ده بيتحوّل لذيول أتقل وقيم حرجة أكبر. df هو مقياس «قد إيه عارف».',
      '<b>Takeaway:</b> a small sample does not know σ, and that ignorance shows up as heavier tails and larger critical values. df measures how much you actually know.'));

    api.onRedraw(draw);
    draw();
  }
});
