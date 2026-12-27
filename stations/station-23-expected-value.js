// ==========================================================================
// المحطة 23 — القيمة المتوقعة
// الفكرة: القيمة المتوقعة = مجموع (كل مكسب × احتماله). بطاقة يانصيب سعرها
// أعلى من قيمتها المتوقعة دايمًا، والفرق هو «حافة البيت».
// الأرقام: EV = Σ (prize × p) − ticket price؛ والحافة = 1 − EV/السعر.
// المرجع: تعريف القيمة المتوقعة، وحساب حافة اللوتو من قواعد اللعبة.
// ==========================================================================
LAB.define({
  id: 'expected-value', num: 23,
  category: 'probability',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16v10H4z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/></svg>',
  title: { ar: 'القيمة المتوقعة: البطاقة بتساوي كام فعلاً؟', en: 'Expected value: what is the ticket really worth?' },
  subtitle: { ar: 'الرهان وحافة البيت', en: 'Bets and the house edge' },
  card: {
    ar: 'حرّك سعر البطاقة والجائزة والاحتمال: القيمة المتوقعة بتفضل أقل من السعر، والفرق هو ربح اللعبة.',
    en: 'Move the ticket price, the prize and the odds: expected value stays below the price, and the gap is the operator’s margin.'
  },
  fact: {
    ar: 'القيمة المتوقعة = Σ(قيمة النتيجة × احتمالها). لو بطاقة بـ 20 جنيه وفرصتها 1 في 14 مليون والجائزة 50 مليون، فالقيمة المتوقعة للجائزة = 50,000,000 ÷ 14,000,000 = 3.57 جنيه، فالبطاقة بتخسر 16.43 جنيه في المتوسط — حافة 82%. القيمة المتوقعة ما بتقولش إنك هتكسب أو تخسر في مرة واحدة، بتقول المتوسط لو كررت المحاولة ملايين المرات (قانون الأعداد الكبيرة). وفي الألعاب اللي فيها جوائز صغيرة كتير، لازم تجمع كل الجوائز × احتمالاتها، مش الجائزة الكبيرة بس.',
    en: 'Expected value is Σ(outcome × its probability). A 20-pound ticket with a 1-in-14-million chance at 50 million has an expected prize of 50,000,000 ÷ 14,000,000 = 3.57, so the ticket loses 16.43 on average — an 82% house edge. Expected value does not say what happens on one play; it is the long-run average over millions of repeats (the law of large numbers). In games with many small prizes you must add every prize times its probability, not just the jackpot.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> كبّر الجائزة لحد ما القيمة المتوقعة تساوي السعر — ده «سعر التعادل»، وأي جائزة أقل منه معناها خسارة مضمونة في المتوسط.',
    en: '<b>Try this:</b> raise the prize until expected value meets the price; that is break-even, and anything below it is a guaranteed loss on average.'
  },
  schematic: false,
  source: { label: 'Expected value; lottery expected return', url: 'https://en.wikipedia.org/wiki/Expected_value' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.42 });

    var price = 20, jackpot = 50e6, odds = 14e6, smallPrize = 200, smallOdds = 2000;
    var mEV = api.metric({ label: { ar: 'القيمة المتوقعة', en: 'Expected value' }, unit: { ar: 'جنيه', en: 'EGP' } });
    var mNet = api.metric({ label: { ar: 'صافي لكل بطاقة', en: 'Net per ticket' }, unit: { ar: 'جنيه', en: 'EGP' } });
    var mEdge = api.metric({ label: { ar: 'حافة اللعبة', en: 'House edge' }, unit: '%' });
    var mBreak = api.metric({ label: { ar: 'جائزة التعادل', en: 'Break-even jackpot' } });

    api.ui.slider(api.panel, {
      label: { ar: 'سعر البطاقة', en: 'Ticket price' }, min: 5, max: 100, step: 5, value: price,
      format: function (v) { return v + ' ' + api.t('جنيه', 'EGP'); }, oninput: function (v) { price = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الجائزة الكبرى (مليون)', en: 'Jackpot (millions)' }, min: 1, max: 200, step: 1, value: jackpot / 1e6,
      format: function (v) { return v + 'M'; }, oninput: function (v) { jackpot = v * 1e6; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الفرصة (1 في كام مليون)', en: 'Odds (1 in millions)' }, min: 1, max: 40, step: 0.5, value: odds / 1e6,
      format: function (v) { return '1 : ' + v + 'M'; }, oninput: function (v) { odds = v * 1e6; draw(); }
    });

    function draw() {
      var evJack = jackpot / odds;
      var evSmall = smallPrize / smallOdds;
      var ev = evJack + evSmall;
      var net = ev - price;
      mEV.set(ev.toFixed(2));
      mNet.set(net.toFixed(2));
      mEdge.set(((-net / price) * 100).toFixed(1));
      mBreak.set(((price - evSmall) * odds / 1e6).toFixed(1) + 'M');
      mNet.tone(net >= 0 ? D.C.green : D.C.red);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 30, r: 30, t: 34, b: 44 } });
      D.bg(p);
      // شريط مقارنة: السعر مقابل القيمة المتوقعة
      var maxV = Math.max(price, ev) * 1.1;
      var barX = st.w * 0.2, barW = st.w * 0.56;
      var rows = [
        { lab: api.t('السعر المدفوع', 'price paid'), v: price, val: price.toFixed(2), c: 'rgba(147,166,192,0.75)' },
        { lab: api.t('قيمة الجائزة الكبرى', 'jackpot value'), v: evJack, val: evJack.toFixed(2), c: 'rgba(247,178,63,0.85)' },
        { lab: api.t('قيمة الجوائز الصغيرة', 'small prizes'), v: evSmall, val: evSmall.toFixed(3), c: 'rgba(154,140,248,0.8)' },
        { lab: api.t('القيمة المتوقعة', 'expected value'), v: ev, val: ev.toFixed(2), c: 'rgba(55,214,194,0.9)' }
      ];
      rows.forEach(function (row, i) {
        var y = st.h * (0.18 + i * 0.17);
        D.box(p, barX, y, barW, 22, { fill: 'rgba(255,255,255,0.05)', radius: 5 });
        D.box(p, barX, y, Math.max(1, barW * row.v / maxV), 22, { fill: row.c, radius: 5 });
        D.note(p, barX - 10, y + 16, row.lab, { align: 'right', size: 11, color: 'rgba(220,232,246,0.95)' });
        D.note(p, barX + barW + 8, y + 16, row.val, { size: 11 });
      });
      D.note(p, barX, st.h - 14, api.t('القيمة المتوقعة أقل من السعر دايمًا في ألعاب اليانصيب', 'expected value sits below the price in any lottery'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> القيمة المتوقعة هي ترجمة الاحتمالات لفلوس. لو الرقم أقل من السعر، اللعبة مربحة لصاحبها — مهما كانت قصص الفائزين.',
      '<b>Takeaway:</b> expected value turns probabilities into money. When it sits below the price, the game profits its owner, whatever the winner stories say.'));

    api.onRedraw(draw);
    draw();
  }
});
