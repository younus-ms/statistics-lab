// ==========================================================================
// المحطة 42 — القيمة الاحتمالية مساحة ذيل
// الفكرة: p-value هي احتمال الحصول على نتيجة «متطرفة» زي المرصودة أو أكثر،
// بشرط إن الفرض الصفري صحيح. المحطة بتحرّك الإحصاء والاختبار (ذيل واحد/اثنين)
// وبتظلل المساحة.
// الأرقام: z = 1.96 ← p = 0.05 (ذيلين)؛ z = 2.58 ← p = 0.01.
// المرجع: تعريف p-value (ASA statement 2016) ومساحة الذيل.
// ==========================================================================
LAB.define({
  id: 'p-value', num: 42,
  category: 'tests',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 19c5 0 4-13 9-13s4 13 9 13"/><path d="M15 19v-3M20 19v-1" opacity=".8"/></svg>',
  title: { ar: 'القيمة الاحتمالية: مساحة، مش حكم', en: 'The p-value: an area, not a verdict' },
  subtitle: { ar: 'قراءة الذيل', en: 'Reading the tail' },
  card: {
    ar: 'حرّك الإحصاء: p هي المساحة في الذيل. عند 1.96 المساحة 5% بالظبط — وده كل اللي في الحكاية.',
    en: 'Move the statistic: p is the tail area. At 1.96 that area is exactly 5%, and that is the whole story.'
  },
  fact: {
    ar: 'p-value = احتمال نتيجة متطرفة زي المرصودة أو أكثر، لو الفرض الصفري صحيح. هي مساحة ذيل تحت التوزيع المفترض، مش احتمال إن الفرض صحيح ولا احتمال إن النتيجة «حصلت بالصدفة». z = 1.96 بيقطع 2.5% في كل ذيل، فمجموع الذيلين 5%؛ وz = 2.58 ← 1%؛ وz = 3.29 ← 0.1%. الملاحظة المهمة (بيان الجمعية الإحصائية الأمريكية 2016): p مش مقياس لحجم الأثر ولا لدليل على الفرض، و0.049 و0.051 فرقهم مش معنوي إحصائيًا ولا عمليًا.',
    en: 'A p-value is the chance of a result at least as extreme as the one observed, assuming the null hypothesis is true. It is a tail area under an assumed distribution, not the probability that the hypothesis is true, nor the probability that the result happened "by chance". z = 1.96 cuts 2.5% in each tail, so two tails make 5%; z = 2.58 gives 1% and 3.29 gives 0.1%. The caution from the American Statistical Association’s 2016 statement: p is not a measure of effect size nor evidence for a hypothesis, and the gap between 0.049 and 0.051 is neither statistically nor practically meaningful.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> بدّل بين ذيل واحد وذيلين: نفس الإحصاء، وp بتنصّف أو بتتضاعف. لازم تقول أي اختبار استخدمت.',
    en: '<b>Try this:</b> switch between one and two tails: same statistic, and p halves or doubles. You must say which test you ran.'
  },
  schematic: false,
  source: { label: 'ASA Statement on p-values (2016); tail-area definition', url: 'https://en.wikipedia.org/wiki/P-value' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var stat = 1.96, twoTails = true;
    var mP = api.metric({ label: { ar: 'القيمة الاحتمالية p', en: 'p-value' } });
    var mArea = api.metric({ label: { ar: 'المساحة المظللة', en: 'Shaded area' }, unit: '%' });
    var mCrit = api.metric({ label: { ar: 'الحد عند 5%', en: '5% threshold' } });
    var mVerdict = api.metric({ label: { ar: 'القراءة', en: 'Reading' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الإحصاء المرصود z', en: 'Observed statistic z' }, min: 0, max: 4.5, step: 0.05, value: stat,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { stat = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'نوع الاختبار', en: 'Test type' },
      options: [
        { value: 'two', label: { ar: 'ذيلان', en: 'Two tails' } },
        { value: 'one', label: { ar: 'ذيل واحد', en: 'One tail' } }
      ],
      value: 'two', onchange: function (v) { twoTails = (v === 'two'); draw(); }
    });

    function draw() {
      var p1 = 1 - S.normalCdf(stat);
      var p = twoTails ? 2 * p1 : p1;
      mP.set(p.toFixed(4));
      mArea.set((p * 100).toFixed(2));
      mCrit.set((twoTails ? 1.959964 : 1.644854).toFixed(2));
      mVerdict.set(p < 0.05 ? api.t('أقل من 5%', 'below 5%') : api.t('أكبر من 5%', 'above 5%'));
      mVerdict.tone(p < 0.05 ? D.C.green : D.C.grey);

      var hi = 4.6;
      var yMax = S.normalPdf(0) * 1.12;
      var p1p = D.plot(st.ctx, st.w, st.h, { xmin: -hi, xmax: hi, ymin: 0, ymax: yMax, pad: { l: 18, r: 18, t: 24, b: 40 } });
      D.bg(p1p);
      // الذيلان المظللان
      var xs = [], ys = [];
      for (var v = stat; v <= hi; v += hi / 200) { xs.push(v); ys.push(S.normalPdf(v)); }
      D.area(p1p, xs, ys, 0, 'rgba(239,100,114,0.35)');
      if (twoTails) {
        var xs2 = [], ys2 = [];
        for (var w = -hi; w <= -stat; w += hi / 200) { xs2.push(w); ys2.push(S.normalPdf(w)); }
        D.area(p1p, xs2, ys2, 0, 'rgba(239,100,114,0.35)');
      }
      var cx = [], cy = [];
      for (var u = -hi; u <= hi; u += hi / 300) { cx.push(u); cy.push(S.normalPdf(u)); }
      D.line(p1p, cx, cy, { color: D.C.teal, width: 2.2 });
      D.vline(p1p, stat, { color: D.C.amber, label: 'z = ' + stat.toFixed(2) });
      if (twoTails) D.vline(p1p, -stat, { color: 'rgba(247,178,63,0.6)', dash: [3, 3] });
      D.vline(p1p, twoTails ? 1.959964 : 1.644854, { color: 'rgba(147,166,192,0.6)', dash: [2, 3] });
      D.gridX(p1p, [-4, -3, -2, -1, 0, 1, 2, 3, 4], function (v) { return String(v); });
      D.note(p1p, p1p.x1, p1p.y1 + 4, api.t('المساحة = p', 'area = p'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> p مساحة ذيل بافتراض إن الفرض صفري. صغيرة = النتيجة بعيدة عن المتوقع، مش «الفرض غلط» ولا «النتيجة مهمة».',
      '<b>Takeaway:</b> p is a tail area assuming the null is true. Small means the result sits far from what was expected, not that the hypothesis is false or that the finding matters.'));

    api.onRedraw(draw);
    draw();
  }
});
