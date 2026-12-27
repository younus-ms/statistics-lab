// ==========================================================================
// المحطة 58 — المتغير المربك (Confounding)
// الفكرة: متغير تالت ممكن يخلق فرقًا أو يخفيه. المحطة بتقارن الفرق «الخام»
// بالفرق «المعدّل» بعد ضبط المتغير المربك.
// الأرقام: فرق خام 6 وحدات، وبعد الضبط 2 — الفرق الحقيقي أصغر.
// المرجع: confounding في الدراسات الرصدية؛ ضبط بالتحليل الطبقي.
// ==========================================================================
LAB.define({
  id: 'confounding', num: 58,
  category: 'regression',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8 11l7.5-4M8 13l7.5 4"/></svg>',
  title: { ar: 'المتغير المربك: الفرق اللي مش سببه', en: 'Confounding: the gap that belongs to someone else' },
  subtitle: { ar: 'الفرق الخام ضد المعدّل', en: 'Crude versus adjusted difference' },
  card: {
    ar: 'زوّد اختلاف المجموعتين في المتغير المربك: الفرق الخام بيكبر، والفرق المعدّل بيثبت — والتاني هو الحقيقي.',
    en: 'Raise how much the groups differ on the confounder: the crude gap grows while the adjusted gap stays put, and the second one is real.'
  },
  fact: {
    ar: 'المتغير المربك متغير مرتبط بالمجموعة ومرتبط بالنتيجة في نفس الوقت. مثال: مجموعة أ بتحتوي مرضى أكبر سنًا، والسن بيرفع ضغط الدم — فالفرق في الضغط بين المجموعتين ممكن يكون كله من السن. الحل: تصميم (عشوائية) أو تحليل (ضبط بالطبقات أو بالانحدار). المحطة بتوضّح الحساب: الفرق الخام = فرق حقيقي + مساهمة السن. ملاحظة: فيه مربكات مش مقاسة أصلًا، وده الحد الأساسي للدراسات الرصدية — «الضبط» بيشتغل بس على اللي اتقاس.',
    en: 'A confounder is a variable linked both to the group and to the outcome. If group A happens to be older and age raises blood pressure, the whole blood-pressure gap between the groups may come from age. The fixes are design (randomisation) or analysis (stratification, regression). The station shows the arithmetic: the crude difference equals the real difference plus the age contribution. Note that some confounders are never measured, which is the basic limit of observational work — adjustment can only work on what was recorded.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي فرق السن صفر: الخام والمعدّل بيتساووا. كبّر فرق السن: الخام بينفجر والمعدّل ثابت.',
    en: '<b>Try this:</b> at zero age difference the crude and adjusted gaps agree; widen the age gap and the crude one explodes while the adjusted stays.'
  },
  schematic: false,
  source: { label: 'Confounding in observational studies; stratified adjustment', url: 'https://en.wikipedia.org/wiki/Confounding' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var trueDiff = 2, ageDiff = 10, ageEffect = 0.4;
    var mCrude = api.metric({ label: { ar: 'الفرق الخام', en: 'Crude difference' } });
    var mAdj = api.metric({ label: { ar: 'الفرق المعدّل', en: 'Adjusted difference' } });
    var mBias = api.metric({ label: { ar: 'انحياز التقدير', en: 'Bias in estimate' } });
    var mVerdict = api.metric({ label: { ar: 'الحكم لو اعتمدت الخام', en: 'Verdict on crude' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الفرق الحقيقي بين المجموعتين', en: 'True difference' }, min: 0, max: 10, step: 0.5, value: trueDiff,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { trueDiff = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'فرق العمر بين المجموعتين (سنة)', en: 'Age difference (years)' }, min: 0, max: 25, step: 1, value: ageDiff,
      format: function (v) { return String(v); }, oninput: function (v) { ageDiff = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'أثر السنة على النتيجة', en: 'Effect per year' }, min: 0, max: 1, step: 0.05, value: ageEffect,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { ageEffect = v; draw(); }
    });

    function draw() {
      var crude = trueDiff + ageDiff * ageEffect;
      mCrude.set(crude.toFixed(1)); mAdj.set(trueDiff.toFixed(1));
      mBias.set((crude - trueDiff).toFixed(1));
      mVerdict.set(crude > trueDiff * 2 && crude - trueDiff > 1 ? api.t('مبالغ فيه', 'overstated') : api.t('قريب', 'close'));
      mVerdict.tone(crude - trueDiff > 1 ? D.C.red : D.C.green);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 24, r: 24, t: 30, b: 44 } });
      D.bg(p);
      var barX = st.w * 0.24, barW = st.w * 0.56;
      var maxV = Math.max(crude, trueDiff, 1) * 1.2;
      var rows = [
        { lab: api.t('الفرق الخام', 'crude'), v: crude, c: 'rgba(239,100,114,0.85)', note: api.t('حقيقي + عمر', 'real + age') },
        { lab: api.t('الفرق المعدّل', 'adjusted'), v: trueDiff, c: 'rgba(55,214,194,0.85)', note: api.t('الحقيقي', 'the real one') }
      ];
      rows.forEach(function (row, i) {
        var y = st.h * (0.3 + i * 0.22);
        D.box(p, barX, y, Math.max(1, barW * row.v / maxV), 30, { fill: row.c, radius: 6 });
        D.note(p, barX - 10, y + 20, row.lab, { align: 'right', size: 11, color: 'rgba(220,232,246,0.95)' });
        D.note(p, barX + Math.max(1, barW * row.v / maxV) + 8, y + 20, row.v.toFixed(1), { size: 12 });
        D.note(p, barX + 4, y + 44, row.note, { size: 9, color: 'rgba(147,166,192,0.9)' });
      });
      // مخطط المربك
      var cx = st.w * 0.24, cy = st.h * 0.72;
      D.note(p, cx, cy, api.t('العمر يفرق ', 'age differs by ') + ageDiff + api.t(' سنة × ', ' years × ') + ageEffect.toFixed(2) + api.t(' = ', ' = ') + (ageDiff * ageEffect).toFixed(1), { size: 10, color: 'rgba(247,178,63,0.95)' });
      D.note(p, cx, cy + 16, api.t('ده الجزء اللي بيضاف للفرق الخام', 'that is what gets added to the crude gap'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الفرق الخام ممكن يكون كله من متغير تالت. لو المجموعتين مختلفتين في حاجة مؤثرة، لازم تضبطها أو تعشوّع — وإلا الرقم بيقول حاجة غير الحقيقة.',
      '<b>Takeaway:</b> a crude gap can belong entirely to a third variable. When the groups differ on something that matters, adjust for it or randomise, or the number says something the data do not.'));

    api.onRedraw(draw);
    draw();
  }
});
