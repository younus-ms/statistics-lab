// ==========================================================================
// المحطة 83 — خريطة R: تشتت جوه العينة
// الفكرة: خريطة X̄ بتلقط تغيّر المتوسط، وخريطة R بتلقط تغيّر التشتت. لازم
// الاتنين مع بعض — عملية ممكن تحافظ على المتوسط وتتقلب في التشتت.
// الأرقام: R̄ = d₂σ، والحدود = R̄ ± 3·d₃·σ (ثوابت d₂ وd₃ حسب n).
// المرجع: NIST/SEMATECH 6.3.2؛ ثوابت المدى d₂ وd₃.
// ==========================================================================
LAB.define({
  id: 'r-chart', num: 83,
  category: 'qc',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6v12M10 9v9M16 5v13M22 8v10" opacity=".7"/><path d="M3 18h19" opacity=".3"/></svg>',
  title: { ar: 'المتوسط ممكن يفضل ثابت والتشتت يتقلب', en: 'The mean can hold while the spread explodes' },
  subtitle: { ar: 'خريطة R للتشتت', en: 'R chart for spread' },
  card: {
    ar: 'زوّد تشتت العملية في النص: خريطة R بتطلع فوق الحد، وخريطة X̄ ممكن ما تلاحظش. التشتت بيسبق انزياح المتوسط عادة.',
    en: 'Widen the process spread halfway through and the R chart breaks its limit while the X̄ chart may notice nothing. Spread usually moves before the mean.'
  },
  fact: {
    ar: 'المدى R = أكبر قيمة − أصغر قيمة في العينة، وهو أسهل مقياس للتشتت داخل العينة (بيستخدم في المصانع أكتر من s لأن الحساب أبسط). متوسطه المتوقع d₂σ وانحرافه المعياري d₃σ، وd₂ وd₃ ثوابت بتعتمد على n فقط (n=5: d₂=2.326، d₃=0.864). الحدود R̄ ± 3d₃σ بتشتغل كخريطة للضبط. للعينات الكبيرة (n>10) الأفضل استخدام خريطة s لأن المدى بيبقى غير كفء. القراءة الصح: خريطة R الأول — لو التشتت خارج الضبط، حدود خريطة X̄ نفسها مش موثوقة.',
    en: 'The range R = largest − smallest in the sample is the easiest within-sample measure of spread (workshops prefer it to s because the arithmetic is simpler). Its expected value is d₂σ with standard deviation d₃σ, where d₂ and d₃ depend only on n (n=5: d₂=2.326, d₃=0.864). Limits R̄ ± 3d₃σ make it a control chart. Above n=10 use an s chart, since the range becomes inefficient. Read the R chart first: if spread is out of control, the X̄ limits themselves are not trustworthy.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي «تضاعف التشتت» = 3: خريطة R بتطلع بره الحدود بوضوح، والمتوسط لسه في مكانه.',
    en: '<b>Try this:</b> set the spread multiplier to 3: the R chart breaks its limits clearly while the mean has not moved.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH R chart; d2 and d3 constants', url: 'https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc321.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var n = 5, sigma = 2, mult = 1, at = 15, K = 30;
    var D2 = { 2: 1.128, 3: 1.693, 4: 2.059, 5: 2.326, 6: 2.534, 7: 2.704, 8: 2.847, 9: 2.970, 10: 3.078 };
    var D3 = { 2: 0.853, 3: 0.888, 4: 0.880, 5: 0.864, 6: 0.848, 7: 0.833, 8: 0.820, 9: 0.808, 10: 0.797 };
    var mR = api.metric({ label: { ar: 'متوسط المدى', en: 'mean range' } });
    var mU = api.metric({ label: { ar: 'الحد الأعلى R', en: 'UCL (R)' } });
    var mOut = api.metric({ label: { ar: 'نقاط بره الحد', en: 'points outside' } });
    var mRatio = api.metric({ label: { ar: 'المدى بعد / قبل', en: 'range after / before' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العينة n', en: 'Sample size n' }, min: 2, max: 10, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'انحراف العملية σ', en: 'Process σ' }, min: 0.5, max: 5, step: 0.1, value: sigma,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { sigma = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'تضاعف التشتت بعد النقطة 15', en: 'Spread multiplier after point 15' }, min: 1, max: 4, step: 0.1, value: mult,
      format: function (v) { return '×' + v.toFixed(1); }, oninput: function (v) { mult = v; draw(); }
    });

    function draw() {
      var r = S.rng(8300), Rs = [], before = [], after = [], i, j;
      for (i = 0; i < K; i++) {
        var sg = sigma * (i >= at ? mult : 1), vals = [];
        for (j = 0; j < n; j++) vals.push(50 + sg * r.normal());
        var R = Math.max.apply(null, vals) - Math.min.apply(null, vals);
        Rs.push(R);
        (i >= at ? after : before).push(R);
      }
      var Rbar = S.mean(Rs), d2 = D2[n], d3 = D3[n];
      var ucl = Rbar + 3 * d3 * sigma, lcl = Math.max(0, Rbar - 3 * d3 * sigma);
      var out = Rs.filter(function (v) { return v > ucl || v < lcl; }).length;
      mR.set(Rbar.toFixed(2)); mU.set(ucl.toFixed(2)); mOut.set(String(out));
      mRatio.set(S.mean(after) > 0 ? (S.mean(after) / Math.max(1e-9, S.mean(before))).toFixed(2) : '—');

      var lo = 0, hi = Math.max(ucl, Math.max.apply(null, Rs)) * 1.1;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: K - 1, ymin: lo, ymax: hi, pad: { l: 50, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(1); });
      D.axes(p);
      D.box(p, p.x0, p.y1, p.x1 - p.x0, p.Y(ucl) - p.y1, { fill: 'rgba(239,100,114,0.08)' });
      D.hline(p, ucl, { color: D.C.red, label: 'UCL ' + ucl.toFixed(2) });
      if (lcl > 0) D.hline(p, lcl, { color: D.C.red });
      D.hline(p, Rbar, { color: D.C.teal, label: 'R̄ ' + Rbar.toFixed(2) });
      var xs = [], ys = [];
      for (i = 0; i < K; i++) { xs.push(i); ys.push(Rs[i]); }
      D.line(p, xs, ys, { color: D.C.amber, width: 1.8 });
      for (i = 0; i < K; i++) {
        var bad = Rs[i] > ucl || Rs[i] < lcl;
        st.ctx.beginPath(); st.ctx.arc(p.X(i), p.Y(Rs[i]), bad ? 4.6 : 3, 0, Math.PI * 2);
        st.ctx.fillStyle = bad ? D.C.red : D.C.amber; st.ctx.fill();
      }
      D.vline(p, at - 0.5, { color: D.C.violet, dash: [3, 4] });
      D.note(p, p.X(at) + 4, p.y1 + 12, api.t('تغيّر التشتت', 'spread changes'), { size: 9, color: D.C.violet });
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('d₂=' + d2.toFixed(3) + '  d₃=' + d3.toFixed(3) + '  (n=' + n + ')', 'd₂=' + d2.toFixed(3) + '  d₃=' + d3.toFixed(3) + '  (n=' + n + ')'), { size: 9 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> خريطة واحدة مش كفاية. التشتت بيتغيّر قبل المتوسط في الغالب، وخريطة R هي أول حاجة تبص عليها.',
      '<b>Takeaway:</b> one chart is not enough. Spread often moves before the mean does, so read the R chart first.'));

    api.onRedraw(draw);
    draw();
  }
});
