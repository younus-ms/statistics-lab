// ==========================================================================
// المحطة 30 — تحيّز العيّنة
// الفكرة: عيّنة كبيرة من مكان غلط أسوأ من عيّنة صغيرة عشوائية. المحطة بتبني
// مجتمعًا من مجموعتين، وتسمح بتحيّز في احتمال اختيار كل مجموعة.
// الأرقام: المجتمع: 70% متوسطهم 50 و30% متوسطهم 80 ← المتوسط الحقيقي 59.
// عيّنة بتختار المجموعة التانية بضعف فرصتها بتدي متوسطًا أعلى بحوالي 8.
// المرجع: خطأ التحيّز في المعاينة (selection bias) — مثال Literary Digest 1936.
// ==========================================================================
LAB.define({
  id: 'sampling-bias', num: 30,
  category: 'sampling',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 20V8M9 20V4M14 20v-9M19 20v-5"/><circle cx="19" cy="6" r="3" fill="none"/><path d="M17 4l4 4"/></svg>',
  title: { ar: 'تحيّز العيّنة: عيّنة كبيرة من المكان الغلط', en: 'Sampling bias: a big sample from the wrong place' },
  subtitle: { ar: 'من بتختار فعلاً؟', en: 'Who actually gets sampled?' },
  card: {
    ar: 'زوّد حجم العيّنة: الخطأ العشوائي بيقل، لكن التحيّز بيفضل ثابت — الحجم ما بيصلّحش الطريقة.',
    en: 'Raise the sample size: random error shrinks, but the bias stays put. Size never fixes method.'
  },
  fact: {
    ar: 'لو المجتمع مجموعتين: 70% متوسطهم 50 و30% متوسطهم 80، فالمتوسط الحقيقي = 0.7×50 + 0.3×80 = 59. لو طريقة اختيارك بتختار أفراد المجموعة التانية بضعف فرصتهم (تحيّز)، فنسبة المجموعة في العيّنة بتطلع 46% بدل 30%، والمتوسط المقدّر بيقرب 64 — خطأ ثابت لا يقل مع زيادة n. الفرق بين التحيّز (systematic) والخطأ العشوائي (random): العشوائي بيقل بـ 1/√n، والتحيّز ما بيقلش أبدًا. المثال الشهير: استطلاع Literary Digest سنة 1936 جمع 2.4 مليون رد وتوقّع غلط، مقابل 50 ألف عيّنة عشوائية صحّت.',
    en: 'Take a population of two groups: 70% averaging 50 and 30% averaging 80, so the true mean is 0.7×50 + 0.3×80 = 59. If your selection gives the second group twice its fair chance, its share in the sample rises to 46% instead of 30% and the estimate moves to about 64: a fixed error that more n will not touch. That is the difference between bias and random error: random error falls as 1/√n, bias never does. The classic case is the 1936 Literary Digest poll, which drew 2.4 million responses and called the election wrong, while a 50,000-person random sample got it right.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي التحيّز صفر وزوّد n — الخطأ بيقرب من الصفر. بعدين زوّد التحيّز لـ 3× وشوف الخطأ بيثبت مهما كبّرت n.',
    en: '<b>Try this:</b> set the bias to zero and raise n and the error heads for zero. Then set the bias to 3× and watch the error stick however large n gets.'
  },
  schematic: false,
  source: { label: 'Selection bias in sampling; Literary Digest 1936 poll', url: 'https://en.wikipedia.org/wiki/Sampling_bias' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 200, bias = 2, M1 = 50, M2 = 80, W1 = 0.7, W2 = 0.3;
    var mTrue = api.metric({ label: { ar: 'المتوسط الحقيقي', en: 'True mean' } });
    var mEst = api.metric({ label: { ar: 'تقدير العيّنة', en: 'Sample estimate' } });
    var mErr = api.metric({ label: { ar: 'الخطأ', en: 'Error' } });
    var mShare = api.metric({ label: { ar: 'نسبة المجموعة 2 في العيّنة', en: 'Group 2 share in sample' }, unit: '%' });

    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 10, max: 2000, step: 10, value: n,
      format: function (v) { return api.fmt(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'تحيّز الاختيار (× فرصة المجموعة 2)', en: 'Selection bias (× group 2 chance)' }, min: 0.5, max: 4, step: 0.25, value: bias,
      format: function (v) { return v.toFixed(2) + '×'; }, oninput: function (v) { bias = v; draw(); }
    });

    function draw() {
      var trueMean = W1 * M1 + W2 * M2;
      // احتمال الاختيار المعدَّل: وزن المجموعة 2 مضروب في التحيّز ثم يُعاد التطبيع.
      var w1 = W1, w2 = W2 * bias;
      var share2 = w2 / (w1 + w2);
      var est = (1 - share2) * M1 + share2 * M2;

      // محاكاة عيّنة فعلية بحجم n بنفس الاحتمالات، عشان يبان الخطأ العشوائي حول التقدير.
      var r = S.rng(30000 + n);
      var s = 0, cnt2 = 0;
      for (var i = 0; i < n; i++) {
        var isG2 = r() < share2;
        if (isG2) cnt2++;
        s += (isG2 ? M2 : M1) + 4 * r.normal();
      }
      var sampleMean = s / n;
      mTrue.set(trueMean.toFixed(1));
      mEst.set(sampleMean.toFixed(1));
      mErr.set((sampleMean - trueMean).toFixed(1));
      mShare.set((cnt2 / n * 100).toFixed(1));
      mErr.tone(Math.abs(sampleMean - trueMean) < 2 ? D.C.green : D.C.red);

      // المقياس الرأسي على أقصى كثافة للمجموعتين، وإلا المنحنيان بيتسطّحوا عند الصفر.
      var yMax = Math.max(S.normalPdf(M1, M1, 4) * W1, S.normalPdf(M2, M2, 4) * W2) * 1.35;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 40, xmax: 90, ymin: 0, ymax: yMax, pad: { l: 20, r: 18, t: 34, b: 40 } });
      D.bg(p);
      // خط الأعداد: المتوسط الحقيقي، التقدير، ومدى العيّنة
      var yMid = (p.y0 + p.y1) / 2;
      D.seg(p, p.x0, yMid, p.x1, yMid, { color: 'rgba(120,160,200,0.35)' });
      D.vline(p, trueMean, { color: D.C.green, label: api.t('الحقيقي', 'true') + ' ' + trueMean.toFixed(1) });
      D.vline(p, sampleMean, { color: D.C.amber, label: api.t('العيّنة', 'sample') + ' ' + sampleMean.toFixed(1) });
      // توزيع المجتمع كمنحنيين
      var cx1 = [], cy1 = [], cx2 = [], cy2 = [];
      for (var v = 40; v <= 90; v += 0.25) {
        cx1.push(v); cy1.push(S.normalPdf(v, M1, 4) * W1);
        cx2.push(v); cy2.push(S.normalPdf(v, M2, 4) * W2);
      }
      D.line(p, cx1, cy1, { color: 'rgba(55,214,194,0.85)', width: 2 });
      D.line(p, cx2, cy2, { color: 'rgba(247,178,63,0.85)', width: 2 });
      D.note(p, p.x0 + 6, p.y1 + 10, api.t('المجتمع: مجموعتان (70% عند 50، 30% عند 80)', 'population: two groups (70% at 50, 30% at 80)'), { size: 10 });
      D.note(p, p.x0 + 6, p.y1 + 24, api.t('الخطأ الثابت بيجي من الطريقة مش من الحجم', 'the fixed error comes from the method, not the size'), { size: 10, color: 'rgba(239,100,114,0.9)' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> زيادة n بتقلل الضوضاء مش التحيز. قبل ما تسأل «العيّنة كبيرة؟» اسأل «العيّنة ممثلة؟».',
      '<b>Takeaway:</b> more n cuts noise, not bias. Before asking whether the sample is big, ask whether it is representative.'));

    api.onRedraw(draw);
    draw();
  }
});
