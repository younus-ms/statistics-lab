// ==========================================================================
// المحطة 05 — عرض الخانة في المدرّج
// الفكرة: شكل التوزيع بيتغيّر مع عرض الخانة. خانات قليلة بتخفي التفاصيل،
// وخانات كتير بتطلّع قمم وهمية من الضوضاء. فيه قاعدتان شائعتان للاختيار:
// Sturges: k = ⌈log2(n) + 1⌉، وFreedman–Diaconis: العرض = 2·IQR·n^(−1/3).
// المرجع: NIST/SEMATECH 1.3.5.4 (Histogram)، وSturges (1926)،
// وFreedman & Diaconis (1981).
// ==========================================================================
LAB.define({
  id: 'histogram-bins', num: 5,
  category: 'descriptive',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 20V12h4v8M8 20V7h4v13M12 20V10h4v10M16 20V4h4v16"/></svg>',
  title: { ar: 'عدد الخانات: الشكل اللي بتختاره قبل ما تشوف البيانات', en: 'How many bins: the shape you choose before you look' },
  subtitle: { ar: 'المدرّج التكراري وقواعد عرض الخانة', en: 'Histograms and bin-width rules' },
  card: {
    ar: 'نفس الـ 400 قيمة: بخانات قليلة تبان قمة واحدة، وبخانات كتير تبان خمس قمم. مفيش شكل «صح» — فيه عرض خانة مبرَّر.',
    en: 'The same 400 values: a few bins show one hump, many bins show five. No shape is "correct", but a bin width can be justified.'
  },
  fact: {
    ar: 'المدرّج بيقسّم المدى لخانات متساوية ويعدّ القيم في كل خانة، فعدد الخانات k بيحدد شكل التوزيع اللي بتشوفه. قاعدة Sturges (1926) اختارت k = log2(n) + 1 لتوزيع طبيعي، وبتدي 9 خانات لـ 400 قيمة. قاعدة Freedman–Diaconis بتعتمد على البيانات نفسها: عرض الخانة = 2·IQR·n^(−1/3)، وهي أعدل مع التوزيعات الملتوية والقيم الشاذة. القاعدة العملية: جرّب عرضين أو تلاتة، ولو الشكل اتغيّر كتير مع تغيير بسيط في العرض، فالقمم اللي شايفها ضوضاء مش بنية.',
    en: 'A histogram cuts the range into equal bins and counts what falls in each, so the bin count k decides the shape you see. Sturges (1926) chose k = log2(n) + 1 for normal data, giving 9 bins at n = 400. Freedman–Diaconis uses the data itself: width = 2·IQR·n^(−1/3), which behaves better with skew and outliers. The working rule: try two or three widths, and if the shape changes a lot under a small change, the peaks are noise rather than structure.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> ابدأ من 8 خانات وزوّد لحد 60 — شوف أول ما القمم الوهمية تظهر، وقارن بعرض Freedman–Diaconis.',
    en: '<b>Try this:</b> start at 8 bins and climb to 60 to see the phantom peaks appear, then compare with the Freedman–Diaconis width.'
  },
  schematic: false,
  source: { label: 'Sturges (1926); Freedman & Diaconis (1981), Z. Wahrsch. Verw. Gebiete 57:453', url: 'https://en.wikipedia.org/wiki/Histogram' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    // 400 قيمة من خليط توزيعين طبيعيين: 62 عند 60 و338 عند 78 — خليط غير متساوٍ
    // عشان يبان إن الشكل بيتغيّر مع عدد الخانات (بذرة ثابتة).
    var data = [];
    (function () {
      var r = S.rng(20260101);
      for (var i = 0; i < 62; i++) data.push(60 + 4.5 * r.normal());
      for (var j = 0; j < 338; j++) data.push(78 + 4.0 * r.normal());
    })();

    var bins = 8;
    var mWidth = api.metric({ label: { ar: 'عرض الخانة', en: 'Bin width' } });
    var mSturges = api.metric({ label: { ar: 'خانات Sturges', en: 'Sturges bins' } });
    var mFD = api.metric({ label: { ar: 'عرض Freedman–Diaconis', en: 'FD width' } });
    var mPeaks = api.metric({ label: { ar: 'عدد القمم الظاهرة', en: 'Visible peaks' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد الخانات', en: 'Number of bins' }, min: 3, max: 60, step: 1, value: bins,
      format: function (v) { return String(v); }, oninput: function (v) { bins = v; draw(); }
    });

    function draw() {
      var lo = Math.min.apply(null, data), hi = Math.max.apply(null, data);
      var hg = S.histogram(data, bins, lo, hi);
      var sturges = Math.ceil(Math.log2(data.length) + 1);
      var fdW = 2 * S.iqr(data) * Math.pow(data.length, -1 / 3);
      mWidth.set(hg.w.toFixed(2)); mSturges.set(String(sturges)); mFD.set(fdW.toFixed(2));

      // عدد القمم: عمود أعلى من جيرانه المباشرين.
      var peaks = 0;
      for (var i = 1; i < hg.counts.length - 1; i++)
        if (hg.counts[i] > hg.counts[i - 1] && hg.counts[i] > hg.counts[i + 1] && hg.counts[i] > 0) peaks++;
      mPeaks.set(String(peaks)); mPeaks.tone(peaks > 2 ? D.C.red : D.C.green);

      var maxC = Math.max.apply(null, hg.counts);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: maxC * 1.12, pad: { l: 42, r: 16, t: 18, b: 36 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, maxC * 1.12, 4), function (v) { return String(Math.round(v)); });
      D.axes(p);
      var wpx = Math.max(1.5, (p.x1 - p.x0) / bins - 1.2);
      var centers = hg.counts.map(function (c, k) { return hg.lo + (k + 0.5) * hg.w; });
      D.bars(p, centers, hg.counts, { wPx: wpx, color: 'rgba(154,140,248,0.6)', stroke: 'rgba(154,140,248,0.9)' });
      D.gridX(p, D.niceTicks(lo, hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x0, p.y1 + 4, api.t('قيمة القياس', 'measured value'), { size: 10 });
      D.note(p, p.x1, p.y1 + 4, api.t('n = 400', 'n = 400'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> عدد الخانات قرار بتحسبه (Sturges أو Freedman–Diaconis)، مش ذوق. غيّره وشوف الشكل بيثبت ولا بيتفكك.',
      '<b>Takeaway:</b> the bin count is a computed decision (Sturges or Freedman–Diaconis), not taste. Change it and see whether the shape holds or falls apart.'));

    api.onRedraw(draw);
    draw();
  }
});
