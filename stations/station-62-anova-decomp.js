// ==========================================================================
// المحطة 62 — تفكيك التباين: SSB وSSW ومنهما F
// الفكرة: التشتت الكلي = تشتت بين المجموعات + تشتت داخلها. F بيقارن متوسطي
// المربعين، مش مجموعيهما — عشان كده عدد المشاهدات بيغيّر F بسرعة.
// الأرقام: 3 مجموعات؛ SSB وSSW محسوبين من البيانات، F = MSB/MSW.
// المرجع: ANOVA table (SS، df، MS، F).
// ==========================================================================
LAB.define({
  id: 'anova-decomp', num: 62,
  category: 'anova',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="4" width="7" height="16" rx="1"/><rect x="14" y="10" width="7" height="10" rx="1"/></svg>',
  title: { ar: 'التشتت الكلي بيتقسم لقطعتين', en: 'Total spread splits into two pieces' },
  subtitle: { ar: 'جدول تحليل التباين', en: 'The ANOVA table' },
  card: {
    ar: 'لو التشتت بين المجموعات كبر والتشتت الداخلي فضل زي ما هو، F بيكبر. القسمة على درجات الحرية هي اللي بتخلي المقارنة عادلة.',
    en: 'Grow the between piece while the within piece stays put and F rises. Dividing by degrees of freedom is what makes the comparison fair.'
  },
  fact: {
    ar: 'SST = Σ(x−x̄)² وSSB = Σn_g(x̄_g−x̄)² وSSW = Σ(x−x̄_g)²، وبالبناء SST = SSB + SSW. درجات الحرية: dfB = k−1 وdfW = N−k. MS = SS/df، وF = MSB/MSW. المقارنة بمجموع المربعات غلط لأنها بتكبر مع n؛ والمقارنة بمتوسط المربع هي الصح. في الجدول ده بتقرأ ثلاث حاجات: حجم الفرق (MSB)، حجم الضوضاء (MSW)، ونسبة الاتنين (F). النسبة وحدها هي اللي ليها قيمة احتمالية.',
    en: 'SST = Σ(x−x̄)², SSB = Σn_g(x̄_g−x̄)², SSW = Σ(x−x̄_g)², and by construction SST = SSB + SSW. Degrees of freedom: dfB = k−1, dfW = N−k. MS = SS/df and F = MSB/MSW. Comparing raw sums of squares is wrong because they grow with n; comparing mean squares is the fair test. The table tells you three things: how big the gap is (MSB), how big the noise is (MSW), and their ratio (F). Only the ratio carries a p-value.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> زوّد عدد المشاهدات والفرق ثابت: SSB وSSW بيكبروا الاتنين، لكن F بيكبر كمان — لأن MSB بيثبت وMSW بيقرّب من التباين الحقيقي.',
    en: '<b>Try this:</b> raise the sample size with the gap fixed: both SSB and SSW grow, yet F grows too, because MSB holds while MSW settles onto the true variance.'
  },
  schematic: false,
  source: { label: 'Partition of sums of squares; ANOVA table', url: 'https://en.wikipedia.org/wiki/Partition_of_sums_of_squares' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.52 });

    var gap = 6, noise = 8, n = 15;
    var mF = api.metric({ label: { ar: 'F', en: 'F' } });
    var mB = api.metric({ label: { ar: 'SSB', en: 'SSB' } });
    var mW = api.metric({ label: { ar: 'SSW', en: 'SSW' } });
    var mSh = api.metric({ label: { ar: 'نصيب «بين»', en: 'between share' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الفرق بين المتوسطات', en: 'Gap between means' }, min: 0, max: 16, step: 0.5, value: gap,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { gap = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التشتت الداخلي', en: 'Within-group spread' }, min: 1, max: 20, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد المشاهدات', en: 'Observations per group' }, min: 5, max: 60, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      var r = S.rng(6200), gs = [], gm = [50, 50 + gap, 50 + 2 * gap];
      for (var g = 0; g < 3; g++) {
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(gm[g] + noise * r.normal());
        gs.push(arr);
      }
      var a = S.anova1(gs);
      var share = a.ssb / (a.ssb + a.ssw);
      mF.set(a.F.toFixed(2)); mB.set(a.ssb.toFixed(0)); mW.set(a.ssw.toFixed(0));
      mSh.set((share * 100).toFixed(1) + '%');

      var lo = 1e9, hi = -1e9;
      gs.forEach(function (gg) { gg.forEach(function (v) { if (v < lo) lo = v; if (v > hi) hi = v; }); });
      var padv = (hi - lo) * 0.1; lo -= padv; hi += padv;

      var wl = Math.round(st.w * 0.56), wr = st.w - wl;
      var pl = D.plot(st.ctx, wl, st.h, { xmin: 0.4, xmax: 3.6, ymin: lo, ymax: hi, pad: { l: 42, r: 10, t: 22, b: 34 } });
      D.bg(pl);
      D.gridY(pl, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(pl);
      var cols = [D.C.teal, D.C.violet, D.C.amber];
      D.hline(pl, a.grand, { color: D.C.grey, dash: [6, 5] });
      for (var g2 = 0; g2 < 3; g2++) {
        var ctx = st.ctx;
        for (var j = 0; j < gs[g2].length; j++) {
          var jx = g2 + 1 + (r() - 0.5) * 0.36;
          ctx.beginPath(); ctx.arc(pl.X(jx), pl.Y(gs[g2][j]), 2.2, 0, Math.PI * 2);
          ctx.fillStyle = cols[g2]; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
        }
        D.seg(pl, pl.X(g2 + 0.55), pl.Y(a.means[g2]), pl.X(g2 + 1.45), pl.Y(a.means[g2]), { color: cols[g2], width: 2.6 });
        // سهم من المتوسط العام لمتوسط المجموعة = مساهمة «بين»
        D.seg(pl, pl.X(g2 + 0.78), pl.Y(a.grand), pl.X(g2 + 0.78), pl.Y(a.means[g2]), { color: D.C.ink, width: 1.2, dash: [3, 3] });
        D.note(pl, pl.X(g2 + 1), pl.y0 + 14, ['A', 'B', 'C'][g2], { size: 10, align: 'center' });
      }
      D.note(pl, pl.x0 + 4, pl.y1 + 12, api.t('الشرطة الرمادية = المتوسط العام', 'grey line = grand mean'), { size: 9 });

      st.ctx.save(); st.ctx.translate(wl, 0);
      var tot = a.ssb + a.ssw;
      var pr = D.plot(st.ctx, wr, st.h, { xmin: 0, xmax: 3, ymin: 0, ymax: tot * 1.12, pad: { l: 34, r: 12, t: 22, b: 34 } });
      D.bg(pr);
      D.gridY(pr, D.niceTicks(0, tot * 1.12, 4), function (v) { return v.toFixed(0); });
      D.axes(pr);
      var bw = Math.round((pr.x1 - pr.x0) * 0.34);
      // عمود SSB ثم SSW ثم العمود المكدّس
      var bx1 = pr.x0 + (pr.x1 - pr.x0) * 0.16, bx2 = pr.x0 + (pr.x1 - pr.x0) * 0.46, bx3 = pr.x0 + (pr.x1 - pr.x0) * 0.78;
      D.box(pr, bx1 - bw / 2, pr.Y(a.ssb), bw, pr.Y(0) - pr.Y(a.ssb), { fill: 'rgba(55,214,194,0.55)' });
      D.box(pr, bx2 - bw / 2, pr.Y(a.ssw), bw, pr.Y(0) - pr.Y(a.ssw), { fill: 'rgba(147,166,192,0.45)' });
      D.box(pr, bx3 - bw / 2, pr.Y(a.ssw), bw, pr.Y(0) - pr.Y(a.ssw), { fill: 'rgba(147,166,192,0.45)' });
      D.box(pr, bx3 - bw / 2, pr.Y(tot), bw, pr.Y(a.ssw) - pr.Y(tot), { fill: 'rgba(55,214,194,0.55)' });
      D.note(pr, bx1, pr.y0 + 14, 'SSB', { size: 10, align: 'center' });
      D.note(pr, bx2, pr.y0 + 14, 'SSW', { size: 10, align: 'center' });
      D.note(pr, bx3, pr.y0 + 14, api.t('المجموع', 'total'), { size: 10, align: 'center' });
      D.note(pr, pr.x0 + 4, pr.y1 + 12, api.t('F = ' + a.F.toFixed(2) + '  ·  MSB=' + a.msb.toFixed(0) + '  MSW=' + a.msw.toFixed(0),
        'F = ' + a.F.toFixed(2) + '  ·  MSB=' + a.msb.toFixed(0) + '  MSW=' + a.msw.toFixed(0)), { size: 9, color: D.C.amber });
      st.ctx.restore();
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> F مقارنة متوسطات مربعات، مش مجاميع مربعات. عشان كده نفس الفرق بيبقى أقوى دليل كل ما العينة تكبر.',
      '<b>Takeaway:</b> F compares mean squares, not sums of squares. That is why the same gap becomes stronger evidence as the sample grows.'));

    api.onRedraw(draw);
    draw();
  }
});
