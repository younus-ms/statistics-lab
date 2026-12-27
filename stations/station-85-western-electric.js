// ==========================================================================
// المحطة 85 — قواعد Western Electric: أنماط قبل ما النقطة تطلع
// الفكرة: تغيّر العملية بيبان في الأنماط (نقط متتالية فوق المتوسط، اتجاه،
// تبادل) قبل ما نقطة واحدة تكسر حد 3σ.
// الأرقام: القواعد الأربعة مطبقة على 30 نقطة؛ كل قاعدة بعدّاد مستقل.
// المرجع: Western Electric rules؛ Nelson rules.
// ==========================================================================
LAB.define({
  id: 'western-electric', num: 85,
  category: 'qc',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 12h18" opacity=".4"/><path d="M3 15l4-2 4 1 4-6 4 3 4-1"/><circle cx="11" cy="14" r="1.4"/><circle cx="15" cy="8" r="1.4"/></svg>',
  title: { ar: 'الأنماط بتحذّر قبل الحد', en: 'Patterns warn before a limit breaks' },
  subtitle: { ar: 'قواعد Western Electric', en: 'Western Electric rules' },
  card: {
    ar: 'اختار «انحياز»: القاعدة الرابعة (8 نقط على نفس الناحية) بتضرب والنقط لسه جوه الحدود. ده الإنذار المبكر.',
    en: 'Choose a bias and rule four (eight points on one side) fires while the points are still inside the limits. That is the early warning.'
  },
  fact: {
    ar: 'القواعد الكلاسيكية: (1) نقطة بره 3σ؛ (2) 2 من 3 نقط بره 2σ على نفس الناحية؛ (3) 4 من 5 بره 1σ على نفس الناحية؛ (4) 8 نقط متتالية على نفس ناحية المتوسط. كل قاعدة بتزوّد حساسية لتغيّرات صغيرة على حساب إنذارات كاذبة أكتر: القاعدة الرابعة لوحدها بتضرب إنذار كاذب حوالين 0.4% من الوقت لو النقط مستقلة. عشان كده القواعد بتتستخدم مع بعض وبتحتاج رد فعل، مش ضبط تلقائي. ولو البيانات فيها ارتباط ذاتي (سلسلة زمنية)، النقط مش مستقلة والحدود بتضلل.',
    en: 'The classic rules: (1) one point beyond 3σ; (2) two of three beyond 2σ on the same side; (3) four of five beyond 1σ on the same side; (4) eight consecutive points on one side of the centre line. Each rule adds sensitivity to small shifts at the cost of more false alarms: rule four alone fires spuriously roughly 0.4% of the time when points are independent. That is why the rules are used together and call for a reaction rather than automatic adjustment. If the data are autocorrelated, points are not independent and the limits mislead.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> «انحياز» بشدّة 0.8σ: قاعدة 4 بتضرب عند النقطة 8 تقريبًا، والحدود لسه سليمة.',
    en: '<b>Try this:</b> bias at 0.8σ: rule four fires around point eight, with the limits still untouched.'
  },
  schematic: false,
  source: { label: 'Western Electric rules', url: 'https://en.wikipedia.org/wiki/Western_Electric_rules' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var sigma = 1, pattern = 'bias', size = 0.8, K = 30;
    var mR1 = api.metric({ label: { ar: 'قاعدة 1 (3σ)', en: 'rule 1 (3σ)' } });
    var mR2 = api.metric({ label: { ar: 'قاعدة 2 (2/3)', en: 'rule 2 (2 of 3)' } });
    var mR3 = api.metric({ label: { ar: 'قاعدة 3 (4/5)', en: 'rule 3 (4 of 5)' } });
    var mR4 = api.metric({ label: { ar: 'قاعدة 4 (8 على ناحية)', en: 'rule 4 (8 one side)' } });

    api.ui.segmented(api.panel, {
      label: { ar: 'نمط العملية', en: 'Process pattern' },
      options: [
        { value: 'none', label: { ar: 'ضبط', en: 'in control' } },
        { value: 'bias', label: { ar: 'انحياز', en: 'bias' } },
        { value: 'trend', label: { ar: 'اتجاه', en: 'trend' } },
        { value: 'alt', label: { ar: 'تبادل', en: 'alternating' } }
      ],
      value: pattern, onchange: function (v) { pattern = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'قوة النمط', en: 'Pattern strength' }, min: 0, max: 2, step: 0.1, value: size,
      format: function (v) { return v.toFixed(1) + 'σ'; }, oninput: function (v) { size = v; draw(); }
    });

    function draw() {
      var r = S.rng(8500), pts = [], i, j;
      for (i = 0; i < K; i++) {
        var base = r.normal();
        if (pattern === 'bias') base += size;
        else if (pattern === 'trend') base += size * (i / K) * 3;
        else if (pattern === 'alt') base += (i % 2 === 0 ? size : -size);
        pts.push(base);
      }
      var r1 = [], r2 = [], r3 = [], r4 = [];
      for (i = 0; i < K; i++) {
        if (Math.abs(pts[i]) > 3) r1.push(i);
        if (i >= 2) {
          var up2 = 0, dn2 = 0;
          for (j = i - 2; j <= i; j++) { if (pts[j] > 2) up2++; if (pts[j] < -2) dn2++; }
          if (up2 >= 2 || dn2 >= 2) r2.push(i);
        }
        if (i >= 4) {
          var up4 = 0, dn4 = 0;
          for (j = i - 4; j <= i; j++) { if (pts[j] > 1) up4++; if (pts[j] < -1) dn4++; }
          if (up4 >= 4 || dn4 >= 4) r3.push(i);
        }
        if (i >= 7) {
          var up8 = 0, dn8 = 0;
          for (j = i - 7; j <= i; j++) { if (pts[j] > 0) up8++; else dn8++; }
          if (up8 === 8 || dn8 === 8) r4.push(i);
        }
      }
      mR1.set(String(r1.length)); mR2.set(String(r2.length));
      mR3.set(String(r3.length)); mR4.set(String(r4.length));

      var lo = Math.min(-4, Math.min.apply(null, pts)) - 0.2, hi = Math.max(4, Math.max.apply(null, pts)) + 0.2;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0, xmax: K - 1, ymin: lo, ymax: hi, pad: { l: 44, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, [-3, -2, -1, 0, 1, 2, 3], function (v) { return String(v); });
      D.axes(p);
      D.box(p, p.x0, p.Y(1), p.x1 - p.x0, p.Y(2) - p.Y(1), { fill: 'rgba(247,178,63,0.06)' });
      D.box(p, p.x0, p.Y(-2), p.x1 - p.x0, p.Y(-1) - p.Y(-2), { fill: 'rgba(247,178,63,0.06)' });
      [3, 2, 1, -1, -2, -3].forEach(function (v) { D.hline(p, v, { color: 'rgba(120,160,200,0.28)', dash: [2, 4] }); });
      D.hline(p, 0, { color: D.C.teal });
      var xs = [], ys = [];
      for (i = 0; i < K; i++) { xs.push(i); ys.push(pts[i]); }
      D.line(p, xs, ys, { color: 'rgba(154,140,248,0.7)', width: 1.6 });
      for (i = 0; i < K; i++) {
        var flagged = r1.indexOf(i) >= 0;
        st.ctx.beginPath(); st.ctx.arc(p.X(i), p.Y(pts[i]), flagged ? 5 : 3, 0, Math.PI * 2);
        st.ctx.fillStyle = flagged ? D.C.red : D.C.violet; st.ctx.fill();
      }
      function mark(list, color, label, dy) {
        if (!list.length) return;
        var last = list[list.length - 1];
        D.note(p, p.X(last), p.Y(pts[last]) + dy, label, { size: 8, align: 'center', color: color });
      }
      mark(r2, D.C.amber, '2/3', -10);
      mark(r3, D.C.amber, '4/5', 14);
      mark(r4, D.C.teal, '8', 18);
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('الخطوط = 1σ، 2σ، 3σ', 'lines = 1σ, 2σ, 3σ'), { size: 9 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('1: ' + r1.length + '   2: ' + r2.length + '   3: ' + r3.length + '   4: ' + r4.length,
        '1: ' + r1.length + '   2: ' + r2.length + '   3: ' + r3.length + '   4: ' + r4.length), { size: 9, align: 'right', color: D.C.amber });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الحدود بتلقط التغيير الكبير، والقواعد بتلقط التغيير الصغير. استخدم الاتنين — بس اعرف إن كل قاعدة زيادة بتزوّد الإنذارات الكاذبة.',
      '<b>Takeaway:</b> limits catch big changes and rules catch small ones. Use both, knowing that every extra rule also adds false alarms.'));

    api.onRedraw(draw);
    draw();
  }
});
