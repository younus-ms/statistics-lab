// ==========================================================================
// المحطة 38 — عرض الفاصل ومستوى الثقة
// الفكرة: نفس البيانات، ثلاث مستويات ثقة، ثلاث عروض مختلفة. الثقة العالية
// بتشتري أمانًا بعرض أكبر — و«95%» مش دايمًا الاختيار الصح.
// الأرقام: σ=10 وn=25: 80% ← ±2.56، 95% ← ±3.92، 99% ← ±5.15.
// المرجع: مضاعفات z لمستويات الثقة الشائعة.
// ==========================================================================
LAB.define({
  id: 'ci-level', num: 38,
  category: 'estimation',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 3v18"/><path d="M7 7h10M6 12h12M8 17h8"/></svg>',
  title: { ar: 'الثقة بثمن: عرض الفاصل مقابل المستوى', en: 'Confidence costs width' },
  subtitle: { ar: 'اختيار مستوى الثقة', en: 'Choosing the level' },
  card: {
    ar: 'بدّل المستوى: العرض بيتغيّر، والمركز ثابت. الثقة العالية مش «أأمن» دايمًا لو العرض بقى بلا معنى.',
    en: 'Switch levels: the width moves, the centre does not. Higher confidence is not automatically safer when the width becomes meaningless.'
  },
  fact: {
    ar: 'عرض الفاصل = 2z·σ/√n، وz بيتحدد من مستوى الثقة: 1.282 عند 80%، 1.645 عند 90%، 1.96 عند 95%، 2.576 عند 99%، 3.291 عند 99.9%. الفرق بين 95% و99% هو 31% عرضًا إضافيًا، وبين 95% و99.9% حوالي 68%. القرار العملي: مستوى الثقة بيتحدد من كلفة الغلط — قرار طبي أو مالي حساس بيطلب 99%، واستكشاف أولي بيكفيه 90%. الأهم إنك تقول المستوى مع الفاصل، لأن «الفاصل» من غير مستوى ثقة رقم ناقص المعنى.',
    en: 'The width is 2z·σ/√n with z fixed by the level: 1.282 at 80%, 1.645 at 90%, 1.96 at 95%, 2.576 at 99% and 3.291 at 99.9%. Going from 95% to 99% costs 31% more width and 95% to 99.9% about 68%. The practical rule: pick the level from the cost of being wrong, with 99% for a sensitive medical or financial decision and 90% for early exploration. Above all, quote the level with the interval, since an interval without its level is a number with half a meaning.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> عند n = 4 الفاصل 95% بيغطي ±9.8 وحدة — أوسع من الفرق اللي بتحاول تقيسه. ده معناه «العيّنة صغيرة جدًا».',
    en: '<b>Try this:</b> at n = 4 the 95% interval spans ±9.8 units, wider than the difference you are trying to detect — the honest reading is "the sample is too small".'
  },
  schematic: false,
  source: { label: 'Critical z values for common confidence levels', url: 'https://en.wikipedia.org/wiki/1.96' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.46 });

    var n = 25, sigma = 10, xbar = 100, level = 0.95;
    var mZ = api.metric({ label: { ar: 'z للمستوى', en: 'z for the level' } });
    var mMargin = api.metric({ label: { ar: 'الهامش', en: 'Margin' } });
    var mWidth = api.metric({ label: { ar: 'العرض', en: 'Width' } });
    var mVerdict = api.metric({ label: { ar: 'قراءة عملية', en: 'Practical read' } });

    api.ui.segmented(api.panel, {
      label: { ar: 'مستوى الثقة', en: 'Confidence level' },
      options: [
        { value: '0.8', label: { ar: '80%', en: '80%' } },
        { value: '0.9', label: { ar: '90%', en: '90%' } },
        { value: '0.95', label: { ar: '95%', en: '95%' } },
        { value: '0.99', label: { ar: '99%', en: '99%' } }
      ],
      value: '0.95', onchange: function (v) { level = Number(v); draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'حجم العيّنة n', en: 'Sample size n' }, min: 4, max: 400, step: 4, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'الانحراف σ', en: 'sd σ' }, min: 2, max: 30, step: 1, value: sigma,
      format: function (v) { return String(v); }, oninput: function (v) { sigma = v; draw(); }
    });

    function draw() {
      var z = S.normalInv(1 - (1 - level) / 2);
      var moe = z * sigma / Math.sqrt(n);
      mZ.set(z.toFixed(3)); mMargin.set(moe.toFixed(2)); mWidth.set((2 * moe).toFixed(2));
      var rel = moe / Math.abs(xbar) * 100;
      var verdict = rel > 20 ? api.t('عيّنة صغيرة جدًا', 'sample far too small')
        : rel > 10 ? api.t('هامش واسع', 'wide margin')
          : rel > 3 ? api.t('هامش معقول', 'reasonable margin') : api.t('هامش ضيق', 'tight margin');
      mVerdict.set(verdict);
      mVerdict.tone(rel > 10 ? D.C.amber : D.C.green);

      // أربع فواصل (80/90/95/99) على نفس المحور — بتوريك الثمن بصريًا
      var levels = [[0.8, '80%'], [0.9, '90%'], [0.95, '95%'], [0.99, '99%']];
      var maxMoe = S.normalInv(0.995) * sigma / Math.sqrt(n);
      var p = D.plot(st.ctx, st.w, st.h, { xmin: xbar - maxMoe * 1.2, xmax: xbar + maxMoe * 1.2, ymin: 0, ymax: 1, pad: { l: 18, r: 18, t: 28, b: 44 } });
      D.bg(p);
      var barX = st.w * 0.2, barW = st.w * 0.58;
      levels.forEach(function (lv, i) {
        var zz = S.normalInv(1 - (1 - lv[0]) / 2), m2 = zz * sigma / Math.sqrt(n);
        var y = st.h * (0.2 + i * 0.17);
        var on = Math.abs(lv[0] - level) < 1e-9;
        D.seg(p, barX + barW / 2 - barW * m2 / (maxMoe * 1.2) * 0.5, y, barX + barW / 2 + barW * m2 / (maxMoe * 1.2) * 0.5, y,
          { color: on ? D.C.teal : 'rgba(147,166,192,0.5)', width: on ? 8 : 5 });
        D.note(p, barX - 10, y + 4, lv[1], { align: 'right', size: 11, color: on ? D.C.teal : 'rgba(190,208,228,0.85)' });
        D.note(p, barX + barW + 8, y + 4, '±' + m2.toFixed(2), { size: 10 });
      });
      D.vline(p, xbar, { color: D.C.amber, label: 'x̄' });
      D.note(p, barX, st.h - 12, api.t('نفس البيانات، أربع مستويات ثقة', 'same data, four confidence levels'), { size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> مستوى الثقة قرار، مش طقس: بيحدده ثمن الغلط. وقبل ما تكبّر المستوى، اسأل لو العرض الزيادة ده هيفضل مفيد.',
      '<b>Takeaway:</b> the confidence level is a decision, not a ritual: the cost of being wrong sets it. Before raising it, ask whether the extra width stays useful.'));

    api.onRedraw(draw);
    draw();
  }
});
