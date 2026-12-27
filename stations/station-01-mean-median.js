// ==========================================================================
// المحطة 01 — المتوسط مقابل الوسيط
// الفكرة: المتوسط الحسابي حساس للقيم الشاذة، والوسيط لا. نضيف "مديرين" برواتب
// عالية على نفس عيّنة الموظفين ونشوف المتوسط بيتحرك والوسيط ثابت.
// الأرقام: المتوسط = Σx/n، الوسيط = القيمة الوسطى بعد الترتيب،
// والمتوسط المشذّب 10% = متوسط القيم بعد إسقاط 10% من كل طرف.
// المرجع: NIST/SEMATECH e-Handbook 1.3.5.1 (Measures of Location).
// ==========================================================================
LAB.define({
  id: 'mean-median', num: 1,
  category: 'descriptive',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 20V9M9 20V5M14 20v-7M19 20V3"/><path d="M3 20h18"/></svg>',
  title: { ar: 'المتوسط والوسيط: مين بيحرّكه الأغنياء؟', en: 'Mean vs median: who moves when the rich arrive?' },
  subtitle: { ar: 'مقاييس النزعة المركزية', en: 'Measures of centre' },
  card: {
    ar: 'زوّد مديرين براتب عالي على نفس الموظفين: المتوسط بيقفز، الوسيط بيفضل مكانه. عشان كده الرواتب بتتوصف بالوسيط.',
    en: 'Add a few high-paid managers to the same staff: the mean jumps, the median stays put. That is why salaries are described by the median.'
  },
  fact: {
    ar: 'المتوسط = مجموع القيم ÷ عددها، فهو بيوزّع كل قرش على الكل، فأي قيمة ضخمة بتسحب المتوسط ناحية نفسها. الوسيط = القيمة اللي في نص الصف بعد الترتيب، فما بيهمّهوش حجم القيم البعيدة، بس ترتيبها. المتوسط المشذّب 10% بيحاول ياخد ميزة الاتنين: بيرمي 10% من كل طرف وبعدين بيحسب المتوسط. في توزيع ملتوي لليمين (زي الدخول) الترتيب دايمًا: الوسيط < المتوسط.',
    en: 'The mean is the total divided by the count, so every value shares it, and one huge value drags it towards itself. The median is the middle value after sorting: it ignores how far the extremes are, only where they rank. A 10% trimmed mean takes 10% off each end and averages the rest, a compromise between the two. In a right-skewed distribution such as income the order is always median < mean.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي عدد المديرين صفر، سجّل المتوسط. بعدين زوّد 5 مديرين براتب 120,000 — شوف المتوسط قفز كام والوسيط اتحرك كام.',
    en: '<b>Try this:</b> set managers to zero and note the mean. Then add five managers at 120,000 and watch how far the mean jumps while the median barely moves.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.5.1 — Measures of Location', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    // عيّنة ثابتة من 100 موظف: راتب موزّع لوغاريتميًا طبيعيًا حول وسيط 6,000
    // جنيه (σ للسجل = 0.35). البذرة ثابتة فتطلع نفس الأرقام في كل تشغيل.
    var rnd = S.rng(20261226);
    var base = [];
    for (var i = 0; i < 100; i++) base.push(Math.round(6000 * Math.exp(0.35 * rnd.normal()) / 50) * 50);

    var nMgr = 3, mgrPay = 120000;

    var mMean = api.metric({ label: { ar: 'المتوسط', en: 'Mean' }, unit: { ar: 'جنيه', en: 'EGP' } });
    var mMed = api.metric({ label: { ar: 'الوسيط', en: 'Median' }, unit: { ar: 'جنيه', en: 'EGP' } });
    var mTrim = api.metric({ label: { ar: 'متوسط مشذّب 10%', en: '10% trimmed mean' }, unit: { ar: 'جنيه', en: 'EGP' } });
    var mGap = api.metric({ label: { ar: 'المتوسط − الوسيط', en: 'Mean − median' }, unit: { ar: 'جنيه', en: 'EGP' } });
    var mSkew = api.metric({ label: { ar: 'الالتواء', en: 'Skewness' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد المديرين', en: 'Managers' }, min: 0, max: 10, step: 1, value: nMgr,
      format: function (v) { return String(v); }, oninput: function (v) { nMgr = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'راتب المدير', en: 'Manager salary' }, min: 20000, max: 300000, step: 5000, value: mgrPay,
      format: function (v) { return api.fmt(v); }, oninput: function (v) { mgrPay = v; draw(); }
    });

    function draw() {
      var data = base.slice();
      for (var k = 0; k < nMgr; k++) data.push(mgrPay);

      var mean = S.mean(data), med = S.median(data), trim = S.trimmedMean(data, 0.1);
      mMean.set(api.fmt(mean)); mMed.set(api.fmt(med)); mTrim.set(api.fmt(trim));
      mGap.set(api.fmt(mean - med));
      mSkew.set(S.skew(data).toFixed(2));
      mMean.tone(D.C.amber); mMed.tone(D.C.teal); mGap.tone(D.C.amber);

      var hi = Math.max.apply(null, data) * 1.04;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: hi, ymin: 0, ymax: 1, pad: { l: 18, r: 18, t: 26, b: 46 } });
      D.bg(p);

      // مسارين منفصلين: الموظفين فوق، والمديرين تحت. الفصل بيمنع تراكم النقط
      // فوق بعضها ويوضّح إنهم مجموعتين مختلفتين على نفس المقياس.
      var laneW0 = p.y1 + 8, laneW1 = (p.y0 + p.y1) / 2 - 8;
      var laneM0 = (p.y0 + p.y1) / 2 + 8, laneM1 = p.y0 - 8;
      D.seg(p, p.x0, laneW1 + 6, p.x1, laneW1 + 6, { color: 'rgba(120,160,200,0.18)' });
      D.seg(p, p.x0, laneM0 - 6, p.x1, laneM0 - 6, { color: 'rgba(120,160,200,0.18)' });

      var jr = S.rng(99);
      base.forEach(function (v) {
        var y = laneW0 + jr() * (laneW1 - laneW0);
        D.box(p, p.X(v) - 2.2, y - 2.2, 4.4, 4.4, { fill: 'rgba(147,166,192,0.5)', radius: 2.2 });
      });
      for (var m2 = 0; m2 < nMgr; m2++) {
        var y2 = laneM0 + jr() * (laneM1 - laneM0);
        D.box(p, p.X(mgrPay) - 2.6, y2 - 2.6, 5.2, 5.2, { fill: 'rgba(239,100,114,0.95)', radius: 2.6 });
      }

      // الشريط المظلل بين الوسيط والمتوسط: عرضه هو مقدار سحب القيم الشاذة.
      D.box(p, Math.min(p.X(med), p.X(mean)), p.y1, Math.abs(p.X(mean) - p.X(med)), 14,
        { fill: 'rgba(247,178,63,0.22)', radius: 4 });

      D.vline(p, med, { color: D.C.teal, width: 2 });
      D.vline(p, mean, { color: D.C.amber, width: 2 });
      // التسميات ملتصقة بخطها من الجهتين (يسار المتوسط، يمين الوسيط) فما بتتراكبش.
      D.legend(p, [
        { label: api.t('المتوسط', 'mean'), color: D.C.amber },
        { label: api.t('الوسيط', 'median'), color: D.C.teal }
      ], { x: p.x1 - 110, y: p.y1 + 10 });

      D.gridX(p, D.niceTicks(0, hi, 6), function (v) { return v >= 1000 ? (v / 1000) + 'k' : String(v); });
      D.note(p, p.x0, p.y0 + 32, api.t('كل نقطة = موظف (فوق) · كل نقطة حمراء = مدير (تحت)', 'each dot = one worker (top) · each red dot = one manager (bottom)'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المتوسط بيتحرك مع كل قيمة جديدة، والوسيط بيقاوم. لو التوزيع ملتوي، الوسيط أصدق وصف لـ«الموظف العادي».',
      '<b>Takeaway:</b> the mean moves with every new value, the median resists. In a skewed distribution the median is the honest description of the typical worker.'));

    api.onRedraw(draw);
    draw();
  }
});
