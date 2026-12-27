// ==========================================================================
// المحطة 86 — مستوى سيجما: من الانحراف لعيوب المليون
// الفكرة: مستوى سيجما = عدد الانحرافات بين المتوسط والحد. الرقم بيتحوّل
// لعيوب في المليون من التوزيع الطبيعي — والانزياح 1.5σ هو العُرف الصناعي.
// الأرقام: PPM = [1 − Φ(k)] × 10⁶، ومع انزياح 1.5σ: [1 − Φ(k − 1.5)] × 10⁶.
// المرجع: six sigma؛ جدول سيجما ↔ PPM؛ Motorola/Taguchi shift.
// ==========================================================================
LAB.define({
  id: 'six-sigma', num: 86,
  category: 'qc',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 18c2 0 2-12 7-12s5 12 7 12"/><path d="M18 6v12" opacity=".6"/></svg>',
  title: { ar: 'مستوى سيجما وعدده الحقيقي', en: 'A sigma level and what it really buys' },
  subtitle: { ar: 'من الانحراف لعيوب المليون', en: 'From sigma to defects per million' },
  card: {
    ar: 'كل نص سيجما بتحسّن الأمور بترتيب حجم. من 3 لـ 6 سيجما الفرق مش 2×، هو آلاف المرات — وده اللي بيتقال في المصانع.',
    en: 'Every half sigma improves things by an order of magnitude. Going from 3 to 6 sigma is not a twofold gain but a thousandfold one, which is the industrial argument.'
  },
  fact: {
    ar: 'مستوى سيجما k معناه إن أقرب حد مواصفات على بعد k انحرافات من المتوسط: PPM = [1 − Φ(k)]×10⁶. من غير انزياح: 3 سيجما = 1350 عيب/مليون، 6 سيجما = 0.002. لكن العمليات الحقيقية بتتحرك، فالعُرف بيحسب بانزياح 1.5σ: 3 سيجما = 66,807، 6 سيجما = 3.4 عيب/مليون — والرقم 3.4 ده هو الشهير في «6 سيجما». يعني الادعاء بيشمل انزياحًا مفترضًا، وده مهم تعرفه قبل ما تقارن أرقام.',
    en: 'A sigma level k means the nearest specification limit sits k standard deviations from the mean: PPM = [1 − Φ(k)]×10⁶. Without any shift, 3 sigma is 1350 defects per million and 6 sigma is 0.002. Real processes drift, so the convention assumes a 1.5σ shift: 3 sigma becomes 66,807 and 6 sigma becomes 3.4 defects per million — the famous number behind "six sigma". The claim therefore includes an assumed shift, and that matters before you compare figures.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك من 3 لـ 4 سيجما: العيوب بتنزل من 66,807 لـ 6,210 — عشرة أضعاف مش 33%.',
    en: '<b>Try this:</b> move from 3 to 4 sigma: defects fall from 66,807 to 6,210, a tenfold change rather than a third.'
  },
  schematic: false,
  source: { label: 'Six Sigma; sigma level to PPM conversion', url: 'https://en.wikipedia.org/wiki/Six_Sigma' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var level = 3, shift = 1.5;
    var mPpm = api.metric({ label: { ar: 'عيب / مليون (بلا انزياح)', en: 'PPM (no shift)' } });
    var mPpmS = api.metric({ label: { ar: 'عيب / مليون (انزياح 1.5σ)', en: 'PPM (1.5σ shift)' } });
    var mYield = api.metric({ label: { ar: 'العائد', en: 'yield' } });
    var mRatio = api.metric({ label: { ar: 'تحسّن عن سيجما أقل', en: 'gain vs one less' } });

    api.ui.slider(api.panel, {
      label: { ar: 'مستوى سيجما', en: 'Sigma level' }, min: 1, max: 6, step: 0.1, value: level,
      format: function (v) { return v.toFixed(1) + 'σ'; }, oninput: function (v) { level = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الانزياح المفترض', en: 'Assumed shift' }, min: 0, max: 2, step: 0.1, value: shift,
      format: function (v) { return v.toFixed(1) + 'σ'; }, oninput: function (v) { shift = v; draw(); }
    });

    function draw() {
      var ppm = (1 - S.normalCdf(level)) * 1e6;
      var ppmS = (1 - S.normalCdf(level - shift)) * 1e6;
      var prev = (1 - S.normalCdf(level - 1 - shift)) * 1e6;
      mPpm.set(ppm >= 1 ? ppm.toFixed(0) : ppm.toFixed(3));
      mPpmS.set(ppmS >= 1 ? ppmS.toFixed(0) : ppmS.toFixed(2));
      mYield.set(((1 - ppmS / 1e6) * 100).toFixed(4) + '%');
      mRatio.set(prev > 0 ? (prev / Math.max(ppmS, 1e-9)).toFixed(1) + '×' : '—');

      // منحنى العملية مع حد المواصفات على بعد level σ
      var mu = 50, sigma = 1, usl = mu + level;
      var lo = mu - 4, hi = usl + 1.2;
      var peak = S.normalPdf(mu, mu, sigma);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: lo, xmax: hi, ymin: 0, ymax: peak * 1.2, pad: { l: 44, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.axes(p);
      var xs = [], ys = [], xt = [], yt = [], i, x;
      for (i = 0; i <= 240; i++) {
        x = lo + (hi - lo) * i / 240;
        var v = S.normalPdf(x, mu, sigma);
        xs.push(x); ys.push(v);
        if (x >= usl) { xt.push(x); yt.push(v); }
      }
      if (yt.length > 1) D.area(p, xt, yt, 0, 'rgba(239,100,114,0.5)');
      D.area(p, xs, ys, 0, 'rgba(55,214,194,0.16)');
      D.line(p, xs, ys, { color: D.C.teal, width: 2.4 });
      // منحنى العملية بعد الانزياح
      var xs2 = [], ys2 = [];
      for (i = 0; i <= 240; i++) {
        var x2 = lo + (hi - lo) * i / 240;
        xs2.push(x2); ys2.push(S.normalPdf(x2, mu + shift, sigma));
      }
      D.line(p, xs2, ys2, { color: D.C.amber, width: 1.6, dash: [5, 4] });
      D.vline(p, usl, { color: D.C.red, dash: false });
      D.note(p, p.X(usl), p.y0 + 15, 'USL', { size: 9, align: 'center', color: D.C.red });
      D.vline(p, mu, { color: D.C.teal });
      D.legend(p, [
        { label: api.t('العملية', 'process'), color: D.C.teal },
        { label: api.t('بعد الانزياح ' + shift.toFixed(1) + 'σ', 'after ' + shift.toFixed(1) + 'σ shift'), color: D.C.amber }
      ], { x: p.x0 + 8, y: p.y1 + 12 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('الحد على بعد ' + level.toFixed(1) + 'σ', 'limit at ' + level.toFixed(1) + 'σ'), { size: 9, align: 'right', color: D.C.red });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> مستوى سيجما رقم واحد، لكنه بيحوّل لفرق هائل في العيوب. واسأل دايمًا: انزياح مفترض ولا لأ — الرقم بيتغيّر بيه آلاف المرات.',
      '<b>Takeaway:</b> a sigma level is one number, but it converts into a huge difference in defects. Always ask whether a shift is assumed: the figure changes by orders of magnitude.'));

    api.onRedraw(draw);
    draw();
  }
});
