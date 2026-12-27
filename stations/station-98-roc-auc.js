// ==========================================================================
// المحطة 98 — منحنى ROC والمساحة تحته AUC
// الفكرة: ROC بيرسم كل نقاط العتبة مع بعض: الحساسية مقابل 1−النوعية.
// AUC = احتمال إن حالة عشوائية درجتها أعلى من سليمة عشوائية.
// الأرقام: للفصل d′ بين توزيعين طبيعيين، AUC = Φ(d′/√2).
// المرجع: receiver operating characteristic؛ AUC كاحتمال ترتيب.
// ==========================================================================
LAB.define({
  id: 'roc-auc', num: 98,
  category: 'medical',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19V5M3 19h16"/><path d="M3 19C8 19 12 6 19 5" opacity=".8"/><path d="M3 19L19 5" opacity=".25" stroke-dasharray="3 3"/></svg>',
  title: { ar: 'المنحنى كله، مش نقطة واحدة', en: 'The whole curve, not one point' },
  subtitle: { ar: 'ROC وAUC', en: 'ROC and AUC' },
  card: {
    ar: 'زوّد الفصل: المنحنى بيقرب من الزاوية وAUC من 1. عند فصل صفر، المنحنى قطري وAUC = 0.5 — تخمين عشوائي.',
    en: 'Raise the separation and the curve reaches for the corner while AUC approaches 1. At zero separation it is the diagonal and AUC = 0.5: a coin flip.'
  },
  fact: {
    ar: 'منحنى ROC بيرسم الحساسية مقابل 1−النوعية لكل عتبة ممكنة، فبيوصف الاختبار كله مش نقطة واحدة. المساحة تحت المنحنى (AUC) = احتمال إن مريض عشوائي تطلع درجته أعلى من سليم عشوائي، ومع فصل d′ بين توزيعين طبيعيين AUC = Φ(d′/√2). القيم: 0.5 تخمين، 0.7 مقبول، 0.8 جيد، 0.9 ممتاز. لكن ROC بيخفي الانتشار: AUC بيتحسب على حالات وسليمين بنسبة متساوية، فممكن يبان ممتاز في مجتمع نادر وPPV يبقى 10%. كمان المقارنة بين منحنيين لازم تكون على نفس الحالات، ومفيش معنى لـ AUC لو القرار بياخد في الاعتبار تكلفة مختلفة للأخطاء.',
    en: 'The ROC curve plots sensitivity against 1 − specificity at every possible threshold, describing the whole test rather than one operating point. The area under it, AUC, is the probability that a random case scores higher than a random healthy person, and for two normal distributions separated by d′ it equals Φ(d′/√2). Readings: 0.5 is a coin flip, 0.7 acceptable, 0.8 good, 0.9 excellent. ROC hides prevalence, though: AUC is computed with cases and healthy people in equal numbers, so a test can look excellent in a rare condition while its PPV is 10%. Comparing two curves also requires the same cases, and AUC means little when the two error types carry very different costs.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> فصل 0: المنحنى قطري وAUC = 0.5. فصل 3σ: AUC حوالين 0.98.',
    en: '<b>Try this:</b> at zero separation the curve is the diagonal and AUC = 0.5; at 3σ separation AUC is about 0.98.'
  },
  schematic: false,
  source: { label: 'Receiver operating characteristic; AUC', url: 'https://en.wikipedia.org/wiki/Receiver_operating_characteristic' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.55 });

    var sep = 2, cut = 1;
    var mAuc = api.metric({ label: { ar: 'AUC', en: 'AUC' } });
    var mSep = api.metric({ label: { ar: 'الفصل d′', en: "separation d'" } });
    var mCur = api.metric({ label: { ar: 'نقطة العتبة الحالية', en: 'current operating point' } });
    var mYou = api.metric({ label: { ar: 'أفضل يودن', en: 'best Youden' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الفصل بين المجموعتين d′', en: "Separation d'" }, min: 0, max: 4, step: 0.05, value: sep,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { sep = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'العتبة الحالية', en: 'Current threshold' }, min: -1, max: 5, step: 0.05, value: cut,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { cut = v; draw(); }
    });

    function draw() {
      var auc = S.normalCdf(sep / Math.SQRT2);
      var sensC = 1 - S.normalCdf(cut - sep), specC = S.normalCdf(cut);
      mAuc.set(auc.toFixed(3));
      mSep.set(sep.toFixed(2));
      mCur.set(((sensC) * 100).toFixed(0) + '% / ' + ((1 - specC) * 100).toFixed(0) + '%');
      var bestJ = -1, bestCut = 0;
      for (var c = -3; c <= sep + 3; c += 0.05) {
        var se = 1 - S.normalCdf(c - sep), sp = S.normalCdf(c);
        var j = se + sp - 1;
        if (j > bestJ) { bestJ = j; bestCut = c; }
      }
      mYou.set(bestJ.toFixed(3) + ' @ ' + bestCut.toFixed(2));

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 48, r: 20, t: 26, b: 42 } });
      D.bg(p);
      D.gridX(p, [0, 0.25, 0.5, 0.75, 1], function (v) { return (v * 100).toFixed(0) + '%'; });
      D.gridY(p, [0, 0.25, 0.5, 0.75, 1], function (v) { return (v * 100).toFixed(0) + '%'; });
      D.axes(p);
      D.seg(p, p.X(0), p.Y(0), p.X(1), p.Y(1), { color: 'rgba(147,166,192,0.5)', dash: [4, 4] });
      var fx = [], fy = [], i, c2;
      for (i = 0; i <= 240; i++) {
        c2 = 5 - (6 * i / 240);
        var se2 = 1 - S.normalCdf(c2 - sep), fpr = 1 - S.normalCdf(c2);
        fx.push(fpr); fy.push(se2);
      }
      D.line(p, fx, fy, { color: D.C.teal, width: 2.6 });
      // نقطة العتبة الحالية
      st.ctx.beginPath(); st.ctx.arc(p.X(1 - specC), p.Y(sensC), 5, 0, Math.PI * 2); st.ctx.fillStyle = D.C.amber; st.ctx.fill();
      D.note(p, p.X(1 - specC) + 6, p.Y(sensC) + 4, api.t('العتبة', 'threshold'), { size: 9, color: D.C.amber });
      // أفضل نقطة
      var seB = 1 - S.normalCdf(bestCut - sep), fprB = 1 - S.normalCdf(bestCut);
      st.ctx.beginPath(); st.ctx.arc(p.X(fprB), p.Y(seB), 3.4, 0, Math.PI * 2); st.ctx.fillStyle = D.C.green; st.ctx.fill();
      D.note(p, p.x0 + 6, p.y1 + 12, api.t('1−النوعية (موجب كاذب) →', '1 − specificity (false positive) →'), { size: 9 });
      D.note(p, p.x0 - 6, p.y0 - 8, api.t('الحساسية', 'sensitivity'), { size: 9, align: 'left' });
      D.note(p, p.x1 - 4, p.y1 + 12, 'AUC = ' + auc.toFixed(3), { size: 11, align: 'right', color: D.C.teal });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> AUC بيقيس الترتيب مش القرار. اختبار بـ AUC عالي لسه ممكن يبقى عديم القيمة في مجتمع نادر — القرار بيحتاج الانتشار وتكلفة الأخطاء.',
      '<b>Takeaway:</b> AUC measures ranking, not decisions. A high AUC can still be useless in a rare condition: the decision needs prevalence and the cost of each error.'));

    api.onRedraw(draw);
    draw();
  }
});
