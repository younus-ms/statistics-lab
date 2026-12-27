// ==========================================================================
// المحطة 46 — اختبار t لعينتين مستقلتين
// الفكرة: مقارنة متوسطي مجموعتين. المدمج (pooled) بيفترض تساوي التباين،
// وويلش ما بيفترضش. الفرق بينهم بيبان لما أحجام/تباينات المجموعتين تختلف.
// الأرقام: فرق 5، s=10 لكل مجموعة، n=30 لكل مجموعة ← t ≈ 1.94 (مش معنوي).
// المرجع: اختبار t لعينتين؛ ويلش (1947)؛ Delacre et al. (2017) عن تجنّب المدمج.
// ==========================================================================
LAB.define({
  id: 't-test-two', num: 46,
  category: 'tests',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18c3 0 2-9 5-9s2 9 5 9" /><path d="M10 18c3 0 2-9 5-9s2 9 5 9" opacity=".6"/><path d="M3 18h18"/></svg>',
  title: { ar: 'مجموعتان: ويلش ضد المدمج', en: 'Two groups: Welch versus pooled' },
  subtitle: { ar: 'اختبار t لعينتين', en: 'The two-sample t test' },
  card: {
    ar: 'خلّي المجموعتين مختلفتين في الحجم والتشتت: المدمج بيغلط في تقدير الخطأ المعياري، وويلش بيتعامل.',
    en: 'Make the groups differ in size and spread: the pooled version misstates the standard error, while Welch copes.'
  },
  fact: {
    ar: 'الإحصاء t = (x̄₁ − x̄₂)/SE. في النسخة المدمجة SE = s_p·√(1/n₁ + 1/n₂) بافتراض تباين واحد، ودرجات الحرية n₁+n₂−2. في ويلش SE = √(s₁²/n₁ + s₂²/n₂) ودرجات حرية محسوبة (معادلة ويلش–ساترثويت) بتقل لما المجموعتين غير متساويتين. لو التباينات مختلفة والأحجام مختلفة، المدمج بيقلل من قيمة p وبيطلع نتائج «معنوية» أكتر من الحقيقة. عشان كده ويلش هو الافتراضي الحديث (R يستخدمه افتراضيًا)، ولو التباينان متساويان فعلًا فويلش بيدي نفس النتيجة تقريبًا.',
    en: 'The statistic is t = (x̄₁ − x̄₂)/SE. The pooled version uses SE = s_p·√(1/n₁ + 1/n₂) assuming one variance, with n₁+n₂−2 degrees of freedom. Welch uses SE = √(s₁²/n₁ + s₂²/n₂) with degrees of freedom from the Welch–Satterthwaite formula, which shrink when the groups differ. With unequal variances and unequal sizes the pooled version understates p and reports more significance than the data support. That is why Welch is the modern default (R uses it), and when the variances really are equal the two agree closely.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي n₁ = 10 وn₂ = 60 والانحرافات 20 و8: p في المدمج أصغر بكتير من ويلش — فرق مش حقيقي.',
    en: '<b>Try this:</b> set n₁ = 10, n₂ = 60 with spreads 20 and 8: the pooled p is far smaller than Welch’s — a difference that is not real.'
  },
  schematic: false,
  source: { label: 'Welch (1947); Delacre, Lakens & Leys (2017) on defaulting to Welch', url: 'https://en.wikipedia.org/wiki/Welch%27s_t-test' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var n1 = 10, n2 = 60, s1 = 20, s2 = 8, diff = 5;
    var mTp = api.metric({ label: { ar: 't المدمج', en: 'pooled t' } });
    var mTw = api.metric({ label: { ar: 't ويلش', en: 'Welch t' } });
    var mPp = api.metric({ label: { ar: 'p المدمج', en: 'pooled p' } });
    var mPw = api.metric({ label: { ar: 'p ويلش', en: 'Welch p' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الفرق بين المتوسطين', en: 'Difference in means' }, min: -10, max: 20, step: 1, value: diff,
      format: function (v) { return String(v); }, oninput: function (v) { diff = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم المجموعة 1', en: 'Group 1 size' }, min: 5, max: 100, step: 5, value: n1,
      format: function (v) { return String(v); }, oninput: function (v) { n1 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم المجموعة 2', en: 'Group 2 size' }, min: 5, max: 100, step: 5, value: n2,
      format: function (v) { return String(v); }, oninput: function (v) { n2 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'انحراف المجموعة 1', en: 'Group 1 sd' }, min: 2, max: 30, step: 1, value: s1,
      format: function (v) { return String(v); }, oninput: function (v) { s1 = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'انحراف المجموعة 2', en: 'Group 2 sd' }, min: 2, max: 30, step: 1, value: s2,
      format: function (v) { return String(v); }, oninput: function (v) { s2 = v; draw(); }
    });

    function draw() {
      // نستخدم اختبار t مباشرة على الإحصاءات (بدون بيانات) — نفس الصيغ.
      var v1 = s1 * s1, v2 = s2 * s2;
      var sp2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2);
      var seP = Math.sqrt(sp2 * (1 / n1 + 1 / n2));
      var tp = diff / seP, dfP = n1 + n2 - 2;
      var pp = 2 * (1 - S.tCdf(Math.abs(tp), dfP));

      var seW = Math.sqrt(v1 / n1 + v2 / n2);
      var tw = diff / seW;
      var dfW = Math.pow(v1 / n1 + v2 / n2, 2) / (Math.pow(v1 / n1, 2) / (n1 - 1) + Math.pow(v2 / n2, 2) / (n2 - 1));
      var pw = 2 * (1 - S.tCdf(Math.abs(tw), dfW));

      mTp.set(tp.toFixed(2)); mTw.set(tw.toFixed(2));
      mPp.set(pp.toFixed(4)); mPw.set(pw.toFixed(4));
      mPp.tone(pp < 0.05 ? D.C.red : D.C.grey);
      mPw.tone(pw < 0.05 ? D.C.red : D.C.grey);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 24, r: 24, t: 30, b: 44 } });
      D.bg(p);
      // مقارنة p في الحالتين على مقياس لوغاريتمي مبسّط
      var barX = st.w * 0.22, barW = st.w * 0.56;
      var rows = [
        { lab: api.t('المدمج', 'pooled'), v: pp, c: 'rgba(239,100,114,0.85)', df: dfP },
        { lab: api.t('ويلش', 'Welch'), v: pw, c: 'rgba(55,214,194,0.85)', df: dfW }
      ];
      var maxLog = Math.max(1, -Math.log10(Math.max(1e-6, Math.min(pp, pw)))) * 1.1;
      rows.forEach(function (row, i) {
        var y = st.h * (0.34 + i * 0.24);
        var len = Math.max(1, (-Math.log10(Math.max(1e-6, row.v))) / maxLog * barW);
        D.box(p, barX, y, len, 26, { fill: row.c, radius: 5 });
        D.note(p, barX - 10, y + 18, row.lab, { align: 'right', size: 11, color: 'rgba(220,232,246,0.95)' });
        D.note(p, barX + len + 8, y + 18, 'p = ' + row.v.toFixed(4), { size: 11 });
        D.note(p, barX + len + 8, y - 4, 'df = ' + row.df.toFixed(1), { size: 9, color: 'rgba(147,166,192,0.9)' });
      });
      D.seg(p, barX, st.h * 0.24, barX, st.h * 0.78, { color: 'rgba(120,160,200,0.4)' });
      D.note(p, barX, 18, api.t('طول الشريط = −log₁₀(p): أطول = أصغر p', 'bar length = −log₁₀(p): longer means smaller p'), { size: 10 });
      D.note(p, barX, st.h - 12, api.t('لو التباينات مختلفة، المدمج بيبالغ في الدلالة', 'when variances differ, the pooled test overstates significance'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> افتراض تساوي التباين نادرًا ما يتحقق. ويلش بيعطي p أصدق بنفس السهولة، فاستخدمه افتراضيًا.',
      '<b>Takeaway:</b> equal variances is a rare assumption. Welch gives an honest p just as easily, so make it the default.'));

    api.onRedraw(draw);
    draw();
  }
});
