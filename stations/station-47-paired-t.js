// ==========================================================================
// المحطة 47 — الاختبار للأزواج المرتبطة
// الفكرة: نفس الأفراد قبل وبعد. الاختبار بيشتغل على الفروق، وده بيشيل
// التشتت بين الأفراد اللي بيضيّع الإشارة في المقارنة المستقلة.
// الأرقام: فرق متوسط 3 وتباين الفروق 5: t = 3/(√5/√10) = 4.24 عند n=10.
// المرجع: paired t test؛ تحليل الفروق.
// ==========================================================================
LAB.define({
  id: 'paired-t', num: 47,
  category: 'tests',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8h6M4 16h6"/><path d="M14 8h6M14 16h6"/><path d="M10 8h4M10 16h4" opacity=".5"/></svg>',
  title: { ar: 'قبل وبعد: ليه التصميم الزوجي أقوى', en: 'Before and after: why pairing is stronger' },
  subtitle: { ar: 'الاختبار للأزواج المرتبطة', en: 'The paired t test' },
  card: {
    ar: 'زوّد التشتت بين الأفراد: الاختبار المستقل بيضعف، والزوجي ما بيتأثرش لأنه بيشتغل على الفروق.',
    en: 'Raise the between-person spread: the independent test weakens while the paired test holds, because it works on the differences.'
  },
  fact: {
    ar: 'في التصميم الزوجي كل مشارك بيقيس نفسه مرتين، فبنحسب الفرق لكل واحد ونختبر متوسط الفروق مقابل صفر: t = d̄/(s_d/√n). ميزته إن التشتت بين الأفراد (اللي ممكن يكون أكبر من التأثير نفسه) بيتشيل تمامًا، لأن كل شخص بيقارن بنفسه. مثال: لو الأفراد يختلفون في الضغط بانحراف 15، والتأثير 3 وحدات، فالمقارنة المستقلة محتاجة عيّنة كبيرة جدًا؛ الزوجية بتشوف الفرق جوه كل شخص فبتكتشفه بعيّنة أصغر بكتير. الشرط: الترتيب (قبل/بعد) لازم يكون صح، ومفيش تأثير ترتيبي (تعلّم/إجهاد) بيخلط النتيجة.',
    en: 'In a paired design each participant is measured twice, so you compute each person’s difference and test the mean difference against zero: t = d̄/(s_d/√n). The gain is that between-person spread — which can exceed the effect itself — cancels out, because everyone is compared with themselves. If blood pressure varies by 15 between people while the treatment moves it by 3, an independent comparison needs a very large sample, while the paired test sees the within-person change and detects it with far fewer. The requirement is that the order is meaningful and no order effect (learning, fatigue) contaminates the differences.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> كبّر التشتت بين الأفراد لـ 30: p في المستقل بيكبر جدًا، وفي الزوجي بيفضل زي ما هو.',
    en: '<b>Try this:</b> push the between-person spread to 30: the independent p grows sharply while the paired p stays put.'
  },
  schematic: false,
  source: { label: 'Paired t test; variance reduction by design', url: 'https://en.wikipedia.org/wiki/Paired_difference_test' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var n = 12, effect = 3, between = 15, within = 4;
    var mTp = api.metric({ label: { ar: 't الزوجي', en: 'paired t' } });
    var mTi = api.metric({ label: { ar: 't المستقل', en: 'independent t' } });
    var mPp = api.metric({ label: { ar: 'p الزوجي', en: 'paired p' } });
    var mPi = api.metric({ label: { ar: 'p المستقل', en: 'independent p' } });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n (أزواج)', en: 'Sample size n (pairs)' }, min: 4, max: 60, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم التأثير', en: 'Effect size' }, min: 0, max: 10, step: 0.5, value: effect,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { effect = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التشتت بين الأفراد', en: 'Between-person spread' }, min: 2, max: 40, step: 1, value: between,
      format: function (v) { return String(v); }, oninput: function (v) { between = v; draw(); }
    });

    function draw() {
      // عيّنة ثابتة: كل شخص له مستوى أساس، والقياس التاني = الأساس + التأثير + ضوضاء.
      var r = S.rng(4700), base = [], after = [];
      for (var i = 0; i < n; i++) {
        var b = 100 + between * r.normal();
        base.push(b);
        after.push(b + effect + within * r.normal());
      }
      var paired = S.tTestPaired(after, base);
      var indep = S.tTest2(after, base);
      mTp.set(paired.t.toFixed(2)); mTi.set(indep.t.toFixed(2));
      mPp.set(paired.p.toFixed(4)); mPi.set(indep.p.toFixed(4));
      mPp.tone(paired.p < 0.05 ? D.C.green : D.C.grey);
      mPi.tone(indep.p < 0.05 ? D.C.green : D.C.grey);

      var lo = Math.min.apply(null, base) - 5, hi = Math.max.apply(null, base) + 10;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 24, r: 24, t: 30, b: 44 } });
      D.bg(p);
      // خطوط «قبل ← بعد» لكل شخص
      var x1 = st.w * 0.26, x2 = st.w * 0.66;
      function Y(v) { return st.h * 0.86 - (v - lo) / (hi - lo) * st.h * 0.62; }
      for (var j = 0; j < n; j++) {
        var up = after[j] > base[j];
        D.seg(p, x1, Y(base[j]), x2, Y(after[j]), { color: up ? 'rgba(91,217,122,0.55)' : 'rgba(239,100,114,0.5)', width: 1.4 });
        D.box(p, x1 - 2.5, Y(base[j]) - 2.5, 5, 5, { fill: 'rgba(147,166,192,0.7)', radius: 2.5 });
        D.box(p, x2 - 2.5, Y(after[j]) - 2.5, 5, 5, { fill: up ? 'rgba(91,217,122,0.9)' : 'rgba(239,100,114,0.9)', radius: 2.5 });
      }
      D.note(p, x1, st.h * 0.9, api.t('قبل', 'before'), { align: 'center', size: 11 });
      D.note(p, x2, st.h * 0.9, api.t('بعد', 'after'), { align: 'center', size: 11 });
      D.note(p, st.w * 0.08, 18, api.t('كل خط = شخص واحد', 'each line = one person'), { size: 10 });
      D.note(p, st.w * 0.08, st.h - 12, api.t('الزوجي بيقيس الفرق جوه الشخص، فالتشتت بين الناس بيختفي', 'the paired test measures each person’s change, so between-person spread disappears'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> التصميم بيغيّر القوة. لو تقدر تقارن الشخص بنفسه، الزوجي بيكشف تأثيرات صغيرة بعيّنة صغيرة — والشرط إن الترتيب ما يلوّثش الفروق.',
      '<b>Takeaway:</b> design changes power. When you can compare people with themselves, pairing detects small effects with small samples — provided order effects do not contaminate the differences.'));

    api.onRedraw(draw);
    draw();
  }
});
