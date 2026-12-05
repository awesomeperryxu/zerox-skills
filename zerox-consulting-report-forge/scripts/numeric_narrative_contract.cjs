/* 严格分析稿的数值同源检查：有指标的量纲不得在标题或结论里手填数字。 */
'use strict';

const metricToken = /\{\{metric:[a-z][a-z0-9-]*\}\}/g;
const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const narrativeFields = ['statement', 'denominator', 'calculation', 'inference', 'limitation'];

function inspect(doc) {
  const errors = [];
  const metrics = (Array.isArray(doc?.claims) ? doc.claims : []).flatMap(c => Array.isArray(c?.metrics) ? c.metrics : []);
  // 时间、人员和页码常用于界定范围，不把它们误认为计算结论；金额、百分比及
  // 其他非时间量纲的数字如需进入论证，应先登记为指标并使用同源 token。
  const skipped = new Set(['年', '月', '个月', '日', '天', '周', '小时', '分钟', '秒']);
  const units = [...new Set(metrics.map(m => m?.unit).filter(u => typeof u === 'string' && u && !skipped.has(u)))].sort((a, b) => b.length - a.length);
  if (!units.length) return errors;
  const unitPattern = units.map(escape).join('|');
  const literal = new RegExp(`(?:^|[^\\d.])(-?\\d+(?:\\.\\d+)?)\\s*(${unitPattern})(?![\\w/])`, 'g');
  const check = (where, value) => {
    if (typeof value !== 'string') return;
    const plain = value.replace(metricToken, '');
    for (const match of plain.matchAll(literal)) {
      errors.push(`${where} 手写数值 ${match[1]}${match[2] === '%' ? '' : ' '}${match[2]}；请登记指标并用 {{metric:id}} 引用，避免正文与计算表冲突`);
    }
  };
  for (const slide of Array.isArray(doc?.slides) ? doc.slides : []) {
    if (!['analysis', 'decision', 'action', 'risk', 'appendix'].includes(slide?.pageRole)) continue;
    check(`${slide.id}.title`, slide.title);
    check(`${slide.id}.proves`, slide.proves);
  }
  for (const claim of Array.isArray(doc?.claims) ? doc.claims : []) {
    for (const field of narrativeFields) check(`${claim.id}.${field}`, claim?.[field]);
  }
  return errors;
}

module.exports = {inspect};
