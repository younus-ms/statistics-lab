// ==========================================================================
// مختبر الإحصائيات — مكتبة الرياضيات الإحصائية (stats-math.js)
// كل رقم في هذا الملف يُحسب من صيغته الرياضية، ولا يوجد جدول محفوظ ولا قيمة
// منسوخة من كتاب. الهدف: كل رقم يظهر على الشاشة يمكن إعادة حسابه والتحقق منه.
// ملف الاختبار test/reference-checks.mjs يقارن نتائج هذه الدوال بقيم منشورة
// (جداول t وχ² وF في NIST/SEMATECH e-Handbook وكتب الإحصاء القياسية).
// المراجع في تعليقات كل دالة، والتفاصيل في SOURCES.md.
// ==========================================================================
(function () {
  'use strict';
  var S = ((window.LAB = window.LAB || {}).stats = {});

  /* ---------------- أدوات رقمية عامة ---------------- */

  // مجموع مصفوفة أرقام.
  S.sum = function (a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; };

  // المتوسط الحسابي.
  S.mean = function (a) { return a.length ? S.sum(a) / a.length : NaN; };

  // الوسيط: ترتيب تصاعدي ثم القيمة الوسطى (أو متوسط الاثنتين في العدد الزوجي).
  S.median = function (a) {
    if (!a.length) return NaN;
    var b = a.slice().sort(function (x, y) { return x - y; });
    var m = Math.floor(b.length / 2);
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  };

  // التباين: sample=true يستخدم n−1 (تصحيح بيسل) وهو الافتراضي في الإحصاء التطبيقي.
  S.variance = function (a, sample) {
    var n = a.length; if (n < 2) return NaN;
    var m = S.mean(a), s = 0;
    for (var i = 0; i < n; i++) { var d = a[i] - m; s += d * d; }
    return s / (sample === false ? n : n - 1);
  };
  S.sd = function (a, sample) { return Math.sqrt(S.variance(a, sample)); };

  // الانحراف المعياري للمجتمع (يقسم على n) — مستخدم في حدود ضبط الجودة.
  S.sdPop = function (a) { return S.sd(a, false); };

  // الربيعات والكمّيات: طريقة الاستيفاء الخطي (النوع 7 في R وExcel، وهي الشائعة).
  // p بين 0 و1. تُستخدم في الصناديق والمئينات والمدى الربيعي.
  S.quantile = function (a, p) {
    if (!a.length) return NaN;
    var b = a.slice().sort(function (x, y) { return x - y; });
    var h = (b.length - 1) * p, lo = Math.floor(h), hi = Math.ceil(h);
    return b[lo] + (h - lo) * (b[hi] - b[lo]);
  };
  S.iqr = function (a) { return S.quantile(a, 0.75) - S.quantile(a, 0.25); };

  // معامل الالتواء (skewness) بالصيغة العزمية g1 = m3/m2^1.5.
  // التوزيع الطبيعي = 0، والأسي الموجب = 2 (المرجع: NIST/SEMATECH 1.3.5.11).
  S.skew = function (a) {
    var n = a.length, m = S.mean(a), m2 = 0, m3 = 0;
    for (var i = 0; i < n; i++) { var d = a[i] - m; m2 += d * d; m3 += d * d * d; }
    m2 /= n; m3 /= n;
    return m2 === 0 ? 0 : m3 / Math.pow(m2, 1.5);
  };

  // التفرطح (kurtosis) الزائد = m4/m2² − 3. الطبيعي = 0، والأسي = 6.
  S.kurt = function (a) {
    var n = a.length, m = S.mean(a), m2 = 0, m4 = 0;
    for (var i = 0; i < n; i++) { var d = a[i] - m; m2 += d * d; m4 += d * d * d * d; }
    m2 /= n; m4 /= n;
    return m2 === 0 ? 0 : m4 / (m2 * m2) - 3;
  };

  // المتوسط المشذّب (trimmed mean): إسقاط نسبة k من كل طرف. مقاوم للقيم الشاذة.
  S.trimmedMean = function (a, prop) {
    var b = a.slice().sort(function (x, y) { return x - y; });
    var k = Math.floor(b.length * (prop || 0.1));
    var c = b.slice(k, b.length - k);
    return S.mean(c);
  };

  // المتوسط الهندسي: مناسب لمعدلات النمو (يعيد معدل النمو السنوي المركب).
  S.geoMean = function (a) {
    var s = 0; for (var i = 0; i < a.length; i++) s += Math.log(a[i]);
    return Math.exp(s / a.length);
  };

  // معامل الاختلاف CV = σ/μ — يقارن تشتت مجموعتين بمقياسين مختلفين.
  S.cv = function (a) { return S.sd(a) / S.mean(a); };

  /* ---------------- الاحتمالات والتوزيعات ---------------- */

  // دالة الخطأ erf: تقريب Abramowitz & Stegun 7.1.26، خطأ مطلق < 1.5×10⁻⁷.
  S.erf = function (x) {
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  };

  // كثافة التوزيع الطبيعي عند x بمتوسط mu وانحراف sd.
  S.normalPdf = function (x, mu, sd) {
    mu = mu || 0; sd = sd == null ? 1 : sd;
    return Math.exp(-0.5 * Math.pow((x - mu) / sd, 2)) / (sd * Math.sqrt(2 * Math.PI));
  };

  // الدالة التراكمية Φ(z) للتوزيع الطبيعي القياسي.
  S.normalCdf = function (z) { return 0.5 * (1 + S.erf(z / Math.SQRT2)); };

  // معكوس Φ: تقريب Acklam، دقة نسبية ≈1.15×10⁻⁹ — يُستخدم في z الحرجة.
  S.normalInv = function (p) {
    if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    var pl = 0.02425, q, r;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p <= 1 - pl) { q = p - 0.5; r = q * q;
      return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  };

  // لوغاريتم دالة جاما: تقريب Lanczos (g=7، 9 معاملات)، دقة ≈15 رقمًا.
  var LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  S.lgamma = function (z) {
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - S.lgamma(1 - z);
    z -= 1;
    var x = LG[0];
    for (var i = 1; i < 9; i++) x += LG[i] / (z + i);
    var t = z + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  };

  // الدالة بيتا الناقصة المنتظمة I_x(a,b) — كسور متصلة (Numerical Recipes betacf).
  // تُستخدم في توزيعات t وF وبيتا (ومنها فترات الثقة للنسب).
  function betacf(a, b, x) {
    var MAXIT = 200, EPS = 3e-14, FPMIN = 1e-300;
    var qab = a + b, qap = a + 1, qam = a - 1;
    var c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    d = 1 / d; var h = d;
    for (var m = 1; m <= MAXIT; m++) {
      var m2 = 2 * m;
      var aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
      c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
      d = 1 / d; var del = d * c; h *= del;
      if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }
  S.betai = function (a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    var bt = Math.exp(S.lgamma(a + b) - S.lgamma(a) - S.lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
    return 1 - bt * betacf(b, a, 1 - x) / b;
  };

  // الدالة التراكمية لتوزيع t بدرجات حرية df.
  // t = 2.228 وdf = 10 يعطي 0.975 (جدول t القياسي).
  S.tCdf = function (t, df) {
    var p = 0.5 * S.betai(df / 2, 0.5, df / (df + t * t));
    return t > 0 ? 1 - p : p;
  };

  // الدالة التراكمية لتوزيع كاي مربع بدرجات حرية k (جاما الناقصة المنتظمة P(k/2, x/2)).
  S.chi2Cdf = function (x, k) {
    if (x <= 0) return 0;
    return S.gammaP(k / 2, x / 2);
  };

  // جاما الناقصة المنتظمة P(a,x): سلسلة عند x<a+1، وكسر متصل بعدها.
  S.gammaP = function (a, x) {
    if (x < a + 1) {
      var ap = a, sum = 1 / a, del = sum;
      for (var n = 1; n < 300; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-15) break; }
      return sum * Math.exp(-x + a * Math.log(x) - S.lgamma(a));
    }
    var b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (var i = 1; i < 300; i++) {
      var an = -i * (i - a);
      b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d; var del2 = d * c; h *= del2;
      if (Math.abs(del2 - 1) < 1e-15) break;
    }
    return 1 - h * Math.exp(-x + a * Math.log(x) - S.lgamma(a));
  };

  // الدالة التراكمية لتوزيع F بدرجتي حرية d1 وd2.
  S.fCdf = function (x, d1, d2) {
    if (x <= 0) return 0;
    return S.betai(d1 / 2, d2 / 2, d1 * x / (d1 * x + d2));
  };

  // معكوس دالة تراكمية رتيبة بالتنصيف: يُستخدم لاستخراج القيم الحرجة
  // (t وχ² وF) من نفس الدوال أعلاه بدل الاعتماد على جداول محفوظة.
  function invert(cdf, p, lo, hi) {
    for (var i = 0; i < 200; i++) {
      var mid = (lo + hi) / 2;
      if (cdf(mid) < p) lo = mid; else hi = mid;
      if (hi - lo < 1e-10) break;
    }
    return (lo + hi) / 2;
  }
  S.tInv = function (p, df) { return invert(function (t) { return S.tCdf(t, df); }, p, -60, 60); };
  S.chi2Inv = function (p, k) { return invert(function (x) { return S.chi2Cdf(x, k); }, p, 0, 2000); };
  S.fInv = function (p, d1, d2) { return invert(function (x) { return S.fCdf(x, d1, d2); }, p, 0, 5000); };
  S.normalCrit = function (p) { return S.normalInv(p); };

  // التوافيق: C(n,k) = n!/(k!(n−k)!) عبر لوغاريتم جاما (يتحمل الأعداد الكبيرة).
  S.comb = function (n, k) {
    if (k < 0 || k > n) return 0;
    return Math.round(Math.exp(S.lgamma(n + 1) - S.lgamma(k + 1) - S.lgamma(n - k + 1)));
  };
  // التباديل: P(n,k) = n!/(n−k)!
  S.perm = function (n, k) {
    if (k < 0 || k > n) return 0;
    return Math.round(Math.exp(S.lgamma(n + 1) - S.lgamma(n - k + 1)));
  };

  // توزيع ذي الحدين: P(X=k) = C(n,k) p^k (1−p)^(n−k).
  S.binomPmf = function (k, n, p) {
    if (k < 0 || k > n) return 0;
    return Math.exp(S.lgamma(n + 1) - S.lgamma(k + 1) - S.lgamma(n - k + 1) + k * Math.log(p || 1e-300) + (n - k) * Math.log(1 - p || 1e-300));
  };
  S.binomCdf = function (k, n, p) {
    var s = 0; for (var i = 0; i <= Math.floor(k); i++) s += S.binomPmf(i, n, p);
    return Math.min(1, s);
  };

  // توزيع بواسون: P(X=k) = λ^k e^(−λ)/k!.
  S.poissonPmf = function (k, lam) {
    if (k < 0) return 0;
    return Math.exp(-lam + k * Math.log(lam || 1e-300) - S.lgamma(k + 1));
  };
  S.poissonCdf = function (k, lam) {
    var s = 0; for (var i = 0; i <= Math.floor(k); i++) s += S.poissonPmf(i, lam);
    return Math.min(1, s);
  };

  // توزيع أسي: f(x) = λe^(−λx)، والمتوسط 1/λ، والذاكرة المفقودة P(X>s+t|X>s)=P(X>t).
  S.expPdf = function (x, lam) { return x < 0 ? 0 : lam * Math.exp(-lam * x); };
  S.expCdf = function (x, lam) { return x < 0 ? 0 : 1 - Math.exp(-lam * x); };

  // توزيع بيتا: كثافة x^(a−1)(1−x)^(b−1)/B(a,b) — مستخدم في التحديث البايزي وفترات النسب.
  S.betaPdf = function (x, a, b) {
    if (x <= 0 || x >= 1) return 0;
    return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - (S.lgamma(a) + S.lgamma(b) - S.lgamma(a + b)));
  };
  S.betaCdf = function (x, a, b) { return S.betai(a, b, x); };

  // توزيع t: كثافة تُستخدم في رسم المقارنة مع الطبيعي.
  S.tPdf = function (t, df) {
    return Math.exp(S.lgamma((df + 1) / 2) - S.lgamma(df / 2)) / Math.sqrt(df * Math.PI) * Math.pow(1 + t * t / df, -(df + 1) / 2);
  };

  /* ---------------- مولّد أرقام عشوائية قابل للتكرار ---------------- */
  // mulberry32: مولّد بسيط ببذرة رقمية، يعطي نفس التسلسل في كل تشغيل
  // حتى تكون الصور والأرقام في الشاشة قابلة لإعادة الإنتاج في الاختبارات.
  S.rng = function (seed) {
    var s = seed >>> 0;
    var f = function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.normal = function () {
      var u = 1 - f(), v = f();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
    f.exp = function (lam) { return -Math.log(1 - f()) / lam; };
    f.int = function (n) { return Math.floor(f() * n); };
    return f;
  };

  /* ---------------- الارتباط والانحدار ---------------- */

  // معامل ارتباط بيرسون r = Σ(x−x̄)(y−ȳ) / √(Σ(x−x̄)²Σ(y−ȳ)²).
  S.pearson = function (x, y) {
    var n = x.length, mx = S.mean(x), my = S.mean(y), sxy = 0, sxx = 0, syy = 0;
    for (var i = 0; i < n; i++) { var dx = x[i] - mx, dy = y[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
    return sxy / Math.sqrt(sxx * syy);
  };

  // رتب معالجة التعادلات (متوسط الرتبة للقيم المتساوية).
  S.ranks = function (a) {
    var idx = a.map(function (v, i) { return [v, i]; }).sort(function (p, q) { return p[0] - q[0]; });
    var r = new Array(a.length), i = 0;
    while (i < idx.length) {
      var j = i;
      while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      var avg = (i + j) / 2 + 1;
      for (var k = i; k <= j; k++) r[idx[k][1]] = avg;
      i = j + 1;
    }
    return r;
  };

  // ارتباط سبيرمان: بيرسون على الرتب (مقاوم للقيم الشاذة وغير الخطي الرتيب).
  S.spearman = function (x, y) { return S.pearson(S.ranks(x), S.ranks(y)); };

  // انحدار خطي بسيط بالمربعات الصغرى: y = b0 + b1 x.
  // يعيد الميل والاعتراض وR² والخطأ المعياري للميل (لاختبار الميل).
  S.linreg = function (x, y) {
    var n = x.length, mx = S.mean(x), my = S.mean(y), sxy = 0, sxx = 0;
    for (var i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); }
    var b1 = sxy / sxx, b0 = my - b1 * mx;
    var ssr = 0, sst = 0;
    for (var j = 0; j < n; j++) { var fit = b0 + b1 * x[j]; ssr += Math.pow(y[j] - fit, 2); sst += Math.pow(y[j] - my, 2); }
    var s2 = ssr / (n - 2);
    return { b0: b0, b1: b1, r2: 1 - ssr / sst, se: Math.sqrt(s2 / sxx), s: Math.sqrt(s2), ssr: ssr, sst: sst };
  };

  /* ---------------- اختبارات ومقارنات ---------------- */

  // اختبار t لعينة واحدة: t = (x̄ − μ0)/(s/√n)، ودرجات الحرية n−1.
  S.tTest1 = function (a, mu0) {
    var n = a.length, se = S.sd(a) / Math.sqrt(n), t = (S.mean(a) - mu0) / se;
    return { t: t, df: n - 1, p: 2 * (1 - S.tCdf(Math.abs(t), n - 1)), se: se };
  };

  // اختبار t لعينتين مستقلتين: ويلش (بلا افتراض تساوي التباين) أو المدمج.
  // ويلش هو الافتراضي لأن افتراض تساوي التباين نادرًا ما يتحقق (Delacre et al. 2017).
  S.tTest2 = function (a, b, pooled) {
    var n1 = a.length, n2 = b.length, m1 = S.mean(a), m2 = S.mean(b);
    var v1 = S.variance(a), v2 = S.variance(b);
    var se, df;
    if (pooled) {
      var sp2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2);
      se = Math.sqrt(sp2 * (1 / n1 + 1 / n2)); df = n1 + n2 - 2;
    } else {
      se = Math.sqrt(v1 / n1 + v2 / n2);
      df = Math.pow(v1 / n1 + v2 / n2, 2) / (Math.pow(v1 / n1, 2) / (n1 - 1) + Math.pow(v2 / n2, 2) / (n2 - 1));
    }
    var t = (m1 - m2) / se;
    return { t: t, df: df, p: 2 * (1 - S.tCdf(Math.abs(t), df)), se: se, diff: m1 - m2 };
  };

  // اختبار t لأزواج مرتبطة: نأخذ الفروق ثم نختبر متوسطها مقابل صفر.
  S.tTestPaired = function (a, b) {
    var d = a.map(function (v, i) { return v - b[i]; });
    return S.tTest1(d, 0);
  };

  // تحليل التباين باتجاه واحد: F = MSB/MSW بدرجات حرية (k−1, N−k).
  // المدخل: مصفوفة مجموعات. يعيد أيضًا إحصاءات كل مجموعة.
  S.anova1 = function (groups) {
    var k = groups.length, N = 0, grand = 0;
    groups.forEach(function (g) { N += g.length; grand += S.sum(g); });
    grand /= N;
    var ssb = 0, ssw = 0;
    groups.forEach(function (g) {
      var m = S.mean(g);
      ssb += g.length * Math.pow(m - grand, 2);
      g.forEach(function (v) { ssw += Math.pow(v - m, 2); });
    });
    var dfb = k - 1, dfw = N - k;
    var msb = ssb / dfb, msw = ssw / dfw, F = msb / msw;
    return {
      F: F, dfb: dfb, dfw: dfw, p: 1 - S.fCdf(F, dfb, dfw),
      ssb: ssb, ssw: ssw, msb: msb, msw: msw, grand: grand,
      means: groups.map(S.mean), ns: groups.map(function (g) { return g.length; })
    };
  };

  // اختبار الإشارة: كم قيمة فوق الوسيط المفترض؟ ذو حدين بـ p=0.5.
  S.signTest = function (a, m0) {
    var pos = 0, neg = 0;
    a.forEach(function (v) { if (v > m0) pos++; else if (v < m0) neg++; });
    var n = pos + neg;
    var k = Math.min(pos, neg);
    var p = 2 * S.binomCdf(k, n, 0.5);
    return { pos: pos, neg: neg, n: n, p: Math.min(1, p) };
  };

  // اختبار ويلكوكسون للرتب الموقّعة: يعتمد على الرتب المطلقة للفروق.
  // القيمة الاحتمالية بتقريب طبيعي مع تصحيح الاستمرارية وتصحيح التعادلات
  // (الطريقة القياسية عند n > 15؛ للعينات الصغيرة يوجد جدول دقيق).
  S.wilcoxon = function (a, b) {
    var d = a.map(function (v, i) { return v - b[i]; }).filter(function (v) { return v !== 0; });
    var abs = d.map(Math.abs), r = S.ranks(abs);
    var Wp = 0;
    for (var i = 0; i < d.length; i++) if (d[i] > 0) Wp += r[i];
    var n = d.length, mu = n * (n + 1) / 4;
    var tieAdj = 0, counts = {};
    abs.forEach(function (v) { counts[v] = (counts[v] || 0) + 1; });
    Object.keys(counts).forEach(function (k) { var t = counts[k]; tieAdj += t * t * t - t; });
    var sig = Math.sqrt(n * (n + 1) * (2 * n + 1) / 24 - tieAdj / 48);
    var z = (Wp - mu - 0.5 * Math.sign(Wp - mu)) / sig;
    return { W: Wp, n: n, z: z, p: 2 * (1 - S.normalCdf(Math.abs(z))) };
  };

  // اختبار مان-ويتني U (بديل لاختبار t لعينتين): U = R1 − n1(n1+1)/2.
  // القيمة الاحتمالية بتقريب طبيعي مع تصحيح التعادلات.
  S.mannWhitney = function (a, b) {
    var all = a.concat(b), r = S.ranks(all);
    var R1 = 0;
    for (var i = 0; i < a.length; i++) R1 += r[i];
    var n1 = a.length, n2 = b.length;
    var U = R1 - n1 * (n1 + 1) / 2;
    var mu = n1 * n2 / 2;
    var counts = {};
    all.forEach(function (v) { counts[v] = (counts[v] || 0) + 1; });
    var tieAdj = 0;
    Object.keys(counts).forEach(function (k) { var t = counts[k]; tieAdj += t * t * t - t; });
    var sig = Math.sqrt(n1 * n2 / 12 * ((n1 + n2 + 1) - tieAdj / ((n1 + n2) * (n1 + n2 - 1))));
    var z = (U - mu + 0.5) / sig;
    return { U: U, z: z, p: 2 * (1 - S.normalCdf(Math.abs(z))) };
  };

  // اختبار كروسكال-واليس: نسخة لامعلمية من ANOVA، H ~ χ²(k−1).
  S.kruskal = function (groups) {
    var all = [], tags = [];
    groups.forEach(function (g, gi) { g.forEach(function (v) { all.push(v); tags.push(gi); }); });
    var r = S.ranks(all), N = all.length, Rsum = groups.map(function () { return 0; });
    for (var i = 0; i < all.length; i++) Rsum[tags[i]] += r[i];
    var H = 0;
    for (var g = 0; g < groups.length; g++) H += Rsum[g] * Rsum[g] / groups[g].length;
    H = 12 / (N * (N + 1)) * H - 3 * (N + 1);
    var counts = {};
    all.forEach(function (v) { counts[v] = (counts[v] || 0) + 1; });
    var tieAdj = 0;
    Object.keys(counts).forEach(function (k) { var t = counts[k]; tieAdj += t * t * t - t; });
    if (tieAdj) H /= (1 - tieAdj / (N * N * N - N));
    var df = groups.length - 1;
    return { H: H, df: df, p: 1 - S.chi2Cdf(H, df) };
  };

  // اختبار تبديل (permutation): يخلط التسميات B مرة ويحسب النسبة التي
  // تجاوزت الفرق المرصود. لا يفترض أي توزيع.
  S.permTest = function (a, b, B, seed) {
    var rnd = S.rng(seed || 12345);
    var obs = Math.abs(S.mean(a) - S.mean(b));
    var all = a.concat(b), n1 = a.length, count = 0;
    for (var i = 0; i < B; i++) {
      for (var j = all.length - 1; j > 0; j--) { var k = rnd.int(j + 1); var tmp = all[j]; all[j] = all[k]; all[k] = tmp; }
      var d = Math.abs(S.mean(all.slice(0, n1)) - S.mean(all.slice(n1)));
      if (d >= obs - 1e-12) count++;
    }
    return { obs: obs, p: (count + 1) / (B + 1), B: B };
  };

  /* ---------------- السلاسل الزمنية ---------------- */

  // متوسط متحرك بسيط بنافذة k.
  S.movingAvg = function (a, k) {
    var out = [];
    for (var i = 0; i < a.length; i++) {
      if (i < k - 1) { out.push(null); continue; }
      var s = 0; for (var j = i - k + 1; j <= i; j++) s += a[j];
      out.push(s / k);
    }
    return out;
  };

  // تمهيد أسي: s_t = α y_t + (1−α) s_{t−1}، وα صغيرة = تمهيد أقوى.
  S.expSmooth = function (a, alpha) {
    var out = [], s = a[0];
    for (var i = 0; i < a.length; i++) { s = alpha * a[i] + (1 - alpha) * s; out.push(s); }
    return out;
  };

  // ارتباط ذاتي عند إزاحة lag: بيرسون بين السلسلة ونفسها مُزاحة.
  S.acf = function (a, lag) {
    var m = S.mean(a), num = 0, den = 0;
    for (var i = 0; i < a.length; i++) { den += Math.pow(a[i] - m, 2); if (i >= lag) num += (a[i] - m) * (a[i - lag] - m); }
    return num / den;
  };


  // كثافة كاي مربع: f(x;k) = x^(k/2−1) e^(−x/2) / (2^(k/2) Γ(k/2)).
  S.chi2Pdf = function (x, k) {
    if (x <= 0) return 0;
    return Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - S.lgamma(k / 2));
  };

  // كثافة F: f(x;d1,d2) = (d1/d2)^(d1/2) x^(d1/2−1) (1+d1x/d2)^(−(d1+d2)/2) / B(d1/2,d2/2).
  S.fPdf = function (x, d1, d2) {
    if (x <= 0) return 0;
    return Math.exp((d1 / 2) * Math.log(d1 / d2) + (d1 / 2 - 1) * Math.log(x)
      - ((d1 + d2) / 2) * Math.log(1 + d1 * x / d2)
      - (S.lgamma(d1 / 2) + S.lgamma(d2 / 2) - S.lgamma((d1 + d2) / 2)));
  };

  // كثافة التوزيع اللوغاريتمي الطبيعي: f(x) = 1/(x σ √(2π)) · e^(−(ln x − μ)²/2σ²).
  // الوسيط = e^μ، المتوسط = e^(μ+σ²/2)، المنوال = e^(μ−σ²).
  S.lognormalPdf = function (x, mu, s) {
    if (x <= 0) return 0;
    var z = (Math.log(x) - mu) / s;
    return Math.exp(-z * z / 2) / (x * s * Math.sqrt(2 * Math.PI));
  };
  // الدالة التراكمية للوغاريتمي الطبيعي = Φ((ln x − μ)/σ).
  S.lognormalCdf = function (x, mu, s) {
    if (x <= 0) return 0;
    return S.normalCdf((Math.log(x) - mu) / s);
  };
  // التواء اللوغاريتمي الطبيعي = (e^(σ²)+2)·√(e^(σ²)−1).
  S.lognormalSkew = function (s) {
    var e = Math.exp(s * s);
    return (e + 2) * Math.sqrt(e - 1);
  };

  /* ---------------- أدوات رسم مساعدة للمحطات ---------------- */
  // مدرّج تكراري: يعيد حدود الخانات وعدد القيم في كل خانة.
  S.histogram = function (a, bins, lo, hi) {
    lo = lo == null ? Math.min.apply(null, a) : lo;
    hi = hi == null ? Math.max.apply(null, a) : hi;
    if (hi === lo) hi = lo + 1;
    var w = (hi - lo) / bins, counts = new Array(bins).fill(0);
    a.forEach(function (v) {
      var i = Math.floor((v - lo) / w);
      if (i === bins) i = bins - 1;
      if (i >= 0 && i < bins) counts[i]++;
    });
    return { lo: lo, hi: hi, w: w, counts: counts, n: a.length };
  };

  // توليد عينة من توزيع معيّن (للمحاكاة) — كل شيء ببذرة ثابتة.
  S.sampleNormal = function (n, mu, sd, seed) {
    var r = S.rng(seed || 7), out = [];
    for (var i = 0; i < n; i++) out.push(mu + sd * r.normal());
    return out;
  };
  S.sampleExp = function (n, lam, seed) {
    var r = S.rng(seed || 7), out = [];
    for (var i = 0; i < n; i++) out.push(r.exp(lam));
    return out;
  };
  S.sampleUniform = function (n, a, b, seed) {
    var r = S.rng(seed || 7), out = [];
    for (var i = 0; i < n; i++) out.push(a + (b - a) * r());
    return out;
  };

  // متوسطات عينات متكررة: العيّنة الواحدة حجمها n، وعدد التكرارات B.
  // هذه هي الأداة الأساسية في محطات نظرية الحد المركزي والخطأ المعياري.
  S.sampleMeans = function (n, B, gen, seed) {
    var r = S.rng(seed || 11), out = [];
    for (var b = 0; b < B; b++) {
      var s = 0;
      for (var i = 0; i < n; i++) s += gen(r);
      out.push(s / n);
    }
    return out;
  };
})();
