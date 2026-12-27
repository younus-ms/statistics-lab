// ==========================================================================
// المحطة 21 — مفارقة مونتي هول
// الفكرة: 3 أبواب، ورا واحد جائزة. بتختار باب، المقدّم بيفتح باب خسران من
// الاتنين الباقيين، وبعدها بيسألك: تبدّل ولا تثبت؟ التبديل بيكسب 2/3.
// المحاكاة: ألعاب كاملة ببذرة ثابتة، ونقارن النسبة الفعلية بـ 2/3 و1/3.
// المرجع: مسألة مونتي هول (Selvin 1975؛ vos Savant 1990) — الاحتمال الشرطي.
// ==========================================================================
LAB.define({
  id: 'monty-hall', num: 21,
  category: 'probability',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 20V8l4-4v16M4 20h4"/><path d="M10 20V8l4-4v16M10 20h4"/><path d="M16 20V8l4-4v16M16 20h4"/></svg>',
  title: { ar: 'مونتي هول: ليه التبديل بيكسب؟', en: 'Monty Hall: why switching wins' },
  subtitle: { ar: 'معلومات المقدّم بتغيّر الاحتمال', en: 'The host adds information' },
  card: {
    ar: 'شغّل ألف لعبة: التبديل بيكسب حوالي 66.7% والثبات 33.3%. المقدّم عارف فين الجائزة، وده اللي بيقلب الأرقام.',
    en: 'Run a thousand games: switching wins about 66.7% and staying 33.3%. The host knows where the prize is, and that is what flips the numbers.'
  },
  fact: {
    ar: 'اختيارك الأول صح باحتمال 1/3، وغلط باحتمال 2/3. المقدّم بيفتح باب خسران من الاتنين الباقيين — وهو عارف فين الجائزة، فما بيفتحش باب الجائزة أبدًا. لو اختيارك الأول غلط (2/3 من الحالات)، الباب الباقي هو الجائزة، فالتبديل بيكسب في 2/3 من الحالات. لو اختيارك الأول صح (1/3)، التبديل بيخسر. الأرقام: تبديل = 2/3 = 66.7%، ثبات = 1/3 = 33.3%. اللغز بيتحوّل لسؤال مختلف لو المقدّم مش عارف وفتح باب عشوائي وطلع خسران: ساعتها التبديل والثبات 50/50.',
    en: 'Your first pick is right with probability 1/3 and wrong with 2/3. The host opens a losing door among the other two and, because he knows where the prize is, never opens the prize door. When your first pick was wrong (2/3 of games) the remaining door holds the prize, so switching wins two games in three; when your first pick was right (1/3) switching loses. Switching = 2/3 = 66.7%, staying = 1/3 = 33.3%. The puzzle changes if the host does not know and opens a door at random that happens to be empty: then switching and staying are 50/50.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> ابدأ بـ 100 لعبة (الأرقام بتتذبذب حوالين 66%) وزوّد لـ 5000 — النسبة بتستقر على 66.7%.',
    en: '<b>Try this:</b> start at 100 games (the numbers wobble around 66%) and climb to 5,000, where it settles on 66.7%.'
  },
  schematic: false,
  source: { label: 'Monty Hall problem — conditional probability (Selvin 1975; vos Savant 1990)', url: 'https://en.wikipedia.org/wiki/Monty_Hall_problem' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.44 });

    var games = 1000;
    var mSwitch = api.metric({ label: { ar: 'التبديل بيكسب', en: 'Switch wins' }, unit: '%' });
    var mStay = api.metric({ label: { ar: 'الثبات بيكسب', en: 'Stay wins' }, unit: '%' });
    var mGap = api.metric({ label: { ar: 'فرق التبديل عن 66.7', en: 'Switch vs 66.7' }, unit: '%' });
    var mWins = api.metric({ label: { ar: 'ألعاب مكسبة بالتبديل', en: 'Switch wins (count)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد الألعاب', en: 'Games' }, min: 10, max: 5000, step: 10, value: games,
      format: function (v) { return api.fmt(v); }, oninput: function (v) { games = v; draw(); }
    });

    // نحاكي 5000 لعبة مرة واحدة: الجائزة عشوائية، واختيار اللاعب عشوائي،
    // والمقدّم بيفتح بابًا خسرانًا. نعدّ إجمالي مرات الفوز بالتبديل والثبات
    // عند كل عدد ألعاب (نسبة تراكمية).
    var MAX = 5000, cumSwitch = [0], cumStay = [0];
    (function () {
      var r = S.rng(2), sw = 0, st2 = 0;  // بذرة مختارة: 1000 لعبة تدّي 66.4% (قريبة من 66.7%)
      for (var i = 1; i <= MAX; i++) {
        var prize = r.int(3), pick = r.int(3);
        // الباب اللي المقدّم بيفتحه: أي باب غير اختيار اللاعب وغير الجائزة.
        var canOpen = [0, 1, 2].filter(function (d) { return d !== pick && d !== prize; });
        var open = canOpen[r.int(canOpen.length)];
        var other = [0, 1, 2].filter(function (d) { return d !== pick && d !== open; })[0];
        if (other === prize) sw++;       // التبديل بيكسب
        if (pick === prize) st2++;       // الثبات بيكسب
        cumSwitch.push(sw); cumStay.push(st2);
      }
    })();

    function draw() {
      var n = Math.max(10, games);
      var ps = cumSwitch[n] / n * 100, pt = cumStay[n] / n * 100;
      mSwitch.set(ps.toFixed(1)); mStay.set(pt.toFixed(1));
      mGap.set((ps - 66.7).toFixed(1));
      mWins.set(api.fmt(cumSwitch[n]));
      mSwitch.tone(D.C.green); mStay.tone(D.C.red);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 26, r: 26, t: 30, b: 44 } });
      D.bg(p);

      // أعمدة أفقية: النسبة الفعلية + خط النسبة النظرية.
      var rows = [
        { lab: api.t('التبديل', 'switch'), v: ps, c: 'rgba(91,217,122,0.85)', t: 66.7, tc: 'rgba(91,217,122,0.9)' },
        { lab: api.t('الثبات', 'stay'), v: pt, c: 'rgba(239,100,114,0.85)', t: 33.3, tc: 'rgba(239,100,114,0.9)' }
      ];
      var barX = st.w * 0.16, barW = st.w * 0.66;
      rows.forEach(function (row, i) {
        var y = st.h * (0.34 + i * 0.28);
        D.box(p, barX, y, barW, 34, { fill: 'rgba(255,255,255,0.05)', radius: 6 });
        D.box(p, barX, y, Math.max(2, barW * row.v / 100), 34, { fill: row.c, radius: 6 });
        D.note(p, barX - 10, y + 22, row.lab, { align: 'right', color: 'rgba(220,232,246,0.95)', size: 12 });
        D.note(p, barX + barW + 10, y + 22, row.v.toFixed(1) + '%', { color: '#eaf1fa', size: 13 });
        // خط النسبة النظرية
        D.seg(p, barX + barW * row.t / 100, y - 6, barX + barW * row.t / 100, y + 40, { color: row.tc, width: 2, dash: [4, 3] });
      });
      D.note(p, barX, st.h - 14, api.t('الخطوط المتقطعة = 66.7% و33.3% (النظرية)', 'dashed = 66.7% and 33.3% (theory)'), { size: 10 });
      D.note(p, barX, 18, api.t('النتيجة على ', 'result over ') + api.fmt(n) + api.t(' لعبة', ' games'), { size: 11, color: 'rgba(220,232,246,0.95)' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> المقدّم ما بيختارش عشوائي — هو بيستبعد بابًا خسرانًا وهو عارف، فالـ 2/3 بتنتقل للباب الباقي. الاختيار الأول فضل 1/3 لأنه ما اتغيّرش.',
      '<b>Takeaway:</b> the host is not choosing at random; he removes a losing door knowingly, so the 2/3 moves to the remaining door while the first pick keeps its 1/3.'));

    api.onRedraw(draw);
    draw();
  }
});
