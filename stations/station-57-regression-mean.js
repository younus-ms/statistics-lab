// ==========================================================================
// المحطة 57 — الارتداد نحو المتوسط
// الفكرة: لو اخترت الحالات المتطرفة (أعلى 10%)، قياسها التاني بيقرب من
// المتوسط — بدون أي تدخّل. ده «ارتداد نحو المتوسط».
// الأرقام: مع ارتباط 0.5، المتوقع للقياس التاني = μ + r·(x − μ)؛
// فحالة عند +2σ بتوقع +1σ في المرة الجاية.
// المرجع: regression to the mean (Galton)؛ معادلة التنبؤ.
// ==========================================================================
LAB.define({
  id: 'regression-mean', num: 57,
  category: 'regression',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 12h18" opacity=".5"/><path d="M6 5l4 7-3 7"/><circle cx="18" cy="7" r="1.6"/><circle cx="17" cy="15" r="1.6"/></svg>',
  title: { ar: 'الارتداد نحو المتوسط: ليه «العلاج» بيبان شغال', en: 'Regression to the mean: why "treatment" looks effective' },
  subtitle: { ar: 'القياس التاني بيتقرب', en: 'The second measurement moves closer' },
  card: {
    ar: 'اختار أعلى 10% وشوف قياسهم التاني: بيقرب من المتوسط بلا أي تدخّل — بس لأن الاختيار كان متطرفًا.',
    en: 'Pick the top 10% and look at their next measurement: it moves towards the mean with no intervention at all, because the selection was extreme.'
  },
  fact: {
    ar: 'لو قياسين مرتبطين ببعض لكن مش ارتباطًا كاملًا (r < 1)، فالحالة اللي طلعت متطرفة في القياس الأول بتميل للاقتراب من المتوسط في التاني. التنبؤ الأمثل هو ȳ + r·(x − x̄): عند r=0.5 وحالة عند +2σ، المتوقع +1σ. ده مش «تراجع» ولا «شفاء» — ده رياضيات. وده أصل خطأ شائع في التقييم: تختار أسوأ الحالات، تعمل تدخّلًا، وتلاقي تحسّنًا — والتحسّن كان هيحصل حتى بدون تدخّل. الحل: مجموعة ضابطة، أو تحليل الانحدار للقياسات المتكررة.',
    en: 'When two measurements correlate but not perfectly (r < 1), a case that came out extreme on the first tends to move towards the mean on the second. The best prediction is ȳ + r·(x − x̄): with r=0.5 a case at +2σ is expected at +1σ. That is neither recovery nor decline, it is arithmetic — and it is the root of a common evaluation error: pick the worst cases, intervene, and find improvement that would have happened anyway. The fixes are a control group or a repeated-measures regression.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي r = 0.9: الارتداد ضعيف. خلّيه 0.2: المتطرف بيرجع للمتوسط تقريبًا بالكامل.',
    en: '<b>Try this:</b> at r = 0.9 the pull is weak; at r = 0.2 an extreme case returns almost all the way to the mean.'
  },
  schematic: false,
  source: { label: 'Regression to the mean (Galton); best linear prediction', url: 'https://en.wikipedia.org/wiki/Regression_toward_the_mean' },

  init: function (api) {
    var S = api.D && api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var corr = 0.5, cut = 0.9;
    var mSel = api.metric({ label: { ar: 'متوسط المختارين (أول قياس)', en: 'Selected mean (first)' } });
    var mPred = api.metric({ label: { ar: 'المتوقع في التاني', en: 'Expected second' } });
    var mDrop = api.metric({ label: { ar: 'الارتداد', en: 'Regression' } });
    var mCount = api.metric({ label: { ar: 'عدد المختارين', en: 'Selected count' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الارتباط بين القياسين r', en: 'Correlation between measures r' }, min: 0, max: 0.95, step: 0.05, value: corr,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { corr = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حد الاختيار (المئين)', en: 'Selection cut (percentile)' }, min: 0.5, max: 0.98, step: 0.02, value: cut,
      format: function (v) { return api.t('أعلى ', 'top ') + Math.round((1 - v) * 100) + '%'; }, oninput: function (v) { cut = v; draw(); }
    });

    // 600 حالة، قياسان: X~N(100,15) و Y = 100 + r·(X−100) + ضوضاء.
    var r0 = S.rng(5700), xs = [], ys = [];
    for (var i = 0; i < 600; i++) {
      var x = 100 + 15 * r0.normal();
      xs.push(x);
      ys.push(100 + corr * (x - 100) + 15 * Math.sqrt(Math.max(0, 1 - corr * corr)) * r0.normal());
    }

    function draw() {
      var thr = S.quantile(xs, cut);
      var sel = [];
      for (var i = 0; i < xs.length; i++) if (xs[i] >= thr) sel.push(i);
      var meanSelX = S.mean(sel.map(function (i2) { return xs[i2]; }));
      var meanSelY = S.mean(sel.map(function (i2) { return ys[i2]; }));
      var pred = 100 + corr * (meanSelX - 100);
      mSel.set(meanSelX.toFixed(1)); mPred.set(meanSelY.toFixed(1));
      mDrop.set((meanSelY - meanSelX).toFixed(1)); mCount.set(String(sel.length));
      mPred.tone(D.C.teal);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 40, xmax: 160, ymin: 40, ymax: 160, pad: { l: 46, r: 16, t: 24, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(40, 160, 4), function (v) { return v.toFixed(0); });
      D.gridX(p, D.niceTicks(40, 160, 5), function (v) { return v.toFixed(0); });
      D.axes(p);
      // كل النقط باهتة، والمختارون بلون
      D.scatter(p, xs, ys, { r: 1.8, color: 'rgba(147,166,192,0.28)' });
      D.scatter(p, sel.map(function (i3) { return xs[i3]; }), sel.map(function (i3) { return ys[i3]; }), { r: 2.4, color: 'rgba(247,178,63,0.85)' });
      // خط الهوية وخط الارتداد
      D.line(p, [40, 160], [40, 160], { color: 'rgba(147,166,192,0.5)', width: 1.2, dash: [4, 4] });
      D.line(p, [40, 160], [100 + corr * (40 - 100), 100 + corr * (160 - 100)], { color: D.C.teal, width: 2 });
      D.hline(p, 100, { color: 'rgba(91,217,122,0.7)' });
      D.vline(p, thr, { color: 'rgba(247,178,63,0.7)' });
      // متوسط المختارين ومتوسط قياسهم التاني
      D.box(p, p.X(meanSelX) - 3, p.Y(meanSelX) - 3, 6, 6, { fill: 'rgba(247,178,63,0.95)', radius: 3 });
      D.box(p, p.X(meanSelX) - 3, p.Y(meanSelY) - 3, 6, 6, { fill: 'rgba(55,214,194,0.95)', radius: 3 });
      D.seg(p, p.X(meanSelX), p.Y(meanSelX), p.X(meanSelX), p.Y(meanSelY), { color: D.C.teal, width: 2 });
      D.note(p, p.X(meanSelX) + 8, p.Y((meanSelX + meanSelY) / 2), api.t('ارتداد ', 'pull ') + (meanSelY - meanSelX).toFixed(1), { size: 10, color: D.C.teal });
      D.note(p, p.x0, p.y1 + 4, api.t('القياس الأول', 'first measure'), { size: 10 });
      D.note(p, p.x1, p.y0 + 16, api.t('القياس التاني', 'second measure'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المتطرف بيرجع للمتوسط بلا أي تدخّل. أي تقييم بيعتمد على اختيار أسوأ الحالات لازم يكون معاه مجموعة ضابطة، وإلا التحسّن الوهمي هو النتيجة.',
      '<b>Takeaway:</b> extremes drift back to the mean with no intervention. Any evaluation that selects the worst cases needs a control group, or the improvement is an artefact.'));

    api.onRedraw(draw);
    draw();
  }
});
