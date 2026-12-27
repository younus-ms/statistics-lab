// ==========================================================================
// المحطة 55 — الانحدار الخطي البسيط
// الفكرة: الميل = r·(s_y/s_x)، والاعتراض = ȳ − الميل·x̄.
// المحطة بتوضّح إن الميل بيتغيّر مع الوحدات (سنتيمتر/متر) لكن العلاقة نفسها.
// الأرقام: لو r=0.6 وs_x=10 وs_y=20 ← الميل = 1.2.
// المرجع: المربعات الصغرى (least squares)؛ علاقة الميل بـ r.
// ==========================================================================
LAB.define({
  id: 'regression', num: 55,
  category: 'regression',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 20L20 5"/><circle cx="7" cy="16" r="1.4"/><circle cx="11" cy="13" r="1.4"/><circle cx="15" cy="10" r="1.4"/><circle cx="18" cy="8" r="1.4"/></svg>',
  title: { ar: 'الانحدار: الميل معناه «لكل وحدة»', en: 'Regression: the slope is per unit' },
  subtitle: { ar: 'المربعات الصغرى', en: 'Least squares' },
  card: {
    ar: 'زوّد تشتت y: الميل بيكبر معاه. وبايتغير لوحدات x اتغيّرت — الرقم لوحده مش معنى.',
    en: 'Raise the spread of y and the slope grows. Change the units of x and it changes again: the number alone means nothing.'
  },
  fact: {
    ar: 'خط المربعات الصغرى: y = b₀ + b₁x، حيث b₁ = Σ(x−x̄)(y−ȳ)/Σ(x−x̄)² = r·(s_y/s_x). يعني الميل بيعتمد على ثلاث حاجات: قوة العلاقة (r)، وتشتت y، وتشتت x. لو غيّرت وحدة x من سنتيمتر لمتر، الميل بيتضرب في 100 والعلاقة نفسها. و«لكل وحدة» في الميل معناه: زيادة x بوحدة واحدة بترتبط بزيادة متوسطة قدرها b₁ في y — وده ارتباط مش سببية، ولو x بره المدى اللي شفته فالاستقراء خطر.',
    en: 'The least-squares line is y = b₀ + b₁x with b₁ = Σ(x−x̄)(y−ȳ)/Σ(x−x̄)² = r·(s_y/s_x). The slope therefore depends on three things: how strong the relationship is (r), the spread of y and the spread of x. Measure x in metres instead of centimetres and the slope multiplies by 100 while the relationship is unchanged. "Per unit" means a one-unit rise in x goes with an average b₁ rise in y — an association, not a cause, and extrapolating beyond the observed range is risky.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي تشتت y = 0: الميل صفر مهما كان r — لأن y ما بيتغيّرش.',
    en: '<b>Try this:</b> set the spread of y to zero and the slope is zero whatever r is, because y does not move.'
  },
  schematic: false,
  source: { label: 'Simple linear regression; slope = r·(sy/sx)', url: 'https://en.wikipedia.org/wiki/Simple_linear_regression' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var sdY = 20, n = 50, corr = 0.6;
    var mB1 = api.metric({ label: { ar: 'الميل b₁', en: 'Slope b₁' } });
    var mB0 = api.metric({ label: { ar: 'الاعتراض b₀', en: 'Intercept b₀' } });
    var mPer = api.metric({ label: { ar: 'لكل 10 وحدات', en: 'Per 10 units' } });
    var mR2 = api.metric({ label: { ar: 'r²', en: 'r²' } });

    api.ui.slider(api.panel, {
      label: { ar: 'قوة العلاقة r', en: 'Relationship strength r' }, min: -0.95, max: 0.95, step: 0.05, value: corr,
      format: function (v) { return v.toFixed(2); }, oninput: function (v) { corr = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'تشتت y', en: 'Spread of y' }, min: 1, max: 60, step: 1, value: sdY,
      format: function (v) { return String(v); }, oninput: function (v) { sdY = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد النقاط', en: 'Points' }, min: 10, max: 200, step: 10, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; draw(); }
    });

    function draw() {
      // نبني x ثابتًا ثم y = 50 + r·(sy/sx)·(x−50) + ضوضاء مناسبة لقوة العلاقة المطلوبة.
      var r0 = S.rng(5500), xs = [], ys = [];
      var sdX = 15;
      for (var i = 0; i < n; i++) {
        var x = 50 + sdX * r0.normal();
        xs.push(x);
      }
      // الضوضاء = sy·√(1−r²) لجعل معامل الارتباط قريبًا من r المطلوب
      var resid = sdY * Math.sqrt(Math.max(0, 1 - corr * corr));
      for (var j = 0; j < n; j++) ys.push(50 + corr * (sdY / sdX) * (xs[j] - 50) + resid * r0.normal());

      var reg = S.linreg(xs, ys), rr = S.pearson(xs, ys);
      mB1.set(reg.b1.toFixed(3)); mB0.set(reg.b0.toFixed(2));
      mPer.set((reg.b1 * 10).toFixed(2)); mR2.set((rr * rr).toFixed(3));

      var xmin = Math.min.apply(null, xs) - 5, xmax = Math.max.apply(null, xs) + 5;
      var ymin = Math.min.apply(null, ys) - 5, ymax = Math.max.apply(null, ys) + 5;
      var p = D.plot(st.ctx, st.w, st.h, { xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax, pad: { l: 46, r: 16, t: 22, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(ymin, ymax, 4), function (v) { return v.toFixed(0); });
      D.gridX(p, D.niceTicks(xmin, xmax, 5), function (v) { return v.toFixed(0); });
      D.axes(p);
      D.scatter(p, xs, ys, { r: 2.6, color: 'rgba(154,140,248,0.65)' });
      D.line(p, [xmin, xmax], [reg.b0 + reg.b1 * xmin, reg.b0 + reg.b1 * xmax], { color: D.C.teal, width: 2.4 });
      // مثلث الميل: وحدة واحدة في x والزيادة المقابلة في y
      var x0 = S.median(xs), y0 = reg.b0 + reg.b1 * x0;
      D.seg(p, p.X(x0), p.Y(y0), p.X(x0 + 10), p.Y(y0), { color: D.C.amber, width: 1.6 });
      D.seg(p, p.X(x0 + 10), p.Y(y0), p.X(x0 + 10), p.Y(y0 + reg.b1 * 10), { color: D.C.amber, width: 1.6 });
      D.note(p, p.X(x0 + 10) + 6, p.Y(y0 + reg.b1 * 10 / 2), '+' + (reg.b1 * 10).toFixed(1), { size: 10, color: D.C.amber });
      D.note(p, p.x0, p.y1 + 4, 'y = ' + reg.b0.toFixed(1) + ' + ' + reg.b1.toFixed(2) + '·x', { size: 11, color: 'rgba(220,232,246,0.95)' });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> الميل «لكل وحدة» وبيمسك الوحدات والتشتت وr مع بعض. قارن الميل بمدى x اللي عندك، مش كرقم مجرد.',
      '<b>Takeaway:</b> the slope is per unit and folds in units, spread and r at once. Read it against the range of x you actually have, not as a bare number.'));

    api.onRedraw(draw);
    draw();
  }
});
