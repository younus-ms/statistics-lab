// ==========================================================================
// المحطة 68 — ويلكوكسون للرتب الموقّعة: الفروق الزوجية
// الفكرة: في القياس القبلي/البعدي، رتّب الفروق بقيمها المطلقة واختبر مجموع
// الرتب الموجبة. فرق واحد ضخم ما بيسيطرش زي ما بيعمل في اختبار t.
// الأرقام: W⁺ = مجموع رتب الفروق الموجبة؛ z بتصحيح الاستمرارية والتعادلات.
// المرجع: Wilcoxon signed-rank؛ التقريب الطبيعي عند n>15.
// ==========================================================================
LAB.define({
  id: 'wilcoxon', num: 68,
  category: 'nonparam',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 17l4-9 4 7 4-11 4 9"/></svg>',
  title: { ar: 'فرق واحد كبير مش بيقلب النتيجة', en: 'One huge change does not flip the answer' },
  subtitle: { ar: 'ويلكوكسون للرتب الموقّعة', en: 'Wilcoxon signed-rank' },
  card: {
    ar: 'زوّد حجم فرق واحد: اختبار t المزدوج بيطلع معنوي على طول، وويلكوكسون بيسأل كام واحد اتغيّر فعلاً.',
    en: 'Blow up one single difference: the paired t-test turns significant at once while Wilcoxon asks how many actually moved.'
  },
  fact: {
    ar: 'بنحسب الفروق d = بعد − قبل، نشيل الأصفار، نرتب |d|، ونجمع رتب الموجبة (W⁺). تحت الفرض الصفري W⁺ متوقع n(n+1)/4 بانحراف √(n(n+1)(2n+1)/24)، مع تصحيح التعادلات. الاختبار بيفترض إن الفروق متماثلة التوزيع حول الصفر — مش شرط تكون طبيعية. الفرق الواحد الكبير بياخد رتبة واحدة بس، عشان كده تأثيره محدود؛ وده اللي بيخليه أأمن مع الشواذ، وأضعف لو الفروق فعلاً طبيعية (بيفقد شوية قدرة).',
    en: 'Compute the differences d = after − before, drop zeros, rank |d|, and sum the ranks of the positive ones (W⁺). Under the null, W⁺ has mean n(n+1)/4 and SD √(n(n+1)(2n+1)/24), with a tie correction. The test assumes the differences are symmetrically distributed around zero, not that they are normal. A single huge difference gets one rank, so its influence is capped — that is why it is safer with outliers and slightly less powerful when the differences really are normal.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي «أقصى فرق» = 60: p لاختبار t بينزل تحت 0.05 بفرق واحد، وp لويلكوكسون بيتحرك ببطء.',
    en: '<b>Try this:</b> set the largest single change to 60: the t p-value drops under 0.05 on one case while the Wilcoxon p crawls.'
  },
  schematic: false,
  source: { label: 'Wilcoxon signed-rank test', url: 'https://en.wikipedia.org/wiki/Wilcoxon_signed-rank_test' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var eff = 3, noise = 6, one = 0, n = 14;
    var mT = api.metric({ label: { ar: 'p (t مزدوج)', en: 'p (paired t)' } });
    var mW = api.metric({ label: { ar: 'p (ويلكوكسون)', en: 'p (Wilcoxon)' } });
    var mWp = api.metric({ label: { ar: 'W⁺', en: 'W⁺' } });
    var mUp = api.metric({ label: { ar: 'اللي اتحسّن', en: 'improved' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الأثر المتوسط', en: 'Average effect' }, min: -4, max: 8, step: 0.5, value: eff,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { eff = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'ضوضاء الفروق', en: 'Noise in the differences' }, min: 1, max: 15, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'فرق شاذ واحد', en: 'One outlying change' }, min: 0, max: 70, step: 5, value: one,
      format: function (v) { return String(v); }, oninput: function (v) { one = v; draw(); }
    });

    function draw() {
      var r = S.rng(6800), before = [], after = [], diffs = [];
      for (var i = 0; i < n; i++) {
        var b = 60 + 8 * r.normal();
        var d = eff + noise * r.normal();
        before.push(b); after.push(b + d); diffs.push(d);
      }
      if (one > 0) { diffs[0] = diffs[0] + one; after[0] = before[0] + diffs[0]; }
      var tt = S.tTestPaired(after, before);
      var wc = S.wilcoxon(after, before);
      mT.set(tt.p < 0.001 ? '<0.001' : tt.p.toFixed(3));
      mW.set(wc.p < 0.001 ? '<0.001' : wc.p.toFixed(3));
      mWp.set(wc.W.toFixed(0));
      mUp.set(String(diffs.filter(function (v) { return v > 0; }).length) + ' / ' + n);

      var all = before.concat(after);
      var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
      var pad2 = (hi - lo) * 0.08 + 1; lo -= pad2; hi += pad2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: -0.3, xmax: 1.3, ymin: lo, ymax: hi, pad: { l: 48, r: 18, t: 24, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      for (var j = 0; j < n; j++) {
        var up = diffs[j] > 0;
        var big = Math.abs(diffs[j]) > 3 * noise;
        D.seg(p, p.X(0), p.Y(before[j]), p.X(1), p.Y(after[j]), { color: big ? D.C.red : (up ? 'rgba(91,217,122,0.6)' : 'rgba(147,166,192,0.5)'), width: big ? 2.4 : 1.3 });
        st.ctx.beginPath(); st.ctx.arc(p.X(0), p.Y(before[j]), 2.2, 0, Math.PI * 2); st.ctx.fillStyle = 'rgba(147,166,192,0.7)'; st.ctx.fill();
        st.ctx.beginPath(); st.ctx.arc(p.X(1), p.Y(after[j]), 2.2, 0, Math.PI * 2); st.ctx.fillStyle = up ? D.C.green : D.C.grey; st.ctx.fill();
      }
      D.note(p, p.X(0), p.y0 + 15, api.t('قبل', 'before'), { size: 11, align: 'center' });
      D.note(p, p.X(1), p.y0 + 15, api.t('بعد', 'after'), { size: 11, align: 'center' });
      D.legend(p, [
        { label: api.t('تحسّن', 'improved'), color: D.C.green },
        { label: api.t('شذوذ', 'outlier'), color: D.C.red }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('t: ' + (tt.p < 0.001 ? '<0.001' : tt.p.toFixed(3)) + '  ·  W: ' + (wc.p < 0.001 ? '<0.001' : wc.p.toFixed(3)),
        't: ' + (tt.p < 0.001 ? '<0.001' : tt.p.toFixed(3)) + '  ·  W: ' + (wc.p < 0.001 ? '<0.001' : wc.p.toFixed(3))), { size: 9, align: 'right', color: D.C.amber });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> في التصميم الزوجي، عدد الناس اللي اتغيّروا واتجاههم أهم من حجم التغيير عند واحد. ويلكوكسون بيقيس ده.',
      '<b>Takeaway:</b> in paired data, how many moved and which way matters more than how far one person moved. Wilcoxon measures exactly that.'));

    api.onRedraw(draw);
    draw();
  }
});
