// ==========================================================================
// المحطة 10 — التوزيع ذو الحدين
// الفكرة: عدد النجاحات في n محاولة مستقلة، كل واحدة احتمالها p.
// المحطة بتحرّك n وp، وبترسم التوزيع، وبتقارنه بالتقريب الطبيعي.
// الأرقام: المتوسط np، والانحراف √(np(1−p))، وP(X=k) = C(n,k)p^k(1−p)^(n−k).
// مثال منشور: n=10 وp=0.5 ← P(5) = 0.2461، والمتوسط 5 والانحراف 1.58.
// المرجع: NIST/SEMATECH 1.3.6.6.3 (Binomial distribution).
// ==========================================================================
LAB.define({
  id: 'binomial', num: 10,
  category: 'distributions',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 20V10M9 20V5M14 20v-8M19 20v-3"/><circle cx="9" cy="3.5" r="1"/></svg>',
  title: { ar: 'ذي الحدين: عدد النجاحات في n محاولة', en: 'Binomial: successes in n independent trials' },
  subtitle: { ar: 'توزيعات متقطعة', en: 'Discrete distributions' },
  card: {
    ar: 'حرّك عدد المحاولات والاحتمال: التوزيع بيتّسع مع n، وبيتزح مع p، والتقريب الطبيعي بيشتغل لما np(1−p) تكبر.',
    en: 'Move the trial count and the probability: the shape widens with n, shifts with p, and the normal approximation takes over as np(1−p) grows.'
  },
  fact: {
    ar: 'ذي الحدين بيحسب احتمال k نجاح في n محاولة مستقلة بنفس الاحتمال p: P(X=k) = C(n,k)·p^k·(1−p)^(n−k). المتوسط np والتباين np(1−p). عند n=10 وp=0.5: P(5) = 252/1024 = 0.246، والمتوسط 5 والانحراف 1.58، فأي قيمة بره 1.84–8.16 (أي ±2σ) احتمالها أقل من 5%. القاعدة العملية: لما np وn(1−p) يعدّوا 5 أو 10، التوزيع يقرب من الطبيعي بنفس المتوسط والانحراف، والتقريب بيبقى أفضل مع p قريبة من 0.5.',
    en: 'The binomial gives the probability of k successes in n independent trials with the same probability p: P(X=k) = C(n,k)·p^k·(1−p)^(n−k), with mean np and variance np(1−p). At n=10, p=0.5: P(5) = 252/1024 = 0.246, mean 5, sd 1.58, so anything outside 1.84–8.16 (±2σ) is under 5% likely. The working rule: once np and n(1−p) pass 5 to 10, the binomial is close to a normal with the same mean and sd, best near p = 0.5.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي p = 0.5 وزوّد n من 5 لـ 40 — شوف الأعمدة بتتحول لمنحنى جرسي.',
    en: '<b>Try this:</b> hold p at 0.5 and raise n from 5 to 40, watching the bars turn into a bell.'
  },
  schematic: false,
  source: { label: 'NIST/SEMATECH 1.3.6.6.18 — Binomial distribution', url: 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.48 });

    var n = 10, p = 0.5, k = 5;
    var mMean = api.metric({ label: { ar: 'المتوسط np', en: 'Mean np' } });
    var mSD = api.metric({ label: { ar: 'الانحراف √(np(1−p))', en: 'SD √(np(1−p))' } });
    var mPk = api.metric({ label: { ar: 'P(X = k)', en: 'P(X = k)' } });
    var mAtMost = api.metric({ label: { ar: 'P(X ≤ k)', en: 'P(X ≤ k)' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد المحاولات n', en: 'Trials n' }, min: 1, max: 50, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; if (k > n) k = n; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'احتمال النجاح p', en: 'Success probability p' }, min: 0.01, max: 0.99, step: 0.01, value: p,
      format: function (v) { return (v * 100).toFixed(0) + '%'; }, oninput: function (v) { p = v; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد النجاحات k', en: 'Successes k' }, min: 0, max: 50, step: 1, value: k,
      format: function (v) { return String(Math.min(v, n)); }, oninput: function (v) { k = Math.min(v, n); draw(); }
    });

    function draw() {
      var mean = n * p, sd = Math.sqrt(n * p * (1 - p));
      mMean.set(mean.toFixed(2)); mSD.set(sd.toFixed(2));
      mPk.set(S.binomPmf(k, n, p).toFixed(4));
      mAtMost.set(S.binomCdf(k, n, p).toFixed(4));

      var ks = [], ps = [];
      for (var i = 0; i <= n; i++) { ks.push(i); ps.push(S.binomPmf(i, n, p)); }
      var yMax = Math.max.apply(null, ps) * 1.25;
      var p1 = D.plot(st.ctx, st.w, st.h, { xmin: -0.5, xmax: n + 0.5, ymin: 0, ymax: yMax, pad: { l: 44, r: 16, t: 22, b: 38 } });
      D.bg(p1);
      D.gridY(p1, D.niceTicks(0, yMax, 4), function (v) { return v.toFixed(2); });
      D.axes(p1);
      var wpx = Math.max(1.5, (p1.x1 - p1.x0) / (n + 1) - 1.5);
      D.bars(p1, ks, ps, {
        wPx: wpx, color: function (i2) { return i2 === k ? 'rgba(247,178,63,0.9)' : 'rgba(154,140,248,0.6)'; }
      });
      // التقريب الطبيعي بنفس المتوسط والانحراف
      var nx = [], ny = [];
      for (var v = -0.5; v <= n + 0.5; v += 0.05) { nx.push(v); ny.push(sd > 0 ? S.normalPdf(v, mean, sd) : 0); }
      D.line(p1, nx, ny, { color: D.C.teal, width: 1.8, dash: [5, 4] });
      D.gridX(p1, D.niceTicks(0, n, Math.min(8, n + 1)), function (v) { return String(Math.round(v)); });
      D.legend(p1, [
        { label: api.t('التوزيع الدقيق', 'exact binomial'), color: 'rgba(154,140,248,0.8)' },
        { label: api.t('التقريب الطبيعي', 'normal approximation'), color: D.C.teal }
      ], { x: p1.x0 + 6, y: p1.y1 + 10 });
      D.note(p1, p1.x1, p1.y0 + 16, api.t('عدد النجاحات', 'successes'), { align: 'right', size: 10 });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> ذو الحدين بيوصف العدّ: كل محاولة قرار بنعم/لا، والتوزيع بيقولك احتمال كل حصيلة، ومتوسطه np من غير أي جدول.',
      '<b>Takeaway:</b> the binomial describes counting: each trial is a yes/no, the distribution prices every outcome, and its mean is np with no table needed.'));

    api.onRedraw(draw);
    draw();
  }
});
