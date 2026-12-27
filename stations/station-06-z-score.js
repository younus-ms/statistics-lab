// ==========================================================================
// المحطة 06 — الدرجة المعيارية z
// الفكرة: درجة خام ما ليها معنى لوحدها. z = (x − μ)/σ بتحوّلها لمقياس واحد
// ينفع تقارن بيه طالب من فصل صعّب بطالب من فصل أسهل.
// الأرقام: نسبة اللي تحت z = Φ(z)، ودالة التوزيع الطبيعي القياسي تُحسب
// في stats-math.js بالتقريب القياسي (خطأ < 1.5×10⁻⁷).
// المرجع: NIST/SEMATECH 1.3.5.6 (Normal distribution) وقياس z في الاختبارات.
// ==========================================================================
LAB.define({
  id: 'z-score', num: 6,
  category: 'descriptive',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 20c4 0 4-14 9-14s5 14 9 14"/><path d="M12 4v16"/></svg>',
  title: { ar: 'الدرجة المعيارية: 75 في فصل صعب مش زي 75 في فصل سهل', en: 'The z-score: 75 in a hard class is not 75 in an easy one' },
  subtitle: { ar: 'التوحيد والمقارنة بين مقاييس مختلفة', en: 'Standardising across scales' },
  card: {
    ar: 'اختار فصل، وحرّك الدرجة: z بيقولك الطالب ده فوق المتوسط بكام انحراف، ونسبة اللي تحته.',
    en: 'Pick a class and slide the score: z tells you how many standard deviations above the mean the student sits, and what share of classmates fall below.'
  },
  fact: {
    ar: 'z = (x − μ)/σ. عند z = 0 الطالب في المتوسط بالظبط، وعند z = 1 هو أعلى من 84.1% من الفصل، وعند z = 1.96 أعلى من 97.5%، وعند z = −1 أعلى من 15.9% بس. الدرجة الخام 75 في فصل متوسطه 82 وانحرافه 6 بتدي z = −1.17 (أقل من 88% من الفصل)، ونفس الـ 75 في فصل متوسطه 65 وانحرافه 6 بتدي z = +1.67 (أعلى من 95%). عشان كده الجامعات والتقييمات بتستخدم z أو مئين بدل الدرجة الخام.',
    en: 'z = (x − μ)/σ. At z = 0 the student sits exactly at the mean; at z = 1 they are above 84.1% of the class, at 1.96 above 97.5%, at −1 above only 15.9%. A raw 75 in a class averaging 82 with sd 6 is z = −1.17 (below 88% of classmates), while the same 75 in a class averaging 65 with sd 6 is z = +1.67 (above 95%). That is why admissions and rankings use z-scores or percentiles rather than raw marks.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الدرجة 75 وبدّل بين الفصلين — نفس الرقم، z مختلف تمامًا (سالب في واحد وموجب في التاني).',
    en: '<b>Try this:</b> hold the score at 75 and switch classes: same number, opposite z (−1.17 in one, +1.67 in the other).'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.6.6.1 — Normal distribution; standard score', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda3661.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    // فصلان بنفس المادة ومقياسين مختلفين: متوسط 82 وانحراف 6، ومتوسط 65 وانحراف 6.
    var classes = {
      A: { mu: 82, sd: 6, name: { ar: 'فصل أ (تصحيح صعب)', en: 'Class A (harsh marking)' } },
      B: { mu: 65, sd: 6, name: { ar: 'فصل ب (تصحيح سهل)', en: 'Class B (lenient marking)' } }
    };
    var cur = 'A', x = 75;

    var mZ = api.metric({ label: { ar: 'الدرجة المعيارية z', en: 'z-score' } });
    var mBelow = api.metric({ label: { ar: 'نسبة اللي تحته', en: 'Below this score' }, unit: '%' });
    var mAbove = api.metric({ label: { ar: 'نسبة اللي فوقه', en: 'Above this score' }, unit: '%' });
    var mRank = api.metric({ label: { ar: 'ترتيبه من 1000', en: 'Rank out of 1000' } });

    api.ui.segmented(api.panel, {
      label: { ar: 'الفصل', en: 'Class' },
      options: [{ value: 'A', label: classes.A.name }, { value: 'B', label: classes.B.name }],
      value: 'A', onchange: function (v) { cur = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الدرجة الخام', en: 'Raw score' }, min: 40, max: 100, step: 1, value: x,
      format: function (v) { return String(v); }, oninput: function (v) { x = v; draw(); }
    });

    function draw() {
      var c = classes[cur];
      var z = (x - c.mu) / c.sd;
      var below = S.normalCdf(z);
      mZ.set(z.toFixed(2));
      mBelow.set((below * 100).toFixed(1));
      mAbove.set(((1 - below) * 100).toFixed(1));
      mRank.set(String(Math.max(1, Math.round((1 - below) * 1000))));
      mZ.tone(z >= 0 ? D.C.green : D.C.red);

      var lo = c.mu - 3.6 * c.sd, hi = c.mu + 3.6 * c.sd;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: 1, pad: { l: 18, r: 18, t: 26, b: 40 } });
      D.bg(p);
      var yMax = S.normalPdf(c.mu, c.mu, c.sd) * 1.15;
      p.ymax = yMax;

      // المنطقة تحت المنحنى لحد الدرجة: احتمال إن طالب عشوائي أقل منه.
      var xs = [], ys = [];
      for (var v = lo; v <= x; v += (hi - lo) / 400) { xs.push(v); ys.push(S.normalPdf(v, c.mu, c.sd)); }
      if (xs.length > 1) D.area(p, xs, ys, 0, 'rgba(55,214,194,0.20)');

      var cx = [], cy = [];
      for (var w = lo; w <= hi; w += (hi - lo) / 400) { cx.push(w); cy.push(S.normalPdf(w, c.mu, c.sd)); }
      D.line(p, cx, cy, { color: D.C.teal, width: 2.2 });

      // خطوط σ على المحور
      for (var k = -3; k <= 3; k++) {
        var sx = c.mu + k * c.sd;
        D.seg(p, p.X(sx), p.y0, p.X(sx), p.y0 - 5, { color: 'rgba(147,166,192,0.6)' });
        D.note(p, p.X(sx), p.y0 + 16, k === 0 ? 'μ' : (k > 0 ? '+' + k + 'σ' : k + 'σ'), { align: 'center', size: 9, color: 'rgba(147,166,192,0.8)' });
      }

      // الدرجة الخام والموقع المعياري
      D.vline(p, x, { color: D.C.amber, width: 2 });
      D.note(p, p.X(x), p.y1 + 14, api.t('x = ', 'x = ') + x, { align: 'center', color: D.C.amber, size: 11 });
      D.note(p, p.X(x) + 8, p.y0 - 30, 'z = ' + z.toFixed(2), { color: D.C.amber, size: 11 });
      D.note(p, p.x0, p.y1 + 2, c.name[api.lang], { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> z بيحوّل أي مقياس لمقياس واحد: عدد الانحرافات عن المتوسط. بعد كده المقارنة بين فصلين أو امتحانين بقت ممكنة.',
      '<b>Takeaway:</b> z puts every scale on one ruler, the number of standard deviations from the mean, which makes two classes or two exams comparable.'));

    api.onRedraw(draw);
    draw();
  }
});
