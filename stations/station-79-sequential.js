// ==========================================================================
// المحطة 79 — التحديث المتسلسل: الدليل بيتراكم
// الفكرة: كل مشاهدة بتحرّك الاعتقاد شوية. عرض البعدي بضيقته بيبين إنت عارف
// قد إيه، بينما القيمة الاحتمالية مش حالة — هي إحصاء لحظي.
// الأرقام: بعدي Beta(1+k، 1+n−k) مع بيانات معدلها الحقيقي 42%.
// المرجع: sequential updating؛ Bayesian updating؛ مشكلة النظر المتكرر.
// ==========================================================================
LAB.define({
  id: 'sequential', num: 79,
  category: 'bayes',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 17c4 0 5-9 9-9s4 6 9 6"/><path d="M3 21h18" opacity=".4"/></svg>',
  title: { ar: 'الدليل بيتراكم، والقيمة الاحتمالية لأ', en: 'Evidence accumulates; a p-value does not' },
  subtitle: { ar: 'التحديث المتسلسل', en: 'Sequential updating' },
  card: {
    ar: 'اسحب عدد المشاهدات: الشريط بيضيق والمركز بيتحرك. لو وقفت في اللحظة اللي تعجبك، القرار ده اختيارك — والقيمة الاحتمالية مش هتحميك.',
    en: 'Drag the number of observations: the band narrows and the centre moves. Stopping at a moment you like is a choice, and a p-value will not protect you from it.'
  },
  fact: {
    ar: 'التحديث البايزي حالة مش لحظة: بعد كل مشاهدة عندك توزيع كامل. عرض الفاصل بيضيق بمعدل 1/√n، والمركز بيتقارب من المعدل الحقيقي. أما القيمة الاحتمالية فبتتحسب من جديد كل مرة، ولو بصّيت كل خطوة ووقفت لما تنزل تحت 0.05، معدل الخطأ الفعلي بيطلع أعلى بكتير من 0.05 (مشكلة النظر المتكرر). الحل المتكرر: حدود O\'Brien–Fleming أو alpha spending. الحل البايزي: قرار مبني على الاحتمال البعدي مع تكلفة القرار، مش على عبور حد.',
    en: 'Bayesian updating is a state, not a moment: after every observation you hold a whole distribution. The interval narrows at roughly 1/√n and the centre converges on the true rate. A p-value is recomputed from scratch each time, and if you peek every step and stop when it dips below 0.05, the real error rate is far above 0.05 (the peeking problem). The frequentist fix is O\'Brien–Fleming boundaries or alpha spending; the Bayesian fix is a decision based on the posterior and the cost of being wrong, not on crossing a line.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> قارن n=20 بـ n=300: عرض الفاصل بيقرب للنصف كل ما n تتضاعف أربع مرات.',
    en: '<b>Try this:</b> compare n=20 with n=300: the band halves roughly every time n grows fourfold.'
  },
  schematic: false,
  source: { label: 'Sequential analysis; posterior updating', url: 'https://en.wikipedia.org/wiki/Sequential_analysis' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var truth = 0.42, nShow = 120, NMAX = 400;
    // بيانات ثابتة بذرة واحدة، بنكشف أول nShow منها
    var r = S.rng(7900), flips = [];
    for (var i = 0; i < NMAX; i++) flips.push(r() < truth ? 1 : 0);

    var mN = api.metric({ label: { ar: 'عدد المشاهدات', en: 'observations' } });
    var mMean = api.metric({ label: { ar: 'المتوسط البعدي', en: 'posterior mean' } });
    var mBand = api.metric({ label: { ar: 'عرض الفاصل 95%', en: '95% width' } });
    var mP = api.metric({ label: { ar: 'p ضد 0.5', en: 'p vs 0.5' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد المشاهدات المكشوفة', en: 'Observations revealed' }, min: 1, max: NMAX, step: 1, value: nShow,
      format: function (v) { return String(v); }, oninput: function (v) { nShow = v; draw(); }
    });

    function invBeta(p, a, b) {
      var l = 0, h = 1, m;
      for (var i = 0; i < 50; i++) { m = (l + h) / 2; if (S.betaCdf(m, a, b) < p) l = m; else h = m; }
      return (l + h) / 2;
    }

    function draw() {
      var path = [], lo = [], hi = [], ks = 0;
      for (var i = 1; i <= NMAX; i++) {
        ks += flips[i - 1];
        var a = 1 + ks, b = 1 + (i - ks);
        path.push(a / (a + b));
        lo.push(invBeta(0.025, a, b));
        hi.push(invBeta(0.975, a, b));
      }
      var kk = 0;
      for (var j = 0; j < nShow; j++) kk += flips[j];
      var aN = 1 + kk, bN = 1 + (nShow - kk);
      var post = aN / (aN + bN);
      var ci = [invBeta(0.025, aN, bN), invBeta(0.975, aN, bN)];
      // p ضد 0.5: اختبار ذي حدين تقريبي طبيعي على المعدل
      var se = Math.sqrt(0.25 / nShow);
      var z = (kk / nShow - 0.5) / se;
      var pv = 2 * (1 - S.normalCdf(Math.abs(z)));
      mN.set(String(nShow));
      mMean.set((post * 100).toFixed(1) + '%');
      mBand.set(((ci[1] - ci[0]) * 100).toFixed(1) + api.t(' نقطة', ' points'));
      mP.set(pv < 0.001 ? '<0.001' : pv.toFixed(3));

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: NMAX, ymin: 0.15, ymax: 0.85, pad: { l: 48, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0.15, 0.85, 4), function (v) { return (v * 100).toFixed(0) + '%'; });
      D.gridX(p, D.niceTicks(0, NMAX, 4), function (v) { return v.toFixed(0); });
      D.axes(p);
      var nx = [], i2;
      for (i2 = 0; i2 < NMAX; i2++) nx.push(i2 + 1);
      // شريط الفاصل كمنطقة
      var upX = [], upY = [], dnX = [], dnY = [];
      for (i2 = 0; i2 < NMAX; i2++) { upX.push(i2 + 1); upY.push(hi[i2]); }
      for (i2 = NMAX - 1; i2 >= 0; i2--) { dnX.push(i2 + 1); dnY.push(lo[i2]); }
      var polyX = upX.concat(dnX), polyY = upY.concat(dnY);
      var ctx = st.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p.X(polyX[0]), p.Y(polyY[0]));
      for (i2 = 1; i2 < polyX.length; i2++) ctx.lineTo(p.X(polyX[i2]), p.Y(polyY[i2]));
      ctx.closePath();
      ctx.fillStyle = 'rgba(55,214,194,0.16)';
      ctx.fill();
      ctx.restore();
      D.line(p, nx, path, { color: D.C.teal, width: 2.4 });
      D.hline(p, truth, { color: D.C.amber, label: api.t('المعدل الحقيقي 42%', 'true rate 42%') });
      D.hline(p, 0.5, { color: 'rgba(147,166,192,0.5)', dash: [2, 5] });
      D.vline(p, nShow, { color: D.C.ink, dash: false });
      D.note(p, p.X(nShow) + 4, p.y1 + 12, api.t('الآن: ' + nShow + ' مشاهدة', 'now: ' + nShow), { size: 9 });
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('الشريط = فاصل معقول 95%', 'band = 95% credible interval'), { size: 9, color: D.C.teal });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('p الآن = ' + (pv < 0.001 ? '<0.001' : pv.toFixed(3)), 'p now = ' + (pv < 0.001 ? '<0.001' : pv.toFixed(3))), { size: 9, align: 'right', color: D.C.red });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> البايزي بيدي «حالة معرفة» في أي لحظة. لو هتوقف بدري، لازم تقرر على الاحتمال البعدي وتكلفة الغلط — مش على عبور 0.05.',
      '<b>Takeaway:</b> the Bayesian view gives you a state of knowledge at any moment. If you stop early, decide on the posterior and the cost of being wrong, not on crossing 0.05.'));

    api.onRedraw(draw);
    draw();
  }
});
