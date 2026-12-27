// ==========================================================================
// المحطة 87 — خطة العينات: منحنى القبول OC
// الفكرة: لو أخذت عينة من n وقلت «اقبل لو العيوب ≤ c»، فاحتمال القبول دالة في
// نسبة العيوب الحقيقية. المنحنى ده هو الخطة نفسها.
// الأرقام: P(قبول) = P(X ≤ c) لـ Binomial(n، p).
// المرجع: acceptance sampling؛ OC curve؛ AQL وLTPD.
// ==========================================================================
LAB.define({
  id: 'acceptance', num: 87,
  category: 'qc',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6c6 0 6 12 18 12"/><path d="M3 18h18" opacity=".35"/></svg>',
  title: { ar: 'الخطة هي المنحنى، مش الرقم', en: 'The plan is the curve, not the number' },
  subtitle: { ar: 'منحنى القبول OC', en: 'The OC curve' },
  card: {
    ar: 'زوّد c: المنحنى بيتحرك لفوق، وبتقبل شحنات أسوأ. زوّد n: المنحنى بيبقى أشدّ — نفس c بيفرّق أكتر.',
    en: 'Raise c and the curve lifts, so you accept worse lots. Raise n and the curve steepens: the same c discriminates more.'
  },
  fact: {
    ar: 'خطة العينات (n، c): خد عينة بحجم n من الشحنة، اقبلها لو عدد العيوب ≤ c. احتمال القبول = Σ P(X=i) لـ i=0..c، حيث X ~ Binomial(n، p) وp نسبة العيوب الحقيقية. المنحنى بيربط ثلاث أرقام: AQL (نسبة عيوب مقبولة، باحتمال قبول عالي زي 95%)، LTPD (نسبة عيوب غير مقبولة، باحتمال قبول منخفض زي 10%)، والمخاطرة. زيادة c بترفع المنحنى كله؛ زيادة n بتخلي المنحنى أشدّ انحدارًا، يعني نفس الخطة بتفرّق بين شحنة كويسة وشحنة وحشة أكتر. مفيش خطة بتفرّق بشكل مثالي — لازم تختار المخاطرة اللي تتحملها.',
    en: 'A sampling plan (n, c) takes a sample of n from the lot and accepts it when defects ≤ c. The probability of acceptance is Σ P(X=i) for i = 0..c with X ~ Binomial(n, p), p being the true defect rate. The curve ties three numbers together: the AQL (an acceptable defect rate, accepted with high probability such as 95%), the LTPD (an unacceptable rate, accepted with low probability such as 10%) and the risks. Raising c lifts the whole curve; raising n steepens it, so the same plan separates a good lot from a bad one more sharply. No plan discriminates perfectly: you choose the risk you can carry.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> n=50 وc=2: شحنة فيها 2% بتتقبل حوالين 92%، وشحنة فيها 10% بتتقبل حوالين 12%.',
    en: '<b>Try this:</b> n=50 and c=2: a lot at 2% defects is accepted about 92% of the time, one at 10% about 12%.'
  },
  schematic: false,
  source: { label: 'Acceptance sampling; OC curve', url: 'https://en.wikipedia.org/wiki/Acceptance_sampling' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.52 });

    var n = 50, c = 2;
    var mAt2 = api.metric({ label: { ar: 'قبول عند 2% عيوب', en: 'accept at 2% defects' } });
    var mAt10 = api.metric({ label: { ar: 'قبول عند 10%', en: 'accept at 10%' } });
    var mAql = api.metric({ label: { ar: 'AQL (قبول 95%)', en: 'AQL (95% accept)' } });
    var mLtpd = api.metric({ label: { ar: 'LTPD (قبول 10%)', en: 'LTPD (10% accept)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العينة n', en: 'Sample size n' }, min: 10, max: 200, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد العيوب المسموح c', en: 'Acceptance number c' }, min: 0, max: 10, step: 1, value: c,
      format: function (v) { return String(v); }, oninput: function (v) { c = v; draw(); }
    });

    function pa(p, nn, cc) { return S.binomCdf(cc, nn, Math.min(1, Math.max(0, p))); }

    function draw() {
      var pAt2 = pa(0.02, n, c), pAt10 = pa(0.10, n, c);
      // AQL: أعلى p باحتمال قبول 95%؛ LTPD: أعلى p باحتمال قبول 10%
      function solve(target) {
        var lo = 0, hi = 0.6, m;
        for (var i = 0; i < 60; i++) { m = (lo + hi) / 2; if (pa(m, n, c) > target) lo = m; else hi = m; }
        return (lo + hi) / 2;
      }
      var aql = solve(0.95), ltpd = solve(0.10);
      mAt2.set((pAt2 * 100).toFixed(1) + '%');
      mAt10.set((pAt10 * 100).toFixed(1) + '%');
      mAql.set((aql * 100).toFixed(2) + '%');
      mLtpd.set((ltpd * 100).toFixed(2) + '%');

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 0.3, ymin: 0, ymax: 1.05, pad: { l: 46, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridX(p, [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3], function (v) { return (v * 100).toFixed(0) + '%'; });
      D.gridY(p, [0, 0.25, 0.5, 0.75, 1], function (v) { return (v * 100).toFixed(0) + '%'; });
      D.axes(p);
      var xs = [], ys = [], i, x;
      for (i = 0; i <= 150; i++) { x = 0.3 * i / 150; xs.push(x); ys.push(pa(x, n, c)); }
      D.line(p, xs, ys, { color: D.C.teal, width: 2.6 });
      D.hline(p, 0.95, { color: 'rgba(91,217,122,0.6)', dash: [4, 4] });
      D.hline(p, 0.10, { color: 'rgba(239,100,114,0.6)', dash: [4, 4] });
      D.vline(p, aql, { color: D.C.green });
      D.vline(p, ltpd, { color: D.C.red });
      D.note(p, p.X(aql) + 4, p.y1 + 12, 'AQL ' + (aql * 100).toFixed(2) + '%', { size: 9, color: D.C.green });
      D.note(p, p.X(ltpd) + 4, p.y1 + 26, 'LTPD ' + (ltpd * 100).toFixed(2) + '%', { size: 9, color: D.C.red });
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('n=' + n + '، c=' + c, 'n=' + n + ', c=' + c), { size: 10 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('نسبة العيوب الحقيقية →', 'true defect rate →'), { size: 9, align: 'right' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> أي خطة عينات هي مقايضة: مخاطرة تقبل شحنة وحشة، ومخاطرة ترفض شحنة كويسة. المنحنى بيوريك الاتنين مع بعض.',
      '<b>Takeaway:</b> every sampling plan is a trade: the risk of accepting a bad lot against the risk of rejecting a good one. The curve shows both at once.'));

    api.onRedraw(draw);
    draw();
  }
});
