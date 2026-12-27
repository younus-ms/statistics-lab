// ==========================================================================
// المحطة 100 — كابلان-ماير: البقاء مع المراقبات
// الفكرة: مش كل مريض بتوصل لنهاية الحدث — فيه مراقبات (censoring). كابلان-ماير
// بيستخدم الوقت لحد آخر معلومة، وبيقلل الاحتمال عند كل حدث فقط.
// الأرقام: S(t) = ∏(1 − d_i/n_i) عند أوقات الأحداث؛ الوسيط عند S = 0.5.
// المرجع: Kaplan–Meier estimator؛ censoring.
// ==========================================================================
LAB.define({
  id: 'kaplan-meier', num: 100,
  category: 'medical',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 5h4v3h4v3h4v4h5"/><path d="M15 5v2M18 8v2M11 5v1" opacity=".5"/></svg>',
  title: { ar: 'المنحنى بينزل عند الأحداث بس', en: 'The curve steps down only at events' },
  subtitle: { ar: 'كابلان-ماير والمراقبة', en: 'Kaplan–Meier and censoring' },
  card: {
    ar: 'زوّد نسبة المراقبات: المنحنى بيبقى أقل ثقة في نهايته. المراقبة مش حدث — بتشيل الشخص من المقام بدون ما تنزّل المنحنى.',
    en: 'Raise censoring and the curve gets shakier at its tail. A censored case is not an event: it leaves the denominator without lowering the curve.'
  },
  fact: {
    ar: 'كابلان-ماير بيقدّر احتمال البقاء على قيد الحياة بدون افتراض شكل معين: في كل وقت حدث، بينزل المنحنى بنسبة d/n حيث d عدد الأحداث في الوقت ده وn عدد المعرضين للخطر (اللي لسه متابعين ولم يحصل لهم حدث). المراقبة (censoring) معناها إن الشخص خرج من المتابعة بدون حدث — بيتشال من n من النقطة دي وطالع، بدون ما ينزّل المنحنى. المنحنى خطوة، مش منحنى أملس، والفرق بين مجموعتين بيتختبر بـ log-rank. الوسيط هو أول وقت يوصل فيه المنحنى لـ 0.5، ومش محسوب لو المنحنى ما وصلش لـ 0.5 — وده مش خطأ، ده معناها إن المتابعة مش كفاية.',
    en: 'Kaplan–Meier estimates survival without assuming a shape: at each event time the curve steps down by d/n, where d is the number of events at that time and n the number still at risk (followed and event-free). A censored case left follow-up without an event, so it drops out of n from that point on without lowering the curve. The curve is a step function, not a smooth line, and two groups are compared with a log-rank test. The median is the first time the curve reaches 0.5; when it never does, the median is not estimable, which is not an error but a statement that follow-up was too short.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي نسبة المراقبة 60%: ذيل المنحنى بيبقى متقطّع وأقل ثقة — لأن المقام صغير.',
    en: '<b>Try this:</b> set censoring to 60% and the tail of the curve gets ragged and less certain, because the denominator is small.'
  },
  schematic: false,
  source: { label: 'Kaplan–Meier estimator; censoring', url: 'https://en.wikipedia.org/wiki/Kaplan%E2%80%93Meier_estimator' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var hr = 1.0, censorP = 0.25, n = 80;
    var mMedA = api.metric({ label: { ar: 'وسيط البقاء A', en: 'median survival A' } });
    var mMedB = api.metric({ label: { ar: 'وسيط البقاء B', en: 'median survival B' } });
    var mAt = api.metric({ label: { ar: 'البقاء عند 12 شهر', en: 'survival at 12 months' } });
    var mEv = api.metric({ label: { ar: 'أحداث / مراقبات', en: 'events / censored' } });

    api.ui.slider(api.panel, {
      label: { ar: 'نسبة خطر المجموعة B', en: 'Hazard ratio for group B' }, min: 0.3, max: 2.5, step: 0.05, value: hr,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { hr = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'نسبة المراقبة', en: 'Censoring share' }, min: 0, max: 0.7, step: 0.05, value: censorP,
      format: function (v) { return (v * 100).toFixed(0) + '%'; }, oninput: function (v) { censorP = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد المرضى في كل مجموعة', en: 'Patients per group' }, min: 20, max: 200, step: 10, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    // منحنى كابلان-ماير: يرجع نقاط الخطوة والوسيط
    function km(times, events) {
      var idx = times.map(function (t, i) { return i; }).sort(function (a, b) { return times[a] - times[b]; });
      var S0 = 1, atRisk = times.length, steps = [[0, 1]], med = null;
      var i = 0;
      while (i < idx.length) {
        var t = times[idx[i]], d = 0, c = 0;
        while (i < idx.length && times[idx[i]] === t) {
          if (events[idx[i]] === 1) d++; else c++;
          i++;
        }
        if (d > 0) {
          S0 *= (1 - d / atRisk);
          steps.push([t, S0]);
          if (med == null && S0 <= 0.5) med = t;
        }
        atRisk -= (d + c);
      }
      return { steps: steps, median: med, censors: idx.filter(function (k) { return events[k] === 0; }).map(function (k) { return times[k]; }) };
    }

    function draw() {
      var r = S.rng(10000), tA = [], eA = [], tB = [], eB = [], i;
      var baseRate = 1 / 18; // متوسط بقاء 18 شهر
      for (i = 0; i < n; i++) {
        var ta = Math.min(60, r.exp(baseRate));
        var cb = r() < censorP;
        tA.push(ta); eA.push(cb ? 0 : 1);
        var tb = Math.min(60, r.exp(baseRate * hr));
        var cb2 = r() < censorP;
        tB.push(tb); eB.push(cb2 ? 0 : 1);
      }
      var A = km(tA, eA), B = km(tB, eB);
      mMedA.set(A.median ? A.median.toFixed(1) + api.t(' شهر', ' months') : api.t('غير محسوب', 'not reached'));
      mMedB.set(B.median ? B.median.toFixed(1) + api.t(' شهر', ' months') : api.t('غير محسوب', 'not reached'));
      // البقاء عند 12 شهر: آخر خطوة قبل أو عند 12
      function at12(steps) { var v = 1; for (var k = 0; k < steps.length; k++) if (steps[k][0] <= 12) v = steps[k][1]; return v; }
      mAt.set((at12(A.steps) * 100).toFixed(1) + '% / ' + (at12(B.steps) * 100).toFixed(1) + '%');
      mEv.set(eA.filter(function (v) { return v === 1; }).length + ' / ' + eA.filter(function (v) { return v === 0; }).length);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 60, ymin: 0, ymax: 1.02, pad: { l: 48, r: 20, t: 26, b: 42 } });
      D.bg(p);
      D.gridX(p, [0, 12, 24, 36, 48, 60], function (v) { return v.toFixed(0); });
      D.gridY(p, [0, 0.25, 0.5, 0.75, 1], function (v) { return (v * 100).toFixed(0) + '%'; });
      D.axes(p);
      function drawCurve(k, color) {
        var xs = [], ys = [];
        for (var q = 0; q < k.steps.length; q++) {
          if (q > 0) { xs.push(k.steps[q][0]); ys.push(k.steps[q - 1][1]); }
          xs.push(k.steps[q][0]); ys.push(k.steps[q][1]);
        }
        xs.push(60); ys.push(k.steps[k.steps.length - 1][1]);
        D.line(p, xs, ys, { color: color, width: 2.4 });
      }
      drawCurve(A, D.C.teal);
      drawCurve(B, D.C.amber);
      // علامات المراقبة
      function censTicks(k, color) {
        for (var q = 0; q < k.censors.length; q++) {
          var t = k.censors[q], sv = 1;
          for (var z = 0; z < k.steps.length; z++) if (k.steps[z][0] <= t) sv = k.steps[z][1];
          D.seg(p, p.X(t), p.Y(sv) - 3, p.X(t), p.Y(sv) + 3, { color: color, width: 1 });
        }
      }
      censTicks(A, D.C.teal);
      censTicks(B, D.C.amber);
      D.hline(p, 0.5, { color: 'rgba(147,166,192,0.5)', dash: [4, 4] });
      if (A.median) D.vline(p, A.median, { color: 'rgba(55,214,194,0.7)' });
      D.legend(p, [
        { label: api.t('A (خطر مرجعي)', 'A (reference hazard)'), color: D.C.teal },
        { label: api.t('B (نسبة خطر ' + hr.toFixed(2) + ')', 'B (hazard ' + hr.toFixed(2) + ')'), color: D.C.amber }
      ], { x: p.x0 + 10, y: p.y0 - 34 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('الشرطات الصغيرة = مراقبات', 'small ticks = censored'), { size: 9, align: 'right' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> منحنى البقاء بيتحسب على المعرضين للخطر في كل لحظة، والمراقبة معلومة مش فراغ. الوسيط الغائب معناه متابعة قصيرة، مش بقاء أبدي.',
      '<b>Takeaway:</b> a survival curve is computed on whoever is still at risk at each moment, and a censored case is information rather than a gap. A missing median means short follow-up, not eternal survival.'));

    api.onRedraw(draw);
    draw();
  }
});
