// ==========================================================================
// المحطة 76 — من الاعتقاد المسبق للاعتقاد البعدي (توزيع بيتا)
// الفكرة: توزيع بيتا بيمثل اعتقادك عن نسبة، والمشاهدات بتحدّثه: Beta(a,b)
// مع k نجاح من n ← Beta(a+k، b+n−k). الشكل بيتضيّق والمركز بيتحرك.
// الأرقام: المتوسط البعدي = (a+k)/(a+b+n)، والفاصل المعقول من التوزيع البعدي.
// المرجع: conjugate prior؛ توزيع بيتا.
// ==========================================================================
LAB.define({
  id: 'beta-prior', num: 76,
  category: 'bayes',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18c3 0 3-12 8-12s5 12 8 12"/><path d="M12 6v12" opacity=".4"/></svg>',
  title: { ar: 'الاعتقاد بيتحدّث مع كل مشاهدة', en: 'Belief updates with every observation' },
  subtitle: { ar: 'بيتا كتوزيع مسبق مترافق', en: 'Beta as a conjugate prior' },
  card: {
    ar: 'زوّد المشاهدات: المنحنى البعدي بيضيق وبيتحرك ناحية البيانات. قوّي المسبق: بيتحرك أبطأ — وده معنى «رأي قوي».',
    en: 'Add observations: the posterior narrows and moves toward the data. Strengthen the prior and it moves more slowly — that is what a strong opinion means.'
  },
  fact: {
    ar: 'توزيع بيتا بيتوصف بمعلمتين: a وb، ومتوسطه a/(a+b) و«قوته» a+b (زي عدد مشاهدات وهمية). لأنه مترافق مع ذي الحدين، التحديث جمع بسيط: Beta(a+k، b+n−k). مع مسبق Beta(1,1) (منتظم) البعدي هو بالظبط توزيع المعاينة للمعدل. الفاصل المعقول 95% هو المدى اللي بيحوي 95% من الكتلة البعدية — وده بيقول «الاحتمال إن القيمة في المدى ده 95%»، وده مختلف عن فاصل الثقة المتكرر.',
    en: 'A Beta distribution is set by two parameters: a and b, with mean a/(a+b) and strength a+b (like a number of imaginary observations). Because it is conjugate to the binomial, updating is just addition: Beta(a+k, b+n−k). With a uniform Beta(1,1) prior the posterior is exactly the sampling distribution of the rate. A 95% credible interval holds 95% of the posterior mass, and it says "the probability the value lies in this range is 95%", unlike the repeated-sampling confidence interval.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي المسبق Beta(20,20) والبيانات 8 من 10: البعدي بيتحرك بالكاد — المسبق القوي بيمسك.',
    en: '<b>Try this:</b> set the prior to Beta(20,20) with 8 of 10 successes: the posterior barely moves, because a strong prior holds.'
  },
  schematic: false,
  source: { label: 'Conjugate prior; Beta-binomial', url: 'https://en.wikipedia.org/wiki/Conjugate_prior' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.52 });

    var a0 = 2, b0 = 2, n = 20, k = 12;
    var mPrior = api.metric({ label: { ar: 'متوسط المسبق', en: 'prior mean' } });
    var mPost = api.metric({ label: { ar: 'متوسط البعدي', en: 'posterior mean' } });
    var mCI = api.metric({ label: { ar: 'فاصل معقول 95%', en: '95% credible' } });
    var mPull = api.metric({ label: { ar: 'وزن المسبق', en: 'prior weight' } });

    api.ui.slider(api.panel, {
      label: { ar: 'قوة المسبق (a=b)', en: 'Prior strength (a=b)' }, min: 0.5, max: 30, step: 0.5, value: a0,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { a0 = v; b0 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد المشاهدات n', en: 'Observations n' }, min: 0, max: 100, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; if (k > n) k = n; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد النجاح k', en: 'Successes k' }, min: 0, max: 100, step: 1, value: k,
      format: function (v) { return String(v); }, oninput: function (v) { k = Math.min(v, n); draw(); }
    });

    function betaCI(a, b, lo, hi) {
      // بحث ثنائي على الدالة التراكمية لفاصل 95%
      function inv(p) {
        var l = 0, h = 1, m;
        for (var i = 0; i < 60; i++) { m = (l + h) / 2; if (S.betaCdf(m, a, b) < p) l = m; else h = m; }
        return (l + h) / 2;
      }
      return [inv(lo), inv(hi)];
    }

    function draw() {
      var A = a0 + k, B = b0 + (n - k);
      var pm = a0 / (a0 + b0), qm = A / (A + B);
      var ci = betaCI(A, B, 0.025, 0.975);
      mPrior.set((pm * 100).toFixed(1) + '%');
      mPost.set((qm * 100).toFixed(1) + '%');
      mCI.set((ci[0] * 100).toFixed(1) + ' – ' + (ci[1] * 100).toFixed(1) + '%');
      mPull.set(((a0 + b0) / (a0 + b0 + n) * 100).toFixed(0) + '%');

      var xs = [], yp = [], yq = [], peak = 0, i, x;
      for (i = 0; i <= 240; i++) {
        x = i / 240;
        xs.push(x);
        var vp = S.betaPdf(x, a0, b0), vq = S.betaPdf(x, A, B);
        yp.push(vp); yq.push(vq);
        if (vp > peak) peak = vp;
        if (vq > peak) peak = vq;
      }
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: peak * 1.16, pad: { l: 44, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridX(p, [0, 0.25, 0.5, 0.75, 1], function (v) { return (v * 100).toFixed(0) + '%'; });
      D.axes(p);
      // ظل الفاصل المعقول
      D.box(p, p.X(ci[0]), p.y1, p.X(ci[1]) - p.X(ci[0]), p.y0 - p.y1, { fill: 'rgba(55,214,194,0.10)' });
      D.line(p, xs, yp, { color: D.C.grey, width: 2, dash: [6, 4] });
      D.line(p, xs, yq, { color: D.C.teal, width: 2.6 });
      D.vline(p, qm, { color: D.C.teal });
      D.vline(p, pm, { color: D.C.grey });
      if (n > 0) D.vline(p, k / n, { color: D.C.amber });
      D.legend(p, [
        { label: api.t('المسبق Beta(' + a0.toFixed(1) + '، ' + b0.toFixed(1) + ')', 'prior Beta(' + a0.toFixed(1) + ', ' + b0.toFixed(1) + ')'), color: D.C.grey },
        { label: api.t('البعدي Beta(' + A.toFixed(1) + '، ' + B.toFixed(1) + ')', 'posterior Beta(' + A.toFixed(1) + ', ' + B.toFixed(1) + ')'), color: D.C.teal },
        { label: api.t('نسبة البيانات ' + (n ? (k / n * 100).toFixed(0) : '—') + '%', 'data rate ' + (n ? (k / n * 100).toFixed(0) : '—') + '%'), color: D.C.amber }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('الفاصل المعقول 95%', '95% credible interval'), { size: 9, align: 'right', color: D.C.teal });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> التحديث البايزي جمع، مش إعادة حساب. والمسبق مش عيب — هو اللي بيمنعك تصدّق 3 مشاهدات، بشرط تكون صريح فيه.',
      '<b>Takeaway:</b> Bayesian updating is addition, not recomputation. A prior is not a flaw: it is what stops you believing three observations, as long as you state it openly.'));

    api.onRedraw(draw);
    draw();
  }
});
