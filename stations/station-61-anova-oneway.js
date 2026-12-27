// ==========================================================================
// المحطة 61 — تحليل التباين لعامل واحد (One-way ANOVA)
// الفكرة: F = (تباين بين المجموعات) ÷ (تباين داخلها). الفرق بين المتوسطات
// بيتقاس بالنسبة للتشتت اللي جوه كل مجموعة، مش بالوحدات الخام.
// الأرقام: 3 مجموعات × 20 مشاهدة، متوسطاتها 50 و50+ف و50+2ف.
// المرجع: one-way ANOVA؛ توزيع F بدرجات حرية (k−1، N−k).
// ==========================================================================
LAB.define({
  id: 'anova-oneway', num: 61,
  category: 'anova',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 19V10M10 19V5M16 19V13M22 19V16"/></svg>',
  title: { ar: 'F = التباين بين المجموعات ÷ التباين داخلها', en: 'F = between-group variance ÷ within-group variance' },
  subtitle: { ar: 'تحليل التباين لعامل واحد', en: 'One-way ANOVA' },
  card: {
    ar: 'كبّر الفرق بين المتوسطات: F يكبر. كبّر التشتت الداخلي: F يصغر. الرقم اللي بيحكم هو النسبة.',
    en: 'Widen the gap between the means and F grows. Widen the spread inside the groups and F shrinks. The ratio is what decides.'
  },
  fact: {
    ar: 'تحليل التباين بيقسّم التشتت الكلي لقطعتين: التشتت بين متوسطات المجموعات (SSB) والتشتت الداخلي حول كل متوسط (SSW). MSB = SSB/(k−1) وMSW = SSW/(N−k)، وF = MSB/MSW. لو المجموعات كلها من نفس المجتمع، F بيتبع توزيع F بدرجات الحرية دي، والقيمة المتوقعة حوالين 1. الافتراضات: استقلال المشاهدات، تجانس التباين، وطبيعية تقريبية للبواقي — ومع عينات كبيرة النتيجة بتتحمّل انحراف معتدل. ANOVA بيقول «فيه فرق في مكان ما»، مش «بين مين ومين»؛ ده شغل المقارنات البعدية.',
    en: 'ANOVA splits total variability into two pieces: variability between the group means (SSB) and variability within groups around their own means (SSW). MSB = SSB/(k−1), MSW = SSW/(N−k), and F = MSB/MSW. If all groups come from the same population, F follows an F distribution with those degrees of freedom and sits near 1 on average. Assumptions: independent observations, equal variances, roughly normal residuals — large samples tolerate moderate departures. ANOVA says "something differs somewhere", not which pair; that is the post-hoc job.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الفرق بين المتوسطات صفر — F بيرجع لحوالين 1 مهما كان عدد المشاهدات.',
    en: '<b>Try this:</b> set the gap to zero. F falls back around 1 however many observations you use.'
  },
  schematic: false,
  source: { label: 'One-way ANOVA; F distribution', url: 'https://en.wikipedia.org/wiki/One-way_analysis_of_variance' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.52 });

    var gap = 6, noise = 8, n = 20;
    var mF = api.metric({ label: { ar: 'F', en: 'F' } });
    var mP = api.metric({ label: { ar: 'القيمة الاحتمالية', en: 'p-value' } });
    var mB = api.metric({ label: { ar: 'MSB (بين)', en: 'MSB (between)' } });
    var mW = api.metric({ label: { ar: 'MSW (داخل)', en: 'MSW (within)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الفرق بين المتوسطات', en: 'Gap between means' }, min: 0, max: 20, step: 0.5, value: gap,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { gap = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التشتت داخل المجموعات', en: 'Spread within groups' }, min: 1, max: 25, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد المشاهدات في كل مجموعة', en: 'Observations per group' }, min: 5, max: 60, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      var r = S.rng(6100), gs = [], gm = [50, 50 + gap, 50 + 2 * gap];
      for (var g = 0; g < 3; g++) {
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(gm[g] + noise * r.normal());
        gs.push(arr);
      }
      var a = S.anova1(gs);
      mF.set(a.F.toFixed(2));
      mP.set(a.p < 0.001 ? '<0.001' : a.p.toFixed(3));
      mB.set(a.msb.toFixed(1)); mW.set(a.msw.toFixed(1));

      var lo = 1e9, hi = -1e9;
      gs.forEach(function (gg) { gg.forEach(function (v) { if (v < lo) lo = v; if (v > hi) hi = v; }); });
      var padv = (hi - lo) * 0.1; lo -= padv; hi += padv;

      var wl = Math.round(st.w * 0.56), wr = st.w - wl;
      var pl = D.plot(st.ctx, wl, st.h, { xmin: 0.4, xmax: 3.6, ymin: lo, ymax: hi, pad: { l: 42, r: 10, t: 22, b: 34 } });
      D.bg(pl);
      D.gridY(pl, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(pl);
      var cols = [D.C.teal, D.C.violet, D.C.amber];
      for (var g2 = 0; g2 < 3; g2++) {
        var ctx = st.ctx;
        for (var j = 0; j < gs[g2].length; j++) {
          var jx = g2 + 1 + (r() - 0.5) * 0.36;
          ctx.beginPath(); ctx.arc(pl.X(jx), pl.Y(gs[g2][j]), 2.3, 0, Math.PI * 2);
          ctx.fillStyle = cols[g2]; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
        }
        D.seg(pl, pl.X(g2 + 0.6), pl.Y(a.means[g2]), pl.X(g2 + 1.4), pl.Y(a.means[g2]), { color: cols[g2], width: 2.6 });
        D.note(pl, pl.X(g2 + 1), pl.y0 + 14, ['A', 'B', 'C'][g2], { size: 10, align: 'center' });
      }
      D.hline(pl, a.grand, { color: D.C.grey, dash: [6, 5] });
      D.note(pl, pl.x0 + 4, pl.y1 + 12, api.t('المتوسط العام ' + a.grand.toFixed(1), 'grand mean ' + a.grand.toFixed(1)), { size: 9 });

      st.ctx.save(); st.ctx.translate(wl, 0);
      var fmax = Math.max(4, a.F * 1.3, S.fInv(0.99, a.dfb, a.dfw) * 1.2);
      var N = 160, fx = [], fy = [], peak = 0, k2;
      for (k2 = 0; k2 < N; k2++) {
        var xx = fmax * k2 / (N - 1);
        fx.push(xx); fy.push(S.fPdf(xx, a.dfb, a.dfw));
        if (fy[k2] > peak) peak = fy[k2];
      }
      var pr = D.plot(st.ctx, wr, st.h, { xmin: 0, xmax: fmax, ymin: 0, ymax: peak * 1.14, pad: { l: 10, r: 12, t: 22, b: 34 } });
      D.bg(pr);
      D.gridX(pr, D.niceTicks(0, fmax, 4), function (v) { return v.toFixed(1); });
      D.axes(pr);
      var tx = [], ty = [];
      for (k2 = 0; k2 < N; k2++) if (fx[k2] >= a.F) { tx.push(fx[k2]); ty.push(fy[k2]); }
      if (tx.length > 1) D.area(pr, tx, ty, 0, 'rgba(239,100,114,0.26)');
      D.line(pr, fx, fy, { color: D.C.blue, width: 2 });
      D.vline(pr, a.F, { color: D.C.red, dash: false });
      D.note(pr, pr.X(a.F) + 4, pr.y1 + 12, 'F=' + a.F.toFixed(2), { size: 10, color: D.C.red });
      var fc = S.fInv(0.95, a.dfb, a.dfw);
      D.vline(pr, fc, { color: D.C.amber });
      D.note(pr, pr.X(fc) + 4, pr.y1 + 26, api.t('حد 0.05 = ' + fc.toFixed(2), '0.05 cut-off = ' + fc.toFixed(2)), { size: 9, color: D.C.amber });
      D.note(pr, pr.x0 + 4, pr.y0 + 14, api.t('توزيع F (' + a.dfb + '، ' + a.dfw + ')', 'F distribution (' + a.dfb + ', ' + a.dfw + ')'), { size: 9 });
      st.ctx.restore();
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> ANOVA مش بيقيس الفرق بالوحدات، بيقيسه بالنسبة للتشتت. نفس الفرق ممكن يكون مهم في بيانات هادية وتافه في بيانات مليانة ضوضاء.',
      '<b>Takeaway:</b> ANOVA does not measure the gap in units, it measures it against noise. The same gap is convincing in quiet data and worthless in noisy data.'));

    api.onRedraw(draw);
    draw();
  }
});
