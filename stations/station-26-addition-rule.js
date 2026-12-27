// ==========================================================================
// المحطة 26 — قاعدة الجمع: متنافيان ولا مستقلان؟
// الفكرة: P(A∪B) = P(A) + P(B) − P(A∩B). لو A وB متنافيان فالتقاطع صفر
// والجمع بيبقى جمعًا مباشرًا. لو مستقلين فالتقاطع P(A)·P(B).
// الأرقام: P(A)=P(B)=0.5: متنافيان ← P(A∪B)=1.00، مستقلان ← 0.75.
// المرجع: بديهيات الاحتمال وقاعدة الجمع.
// ==========================================================================
LAB.define({
  id: 'addition-rule', num: 26,
  category: 'probability',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/></svg>',
  title: { ar: 'قاعدة الجمع: متنافيان ولا مستقلان؟', en: 'The addition rule: exclusive or independent?' },
  subtitle: { ar: 'الاتحاد والتقاطع', en: 'Union and intersection' },
  card: {
    ar: 'بدّل العلاقة بين A وB: متنافيان بيدي اتحادًا أكبر، ومستقلان بيطرح التقاطع. الرقم بيفرق كتير.',
    en: 'Switch the relation between A and B: mutually exclusive gives the largest union, independence subtracts the overlap. The number moves a lot.'
  },
  fact: {
    ar: 'P(A∪B) = P(A) + P(B) − P(A∩B). الطرح ضروري لأن العناصر المشتركة اتعدّت مرتين. لو A وB متنافيان (مستحيل يحصلوا مع بعض) فالتقاطع صفر وP(A∪B) = P(A)+P(B) — بس لازم مجموعهما ≤ 1. لو مستقلين فالتقاطع P(A)·P(B). الخطأ الشائع: ناس بتفترض إن «متنافيان» و«مستقلان» حاجة واحدة، وهما عكس بعض: لو متنافيان ومش مستحيلين، حدوث واحد بيمنع التاني تمامًا، فمش مستقلين أبدًا. مثال: احتمال صورة أو كتابة في رمية واحدة = 1 (متنافيان)، لكن احتمال صورة في رمية وكتابة في التانية = 0.5 (مستقلان).',
    en: 'P(A∪B) = P(A) + P(B) − P(A∩B). The subtraction is needed because shared outcomes get counted twice. If A and B are mutually exclusive the intersection is zero and P(A∪B) = P(A)+P(B), provided the sum stays at or below 1. If they are independent the intersection is P(A)·P(B). The common error is treating exclusive and independent as the same thing when they are opposites: two exclusive events that are both possible cannot be independent, because one rules the other out. Heads or tails on one flip has probability 1 (exclusive); heads on the first flip and tails on the second is 0.5 (independent).'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي P(A) = P(B) = 0.5 وبدّل بين «متنافيان» و«مستقلان»: الاتحاد بينزل من 1.00 لـ 0.75.',
    en: '<b>Try this:</b> set both probabilities to 0.5 and switch between exclusive and independent: the union drops from 1.00 to 0.75.'
  },
  schematic: false,
  source: { label: 'Addition rule of probability; mutually exclusive vs independent', url: 'https://en.wikipedia.org/wiki/Probability_axioms' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.4 });

    var pA = 0.5, pB = 0.5, mode = 'exclusive';
    var mUnion = api.metric({ label: { ar: 'P(A∪B)', en: 'P(A∪B)' } });
    var mInt = api.metric({ label: { ar: 'P(A∩B)', en: 'P(A∩B)' } });
    var mSum = api.metric({ label: { ar: 'P(A)+P(B)', en: 'P(A)+P(B)' } });
    var mVerdict = api.metric({ label: { ar: 'الحالة', en: 'Case' } });

    api.ui.slider(api.panel, {
      label: { ar: 'P(A)', en: 'P(A)' }, min: 0.05, max: 0.95, step: 0.05, value: pA,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { pA = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'P(B)', en: 'P(B)' }, min: 0.05, max: 0.95, step: 0.05, value: pB,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { pB = v; draw(); }
    });
    api.ui.segmented(api.panel, {
      label: { ar: 'العلاقة بين A وB', en: 'Relation between A and B' },
      options: [
        { value: 'exclusive', label: { ar: 'متنافيان', en: 'Mutually exclusive' } },
        { value: 'independent', label: { ar: 'مستقلان', en: 'Independent' } }
      ],
      value: 'exclusive', onchange: function (v) { mode = v; draw(); }
    });

    function draw() {
      var pInt = mode === 'exclusive' ? 0 : pA * pB;
      var union = pA + pB - pInt;
      mUnion.set(union.toFixed(3)); mInt.set(pInt.toFixed(3));
      mSum.set((pA + pB).toFixed(2));
      mVerdict.set(mode === 'exclusive' ? api.t('متنافيان', 'exclusive') : api.t('مستقلان', 'independent'));
      mUnion.tone(union > 1 ? D.C.red : D.C.teal);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, pad: { l: 30, r: 30, t: 26, b: 46 } });
      D.bg(p);
      // شريط واحد مقسّم: A فقط / التقاطع / B فقط / لا ده ولا ده
      var y = st.h * 0.42, h = 46, x0 = st.w * 0.12, wAll = st.w * 0.7;
      var wA = wAll * pA, wInt = wAll * pInt, wB = wAll * pB;
      D.box(p, x0, y, wA - wInt, h, { fill: 'rgba(55,214,194,0.85)' });
      D.box(p, x0 + wA - wInt, y, wInt, h, { fill: 'rgba(154,140,248,0.95)' });
      D.box(p, x0 + wA, y, wB - wInt, h, { fill: 'rgba(247,178,63,0.85)' });
      D.box(p, x0, y + h, wAll, 12, { fill: 'rgba(147,166,192,0.35)' });
      D.note(p, x0, y - 10, api.t('A فقط', 'A only') + ' ' + (pA - pInt).toFixed(2), { size: 10, color: 'rgba(220,232,246,0.95)' });
      D.note(p, x0 + wA + 4, y - 10, api.t('B فقط', 'B only') + ' ' + (pB - pInt).toFixed(2), { size: 10, color: 'rgba(220,232,246,0.95)' });
      if (pInt > 0.02) D.note(p, x0 + wA - wInt + 4, y + h + 26, api.t('التقاطع', 'overlap') + ' ' + pInt.toFixed(3), { size: 10, color: 'rgba(190,175,250,0.95)' });
      D.note(p, x0, y + h + 30, api.t('P(A∪B) = ', 'P(A∪B) = ') + union.toFixed(3), { size: 12, color: D.C.teal });
      D.note(p, x0, st.h - 12, mode === 'exclusive'
        ? api.t('متنافيان: التقاطع صفر، والاتحاد مجموع بسيط', 'exclusive: no overlap, the union is a plain sum')
        : api.t('مستقلان: الاتحاد بيطرح P(A)·P(B)', 'independent: the union subtracts P(A)·P(B)'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> قاعدة الجمع دايمًا بتطرح التقاطع. «متنافيان» معناه التقاطع صفر، و«مستقلان» معناه التقاطع حاصل الضرب — والاتنين مش نفس الحالة.',
      '<b>Takeaway:</b> the addition rule always subtracts the overlap. Exclusive means the overlap is zero; independent means it is the product. They are not the same case.'));

    api.onRedraw(draw);
    draw();
  }
});
