// ==========================================================================
// المحطة 63 — المقارنات المتعددة وخطر النتائج الكاذبة
// الفكرة: كل مقارنة إضافية بتزوّد فرصة نتيجة «معنوية» بالصدفة. عند α=0.05
// و10 مقارنات، احتمال نتيجة كاذبة واحدة على الأقل ≈ 40%.
// الأرقام: كل الأزواج تُختبر بـ Welch t، ثم تصحيح بونفروني α/m.
// المرجع: مشكلة المقارنات المتعددة؛ تصحيح بونفروني.
// ==========================================================================
LAB.define({
  id: 'multiple-comp', num: 63,
  category: 'anova',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h7M4 12h11M4 18h5"/><circle cx="17" cy="6" r="1.3"/><circle cx="19" cy="12" r="1.3"/><circle cx="13" cy="18" r="1.3"/></svg>',
  title: { ar: 'كل مقارنة زيادة = فرصة زيادة لنتيجة كاذبة', en: 'Every extra comparison is another chance at a false positive' },
  subtitle: { ar: 'المقارنات المتعددة', en: 'Multiple comparisons' },
  card: {
    ar: 'زوّد عدد المجموعات: عدد الأزواج بيتضاعف، وحد القبول لازم ينزل. من غير تصحيح، الاختبارات الكتيرة هتلاقي فروق مش موجودة.',
    en: 'Add groups and the number of pairs explodes while the cut-off has to fall. Without a correction, many tests will find differences that are not there.'
  },
  fact: {
    ar: 'لو كل اختبار عند α=0.05 ومستقل عن التاني، احتمال نتيجة كاذبة واحدة على الأقل في m اختبار = 1−0.95^m. عند m=10 ده 40%، وعند m=45 (10 مجموعات) 90%. تصحيح بونفروني بيقارن كل قيمة احتمالية بـ α/m، وده بيحفظ معدل الخطأ العائلي تحت α لكنه محافظ (بيقلل القدرة). بدائل: Holm، Benjamini–Hochberg لمعدل الاكتشاف الكاذب. والأهم: اختار المقارنات قبل ما تشوف البيانات، مش بعدها.',
    en: 'With each test at α=0.05 and independent, the chance of at least one false positive across m tests is 1−0.95^m: 40% at m=10 and 90% at m=45 (ten groups). Bonferroni compares each p-value with α/m, which keeps the family-wise error rate at or below α but is conservative and costs power. Alternatives: Holm, or Benjamini–Hochberg for a false discovery rate. Most important: choose the comparisons before you look at the data, not after.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الفرق بين المجموعات صفر — لسه هتلاقي «نتيجة معنوية» أحيانًا قبل التصحيح، وده بالظبط المشكلة.',
    en: '<b>Try this:</b> set the gap to zero. You will still get an occasional "significant" result before correction — that is exactly the problem.'
  },
  schematic: false,
  source: { label: 'Multiple comparisons; Bonferroni correction', url: 'https://en.wikipedia.org/wiki/Multiple_comparisons_problem' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.55 });

    var k = 4, gap = 3, noise = 8, n = 20;
    var mPairs = api.metric({ label: { ar: 'عدد المقارنات', en: 'Comparisons' } });
    var mMin = api.metric({ label: { ar: 'أصغر p خام', en: 'smallest raw p' } });
    var mBonf = api.metric({ label: { ar: 'حد بونفروني', en: 'Bonferroni cut-off' } });
    var mPass = api.metric({ label: { ar: 'اللي عدّت (خام ← مصحّح)', en: 'passing (raw → corrected)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد المجموعات', en: 'Number of groups' }, min: 2, max: 6, step: 1, value: k,
      format: function (v) { return String(v); }, oninput: function (v) { k = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الفرق بين المجموعات', en: 'Gap between groups' }, min: 0, max: 8, step: 0.5, value: gap,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { gap = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التشتت الداخلي', en: 'Within-group spread' }, min: 2, max: 20, step: 1, value: noise,
      format: function (v) { return String(v); }, oninput: function (v) { noise = v; draw(); }
    });

    function draw() {
      var r = S.rng(6300), gs = [];
      for (var g = 0; g < k; g++) {
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(50 + gap * g + noise * r.normal());
        gs.push(arr);
      }
      var pairs = [], letters = 'ABCDEF';
      for (var a1 = 0; a1 < k; a1++) {
        for (var b1 = a1 + 1; b1 < k; b1++) {
          var tt = S.tTest2(gs[a1], gs[b1]);
          pairs.push({ i: a1, j: b1, p: tt.p, d: Math.abs(tt.diff), label: letters[a1] + '–' + letters[b1] });
        }
      }
      var m = pairs.length;
      var bonf = 0.05 / m;
      var minP = Math.min.apply(null, pairs.map(function (q) { return q.p; }));
      var passRaw = pairs.filter(function (q) { return q.p < 0.05; }).length;
      var passB = pairs.filter(function (q) { return q.p < bonf; }).length;
      mPairs.set(String(m));
      mMin.set(minP < 0.001 ? '<0.001' : minP.toFixed(3));
      mBonf.set(bonf.toFixed(4));
      mPass.set(passRaw + ' ← ' + passB);

      // رسم صفوف: كل صف زوج، الطول = −log10(p)
      var pg = { ctx: st.ctx };
      var padL = 54, padR = 16, padT = 34, padB = 30;
      var x0 = padL, x1 = st.w - padR;
      var logs = pairs.map(function (q) { return -Math.log(Math.max(q.p, 1e-6)) / Math.LN10; });
      var maxLog = Math.max(2.4, Math.max.apply(null, logs) + 0.5);
      function px(v) { return x0 + (v / maxLog) * (x1 - x0); }
      var rowH = Math.min(30, (st.h - padT - padB) / m);

      // خلفية وأعمدة
      var ctx = st.ctx;
      ctx.save();
      ctx.fillStyle = 'rgba(12,20,34,0.55)';
      ctx.fillRect(x0, padT - 8, x1 - x0, st.h - padT - padB + 8);
      ctx.restore();
      for (var q1 = 0; q1 < m; q1++) {
        var yTop = padT + q1 * rowH;
        var h = Math.max(6, rowH * 0.5);
        var isSig = pairs[q1].p < 0.05;
        D.box(pg, x0, yTop, Math.max(1, px(logs[q1]) - x0), h, { fill: isSig ? 'rgba(239,100,114,0.55)' : 'rgba(147,166,192,0.35)' });
        D.note(pg, x0 - 6, yTop + h * 0.8, pairs[q1].label, { size: 10, align: 'right' });
        D.note(pg, px(logs[q1]) + 4, yTop + h * 0.8, pairs[q1].p < 0.001 ? '<.001' : pairs[q1].p.toFixed(3), { size: 9, color: isSig ? D.C.red : 'rgba(147,166,192,0.9)' });
      }
      // خط α=0.05 وخط بونفروني
      var l05 = -Math.log(0.05) / Math.LN10, lB = -Math.log(bonf) / Math.LN10;
      D.seg(pg, px(l05), padT - 8, px(l05), st.h - padB, { color: D.C.amber, width: 1.4, dash: [4, 4] });
      D.note(pg, px(l05) + 3, padT - 14, 'α=0.05', { size: 9, color: D.C.amber });
      if (lB < maxLog) {
        D.seg(pg, px(lB), padT - 8, px(lB), st.h - padB, { color: D.C.teal, width: 1.6, dash: [4, 4] });
        D.note(pg, px(lB) + 3, padT - 14, api.t('بونفروني', 'Bonferroni'), { size: 9, color: D.C.teal });
      }
      // محور أفقي
      D.seg(pg, x0, st.h - padB, x1, st.h - padB, { color: D.C.line, width: 1 });
      var ticks = D.niceTicks(0, maxLog, 4);
      ticks.forEach(function (v) {
        D.seg(pg, px(v), st.h - padB, px(v), st.h - padB + 4, { color: D.C.line });
        D.note(pg, px(v), st.h - padB + 16, v.toFixed(1), { size: 9, align: 'center' });
      });
      D.note(pg, x1, st.h - 4, api.t('−log₁₀(p)  ← أقوى', '−log₁₀(p)  stronger →'), { size: 9, align: 'right' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> مع 10 مجموعات فيه 45 مقارنة: حد 0.05 بيضمن نتيجة كاذبة تقريبًا. صحّح الحد، أو اختار المقارنات قبل ما تبص على البيانات.',
      '<b>Takeaway:</b> ten groups give 45 comparisons, so a 0.05 cut-off almost guarantees a false hit. Correct the cut-off, or fix the comparisons before you look at the data.'));

    api.onRedraw(draw);
    draw();
  }
});
