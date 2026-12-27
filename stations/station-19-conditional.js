// ==========================================================================
// المحطة 19 — الاحتمال الشرطي والاستقلال
// الفكرة: P(A|B) مش P(B|A)، والاستقلال معناه إن P(A|B) = P(A). المحطة بتبني
// 1000 شخص افتراضي في شبكة، بتلوّنهم حسب A وB، وبتقرأ الأرقام من الشبكة نفسها.
// الأرقام: P(A∩B) = P(A)·P(B|A)، وP(A|B) = P(A∩B)/P(B).
// المرجع: بديهيات كولموجوروف والاحتمال الشرطي (أي كتاب إحصاء تمهيدي).
// ==========================================================================
LAB.define({
  id: 'conditional', num: 19,
  category: 'probability',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/></svg>',
  title: { ar: 'الاحتمال الشرطي: P(A|B) مش P(B|A)', en: 'Conditional probability: P(A|B) is not P(B|A)' },
  subtitle: { ar: 'الاستقلال وجداول 2×2', en: 'Independence and 2×2 tables' },
  card: {
    ar: 'حرّك P(A) وP(B|A) وشوف الألف شخص بيتلوّنوا. لو الاحتمال الشرطي اتساوى مع P(A) يبقى A وB مستقلين.',
    en: 'Move P(A) and P(B|A) and watch a thousand people recolour. When the conditional equals P(A), A and B are independent.'
  },
  fact: {
    ar: 'الاحتمال الشرطي P(A|B) = P(A∩B)/P(B)، وقاعدة الضرب P(A∩B) = P(A)·P(B|A). الاستقلال معناه إن معرفة B ما بتغيّرش احتمال A: P(A|B) = P(A)، ووقتها P(A∩B) = P(A)·P(B). الخلط الشائع هو اعتبار P(A|B) وP(B|A) نفس الشيء: احتمال إن عندك أعراض لو عندك المرض ≠ احتمال إن عندك المرض لو عندك أعراض (التاني بيتأثر بانتشار المرض، وده أساس مفارقة المعدل الأساسي). كمان «متنافيان» و«مستقلان» عكس بعض: لو A وB متنافيان ومش مستحيلين، فحدوث واحد بيمنع التاني تمامًا.',
    en: 'Conditional probability is P(A|B) = P(A∩B)/P(B), with the multiplication rule P(A∩B) = P(A)·P(B|A). Independence means knowing B does not change the chance of A: P(A|B) = P(A), so P(A∩B) = P(A)·P(B). The classic error is treating P(A|B) and P(B|A) as the same thing: the chance of symptoms given the disease is not the chance of the disease given the symptoms, which depends on how common the disease is (the base-rate trap). And mutually exclusive is the opposite of independent: if A and B cannot both happen and neither is impossible, one rules the other out.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي P(A) = 0.3 وP(B|A) = 0.3 — هتلاقي P(A|B) = 0.3 برضه، وده معنى الاستقلال. غيّر P(B|A) لـ 0.8 وشوف الرقمين بيفترقوا.',
    en: '<b>Try this:</b> set P(A) = 0.3 and P(B|A) = 0.3 and P(A|B) lands on 0.3 too — that is independence. Change P(B|A) to 0.8 and the two numbers separate.'
  },
  schematic: false,
  source: { label: 'Conditional probability and independence — Kolmogorov axioms', url: 'https://en.wikipedia.org/wiki/Conditional_probability' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.42 });

    var pA = 0.3, pBA = 0.6, pBnA = 0.2;
    var mPA = api.metric({ label: { ar: 'P(A)', en: 'P(A)' } });
    var mPB = api.metric({ label: { ar: 'P(B)', en: 'P(B)' } });
    var mAB = api.metric({ label: { ar: 'P(A∩B)', en: 'P(A∩B)' } });
    var mGiven = api.metric({ label: { ar: 'P(A|B)', en: 'P(A|B)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'P(A)', en: 'P(A)' }, min: 0.02, max: 0.98, step: 0.01, value: pA,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { pA = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'P(B|A)', en: 'P(B|A)' }, min: 0, max: 1, step: 0.01, value: pBA,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { pBA = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'P(B|ليس A)', en: 'P(B|not A)' }, min: 0, max: 1, step: 0.01, value: pBnA,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { pBnA = v; draw(); }
    });

    function draw() {
      var pAB = pA * pBA;
      var pB = pAB + (1 - pA) * pBnA;
      var pAgivenB = pB > 0 ? pAB / pB : 0;
      mPA.set(pA.toFixed(2)); mPB.set(pB.toFixed(3));
      mAB.set(pAB.toFixed(3)); mGiven.set(pAgivenB.toFixed(3));

      // مخطط فسيفسائي (mosaic): المستطيل كله = 100% من الناس.
      // العمود الشمال عرضه P(A)، وجوّه ارتفاعه P(B|A) هو التقاطع؛ والعمود اليمين
      // عرضه 1−P(A) وارتفاعه P(B|ليس A). مساحة كل مستطيل = احتمال مشترك،
      // فالفرق بين العمودين هو نفسه الفرق بين الاحتمالين الشرطيين.
      var W = st.w, H = st.h;
      var ox = 56, oy = 22, ww = W - ox - 20, hh = H - oy - 62;
      D.bg({ ctx: st.ctx, w: W, h: H });
      function rect(x, y, w, h, fill, label, val) {
        D.box({ ctx: st.ctx }, ox + x * ww, oy + y * hh, w * ww, h * hh, { fill: fill });
        if (w * ww > 60 && h * hh > 24) {
          D.note({ ctx: st.ctx }, ox + x * ww + 6, oy + y * hh + 16, label, { size: 10, color: '#0b1220' });
          D.note({ ctx: st.ctx }, ox + x * ww + 6, oy + y * hh + 30, val, { size: 10, color: '#0b1220' });
        }
      }
      // العمود الأيسر: A. الجزء السفلي منه هو A∩B.
      rect(0, 0, pA, 1 - pBA, 'rgba(55,214,194,0.9)', api.t('A فقط', 'A only'), ((pA - pAB) * 100).toFixed(1) + '%');
      rect(0, 1 - pBA, pA, pBA, 'rgba(154,140,248,0.95)', api.t('A وB', 'A and B'), (pAB * 100).toFixed(1) + '%');
      // العمود الأيمن: ليس A.
      rect(pA, 0, 1 - pA, 1 - pBnA, 'rgba(120,140,165,0.35)', api.t('لا ده ولا ده', 'neither'), (((1 - pA) * (1 - pBnA)) * 100).toFixed(1) + '%');
      rect(pA, 1 - pBnA, 1 - pA, pBnA, 'rgba(247,178,63,0.9)', api.t('B فقط', 'B only'), (((1 - pA) * pBnA) * 100).toFixed(1) + '%');

      // حدود وإرشادات: خط أفقي عند P(B) الكلي لو الأعمدة متساوية الارتفاع = استقلال.
      D.seg({ ctx: st.ctx }, ox, oy, ox, oy + hh, { color: 'rgba(147,166,192,0.5)' });
      D.seg({ ctx: st.ctx }, ox, oy + hh, ox + ww, oy + hh, { color: 'rgba(147,166,192,0.5)' });
      D.note({ ctx: st.ctx }, ox, oy + hh + 16, api.t('عرض العمود = P(A) · ارتفاع الجزء = الاحتمال الشرطي · المساحة = الاحتمال المشترك', 'column width = P(A) · slice height = the conditional · area = the joint probability'), { size: 10 });
      D.note({ ctx: st.ctx }, ox, oy - 8, api.t('مستقلان؟ ', 'independent? ') + (Math.abs(pBA - pBnA) < 0.005 ? api.t('نعم — العمودان بنفس النسبة', 'yes — both columns split alike') : api.t('لأ — B بيتأثر بـ A', 'no — B depends on A')), { size: 10, color: Math.abs(pBA - pBnA) < 0.005 ? D.C.green : D.C.amber });

    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الاتجاه بيفرق: P(A|B) وP(B|A) رقمين مختلفين، واللي بيجمعهما هو قاعدة الضرب. الاستقلال شرط رقمي، مش إحساس.',
      '<b>Takeaway:</b> direction matters: P(A|B) and P(B|A) are different numbers, joined only by the multiplication rule. Independence is a numeric condition, not a feeling.'));

    api.onRedraw(draw);
    draw();
  }
});
