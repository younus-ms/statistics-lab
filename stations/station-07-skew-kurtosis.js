// ==========================================================================
// المحطة 07 — الالتواء والتفرطح
// الفكرة: المتوسط والانحراف ما بيوصفوش شكل التوزيع. الالتواء بيقيس الميل
// (الذيل الأطول)، والتفرطح بيقيس ثقل الذيول. المحطة بتخلط بين توزيع طبيعي
// وتوزيع أسي بوزن متغيّر، فالأرقام بتتحرك بين القيمتين المعروفتين.
// الأرقام المرجعية: الطبيعي: التواء 0، تفرطح زائد 0.
// الأسي: التواء 2، تفرطح زائد 6. (NIST/SEMATECH 1.3.5.11 و1.3.6.6.18)
// ==========================================================================
LAB.define({
  id: 'skew-kurtosis', num: 7,
  category: 'descriptive',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20c5 0 4-14 9-14s3 8 9 8"/><path d="M3 20h18"/></svg>',
  title: { ar: 'الالتواء والتفرطح: وصف الشكل مش وصف المركز', en: 'Skew and kurtosis: describing shape, not centre' },
  subtitle: { ar: 'عزوم التوزيع', en: 'Distribution moments' },
  card: {
    ar: 'حرّك وزن المكوّن الأسي: الالتواء بيطلع من 0 لـ 2، والتفرطح من 0 لـ 6، والمتوسط بيسابق الوسيط.',
    en: 'Slide the weight of the exponential component: skew climbs from 0 to 2, kurtosis from 0 to 6, and the mean runs away from the median.'
  },
  fact: {
    ar: 'الالتواء (skewness) هو العزم الثالث المعياري: m3/m2^1.5. موجب = ذيل طويل على اليمين (دخول، زمن خدمة، أسعار)، سالب = ذيل على الشمال. التفرطح (kurtosis) هو العزم الرابع المعياري ناقص 3، فبيبقى صفر للطبيعي؛ موجب = ذيول أثقل من الطبيعي (مخاطر، عوائد مالية)، سالب = ذيول أخف. القيم المعروفة: الطبيعي (0, 0)، الأسي (2, 6)، المنتظم (−1.2, −1.2). والعلاقة العملية: كل ما الالتواء يزيد، المسافة بين المتوسط والوسيط تزيد، لأن المتوسط هو اللي بيتسحب.',
    en: 'Skewness is the standardised third moment, m3/m2^1.5: positive means a long right tail (income, service times, prices), negative a left tail. Kurtosis is the standardised fourth moment minus 3, so normal data sits at 0; positive means heavier tails than normal (market returns, risk), negative lighter tails. Known values: normal (0, 0), exponential (2, 6), uniform (−1.2, −1.2). The practical link: as skew rises, the gap between mean and median rises, because the mean is what gets pulled.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الخليط 0% (طبيعي) وشوف (0, 0)، بعدين 100% (أسي) وشوف (2, 6).',
    en: '<b>Try this:</b> set the mixture to 0% (normal) and read (0, 0), then 100% (exponential) and read (2, 6).'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.5.11 — Measures of Skewness and Kurtosis', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda35b.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.48 });

    // 1200 قيمة: وزن w من التوزيع الأسي (متوسط 1) و(1−w) من الطبيعي (متوسط 1).
    // الاتنين بنفس المتوسط، فالفرق في الشكل بس.
    var w = 0.5;

    var mSkew = api.metric({ label: { ar: 'الالتواء', en: 'Skewness' } });
    var mKurt = api.metric({ label: { ar: 'التفرطح الزائد', en: 'Excess kurtosis' } });
    var mGap = api.metric({ label: { ar: 'المتوسط − الوسيط', en: 'Mean − median' } });
    var mMed = api.metric({ label: { ar: 'الوسيط', en: 'Median' } });

    api.ui.slider(api.panel, {
      label: { ar: 'وزن المكوّن الأسي', en: 'Weight of exponential part' }, min: 0, max: 1, step: 0.05, value: w,
      format: function (v) { return Math.round(v * 100) + '%'; }, oninput: function (v) { w = v; draw(); }
    });

    // نبني القيم مرة واحدة ببذرة ثابتة: 1200 قيمة أساسية لكل مكوّن،
    // وكل تغيير في الوزن بياخد نفس الترتيب من كل مكوّن.
    var r = S.rng(20260707), ex = [], nm = [];
    for (var i = 0; i < 1200; i++) { ex.push(1 + (-Math.log(1 - r()))); nm.push(1 + r.normal() * 0.6); }

    function draw() {
      var k = Math.round(1200 * w);
      var data = ex.slice(0, k).concat(nm.slice(0, 1200 - k));
      var sk = S.skew(data), ku = S.kurt(data), med = S.median(data), mean = S.mean(data);
      mSkew.set(sk.toFixed(2)); mKurt.set(ku.toFixed(2));
      mGap.set((mean - med).toFixed(3)); mMed.set(med.toFixed(2));
      mSkew.tone(sk > 0.5 ? D.C.amber : D.C.green);

      var lo = Math.min.apply(null, data), hi = Math.min(8, Math.max.apply(null, data));
      var bins = 40, hg = S.histogram(data, bins, lo, hi);
      var maxC = Math.max.apply(null, hg.counts);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: maxC * 1.12, pad: { l: 42, r: 16, t: 22, b: 36 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, maxC * 1.12, 4), function (v) { return String(Math.round(v)); });
      D.axes(p);
      var wpx = Math.max(1.5, (p.x1 - p.x0) / bins - 1.2);
      var centers = hg.counts.map(function (c, i2) { return hg.lo + (i2 + 0.5) * hg.w; });
      D.bars(p, centers, hg.counts, { wPx: wpx, color: 'rgba(154,140,248,0.55)' });
      D.vline(p, mean, { color: D.C.amber, width: 2 });
      D.vline(p, med, { color: D.C.teal, width: 2 });
      D.legend(p, [
        { label: api.t('المتوسط', 'mean'), color: D.C.amber },
        { label: api.t('الوسيط', 'median'), color: D.C.teal }
      ], { x: p.x1 - 110, y: p.y1 + 10 });
      D.gridX(p, D.niceTicks(lo, hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x1, p.y1 + 4, api.t('القيمة', 'value'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الالتواء بيقولك ناحية الذيل، والتفرطح بيقولك ثقل الذيل. الاتنين لازم يتقالوا مع المتوسط، وإلا الوصف ناقص.',
      '<b>Takeaway:</b> skew says which side the tail is on, kurtosis says how heavy it is. Quote both with the mean or the description is incomplete.'));

    api.onRedraw(draw);
    draw();
  }
});
