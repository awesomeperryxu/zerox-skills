/* 采购租购的确定性算术底稿。输入仅用用户已给金额；不推断融资或提前退出成本。 */
'use strict';
const fs = require('node:fs');

function compare(input) {
  const names = ['months', 'purchaseDown', 'maintenanceMonthly', 'leaseMonthly', 'residual'];
  for (const name of names) {
    if (typeof input?.[name] !== 'number' || !Number.isFinite(input[name]) || input[name] < 0) throw Error(`${name} 须为非负有限数字`);
  }
  if (!Number.isInteger(input.months) || input.months < 1) throw Error('months 须为正整数');
  if (input.initialCash !== undefined && (typeof input.initialCash !== 'number' || !Number.isFinite(input.initialCash) || input.initialCash < 0)) throw Error('initialCash 须为非负有限数字');
  if (input.residualScenarios !== undefined && (!Array.isArray(input.residualScenarios) || input.residualScenarios.some(v => typeof v !== 'number' || !Number.isFinite(v) || v < 0))) throw Error('residualScenarios 须为非负数字数组');
  const purchaseMaintenance = input.maintenanceMonthly * input.months;
  const purchaseGross = input.purchaseDown + purchaseMaintenance;
  const purchaseNet = purchaseGross - input.residual;
  const leaseTotal = input.leaseMonthly * input.months;
  const scenarios = (input.residualScenarios ?? []).map(residual => ({residual, purchaseNet: purchaseGross - residual, purchaseMinusLease: purchaseGross - residual - leaseTotal}));
  return {
    unit: input.unit ?? '万元', months: input.months,
    purchaseDown: input.purchaseDown, purchaseMaintenance, purchaseGross,
    residual: input.residual, residualKind: 'assumption', purchaseNet,
    leaseTotal, purchaseMinusLease: purchaseNet - leaseTotal,
    ...(input.initialCash === undefined ? {} : {initialCash: input.initialCash, upfrontCashGap: Math.max(0, input.purchaseDown - input.initialCash)}),
    breakEvenResidual: purchaseGross - leaseTotal,
    residualScenarios: scenarios,
    unknowns: ['融资是否获批及利率、手续费', '租赁提前退出条款及费用'],
  };
}

if (require.main === module) {
  try {
    const file = process.argv[2];
    if (!file) throw Error('用法：node scripts/compare_buy_lease.cjs <输入.json>');
    console.log(JSON.stringify(compare(JSON.parse(fs.readFileSync(file, 'utf8'))), null, 2));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = {compare};
