// ==========================================================================
// المحطة 32 — العيّنة الطبقية ضد العشوائية البسيطة
// الفكرة: لو المجتمع مقسوم لمجموعات متباينة، التوزيع على الطبقات بيقلل
// التباين. المحطة بتقارن تباين متوسطات العيّنة في الحالتين بمحاكاة.
// الأرقام: مجموعتان (90% متوسطها 50 و10% متوسطها 90): التباين العشوائي أعلى
// بـ 3 أضعاف تقريبًا من الطبقي، لأن الطبقي بيمنع اختلال النسب.
// المرجع: العيّنة الطبقية (stratified sampling) وخفض التباين.
// ==========================================================================
LAB.define({
  id: 'stratified', num: 32,
  category: 'sampling',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>',
  title: { ar: 'العيّنة الطبقية: توزيع أفضل بنفس الحجم', en: 'Stratified sampling: a better spread for the same size' },
  subtitle: { ar: 'خفض التباين بالتقسيم', en: 'Cutting variance by design' },
  card: {
    ar: 'قارن عيّنة عشوائية بعيّنة موزّعة على الطبقات: نفس n، لكن الطبقية بتقلل تذبذب التقدير.',
    en: 'Compare a simple random sample with a stratified one: same n, but stratification steadies the estimate.'
  },
  fact: {
    ar: 'لو المجتمع فيه مجموعتان مختلفتان في المتوسط، فالعيّنة العشوائية البسيطة ممكن تطلع بنسبة غلط من المجموعة الصغيرة، وده بيسحب المتوسط. العيّنة الطبقية بتقسّم المجتمع لطبقات وبتاخد نسبة ثابتة من كل طبقة (توزيع متناسب)، فبتشيل مصدر التباين ده. النتيجة: تباين تقدير أقل، وهامش خطأ أصغر بنفس الحجم — خصوصًا لما الطبقات مختلفة جدًا من جوه متجانسة. التكلفة: محتاج تعرف نسب الطبقات في المجتمع قبل السحب (إحصاء سابق)، ولو النسب غلط بيرجع التحيّز.',
    en: 'When a population holds two groups with different means, a simple random sample can draw the wrong share of the small group, which drags the average. Stratified sampling splits the population into strata and takes a fixed proportion from each (proportional allocation), removing that source of variance: a smaller variance and a tighter margin at the same n, especially when the strata differ a lot from each other and are homogeneous inside. The cost is that you must know the population shares in advance, and wrong shares reintroduce bias.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي فرق المتوسطين كبير (50 و90) وشوف الفرق بين التباينين بيكبر؛ وقلّله لـ 55 و60 وشوف الفرق شبه بيروح.',
    en: '<b>Try this:</b> widen the gap between the group means (50 and 90) and the variance gap grows; narrow it to 55 and 60 and the advantage nearly vanishes.'
  },
  schematic: false,
  source: { label: 'Stratified sampling and variance reduction', url: 'https://en.wikipedia.org/wiki/Stratified_sampling' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 40, m1 = 50, m2 = 90, w1 = 0.9;
    var mSrs = api.metric({ label: { ar: 'انحراف المتوسطات: عشوائي', en: 'SD of means: SRS' } });
    var mStr = api.metric({ label: { ar: 'انطباقي: طبقي', en: 'SD of means: stratified' } });
    var mGain = api.metric({ label: { ar: 'التحسّن', en: 'Improvement' }, unit: '%' });
    var mTrue = api.metric({ label: { ar: 'المتوسط الحقيقي', en: 'True mean' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 10, max: 200, step: 10, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'متوسط المجموعة الصغيرة', en: 'Small group mean' }, min: 45, max: 120, step: 5, value: m2,
      format: function (v) { return String(v); }, oninput: function (v) { m2 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'متوسط المجموعة الكبيرة', en: 'Large group mean' }, min: 30, max: 80, step: 5, value: m1,
      format: function (v) { return String(v); }, oninput: function (v) { m1 = v; draw(); }
    });

    function draw() {
      var B = 1500, r = S.rng(3200 + n);
      var srs = [], str = [];
      for (var b = 0; b < B; b++) {
        // عشوائية بسيطة: كل فرد فرصته متساوية، فعدد أفراد المجموعة الصغيرة متغيّر.
        var sum1 = 0, cnt2 = 0;
        for (var i = 0; i < n; i++) {
          var isG2 = r() < (1 - w1);
          if (isG2) { sum1 += m2 + 5 * r.normal(); cnt2++; }
          else sum1 += m1 + 5 * r.normal();
        }
        srs.push(sum1 / n);
        // طبقية: نأخذ 90% من العيّنة من المجموعة الكبيرة و10% من الصغيرة بالظبط.
        var n1 = Math.round(n * w1), n2 = n - n1, s1 = 0, s2 = 0;
        for (var j = 0; j < n1; j++) s1 += m1 + 5 * r.normal();
        for (var k = 0; k < n2; k++) s2 += m2 + 5 * r.normal();
        str.push((s1 + s2) / n);
      }
      var sdS = S.sd(srs), sdT = S.sd(str);
      mSrs.set(sdS.toFixed(2)); mStr.set(sdT.toFixed(2));
      mGain.set((((sdS - sdT) / sdS) * 100).toFixed(1));
      mTrue.set((w1 * m1 + (1 - w1) * m2).toFixed(1));
      mStr.tone(D.C.green);

      var lo = Math.min.apply(null, srs), hi = Math.max.apply(null, srs);
      var bins = 50, h1 = S.histogram(srs, bins, lo, hi), h2 = S.histogram(str, bins, lo, hi);
      var maxC = Math.max(Math.max.apply(null, h1.counts), Math.max.apply(null, h2.counts));
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: maxC * 1.18, pad: { l: 44, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, maxC * 1.18, 4), function (v) { return String(Math.round(v)); });
      D.axes(p);
      var wpx = Math.max(1.5, (p.x1 - p.x0) / bins - 1.2);
      var centers = h1.counts.map(function (c, i2) { return h1.lo + (i2 + 0.5) * h1.w; });
      D.bars(p, centers, h1.counts, { wPx: wpx, color: 'rgba(247,178,63,0.45)' });
      D.bars(p, centers, h2.counts, { wPx: wpx * 0.55, color: 'rgba(91,217,122,0.75)' });
      D.vline(p, w1 * m1 + (1 - w1) * m2, { color: D.C.teal, label: api.t('المتوسط الحقيقي', 'true mean') });
      D.gridX(p, D.niceTicks(lo, hi, 6), function (v) { return v.toFixed(0); });
      D.legend(p, [
        { label: api.t('عشوائية بسيطة', 'simple random'), color: 'rgba(247,178,63,0.8)' },
        { label: api.t('طبقية', 'stratified'), color: 'rgba(91,217,122,0.9)' }
      ], { x: p.x0 + 6, y: p.y1 + 10 });
      D.note(p, p.x1, p.y1 + 4, api.t('1,500 عيّنة', '1,500 samples'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> التصميم بيفرق: نفس الحجم ونفس البيانات، لكن التوزيع على الطبقات بيشيل جزء من التذبذب. الطبقية بتحتاج معرفة مسبقة بنسب المجتمع.',
      '<b>Takeaway:</b> design matters: same size, same data, but spreading across strata removes part of the wobble — at the price of needing the population shares in advance.'));

    api.onRedraw(draw);
    draw();
  }
});
