// سكربت البناء: يقرأ القالب والأنماط والمحرّك ومكتبة الرياضيات وأدوات الرسم
// وكل ملفات المحطات، ويدمجها في ملف HTML واحد مستقل تمامًا.
// لا مكتبات، لا شبكة، لا خطوات معقدة:
//   node build.mjs  →  Statistics-Lab.html
// السبب: التطبيق لازم يفتح بالدبل كليك من فلاشة، بدون سيرفر وبدون إنترنت.
import fs from 'node:fs';
import path from 'node:path';
const root = path.dirname(new URL(import.meta.url).pathname);
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// المحطات: كل ملف بالشكل station-NN-*.js محطة واحدة، والترتيب أبجدي
// حتى تبقى الأرقام (01..100) متسلسلة كما تظهر في الشريط العلوي.
const stationFiles = fs.readdirSync(path.join(root, 'stations'))
  .filter(f => /^station-\d+.*\.js$/.test(f))
  .sort();

const stations = stationFiles.map(f => `/* ---- ${f} ---- */\n` + read(path.join('stations', f))).join('\n\n');

// الدمج: استبدال العناصر النائبة الأربعة داخل القالب بمحتوى الملفات.
// استخدام دالة بدل نص الاستبدال يمنع تفسير رموز مثل $& داخل الكود.
let html = read('template.html');
html = html.replace('/*{{STYLES}}*/', () => read('styles.css'))
           .replace('/*{{CORE}}*/', () => read('core.js'))
           .replace('/*{{MATH}}*/', () => read('stats-math.js') + '\n' + read('draw.js'))
           .replace('/*{{STATIONS}}*/', () => stations);

fs.writeFileSync(path.join(root, 'Statistics-Lab.html'), html);
console.log('stations:', stationFiles.length, '| built:', (Buffer.byteLength(html) / 1024).toFixed(1) + ' KB');
