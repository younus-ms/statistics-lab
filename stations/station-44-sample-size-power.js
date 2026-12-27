// ==========================================================================
// المحطة 44 — حجم العيّنة للقوة المطلوبة
// الفكرة: n = ((z₁₋α/₂ + z₁₋β) / d)²، حيث d = التأثير بوحدات σ.
// المحطة بتحسب n المطلوبة وتقارنها بالقوة الفعلية عند n الحالية.
// الأرقام: d=0.5 وα=0.05 وقوة 80% ← n ≈ 63 لكل مجموعة (تقريب شهير: 64).
// المرجع: حساب حجم العيّنة لاختبار t؛ Cohen (1988) للقيم المرجعية للتأثير.
// ==========================================================================
LAB.define({
  id: 'sample-size-power', num: 44,
  category: 'tests',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20h18"/><path d="M5 20V14M9 20V10M13 20V6M17 20V12M21 20V8"/><path d="M5 6l3 3" opacity=".6"/></svg>',
  title: { ar: 'كام واحد أحتاج؟ حساب حجم العيّنة', en: 'How many do I need? Planning a sample' },
  subtitle: { ar: 'القوة قبل التجربة', en: 'Power before the experiment' },
  card: {
    ar: 'حدد التأثير اللي بيهمك والقوة اللي عايزها: n بتطلع من معادلة، مش من التخمين.',
    en: 'Set the effect that matters and the power you want: n comes out of a formula, not a guess.'
  },
  fact: {
    ar: 'n لكل مجموعة ≈ ((z₁₋α/₂ + z₁₋β)/d)²، حيث d = الفرق بوحدات الانحراف المعياري (0.2 صغير، 0.5 متوسط، 0.8 كبير عند كوهين). لأجل d=0.5 وα=0.05 وقوة 80%: n = ((1.96+0.84)/0.5)² = 31.4، وللاختبار t الدقيق حوالي 64 (المعادلة بتقلل شوية وتحتاج تصحيحًا). الدرس العملي: التأثيرات الصغيرة بتطلب عيّنات ضخمة — d=0.2 بيطلب حوالي 394 لكل مجموعة عند نفس الإعدادات. وده معناه إن «دراسة صغيرة بتلاقي تأثيرًا صغيرًا» غالبًا نتيجة غير مستقرة.',
    en: 'n per group ≈ ((z₁₋α/₂ + z₁₋β)/d)², with d the difference in standard-deviation units (0.2 small, 0.5 medium, 0.8 large in Cohen’s terms). For d=0.5, α=0.05 and 80% power the formula gives about 31 per group, and the exact t calculation about 64 — the approximation is optimistic and needs the correction. The practical lesson: small effects demand large samples, with d=0.2 needing roughly 394 per group on the same settings, so a small study that reports a small effect is usually an unstable result.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> d = 0.5 ← حوالي 64 لكل مجموعة؛ d = 0.2 ← حوالي 394؛ d = 0.8 ← حوالي 26.',
    en: '<b>Try this:</b> d = 0.5 needs about 64 per group, d = 0.2 about 394, and d = 0.8 about 26.'
  },
  schematic: false,
  source: { label: 'Sample size for a two-sample comparison; Cohen (1988) effect sizes', url: 'https://en.wikipedia.org/wiki/Sample_size_determination' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var d = 0.5, alpha = 0.05, powerTarget = 0.8;
    var mN = api.metric({ label: { ar: 'n لكل مجموعة', en: 'n per group' } });
    var mNExact = api.metric({ label: { ar: 'n بتصحيح t', en: 'n with t correction' } });
    var mTotal = api.metric({ label: { ar: 'الإجمالي', en: 'Total' } });
    var mPow = api.metric({ label: { ar: 'القوة عند هذا n', en: 'Power at that n' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم التأثير d', en: 'Effect size d' }, min: 0.1, max: 1.2, step: 0.05, value: d,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { d = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'القوة المستهدفة', en: 'Target power' },
      options: [{ value: '0.8', label: { ar: '80%', en: '80%' } }, { value: '0.9', label: { ar: '90%', en: '90%' } }],
      value: '0.8', onchange: function (v) { powerTarget = Number(v); draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'α', en: 'α' },
      options: [{ value: '0.05', label: { ar: '5%', en: '5%' } }, { value: '0.01', label: { ar: '1%', en: '1%' } }],
      value: '0.05', onchange: function (v) { alpha = Number(v); draw(); }
    });

    function draw() {
      var za = S.normalInv(1 - alpha / 2), zb = S.normalInv(powerTarget);
      var approx = Math.pow((za + zb) / d, 2);
      // تصحيح t: نبحث عن أصغر n تحقق القوة المطلوبة بتوزيع t غير مركزي تقريبيًا
      // (نستخدم توزيع t العادي على الإحصاء المزحزح كتقريب كافٍ للتدريس).
      var nExact = 2;
      for (var nn = 3; nn <= 5000; nn++) {
        var df = 2 * nn - 2, crit = S.tInv(1 - alpha / 2, df);
        var shift = d * Math.sqrt(nn / 2);
        var pw = 1 - S.tCdf(crit - shift, df);
        if (pw >= powerTarget) { nExact = nn; break; }
      }
      mN.set(String(Math.ceil(approx)));
      mNExact.set(String(nExact));
      mTotal.set(String(2 * nExact));
      var df2 = 2 * nExact - 2;
      mPow.set(((1 - S.tCdf(S.tInv(1 - alpha / 2, df2) - d * Math.sqrt(nExact / 2), df2)) * 100).toFixed(1));

      // منحنى القوة ضد n
      var maxN = Math.min(600, Math.max(40, nExact * 3));
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 2, xmax: maxN, ymin: 0, ymax: 1, pad: { l: 46, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, [0, 0.25, 0.5, 0.75, 0.8, 1], function (v) { return Math.round(v * 100) + '%'; });
      D.axes(p);
      var xs = [], ys = [];
      for (var k = 2; k <= maxN; k++) {
        var dfk = 2 * k - 2;
        xs.push(k); ys.push(1 - S.tCdf(S.tInv(1 - alpha / 2, dfk) - d * Math.sqrt(k / 2), dfk));
      }
      D.line(p, xs, ys, { color: D.C.teal, width: 2.4 });
      D.hline(p, powerTarget, { color: 'rgba(91,217,122,0.8)', label: api.t('الهدف', 'target') });
      D.vline(p, nExact, { color: D.C.amber, label: 'n = ' + nExact });
      D.gridX(p, D.niceTicks(2, maxN, 6), function (v) { return String(Math.round(v)); });
      D.note(p, p.x0, p.y1 + 4, api.t('حجم العيّنة لكل مجموعة', 'sample size per group'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> حجم العيّنة بيتحسب قبل التجربة من التأثير اللي بيهمك. التأثير الصغير بيطلب عيّنة كبيرة، ومفيش طريقة تلتف حوالين ده.',
      '<b>Takeaway:</b> sample size is computed before the experiment from the effect that matters. A small effect needs a large sample, and there is no way around it.'));

    api.onRedraw(draw);
    draw();
  }
});
