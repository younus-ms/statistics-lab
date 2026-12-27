// ==========================================================================
// المحطة 60 — نقطة الرافعة (Leverage)
// الفكرة: نقطة بعيدة في x (مش في y) بتسحب الخط ناحية نفسها حتى لو ما كانتش
// شاذة في y. الرافعة h بتقيس «وزن» النقطة في تقدير الخط.
// الأرقام: نقطة واحدة عند أقصى x ممكن تحمل رافعة h > 0.5، يعني بتحدد
// الميل أكتر من كل النقط التانية.
// المرجع: leverage وinfluence (hat values) في الانحدار.
// ==========================================================================
LAB.define({
  id: 'leverage', num: 60,
  category: 'regression',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18L21 6"/><path d="M18 6l3 0 0 3" opacity=".6"/><circle cx="6" cy="15" r="1.4"/><circle cx="10" cy="13" r="1.4"/><circle cx="14" cy="11" r="1.4"/><circle cx="20" cy="14" r="2.2"/></svg>',
  title: { ar: 'الرافعة: نقطة بعيدة تحدد الميل', en: 'Leverage: one distant point sets the slope' },
  subtitle: { ar: 'التأثير في الانحدار', en: 'Influence in regression' },
  card: {
    ar: 'حرّك النقطة البعيدة رأسيًا: الخط بيلف حوالينها، وكل النقط التانية بتتحرك معاه.',
    en: 'Move the distant point vertically and the line pivots on it, dragging every other point with it.'
  },
  fact: {
    ar: 'الرافعة (leverage) للنقطة i هي h_i = 1/n + (x_i − x̄)²/Σ(x_j − x̄)²، ومجموعها = عدد المعاملات (2 في الانحدار البسيط). الرافعة بتقيس بُعد النقطة في x فقط: نقطة بعيدة أفقيًا رافعتها عالية حتى لو y بتاعتها عادية. «التأثير» (influence) بيجمع الرافعة مع البعد في y (مسافة كوك أو DFFITS). القاعدة العملية: h > 2p/n أو 3p/n تستحق النظر، ونقطة برافعة عالية وبُعد رأسي كبير بتقدر تقلب نتيجة الدراسة كلها. الحل: رسم النقاط، وفحص الحساسية (احسب الميل بدونها)، وأحيانًا موديل مقاوم.',
    en: 'The leverage of point i is h_i = 1/n + (x_i − x̄)²/Σ(x_j − x̄)², and the leverages sum to the number of parameters (two in simple regression). Leverage measures distance in x only, so a point far along x has high leverage even when its y is ordinary. Influence combines leverage with distance in y (Cook’s distance, DFFITS). As a rule, h above 2p/n or 3p/n deserves a look, and a high-leverage point that also sits far vertically can flip a study’s conclusion. The response: plot the points, check sensitivity by refitting without it, and use a robust model where needed.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك النقطة البعيدة من 10 لـ 90: الميل بيتغيّر أكتر من أي تغيير في النقط القريبة.',
    en: '<b>Try this:</b> move the distant point’s y from 10 to 90 and the slope swings more than any change among the close points could cause.'
  },
  schematic: false,
  source: { label: 'Leverage (hat values) and influence in regression', url: 'https://en.wikipedia.org/wiki/Leverage_(statistics)' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var farX = 90, farY = 60;
    var mSlope = api.metric({ label: { ar: 'الميل مع النقطة', en: 'Slope with it' } });
    var mSlope0 = api.metric({ label: { ar: 'الميل بدونها', en: 'Slope without it' } });
    var mH = api.metric({ label: { ar: 'الرافعة h', en: 'Leverage h' } });
    var mFlip = api.metric({ label: { ar: 'تغيّر الميل', en: 'Slope change' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'موضع النقطة البعيدة: x', en: 'Distant point: x' }, min: 50, max: 150, step: 1, value: farX,
      format: function (v) { return String(v); }, oninput: function (v) { farX = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'موضع النقطة البعيدة: y', en: 'Distant point: y' }, min: 10, max: 120, step: 1, value: farY,
      format: function (v) { return String(v); }, oninput: function (v) { farY = v; draw(); }
    });

    // 20 نقطة قريبة بعلاقة واضحة
    var r = S.rng(6000), xs = [], ys = [];
    for (var i = 0; i < 20; i++) { var x = 10 + 40 * r(); xs.push(x); ys.push(30 + 0.5 * x + 4 * r.normal()); }

    function draw() {
      var allX = xs.concat([farX]), allY = ys.concat([farY]);
      var regAll = S.linreg(allX, allY), regBase = S.linreg(xs, ys);
      var mx = S.mean(allX), ssx = 0;
      allX.forEach(function (v) { ssx += Math.pow(v - mx, 2); });
      var h = 1 / allX.length + Math.pow(farX - mx, 2) / ssx;
      mSlope.set(regAll.b1.toFixed(3)); mSlope0.set(regBase.b1.toFixed(3));
      mH.set(h.toFixed(3));
      mFlip.set((Math.abs(regAll.b1 - regBase.b1) / Math.abs(regBase.b1) * 100).toFixed(0));
      mH.tone(h > 0.3 ? D.C.red : D.C.green);

      var xmin = 5, xmax = 155, ymin = 0, ymax = 130;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax, pad: { l: 46, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(ymin, ymax, 4), function (v) { return v.toFixed(0); });
      D.gridX(p, D.niceTicks(xmin, xmax, 5), function (v) { return v.toFixed(0); });
      D.axes(p);
      D.line(p, [xmin, xmax], [regBase.b0 + regBase.b1 * xmin, regBase.b0 + regBase.b1 * xmax], { color: 'rgba(147,166,192,0.7)', width: 1.6, dash: [4, 4] });
      D.line(p, [xmin, xmax], [regAll.b0 + regAll.b1 * xmin, regAll.b0 + regAll.b1 * xmax], { color: D.C.teal, width: 2.4 });
      D.scatter(p, xs, ys, { r: 3, color: 'rgba(154,140,248,0.7)' });
      D.scatter(p, [farX], [farY], { r: 6.5, color: 'rgba(239,100,114,0.95)' });
      D.legend(p, [
        { label: api.t('بدون النقطة البعيدة', 'without the distant point'), color: 'rgba(147,166,192,0.9)' },
        { label: api.t('مع النقطة', 'with it'), color: D.C.teal }
      ], { x: p.x0 + 6, y: p.y1 + 10 });
      D.note(p, p.x1, p.y0 + 16, api.t('x', 'x'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> نقطة واحدة بعيدة في x بتحدد الميل أكتر من كل النقط القريبة. الرافعة بتكشفها قبل ما تبني أي استنتاج على الانحدار.',
      '<b>Takeaway:</b> one point far along x can set the slope more than all the close ones together. Leverage exposes it before any conclusion is built on the line.'));

    api.onRedraw(draw);
    draw();
  }
});
