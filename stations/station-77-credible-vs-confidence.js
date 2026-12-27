// ==========================================================================
// المحطة 77 — الفاصل المعقول ضد فاصل الثقة
// الفكرة: الرقمين بيتقربوا من بعض مع n كبيرة، لكن المعنى مختلف تمامًا.
// البايزي بيقول «القيمة في المدى ده باحتمال 95%»؛ المتكرر بيقول «لو كررنا
// المعاينة، 95% من الفواصل هتحتوي القيمة الحقيقية».
// الأرقام: بعدي Beta(1+k، 1+n−k) مقابل فاصل والد التقريبي.
// المرجع: credible interval؛ التفسير المتكرر لفاصل الثقة.
// ==========================================================================
LAB.define({
  id: 'credible-vs-ci', num: 77,
  category: 'bayes',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 16c2-6 4 0 6-6s4 4 6-2 3 4 6 0"/><path d="M3 20h18" opacity=".4"/></svg>',
  title: { ar: 'نفس الرقم، معنيين مختلفين', en: 'Same number, two meanings' },
  subtitle: { ar: 'الفاصل المعقول ضد فاصل الثقة', en: 'Credible vs confidence interval' },
  card: {
    ar: 'زوّد n: الفاصلين بيقربوا من بعض. الفرق مش في الطول، الفرق في السؤال اللي كل واحد بيرد عليه.',
    en: 'Raise n and the two intervals converge. The difference is not in length but in the question each one answers.'
  },
  fact: {
    ar: 'الفاصل المعقول 95% من توزيع بعدي معناها حرفيًا: بناءً على المسبق والبيانات، فيه احتمال 95% إن القيمة الحقيقية في المدى ده. فاصل الثقة 95% معناها: لو كررنا الدراسة كتير، 95% من الفواصل المحسوبة بالطريقة دي هتحتوي القيمة الحقيقية — القيمة ثابتة والفاصل هو اللي بيتغيّر. مع مسبق منتظم وعينات كبيرة، الرقمين بيتقاربوا (نظرية برنشتاين–فون ميزس)، لكن مع عينات صغيرة أو مسبق قوي بيختلفوا في الطول والاتجاه. الحجة الحقيقية مش أي واحد «أصح» — الحجة إن كل واحد بيجاوب سؤال مختلف.',
    en: 'A 95% credible interval from a posterior literally means: given the prior and the data, there is a 95% probability the true value lies in this range. A 95% confidence interval means: if the study were repeated many times, 95% of intervals computed this way would contain the true value — the value is fixed and the interval is what moves. With a flat prior and a large sample the two converge (Bernstein–von Mises), but with small samples or a strong prior they differ in length and direction. The honest argument is not which is correct but that each answers a different question.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي n صغيرة (10) والمسبق Beta(6,2): الفاصل البايزي بيتحرك ناحية المسبق وبينفصل عن فاصل الثقة.',
    en: '<b>Try this:</b> drop n to 10 with a Beta(6,2) prior: the Bayesian interval leans on the prior and separates from the confidence interval.'
  },
  schematic: false,
  source: { label: 'Credible interval; confidence interval interpretation', url: 'https://en.wikipedia.org/wiki/Credible_interval' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var n = 40, k = 16, a0 = 2, b0 = 2;
    var mPost = api.metric({ label: { ar: 'متوسط البعدي', en: 'posterior mean' } });
    var mCr = api.metric({ label: { ar: 'فاصل معقول 95%', en: '95% credible' } });
    var mCi = api.metric({ label: { ar: 'فاصل ثقة 95%', en: '95% confidence' } });
    var mDiff = api.metric({ label: { ar: 'فرق الطول', en: 'length gap' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد المشاهدات n', en: 'Observations n' }, min: 5, max: 400, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; if (k > n) k = n; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد النجاح k', en: 'Successes k' }, min: 0, max: 400, step: 1, value: k,
      format: function (v) { return String(v); }, oninput: function (v) { k = Math.min(v, n); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'قوة المسبق (a=b)', en: 'Prior strength (a=b)' }, min: 0.5, max: 20, step: 0.5, value: a0,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { a0 = v; b0 = v; draw(); }
    });

    function invBeta(p, a, b) {
      var l = 0, h = 1, m;
      for (var i = 0; i < 60; i++) { m = (l + h) / 2; if (S.betaCdf(m, a, b) < p) l = m; else h = m; }
      return (l + h) / 2;
    }

    function draw() {
      var A = a0 + k, B = b0 + (n - k);
      var qm = A / (A + B);
      var cr = [invBeta(0.025, A, B), invBeta(0.975, A, B)];
      var ph = k / n, se = Math.sqrt(ph * (1 - ph) / n);
      var ci = [ph - 1.96 * se, ph + 1.96 * se];
      mPost.set((qm * 100).toFixed(1) + '%');
      mCr.set((cr[0] * 100).toFixed(1) + ' – ' + (cr[1] * 100).toFixed(1));
      mCi.set((ci[0] * 100).toFixed(1) + ' – ' + (ci[1] * 100).toFixed(1));
      mDiff.set((((cr[1] - cr[0]) - (ci[1] - ci[0])) * 100).toFixed(1) + api.t(' نقطة', ' points'));

      var xs = [], ys = [], peak = 0, i, x;
      for (i = 0; i <= 200; i++) {
        x = i / 200;
        xs.push(x);
        var v = S.betaPdf(x, A, B);
        ys.push(v); if (v > peak) peak = v;
      }
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: peak * 1.35, pad: { l: 44, r: 20, t: 26, b: 42 } });
      D.bg(p);
      D.gridX(p, [0, 0.25, 0.5, 0.75, 1], function (v) { return (v * 100).toFixed(0) + '%'; });
      D.axes(p);
      D.box(p, p.X(Math.max(0, cr[0])), p.y1, p.X(Math.min(1, cr[1])) - p.X(Math.max(0, cr[0])), p.y0 - p.y1, { fill: 'rgba(55,214,194,0.10)' });
      D.area(p, xs, ys, 0, 'rgba(55,214,194,0.16)');
      D.line(p, xs, ys, { color: D.C.teal, width: 2.6 });
      var yBar = p.y0 + 12;
      D.seg(p, p.X(Math.max(0, ci[0])), yBar, p.X(Math.min(1, ci[1])), yBar, { color: D.C.amber, width: 3 });
      D.seg(p, p.X(Math.max(0, ci[0])), yBar - 5, p.X(Math.max(0, ci[0])), yBar + 5, { color: D.C.amber });
      D.seg(p, p.X(Math.min(1, ci[1])), yBar - 5, p.X(Math.min(1, ci[1])), yBar + 5, { color: D.C.amber });
      D.note(p, p.X(Math.min(1, ci[1])) + 4, yBar + 4, api.t('فاصل الثقة', 'confidence'), { size: 9, color: D.C.amber });
      D.legend(p, [
        { label: api.t('التوزيع البعدي', 'posterior'), color: D.C.teal },
        { label: api.t('فاصل الثقة المتكرر', 'frequentist interval'), color: D.C.amber }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('الفاصل المعقول: 95% احتمال', 'credible: 95% probability'), { size: 9, align: 'right', color: D.C.teal });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الفاصلين بيقربوا مع البيانات الكتير، لكن التفسير مختلف. واحد بيقول «القيمة هنا باحتمال 95%»، والتاني بيقول «الطريقة دي بتصيب 95% من المرات».',
      '<b>Takeaway:</b> the two intervals converge with plenty of data, but the interpretation never does. One says the value is here with 95% probability; the other says this method lands right 95% of the time.'));

    api.onRedraw(draw);
    draw();
  }
});
