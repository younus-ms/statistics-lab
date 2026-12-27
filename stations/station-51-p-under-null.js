// ==========================================================================
// المحطة 51 — توزيع p تحت الفرض الصفري
// الفكرة: لو الفرض الصفري صحيح، p-value موزّعة بانتظام على [0,1] — يعني 5%
// من التجارب بتطلع p < 0.05 بالصدفة وحدها. المحطة بتحاكي 1000 تجربة.
// الأرقام: مع 20 اختبارًا مستقلًا، احتمال إن واحد على الأقل يطلع p < 0.05
// = 1 − 0.95²⁰ = 64%.
// المرجع: التوزيع المنتظم لـ p تحت H0؛ مشكلة الاختبارات المتعددة.
// ==========================================================================
LAB.define({
  id: 'p-under-null', num: 51,
  category: 'tests',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="14" width="4" height="6"/><rect x="9" y="9" width="4" height="11"/><rect x="15" y="6" width="4" height="14" opacity=".6"/><path d="M3 5h18" opacity=".4"/></svg>',
  title: { ar: 'ليه «معنوي» بيحصل بالصدفة؟', en: 'Why "significant" happens by chance' },
  subtitle: { ar: 'توزيع p والاختبارات المتعددة', en: 'The p distribution and multiple tests' },
  card: {
    ar: 'شوف مدرّج قيم p من تجارب فرضها الصفري صحيح: مسطّح. 5% منها تحت 0.05 بلا أي تأثير حقيقي.',
    en: 'Look at the histogram of p from experiments where the null is true: it is flat, with 5% below 0.05 and no real effect anywhere.'
  },
  fact: {
    ar: 'لو H0 صحيح، p-value بتتوزع بانتظام على [0,1]: احتمال إن p < 0.05 هو 5% بالظبط، واحتمال p < 0.5 هو 50%. ده معناه إنك لو جرّبت 20 فرضًا صحيحًا، احتمال إن واحد على الأقل يطلع «معنوي» عند 5% = 1 − 0.95²⁰ = 64%. ولذلك الاختبارات المتعددة بتحتاج تصحيحًا: بونفيروني (اقسم α على عدد الاختبارات) أو بنجاميني–هوكبرج (يضبط نسبة الاكتشافات الكاذبة). وده كمان تفسير «أزمة التكرار»: نتيجة p < 0.05 من دراسة واحدة دليل ضعيف لوحدها.',
    en: 'When the null is true, p is uniform on [0,1]: the chance p < 0.05 is exactly 5% and the chance p < 0.5 is 50%. So testing twenty true hypotheses gives a 1 − 0.95²⁰ = 64% chance that at least one lands "significant" at 5%. That is why multiple testing needs a correction — Bonferroni (divide α by the number of tests) or Benjamini–Hochberg (control the false discovery rate) — and why a single p < 0.05 is weak evidence on its own.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد عدد التجارب لـ 2000: نسبة p < 0.05 بتفضل حوالي 5% — الطبيعة المسطحة للتوزيع.',
    en: '<b>Try this:</b> raise the run count to 2,000 and the share below 0.05 stays near 5%, the flat distribution showing itself.'
  },
  schematic: false,
  source: { label: 'Uniform distribution of p under the null; multiple-testing corrections', url: 'https://en.wikipedia.org/wiki/Multiple_comparisons_problem' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var runs = 500, n = 20, tests = 1;
    var mUnder5 = api.metric({ label: { ar: 'نسبة p < 0.05', en: 'Share with p < 0.05' }, unit: '%' });
    var mMin = api.metric({ label: { ar: 'أصغر p', en: 'Smallest p' } });
    var mAtLeast = api.metric({ label: { ar: 'فرصة «معنوي» في k اختبار', en: 'Chance of one hit in k tests' }, unit: '%' });
    var mVerdict = api.metric({ label: { ar: 'الحالة', en: 'State' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد التجارب', en: 'Experiments' }, min: 100, max: 3000, step: 100, value: runs,
      format: function (v) { return api.fmt(v); }, oninput: function (v) { runs = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد الاختبارات في الدراسة k', en: 'Tests in the study k' }, min: 1, max: 50, step: 1, value: tests,
      format: function (v) { return String(v); }, oninput: function (v) { tests = v; draw(); }
    });

    function draw() {
      // كل تجربة: H0 صحيح (فرق صفر)، فالإحصاء توزيع طبيعي قياسي، وp = مساحة الذيلين.
      var r = S.rng(5100), ps = [];
      for (var i = 0; i < runs; i++) {
        var z = r.normal();
        ps.push(2 * (1 - S.normalCdf(Math.abs(z))));
      }
      var under = ps.filter(function (v) { return v < 0.05; }).length;
      mUnder5.set((under / runs * 100).toFixed(1));
      mMin.set(Math.min.apply(null, ps).toFixed(4));
      mAtLeast.set(((1 - Math.pow(0.95, tests)) * 100).toFixed(1));
      mVerdict.set(tests > 1 ? api.t('اختبارات متعددة: محتاج تصحيح', 'multiple tests: correct needed') : api.t('اختبار واحد', 'single test'));
      mVerdict.tone(tests > 1 ? D.C.amber : D.C.grey);

      var bins = 20, hg = S.histogram(ps, bins, 0, 1);
      var maxC = Math.max.apply(null, hg.counts);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: maxC * 1.25, pad: { l: 44, r: 16, t: 24, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, maxC * 1.25, 4), function (v) { return String(Math.round(v)); });
      D.axes(p);
      var wpx = Math.max(2, (p.x1 - p.x0) / bins - 1.5);
      var centers = hg.counts.map(function (c, i2) { return hg.lo + (i2 + 0.5) * hg.w; });
      D.bars(p, centers, hg.counts, {
        wPx: wpx, color: function (i2) { return centers[i2] < 0.05 ? 'rgba(239,100,114,0.85)' : 'rgba(74,168,224,0.6)'; }
      });
      // خط المستوى المتوقع (مسطح)
      D.hline(p, runs / bins, { color: D.C.amber, label: api.t('المستوى المتوقع', 'expected level') });
      D.vline(p, 0.05, { color: 'rgba(239,100,114,0.8)', label: '0.05' });
      D.gridX(p, [0, 0.2, 0.4, 0.6, 0.8, 1], function (v) { return v.toFixed(1); });
      D.note(p, p.x0, p.y1 + 4, api.t('قيمة p من تجارب فرضها الصفري صحيح', 'p from experiments where the null is true'), { size: 10 });
      D.note(p, p.x1, p.y1 + 4, api.t('المدرّج مسطّح', 'the histogram is flat'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> تحت الفرض الصفري p مسطّحة، فـ 5% «معنوية» بتيجي بالصدفة. كل ما تختبر أكتر، زادت فرصة نتيجة كاذبة — لده الاختبارات المتعددة محتاجة تصحيح.',
      '<b>Takeaway:</b> under the null p is flat, so 5% of results come up "significant" by chance. The more tests you run, the more likely a false hit, which is why multiple testing needs correcting.'));

    api.onRedraw(draw);
    draw();
  }
});
