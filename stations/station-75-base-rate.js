// ==========================================================================
// المحطة 75 — مغالطة المعدل الأساسي (مصفوفة 1000 شخص)
// الفكرة: الأرقام الطبيعية (كام واحد من كل 1000) بتوضّح الفكرة أكتر من النسب.
// كل مربع شخص، وكل لون نتيجة.
// الأرقام: نفس صيغة بايز، لكن معروضة كمربعات مش كنسب.
// المرجع: base rate fallacy؛ Gigerenzer على التكرارات الطبيعية.
// ==========================================================================
LAB.define({
  id: 'base-rate', num: 75,
  category: 'bayes',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>',
  title: { ar: 'ألف مربع، كل واحد شخص', en: 'A thousand squares, one person each' },
  subtitle: { ar: 'مغالطة المعدل الأساسي', en: 'The base-rate fallacy' },
  card: {
    ar: 'شوف المربعات الحمرا (مرضى) وسط الألف. الموجبين الحقيقيين قليلين، والكاذبين أكتر منهم — ده اللي بيخلي البعدي صغير.',
    en: 'Look at the red squares among the thousand. True positives are few and false positives outnumber them, which is what keeps the posterior small.'
  },
  fact: {
    ar: 'الجداول والمربعات بتخلي الاحتمال الشرطي محسوس. مع انتشار 1%، حساسية 90%، نوعية 95%: من كل 1000 شخص، 10 مرضى ← 9 موجبين حقيقيين، و990 سليم ← 49 موجب كاذب. يعني من 58 موجب، 9 بس مرضى (15%). النسب المئوية بتخفي ده لأن «95% نوعية» بتبان عالية، لكن 5% من الأغلبية الساحقة رقم كبير. الحل: فكّر بالتعدادات (من كل 1000) مش بالنسب، واسأل عن التكرار الطبيعي قبل ما تفسّر نتيجة اختبار.',
    en: 'Grids and counts make conditional probability tangible. At 1% prevalence, 90% sensitivity and 95% specificity: of 1000 people, 10 are sick and 9 of them test positive, while 990 are healthy and 49 of them test positive anyway. So 9 of 58 positives are real cases (15%). Percentages hide this because "95% specificity" sounds high, yet 5% of a huge majority is a big number. Think in counts per 1000 rather than percentages, and ask for the natural frequency before interpreting a test result.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي النوعية 99%: الموجبين الكاذبين بينزلوا من 49 لـ 10، والبعدي بيطلع لحوالين 47%.',
    en: '<b>Try this:</b> set specificity to 99%: false positives drop from 49 to 10 and the posterior climbs to about 47%.'
  },
  schematic: false,
  source: { label: 'Base rate fallacy; natural frequencies', url: 'https://en.wikipedia.org/wiki/Base_rate_fallacy' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.62 });

    var prev = 1, sens = 90, spec = 95;
    var mPost = api.metric({ label: { ar: 'P(مريض | موجب)', en: 'P(disease | +)' } });
    var mPos = api.metric({ label: { ar: 'عدد الموجبين / 1000', en: 'positives / 1000' } });
    var mReal = api.metric({ label: { ar: 'منهم مرضى فعلاً', en: 'of them real cases' } });
    var mMiss = api.metric({ label: { ar: 'مرضى فاتوا الاختبار', en: 'cases missed' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الانتشار (لكل 1000)', en: 'Prevalence (per 1000)' }, min: 1, max: 200, step: 1, value: prev,
      format: function (v) { return String(v); }, oninput: function (v) { prev = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الحساسية', en: 'Sensitivity' }, min: 50, max: 100, step: 1, value: sens,
      format: function (v) { return v + '%'; }, oninput: function (v) { sens = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'النوعية', en: 'Specificity' }, min: 80, max: 100, step: 1, value: spec,
      format: function (v) { return v + '%'; }, oninput: function (v) { spec = v; draw(); }
    });

    function draw() {
      var N = 1000;
      var sick = prev, well = N - sick;
      var tp = sick * sens / 100, fn = sick - tp;
      var fp = well * (100 - spec) / 100, tn = well - fp;
      var post = tp / Math.max(1e-9, tp + fp);
      mPost.set((post * 100).toFixed(1) + '%');
      mPos.set((tp + fp).toFixed(1));
      mReal.set(tp.toFixed(1));
      mMiss.set(fn.toFixed(1));

      // مصفوفة 40×25 = 1000
      var pg = { ctx: st.ctx };
      var cols = 40, rows = 25, gap = 2;
      var availW = st.w - 40, availH = st.h - 70;
      var cell = Math.min((availW - cols * gap) / cols, (availH - rows * gap) / rows);
      var ox = (st.w - (cols * (cell + gap) - gap)) / 2, oy = 34;
      // ترتيب: المرضى في الأول (موجب حقيقي ثم فايت)، بعدهم سليمين موجبين كاذبين، بعدهم سليمين سالبين
      var idx = 0;
      for (var i = 0; i < N; i++) {
        var col = i % cols, row = Math.floor(i / cols);
        var x = ox + col * (cell + gap), y = oy + row * (cell + gap);
        var fill;
        if (i < tp) fill = 'rgba(91,217,122,0.95)';        // مريض وموجب
        else if (i < tp + fn) fill = 'rgba(239,100,114,0.55)'; // مريض فات
        else if (i < tp + fn + fp) fill = 'rgba(247,178,63,0.85)'; // سليم موجب كاذب
        else fill = 'rgba(93,110,132,0.28)';
        D.box(pg, x, y, cell, cell, { fill: fill, radius: Math.min(2, cell / 3) });
        idx++;
      }
      var lx = 20, ly = st.h - 16;
      var items = [
        { label: api.t('مريض وموجب ' + tp.toFixed(0), 'sick, positive ' + tp.toFixed(0)), color: 'rgba(91,217,122,0.95)' },
        { label: api.t('مريض فات ' + fn.toFixed(0), 'sick, missed ' + fn.toFixed(0)), color: 'rgba(239,100,114,0.55)' },
        { label: api.t('سليم موجب كاذب ' + fp.toFixed(0), 'healthy, false positive ' + fp.toFixed(0)), color: 'rgba(247,178,63,0.85)' },
        { label: api.t('سليم سالب ' + tn.toFixed(0), 'healthy, negative ' + tn.toFixed(0)), color: 'rgba(93,110,132,0.6)' }
      ];
      var cx = 20;
      items.forEach(function (it) {
        D.box(pg, cx, ly - 6, 10, 6, { fill: it.color });
        D.note(pg, cx + 14, ly, it.label, { size: 9 });
        cx += 190;
      });
      D.note(pg, st.w - 20, 20, api.t('من ' + (tp + fp).toFixed(0) + ' موجب، ' + tp.toFixed(0) + ' بس مرضى',
        'of ' + (tp + fp).toFixed(0) + ' positives only ' + tp.toFixed(0) + ' are real'), { size: 10, align: 'right', color: D.C.amber });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> النسب بتخفي الأعداد. ارسم الألف مربع، وهتشوف بنفسك إن الموجبين الكاذبين ممكن يكونوا أكتر من الحقيقيين.',
      '<b>Takeaway:</b> percentages hide counts. Draw the thousand squares and you can see for yourself that false positives can outnumber true ones.'));

    api.onRedraw(draw);
    draw();
  }
});
