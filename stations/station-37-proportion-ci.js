// ==========================================================================
// المحطة 37 — فاصل الثقة للنسبة: والد ضد ويلسون
// الفكرة: لنسبة (مثل «نسبة النجاح في عيّنة») فاصل والد البسيط بيفشل عند
// النسب الصغيرة أو القريبة من 100%، وفاصل ويلسون أعدل.
// الأرقام: 3 نجاح من 30 (10%): والد ← −0.6% إلى 20.6% (حد سالب مستحيل)،
// ويلسون ← 3.5% إلى 25.6%.
// المرجع: Wilson (1927) score interval؛ Agresti & Coull (1998).
// ==========================================================================
LAB.define({
  id: 'proportion-ci', num: 37,
  category: 'estimation',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 20V9M9 20V5M14 20v-8M19 20v-4"/><circle cx="19" cy="6" r="2.4"/></svg>',
  title: { ar: 'فاصل النسبة: ليه والد بيكذب عند الأطراف', en: 'A proportion interval: why Wald lies at the edges' },
  subtitle: { ar: 'فترات النسب', en: 'Intervals for proportions' },
  card: {
    ar: 'قلّل عدد النجاحات: فاصل والد بيطلع حد سالب، وويلسون بيفضل جوه النطاق المنطقي.',
    en: 'Cut the successes and the Wald interval drops below zero while Wilson stays inside the possible range.'
  },
  fact: {
    ar: 'فاصل والد للنسبة = p̂ ± 1.96·√(p̂(1−p̂)/n). مشكلته إنه بيعتمد على p̂ وحده، فعند p̂ صغيرة (أو قريبة من 1) العرض بيبقى صغير جدًا وبيطلع حدود مستحيلة (سالب أو أكبر من 1)، والتغطية الفعلية بتنزل تحت 95% بكتير. فاصل ويلسون بيحل المعادلة بطريقة «درجة الاختبار» فبيبقى متماثل حول قيمة معدّلة وبيحترم النطاق. عند 3 من 30: والد ← [−0.6%, 20.6%] وده مستحيل، وويلسون ← [3.5%, 25.6%]. Agresti & Coull اقترحوا بديلًا بسيطًا: زوّد نجاحين وفشلين (add 2 successes and 2 failures) ثم استخدم والد.',
    en: 'The Wald interval is p̂ ± 1.96·√(p̂(1−p̂)/n). It leans entirely on p̂, so for a small proportion (or one near 1) the width collapses and the bounds leave the possible range, while actual coverage falls well below 95%. The Wilson interval solves the score equation instead, stays inside [0,1] and behaves at the edges. With 3 of 30: Wald gives [−0.6%, 20.6%], an impossible lower bound, while Wilson gives [3.5%, 25.6%]. Agresti & Coull suggest a simple fix: add two successes and two failures, then use Wald.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي النجاحات 3 من 30: الحد الأدنى في والد سالب — دليل إن الطريقة مش مناسبة للطرف.',
    en: '<b>Try this:</b> set 3 successes out of 30 and Wald’s lower bound goes negative, the sign that the method fails at the edge.'
  },
  schematic: false,
  source: { label: 'Wilson (1927) score interval; Agresti & Coull (1998) approx interval', url: 'https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 30, x = 3;
    var mP = api.metric({ label: { ar: 'النسبة p̂', en: 'Proportion p̂' }, unit: '%' });
    var mWald = api.metric({ label: { ar: 'فاصل والد', en: 'Wald interval' } });
    var mWilson = api.metric({ label: { ar: 'فاصل ويلسون', en: 'Wilson interval' } });
    var mAgresti = api.metric({ label: { ar: 'Agresti–Coull', en: 'Agresti–Coull' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد النجاحات', en: 'Successes' }, min: 0, max: 100, step: 1, value: x,
      format: function (v) { return String(Math.min(v, n)); }, oninput: function (v) { x = Math.min(v, n); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 5, max: 200, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; if (x > n) x = n; draw(); }
    });

    function draw() {
      var z = 1.959964, ph = x / n;
      // والد
      var se = Math.sqrt(ph * (1 - ph) / n);
      var wLo = ph - z * se, wHi = ph + z * se;
      // ويلسون (نقطة المنتصف للفاصل)
      var den = 1 + z * z / n;
      var centre = (ph + z * z / (2 * n)) / den;
      var half = z * Math.sqrt(ph * (1 - ph) / n + z * z / (4 * n * n)) / den;
      var sLo = Math.max(0, centre - half), sHi = Math.min(1, centre + half);
      // Agresti–Coull: زوّد 2 نجاح و2 فشل
      var ph2 = (x + 2) / (n + 4), se2 = Math.sqrt(ph2 * (1 - ph2) / (n + 4));
      var aLo = Math.max(0, ph2 - z * se2), aHi = Math.min(1, ph2 + z * se2);

      mP.set((ph * 100).toFixed(1));
      mWald.set((wLo * 100).toFixed(1) + ' – ' + (wHi * 100).toFixed(1));
      mWilson.set((sLo * 100).toFixed(1) + ' – ' + (sHi * 100).toFixed(1));
      mAgresti.set((aLo * 100).toFixed(1) + ' – ' + (aHi * 100).toFixed(1));
      mWald.tone(wLo < 0 || wHi > 1 ? D.C.red : D.C.grey);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 24, r: 24, t: 30, b: 44 } });
      D.bg(p);
      var rows = [
        { lab: api.t('والد', 'Wald'), lo: wLo, hi: wHi, c: 'rgba(147,166,192,0.9)' },
        { lab: api.t('ويلسون', 'Wilson'), lo: sLo, hi: sHi, c: 'rgba(55,214,194,0.9)' },
        { lab: api.t('Agresti–Coull', 'Agresti–Coull'), lo: aLo, hi: aHi, c: 'rgba(154,140,248,0.9)' }
      ];
      var barX = st.w * 0.18, barW = st.w * 0.62;
      rows.forEach(function (row, i) {
        var y = st.h * (0.26 + i * 0.2);
        D.seg(p, barX, y, barX + barW, y, { color: 'rgba(120,160,200,0.2)' });
        // نرسم الفاصل حتى لو خرج عن [0,1] عشان يبان الخطأ
        D.seg(p, barX + barW * row.lo, y, barX + barW * Math.min(1, row.hi), y, { color: row.c, width: 6 });
        if (row.lo < 0) D.note(p, barX + 2, y - 8, api.t('حد سالب!', 'below zero!'), { size: 9, color: D.C.red });
        D.note(p, barX - 10, y + 4, row.lab, { align: 'right', size: 11, color: 'rgba(220,232,246,0.95)' });
        D.note(p, barX + barW + 8, y + 4, (row.lo * 100).toFixed(1) + '–' + (row.hi * 100).toFixed(1), { size: 10 });
      });
      D.vline(p, ph, { color: D.C.amber, label: 'p̂' });
      D.note(p, barX, st.h - 12, api.t('0%', '0%'), { size: 10 });
      D.note(p, barX + barW, st.h - 12, api.t('100%', '100%'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> فاصل النسبة مش فاصل متوسط: عند الأطراف والد بيفشل. ويلسون أو Agresti–Coull بيدّوا فاصلًا محترمًا للنطاق وتغطية أقرب للاسم.',
      '<b>Takeaway:</b> a proportion interval is not a mean interval: at the edges Wald breaks. Wilson or Agresti–Coull keep the interval inside the range and the coverage closer to its name.'));

    api.onRedraw(draw);
    draw();
  }
});
