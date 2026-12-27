// ==========================================================================
// المحطة 29 — هامش الخطأ وحجم العيّنة
// الفكرة: هامش الخطأ = z × σ/√n. عشان تنصّف الهامش لازم أربع أضعاف العيّنة.
// المحطة بتحرّك مستوى الثقة وσ وn، وبتحسب الهامش وn اللازمة لهامش مستهدف.
// الأرقام: 95% وσ=10 وn=100 ← ±1.96؛ وn=400 ← ±0.98.
// المرجع: هامش الخطأ لفاصل ثقة المتوسط؛ z = 1.96 عند 95%.
// ==========================================================================
LAB.define({
  id: 'margin-error', num: 29,
  category: 'sampling',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 12h18"/><path d="M12 8v8M7 10v4M17 10v4"/></svg>',
  title: { ar: 'هامش الخطأ: الدقة بتتكلف عيّنة أكبر', en: 'Margin of error: precision costs sample size' },
  subtitle: { ar: 'حجم العيّنة المطلوب', en: 'Sample-size planning' },
  card: {
    ar: 'حدد هامشًا مستهدفًا وشوف n المطلوبة: تنصيف الهامش = 4 أضعاف العيّنة، وتقليله للعُشر = 100 ضعف.',
    en: 'Set a target margin and read the sample it needs: halving the margin costs four times the sample, a tenth of it costs a hundred times.'
  },
  fact: {
    ar: 'هامش الخطأ لفاصل ثقة المتوسط = z × σ/√n، حيث z = 1.645 عند 90%، و1.96 عند 95%، و2.576 عند 99%. فالعيّنة اللازمة = (z·σ/هامش الخطأ)². النتيجة غير بديهية: الدقة بتتحسن بالجذر التربيعي، فنص الهامش بيحتاج 4 أضعاف العيّنة، وثلثه 9 أضعاف. وكمان مستوى الثقة بيغلي: الانتقال من 95% لـ 99% بيزوّد n بحوالي 73% لنفس الهامش. ده سبب إن استطلاعات الرأي بتوقف عند ±3% بحجم عيّنة حوالي 1000.',
    en: 'The margin of error for a mean is z × σ/√n, with z = 1.645 at 90%, 1.96 at 95% and 2.576 at 99%. The sample needed is (z·σ/margin)². The result is counter-intuitive: precision improves with the square root, so halving the margin needs four times the sample and a third of it needs nine times. Confidence also costs: moving from 95% to 99% raises the required n by about 73% at the same margin. That is why opinion polls stop at ±3% with roughly 1,000 respondents.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الهامش المستهدف 3% عند 95% — العيّنة المطلوبة حوالي 1067، وهو رقم الاستطلاعات المعتاد.',
    en: '<b>Try this:</b> set a 3% target at 95% and the sample lands near 1,067, the familiar polling number.'
  },
  schematic: false,
  source: { label: 'Margin of error and sample-size planning; z = 1.96 at 95%', url: 'https://en.wikipedia.org/wiki/Margin_of_error' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var conf = 0.95, sigma = 10, n = 100, target = 3;
    var mMargin = api.metric({ label: { ar: 'هامش الخطأ', en: 'Margin of error' } });
    var mZ = api.metric({ label: { ar: 'z للثقة', en: 'z for the level' } });
    var mNeed = api.metric({ label: { ar: 'n لهامش 3%', en: 'n for a 3% margin' } });
    var mRatio = api.metric({ label: { ar: 'n الحالية ÷ المطلوبة', en: 'current n ÷ needed' }, unit: '×' });

    api.ui.segmented(api.panel, {
      label: { ar: 'مستوى الثقة', en: 'Confidence level' },
      options: [
        { value: '0.9', label: { ar: '90%', en: '90%' } },
        { value: '0.95', label: { ar: '95%', en: '95%' } },
        { value: '0.99', label: { ar: '99%', en: '99%' } }
      ],
      value: '0.95', onchange: function (v) { conf = Number(v); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الانحراف σ', en: 'Population sd σ' }, min: 1, max: 30, step: 1, value: sigma,
      format: function (v) { return String(v); }, oninput: function (v) { sigma = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 4, max: 4000, step: 4, value: n,
      format: function (v) { return api.fmt(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الهامش المستهدف (وحدات)', en: 'Target margin (units)' }, min: 0.5, max: 10, step: 0.5, value: target,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { target = v; draw(); }
    });

    function draw() {
      var z = S.normalInv(1 - (1 - conf) / 2);
      var moe = z * sigma / Math.sqrt(n);
      var need = Math.ceil(Math.pow(z * sigma / target, 2));
      mMargin.set(moe.toFixed(2));
      mZ.set(z.toFixed(3));
      mNeed.set(api.fmt(need));
      mRatio.set((n / need).toFixed(2));

      // منحنى الهامش ضد n (مقياس لوغاريتمي للمحور الأفقي)
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 4, ymin: 0, ymax: z * sigma / 2 * 1.1, pad: { l: 50, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, z * sigma / 2 * 1.1, 4), function (v) { return v.toFixed(1); });
      D.axes(p);
      var xs = [], ys = [];
      for (var e = Math.log10(4); e <= 4.001; e += 0.02) { xs.push(e); ys.push(z * sigma / Math.sqrt(Math.pow(10, e))); }
      D.line(p, xs, ys, { color: D.C.teal, width: 2.4 });
      D.vline(p, Math.log10(n), { color: D.C.amber, label: 'n = ' + api.fmt(n) });
      D.hline(p, target, { color: 'rgba(91,217,122,0.8)', label: api.t('الهدف', 'target') + ' ' + target });
      D.gridX(p, [1, 2, 3, 4], function (v) { return api.fmt(Math.pow(10, v)); });
      D.note(p, p.x0, p.y1 + 4, api.t('الهامش بينزل بجذر n', 'the margin falls with √n'), { size: 10 });
      D.note(p, p.x1, p.y0 + 16, api.t('حجم العيّنة (لوغاريتمي)', 'sample size (log)'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الهامش = z·σ/√n. الدقة بتتكلف تربيعيًا، والثقة بتتكلف كمان — فالتخطيط للعيّنة بيبدأ من الهامش المستهدف مش من الوقت المتاح.',
      '<b>Takeaway:</b> the margin is z·σ/√n. Precision costs quadratically and confidence adds its own premium, so sample planning starts from the target margin, not from the time available.'));

    api.onRedraw(draw);
    draw();
  }
});
