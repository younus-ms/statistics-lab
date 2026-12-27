// ==========================================================================
// المحطة 74 — نظرية بايز: من الموجبين، كام واحد مريض فعلاً؟
// الفكرة: الاحتمال البعدي = (الحساسية × الانتشار) ÷ (كل الموجبين، حقيقيين وكاذبين).
// الأرقام: P(مريض|موجب) = sens·prev / (sens·prev + (1−spec)(1−prev)).
// المرجع: Bayes' theorem؛ الحساسية والنوعية.
// ==========================================================================
LAB.define({
  id: 'bayes-theorem', num: 74,
  category: 'bayes',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18V6M4 18h16"/><path d="M4 6c4 0 5 12 9 12s3-8 7-8" opacity=".6"/></svg>',
  title: { ar: 'نسبة الموجبين اللي عندهم المرض فعلاً', en: 'How many positives actually have it' },
  subtitle: { ar: 'نظرية بايز', en: "Bayes' theorem" },
  card: {
    ar: 'نزّل الانتشار: نفس الاختبار، ونسبة أقل بكتير من الموجبين بتطلع مرضى. الاختبار بيقيس احتمال الموجب لو مريض، مش العكس.',
    en: 'Lower the prevalence: the same test, and far fewer positives are real cases. A test measures the chance of a positive given disease, not the reverse.'
  },
  fact: {
    ar: 'الحساسية = P(موجب|مريض) والنوعية = P(سالب|سليم). اللي بيهم المريض هو P(مريض|موجب) = الحساسية×الانتشار ÷ [الحساسية×الانتشار + (1−النوعية)×(1−الانتشار)]. لما المرض نادر، السليمين كتير، ونسبة صغيرة منهم بتيجي موجبة كاذبة بتغرق الموجبين الحقيقيين. في مثال كلاسيكي: انتشار 1%، حساسية 90%، نوعية 95% ← P(مريض|موجب) حوالين 15% بس. عشان كده الاختبارات النادرة بتحتاج تأكيد، والاختبارات المتسلسلة بتغيّر البعدي في كل خطوة.',
    en: 'Sensitivity is P(positive | disease) and specificity is P(negative | healthy). What a patient needs is P(disease | positive) = sensitivity×prevalence ÷ [sensitivity×prevalence + (1−specificity)×(1−prevalence)]. When a disease is rare, the many healthy people produce enough false positives to swamp the true ones. In the classic example — prevalence 1%, sensitivity 90%, specificity 95% — P(disease | positive) is only about 15%. That is why screening rare conditions needs confirmation, and why sequential testing updates the posterior at every step.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الانتشار 1% والنوعية 95%: أغلب الموجبين سليمين. زوّد الانتشار لـ 10%: الصورة بتتقلب.',
    en: '<b>Try this:</b> set prevalence to 1% with 95% specificity: most positives are healthy. Raise prevalence to 10% and the picture flips.'
  },
  schematic: false,
  source: { label: "Bayes' theorem; sensitivity and specificity", url: 'https://en.wikipedia.org/wiki/Bayes%27_theorem' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var prev = 0.01, sens = 0.90, spec = 0.95;
    var mPost = api.metric({ label: { ar: 'P(مريض | موجب)', en: 'P(disease | +)' } });
    var mTP = api.metric({ label: { ar: 'موجبين حقيقيين / 1000', en: 'true positives / 1000' } });
    var mFP = api.metric({ label: { ar: 'موجبين كاذبين / 1000', en: 'false positives / 1000' } });
    var mShare = api.metric({ label: { ar: 'نصيب الكاذب من الموجبين', en: 'false share of positives' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الانتشار', en: 'Prevalence' }, min: 0.1, max: 20, step: 0.1, value: prev * 100,
      format: function (v) { return v.toFixed(1) + '%'; }, oninput: function (v) { prev = v / 100; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الحساسية', en: 'Sensitivity' }, min: 50, max: 99.9, step: 0.1, value: sens * 100,
      format: function (v) { return v.toFixed(1) + '%'; }, oninput: function (v) { sens = v / 100; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'النوعية', en: 'Specificity' }, min: 80, max: 99.9, step: 0.1, value: spec * 100,
      format: function (v) { return v.toFixed(1) + '%'; }, oninput: function (v) { spec = v / 100; draw(); }
    });

    function draw() {
      var tp = prev * sens, fp = (1 - prev) * (1 - spec);
      var post = tp / (tp + fp);
      mPost.set((post * 100).toFixed(1) + '%');
      mTP.set((tp * 1000).toFixed(1));
      mFP.set((fp * 1000).toFixed(1));
      mShare.set(((1 - post) * 100).toFixed(1) + '%');

      // شريطين: 1000 شخص، ثم الموجبين فقط
      var pg = { ctx: st.ctx };
      var x0 = 60, x1 = st.w - 30, h = 34;
      var y1 = 70, y2 = 190;
      st.ctx.save();
      D.note(pg, x0, 40, api.t('كل 1000 شخص', 'every 1000 people'), { size: 11 });
      D.note(pg, x0, 160, api.t('كل الموجبين فقط', 'only the positives'), { size: 11 });
      // الشريط الأول: مريض / سليم
      var wSick = (x1 - x0) * prev;
      D.box(pg, x0, y1, wSick, h, { fill: 'rgba(239,100,114,0.75)' });
      D.box(pg, x0 + wSick, y1, (x1 - x0) - wSick, h, { fill: 'rgba(147,166,192,0.30)' });
      if (wSick > 70) D.note(pg, x0 + wSick / 2, y1 + h / 2 + 4, api.t('مرضى ' + (prev * 1000).toFixed(0), 'sick ' + (prev * 1000).toFixed(0)), { size: 10, align: 'center', color: '#0b1220' });
      else D.note(pg, x0 + 2, y1 - 8, api.t('مرضى ' + (prev * 1000).toFixed(0) + ' (شريط رفيع)', 'sick ' + (prev * 1000).toFixed(0) + ' (thin sliver)'), { size: 9, color: D.C.red });
      D.note(pg, x0 + wSick + 8, y1 + h / 2 + 4, api.t('سليمين ' + ((1 - prev) * 1000).toFixed(0), 'healthy ' + ((1 - prev) * 1000).toFixed(0)), { size: 10, color: 'rgba(220,232,246,0.95)' });
      // الشريط الثاني: موجبين
      var tot = tp + fp;
      var wTP = (x1 - x0) * (tp / tot);
      D.box(pg, x0, y2, Math.max(1, wTP), h, { fill: 'rgba(91,217,122,0.8)' });
      D.box(pg, x0 + Math.max(1, wTP), y2, Math.max(1, (x1 - x0) - wTP), h, { fill: 'rgba(239,100,114,0.45)' });
      D.note(pg, x0 + 6, y2 - 10, api.t('موجب حقيقي ' + (tp * 1000).toFixed(1), 'true positive ' + (tp * 1000).toFixed(1)), { size: 10, color: D.C.green });
      D.note(pg, x1 - 6, y2 - 10, api.t('موجب كاذب ' + (fp * 1000).toFixed(1), 'false positive ' + (fp * 1000).toFixed(1)), { size: 10, align: 'right', color: D.C.red });
      // سهم بين الشريطين
      D.seg(pg, (x0 + x1) / 2, y1 + h + 8, (x0 + x1) / 2, y2 - 22, { color: D.C.line, width: 1.4, dash: [4, 4] });
      D.note(pg, (x0 + x1) / 2, y1 + h + 24, api.t('الاختبار بيسحب الموجبين', 'the test pulls out the positives'), { size: 9, align: 'center' });
      st.ctx.restore();

      // شريط البعدي
      var y3 = 265;
      D.box(pg, x0, y3, x1 - x0, 46, { fill: 'rgba(20,32,50,0.85)', stroke: 'rgba(120,160,200,0.25)' });
      D.box(pg, x0, y3, (x1 - x0) * post, 46, { fill: 'rgba(91,217,122,0.35)' });
      D.note(pg, x0 + 10, y3 + 28, api.t('من كل موجب، ' + (post * 100).toFixed(1) + '% عنده المرض فعلاً', 'of every positive, ' + (post * 100).toFixed(1) + '% really has it'), { size: 11, color: D.C.ink });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> احتمال الموجب لو مريض مش احتمال المرض لو موجب. الفرق بينهم هو انتشار المرض — وكل ما المرض أندر، الفرق أكبر.',
      '<b>Takeaway:</b> the chance of a positive given disease is not the chance of disease given a positive. Prevalence sits between them, and the rarer the condition the wider the gap.'));

    api.onRedraw(draw);
    draw();
  }
});
