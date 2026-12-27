// ==========================================================================
// المحطة 71 — اختبار التبديل: توزيع الفرق بمجرد خلط التسميات
// الفكرة: لو التسمية (أ/ب) مش فارقة، أي توزيع عشوائي للتسميات بيطلع فرق زي
// المرصود. الاختبار بيبني التوزيع ده بنفسه بدل ما يفترض شكل.
// الأرقام: 2000 تبديل؛ p = نسبة التبديلات اللي فرقها ≥ المرصود.
// المرجع: permutation test؛ Fisher randomization.
// ==========================================================================
LAB.define({
  id: 'permutation', num: 71,
  category: 'nonparam',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 8h6l4 8h6"/><path d="M4 16h6l4-8h6" opacity=".55"/></svg>',
  title: { ar: 'خلط التسميات يبني التوزيع الصفري', en: 'Shuffling labels builds the null distribution' },
  subtitle: { ar: 'اختبار التبديل', en: 'Permutation test' },
  card: {
    ar: 'زوّد الفرق: التوزيع الصفري بيفضل في مكانه والفرق المرصود بيتحرك بره. الرقم اللي بيحكم هو موقعه في التوزيع.',
    en: 'Raise the gap: the null distribution stays put while the observed difference moves outside it. What matters is where it lands.'
  },
  fact: {
    ar: 'الاختبار بيعتمد على فكرة التبادل: لو المجموعتين من نفس المجتمع، فخلط التسميات مش بيغيّر شيئًا مهمًا. بنعيد الخلط B مرة ونحسب الفرق كل مرة، فينتج توزيع صفري تجريبي (بدون أي افتراض عن التوزيع الأصلي). p = (عدد التبديلات اللي ≥ المرصود + 1)/(B + 1). الدقة محدودة بعدد التبديلات: مع B=2000 أصغر p ممكن حوالين 0.0005. الاختبار دقيق لأي إحصاء (متوسط، وسيط، فرق في النسب) — وده اللي بيميزه عن اختبارات الجداول.',
    en: 'The test rests on exchangeability: if the two groups come from the same population, shuffling the labels changes nothing that matters. Reshuffle B times, recompute the difference each time, and you get an empirical null distribution with no distributional assumption at all. p = (shuffles at least as extreme + 1)/(B + 1). Precision is capped by B: at B=2000 the smallest p is about 0.0005. The test is exact for any statistic — mean, median, difference in proportions — which is what distinguishes it from table-based tests.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الفرق صفر: الفرق المرصود هيقع جوه التوزيع، وp هتقرب من 1.',
    en: '<b>Try this:</b> set the gap to zero: the observed difference sits inside the null cloud and p approaches 1.'
  },
  schematic: false,
  source: { label: 'Permutation test', url: 'https://en.wikipedia.org/wiki/Permutation_test' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.52 });

    var gap = 6, noise = 8, n = 12, B = 2000;
    var mObs = api.metric({ label: { ar: 'الفرق المرصود', en: 'observed gap' } });
    var mP = api.metric({ label: { ar: 'p (تبديل)', en: 'p (permutation)' } });
    var mT = api.metric({ label: { ar: 'p (t)', en: 'p (t)' } });
    var mB = api.metric({ label: { ar: 'عدد التبديلات', en: 'shuffles' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الفرق الحقيقي', en: 'True gap' }, min: 0, max: 16, step: 0.5, value: gap,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { gap = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الضوضاء', en: 'Noise' }, min: 1, max: 16, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم كل مجموعة', en: 'Group size' }, min: 6, max: 30, step: 2, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      var r = S.rng(7100), A = [], Bg = [];
      for (var i = 0; i < n; i++) { A.push(50 + noise * r.normal()); Bg.push(50 + gap + noise * r.normal()); }
      var obs = S.mean(Bg) - S.mean(A);
      var all = A.concat(Bg), diffs = [], count = 0, rr = S.rng(7171);
      for (var b = 0; b < B; b++) {
        for (var j = all.length - 1; j > 0; j--) { var k = rr.int(j + 1); var t2 = all[j]; all[j] = all[k]; all[k] = t2; }
        var d = S.mean(all.slice(0, n)) - S.mean(all.slice(n));
        diffs.push(d);
        if (Math.abs(d) >= Math.abs(obs) - 1e-12) count++;
      }
      var pPerm = (count + 1) / (B + 1);
      var tt = S.tTest2(A, Bg);
      mObs.set(obs.toFixed(2));
      mP.set(pPerm.toFixed(4));
      mT.set(tt.p < 0.001 ? '<0.001' : tt.p.toFixed(3));
      mB.set(String(B));

      var lo = Math.min.apply(null, diffs.concat([obs, -obs])), hi = Math.max.apply(null, diffs.concat([obs, -obs]));
      var span = hi - lo, nb = 34, bins = new Array(nb).fill(0);
      for (var q = 0; q < diffs.length; q++) {
        var bi = Math.floor((diffs[q] - lo) / span * nb);
        if (bi < 0) bi = 0; if (bi >= nb) bi = nb - 1;
        bins[bi]++;
      }
      var peak = Math.max.apply(null, bins);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: peak * 1.2, pad: { l: 40, r: 18, t: 24, b: 38 } });
      D.bg(p);
      D.gridX(p, D.niceTicks(lo, hi, 5), function (v) { return v.toFixed(1); });
      D.axes(p);
      var bw = (hi - lo) / nb;
      for (var q2 = 0; q2 < nb; q2++) {
        var xc = lo + bw * (q2 + 0.5);
        D.bars(p, [xc], [bins[q2]], { wPx: Math.max(3, (p.x1 - p.x0) / nb * 0.85), color: Math.abs(xc) >= Math.abs(obs) ? 'rgba(239,100,114,0.55)' : 'rgba(74,168,224,0.4)' });
      }
      D.vline(p, obs, { color: D.C.amber, dash: false });
      D.vline(p, -obs, { color: D.C.amber, dash: false });
      D.note(p, p.X(obs) + 5, p.y1 + 12, api.t('المرصود ' + obs.toFixed(2), 'observed ' + obs.toFixed(2)), { size: 9, color: D.C.amber });
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('توزيع الفرق بعد خلط التسميات (' + B + ' مرة)', 'difference after shuffling labels (' + B + ' times)'), { size: 9 });
      D.note(p, p.x1 - 4, p.y1 + 12, 'p = ' + pPerm.toFixed(4), { size: 10, align: 'right', color: D.C.red });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> مش محتاج تفترض شكل التوزيع. خلط التسميات بيبني التوزيع الصفري من بياناتك نفسها، وده بيشتغل مع أي إحصاء.',
      '<b>Takeaway:</b> you do not need to assume a shape. Shuffling the labels builds the null distribution from your own data, and it works for any statistic.'));

    api.onRedraw(draw);
    draw();
  }
});
