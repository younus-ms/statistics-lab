// ==========================================================================
// المحطة 20 — مفارقة عيد الميلاد
// الفكرة: احتمال إن شخصين على الأقل في مجموعة n عندهم نفس تاريخ الميلاد.
// العدد اللي بيوصل الاحتمال لـ 50% هو 23 شخص بس، لأن عدد الأزواج (n(n−1)/2)
// بيكبر تربيعيًا وليس خطيًا.
// الأرقام: P(مختلف) = ∏(1 − i/365)، عند n=23 = 0.4927 (يعني 50.7% تشابه)،
// وعند n=70 = 99.92%، وعند n=366 = 100%.
// المرجع: birthday problem (تقريب 1 − e^(−n²/2N)).
// ==========================================================================
LAB.define({
  id: 'birthday', num: 20,
  category: 'probability',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="11" width="16" height="9" rx="1.5"/><path d="M4 15h16M12 11V8M9 8c0-1 1.5-1 1.5 0M15 8c0-1-1.5-1-1.5 0"/></svg>',
  title: { ar: 'مفارقة عيد الميلاد: 23 شخص كفاية', en: 'The birthday paradox: 23 people is enough' },
  subtitle: { ar: 'التوافيق ومضاعفة الاحتمالات', en: 'Pairs and multiplying chances' },
  card: {
    ar: 'لو حسبت عدد الأزواج مش عدد الناس، الرقم بيبان منطقي: 23 شخص بيعملوا 253 زوج، وكل زوج فرصة 1/365.',
    en: 'Count pairs, not people, and the number makes sense: 23 people form 253 pairs, each with a 1-in-365 chance.'
  },
  fact: {
    ar: 'احتمال إن كل التواريخ مختلفة = 365/365 × 364/365 × … × (365−n+1)/365، وبالتالي احتمال تشابه واحد على الأقل = 1 − الناتج. عند n = 23 الاحتمال 50.7%، وعند 30 بيبقى 70.6%، وعند 41 بيبقى 90.3%، وعند 70 بيبقى 99.92%. السبب إن عدد الأزواج n(n−1)/2 بيكبر تربيعيًا: 23 شخص = 253 زوج. التقريب المفيد: P ≈ 1 − e^(−n²/730)، فالحل لـ 50% هو n ≈ 1.18√365 = 22.5.',
    en: 'The chance all birthdays differ is 365/365 × 364/365 × … × (365−n+1)/365, so the chance of at least one shared birthday is one minus that. At n = 23 it is 50.7%, at 30 it is 70.6%, at 41 it is 90.3%, at 70 it is 99.92%. The reason is that the number of pairs n(n−1)/2 grows quadratically: 23 people make 253 pairs. A useful approximation is P ≈ 1 − e^(−n²/730), which puts the 50% point at n ≈ 1.18√365 = 22.5.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> حرّك n من 1 لـ 60: أول ما n توصل 23 هتلاقي الرقم عدّى 50%، وعند 41 عدّى 90%.',
    en: '<b>Try this:</b> sweep n from 1 to 60: at 23 the number passes 50%, and at 41 it passes 90%.'
  },
  schematic: false,
  source: { label: 'Birthday problem — exact product and the 1 − e^(−n²/2N) approximation', url: 'https://en.wikipedia.org/wiki/Birthday_problem' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 23, DAYS = 365;

    // احتمال عدم وجود أي تشابه: حاصل ضرب متتابع، محسوب مرة واحدة لكل n من 1 لـ 80.
    var noShare = [1], share = [0];
    for (var i = 1; i <= 80; i++) {
      noShare.push(noShare[i - 1] * (DAYS - (i - 1)) / DAYS);
      share.push(1 - noShare[i]);
    }

    var mShare = api.metric({ label: { ar: 'احتمال تشابه', en: 'Chance of a match' }, unit: '%' });
    var mNo = api.metric({ label: { ar: 'احتمال عدم تشابه', en: 'Chance of no match' }, unit: '%' });
    var mPairs = api.metric({ label: { ar: 'عدد الأزواج', en: 'Pairs' } });
    var mHalf = api.metric({ label: { ar: 'أصغر n لـ 50%', en: 'Smallest n for 50%' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد الأشخاص n', en: 'People n' }, min: 1, max: 80, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      mShare.set((share[n] * 100).toFixed(1));
      mNo.set((noShare[n] * 100).toFixed(1));
      mPairs.set(api.fmt(n * (n - 1) / 2));
      mShare.tone(share[n] > 0.5 ? D.C.amber : D.C.teal);

      var half = 1; while (half < 80 && share[half] < 0.5) half++;
      mHalf.set(String(half));

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 1, xmax: 80, ymin: 0, ymax: 1, pad: { l: 42, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, [0, 0.25, 0.5, 0.75, 1], function (v) { return Math.round(v * 100) + '%'; });
      D.axes(p);
      var xs = [], ys = [];
      for (var k = 1; k <= 80; k++) { xs.push(k); ys.push(share[k]); }
      D.line(p, xs, ys, { color: D.C.teal, width: 2.4 });
      D.hline(p, 0.5, { color: 'rgba(247,178,63,0.85)', label: '50%' });
      D.vline(p, n, { color: D.C.amber, label: 'n = ' + n });
      D.note(p, p.X(half), p.y1 + 12, api.t('50% عند n = 23', '50% at n = 23'), { align: 'center', color: 'rgba(234,241,250,0.9)', size: 10 });
      D.gridX(p, [1, 10, 20, 23, 30, 40, 50, 60, 70, 80], function (v) { return String(v); });
      D.note(p, p.x1, p.y0 + 16, api.t('عدد الأشخاص', 'people'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الاحتمال بيكبر بعدد الأزواج لا بعدد الناس، فـ 23 شخص كفاية لنسبة 50% — وده درس في إن الحدس بيحسب الأفراد والاحتمال بيحسب العلاقات.',
      '<b>Takeaway:</b> the chance grows with the number of pairs, not people, so 23 is enough for 50% — intuition counts individuals, probability counts relationships.'));

    api.onRedraw(draw);
    draw();
  }
});
