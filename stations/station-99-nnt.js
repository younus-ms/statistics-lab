// ==========================================================================
// المحطة 99 — عدد من تحتاج لعلاجه NNT
// الفكرة: التخفيض النسبي في الخطر بيبان مثير، لكن اللي بيهم المريض هو
// التخفيض المطلق. NNT = 1 ÷ الفرق المطلق في الخطر.
// الأرقام: ARR = p₀ − p₁، وNNT = 1/ARR؛ وp₁ = p₀(1−RRR).
// المرجع: number needed to treat؛ absolute vs relative risk.
// ==========================================================================
LAB.define({
  id: 'nnt', num: 99,
  category: 'medical',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 6h6v12H4zM14 6h6v7h-6z" opacity=".7"/><path d="M4 20h16" opacity=".35"/></svg>',
  title: { ar: '«تخفيض 50%» ممكن يعني واحد من مية', en: 'A 50% reduction can mean one in a hundred' },
  subtitle: { ar: 'عدد من تحتاج لعلاجه', en: 'Number needed to treat' },
  card: {
    ar: 'نزّل الخطر الأساسي: نفس التخفيض النسبي، وNNT بيطلع من 10 لـ 1000. النسبة لوحدها مش خبر، لازم تعرف من كام.',
    en: 'Lower the baseline risk with the same relative reduction and NNT climbs from 10 to 1000. A percentage alone is not news until you know out of how many.'
  },
  fact: {
    ar: 'لو خطر الحدث في مجموعة الضبط 10% ونزل لـ 5% مع العلاج، التخفيض النسبي 50% والتخفيض المطلق 5 نقاط مئوية. NNT = 1/0.05 = 20، يعني لازم تعالج 20 واحد لمدة الدراسة عشان تمنع حدثًا واحدًا. نفس الـ 50% في مرض خطره 1% بيدي ARR = 0.5% وNNT = 200. عشان كده التخفيض النسبي لوحده بيضلل: لازم الاتنين مع بعض. وفيه الوجه التاني: NNH لعدد من تحتاج لعلاجه عشان يظهر ضرر. وNNT بيعتمد على مدة المتابعة، فمقارنة NNT بين دراستين بمدة مختلفة مش عادلة.',
    en: 'If the event risk is 10% in the control group and 5% on treatment, the relative reduction is 50% and the absolute reduction is 5 percentage points. NNT = 1/0.05 = 20: you must treat twenty people for the study period to prevent one event. The same 50% in a condition with a 1% risk gives an ARR of 0.5% and an NNT of 200. That is why relative reduction alone misleads: report both. The mirror image is NNH, the number needed to harm. NNT also depends on follow-up length, so comparing NNTs from studies of different duration is not fair.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خطر 2% وتخفيض 50%: ARR = 1% وNNT = 100. نفس التخفيض عند 20%: NNT = 10.',
    en: '<b>Try this:</b> a 2% risk with a 50% reduction gives ARR 1% and NNT 100; the same reduction at a 20% risk gives NNT 10.'
  },
  schematic: false,
  source: { label: 'Number needed to treat; absolute risk reduction', url: 'https://en.wikipedia.org/wiki/Number_needed_to_treat' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var p0 = 0.10, rrr = 0.5, years = 5;
    var mArr = api.metric({ label: { ar: 'التخفيض المطلق', en: 'absolute reduction' } });
    var mNnt = api.metric({ label: { ar: 'NNT', en: 'NNT' } });
    var mP1 = api.metric({ label: { ar: 'خطر العلاج', en: 'treated risk' } });
    var mPer = api.metric({ label: { ar: 'أحداث متوقّعة / 1000', en: 'events avoided / 1000' } });

    api.ui.slider(api.panel, {
      label: { ar: 'الخطر الأساسي (بدون علاج)', en: 'Baseline risk (no treatment)' }, min: 0.5, max: 50, step: 0.5, value: p0 * 100,
      format: function (v) { return v.toFixed(1) + '%'; }, oninput: function (v) { p0 = v / 100; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'التخفيض النسبي', en: 'Relative reduction' }, min: 5, max: 90, step: 1, value: rrr * 100,
      format: function (v) { return v.toFixed(0) + '%'; }, oninput: function (v) { rrr = v / 100; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'مدة المتابعة (سنوات)', en: 'Follow-up (years)' }, min: 1, max: 10, step: 1, value: years,
      format: function (v) { return String(v); }, oninput: function (v) { years = v; draw(); }
    });

    function draw() {
      var p1 = p0 * (1 - rrr), arr = p0 - p1, nnt = arr > 0 ? 1 / arr : Infinity;
      mArr.set((arr * 100).toFixed(2) + api.t(' نقطة', ' points'));
      mNnt.set(isFinite(nnt) ? nnt.toFixed(1) : '∞');
      mP1.set((p1 * 100).toFixed(2) + '%');
      mPer.set((arr * 1000).toFixed(1));

      // شريطان: 1000 شخص بدون علاج ومع العلاج
      var pg = { ctx: st.ctx };
      var x0 = 60, x1 = st.w - 40, h = 44;
      var y1 = 60, y2 = 150;
      D.note(pg, x0, y1 - 12, api.t('1000 شخص بدون علاج', '1000 people untreated'), { size: 11 });
      D.note(pg, x0, y2 - 12, api.t('1000 شخص مع العلاج', '1000 people treated'), { size: 11 });
      var wEv0 = (x1 - x0) * p0, wEv1 = (x1 - x0) * p1;
      D.box(pg, x0, y1, wEv0, h, { fill: 'rgba(239,100,114,0.75)' });
      D.box(pg, x0 + wEv0, y1, (x1 - x0) - wEv0, h, { fill: 'rgba(147,166,192,0.22)' });
      D.box(pg, x0, y2, Math.max(1, wEv1), h, { fill: 'rgba(239,100,114,0.75)' });
      D.box(pg, x0 + Math.max(1, wEv1), y2, (x1 - x0) - Math.max(1, wEv1), h, { fill: 'rgba(91,217,122,0.22)' });
      D.note(pg, x0 + Math.max(wEv0, 4) + 8, y1 + h / 2 + 4, api.t('أحداث ' + Math.round(p0 * 1000), 'events ' + Math.round(p0 * 1000)), { size: 10 });
      D.note(pg, x0 + Math.max(wEv1, 4) + 8, y2 + h / 2 + 4, api.t('أحداث ' + Math.round(p1 * 1000), 'events ' + Math.round(p1 * 1000)), { size: 10, color: D.C.green });
      // الفرق
      D.box(pg, x0 + Math.min(wEv0, wEv1), y2 + h + 6, Math.max(1, Math.abs(wEv0 - wEv1)), 10, { fill: 'rgba(247,178,63,0.8)' });
      D.note(pg, x0, y2 + h + 34, api.t('الفرق: ' + (arr * 1000).toFixed(1) + ' حدث لكل 1000 ← NNT ' + (isFinite(nnt) ? nnt.toFixed(0) : '∞'),
        'difference: ' + (arr * 1000).toFixed(1) + ' events per 1000 → NNT ' + (isFinite(nnt) ? nnt.toFixed(0) : '∞')), { size: 11, color: D.C.amber });

      // منحنى NNT مع الخطر الأساسي
      var p = D.plot(st.ctx, st.w, st.h * 0.34, { xmin: 0, xmax: 50, ymin: 0, ymax: Math.min(400, 1 / (0.005 * rrr)), pad: { l: 46, r: 20, t: 10, b: 26 } });
      D.bg(p);
      D.gridX(p, [0, 10, 20, 30, 40, 50], function (v) { return v.toFixed(0) + '%'; });
      D.axes(p);
      var xs = [], ys = [], i, v;
      for (i = 0; i <= 100; i++) {
        v = 0.005 + (0.5 - 0.005) * i / 100;
        xs.push(v * 100); ys.push(Math.min(p.ymax, 1 / (v * rrr)));
      }
      D.line(p, xs, ys, { color: D.C.violet, width: 2 });
      st.ctx.beginPath(); st.ctx.arc(p.X(p0 * 100), p.Y(Math.min(p.ymax, nnt)), 4.4, 0, Math.PI * 2); st.ctx.fillStyle = D.C.amber; st.ctx.fill();
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('NNT مع الخطر الأساسي', 'NNT against baseline risk'), { size: 9 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('مدة ' + years + ' سنة', 'over ' + years + ' years'), { size: 9, align: 'right' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> التخفيض النسبي بيعرض الفاعلية، والتخفيض المطلق بيعرض الحجم. NNT بيترجم الاتنين لعدد ناس — وهو الرقم اللي بيتخد قرار عليه.',
      '<b>Takeaway:</b> relative reduction shows efficacy and absolute reduction shows size. NNT turns both into a count of people, and that is the number decisions rest on.'));

    api.onRedraw(draw);
    draw();
  }
});
