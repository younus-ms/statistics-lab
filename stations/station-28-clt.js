// ==========================================================================
// المحطة 28 — نظرية الحد المركزي
// الفكرة: مهما كان شكل المجتمع، متوسطات العيّنات بتقرب من الطبيعي كل ما n تكبر.
// المحاكاة: نختار شكل المجتمع (منتظم/أسي/ثنائي القمة/ملتوي)، ونسحب 3000 متوسط.
// الأرقام: التواء المتوسطات ≈ التواء المجتمع ÷ √n (للأسي: 2/√n).
// المرجع: نظرية الحد المركزي (CLT) وشرطها: عيّنة عشوائية ومتوسط وتباين منتهيان.
// ==========================================================================
LAB.define({
  id: 'clt', num: 28,
  category: 'sampling',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20h18"/><path d="M4 20c2 0 2-8 4-8s2-8 4-8 2 8 4 8 2 8 4 8"/></svg>',
  title: { ar: 'نظرية الحد المركزي: الشكل بيتحول لجرس', en: 'The central limit theorem: any shape turns into a bell' },
  subtitle: { ar: 'ليه الطبيعي بيظهر كل حتة', en: 'Why the normal is everywhere' },
  card: {
    ar: 'اختار مجتمعًا ملتويًا جدًا، وزوّد n: توزيع المتوسطات بيتحوّل لمنحنى جرسي، والالتواء بينزل بـ 1/√n.',
    en: 'Pick a strongly skewed population and raise n: the distribution of means becomes a bell and the skew falls as 1/√n.'
  },
  fact: {
    ar: 'نظرية الحد المركزي: لو X₁…Xₙ مستقلة ومن نفس التوزيع بمتوسط μ وتباين σ² منتهيين، فمتوسط العيّنة بيقرب من التوزيع الطبيعي بمتوسط μ وانحراف σ/√n كل ما n تكبر — مهما كان شكل المجتمع الأصلي. عمليًا n = 30 كفاية لو المجتمع قريب من التماثل، وبيحتاج أكبر (50 أو أكتر) لو المجتمع شديد الالتواء أو فيه قيم شاذة. الالتواء في المتوسطات = التواء المجتمع ÷ √n تقريبًا: مجتمع التواءه 2 وعيّنة 25 بيدي التواء حوالي 0.4. النظرية بتحتاج تباينًا منتهيًا: توزيعات بذيول ضخمة (زي كوشي) ما بتخضعش ليها.',
    en: 'Central limit theorem: if X₁…Xₙ are independent and identically distributed with finite mean μ and variance σ², the sample mean approaches a normal with mean μ and sd σ/√n as n grows, whatever the shape of the population. In practice n = 30 is enough for a roughly symmetric population and more (50+) for strongly skewed data or outliers. The skew of the means falls as skew/√n: a population with skew 2 at n = 25 gives about 0.4. The theorem needs a finite variance, so heavy-tailed distributions such as Cauchy do not comply.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> اختار «أسي» وشوف n = 1 (شكل المجتمع) مقابل n = 30 — نفس الالتواء بيروح.',
    en: '<b>Try this:</b> choose the exponential parent and compare n = 1 (the population shape) with n = 30, where the skew is gone.'
  },
  schematic: false,
  source: { label: 'Central limit theorem — conditions and skew ≈ skew/√n', url: 'https://en.wikipedia.org/wiki/Central_limit_theorem' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 5, shape = 'exp', B = 3000;
    var mSkew = api.metric({ label: { ar: 'التواء المتوسطات', en: 'Skew of the means' } });
    var mSkewPop = api.metric({ label: { ar: 'التواء المجتمع', en: 'Skew of the population' } });
    var mSE = api.metric({ label: { ar: 'الخطأ المعياري', en: 'Standard error' } });
    var mVerdict = api.metric({ label: { ar: 'شكل التوزيع', en: 'Shape' } });

    api.ui.segmented(api.panel, {
      label: { ar: 'شكل المجتمع', en: 'Population shape' },
      options: [
        { value: 'uniform', label: { ar: 'منتظم', en: 'Uniform' } },
        { value: 'exp', label: { ar: 'أسي', en: 'Exponential' } },
        { value: 'bimodal', label: { ar: 'ثنائي القمة', en: 'Bimodal' } }
      ],
      value: 'exp', onchange: function (v) { shape = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 1, max: 60, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    // مولّد لكل شكل مجتمع: كلهم متوسطهم 1 وانحرافهم معروف تقريبًا.
    var gens = {
      uniform: function (r) { return r() * 2; },                        // U(0,2): متوسط 1، انحراف 0.577
      exp: function (r) { return -Math.log(1 - r()); },                // أسي: متوسط 1، انحراف 1، التواء 2
      bimodal: function (r) { return (r() < 0.5 ? 0.3 : 1.7) + 0.15 * r.normal(); } // قمتين
    };

    function draw() {
      var gen = gens[shape];
      // التواء المجتمع النظري: منتظم 0، أسي 2، ثنائي القمة ≈ 0
      var popSkew = shape === 'exp' ? 2 : 0;
      var r = S.rng(7000 + n * 7 + shape.length);
      var means = [];
      for (var b = 0; b < B; b++) {
        var s = 0;
        for (var i = 0; i < n; i++) s += gen(r);
        means.push(s / n);
      }
      var sk = S.skew(means);
      var se = S.sd(means);
      mSkew.set(sk.toFixed(2)); mSkewPop.set(popSkew.toFixed(2));
      mSE.set(se.toFixed(3));
      var verdict = Math.abs(sk) < 0.5 ? api.t('قريب من الطبيعي', 'close to normal') : api.t('لسه ملتوي', 'still skewed');
      mVerdict.set(verdict);
      mVerdict.tone(Math.abs(sk) < 0.5 ? D.C.green : D.C.amber);

      var lo = Math.min.apply(null, means), hi = Math.max.apply(null, means);
      var bins = 50, hg = S.histogram(means, bins, lo, hi);
      var maxC = Math.max.apply(null, hg.counts);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: maxC * 1.18, pad: { l: 44, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, maxC * 1.18, 4), function (v) { return String(Math.round(v)); });
      D.axes(p);
      var wpx = Math.max(1.5, (p.x1 - p.x0) / bins - 1.2);
      var centers = hg.counts.map(function (c, i2) { return hg.lo + (i2 + 0.5) * hg.w; });
      D.bars(p, centers, hg.counts, { wPx: wpx, color: 'rgba(91,217,122,0.6)' });
      // منحنى طبيعي بنفس المتوسط والانحراف
      var cx = [], cy = [];
      for (var v = lo; v <= hi; v += (hi - lo) / 300) { cx.push(v); cy.push(S.normalPdf(v, S.mean(means), se) * B * hg.w); }
      D.line(p, cx, cy, { color: D.C.teal, width: 2 });
      D.gridX(p, D.niceTicks(lo, hi, 6), function (v) { return v.toFixed(2); });
      D.note(p, p.x0, p.y1 + 4, api.t('متوسط العيّنة', 'sample mean'), { size: 10 });
      D.note(p, p.x1, p.y1 + 4, api.t('3,000 عيّنة', '3,000 samples'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الطبيعي بيظهر من تجميع أشياء كتير، مش لأنه «قانون الطبيعة»: مجموع/متوسط متغيرات مستقلة بيتقارب للجرس مهما كان أصلها.',
      '<b>Takeaway:</b> the normal emerges from adding many things, not because nature prefers it: a sum or mean of independent variables converges to a bell whatever their origin.'));

    api.onRedraw(draw);
    draw();
  }
});
