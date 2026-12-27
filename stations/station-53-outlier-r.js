// ==========================================================================
// المحطة 53 — نقطة واحدة تقلب الارتباط
// الفكرة: r حساسة جدًا لقيمة شاذة واحدة. المحطة بتحرّك نقطة واحدة بعيدًا
// وبتشوف r قبل وبعد.
// الأرقام: نقطة واحدة بعيدة ممكن ترفع r من 0.1 إلى 0.8 أو تخسّره بالعكس.
// المرجع: تأثير القيم الشاذة على بيرسون؛ بدائل مقاومة (سبيرمان، محطة 54).
// ==========================================================================
LAB.define({
  id: 'outlier-r', num: 53,
  category: 'regression',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="18" r="1.3"/><circle cx="9" cy="15" r="1.3"/><circle cx="12" cy="16" r="1.3"/><circle cx="19" cy="5" r="2.2"/><path d="M4 20L20 4" opacity=".4"/></svg>',
  title: { ar: 'نقطة واحدة تقلب الارتباط', en: 'One point flips the correlation' },
  subtitle: { ar: 'حساسية r للشواذ', en: 'The sensitivity of r' },
  card: {
    ar: 'حرّك النقطة الحمراء: r بتتغيّر بشكل دراماتيكي، والخط بيتحرك معاها. النقطة الواحدة أقوى من 59 نقطة.',
    en: 'Move the red point: r swings dramatically and the line follows it. One point outweighs the other fifty-nine.'
  },
  fact: {
    ar: 'بيرسون بيعتمد على مجموع حاصل ضرب الانحرافات، فالنقطة البعيدة بتضيف حاصل ضرب ضخم وبتسيطر على النتيجة. مثال: 59 نقطة بلا علاقة تقريبًا (r ≈ 0.1)، وبإضافة نقطة واحدة في الركن البعيد يبقى r ≈ 0.8 — أو −0.6 لو النقطة في الركن التاني. عشان كده أي تحليل ارتباط لازم يبدأ برسم النقاط (scatterplot)، وأي r لازم يتقال معاها n وهل فيه شواذ. البدائل المقاومة: سبيرمان (على الرتب) أو طرق مقاومة (Huber) أو حذف النقطة مع الإفصاح.',
    en: 'Pearson sums the products of deviations, so a distant point contributes an enormous product and takes over the result. Take fifty-nine points with almost no relationship (r ≈ 0.1) and add one point in a far corner: r becomes about 0.8, or −0.6 if the point sits in the opposite corner. Any correlation analysis should start with a scatterplot, and any r should be quoted with its n and its outliers. Robust alternatives are Spearman (on ranks), Huber-type estimators, or removing the point and saying so.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك النقطة الحمراء من فوق لتحت: r بتنقلب من موجب لقوي لسالب قوي. النقط السودة ما اتغيّرش ولا واحدة.',
    en: '<b>Try this:</b> drag the red point from top to bottom and r flips from strongly positive to strongly negative while the other points never move.'
  },
  schematic: false,
  source: { label: 'Effect of outliers on the Pearson correlation', url: 'https://en.wikipedia.org/wiki/Outlier' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var ox = 85, oy = 85;
    var mR = api.metric({ label: { ar: 'r مع النقطة', en: 'r with the point' } });
    var mR0 = api.metric({ label: { ar: 'r بدونها', en: 'r without it' } });
    var mDelta = api.metric({ label: { ar: 'التغيّر', en: 'Change' } });
    var mLeverage = api.metric({ label: { ar: 'وزن النقطة', en: 'Point weight' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'موضع النقطة: أفقي', en: 'Point position: x' }, min: 10, max: 95, step: 1, value: ox,
      format: function (v) { return String(v); }, oninput: function (v) { ox = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'موضع النقطة: رأسي', en: 'Point position: y' }, min: 10, max: 95, step: 1, value: oy,
      format: function (v) { return String(v); }, oninput: function (v) { oy = v; draw(); }
    });

    function draw() {
      // 59 نقطة بعلاقة ضعيفة جدًا + النقطة المتحركة
      var r = S.rng(5300), xs = [], ys = [];
      for (var i = 0; i < 59; i++) { var x = 15 + 50 * r(); xs.push(x); ys.push(50 + 3 * r.normal()); }
      var baseR = S.pearson(xs, ys);
      xs.push(ox); ys.push(oy);
      var withR = S.pearson(xs, ys);
      mR.set(withR.toFixed(3)); mR0.set(baseR.toFixed(3));
      mDelta.set((withR - baseR).toFixed(3));
      // وزن النقطة = نصيبها من مجموع مربعات الانحرافات في x
      var mx = S.mean(xs), ssx = 0;
      xs.forEach(function (v) { ssx += Math.pow(v - mx, 2); });
      mLeverage.set((Math.pow(ox - mx, 2) / ssx * 100).toFixed(1));
      mR.tone(Math.abs(withR - baseR) > 0.3 ? D.C.red : D.C.green);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 5, xmax: 100, ymin: 5, ymax: 100, pad: { l: 46, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(5, 100, 4), function (v) { return v.toFixed(0); });
      D.gridX(p, D.niceTicks(5, 100, 5), function (v) { return v.toFixed(0); });
      D.axes(p);
      // النقط الأصلية + الخطين
      var regAll = S.linreg(xs, ys), regBase = S.linreg(xs.slice(0, 59), ys.slice(0, 59));
      D.line(p, [5, 100], [regBase.b0 + regBase.b1 * 5, regBase.b0 + regBase.b1 * 100], { color: 'rgba(147,166,192,0.7)', width: 1.6, dash: [4, 4] });
      D.line(p, [5, 100], [regAll.b0 + regAll.b1 * 5, regAll.b0 + regAll.b1 * 100], { color: D.C.teal, width: 2.2 });
      D.scatter(p, xs.slice(0, 59), ys.slice(0, 59), { r: 2.6, color: 'rgba(147,166,192,0.65)' });
      D.scatter(p, [ox], [oy], { r: 6, color: 'rgba(239,100,114,0.95)' });
      D.legend(p, [
        { label: api.t('بدون النقطة', 'without the point'), color: 'rgba(147,166,192,0.9)' },
        { label: api.t('مع النقطة', 'with the point'), color: D.C.teal }
      ], { x: p.x0 + 6, y: p.y1 + 10 });
      D.note(p, p.x1, p.y0 + 16, api.t('x', 'x'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> r مش مقاومة. قبل ما تثق في رقم ارتباط، ارسم النقاط وشوف مين بيسحب الرقم — نقطة واحدة ممكن تكون هي الحكاية كلها.',
      '<b>Takeaway:</b> r is not robust. Before trusting a correlation, plot the points and see what is pulling the number — one point can be the whole story.'));

    api.onRedraw(draw);
    draw();
  }
});
