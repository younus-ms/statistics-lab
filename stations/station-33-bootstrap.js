// ==========================================================================
// المحطة 33 — البوتستراب: عيّنة من عيّنتك
// الفكرة: بدل ما تفترض توزيعًا، أعِد السحب من عيّنتك نفسها آلاف المرات
// وخد توزيع الإحصاء. المحطة بتوضّح ده على المتوسط والوسيط.
// الأرقام: الخطأ المعياري البوتسترابي للمتوسط ≈ s/√n؛ والوسيط بيتوزع أعرض.
// المرجع: bootstrap (Efron 1979) — إعادة المعاينة مع الإرجاع.
// ==========================================================================
LAB.define({
  id: 'bootstrap', num: 33,
  category: 'sampling',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 17c2-6 5-9 8-9s5 4 8 3"/><path d="M17 8l3 3-4 1"/><circle cx="8" cy="19" r="1.2"/><circle cx="13" cy="19" r="1.2"/></svg>',
  title: { ar: 'البوتستراب: بنعيد السحب من عيّنتنا', en: 'The bootstrap: resampling your own sample' },
  subtitle: { ar: 'خطأ معياري بدون معادلة', en: 'A standard error without a formula' },
  card: {
    ar: 'من نفس العيّنة الصغيرة، اسحب بالتكرار 2000 مرة: توزيع المتوسطات بيطلع، وتوزيع الوسيط أعرض منه.',
    en: 'From one small sample, resample 2,000 times: the spread of means appears, and the median turns out wider than the mean.'
  },
  fact: {
    ar: 'البوتستراب (Efron 1979) بيعامل العيّنة كأنها المجتمع: يسحب منها n قيمة بالإرجاع، ويحسب الإحصاء، ويكرر ده B مرة. توزيع الإحصاءات الناتجة بيقدّر التوزيع العيّني بدون أي افتراض عن شكل المجتمع. للوسيط فايدة خاصة: مفيش معادلة بسيطة لخطئه المعياري، والبوتستراب بيديه مباشرة. القيود: العيّنة لازم تكون ممثلة (البوتستراب ما بيصلّحش تحيّزًا)، والأرقام المتطرفة بتضخّم النتيجة، والعيّنات الصغيرة جدًا (أقل من 10) بتدّي تقديرًا متفائلًا.',
    en: 'The bootstrap (Efron 1979) treats the sample as if it were the population: draw n values with replacement, compute the statistic, repeat B times. The spread of those statistics estimates the sampling distribution without assuming a shape. For the median it is especially useful, since there is no simple formula for its standard error. The limits: the sample must be representative (the bootstrap does not fix bias), outliers inflate the result, and very small samples (under about 10) give an optimistic estimate.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد حجم العيّنة وشوف عرض التوزيعين بيضيق. لاحظ إن الوسيط دايمًا أعرض من المتوسط.',
    en: '<b>Try this:</b> raise the sample size and both spreads narrow, with the median always wider than the mean.'
  },
  schematic: false,
  source: { label: 'Bootstrap (Efron 1979), Annals of Statistics 7:1–26', url: 'https://en.wikipedia.org/wiki/Bootstrapping_(statistics)' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 30, B = 2000;
    var mMeanSE = api.metric({ label: { ar: 'خطأ المتوسط (بوتستراب)', en: 'SE of mean (bootstrap)' } });
    var mMedSE = api.metric({ label: { ar: 'خطأ الوسيط', en: 'SE of median' } });
    var mFormula = api.metric({ label: { ar: 's/√n للمقارنة', en: 's/√n for comparison' } });
    var mRatio = api.metric({ label: { ar: 'الوسيط ÷ المتوسط', en: 'median ÷ mean' }, unit: '×' });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة الأصلية n', en: 'Original sample n' }, min: 8, max: 200, step: 2, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      // عيّنة أصلية ملتوية (لوغاريتمية طبيعية) — البوتستراب بيشتغل مع أي شكل.
      var r0 = S.rng(3300), sample = [];
      for (var i = 0; i < n; i++) sample.push(Math.exp(2.6 + 0.6 * r0.normal()));

      var r = S.rng(3301), means = [], meds = [];
      for (var b = 0; b < B; b++) {
        var s = 0, arr = [];
        for (var j = 0; j < n; j++) { var v = sample[r.int(n)]; arr.push(v); s += v; }
        means.push(s / n);
        meds.push(S.median(arr));
      }
      var seM = S.sd(means), seD = S.sd(meds);
      mMeanSE.set(seM.toFixed(1)); mMedSE.set(seD.toFixed(1));
      mFormula.set((S.sd(sample) / Math.sqrt(n)).toFixed(1));
      mRatio.set((seD / seM).toFixed(2));
      mMedSE.tone(D.C.amber);

      var lo = Math.min.apply(null, meds), hi = Math.max.apply(null, meds);
      var bins = 50, h1 = S.histogram(means, bins, lo, hi), h2 = S.histogram(meds, bins, lo, hi);
      var maxC = Math.max(Math.max.apply(null, h1.counts), Math.max.apply(null, h2.counts));
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: maxC * 1.18, pad: { l: 44, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, maxC * 1.18, 4), function (v) { return String(Math.round(v)); });
      D.axes(p);
      var wpx = Math.max(1.5, (p.x1 - p.x0) / bins - 1.2);
      var centers = h1.counts.map(function (c, i2) { return h1.lo + (i2 + 0.5) * h1.w; });
      D.bars(p, centers, h1.counts, { wPx: wpx, color: 'rgba(55,214,194,0.6)' });
      D.bars(p, centers, h2.counts, { wPx: wpx * 0.5, color: 'rgba(247,178,63,0.75)' });
      D.vline(p, S.mean(sample), { color: D.C.teal });
      D.legend(p, [
        { label: api.t('متوسطات البوتستراب', 'bootstrap means'), color: 'rgba(55,214,194,0.85)' },
        { label: api.t('وسائط البوتستراب', 'bootstrap medians'), color: 'rgba(247,178,63,0.9)' }
      ], { x: p.x0 + 6, y: p.y1 + 10 });
      D.gridX(p, D.niceTicks(lo, hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x1, p.y1 + 4, api.t('2,000 إعادة سحب', '2,000 resamples'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> البوتستراب بياخد عيّنة واحدة ويعمل منها توزيعًا — أداة قوية للوسيط وأي إحصاء معقّد، بشرط إن العيّنة نفسها ممثلة.',
      '<b>Takeaway:</b> the bootstrap turns one sample into a distribution — powerful for the median and any awkward statistic, provided the sample itself is representative.'));

    api.onRedraw(draw);
    draw();
  }
});
