// ==========================================================================
// المحطة 84 — القدرة Cp وCpk: هل العملية بتدخل المواصفات؟
// الفكرة: Cp بيقارن عرض المواصفات بعرض العملية (6σ) — بس بيفترض التمركز.
// Cpk بيعاقب الانزياح. عملية ممكن Cp بتاعها عالي وCpk بتاعها منخفض.
// الأرقام: Cp = (USL−LSL)/6σ، Cpk = min(USL−μ، μ−LSL)/3σ، والعيوب من التوزيع الطبيعي.
// المرجع: process capability indices؛ ppm من التوزيع الطبيعي.
// ==========================================================================
LAB.define({
  id: 'capability', num: 84,
  category: 'qc',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 18c2 0 2-12 7-12s5 12 7 12"/><path d="M3 18V6M21 18V6" opacity=".5"/></svg>',
  title: { ar: 'Cp عالي مش معناه عملية كويسة', en: 'A high Cp is not a good process' },
  subtitle: { ar: 'القدرة Cp وCpk', en: 'Capability Cp and Cpk' },
  card: {
    ar: 'حرّك المتوسط بره المركز: Cp ثابت وCpk بينزل والعيوب بتطلع. القدرة مش عرض العملية بس، هي عرضها ومكانها.',
    en: 'Move the mean off centre: Cp holds, Cpk falls and defects appear. Capability is about width and position together.'
  },
  fact: {
    ar: 'Cp = (USL−LSL)/(6σ) بيقيس العرض بس، وبيفترض إن المتوسط في نص المواصفات. Cpk = min(USL−μ، μ−LSL)/(3σ) بياخد أقرب حد، فبيعاقب الانزياح. Cp = Cpk لما العملية متمركزة بالظبط. القيم الشائعة: 1.33 مقبول (حوالي 63 عيب في المليون)، 1.67 جيد، 2.0 ممتاز — لكن الأرقام دي بتفترض طبيعية وتشتت مستقر. لو العملية مش تحت الضبط الإحصائي، مؤشرات القدرة مش ليها معنى لأن σ نفسها بتتغيّر.',
    en: 'Cp = (USL−LSL)/(6σ) measures width alone and assumes the mean sits at the middle of the specification. Cpk = min(USL−μ, μ−LSL)/(3σ) takes the nearer limit, so it penalises off-centre running. Cp equals Cpk only when the process is perfectly centred. Conventional readings: 1.33 acceptable (about 63 defects per million), 1.67 good, 2.0 excellent — all of which assume normality and a stable spread. If the process is not in statistical control, capability indices mean nothing, because σ itself is moving.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي Cpk = 1.0 بالانزياح: Cp هيبقى أعلى بكتير، والعيوب في المليون هتطلع بسرعة.',
    en: '<b>Try this:</b> reach Cpk = 1.0 by shifting the mean: Cp is far higher, and defects per million rise quickly.'
  },
  schematic: false,
  source: { label: 'Process capability index', url: 'https://en.wikipedia.org/wiki/Process_capability_index' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var mu = 50, sigma = 2, tol = 10;
    var mCp = api.metric({ label: { ar: 'Cp', en: 'Cp' } });
    var mCpk = api.metric({ label: { ar: 'Cpk', en: 'Cpk' } });
    var mPpm = api.metric({ label: { ar: 'عيب / مليون', en: 'defects / million' } });
    var mShift = api.metric({ label: { ar: 'الانزياح عن المركز', en: 'offset from centre' } });

    api.ui.slider(api.panel, {
      label: { ar: 'متوسط العملية', en: 'Process mean' }, min: 40, max: 60, step: 0.25, value: mu,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { mu = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'انحراف العملية σ', en: 'Process σ' }, min: 0.5, max: 6, step: 0.1, value: sigma,
      format: function (v) { return v.toFixed(1); }, oninput: function (v) { sigma = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'نصف عرض المواصفة', en: 'Half specification width' }, min: 3, max: 20, step: 0.5, value: tol,
      format: function (v) { return '±' + v.toFixed(1); }, oninput: function (v) { tol = v; draw(); }
    });

    function draw() {
      var lsl = 50 - tol, usl = 50 + tol;
      var cp = (usl - lsl) / (6 * sigma);
      var cpk = Math.min(usl - mu, mu - lsl) / (3 * sigma);
      var ppm = (S.normalCdf((lsl - mu) / sigma) + (1 - S.normalCdf((usl - mu) / sigma))) * 1e6;
      mCp.set(cp.toFixed(2)); mCpk.set(cpk.toFixed(2));
      mPpm.set(String(Math.round(ppm)));
      mShift.set((mu - 50).toFixed(2));

      var lo = Math.min(lsl, mu) - 4 * sigma, hi = Math.max(usl, mu) + 4 * sigma;
      var peak = S.normalPdf(mu, mu, sigma);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: peak * 1.2, pad: { l: 44, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.axes(p);
      var xs = [], ys = [], xl = [], yl = [], xr = [], yr = [], i, x;
      for (i = 0; i <= 220; i++) {
        x = lo + (hi - lo) * i / 220;
        var v = S.normalPdf(x, mu, sigma);
        xs.push(x); ys.push(v);
        if (x <= lsl) { xl.push(x); yl.push(v); }
        if (x >= usl) { xr.push(x); yr.push(v); }
      }
      if (xl.length > 1) D.area(p, xl, yl, 0, 'rgba(239,100,114,0.45)');
      if (xr.length > 1) D.area(p, xr, yr, 0, 'rgba(239,100,114,0.45)');
      D.area(p, xs, ys, 0, 'rgba(55,214,194,0.18)');
      D.line(p, xs, ys, { color: D.C.teal, width: 2.4 });
      D.vline(p, lsl, { color: D.C.red, dash: false });
      D.vline(p, usl, { color: D.C.red, dash: false });
      D.vline(p, mu, { color: D.C.ink });
      D.note(p, p.X(lsl), p.y0 + 15, 'LSL', { size: 9, align: 'center', color: D.C.red });
      D.note(p, p.X(usl), p.y0 + 15, 'USL', { size: 9, align: 'center', color: D.C.red });
      D.note(p, p.X(mu), p.y1 + 12, api.t('المتوسط', 'mean'), { size: 9, align: 'center' });
      D.note(p, p.x0 + 6, p.y1 + 12, 'Cp ' + cp.toFixed(2) + '   Cpk ' + cpk.toFixed(2), { size: 10, color: cpk >= 1.33 ? D.C.green : (cpk >= 1 ? D.C.amber : D.C.red) });
      D.note(p, p.x1 - 6, p.y1 + 12, api.t('العيوب ' + Math.round(ppm) + ' / مليون', 'defects ' + Math.round(ppm) + ' / million'), { size: 9, align: 'right', color: D.C.red });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> Cp بيقول «العملية ضيقة كفاية؟» وCpk بيقول «وهي في النص؟». الاتنين مطلوبين، ومفيش واحد منهم ليه معنى لو العملية مش تحت الضبط.',
      '<b>Takeaway:</b> Cp asks whether the process is narrow enough; Cpk asks whether it is also centred. You need both, and neither means anything if the process is not in control.'));

    api.onRedraw(draw);
    draw();
  }
});
