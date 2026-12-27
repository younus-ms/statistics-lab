// ==========================================================================
// المحطة 92 — الارتباط الذاتي: السلسلة بتشبه نفسها
// الفكرة: الارتباط الذاتي عند إزاحة k = ارتباط السلسلة بنفسها متأخرة k خطوة.
// ده اللي بيقول إن كان فيه ذاكرة، وطولها قد إيه.
// الأرقام: r_k = Σ(y_t−ȳ)(y_{t−k}−ȳ) / Σ(y_t−ȳ)²؛ ونطاق 1.96/√n.
// المرجع: autocorrelation function؛ AR(1).
// ==========================================================================
LAB.define({
  id: 'acf', num: 92,
  category: 'timeseries',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 18V8M8 18V5M12 18V11M16 18V7M20 18V13"/></svg>',
  title: { ar: 'السلسلة بتشبه نفسها، وقد إيه؟', en: 'How much does a series resemble itself?' },
  subtitle: { ar: 'دالة الارتباط الذاتي', en: 'Autocorrelation' },
  card: {
    ar: 'زوّد φ: الأعمدة بتفضل موجبة لفترات أطول. عند φ=0 الأعمدة كلها جوه النطاق — ذاكرة صفر.',
    en: 'Raise phi and the bars stay positive for more lags. At phi = 0 every bar sits inside the band: no memory at all.'
  },
  fact: {
    ar: 'الارتباط الذاتي بيقيس التشابه بين السلسلة ونفسها بإزاحة k. لسلسلة عشوائية مستقلة، r_k ≈ 0 مع نطاق ثقة ±1.96/√n. لسلسلة AR(1) بمعامل φ، r_k ≈ φ^k — تناقص أسي، وده اللي بيدي شكل «الذيل الطويل». وجود ارتباط ذاتي معنوي بيكسر افتراض الاستقلال في أي اختبار أو خريطة ضبط: القيم الاحتمالية هتطلع أصغر من الحقيقة، والفترات أضيق. كمان بيقولك إن نموذج AR أو تمهيد أسي أنسب من الانحدار العادي.',
    en: 'Autocorrelation measures how much a series resembles itself at a lag of k steps. For independent noise r_k is about 0 with a band of ±1.96/√n. For an AR(1) with coefficient φ, r_k ≈ φ^k — exponential decay, which produces the long tail. Significant autocorrelation breaks the independence assumption behind every test and control chart: p-values come out too small and intervals too narrow. It also tells you that an AR model or exponential smoothing fits better than plain regression.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> φ=0.9: العمود الأول حوالين 0.9 والثاني 0.81 — تناقص أسي واضح.',
    en: '<b>Try this:</b> at φ=0.9 the first bar is near 0.9 and the second near 0.81, a clean exponential decay.'
  },
  schematic: false,
  source: { label: 'Autocorrelation function', url: 'https://en.wikipedia.org/wiki/Autocorrelation' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var phi = 0.6, n = 120;
    var mR1 = api.metric({ label: { ar: 'الارتباط عند إزاحة 1', en: 'r at lag 1' } });
    var mR5 = api.metric({ label: { ar: 'عند إزاحة 5', en: 'r at lag 5' } });
    var mBand = api.metric({ label: { ar: 'نطاق 95%', en: '95% band' } });
    var mOut = api.metric({ label: { ar: 'أعمدة بره النطاق', en: 'bars outside' } });

    api.ui.slider(api.panel, {
      label: { ar: 'معامل AR(1) φ', en: 'AR(1) coefficient φ' }, min: -0.95, max: 0.95, step: 0.05, value: phi,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { phi = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'طول السلسلة n', en: 'Series length n' }, min: 40, max: 400, step: 10, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      var r = S.rng(9200), y = [], i, prev = 0;
      for (i = 0; i < n; i++) { prev = phi * prev + r.normal(); y.push(prev); }
      var band = 1.96 / Math.sqrt(n), K = 20, ac = [], out = 0;
      for (i = 1; i <= K; i++) {
        var v = S.acf(y, i);
        ac.push(v);
        if (Math.abs(v) > band) out++;
      }
      mR1.set(ac[0].toFixed(3));
      mR5.set(ac[4].toFixed(3));
      mBand.set('±' + band.toFixed(3));
      mOut.set(out + ' / ' + K);

      var p = D.plot(st.ctx, st.w, st.h, { xmin: 0.3, xmax: K + 0.7, ymin: -1, ymax: 1, pad: { l: 46, r: 20, t: 26, b: 40 } });
      D.bg(p);
      D.gridY(p, [-1, -0.5, 0, 0.5, 1], function (v) { return v.toFixed(1); });
      D.axes(p);
      D.box(p, p.x0, p.Y(band), p.x1 - p.x0, p.Y(-band) - p.Y(band), { fill: 'rgba(147,166,192,0.12)' });
      D.hline(p, band, { color: 'rgba(147,166,192,0.6)', dash: [3, 4] });
      D.hline(p, -band, { color: 'rgba(147,166,192,0.6)', dash: [3, 4] });
      D.hline(p, 0, { color: D.C.line });
      for (i = 1; i <= K; i++) {
        var val = ac[i - 1];
        var col = Math.abs(val) > band ? D.C.teal : 'rgba(147,166,192,0.6)';
        D.seg(p, p.X(i), p.Y(0), p.X(i), p.Y(val), { color: col, width: 4 });
        st.ctx.beginPath(); st.ctx.arc(p.X(i), p.Y(val), 2.4, 0, Math.PI * 2); st.ctx.fillStyle = col; st.ctx.fill();
      }
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('الإزاحة (lag)', 'lag'), { size: 9 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('النطاق ±' + band.toFixed(3), 'band ±' + band.toFixed(3)), { size: 9, align: 'right' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الارتباط الذاتي بيقولك السلسلة عندها ذاكرة. لو موجود، كل اختبار بيفترض الاستقلال بيبقى متفائل زيادة.',
      '<b>Takeaway:</b> autocorrelation says the series has memory. When it is there, every test that assumes independence is over-optimistic.'));

    api.onRedraw(draw);
    draw();
  }
});
