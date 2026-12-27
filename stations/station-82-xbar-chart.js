// ==========================================================================
// المحطة 82 — خريطة X̄: حدود الضبط من الانحراف المعياري
// الفكرة: حدود الضبط ±3σ/√n بتوصف تشتت المتوسطات المتوقعة، مش المواصفات.
// نقطة بره الحد معناها تغيّر في العملية، مش بالضرورة منتج سيّئ.
// الأرقام: UCL/LCL = μ ± 3σ/√n، وكل نقطة = متوسط عينة من n.
// المرجع: Shewhart control chart؛ NIST/SEMATECH 6.3.1.
// ==========================================================================
LAB.define({
  id: 'xbar-chart', num: 82,
  category: 'qc',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8h18M3 16h18" opacity=".4"/><path d="M3 14l4-3 4 4 4-7 3 5 3-2"/></svg>',
  title: { ar: 'حدود الضبط بتيجي من العملية نفسها', en: 'Control limits come from the process itself' },
  subtitle: { ar: 'خريطة X̄', en: 'X̄ chart' },
  card: {
    ar: 'زوّد الانزياح: النقط بتطلع بره الحد العلوي. حدود الضبط مش مواصفات — هي بتقول «العملية اتغيّرت»، مش «المنتج غلط».',
    en: 'Add a shift and points climb above the upper limit. Control limits are not specifications: they say the process changed, not that the product is bad.'
  },
  fact: {
    ar: 'خريطة X̄ بترسم متوسط عينات بحجم n، وحدودها μ ± 3σ/√n (لو σ معروفة) أو من متوسط المدى R̄/d₂ لو مش معروفة. مع 3σ، احتمال إن نقطة سليمة تطلع بره الحد حوالين 0.27% لكل نقطة — يعني واحدة كل 370 نقطة تقريبًا، وده اللي بيخلي الإنذار الكاذب نادر لكن مش مستحيل. الخريطة بتفصل بين «تغيّر خاص» (سبب معيّن، بيتلقط بالحدود) و«تغيّر عام» (ضوضاء عادية، بيتحسّن بتغيير النظام نفسه). والحدود بتتحسب من بيانات العملية، مش من مواصفات العميل.',
    en: 'An X̄ chart plots the means of samples of size n with limits μ ± 3σ/√n when σ is known, or built from the average range R̄/d₂ when it is not. At 3σ the chance a healthy point lands outside a limit is about 0.27% per point, roughly once in 370 points, so false alarms are rare but not impossible. The chart separates special-cause variation (a change to investigate, caught by the limits) from common-cause variation (ordinary noise, improved only by changing the system). The limits come from the process, not from the customer specification.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد الانزياح لـ 2σ: أول نقطة بعد التغيير بتطلع بره الحدود — الخريطة بتلقطه فورًا.',
    en: '<b>Try this:</b> raise the shift to 2σ: the first point after the change breaks the limit, and the chart catches it immediately.'
  },
  schematic: false,
  source: { label: 'Shewhart X-bar control chart', url: 'https://en.wikipedia.org/wiki/Control_chart' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var n = 5, sigma = 2, shift = 0, at = 15, K = 30;
    var mOut = api.metric({ label: { ar: 'نقاط بره الحدود', en: 'points outside' } });
    var mUCL = api.metric({ label: { ar: 'الحد الأعلى', en: 'UCL' } });
    var mLCL = api.metric({ label: { ar: 'الحد الأدنى', en: 'LCL' } });
    var mSe = api.metric({ label: { ar: 'الخطأ المعياري', en: 'standard error' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العينة n', en: 'Sample size n' }, min: 2, max: 12, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'انحراف العملية σ', en: 'Process σ' }, min: 0.5, max: 6, step: 0.1, value: sigma,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { sigma = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الانزياح (بوحدات σ)', en: 'Shift (in σ)' }, min: 0, max: 4, step: 0.1, value: shift,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { shift = v; draw(); }
    });

    function draw() {
      var r = S.rng(8200), mu = 50, se = sigma / Math.sqrt(n);
      var pts = [], i, j;
      for (i = 0; i < K; i++) {
        var m = mu + (i >= at ? shift * sigma : 0);
        var s = 0;
        for (j = 0; j < n; j++) s += m + sigma * r.normal();
        pts.push(s / n);
      }
      var ucl = mu + 3 * se, lcl = mu - 3 * se;
      var out = pts.filter(function (v) { return v > ucl || v < lcl; }).length;
      mOut.set(String(out)); mUCL.set(ucl.toFixed(2)); mLCL.set(lcl.toFixed(2)); mSe.set(se.toFixed(2));

      var lo = Math.min(lcl, Math.min.apply(null, pts)), hi = Math.max(ucl, Math.max.apply(null, pts));
      var pad2 = (hi - lo) * 0.12 + 0.2; lo -= pad2; hi += pad2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: K - 1, ymin: lo, ymax: hi, pad: { l: 52, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(1); });
      D.axes(p);
      D.box(p, p.x0, p.y1, p.x1 - p.x0, p.Y(ucl) - p.y1, { fill: 'rgba(239,100,114,0.07)' });
      D.box(p, p.x0, p.Y(lcl), p.x1 - p.x0, p.y0 - p.Y(lcl), { fill: 'rgba(239,100,114,0.07)' });
      D.hline(p, ucl, { color: D.C.red, label: 'UCL ' + ucl.toFixed(2) });
      D.hline(p, lcl, { color: D.C.red, label: 'LCL ' + lcl.toFixed(2) });
      D.hline(p, mu, { color: D.C.teal, label: api.t('المتوسط', 'centre') });
      var xs = [], ys = [];
      for (i = 0; i < K; i++) { xs.push(i); ys.push(pts[i]); }
      D.line(p, xs, ys, { color: D.C.violet, width: 1.8 });
      for (i = 0; i < K; i++) {
        var bad = pts[i] > ucl || pts[i] < lcl;
        st.ctx.beginPath(); st.ctx.arc(p.X(i), p.Y(pts[i]), bad ? 4.6 : 3, 0, Math.PI * 2);
        st.ctx.fillStyle = bad ? D.C.red : D.C.violet; st.ctx.fill();
      }
      D.vline(p, at - 0.5, { color: D.C.amber, dash: [3, 4] });
      D.note(p, p.X(at) + 4, p.y1 + 12, api.t('بداية الانزياح', 'shift starts'), { size: 9, color: D.C.amber });
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('كل نقطة = متوسط عينة من ' + n, 'each point = mean of ' + n), { size: 9 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> حدود الضبط بتوصف تشتت العملية، مش رضا العميل. نقطة بره الحد سؤال، مش حكم: إيه اللي اتغيّر في العملية؟',
      '<b>Takeaway:</b> control limits describe the process, not the customer. A point outside is a question, not a verdict: what changed in the process?'));

    api.onRedraw(draw);
    draw();
  }
});
