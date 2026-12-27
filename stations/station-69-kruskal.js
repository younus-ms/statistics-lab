// ==========================================================================
// المحطة 69 — كروسكال-واليس: ANOVA بالرتب لثلاث مجموعات
// الفكرة: بدل مقارنة المتوسطات، بنقارن مجموع الرتب في كل مجموعة. لو التوزيعات
// متداخلة كتير، H بيقرب من الصفر؛ ولو مجموعة سايبة الباقي، H بيكبر.
// الأرقام: H = 12/(N(N+1))·ΣR²/n − 3(N+1)، بتصحيح التعادلات، ~χ²(k−1).
// المرجع: Kruskal–Wallis؛ مقارنته بـ ANOVA.
// ==========================================================================
LAB.define({
  id: 'kruskal', num: 69,
  category: 'nonparam',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 12h16"/><circle cx="7" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="17" cy="12" r="1.6"/><path d="M7 7v3M12 9v3M17 5v3" opacity=".6"/></svg>',
  title: { ar: 'ثلاث مجموعات على محور واحد', en: 'Three groups on one axis' },
  subtitle: { ar: 'كروسكال-واليس H', en: 'Kruskal–Wallis H' },
  card: {
    ar: 'زوّد شذوذ في مجموعة واحدة: ANOVA بيتأثر بيه بسرعة، وH بيسأل هل رتب المجموعة دي أعلى في الترتيب العام.',
    en: 'Add an outlier in one group and ANOVA reacts at once, while H asks whether that group ranks higher across the combined order.'
  },
  fact: {
    ar: 'كروسكال-واليس بيرتب كل N قيمة مع بعض ويجمع رتب كل مجموعة: H = 12/(N(N+1))·Σ(R_g²/n_g) − 3(N+1)، وبعدين بيقسم على تصحيح التعادلات. تحت الفرض الصفري H ~ χ²(k−1). الفرض هنا أوسع من ANOVA: مش «المتوسطات متساوية» لكن «احتمال إن قيمة من مجموعة تسبق قيمة من مجموعة تانية واحد لكل الأزواج». القوة أقل من ANOVA لو الشروط اتحققت، وأعلى لو فيه شواذ أو التواء قوي.',
    en: 'Kruskal–Wallis ranks all N values together and sums the ranks within each group: H = 12/(N(N+1))·Σ(R_g²/n_g) − 3(N+1), then divides by a tie correction. Under the null H follows χ²(k−1). Its hypothesis is broader than ANOVA: not "the means are equal" but "the chance that a value from one group exceeds a value from another is the same for every pair". It has less power than ANOVA when assumptions hold, and more when there are outliers or strong skew.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الفروق صفر وزوّد الشذوذ: ANOVA هيطلع معنوي من قيمة واحدة، وH بالكاد بيتغيّر.',
    en: '<b>Try this:</b> set the gap to zero and raise the outlier: ANOVA turns significant off one value while H barely moves.'
  },
  schematic: false,
  source: { label: 'Kruskal–Wallis one-way analysis of variance', url: 'https://en.wikipedia.org/wiki/Kruskal%E2%80%93Wallis_one-way_analysis_of_variance' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var gap = 2, noise = 6, outlier = 0, n = 12;
    var mF = api.metric({ label: { ar: 'p (ANOVA)', en: 'p (ANOVA)' } });
    var mH = api.metric({ label: { ar: 'p (كروسكال)', en: 'p (Kruskal)' } });
    var mHv = api.metric({ label: { ar: 'H', en: 'H' } });
    var mRank = api.metric({ label: { ar: 'متوسط الرتبة A/B/C', en: 'mean rank A/B/C' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الفرق بين المجموعات', en: 'Gap between groups' }, min: 0, max: 10, step: 0.5, value: gap,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { gap = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التشتت الداخلي', en: 'Within-group spread' }, min: 1, max: 16, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'شذوذ في المجموعة C', en: 'Outlier in group C' }, min: 0, max: 80, step: 5, value: outlier,
      format: function (v) { return String(v); }, oninput: function (v) { outlier = v; draw(); }
    });

    function draw() {
      var r = S.rng(6900), gs = [];
      for (var g = 0; g < 3; g++) {
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(50 + gap * g + noise * r.normal());
        gs.push(arr);
      }
      if (outlier > 0) gs[2][0] = gs[2][0] + outlier;
      var a = S.anova1(gs), kw = S.kruskal(gs);
      var all = [], tags = [];
      gs.forEach(function (gg, gi) { gg.forEach(function (v) { all.push(v); tags.push(gi); }); });
      var rk = S.ranks(all), sums = [0, 0, 0], cnts = [0, 0, 0];
      for (var j = 0; j < all.length; j++) { sums[tags[j]] += rk[j]; cnts[tags[j]]++; }
      mF.set(a.p < 0.001 ? '<0.001' : a.p.toFixed(3));
      mH.set(kw.p < 0.001 ? '<0.001' : kw.p.toFixed(3));
      mHv.set(kw.H.toFixed(2));
      mRank.set(sums.map(function (s2, i2) { return (s2 / cnts[i2]).toFixed(0); }).join(' / '));

      var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
      var pad2 = (hi - lo) * 0.06 + 1; lo -= pad2; hi += pad2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0.3, ymax: 3.7, pad: { l: 44, r: 20, t: 24, b: 36 } });
      D.bg(p);
      D.gridX(p, D.niceTicks(lo, hi, 5), function (v) { return v.toFixed(0); });
      D.axes(p);
      var cols = [D.C.teal, D.C.violet, D.C.amber];
      for (var g2 = 0; g2 < 3; g2++) {
        var yy = g2 + 1;
        D.seg(p, p.x0, p.Y(yy), p.x1, p.Y(yy), { color: 'rgba(120,160,200,0.18)', width: 1 });
        for (var k2 = 0; k2 < gs[g2].length; k2++) {
          var off = (r() - 0.5) * 0.42;
          st.ctx.beginPath(); st.ctx.arc(p.X(gs[g2][k2]), p.Y(yy + off), 2.8, 0, Math.PI * 2);
          st.ctx.fillStyle = cols[g2]; st.ctx.globalAlpha = 0.65; st.ctx.fill(); st.ctx.globalAlpha = 1;
        }
        D.note(p, p.x0 - 8, p.Y(yy) + 4, ['A', 'B', 'C'][g2], { size: 11, align: 'right', color: cols[g2] });
        D.note(p, p.X(S.median(gs[g2])), p.Y(yy) - 16, api.t('وسيط ' + S.median(gs[g2]).toFixed(1), 'median ' + S.median(gs[g2]).toFixed(1)), { size: 9, align: 'center', color: cols[g2] });
      }
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('نفس القيم مرتبة على محور واحد — التداخل هو اللي بيمنع المعنوية', 'all values on one axis — overlap is what kills significance'), { size: 9 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('H=' + kw.H.toFixed(2) + '  ·  ANOVA p=' + (a.p < 0.001 ? '<0.001' : a.p.toFixed(3)) + '  ·  K p=' + (kw.p < 0.001 ? '<0.001' : kw.p.toFixed(3)),
        'H=' + kw.H.toFixed(2) + '  ·  ANOVA p=' + (a.p < 0.001 ? '<0.001' : a.p.toFixed(3)) + '  ·  K p=' + (kw.p < 0.001 ? '<0.001' : kw.p.toFixed(3))), { size: 9, align: 'right', color: D.C.amber });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> كروسكال-واليس بيحكم بالترتيب المشترك. لو مجموعة واحدة فيها قيمة بعيدة، الرتبة بتديها وزن واحد — مش وزن القيمة كلها.',
      '<b>Takeaway:</b> Kruskal–Wallis judges by the combined order. A far-out value earns one rank, not the weight of its size.'));

    api.onRedraw(draw);
    draw();
  }
});
