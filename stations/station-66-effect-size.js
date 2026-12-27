// ==========================================================================
// المحطة 66 — حجم الأثر ضد القيمة الاحتمالية
// الفكرة: p بتقول «فيه أثر؟» مش «الأثر كبير؟». مع n كبيرة، فرق تافه بيطلع معنوي.
// الأرقام: d = الفرق ÷ الانحراف المعياري، وt = d·√(n/2)، وη² = t²/(t²+df).
// المرجع: حجم الأثر (Cohen's d، η²)؛ علاقة p بحجم العينة.
// ==========================================================================
LAB.define({
  id: 'effect-size', num: 66,
  category: 'anova',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 12h4M12 12h8"/><path d="M8 8v8M12 6v12" opacity=".5"/></svg>',
  title: { ar: 'p بتقول «موجود؟» مش «كبير؟»', en: 'p says "is it there", not "is it big"' },
  subtitle: { ar: 'حجم الأثر', en: 'Effect size' },
  card: {
    ar: 'ثبّت الفرق صغير وزوّد n: p بينزل تحت 0.05 وd ما بيتغيّرش. الرقم اللي بيتحسن هو الدليل، مش الأثر.',
    en: 'Hold a small gap and raise n: p drops below 0.05 while d does not move. What improved is the evidence, not the effect.'
  },
  fact: {
    ar: 'd = (x̄₁−x̄₂)/s، وt = d·√(n/2) لعينتين متساويتين. يعني t بيكبر مع جذر n حتى لو d ثابت — والقيمة الاحتمالية بتتبع t. عند n=1000 فرق d=0.1 بيطلع «معنوي»، ومع إنه حقيقي إلا إنه أصغر من إنه يفرق عمليًا. η² = t²/(t²+df) بيقول نسبة التباين المفسَّر. القاعدة: ابلغ عن d أو η² مع فاصل ثقة، وحدد قبل الدراسة أصغر فرق يهمك (smallest effect size of interest).',
    en: 'd = (x̄₁−x̄₂)/s and t = d·√(n/2) for equal groups. So t grows with √n even when d is fixed, and the p-value follows t. At n=1000 a difference of d=0.1 comes out significant, yet it is far too small to matter in practice. η² = t²/(t²+df) gives the share of variance explained. Report d or η² with a confidence interval, and fix the smallest effect size of interest before the study.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي الفرق صغير (d حوالين 0.15) وزوّد n لـ 2000: p هيبقى صغير جدًا وd زي ما هو.',
    en: '<b>Try this:</b> hold a small gap (d around 0.15) and push n to 2000: p becomes tiny and d stays exactly where it was.'
  },
  schematic: false,
  source: { label: "Cohen's d; effect size vs sample size", url: 'https://en.wikipedia.org/wiki/Effect_size' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var diff = 1.5, sd = 10, n = 30;
    var mP = api.metric({ label: { ar: 'p', en: 'p' } });
    var mD = api.metric({ label: { ar: "d (كوهين)", en: "Cohen's d" } });
    var mEta = api.metric({ label: { ar: 'η²', en: 'η²' } });
    var mN = api.metric({ label: { ar: 'n المطلوبة لـ 0.05', en: 'n for p<0.05' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الفرق الحقيقي بين المتوسطين', en: 'True difference in means' }, min: 0, max: 6, step: 0.25, value: diff,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { diff = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الانحراف المعياري', en: 'Standard deviation' }, min: 1, max: 20, step: 0.5, value: sd,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { sd = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم كل مجموعة n', en: 'Group size n' }, min: 5, max: 2000, step: 5, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    // p لعينتين متساويتين من d وn: t = d·√(n/2)، df = 2n−2.
    function pFrom(d, nn) {
      if (d <= 0) return 1;
      var t = d * Math.sqrt(nn / 2), df = 2 * nn - 2;
      return 2 * (1 - S.tCdf(Math.abs(t), df));
    }

    function draw() {
      var d = diff / sd;
      var pv = pFrom(d, n);
      var t = d * Math.sqrt(n / 2), df = 2 * n - 2;
      var eta = t * t / (t * t + df);
      mP.set(pv < 0.001 ? '<0.001' : pv.toFixed(3));
      mD.set(d.toFixed(2)); mEta.set(eta.toFixed(3));
      // أصغر n توصل p<0.05 (تقريب: t=1.96 لدرجات كبيرة)
      var nNeed = Math.ceil(2 * Math.pow(1.96 / Math.max(d, 1e-6), 2));
      mN.set(d <= 0 ? '—' : String(nNeed));

      var wl = Math.round(st.w * 0.44), wr = st.w - wl;
      // يسار: توزيعان متداخلان
      var pl = D.plot(st.ctx, wl, st.h, { xmin: 50 - 3.4 * sd, xmax: 50 + diff + 3.4 * sd, ymin: 0, ymax: 1, pad: { l: 40, r: 10, t: 22, b: 34 } });
      var peak = 1 / (sd * Math.sqrt(2 * Math.PI));
      pl = D.plot(st.ctx, wl, st.h, { xmin: 50 - 3.4 * sd, xmax: 50 + diff + 3.4 * sd, ymin: 0, ymax: peak * 1.15, pad: { l: 40, r: 10, t: 22, b: 34 } });
      D.bg(pl);
      D.axes(pl);
      var xs1 = [], ys1 = [], xs2 = [], ys2 = [];
      for (var i = 0; i <= 90; i++) {
        var lo = 50 - 3.4 * sd, hi = 50 + diff + 3.4 * sd;
        var x = lo + (hi - lo) * i / 90;
        xs1.push(x); ys1.push(S.normalPdf(x, 50, sd));
        xs2.push(x); ys2.push(S.normalPdf(x, 50 + diff, sd));
      }
      D.line(pl, xs1, ys1, { color: D.C.teal, width: 2 });
      D.line(pl, xs2, ys2, { color: D.C.amber, width: 2 });
      D.vline(pl, 50, { color: D.C.teal });
      D.vline(pl, 50 + diff, { color: D.C.amber });
      D.note(pl, pl.x0 + 4, pl.y1 + 12, api.t('نفس التشتت، فرق ' + diff.toFixed(2), 'same spread, gap ' + diff.toFixed(2)), { size: 9 });
      D.note(pl, pl.x1 - 4, pl.y1 + 12, 'd = ' + d.toFixed(2), { size: 10, align: 'right', color: D.C.amber });

      // يمين: p كدالة في n
      st.ctx.save(); st.ctx.translate(wl, 0);
      var nMax = 2000;
      var pr = D.plot(st.ctx, wr, st.h, { xmin: 0, xmax: Math.log(nMax) / Math.LN10, ymin: 0, ymax: 1, pad: { l: 34, r: 14, t: 22, b: 34 } });
      D.bg(pr);
      D.gridX(pr, [0, 1, 2, 3], function (v) { return '10^' + v; });
      D.axes(pr);
      var cx = [], cy = [];
      for (var j = 0; j <= 100; j++) {
        var nn = 5 + (nMax - 5) * j / 100;
        cx.push(Math.log(nn) / Math.LN10); cy.push(pFrom(d, nn));
      }
      D.line(pr, cx, cy, { color: D.C.violet, width: 2 });
      D.hline(pr, 0.05, { color: D.C.red, label: '0.05' });
      var curX = Math.log(n) / Math.LN10;
      st.ctx.beginPath(); st.ctx.arc(pr.X(curX), pr.Y(Math.min(1, pv)), 4.5, 0, Math.PI * 2);
      st.ctx.fillStyle = D.C.teal; st.ctx.fill();
      D.note(pr, pr.X(curX) + 6, pr.Y(Math.min(1, pv)) - 6, 'p=' + (pv < 0.001 ? '<0.001' : pv.toFixed(3)), { size: 9, color: D.C.teal });
      D.note(pr, pr.x0 + 4, pr.y1 + 12, api.t('p مع تغيّر n (محور لوغاريتمي)', 'p as n grows (log axis)'), { size: 9 });
      st.ctx.restore();
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> القيمة الاحتمالية بتقيس قوة الدليل مش أهمية الأثر. ابلغ عن d أو η²، وحدد الفرق اللي يهمك قبل ما تبدأ.',
      '<b>Takeaway:</b> the p-value measures the strength of the evidence, not the size of the effect. Report d or η², and decide the difference that matters before you start.'));

    api.onRedraw(draw);
    draw();
  }
});
