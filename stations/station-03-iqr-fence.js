// ==========================================================================
// المحطة 03 — السياج الربيعي 1.5×IQR
// الفكرة: قاعدة توكي لاكتشاف القيم الشاذة: أي قيمة تبعد عن Q1/Q3 بأكثر من
// 1.5 × المدى الربيعي تعتبر شاذة. المحطة بتحرّك مضاعف السياج وبتحرّك القيم
// الشاذة نفسها، وبتعدّ اللي بيتكشف.
// الأرقام: IQR = Q3 − Q1، السياج العلوي = Q3 + k·IQR، السفلي = Q1 − k·IQR.
// في التوزيع الطبيعي 1.5×IQR ≈ 2.7σ، فبيتكشف حوالي 0.7% من القيم.
// المرجع: NIST/SEMATECH 1.3.5.6 (Box Plot) وTukey 1977.
// ==========================================================================
LAB.define({
  id: 'iqr-fence', num: 3,
  category: 'descriptive',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="7" y="9" width="10" height="6" rx="1"/><path d="M3 12h4M17 12h4M7 9V7M17 9V7"/><circle cx="21" cy="12" r="1"/></svg>',
  title: { ar: 'الصندوق والسياج: إزاي نكتشف قيمة شاذة؟', en: 'Box plot and the fence: how is an outlier flagged?' },
  subtitle: { ar: 'المدى الربيعي وقاعدة 1.5×IQR', en: 'IQR and the 1.5×IQR rule' },
  card: {
    ar: 'الصندوق بياخد أنصاف البيانات، والسياج بيتمدّد 1.5 مرة المدى الربيعي. حرّك المضاعف وشوف كام نقطة بتخرج بره.',
    en: 'The box holds the middle half of the data; the fence stretches 1.5 interquartile ranges beyond it. Slide the multiplier and watch points fall outside.'
  },
  fact: {
    ar: 'الربيع الأول Q1 هو القيمة اللي تحتها 25% من البيانات، والثالث Q3 اللي تحته 75%، والمدى الربيعي IQR = Q3 − Q1 بيحتوي على النص الأوسط من البيانات، فهو مقياس تشتت مقاوم للقيم الشاذة. قاعدة توكي بتمد السياج لحد Q3 + 1.5·IQR (وQ1 − 1.5·IQR تحته) وأي قيمة بره السياج تتعلم كشاذة. المضاعف 1.5 مش سحري: في التوزيع الطبيعي بيوافق تقريبًا ±2.7σ، يعني بيكشف حوالي 0.7% من القيم الطبيعية؛ لو زوّدته لـ 3 بتوصل ±4σ وتكشف أقل، ولو قلّلته لـ 1 بتكشف 4.5% وتغرق في إنذارات كاذبة.',
    en: 'Q1 is the value with 25% of the data below it, Q3 the one with 75%, so IQR = Q3 − Q1 holds the middle half and is a spread measure that outliers cannot inflate. Tukey’s rule extends the fence to Q3 + 1.5·IQR (and Q1 − 1.5·IQR below), and anything outside is flagged. The 1.5 is not magic: under normality it corresponds to about ±2.7σ and flags roughly 0.7% of clean data; at 3 it reaches ±4σ and flags less, at 1 it flags about 4.5% and drowns you in false alarms.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي المضاعف 1.5 وعدد القيم الشاذة 0 — هتلاقي كام نقطة طبيعية بتتكشف غلط. بعدين زوّد الشاذة لـ 4 وشوف العدّ.',
    en: '<b>Try this:</b> set the multiplier to 1.5 with zero planted outliers and count the clean points still flagged. Then add four planted outliers and watch the count.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.3.7 — Box Plot; Tukey (1977) Exploratory Data Analysis', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/boxplot.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.42 });

    // 60 قيمة "طبيعية" من توزيع طبيعي متوسطه 70 وانحرافه 8 (بذرة ثابتة).
    var rnd = S.rng(21), clean = [];
    for (var i = 0; i < 60; i++) clean.push(70 + 8 * rnd.normal());

    var kMult = 1.5, nOut = 2, outDist = 3.2;

    var mQ1 = api.metric({ label: { ar: 'Q1', en: 'Q1' } });
    var mQ3 = api.metric({ label: { ar: 'Q3', en: 'Q3' } });
    var mIQR = api.metric({ label: { ar: 'IQR', en: 'IQR' } });
    var mFlag = api.metric({ label: { ar: 'نقط بره السياج', en: 'Points outside' } });

    api.ui.slider(api.panel, {
      label: { ar: 'مضاعف السياج k', en: 'Fence multiplier k' }, min: 0.5, max: 4, step: 0.5, value: kMult,
      format: function (v) { return v.toFixed(1) + '×IQR'; }, oninput: function (v) { kMult = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'قيم شاذة مضافة', en: 'Planted outliers' }, min: 0, max: 6, step: 1, value: nOut,
      format: function (v) { return String(v); }, oninput: function (v) { nOut = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'بعد الشاذة (بعدد σ)', en: 'Outlier distance (σ)' }, min: 2, max: 8, step: 0.5, value: outDist,
      format: function (v) { return v.toFixed(1) + 'σ'; }, oninput: function (v) { outDist = v; draw(); }
    });

    function draw() {
      var data = clean.slice();
      // الشواذ المزروعة: فوق المتوسط بمسافة مضاعفة للانحراف المعياري.
      for (var j = 0; j < nOut; j++) data.push(70 + outDist * 8 + j * 1.5);

      var q1 = S.quantile(data, 0.25), q3 = S.quantile(data, 0.75), iqr = q3 - q1;
      var hiF = q3 + kMult * iqr, loF = q1 - kMult * iqr;
      var flagged = data.filter(function (v) { return v > hiF || v < loF; }).length;
      mQ1.set(q1.toFixed(1)); mQ3.set(q3.toFixed(1)); mIQR.set(iqr.toFixed(1));
      mFlag.set(String(flagged)); mFlag.tone(flagged ? D.C.red : D.C.green);

      var lo = Math.min.apply(null, data) - 2, hi = Math.max.apply(null, data) + 2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: 1, pad: { l: 18, r: 18, t: 34, b: 44 } });
      D.bg(p);
      var midY = (p.y0 + p.y1) / 2;

      // السياجان
      D.vline(p, hiF, { color: 'rgba(247,178,63,0.85)', dash: [3, 3] });
      D.vline(p, loF, { color: 'rgba(247,178,63,0.85)', dash: [3, 3] });
      D.note(p, p.X(hiF), p.y1 + 2, api.t('سياج علوي', 'upper fence'), { align: 'center', color: D.C.amber, size: 10 });
      D.note(p, p.X(loF), p.y1 + 2, api.t('سياج سفلي', 'lower fence'), { align: 'center', color: D.C.amber, size: 10 });

      // الصندوق: من Q1 لـ Q3 بارتفاع بسيط، والوسيط خط جوه.
      var boxH = 46;
      D.box(p, p.X(q1), midY - boxH / 2, Math.max(2, p.X(q3) - p.X(q1)), boxH, { fill: 'rgba(55,214,194,0.16)', stroke: 'rgba(55,214,194,0.75)', radius: 4 });
      D.seg(p, p.X(S.median(data)), midY - boxH / 2, p.X(S.median(data)), midY + boxH / 2, { color: D.C.teal, width: 2.5 });

      // الشوارب: لأبعد قيمة داخل السياج من كل ناحية.
      var inside = data.filter(function (v) { return v >= loF && v <= hiF; });
      var wLo = Math.min.apply(null, inside), wHi = Math.max.apply(null, inside);
      D.seg(p, p.X(wLo), midY, p.X(q1), midY, { color: 'rgba(55,214,194,0.8)', width: 1.6 });
      D.seg(p, p.X(q3), midY, p.X(wHi), midY, { color: 'rgba(55,214,194,0.8)', width: 1.6 });

      // النقط: الشاذة بالأحمر فوق الخط، والباقي رمادي تحته.
      var jr = S.rng(7);
      data.forEach(function (v) {
        var out = v > hiF || v < loF;
        var y = midY + (out ? -boxH / 2 - 16 : boxH / 2 + 16) + (jr() - 0.5) * 12;
        D.box(p, p.X(v) - 2.6, y - 2.6, 5.2, 5.2, { fill: out ? 'rgba(239,100,114,0.95)' : 'rgba(147,166,192,0.5)', radius: 3 });
      });

      D.gridX(p, D.niceTicks(lo, hi, 6), function (v) { return v.toFixed(0); });
      D.note(p, p.x0, p.y0 + 34, api.t('قيمة القياس', 'measured value'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الصندوق مقاوم والقاعدة ثابتة، لكن المضاعف اختيار: صغير = إنذارات كاذبة، كبير = شواذ بتعدّي.',
      '<b>Takeaway:</b> the box resists outliers and the rule is fixed, but the multiplier is a choice: small means false alarms, large lets real outliers through.'));

    api.onRedraw(draw);
    draw();
  }
});
