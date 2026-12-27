// ==========================================================================
// المحطة 59 — الخطي ضد الأسي
// الفكرة: نفس البيانات ممكن تتوافق مع خط أو مع نمو أسي، واختيار الشكل
// بيغيّر التنبؤ تمامًا. اللوغاريتم بيحوّل الأسي لخط.
// الأرقام: نمو 12% سنويًا: بعد 30 سنة ×30 مرة، والخط المستقيم بيتنبأ بـ ×4.5.
// المرجع: الانحدار الأسي وتحويل اللوغاريتم؛ مخاطر الاستقراء.
// ==========================================================================
LAB.define({
  id: 'nonlinear', num: 59,
  category: 'regression',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20c8 0 8-16 18-16"/><path d="M3 20L21 8" opacity=".45" stroke-dasharray="4 3"/><path d="M3 20h18"/></svg>',
  title: { ar: 'خط ولا منحنى؟ الاختيار بيغيّر التنبؤ', en: 'Line or curve? The choice changes the forecast' },
  subtitle: { ar: 'الانحدار الأسي', en: 'Exponential regression' },
  card: {
    ar: 'نفس البيانات: الخط بيتنبأ بنمو بطيء، والأسي بيتنبأ بانفجار. شكل الموديل قرار مش تفصيلة.',
    en: 'Same data: the line predicts slow growth, the exponential predicts an explosion. The model shape is a decision, not a detail.'
  },
  fact: {
    ar: 'النمو الأسي y = a·e^(bt) بيبان خطًا مستقيمًا لو رسمت ln(y) على الزمن؛ فبنقدّر b من انحدار ln(y) ونرجّع النموذج. المشكلة إن الفرق بين الخط والأسي صغير في بداية البيانات وكبير جدًا في النهاية، فالاتنين «بيوفّقوا» في المدى المرصود — والاستقراء بيفرّقهم. مثال: نمو 12% سنويًا بيضاعف كل 6.1 سنة (قاعدة 72: 72/12 = 6)، فبعد 30 سنة المبلغ ×30 تقريبًا؛ والخط المستقيم المار بنفس النقاط بيتنبأ بأقل من خُمس ده. القاعدة العملية: ارسم على مقياس لوغاريتمي، واختبر الشكل خارج المدى بحذر.',
    en: 'Exponential growth y = a·e^(bt) appears as a straight line when ln(y) is plotted against time, so b comes from regressing ln(y) and the model is then back-transformed. The trap is that the line and the exponential differ little early on and enormously later, so both "fit" the observed range while extrapolation separates them. Growth of 12% a year doubles every 6.1 years (the rule of 72: 72/12 = 6) and multiplies the value by about 30 over 30 years, while a straight line through the same points predicts under a fifth of that. The practice: plot on a log scale and treat extrapolation with care.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي معدل النمو 3%: الخط والأسي بيتقاربوا. ارفعه لـ 20%: الفرق بين التنبؤين بيبقى هائل.',
    en: '<b>Try this:</b> at 3% growth the line and the curve stay close; at 20% the two forecasts are worlds apart.'
  },
  schematic: false,
  source: { label: 'Exponential regression and the log transform; rule of 72', url: 'https://en.wikipedia.org/wiki/Exponential_growth' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var rate = 0.12, years = 30, noise = 0.05, logScale = false;
    var mExp = api.metric({ label: { ar: 'تنبؤ الأسي', en: 'Exponential forecast' } });
    var mLin = api.metric({ label: { ar: 'تنبؤ الخط', en: 'Linear forecast' } });
    var mRatio = api.metric({ label: { ar: 'الفرق بين التنبؤين', en: 'Gap' }, unit: '×' });
    var mDouble = api.metric({ label: { ar: 'زمن المضاعفة', en: 'Doubling time' }, unit: { ar: 'سنة', en: 'yrs' } });

    api.ui.slider(api.panel, {
      label: { ar: 'معدل النمو السنوي', en: 'Yearly growth rate' }, min: 0.01, max: 0.25, step: 0.01, value: rate,
      format: function (v) { return (v * 100).toFixed(0) + '%'; }, oninput: function (v) { rate = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'سنين البيانات المرصودة', en: 'Observed years' }, min: 5, max: 40, step: 1, value: years,
      format: function (v) { return String(v); }, oninput: function (v) { years = v; draw(); }
    });

    function draw() {
      // بيانات: قيمة تبدأ من 100 وتنمو بمعدل rate مع ضوضاء ضئيلة.
      var r = S.rng(5900), ts = [], ys = [];
      for (var t = 0; t <= years; t++) { ts.push(t); ys.push(100 * Math.exp(rate * t) * (1 + noise * r.normal())); }
      // انحدار على ln(y) للأسّي
      var lns = ys.map(Math.log), regLog = S.linreg(ts, lns);
      var regLin = S.linreg(ts, ys);
      var expAt = function (t) { return Math.exp(regLog.b0 + regLog.b1 * t); };
      var linAt = function (t) { return regLin.b0 + regLin.b1 * t; };
      var e30 = expAt(years), l30 = linAt(years);
      mExp.set(api.fmt(e30, 0)); mLin.set(api.fmt(l30, 0));
      mRatio.set((e30 / l30).toFixed(2));
      mDouble.set((Math.log(2) / Math.log(1 + rate)).toFixed(1));

      var ymax = Math.max(e30, l30) * 1.1;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: years, ymin: 0, ymax: logScale ? Math.log(ymax) : ymax, pad: { l: 52, r: 16, t: 22, b: 38 } });
      D.bg(p);
      var Y = logScale ? function (v) { return p.Y(Math.log(Math.max(1, v))); } : function (v) { return p.Y(v); };
      D.axes(p);
      // البيانات
      ts.forEach(function (t, i) { D.box(p, p.X(t) - 2, Y(ys[i]) - 2, 4, 4, { fill: 'rgba(154,140,248,0.85)', radius: 2 }); });
      // الخط والأسي
      var lx = [], ly = [], ex = [], ey = [];
      for (var k = 0; k <= years; k += 0.5) { lx.push(k); ly.push(Y(linAt(k))); ex.push(k); ey.push(Y(expAt(k))); }
      D.line(p, lx, ly, { color: 'rgba(247,178,63,0.9)', width: 1.8, dash: [5, 4] });
      D.line(p, ex, ey, { color: D.C.teal, width: 2.4 });
      D.legend(p, [
        { label: api.t('الأسي', 'exponential'), color: D.C.teal },
        { label: api.t('الخط المستقيم', 'straight line'), color: 'rgba(247,178,63,0.9)' }
      ], { x: p.x0 + 6, y: p.y1 + 10 });
      D.gridX(p, D.niceTicks(0, years, 6), function (v) { return v.toFixed(0); });
      if (!logScale) D.gridY(p, D.niceTicks(0, ymax, 4), function (v) { return v >= 1000 ? Math.round(v / 1000) + 'k' : v.toFixed(0); });
      D.note(p, p.x0, p.y1 + 4, api.t('سنة', 'year'), { size: 10 });
      D.note(p, p.x1, p.y1 + 4, api.t('التنبؤ عند نهاية المدى', 'forecast at the end'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> شكل الموديل قرار: الخط والأسي بيتوفّقوا في المدى المرصود ويفترقوا في الاستقراء. ارسم على لوغاريتم، وقارن التنبؤ بالمدى.',
      '<b>Takeaway:</b> the model shape is a decision: a line and an exponential both fit the observed range and part company on extrapolation. Plot on a log scale and compare the forecast with the range.'));

    api.onRedraw(draw);
    draw();
  }
});
