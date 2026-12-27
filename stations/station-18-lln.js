// ==========================================================================
// المحطة 18 — قانون الأعداد الكبيرة
// الفكرة: متوسط العيّنة بيقرب من الاحتمال الحقيقي كل ما n تكبر، لكن بمعدل
// بطيء: الخطأ المعياري = √(p(1−p)/n)، فمضاعفة الدقة بتطلب 4 أضعاف العيّنة.
// المحاكاة: 20,000 رمية عملة ببذرة ثابتة، ونرسم النسبة التراكمية.
// الأرقام: عند n=100 الخطأ المعياري 0.05، وعند 10,000 = 0.005.
// المرجع: قانون الأعداد الكبيرة (بيرنولي)؛ والخطأ المعياري للنسبة.
// ==========================================================================
LAB.define({
  id: 'lln', num: 18,
  category: 'probability',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 8c4-4 6 8 9 4s5-6 9-2"/><path d="M3 20h18"/><path d="M3 4v16"/></svg>',
  title: { ar: 'قانون الأعداد الكبيرة: النسبة بتستقر، بس ببطء', en: 'The law of large numbers: it settles, slowly' },
  subtitle: { ar: 'التقارب والخطأ المعياري', en: 'Convergence and standard error' },
  card: {
    ar: 'حرّك n وشوف النسبة التراكمية بتهدى ناحية 0.5. لكن عشان تنصّف الخطأ لازم تزوّد العيّنة أربع مرات.',
    en: 'Move n and watch the running proportion settle towards 0.5. Halving the error costs four times the sample.'
  },
  fact: {
    ar: 'قانون الأعداد الكبيرة بيقول إن متوسط العيّنة بيقرب من المتوقع كل ما n تكبر (بشرط استقلال الرميات وتوزيع واحد). لكن «بيقرب» مش معناه إنه بيوصل بسرعة: الخطأ المعياري للنسبة = √(p(1−p)/n)، فعند p=0.5 وn=100 هو 0.05، وعند n=10,000 هو 0.005. عشان تنصّف الخطأ لازم n تبقى 4 أضعاف، وعشان تقلله 10 مرات لازم 100 ضعف. والقانون ما بيقولش إن الانحراف مؤقت و«لازم يتعوّض» — ده وهم المقامر.',
    en: 'The law of large numbers says the sample mean approaches the expected value as n grows, provided the draws are independent and identically distributed. "Approaches" is not "arrives quickly": the standard error of a proportion is √(p(1−p)/n), which is 0.05 at n=100 and 0.005 at n=10,000. Halving the error needs four times the sample; a tenfold reduction needs a hundred times. And the law never says a deviation is "due" to be repaid — that is the gambler’s fallacy.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> عند n = 100 الخطأ 0.05، وعند 400 بيبقى 0.025، وعند 1600 بيبقى 0.0125 — كل مضاعفة عيّنة بتحسّن الدقة 1.4 مرة بس.',
    en: '<b>Try this:</b> the error is 0.05 at n=100, 0.025 at 400, 0.0125 at 1600: each doubling of the sample improves accuracy by only 1.41.'
  },
  schematic: false,
  source: { label: 'Law of large numbers (Bernoulli); standard error of a proportion', url: 'https://en.wikipedia.org/wiki/Law_of_large_numbers' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.48 });

    var MAXN = 20000, n = 200;
    // 20,000 رمية عملة ببذرة ثابتة، ونحسب النسبة التراكمية مرة واحدة.
    var running = [0];
    (function () {
      var r = S.rng(50505), hits = 0;
      for (var i = 1; i <= MAXN; i++) { if (r() < 0.5) hits++; running.push(hits / i); }
    })();

    var mProp = api.metric({ label: { ar: 'النسبة عند n', en: 'Proportion at n' } });
    var mDev = api.metric({ label: { ar: 'الانحراف عن 0.5', en: 'Off 0.5' } });
    var mSE = api.metric({ label: { ar: 'الخطأ المعياري', en: 'Standard error' } });
    var mBand = api.metric({ label: { ar: 'نطاق ±2SE', en: '±2SE band' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد الرميات n (لوغاريتمي)', en: 'Flips n (log scale)' }, min: 1, max: 4.3, step: 0.01, value: Math.log10(n),
      format: function (v) { return String(Math.round(Math.pow(10, v))); },
      oninput: function (v) { n = Math.max(1, Math.round(Math.pow(10, v))); draw(); }
    });

    function draw() {
      var prop = running[Math.min(n, MAXN)];
      var se = Math.sqrt(0.25 / n);
      mProp.set(prop.toFixed(4));
      mDev.set((Math.abs(prop - 0.5) * 100).toFixed(2) + '%');
      mSE.set(se.toFixed(4));
      mBand.set('±' + (2 * se).toFixed(3));

      // المحور الأفقي لوغاريتمي: من 1 لـ 20,000، عشان الفرق بين 100 و10,000 يبان.
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 4.3, ymin: 0.2, ymax: 0.8, pad: { l: 46, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, [0.3, 0.4, 0.5, 0.6, 0.7], function (v) { return v.toFixed(1); });
      D.axes(p);

      // نطاق ±2 خطأ معياري حول 0.5
      var bandTop = [], bandBot = [], xs = [];
      for (var e = 0; e <= 4.3; e += 0.05) {
        var nn = Math.pow(10, e);
        xs.push(e); bandTop.push(0.5 + 2 * Math.sqrt(0.25 / nn)); bandBot.push(0.5 - 2 * Math.sqrt(0.25 / nn));
      }
      D.line(p, xs, bandTop, { color: 'rgba(55,214,194,0.35)', width: 1.2, dash: [4, 4] });
      D.line(p, xs, bandBot, { color: 'rgba(55,214,194,0.35)', width: 1.2, dash: [4, 4] });
      D.hline(p, 0.5, { color: 'rgba(247,178,63,0.8)', label: '0.5' });

      // النسبة التراكمية: نقطة لكل قوة عشرية تقريبًا (كل 200 رمية) لتبقى سريعة
      var lx = [], ly = [];
      for (var i = 1; i <= MAXN; i += Math.max(1, Math.floor(i / 200))) {
        lx.push(Math.log10(i)); ly.push(running[i]);
      }
      D.line(p, lx, ly, { color: D.C.teal, width: 1.8 });
      D.vline(p, Math.log10(n), { color: D.C.amber, label: 'n = ' + api.fmt(n) });
      D.gridX(p, [0, 1, 2, 3, 4], function (v) { return api.fmt(Math.pow(10, v)); });
      D.note(p, p.x1, p.y1 + 4, api.t('الخطوط المتقطعة = نطاق ±2 خطأ معياري', 'dashed = ±2 standard errors'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> النسبة بتستقر عند الحقيقة، لكن الدقة بتتحسّن بالجذر التربيعي لـ n. عيّنة أكبر 4 مرات = خطأ نص.',
      '<b>Takeaway:</b> the proportion settles on the truth, but precision improves with the square root of n: four times the sample halves the error.'));

    api.onRedraw(draw);
    draw();
  }
});
