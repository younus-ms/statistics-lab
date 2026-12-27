// ==========================================================================
// المحطة 73 — المتوسط والمتوسط المشذّب والوسيط
// الفكرة: كل التقديرات الثلاثة بتحاول توصف «المركز»، لكن المتوسط هو الوحيد
// اللي بيتحرك مع قيمة واحدة بعيدة. المشذّب بيعمل حل وسط بينهم.
// الأرقام: المتوسط، المشذّب 10%، والوسيط — مع الفرق بين المتوسط والوسيط.
// المرجع: robust statistics؛ breakdown point.
// ==========================================================================
LAB.define({
  id: 'robust-location', num: 73,
  category: 'nonparam',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 16h16"/><path d="M9 6v12M15 10v8" opacity=".6"/><path d="M6 12h3M16 8h3" opacity=".4"/></svg>',
  title: { ar: 'مين بيتحرك مع قيمة واحدة؟', en: 'Which one moves with a single value?' },
  subtitle: { ar: 'المتوسط، المشذّب، الوسيط', en: 'Mean, trimmed mean, median' },
  card: {
    ar: 'حرّك قيمة واحدة بعيدة: المتوسط بيمشي معاها، الوسيط ما بيتحركش، والمشذّب بيتحرك شوية. اختار على حسب السؤال.',
    en: 'Drag one value far out: the mean follows it, the median does not budge, the trimmed mean moves a little. Pick by the question you are asking.'
  },
  fact: {
    ar: 'المتوسط بيستخدم كل القيم، عشان كده أكفأ تقدير لو البيانات نضيفة وطبيعية — وأضعف تقدير لو فيه شذوذ، لأن نقطة واحدة بتقدر تحرّكه بلا حد (نقطة الانهيار 0%). الوسيط بيتحمّل لحد 50% شواذ (نقطة انهيار 50%) لكنه بيضيّع معلومة الحجم. المتوسط المشذّب 10% بيشيل 10% من كل طرف: نقطة انهياره 10%، وكفاءته قريبة من المتوسط في البيانات الطبيعية. القاعدة: ابلغ عن الوسيط والمتوسط مع بعض — الفرق بينهم بيحكي قصة الشواذ.',
    en: 'The mean uses every value, so it is the most efficient estimate on clean normal data and the most fragile one when outliers exist: a single point can move it without limit (0% breakdown). The median tolerates up to 50% contamination (50% breakdown) but discards magnitude. A 10% trimmed mean drops 10% from each end: 10% breakdown with efficiency close to the mean on normal data. Report both the mean and the median; the gap between them tells the outlier story.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي القيمة البعيدة 500: المتوسط بيتحرك بفرق كبير، والوسيط ثابت تقريبًا.',
    en: '<b>Try this:</b> send the outlier to 500: the mean moves a long way while the median barely stirs.'
  },
  schematic: false,
  source: { label: 'Robust statistics; breakdown point', url: 'https://en.wikipedia.org/wiki/Robust_statistics' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var n = 30, out = 90, noise = 5;
    var mMean = api.metric({ label: { ar: 'المتوسط', en: 'mean' } });
    var mTrim = api.metric({ label: { ar: 'المشذّب 10%', en: '10% trimmed' } });
    var mMed = api.metric({ label: { ar: 'الوسيط', en: 'median' } });
    var mGap = api.metric({ label: { ar: 'المتوسط − الوسيط', en: 'mean − median' } });

    api.ui.slider(api.panel, {
      label: { ar: 'القيمة البعيدة', en: 'The outlying value' }, min: 60, max: 500, step: 5, value: out,
      format: function (v) { return String(v); }, oninput: function (v) { out = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التشتت الطبيعي', en: 'Normal spread' }, min: 1, max: 15, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد القيم', en: 'Number of values' }, min: 10, max: 100, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      var r = S.rng(7300), xs = [];
      for (var i = 0; i < n - 1; i++) xs.push(50 + noise * r.normal());
      xs.push(out);
      var m = S.mean(xs), tr = S.trimmedMean(xs, 0.1), md = S.median(xs);
      mMean.set(m.toFixed(2)); mTrim.set(tr.toFixed(2)); mMed.set(md.toFixed(2));
      mGap.set((m - md).toFixed(2));

      var lo = Math.min.apply(null, xs), hi = Math.max.apply(null, xs);
      var pad2 = (hi - lo) * 0.05 + 1; lo -= pad2; hi += pad2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: 4, pad: { l: 44, r: 22, t: 26, b: 40 } });
      D.bg(p);
      D.gridX(p, D.niceTicks(lo, hi, 5), function (v) { return v.toFixed(0); });
      D.axes(p);
      var stack = {};
      for (var j = 0; j < xs.length; j++) {
        var key = Math.round(xs[j]);
        stack[key] = (stack[key] || 0) + 1;
        var lvl = Math.min(3, stack[key] - 1);
        st.ctx.beginPath(); st.ctx.arc(p.X(xs[j]), p.Y(2.4 - lvl * 0.32), 3, 0, Math.PI * 2);
        st.ctx.fillStyle = xs[j] === out ? D.C.red : 'rgba(154,140,248,0.65)'; st.ctx.fill();
      }
      var ests = [
        { v: m, c: D.C.amber, l: api.t('المتوسط', 'mean') },
        { v: tr, c: D.C.violet, l: api.t('مشذّب', 'trimmed') },
        { v: md, c: D.C.teal, l: api.t('الوسيط', 'median') }
      ];
      ests.forEach(function (e, i2) {
        D.seg(p, p.X(e.v), p.Y(0.6), p.X(e.v), p.Y(3.4), { color: e.c, width: 2.2, dash: [5, 4] });
        D.note(p, p.X(e.v), p.y1 + 12 + i2 * 13, e.l + ' ' + e.v.toFixed(1), { size: 9, color: e.c, align: 'center' });
      });
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('النقطة الحمرا = القيمة البعيدة', 'red dot = the outlier'), { size: 9 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> اختيار «المركز» مش تفصيلة. المتوسط بيمثّل المجموع، الوسيط بيمثّل الفرد النموذجي، والمشذّب حل وسط. ابلغ عن الاتنين الأولين مع بعض.',
      '<b>Takeaway:</b> choosing the centre is not a detail. The mean answers a question about totals, the median about a typical case, the trimmed mean sits between. Report the first two together.'));

    api.onRedraw(draw);
    draw();
  }
});
