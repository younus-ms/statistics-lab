// ==========================================================================
// المحطة 70 — اختبار الإشارة: عدّ الاتجاهات فقط
// الفكرة: لو 12 من 15 اتحسنوا، هل ده دليل؟ الاختبار بيعتمد على توزيع ذي الحدين
// عند p=0.5 ولا يحتاج أي افتراض عن شكل البيانات.
// الأرقام: p ذو حدين = 2·P(X ≤ min(k, n−k)) لـ Binomial(n, ½).
// المرجع: sign test؛ اختبار ذي حدين دقيق.
// ==========================================================================
LAB.define({
  id: 'sign-test', num: 70,
  category: 'nonparam',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 12h6M14 12h6"/><path d="M10 8l-4 4 4 4M14 8l4 4-4 4"/></svg>',
  title: { ar: 'عدّ الاتجاهات بس', en: 'Just count the directions' },
  subtitle: { ar: 'اختبار الإشارة', en: 'Sign test' },
  card: {
    ar: 'حرّك عدد اللي اتحسنوا: p بتقع بسرعة في الأول وبعدين بتبطأ. عند 11 من 15 النتيجة قريبة من الحد.',
    en: 'Move the number who improved: p falls fast at first and then slows. At 11 of 15 you sit near the edge.'
  },
  fact: {
    ar: 'لو مفيش أثر، احتمال إن كل واحد يتحسن = ½، فعدد التحسنين ~ Binomial(n, ½). القيمة الاحتمالية ذو الحدين = 2·P(X ≤ min(k, n−k)). الاختبار ده أضعف اختبار ممكن (بيستخدم الاتجاه بس ومش الحجم)، لكنه الأكثر متانة: بيشتغل مع أي بيانات مرتبة، ومش بيتأثر بالشواذ خالص، ومفيد لما الأرقام مش موثوقة أو لما تكون البيانات ترتيبية. عيبه إنه بيرمي معلومة الحجم، فمحتاج عينة أكبر عشان يوصل لنفس القدرة.',
    en: 'With no effect, each person improves with probability ½, so the count of improvements is Binomial(n, ½) and the two-sided p is 2·P(X ≤ min(k, n−k)). It is the weakest test available — it uses direction only, not magnitude — but also the most robust: it works on any ordered data, is untouched by outliers, and suits ordinal or unreliable measurements. Its cost is that it throws away magnitude, so it needs a larger sample for the same power.'
  },
  tryThis: {
    ar: '<b>جرّب:</b> خلّي العدد 10 من 15: p حوالين 0.30 — مش دليل. 12 من 15: حوالين 0.035.',
    en: '<b>Try this:</b> set 10 of 15: p is around 0.30, no evidence. At 12 of 15 it is around 0.035.'
  },
  schematic: false,
  source: { label: 'Sign test; exact binomial', url: 'https://en.wikipedia.org/wiki/Sign_test' },

  init: function (api) {
    var S = api.S, D = api.D;
    var st = api.stage({ ratio: 0.5 });

    var n = 15, k = 12;
    var mK = api.metric({ label: { ar: 'عدد الموجب', en: 'positive count' } });
    var mP = api.metric({ label: { ar: 'p ذو حدين', en: 'two-sided p' } });
    var mN = api.metric({ label: { ar: 'أصغر عدد معنوي', en: 'smallest significant' } });
    var mTail = api.metric({ label: { ar: 'الذيل عند k', en: 'tail at k' } });

    api.ui.slider(api.panel, {
      label: { ar: 'عدد المشاركين n', en: 'Participants n' }, min: 5, max: 40, step: 1, value: n,
      format: function (v) { return String(v); }, oninput: function (v) { n = v; if (k > n) k = n; draw(); }
    });
    api.ui.slider(api.panel, {
      label: { ar: 'عدد اللي اتحسنوا', en: 'Number who improved' }, min: 0, max: 40, step: 1, value: k,
      format: function (v) { return String(v); }, oninput: function (v) { k = Math.min(v, n); draw(); }
    });

    function draw() {
      var kk = Math.min(k, n);
      var tail = S.binomCdf(Math.min(kk, n - kk), n, 0.5);
      var pv = Math.min(1, 2 * tail);
      var need = 0;
      for (var t = Math.ceil(n / 2); t <= n; t++) {
        var pt = Math.min(1, 2 * S.binomCdf(Math.min(t, n - t), n, 0.5));
        if (pt < 0.05) { need = t; break; }
      }
      mK.set(kk + ' / ' + n);
      mP.set(pv < 0.001 ? '<0.001' : pv.toFixed(4));
      mN.set(need + ' / ' + n);
      mTail.set(tail.toFixed(4));

      var peak = 0, pm = [];
      for (var i = 0; i <= n; i++) { pm.push(S.binomPmf(i, n, 0.5)); if (pm[i] > peak) peak = pm[i]; }
      var p = D.plot(st.ctx, st.w, st.h, { xmin: -1, xmax: n + 1, ymin: 0, ymax: peak * 1.16, pad: { l: 44, r: 16, t: 24, b: 38 } });
      D.bg(p);
      D.gridY(p, D.niceTicks(0, peak * 1.16, 3), function (v) { return v.toFixed(2); });
      D.axes(p);
      var wpx = Math.max(4, Math.min(18, (p.x1 - p.x0) / (n + 2) * 0.7));
      var loK = Math.min(kk, n - kk);
      for (var j = 0; j <= n; j++) {
        var inTail = (j <= loK || j >= n - loK);
        D.bars(p, [j], [pm[j]], { wPx: wpx, color: j === kk ? D.C.amber : (inTail ? 'rgba(239,100,114,0.55)' : 'rgba(74,168,224,0.35)') });
      }
      D.note(p, p.X(kk), p.Y(pm[kk]) - 8, api.t('المرصود', 'observed'), { size: 9, align: 'center', color: D.C.amber });
      D.note(p, p.x0 + 4, p.y1 + 12, api.t('توزيع عدد التحسنين لو مفيش أثر', 'count of improvements if nothing changed'), { size: 9 });
      D.note(p, p.x1 - 4, p.y1 + 12, api.t('الذيلان = p', 'both tails = p'), { size: 9, align: 'right', color: D.C.red });
    }

    api.setTakeaway(api.t(
      '<b>الخلاصة:</b> أضعف اختبار وأمتعه في المتانة. لما تشك في الأرقام نفسها، عدّ الاتجاهات — بس اعرف إنك محتاج عينة أكبر.',
      '<b>Takeaway:</b> the weakest test and the toughest. When the numbers themselves are doubtful, count directions, knowing it costs you sample size.'));

    api.onRedraw(draw);
    draw();
  }
});
