// ==========================================================================
// مختبر الإحصائيات — أدوات الرسم (draw.js)
// غلاف رقيق فوق canvas 2D: يحوّل قيم البيانات إلى إحداثيات شاشة، ويرسم
// المحاور والشبكة والأعمدة والنقاط والخطوط. كل محطة تستخدم نفس الأدوات
// حتى تبقى الرسومات متسقة الشكل في المئة محطة.
// ==========================================================================
(function () {
  'use strict';
  var D = ((window.LAB = window.LAB || {}).draw = {});

  // ألوان موحّدة لكل الرسومات (نفس ألوان الواجهة في styles.css).
  D.C = {
    teal: '#37d6c2', amber: '#f7b23f', violet: '#9a8cf8', red: '#ef6472',
    green: '#5bd97a', blue: '#4aa8e0', pink: '#e07ad9', grey: '#93a6c0',
    dim: '#6b7f99', ink: '#eaf1fa', line: 'rgba(120,160,200,0.30)'
  };

  // إنشاء نظام إحداثيات: يعيد دوال X(v) وY(v) تحوّلان قيمة بيانات إلى بكسل،
  // مع حدود المنطقة المرسومة x0..x1 وy0..y1.
  D.plot = function (ctx, w, h, o) {
    o = o || {};
    var pad = o.pad || { l: 44, r: 14, t: 14, b: 30 };
    var x0 = pad.l, x1 = w - pad.r, y0 = h - pad.b, y1 = pad.t;
    var xmin = o.xmin == null ? 0 : o.xmin, xmax = o.xmax == null ? 1 : o.xmax;
    var ymin = o.ymin == null ? 0 : o.ymin, ymax = o.ymax == null ? 1 : o.ymax;
    if (xmax === xmin) xmax = xmin + 1;
    if (ymax === ymin) ymax = ymin + 1;
    return {
      ctx: ctx, w: w, h: h, x0: x0, x1: x1, y0: y0, y1: y1,
      xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax,
      X: function (v) { return x0 + (v - xmin) / (xmax - xmin) * (x1 - x0); },
      Y: function (v) { return y0 + (v - ymin) / (ymax - ymin) * (y1 - y0); },
      invX: function (px) { return xmin + (px - x0) / (x1 - x0) * (xmax - xmin); }
    };
  };

  // خلفية اللوحة: تعبئة متدرجة داكنة + شبكة خفيفة.
  D.bg = function (p) {
    var ctx = p.ctx, g = ctx.createLinearGradient(0, 0, 0, p.h);
    g.addColorStop(0, '#050a14'); g.addColorStop(1, '#03060c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, p.w, p.h);
  };

  // شبكة أفقية (خطوط قيم y) مع كتابة الأرقام على المحور.
  D.gridY = function (p, ticks, fmt) {
    var ctx = p.ctx;
    ctx.save();
    ctx.font = '500 10px "Noto Kufi Arabic",system-ui,sans-serif';
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ticks.forEach(function (v) {
      var y = p.Y(v);
      ctx.strokeStyle = 'rgba(120,160,200,0.13)';
      ctx.beginPath(); ctx.moveTo(p.x0, y); ctx.lineTo(p.x1, y); ctx.stroke();
      ctx.fillStyle = 'rgba(150,175,205,0.75)';
      ctx.fillText(fmt ? fmt(v) : String(v), p.x0 - 6, y);
    });
    ctx.restore();
  };

  // شبكة رأسية (خطوط قيم x) مع كتابة الأرقام أسفل المحور.
  D.gridX = function (p, ticks, fmt) {
    var ctx = p.ctx;
    ctx.save();
    ctx.font = '500 10px "Noto Kufi Arabic",system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ticks.forEach(function (v) {
      var x = p.X(v);
      ctx.strokeStyle = 'rgba(120,160,200,0.10)';
      ctx.beginPath(); ctx.moveTo(x, p.y0); ctx.lineTo(x, p.y1); ctx.stroke();
      ctx.fillStyle = 'rgba(150,175,205,0.75)';
      ctx.fillText(fmt ? fmt(v) : String(v), x, p.y0 + 6);
    });
    ctx.restore();
  };

  // محوران أساسيان (خط سفلي وخط يسار).
  D.axes = function (p) {
    var ctx = p.ctx;
    ctx.strokeStyle = 'rgba(120,160,200,0.45)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x1, p.y0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x0, p.y1); ctx.stroke();
  };

  // خط من سلسلة قيم (يتجاهل القيم الفارغة null، مفيد للمتوسط المتحرك).
  D.line = function (p, xs, ys, o) {
    o = o || {};
    var ctx = p.ctx;
    ctx.save();
    ctx.strokeStyle = o.color || D.C.teal;
    ctx.lineWidth = o.width || 2;
    if (o.dash) ctx.setLineDash(o.dash);
    ctx.beginPath();
    var started = false;
    for (var i = 0; i < xs.length; i++) {
      if (ys[i] == null || isNaN(ys[i])) { started = false; continue; }
      var px = p.X(xs[i]), py = p.Y(ys[i]);
      if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  };

  // مساحة مظللة أسفل منحنى (للاحتمالات والتكاملات: p-value، فاصل الثقة).
  D.area = function (p, xs, ys, baseY, color) {
    var ctx = p.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p.X(xs[0]), p.Y(baseY));
    for (var i = 0; i < xs.length; i++) ctx.lineTo(p.X(xs[i]), p.Y(ys[i]));
    ctx.lineTo(p.X(xs[xs.length - 1]), p.Y(baseY));
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    ctx.restore();
  };

  // أعمدة (مدرّج تكراري أو توزيع احتمالي). عرض العمود محسوب من wPx.
  D.bars = function (p, xs, ys, o) {
    o = o || {};
    var ctx = p.ctx;
    var wpx = o.wPx || 10;
    ctx.save();
    for (var i = 0; i < xs.length; i++) {
      if (ys[i] == null) continue;
      var y = p.Y(ys[i]), x = p.X(xs[i]) - wpx / 2;
      var base = p.Y(o.base == null ? p.ymin : o.base);
      ctx.fillStyle = (typeof o.color === 'function') ? o.color(i, ys[i]) : (o.color || 'rgba(55,214,194,0.55)');
      ctx.fillRect(x, Math.min(y, base), wpx, Math.abs(base - y));
      if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = 1; ctx.strokeRect(x, Math.min(y, base), wpx, Math.abs(base - y)); }
    }
    ctx.restore();
  };

  // نقاط مبعثرة (بيانات خام، سحابة ارتباط).
  D.scatter = function (p, xs, ys, o) {
    o = o || {};
    var ctx = p.ctx;
    ctx.save();
    ctx.fillStyle = o.color || 'rgba(154,140,248,0.75)';
    for (var i = 0; i < xs.length; i++) {
      ctx.beginPath();
      ctx.arc(p.X(xs[i]), p.Y(ys[i]), o.r || 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  // خط أفقي (متوسط، وسيط، حد ضبط، هدف).
  D.hline = function (p, y, o) {
    o = o || {};
    var ctx = p.ctx, py = p.Y(y);
    ctx.save();
    ctx.strokeStyle = o.color || D.C.amber;
    ctx.lineWidth = o.width || 1.4;
    if (o.dash !== false) ctx.setLineDash(o.dash || [5, 4]);
    ctx.beginPath(); ctx.moveTo(p.x0, py); ctx.lineTo(p.x1, py); ctx.stroke();
    ctx.restore();
    if (o.label) D.text(p, p.x1 - 4, py - 4, o.label, { color: o.color || D.C.amber, align: 'right', size: 10 });
  };

  // خط رأسي (قيمة مرصودة، حد القرار).
  D.vline = function (p, x, o) {
    o = o || {};
    var ctx = p.ctx, px = p.X(x);
    ctx.save();
    ctx.strokeStyle = o.color || D.C.red;
    ctx.lineWidth = o.width || 1.4;
    if (o.dash !== false) ctx.setLineDash(o.dash || [4, 4]);
    ctx.beginPath(); ctx.moveTo(px, p.y0); ctx.lineTo(px, p.y1); ctx.stroke();
    ctx.restore();
    if (o.label) D.text(p, px + 4, p.y1 + 12, o.label, { color: o.color || D.C.red, align: 'left', size: 10 });
  };

  // نص على اللوحة بإحداثيات بيانات (لا بكسل) ليبقى مرتبطًا بالرسم.
  D.text = function (p, x, y, str, o) {
    o = o || {};
    var ctx = p.ctx;
    ctx.save();
    ctx.font = (o.weight || '600') + ' ' + (o.size || 11) + 'px "Noto Kufi Arabic",system-ui,sans-serif';
    ctx.fillStyle = o.color || D.C.ink;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'alphabetic';
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  // نص بكسلي (عنوان أو ملاحظة في زاوية اللوحة).
  D.note = function (p, x, y, str, o) {
    o = o || {};
    var ctx = p.ctx;
    ctx.save();
    ctx.font = (o.weight || '600') + ' ' + (o.size || 11) + 'px "Noto Kufi Arabic",system-ui,sans-serif';
    ctx.fillStyle = o.color || 'rgba(147,166,192,0.95)';
    ctx.textAlign = o.align || 'left';
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  // خط رفيع بين نقطتين بالبكسل (أسهم، روابط، أشرطة مقارنة).
  D.seg = function (p, x1, y1, x2, y2, o) {
    o = o || {};
    var ctx = p.ctx;
    ctx.save();
    ctx.strokeStyle = o.color || D.C.grey;
    ctx.lineWidth = o.width || 1;
    if (o.dash) ctx.setLineDash(o.dash);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  };

  // مستطيل ملوّن بالبكسل (خلفية منطقة، شريط تقدّم، صندوق).
  D.box = function (p, x, y, w, h, o) {
    o = o || {};
    var ctx = p.ctx;
    ctx.save();
    ctx.fillStyle = o.fill || 'rgba(55,214,194,0.15)';
    if (o.radius) {
      var r = o.radius;
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); ctx.fill();
    } else ctx.fillRect(x, y, w, h);
    if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h); }
    ctx.restore();
  };

  // مفتاح الرسم (legend): سطر لكل عنصر بلونه.
  D.legend = function (p, items, o) {
    o = o || {};
    var ctx = p.ctx, x = o.x == null ? p.x0 + 8 : o.x, y = o.y == null ? p.y1 + 12 : o.y;
    ctx.save();
    ctx.font = '600 10px "Noto Kufi Arabic",system-ui,sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    items.forEach(function (it, i) {
      var yy = y + i * 15;
      ctx.fillStyle = it.color;
      ctx.fillRect(x, yy - 4, 12, 3);
      ctx.fillStyle = 'rgba(190,208,228,0.95)';
      ctx.fillText(it.label, x + 17, yy);
    });
    ctx.restore();
  };

  // اختيار "أرقام مرتبة" لمحور: 1/2/5 × 10^n حتى تكون الأرقام مقروءة.
  D.niceTicks = function (lo, hi, count) {
    count = count || 5;
    var span = hi - lo;
    if (span <= 0) return [lo];
    var raw = span / count;
    var mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var norm = raw / mag, step;
    if (norm <= 1) step = 1; else if (norm <= 2) step = 2; else if (norm <= 5) step = 5; else step = 10;
    step *= mag;
    var start = Math.ceil(lo / step) * step, out = [];
    for (var v = start; v <= hi + 1e-9; v += step) out.push(Math.abs(v) < 1e-12 ? 0 : v);
    return out;
  };
})();
