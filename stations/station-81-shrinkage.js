// ==========================================================================
// المحطة 81 — الانسحاب نحو المتوسط العام (التقدير الهرمي)
// الفكرة: متوسط مجموعة صغيرة ضوضاء، فبيتسحب ناحية المتوسط العام. كل ما n
// تكبر أو التشتت الحقيقي بين المجموعات يكبر، الانسحاب بيقل.
// الأرقام: وزن الانسحاب = n/(n + σ²/τ²)، والتقدير = العام + (الخام − العام)·الوزن.
// المرجع: hierarchical models؛ James–Stein؛ partial pooling.
// ==========================================================================
LAB.define({
  id: 'shrinkage', num: 81,
  category: 'bayes',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 12h16"/><path d="M7 8v8M12 6v12M17 9v6" opacity=".5"/></svg>',
  title: { ar: 'المجموعات الصغيرة بتتسحب ناحية العام', en: 'Small groups get pulled toward the grand mean' },
  subtitle: { ar: 'التقدير الهرمي والانسحاب', en: 'Hierarchical shrinkage' },
  card: {
    ar: 'قلّل n: الانسحاب بيزيد. المجموعة اللي عندها بيانات قليلة بتستعير قوة من الباقي — وده مش تحيّز، ده تقدير أذكى.',
    en: 'Shrink n and the pull grows. A group with little data borrows strength from the rest, which is not bias but a smarter estimate.'
  },
  fact: {
    ar: 'في التقدير الهرمي، كل مجموعة ليها متوسط حقيقي، والمتوسطات نفسها جاية من توزيع عام. التقدير الأفضل لمتوسط مجموعة = المتوسط العام + وزن×(المتوسط الخام − المتوسط العام)، حيث الوزن = n/(n + σ²/τ²) وσ² تباين القياس وτ² التباين الحقيقي بين المجموعات. لما n صغيرة أو الضوضاء كبيرة، الوزن بيقل والانسحاب بيزيد. النتيجة إن تقدير المجموعة الصغيرة بيتحسن حتى لو كان «منحاز» ناحية العام — لأن تقليل الخطأ الكلي أهم من الحياد الشكلي. ده نفس منطق James–Stein ونفس منطق ترتيب المدارس أو الأطباء بعدد حالات مختلف.',
    en: 'In a hierarchical model each group has its own true mean, and those means themselves come from an overall distribution. The better estimate of a group mean is grand mean + weight × (raw mean − grand mean), where weight = n/(n + σ²/τ²), σ² is measurement variance and τ² the true spread between groups. Small n or big noise lowers the weight and increases shrinkage. A small group\'s estimate improves even though it is "biased" toward the centre, because total error matters more than looking unbiased. The same logic underlies James–Stein and any ranking of schools or surgeons with very different case volumes.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي n=3: الانسحاب كبير. زوّد n لـ 40: الخطوط بتقصر والتقديرات بتقرب من الخام.',
    en: '<b>Try this:</b> set n = 3 and shrinkage is heavy. Raise it to 40 and the arrows shorten as estimates approach the raw means.'
  },
  schematic: false,
  source: { label: 'Hierarchical shrinkage; James–Stein estimation', url: 'https://en.wikipedia.org/wiki/James%E2%80%93Stein_estimator' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var G = 8, n = 6, tau = 8, sigma = 12;
    var mPull = api.metric({ label: { ar: 'متوسط الانسحاب', en: 'mean pull' } });
    var mMax = api.metric({ label: { ar: 'أكبر انسحاب', en: 'largest pull' } });
    var mW = api.metric({ label: { ar: 'وزن البيانات', en: 'data weight' } });
    var mErr = api.metric({ label: { ar: 'خطأ خام ← بعد الانسحاب', en: 'error raw → shrunk' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد المشاهدات لكل مجموعة', en: 'Observations per group' }, min: 2, max: 60, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التشتت الحقيقي بين المجموعات', en: 'True spread between groups' }, min: 1, max: 25, step: 1, value: tau,
      format: function (v) { return String(v); }, oninput: function (v) { tau = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'ضوضاء القياس', en: 'Measurement noise' }, min: 1, max: 30, step: 1, value: sigma,
      format: function (v) { return String(v); }, oninput: function (v) { sigma = v; draw(); }
    });

    function draw() {
      var r = S.rng(8100), truth = [], raw = [], shr = [], grand = 0;
      for (var g = 0; g < G; g++) {
        var mu = 50 + tau * r.normal();
        truth.push(mu);
        var s = 0;
        for (var i = 0; i < n; i++) s += mu + sigma * r.normal();
        raw.push(s / n);
      }
      raw.forEach(function (v) { grand += v; });
      grand /= G;
      var w = n / (n + (sigma * sigma) / (tau * tau));
      var pulls = [], errRaw = 0, errShr = 0;
      for (var g2 = 0; g2 < G; g2++) {
        shr.push(grand + (raw[g2] - grand) * w);
        pulls.push(Math.abs(raw[g2] - shr[g2]));
        errRaw += Math.pow(raw[g2] - truth[g2], 2);
        errShr += Math.pow(shr[g2] - truth[g2], 2);
      }
      mPull.set(S.mean(pulls).toFixed(2));
      mMax.set(Math.max.apply(null, pulls).toFixed(2));
      mW.set((w * 100).toFixed(0) + '%');
      mErr.set(Math.sqrt(errRaw / G).toFixed(2) + ' ← ' + Math.sqrt(errShr / G).toFixed(2));

      var lo = Math.min.apply(null, raw.concat(shr).concat([grand])), hi = Math.max.apply(null, raw.concat(shr).concat([grand]));
      var pad2 = (hi - lo) * 0.15 + 1; lo -= pad2; hi += pad2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0.4, xmax: G + 0.6, ymin: lo, ymax: hi, pad: { l: 48, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      D.hline(p, grand, { color: D.C.grey, label: api.t('المتوسط العام', 'grand mean') });
      for (var g3 = 0; g3 < G; g3++) {
        var x = g3 + 1;
        // سهم من الخام للبعد الانسحاب
        D.seg(p, p.X(x), p.Y(raw[g3]), p.X(x), p.Y(shr[g3]), { color: 'rgba(247,178,63,0.7)', width: 2 });
        st.ctx.beginPath(); st.ctx.arc(p.X(x), p.Y(raw[g3]), 3.6, 0, Math.PI * 2);
        st.ctx.fillStyle = D.C.violet; st.ctx.fill();
        st.ctx.beginPath(); st.ctx.arc(p.X(x), p.Y(shr[g3]), 4, 0, Math.PI * 2);
        st.ctx.fillStyle = D.C.teal; st.ctx.fill();
        D.note(p, p.X(x), p.y0 + 14, String(g3 + 1), { size: 9, align: 'center' });
      }
      D.legend(p, [
        { label: api.t('المتوسط الخام', 'raw mean'), color: D.C.violet },
        { label: api.t('بعد الانسحاب', 'after shrinkage'), color: D.C.teal }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('وزن البيانات ' + (w * 100).toFixed(0) + '%', 'data weight ' + (w * 100).toFixed(0) + '%'), { size: 9, align: 'right', color: D.C.teal });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المجموعة الصغيرة مش بتتقاس زي الكبيرة. الانسحاب ناحية العام بيقلل الخطأ الكلي، وهو نفس السبب اللي بيخلي ترتيب المدارس بعدد الطلبة محتاج تعديل.',
      '<b>Takeaway:</b> a small group cannot be read like a large one. Shrinking toward the overall mean cuts total error, which is why league tables need adjusting for how many cases each unit has.'));

    api.onRedraw(draw);
    draw();
  }
});
