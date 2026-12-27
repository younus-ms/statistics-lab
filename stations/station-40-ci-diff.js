// ==========================================================================
// المحطة 40 — فاصل الفرق بين متوسطين
// الفكرة: السؤال العملي غالبًا «هل المجموعتان مختلفتان؟» — والجواب فاصل
// لفرق المتوسطين. لو الفاصل بيحتوي الصفر، الفرق ممكن يكون صفر.
// الأرقام: فرق 5 وحدات مع خطأ معياري 2.5: فاصل 95% = 0.1 إلى 9.9 (لا يحتوي صفر).
// المرجع: فاصل الفرق بين متوسطين (ويلش)؛ العلاقة بين الفاصل والاختبار.
// ==========================================================================
LAB.define({
  id: 'ci-diff', num: 40,
  category: 'estimation',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 9h7M4 15h7"/><path d="M14 12h6M17 9l3 3-3 3"/></svg>',
  title: { ar: 'الفرق بين مجموعتين: فاصل أحسن من «معنوي»', en: 'A difference between two groups: an interval beats a verdict' },
  subtitle: { ar: 'تقدير الفرق', en: 'Estimating the gap' },
  card: {
    ar: 'حرّك الفرق والتشتت: لو الفاصل عدّى الصفر، البيانات ما بتحددش اتجاه الفرق — والرقم اللي جواه هو حجم الفرق المعقول.',
    en: 'Move the difference and the spread: when the interval crosses zero the data do not fix a direction, and the numbers inside it are the plausible sizes.'
  },
  fact: {
    ar: 'فاصل الفرق بين متوسطين = (x̄₁ − x̄₂) ± t·SE، وSE = √(s₁²/n₁ + s₂²/n₂) (ويلش). الفاصل بيدي معلومة أغنى من اختبار: لو بيحتوي الصفر، الفرق ممكن يكون صفر (ما فيش دليل قاطع على اتجاه)، ولو ما بيحتويهوش، كل الأرقام جواه هي أحجام الفرق المعقولة — وده اللي بيهم القرار. مثال: فرق 5 وحدات وSE 2.5 ← فاصل 95% من 0.1 إلى 9.9، يعني الفرق حقيقي لكن ممكن يكون ضئيلًا (0.1) أو كبيرًا (9.9) — والاختبار لوحده بيقول «معنوي» وما بيقولش قد إيه.',
    en: 'The interval for a difference of means is (x̄₁ − x̄₂) ± t·SE with SE = √(s₁²/n₁ + s₂²/n₂) (Welch). It carries more than a test: if it spans zero the difference may be zero (no clear direction), and if it does not, every value inside it is a plausible size — which is what a decision needs. A difference of 5 with SE 2.5 gives a 95% interval from 0.1 to 9.9: the gap is real but could be trivial (0.1) or large (9.9). The test alone would say "significant" and leave the size out.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الفرق 5 والخطأ المعياري 3: الفاصل بيمس الصفر — الفرق مش محسوم، والاختبار هيبقى على الحد.',
    en: '<b>Try this:</b> a difference of 5 with a standard error of 3 just touches zero: the gap is not settled and the test sits on the boundary.'
  },
  schematic: false,
  source: { label: 'Confidence interval for the difference of two means (Welch)', url: 'https://en.wikipedia.org/wiki/Two-sample_t-test' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var n1 = 30, n2 = 30, s1 = 12, s2 = 12, diff = 5;
    var mDiff = api.metric({ label: { ar: 'الفرق المرصود', en: 'Observed difference' } });
    var mLo = api.metric({ label: { ar: 'حد أدنى', en: 'Lower bound' } });
    var mHi = api.metric({ label: { ar: 'حد أعلى', en: 'Upper bound' } });
    var mVerdict = api.metric({ label: { ar: 'القراءة', en: 'Reading' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الفرق المرصود', en: 'Observed difference' }, min: -10, max: 15, step: 0.5, value: diff,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { diff = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الانحراف في كل مجموعة', en: 'sd in each group' }, min: 2, max: 30, step: 1, value: s1,
      format: function (v) { return String(v); }, oninput: function (v) { s1 = s2 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم كل مجموعة', en: 'Group size' }, min: 5, max: 200, step: 5, value: n1,
      format: function (v) { return String(v); }, oninput: function (v) { n1 = n2 = v; draw(); }
    });

    function draw() {
      var se = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2);
      var df = n1 + n2 - 2;
      var tc = S.tInv(0.975, df);
      var lo = diff - tc * se, hi = diff + tc * se;
      mDiff.set(diff.toFixed(2)); mLo.set(lo.toFixed(2)); mHi.set(hi.toFixed(2));
      var v = (lo > 0 || hi < 0) ? api.t('فرق مؤكد', 'clear difference') : api.t('مش محسوم', 'not settled');
      mVerdict.set(v);
      mVerdict.tone((lo > 0 || hi < 0) ? D.C.green : D.C.amber);

      var span = Math.max(Math.abs(lo), Math.abs(hi), 1) * 1.5;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: -span, xmax: span, ymin: 0, ymax: 1, pad: { l: 18, r: 18, t: 30, b: 46 } });
      D.bg(p);
      var y = st.h * 0.42;
      D.seg(p, p.x0, y, p.x1, y, { color: 'rgba(120,160,200,0.3)' });
      D.box(p, p.X(lo), y - 16, Math.max(2, p.X(hi) - p.X(lo)), 32, { fill: (lo > 0 || hi < 0) ? 'rgba(91,217,122,0.35)' : 'rgba(247,178,63,0.32)', radius: 6 });
      D.vline(p, 0, { color: D.C.red, label: api.t('الصفر', 'zero') });
      D.vline(p, diff, { color: D.C.teal, width: 2 });
      D.note(p, p.X(diff), y - 26, api.t('الفرق ', 'difference ') + diff.toFixed(1), { align: 'center', color: D.C.teal, size: 11 });
      D.note(p, p.X(lo), y + 34, lo.toFixed(2), { align: 'center', size: 10 });
      D.note(p, p.X(hi), y + 34, hi.toFixed(2), { align: 'center', size: 10 });
      D.gridX(p, D.niceTicks(-span, span, 6), function (v2) { return v2.toFixed(1); });
      D.note(p, p.x0, p.y1 + 4, api.t('الفاصل 95% لفرق المتوسطين (ويلش)', '95% interval for the difference of means (Welch)'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> فاصل الفرق بيقول اتجاه وحجم معًا. لو عدّى الصفر، الاتجاه مش محسوم؛ ولو ما عدّاهوش، الأرقام جواه هي اللي المفروض تدخل القرار.',
      '<b>Takeaway:</b> an interval for the difference gives direction and size at once. Cross zero and the direction is unsettled; clear zero and the numbers inside are what the decision should use.'));

    api.onRedraw(draw);
    draw();
  }
});
