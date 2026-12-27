// ==========================================================================
// المحطة 65 — القياسات المتكررة: نفس الشخص ثلاث مرات
// الفكرة: الفروق بين الأشخاص بتتشال من المقام، فالاختبار بيبقى أقوى بكتير
// لما كل مشارك يقارن بنفسه.
// الأرقام: 8 مشاركين × 3 قياسات؛ F عادي وF للقياسات المتكررة من نفس البيانات.
// المرجع: repeated measures ANOVA؛ تفكيك الخطأ.
// ==========================================================================
LAB.define({
  id: 'repeated', num: 65,
  category: 'anova',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 16l6-6 5 4 7-8"/><circle cx="9" cy="10" r="1.2"/><circle cx="14" cy="14" r="1.2"/></svg>',
  title: { ar: 'كل واحد يقارن بنفسه: القياس المتكرر', en: 'Everyone compared with themselves: repeated measures' },
  subtitle: { ar: 'الفروق بين الأشخاص تتشال', en: 'Between-person noise drops out' },
  card: {
    ar: 'زوّد الاختلاف بين الأشخاص: F العادي بيقع، وF المتكرر بيفضل قوي — نفس البيانات بالظبط.',
    en: 'Raise the differences between people and the ordinary F collapses while the repeated-measures F holds: the same data.'
  },
  fact: {
    ar: 'لما كل مشارك بيتقاس أكتر من مرة، التشتت الكلي = تشتت بين الأوقات + تشتت بين الأشخاص + خطأ. تحليل التباين العادي بيحسب تشتت الأشخاص جوه الخطأ، فيبقى المقام كبير والاختبار ضعيف. القياس المتكرر بيشيل تشتت الأشخاص من المقام: F = MS_time/MSE بدرجات حرية (k−1، (n−1)(k−1)). الثمن: افتراض التقارب (sphericity) — إن الفروق بين كل زوج أوقات لها نفس التباين؛ لو اتكسر، استخدم تصحيح Greenhouse–Geisser. وكمان ترتيب القياسات لازم ميأثرش (تأثير التعلم/الترتيب).',
    en: 'When each participant is measured several times, total variability = between-time + between-person + error. Ordinary ANOVA leaves the between-person part inside the error term, inflating the denominator and weakening the test. Repeated measures moves it out: F = MS_time/MSE with (k−1, (n−1)(k−1)) degrees of freedom. The price is sphericity, the assumption that every pair of time points has the same difference variance; when it fails, apply Greenhouse–Geisser. Order effects (learning, fatigue) also have to be handled.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الاختلاف بين الأشخاص صفر: الاختبارين هيقربوا من بعض — لأن مفيش تشتت زيادة يتشال.',
    en: '<b>Try this:</b> set between-person variation to zero and the two tests converge, because there is no extra noise to remove.'
  },
  schematic: false,
  source: { label: 'Repeated measures ANOVA', url: 'https://en.wikipedia.org/wiki/Repeated_measures_design' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var subjSd = 12, eff = 4, noise = 3, n = 8;
    var mF1 = api.metric({ label: { ar: 'F عادي', en: 'F (between only)' } });
    var mF2 = api.metric({ label: { ar: 'F متكرر', en: 'F (repeated)' } });
    var mP2 = api.metric({ label: { ar: 'p المتكرر', en: 'p (repeated)' } });
    var mDrop = api.metric({ label: { ar: 'MS الخطأ', en: 'MS error' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الاختلاف بين الأشخاص', en: 'Variation between people' }, min: 0, max: 25, step: 1, value: subjSd,
      format: function (v) { return String(v); }, oninput: function (v) { subjSd = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'أثر الوقت (لكل قياس)', en: 'Effect per time point' }, min: 0, max: 10, step: 0.5, value: eff,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { eff = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'ضوضاء القياس', en: 'Measurement noise' }, min: 0.5, max: 8, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });

    function draw() {
      var r = S.rng(6500), k = 3;
      var cols = [[], [], []], rows = [];
      for (var i = 0; i < n; i++) {
        var b = subjSd * r.normal(), row = [];
        for (var t = 0; t < k; t++) {
          var v = 60 + b + eff * t + noise * r.normal();
          cols[t].push(v); row.push(v);
        }
        rows.push(row);
      }
      var a = S.anova1(cols);
      // القياس المتكرر: نفكك يدويًا
      var all = [], grand = 0;
      for (var t2 = 0; t2 < k; t2++) { all = all.concat(cols[t2]); }
      grand = S.mean(all);
      var ssTime = 0, ssSubj = 0, ssTot = 0;
      for (var t3 = 0; t3 < k; t3++) ssTime += n * Math.pow(S.mean(cols[t3]) - grand, 2);
      for (var i2 = 0; i2 < n; i2++) ssSubj += k * Math.pow(S.mean(rows[i2]) - grand, 2);
      all.forEach(function (v) { ssTot += Math.pow(v - grand, 2); });
      var ssErr = Math.max(1e-9, ssTot - ssTime - ssSubj);
      var dfTime = k - 1, dfErr = (n - 1) * (k - 1);
      var msTime = ssTime / dfTime, msErr = ssErr / dfErr;
      var F2 = msTime / msErr, p2 = 1 - S.fCdf(F2, dfTime, dfErr);
      mF1.set(a.F.toFixed(2)); mF2.set(F2.toFixed(2));
      mP2.set(p2 < 0.001 ? '<0.001' : p2.toFixed(3));
      mDrop.set(msErr.toFixed(1));

      var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
      var pad2 = (hi - lo) * 0.12 + 1; lo -= pad2; hi += pad2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: -0.2, xmax: k - 0.8, ymin: lo, ymax: hi, pad: { l: 48, r: 18, t: 24, b: 40 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      for (var i3 = 0; i3 < n; i3++) {
        D.line(p, [0, 1, 2], rows[i3], { color: 'rgba(154,140,248,0.45)', width: 1.4 });
      }
      var means = [S.mean(cols[0]), S.mean(cols[1]), S.mean(cols[2])];
      D.line(p, [0, 1, 2], means, { color: D.C.teal, width: 3 });
      for (var t4 = 0; t4 < 3; t4++) {
        st.ctx.beginPath(); st.ctx.arc(p.X(t4), p.Y(means[t4]), 4.5, 0, Math.PI * 2);
        st.ctx.fillStyle = D.C.teal; st.ctx.fill();
        D.note(p, p.X(t4), p.y0 + 15, api.t('قياس ' + (t4 + 1), 'time ' + (t4 + 1)), { size: 10, align: 'center' });
      }
      D.note(p, p.x0 + 6, p.y1 + 12, api.t('كل خط = مشارك واحد', 'each thin line = one participant'), { size: 9 });
      D.note(p, p.x1 - 6, p.y1 + 12, api.t('F عادي ' + a.F.toFixed(2) + '  ·  F متكرر ' + F2.toFixed(2),
        'plain F ' + a.F.toFixed(2) + '  ·  repeated F ' + F2.toFixed(2)), { size: 9, align: 'right', color: D.C.amber });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> لما تقدر تقارن كل مشارك بنفسه، اعمل كده. التصميم بيشيل تشتت الأشخاص من المقام، والقوة بتيجي من التصميم مش من عدد أكبر.',
      '<b>Takeaway:</b> when each participant can be their own control, use it. The design removes between-person noise from the denominator, so the power comes from design, not from a bigger sample.'));

    api.onRedraw(draw);
    draw();
  }
});
