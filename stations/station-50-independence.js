// ==========================================================================
// المحطة 50 — اختبار الاستقلالية (جدول 2×2)
// الفكرة: هل المتغيران مرتبطان؟ χ² على جدول التوافق، أو بشكل أوضح:
// مقارنة النسب داخل كل صف.
// الأرقام: جدول 2×2 بحجم 200: إذا كانت النسب 60% و40% ← χ² ≈ 8.0 (df=1)، p ≈ 0.005.
// المرجع: Pearson chi-square test of independence؛ تصحيح ييتس للجداول الصغيرة.
// ==========================================================================
LAB.define({
  id: 'independence', num: 50,
  category: 'tests',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16"/></svg>',
  title: { ar: 'هل المتغيران مرتبطان؟ جدول 2×2', en: 'Are the two variables linked? A 2×2 table' },
  subtitle: { ar: 'اختبار الاستقلالية', en: 'The test of independence' },
  card: {
    ar: 'حرّك نسبة النجاح في كل مجموعة: لما النسبتين تتساووا، الإحصاء بيقرب من الصفر والاستقلال بيثبت.',
    en: 'Move the success rate in each group: when the rates match, the statistic drops to zero and independence holds.'
  },
  fact: {
    ar: 'الاختبار بيقارن التكرارات المرصودة في الجدول بالتكرارات المتوقعة لو كان المتغيران مستقلين: E = (صف × عمود)/الإجمالي، وχ² = Σ (O−E)²/E بدرجة حرية واحدة في 2×2. النتيجة بتقول «في ارتباط» مش «السبب هو ده»: الارتباط ممكن يكون بسبب متغير ثالث (مُربِك)، أو عكسي (النتيجة بتسبب السبب المفترض). في الجداول الصغيرة (أي خلية متوقعة أقل من 5) يُستخدم اختبار فيشر الدقيق بدل كاي مربع.',
    en: 'The test compares observed cell counts with the counts expected under independence: E = (row × column)/total and χ² = Σ (O−E)²/E with one degree of freedom in a 2×2 table. A result says the variables are associated, never that one causes the other: the link may come from a third variable (confounding) or run backwards. In small tables, where any expected count falls below 5, Fisher’s exact test replaces chi-square.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي نسبتي المجموعتين 50% و50%: χ² صفر تقريبًا. بعدين خلّيها 65% و35% وشوف الإحصاء بيعدّي 3.84.',
    en: '<b>Try this:</b> set both rates to 50% and χ² sits near zero; set them to 65% and 35% and it passes 3.84.'
  },
  schematic: false,
  source: { label: 'Pearson chi-square test of independence; Fisher exact for small cells', url: 'https://en.wikipedia.org/wiki/Chi-squared_test' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var n1 = 100, n2 = 100, p1 = 0.6, p2 = 0.4;
    var mChi = api.metric({ label: { ar: 'الإحصاء χ²', en: 'χ² statistic' } });
    var mP = api.metric({ label: { ar: 'القيمة الاحتمالية', en: 'p-value' } });
    var mDiff = api.metric({ label: { ar: 'فرق النسب', en: 'Rate difference' }, unit: '%' });
    var mVerdict = api.metric({ label: { ar: 'القراءة', en: 'Reading' } });

    api.ui.slider(api.panel, {
      label: { ar: 'نسبة النجاح: مجموعة 1', en: 'Success rate: group 1' }, min: 0.1, max: 0.9, step: 0.05, value: p1,
      format: function (v) { return Math.round(v * 100) + '%'; }, oninput: function (v) { p1 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'نسبة النجاح: مجموعة 2', en: 'Success rate: group 2' }, min: 0.1, max: 0.9, step: 0.05, value: p2,
      format: function (v) { return Math.round(v * 100) + '%'; }, oninput: function (v) { p2 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم كل مجموعة', en: 'Group size' }, min: 20, max: 400, step: 20, value: n1,
      format: function (v) { return String(v); }, oninput: function (v) { n1 = n2 = v; draw(); }
    });

    function draw() {
      var a = Math.round(n1 * p1), b = n1 - a, c = Math.round(n2 * p2), d = n2 - c;
      var total = a + b + c + d;
      var rows = [a + b, c + d], cols = [a + c, b + d];
      var exp = [[rows[0] * cols[0] / total, rows[0] * cols[1] / total], [rows[1] * cols[0] / total, rows[1] * cols[1] / total]];
      var obs = [[a, b], [c, d]];
      var chi = 0;
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) chi += Math.pow(obs[i][j] - exp[i][j], 2) / exp[i][j];
      var p = 1 - S.chi2Cdf(chi, 1);
      mChi.set(chi.toFixed(2)); mP.set(p.toFixed(4));
      mDiff.set((Math.abs(p1 - p2) * 100).toFixed(0));
      var v = p < 0.05 ? api.t('ارتباط معنوي', 'association') : api.t('مفيش دليل على ارتباط', 'no evidence of association');
      mVerdict.set(v);
      mVerdict.tone(p < 0.05 ? D.C.amber : D.C.grey);
      mChi.tone(chi > 3.84 ? D.C.amber : D.C.green);

      var p1p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 24, r: 24, t: 30, b: 44 } });
      D.bg(p1p);
      // جدول مرسوم: صفان، وعمودان، وارتفاع كل صف بحجمه
      var tw = st.w * 0.46, tx = (st.w - tw) / 2, ty = st.h * 0.24, th = st.h * 0.44;
      var rowH = [th * rows[0] / total, th * rows[1] / total];
      var colW = [tw * cols[0] / total, tw * cols[1] / total];
      var colors = [['rgba(91,217,122,0.35)', 'rgba(91,217,122,0.12)'], ['rgba(247,178,63,0.35)', 'rgba(247,178,63,0.12)']];
      var y = ty;
      for (var r2 = 0; r2 < 2; r2++) {
        var x = tx;
        for (var c2 = 0; c2 < 2; c2++) {
          D.box(p1p, x, y, colW[c2], rowH[r2], { fill: colors[r2][c2], stroke: 'rgba(147,166,192,0.4)' });
          D.note(p1p, x + colW[c2] / 2, y + rowH[r2] / 2 + 4, String(obs[r2][c2]), { align: 'center', size: 13, color: '#eaf1fa' });
          x += colW[c2];
        }
        y += rowH[r2];
      }
      D.note(p1p, tx - 8, ty + rowH[0] / 2 + 4, api.t('مجموعة 1', 'group 1'), { align: 'right', size: 10 });
      D.note(p1p, tx - 8, ty + rowH[0] + rowH[1] / 2 + 4, api.t('مجموعة 2', 'group 2'), { align: 'right', size: 10 });
      D.note(p1p, tx + colW[0] / 2, ty - 8, api.t('نجاح', 'success'), { align: 'center', size: 10 });
      D.note(p1p, tx + colW[0] + colW[1] / 2, ty - 8, api.t('فشل', 'failure'), { align: 'center', size: 10 });
      D.note(p1p, tx, st.h - 12, api.t('مساحة الخلية نسبية لتكرارها', 'cell area is proportional to its count'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> اختبار الاستقلالية بيقول «فيه ارتباط» أو «مفيش دليل»، وما بيقولش السبب. الارتباط ممكن يكون من متغير تالت أو في الاتجاه العكسي.',
      '<b>Takeaway:</b> the independence test says "associated" or "no evidence", never "this causes that". A third variable or the reverse direction can produce the same table.'));

    api.onRedraw(draw);
    draw();
  }
});
