// ==========================================================================
// المحطة 24 — وهم المقامر
// الفكرة: بعد 5 صور ورا بعض، احتمال الصورة الجاية لسه 50%. العملة ما عندهاش
// ذاكرة. المحاكاة بتعدّ فعليًا: بعد كل سلسلة من k صورة، إيه نسبة الصورة بعدها؟
// الأرقام: 200,000 رمية؛ النظرية 50% لكل k؛ واحتمال 10 صور ورا بعض = 1/1024.
// المرجع: استقلال الرميات؛ وهم المقامر (gambler's fallacy).
// ==========================================================================
LAB.define({
  id: 'gamblers-fallacy', num: 24,
  category: 'probability',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M9 9h.01M15 9h.01M12 12v3"/></svg>',
  title: { ar: 'وهم المقامر: العملة ما عندهاش ذاكرة', en: 'The gambler’s fallacy: a coin has no memory' },
  subtitle: { ar: 'استقلال الرميات والسلاسل', en: 'Independence and streaks' },
  card: {
    ar: 'اختار طول سلسلة، وشوف نسبة الصورة بعدها في 200 ألف رمية: هتفضل 50% مهما كانت السلسلة طويلة.',
    en: 'Pick a streak length and see the share of heads after it across 200,000 flips: it stays at 50% however long the streak.'
  },
  fact: {
    ar: 'لو الرميات مستقلة، فمعرفة إن آخر 5 رميات صور ما بتغيّرش احتمال الرمية الجاية: لسه 50%. اللي بيتغيّر هو احتمال السلسلة كلها قبل ما تبدأ: 5 صور ورا بعض = 1/32، و10 = 1/1024. الخلط بين «احتمال السلسلة» و«احتمال الرمية الجاية بعد السلسلة» هو وهم المقامر. المحاكاة بتوضّح كمان إن السلاسل الطويلة بتحصل أكتر ما الناس بتتوقع: في 200 رمية، أطول سلسلة متوقعة حوالي 7 أو 8.',
    en: 'If the flips are independent, knowing the last five were heads does not change the next one: it is still 50%. What changes is the chance of the whole streak before it starts: five heads in a row is 1/32 and ten is 1/1024. Confusing "the chance of the streak" with "the chance of the next flip after the streak" is the gambler’s fallacy. The simulation also shows that long runs happen more often than people expect: across 200 flips the longest run is typically 7 or 8.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> غيّر طول السلسلة من 1 لـ 8 — العمود الأخضر بيفضل عند 50% دايمًا، وعدد الحالات (n) بيقل بسرعة.',
    en: '<b>Try this:</b> move the streak length from 1 to 8: the green bar stays at 50% while the number of cases collapses.'
  },
  schematic: false,
  source: { label: 'Gambler’s fallacy; independence of coin flips', url: 'https://en.wikipedia.org/wiki/Gambler%27s_fallacy' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var k = 4, FLIPS = 200000;
    var mAfter = api.metric({ label: { ar: 'نسبة الصورة بعد السلسلة', en: 'Heads after the streak' }, unit: '%' });
    var mCases = api.metric({ label: { ar: 'عدد الحالات', en: 'Cases' } });
    var mStreak = api.metric({ label: { ar: 'احتمال السلسلة قبل البدء', en: 'Streak chance upfront' } });
    var mLongest = api.metric({ label: { ar: 'أطول سلسلة في 200 رمية', en: 'Longest run in 200' } });

    api.ui.slider(api.panel, {
      label: { ar: 'طول السلسلة k', en: 'Streak length k' }, min: 1, max: 8, step: 1, value: k,
      format: function (v) { return String(v); }, oninput: function (v) { k = v; draw(); }
    });

    // 200,000 رمية ببذرة ثابتة. نعدّ بعد كل سلسلة صور طولها k:
    // كام مرة الرمية اللي بعدها كانت صورة؟
    var seq = [], r = S.rng(11111);
    for (var i = 0; i < FLIPS; i++) seq.push(r() < 0.5 ? 1 : 0);
    var counts = {}, longest = 0, run = 0;
    for (var j = 0; j < FLIPS; j++) {
      run = seq[j] === 1 ? run + 1 : 0;
      if (run > longest) longest = run;
    }
    for (var kk = 1; kk <= 8; kk++) {
      var cases = 0, heads = 0, rn = 0;
      for (var m = 0; m < FLIPS; m++) {
        rn = seq[m] === 1 ? rn + 1 : 0;
        if (rn >= kk && m + 1 < FLIPS) { cases++; if (seq[m + 1] === 1) heads++; }
      }
      counts[kk] = { cases: cases, p: cases ? heads / cases : 0 };
    }

    function draw() {
      var c = counts[k];
      mAfter.set((c.p * 100).toFixed(1));
      mCases.set(api.fmt(c.cases));
      mStreak.set('1 / ' + api.fmt(Math.pow(2, k)));
      mLongest.set(String(longest));
      mAfter.tone(Math.abs(c.p - 0.5) < 0.02 ? D.C.green : D.C.amber);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 28, r: 28, t: 30, b: 44 } });
      D.bg(p);
      var barX = st.w * 0.18, barW = st.w * 0.6, y = st.h * 0.42;
      D.box(p, barX, y, barW, 40, { fill: 'rgba(255,255,255,0.05)', radius: 6 });
      D.box(p, barX, y, barW * c.p, 40, { fill: 'rgba(91,217,122,0.85)', radius: 6 });
      D.seg(p, barX + barW * 0.5, y - 8, barX + barW * 0.5, y + 48, { color: D.C.amber, width: 2, dash: [4, 3] });
      D.note(p, barX + barW * 0.5 + 6, y - 12, api.t('النظرية 50%', 'theory 50%'), { size: 11, color: D.C.amber });
      D.note(p, barX - 10, y + 26, api.t('بعد', 'after') + ' ' + k + api.t(' صورة', ' heads'), { align: 'right', size: 11, color: 'rgba(220,232,246,0.95)' });
      D.note(p, barX + barW + 10, y + 26, (c.p * 100).toFixed(1) + '%', { size: 13 });
      D.note(p, barX, 18, api.t('200,000 رمية عملة · عدد الحالات: ', '200,000 coin flips · cases: ') + api.fmt(c.cases), { size: 11, color: 'rgba(220,232,246,0.95)' });
      D.note(p, barX, st.h - 14, api.t('الرمية الجاية مستقلة: ما بيهمّهاش اللي فات', 'the next flip is independent: the past does not matter'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> السلسلة الطويلة نادرة قبل ما تبدأ، لكن بعد ما حصلت، الرمية الجاية لسه 50/50. «مستحق» مفيش في الاحتمال.',
      '<b>Takeaway:</b> a long streak is rare before it starts, but once it has happened the next flip is still 50/50. Nothing is "due" in probability.'));

    api.onRedraw(draw);
    draw();
  }
});
