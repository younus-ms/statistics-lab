// ==========================================================================
// المحطة 64 — تحليل التباين بعاملين والتفاعل
// الفكرة: لما تأثير عامل بيتغيّر حسب مستوى عامل تاني، فيه تفاعل — ومتوسطات
// العوامل لوحدها (الآثار الرئيسية) بتضلل.
// الأرقام: تصميم 2×2 بـ 12 مشاهدة في كل خلية؛ SSA وSSB وSSAB وSSE محسوبة من البيانات.
// المرجع: two-way ANOVA؛ معنى التفاعل.
// ==========================================================================
LAB.define({
  id: 'two-way', num: 64,
  category: 'anova',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 18L9 10l5 5 7-9"/><path d="M3 12l6 2 5-6 7 3" opacity=".55"/></svg>',
  title: { ar: 'التفاعل: لما الخطوط تتقاطع', en: 'Interaction: when the lines cross' },
  subtitle: { ar: 'تحليل التباين بعاملين', en: 'Two-way ANOVA' },
  card: {
    ar: 'زوّد التفاعل: كل عامل لوحده يبان بلا تأثير، مع إن الاتنين مع بعض بيعملوا فرق كبير. الخطوط المتوازية = بلا تفاعل.',
    en: 'Raise the interaction: each factor looks inert alone while together they move the outcome. Parallel lines mean no interaction.'
  },
  fact: {
    ar: 'في تصميم 2×2: SSA = n·b·Σ(x̄_A−x̄)²، SSB = n·a·Σ(x̄_B−x̄)²، SSAB = n·Σ(x̄_AB−x̄_A−x̄_B+x̄)²، وSSE = التشتت داخل الخلايا. كل إحصاء F بيقسم متوسط مربعه على MSE. التفاعل معناه إن الفرق بين مستويي B مش واحد عند مستويي A. ولو التفاعل كبير، تفسير الأثر الرئيسي خطر: ممكن يكون متوسطه صفر مع إنه قوي في مستوى واحد. القاعدة العملية: لو التفاعل معنوي، اشرح الخلايا مش العوامل.',
    en: 'In a 2×2 design: SSA = n·b·Σ(x̄_A−x̄)², SSB = n·a·Σ(x̄_B−x̄)², SSAB = n·Σ(x̄_AB−x̄_A−x̄_B+x̄)², and SSE is the spread inside the cells. Each F divides its mean square by MSE. An interaction means the B difference is not the same at both levels of A. When the interaction is large, a main effect can average to zero while being strong at one level, so report the cells rather than the factors.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي التفاعل = 0 وخلّي أثر B = 0: الخطين هيبقوا متوازيين وأفقيين، وأثر A هو الفرق الوحيد.',
    en: '<b>Try this:</b> set the interaction to zero and factor B to zero: the lines become parallel and flat, and the only story is factor A.'
  },
  schematic: false,
  source: { label: 'Two-way ANOVA; interaction effect', url: 'https://en.wikipedia.org/wiki/Two-way_analysis_of_variance' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var aEff = 6, bEff = 6, inter = 8, noise = 5, n = 12;
    var mFA = api.metric({ label: { ar: 'F للعامل A', en: 'F factor A' } });
    var mFB = api.metric({ label: { ar: 'F للعامل B', en: 'F factor B' } });
    var mFI = api.metric({ label: { ar: 'F للتفاعل', en: 'F interaction' } });
    var mPI = api.metric({ label: { ar: 'p للتفاعل', en: 'p interaction' } });

    api.ui.slider(api.panel, {
      label: { ar: 'أثر العامل A', en: 'Effect of A' }, min: -10, max: 10, step: 1, value: aEff,
      format: function (v) { return v.toFixed(0); }, oninput: function (v) { aEff = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'أثر العامل B', en: 'Effect of B' }, min: -10, max: 10, step: 1, value: bEff,
      format: function (v) { return v.toFixed(0); }, oninput: function (v) { bEff = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التفاعل', en: 'Interaction' }, min: -14, max: 14, step: 1, value: inter,
      format: function (v) { return v.toFixed(0); }, oninput: function (v) { inter = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التشتت داخل الخلايا', en: 'Spread within cells' }, min: 1, max: 14, step: 0.5, value: noise,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { noise = v; draw(); }
    });

    function draw() {
      var r = S.rng(6400), base = 50;
      // خلايا [A][B]: A1B1, A1B2, A2B1, A2B2
      var cellM = [
        [base, base + bEff],
        [base + aEff, base + aEff + bEff + inter]
      ];
      var cells = [[], []], cellData = [[[], []], [[], []]];
      var gsum = 0, gcount = 0;
      for (var ai = 0; ai < 2; ai++) {
        for (var bi = 0; bi < 2; bi++) {
          for (var i = 0; i < n; i++) {
            var v = cellM[ai][bi] + noise * r.normal();
            cellData[ai][bi].push(v);
            gsum += v; gcount++;
          }
        }
      }
      var grand = gsum / gcount;
      var meanA = [], meanB = [];
      for (var ai2 = 0; ai2 < 2; ai2++) meanA.push((S.mean(cellData[ai2][0]) + S.mean(cellData[ai2][1])) / 2);
      for (var bi2 = 0; bi2 < 2; bi2++) meanB.push((S.mean(cellData[0][bi2]) + S.mean(cellData[1][bi2])) / 2);
      var ssa = 0, ssb = 0, ssab = 0, sse = 0;
      for (var a3 = 0; a3 < 2; a3++) ssa += 2 * n * Math.pow(meanA[a3] - grand, 2);
      for (var b3 = 0; b3 < 2; b3++) ssb += 2 * n * Math.pow(meanB[b3] - grand, 2);
      for (var a4 = 0; a4 < 2; a4++) {
        for (var b4 = 0; b4 < 2; b4++) {
          var cm = S.mean(cellData[a4][b4]);
          ssab += n * Math.pow(cm - meanA[a4] - meanB[b4] + grand, 2);
          cellData[a4][b4].forEach(function (v) { sse += Math.pow(v - cm, 2); });
        }
      }
      var dfE = 4 * (n - 1), mse = sse / dfE;
      var FA = (ssa / 1) / mse, FB = (ssb / 1) / mse, FI = (ssab / 1) / mse;
      var pI = 1 - S.fCdf(FI, 1, dfE);
      mFA.set(FA.toFixed(1)); mFB.set(FB.toFixed(1)); mFI.set(FI.toFixed(1));
      mPI.set(pI < 0.001 ? '<0.001' : pI.toFixed(3));

      var all = [];
      for (var a5 = 0; a5 < 2; a5++) for (var b5 = 0; b5 < 2; b5++) all = all.concat(cellData[a5][b5]);
      var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
      var pad2 = (hi - lo) * 0.12 + 1; lo -= pad2; hi += pad2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0.5, xmax: 2.5, ymin: lo, ymax: hi, pad: { l: 48, r: 20, t: 24, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(lo, hi, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      // نقاط خام خفيفة
      for (var a6 = 0; a6 < 2; a6++) {
        for (var b6 = 0; b6 < 2; b6++) {
          for (var q = 0; q < cellData[a6][b6].length; q++) {
            var xx = a6 + 1 + (b6 === 0 ? -0.1 : 0.1) + (r() - 0.5) * 0.12;
            st.ctx.beginPath(); st.ctx.arc(p.X(xx), p.Y(cellData[a6][b6][q]), 2.2, 0, Math.PI * 2);
            st.ctx.fillStyle = b6 === 0 ? D.C.teal : D.C.amber; st.ctx.globalAlpha = 0.4; st.ctx.fill(); st.ctx.globalAlpha = 1;
          }
        }
      }
      // خطوط المتوسطات
      for (var b7 = 0; b7 < 2; b7++) {
        var ys = [S.mean(cellData[0][b7]), S.mean(cellData[1][b7])];
        D.line(p, [1, 2], ys, { color: b7 === 0 ? D.C.teal : D.C.amber, width: 2.6 });
        for (var a7 = 0; a7 < 2; a7++) {
          st.ctx.beginPath(); st.ctx.arc(p.X(a7 + 1), p.Y(ys[a7]), 4, 0, Math.PI * 2);
          st.ctx.fillStyle = b7 === 0 ? D.C.teal : D.C.amber; st.ctx.fill();
        }
        D.note(p, p.X(2) + 10, p.Y(ys[1]) + 3, api.t(b7 === 0 ? 'B₁' : 'B₂', b7 === 0 ? 'B₁' : 'B₂'), { size: 10, color: b7 === 0 ? D.C.teal : D.C.amber });
      }
      D.note(p, p.X(1), p.y0 + 15, 'A₁', { size: 11, align: 'center' });
      D.note(p, p.X(2), p.y0 + 15, 'A₂', { size: 11, align: 'center' });
      D.legend(p, [
        { label: api.t('B₁', 'B₁'), color: D.C.teal },
        { label: api.t('B₂', 'B₂'), color: D.C.amber }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      D.note(p, p.x1 - 6, p.y1 + 12, api.t('F للتفاعل = ' + FI.toFixed(1) + '  (p=' + (pI < 0.001 ? '<0.001' : pI.toFixed(3)) + ')',
        'F interaction = ' + FI.toFixed(1) + '  (p=' + (pI < 0.001 ? '<0.001' : pI.toFixed(3)) + ')'), { size: 9, align: 'right', color: FI > 4 ? D.C.red : 'rgba(147,166,192,0.95)' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> التفاعل معناه إن السؤال «أثر مين؟» غلط. لو الخطوط مش متوازية، قارن الخلايا الأربعة مش العوامل.',
      '<b>Takeaway:</b> an interaction means "which factor matters" is the wrong question. When the lines are not parallel, compare the four cells, not the factors.'));

    api.onRedraw(draw);
    draw();
  }
});
